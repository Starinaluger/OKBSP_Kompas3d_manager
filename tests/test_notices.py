"""Извещения: поиск файла по номеру и привязка. КОМПАС и рабочие проекты не нужны."""
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch


class Notices(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        base = Path(temp.name).resolve()
        self.rkd = base / 'Изделие' / '01 РКД'
        self.rkd.mkdir(parents=True)
        root = self.rkd / 'Сборка.a3d'
        root.write_bytes(b'model')
        with patch.dict(os.environ, LOCALAPPDATA=str(base)):
            app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        self.app = app['notices_action200'].__globals__
        self.app['snapshot'] = dict(project='t', files={'s': 'СП.spw'}, rows=[dict(filename=str(root), file=True, a=True, uid='1')])

    def put(self, rel, time=1000, text=b'x'):
        p = self.rkd.parent / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(text)
        os.utime(p, (time, time))
        return p

    def ask(self, number, action='find', **kwargs):
        return self.app['notices_action200'](dict(action=action, number=number, **kwargs))

    def test_number(self):
        key = self.app['notice_key200']
        self.assertEqual({key(n) for n in ('АШСД34-2026-1/11', 'АШСД.34-2026-1', ' ашсд 34–2026-1 / 11')}, {'ашсд34-2026-1'})
        match = self.app['notice_match200']('АШСД34-2026-1/11')
        for name in ('АШСД.34-2026-1', 'АШСД34-2026-1_11', 'АШСД.34-2026-1-11', 'АШСД.34-2026-1_20260319_163311', 'Извещение АШСД.34-2026-1', 'АШСД.34-2026-1 Крышка'):
            self.assertTrue(match(name), name)
        for name in ('АШСД.34-2026-10', 'АШСД.34-2026-11', 'АШСД.34-2026-1-2', 'АШСД.34-2026-1.2', 'АШСД.134-2026-1', 'АШСД.34-2026'):
            self.assertFalse(match(name), name)

    def test_order(self):
        self.put('01 РКД/PDF/АШСД.34-2026-3.pdf', 9000)
        self.put('01 РКД/АШСД.34-2026-3.cdw', 1000)
        self.put('01 РКД/Извещения/АШСД.34-2026-3.cdw', 2000, b'new')
        self.put('99 In_Out/2026.03.20 От Бойченко/АШСД.34-2026-3.cdw', 9999)
        self.put('01 РКД/PDF/old/АШСД.34-2026-3_20260319_163311.pdf', 9999)
        r = self.ask('АШСД34-2026-3/11', doc='s')
        self.assertEqual((r['main']['ext'], Path(r['main']['folder']).name, r['pdf']['ext']), ('.cdw', 'Извещения', '.pdf'))
        self.assertEqual([(c['folder'], c['same']) for c in r['copies']], [('01 РКД', False)])
        self.assertEqual([h['date'] for h in r['history']], ['2026-03-20', '2026-03-19 16:33'])
        self.assertEqual(self.app['notices_read200']()['ашсд34-2026-3']['docs'], ['СП.spw'])

    def test_folder_of_notices(self):
        # The file in «Извещения» is the right one even when the other copy is newer or of a better kind.
        self.put('01 РКД/Извещения/АШСД.34-2026-1.cdw', 1000, b'right')
        self.put('01 РКД/АШСД.34-2026-1.cdw', 9000, b'other')
        self.put('01 РКД/Извещения/АШСД.34-2026-2.pdf', 1000, b'right')
        self.put('01 РКД/АШСД.34-2026-2.cdw', 9000)
        for n in (1, 2):
            r = self.ask('АШСД34-2026-%d/11' % n)
            self.assertEqual(Path(r['main']['folder']).name, 'Извещения')
            self.assertEqual([(c['folder'], c['same']) for c in r['copies']], [('01 РКД', False)])
        # Without it: beside the assembly, then PDF.
        self.put('01 РКД/PDF/АШСД.34-2026-9.pdf', 9000)
        self.put('01 РКД/АШСД.34-2026-9.pdf', 1000)
        self.assertEqual(self.ask('АШСД34-2026-9/11')['main']['folder'], '01 РКД')

    def test_only_history(self):
        self.put('99 In_Out/АШСД.34-2026-5.cdw')
        r = self.ask('АШСД34-2026-5/11')
        self.assertIsNone(r['main'])
        self.assertEqual(len(r['history']), 1)

    def test_attach(self):
        own = self.put('Разное/по-своему.pdf')
        self.assertIsNone(self.ask('АШСД34-2026-7/11')['main'])
        self.app['native'] = SimpleNamespace(create_file_dialog=lambda *a, **k: [str(own)])
        with patch.dict('sys.modules', webview=SimpleNamespace(OPEN_DIALOG=1)):
            self.assertTrue(self.ask('АШСД34-2026-7/11', 'attach')['attached'])
        r = self.ask('ашсд.34-2026-7')
        self.assertEqual((r['main']['name'], r['attached']), ('по-своему.pdf', True))
        own.unlink()
        r = self.ask('АШСД34-2026-7')
        self.assertEqual((r['main'], r['lost']), (None, str(own)))
        self.assertEqual(self.ask('АШСД34-2026-7', 'detach')['lost'], '')

    def test_open_only_found(self):
        with self.assertRaises(ValueError):
            self.app['notices_action200'](dict(action='open', key='нет'))
        for number in ('', 'б/н', '-'):
            with self.assertRaises(ValueError):
                self.ask(number)


if __name__ == '__main__':
    unittest.main()
