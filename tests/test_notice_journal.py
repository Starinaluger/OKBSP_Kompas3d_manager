"""Журнал извещений: чтение граф CDW и SPW без КОМПАСа и сверка документов. Файлы собираются здесь же, рабочие не нужны."""
import os
import runpy
import tempfile
import unittest
import zipfile
import zlib
from pathlib import Path
from unittest.mock import patch


def text(s):
    return len(s).to_bytes(4, 'little') + s.encode('utf-16-le')


def cdw(cells, body=None):
    """Как в файле КОМПАСа: ряд сжатых потоков, в чертеже текст графы стоит после её номера."""
    streams = [b''.join((n | 0x4000).to_bytes(2, 'little') + b'\0\0\1\1' + b'\0' * 7 + text(s) for n, s in cells)]
    if body is not None:
        streams.append(text('Извещение') + text('Системный слой') + b''.join(text(x) + text('GOST type A') for x in body) + text('Вид') + text('Системный вид'))
    return b'head' + b''.join(zlib.compress(b) for b in streams)


def spw(cells):
    """В спецификации текст стоит перед номером своей графы."""
    out = b''
    for n, s in cells:
        out += text(s) + (n | 0x4000).to_bytes(2, 'little') + b'\0' * 4 + b'\0\1\1\1' + b'\0' * 7 + b'\1'
    return b'head' + zlib.compress(b'\0' * 8 + (1).to_bytes(2, 'little') + b'\0' * 4 + b'\0\1\1\1' + b'\0' * 7 + b'\1' + out)


class Journal(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        base = Path(temp.name).resolve()
        self.base = base / 'Изделие'
        self.rkd = self.base / '01 РКД'
        self.rkd.mkdir(parents=True)
        root = self.rkd / 'Сборка.a3d'
        root.write_bytes(b'model')
        with patch.dict(os.environ, LOCALAPPDATA=str(base)):
            app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        self.app = app['notice_journal200'].__globals__
        self.app['snapshot'] = dict(project='t', files={}, rows=[
            dict(filename=str(root), file=True, a=True, uid='1', name='Сборка', mark='АБВГ.301111.001'),
            dict(filename='', file=False, a=False, uid='2', name='Кольцо', mark='АБВГ.754176.002')])

    def put(self, rel, raw):
        p = self.base / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(p, 'w') as z:
            z.writestr('Contents', raw)
        return p

    def paper(self, name, mark, number=None):
        cells = [(2, mark)] + ([(140, '1'), (150, 'Зам.'), (160, number), (180, '01.02.26')] if number else [])
        return self.put('01 РКД/' + name, cdw(cells))

    def notice(self, n, body, total=2, folder='Извещения'):
        return self.put(folder + '/АБВГ.34-2026-%d.cdw' % n, cdw([(2, 'АБВГ.34-2026-%d/%d' % (n, total)), (204, '01.02.26'), (210, 'Ошибка')], body))

    def test_cells(self):
        read = self.app['journal_read200']
        data = read(self.paper('Втулка.cdw', 'АБВГ.713141.001', 'АБВГ.34-2026-\x011\x012\x01'))
        self.assertEqual(data['mark'], 'АБВГ.713141.001')
        self.assertEqual([(x['number'], x['izm'], x['sheets'], x['date']) for x in data['changes']], [('АБВГ.34-2026--1/2', '1', 'Зам.', '01.02.26')])
        data = read(self.put('01 РКД/Сборка.spw', spw([(2, 'АБВГ.301111.001'), (140, '2'), (160, 'АБВГ.34-2026-1/2'), (180, '03.02.26')])))
        self.assertEqual((data['mark'], data['changes'][0]['number'], data['changes'][0]['izm']), ('АБВГ.301111.001', 'АБВГ.34-2026-1/2', '2'))

    def test_body(self):
        got = self.app['journal_body200'](['1 АБВГ.713141.001 заменить', 'с изм. 1', '2 АБВГ.754176.002 аннулировать', '3 Ввести АБВГ.754176.003'])
        self.assertEqual((got['change'], got['cancel'], got['add']), (['АБВГ.713141.001'], ['АБВГ.754176.002'], ['АБВГ.754176.003']))
        self.assertEqual(got['text'][0], '1 АБВГ.713141.001 заменить с изм. 1')

    def test_journal(self):
        self.notice(1, ['1 АБВГ.713141.001 заменить', '2 АБВГ.713141.002 заменить', '3 АБВГ.754176.002 аннулировать'])
        self.paper('Втулка.cdw', 'АБВГ.713141.001', 'АБВГ.34-2026-1/2')
        self.paper('Гайка.cdw', 'АБВГ.713141.002')
        before = {p: p.read_bytes() for p in self.base.rglob('*') if p.is_file()}
        got = self.app['notice_journal200']()
        self.assertEqual((len(got['sets']), got['papers'], got['failed']), (1, 2, []))
        one = got['sets'][0]
        self.assertEqual((one['name'], one['total'], len(one['items'])), ('АБВГ.34-2026', 2, 1))
        self.assertIn('нет извещений: 2', ' '.join(one['issues']))
        self.assertEqual(one['items'][0]['izm'], 1)
        states = {d['mark']: d['state'] for d in one['items'][0]['docs']}
        self.assertEqual((states['АБВГ.713141.001'], states['АБВГ.713141.002']), ('ok', 'bad'))
        self.assertIn('аннулирован, а деталь есть в составе', ' '.join(x['text'] for x in one['items'][0]['issues']))
        self.assertEqual(before, {p: p.read_bytes() for p in self.base.rglob('*') if p.is_file()})

    def test_broken(self):
        (self.rkd / 'Битый.cdw').write_bytes(b'not a zip')
        self.paper('Втулка.cdw', 'АБВГ.713141.001')
        got = self.app['notice_journal200']()
        self.assertEqual(([x['name'] for x in got['failed']], got['papers']), (['Битый.cdw'], 1))


if __name__ == '__main__':
    unittest.main()
