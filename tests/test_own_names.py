"""Текст из файла модели рядом с текстом, вписанным в сборке. КОМПАС не нужен."""
import os
import runpy
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch


def mark(base, number=''):
    return ('<property id="marking"><property id="base" value="%s" type="string" /><property id="embodimentDelimiter" value="-" type="string" />'
            '<property id="embodimentNumber" value="%s" type="string" /></property>') % (base, number)


def obj(kind, name, marking):
    return ('<infObject id="1" type="%s"><property id="name" value="%s" type="string" />%s<property id="material" format="{$name}">'
            '<property id="name" value="Сталь" type="string" /></property></infObject>') % (kind, name, marking)


class OwnNames(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        with patch.dict(os.environ, LOCALAPPDATA=cls.temp.name):
            cls.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def setUp(self):
        box = tempfile.TemporaryDirectory()
        self.addCleanup(box.cleanup)
        self.dir = Path(box.name)

    def model(self, name, *objects):
        p = self.dir / name
        with zipfile.ZipFile(p, 'w') as z:
            z.writestr('MetaProductInfo', ('<document>' + ''.join(objects) + '</document>').encode('utf-16'))
        return str(p)

    def row(self, filename, emb=0, **more):
        r = dict(uid='a', parent=0, file='f', filename=filename, emb=emb, src200=dict(name=False, mark=True))
        r.update(more)
        self.app['own_names200'](dict(rows=[r]))
        return r.get('own200')

    def test_embodiment_and_escapes(self):
        p = self.model('a.m3d', obj('body', 'Тело 1', mark('')), obj('embodiment', 'Втулка &quot;А&quot;', mark('АШСД.1')), obj('embodiment', 'Втулка', mark('АШСД.1', '01')))
        self.assertEqual(self.row(p, 0), dict(name='Втулка "А"', mark='АШСД.1'))
        self.assertEqual(self.row(p, 1), dict(name='Втулка', mark='АШСД.1-01'))
        self.assertIsNone(self.row(p, -1), 'неясно, какое исполнение')

    def test_unknown_embodiment_of_equal_ones(self):
        p = self.model('b.m3d', obj('embodiment', 'Демпфер', mark('5')), obj('embodiment', 'Демпфер', mark('5')))
        self.assertEqual(self.row(p, -1), dict(name='Демпфер', mark='5'))

    def test_left_out(self):
        p = self.model('c.m3d', obj('embodiment', 'Шток', mark('7')))
        self.assertIsNone(self.row(p, src200=dict(name=True, mark=True)))
        self.assertIsNone(self.row(p, file=''))
        self.assertIsNone(self.row(p, parent=None))
        self.assertIsNone(self.row(p, excluded=True))
        broken = self.dir / 'd.m3d'
        broken.write_bytes(b'not an archive')
        self.assertIsNone(self.row(str(broken)))
        self.assertIsNone(self.row(str(self.dir / 'нет.m3d')))

    def test_nameless_model(self):
        self.assertEqual(self.row(self.model('e.m3d', obj('embodiment', '', mark('')))), dict(name='', mark=''))

    def test_file_changed(self):
        p = self.model('f.m3d', obj('embodiment', 'Старое', mark('1')))
        self.assertEqual(self.row(p)['name'], 'Старое')
        self.model('f.m3d', obj('embodiment', 'Новое длиннее', mark('1')))
        self.assertEqual(self.row(p)['name'], 'Новое длиннее')


if __name__ == '__main__':
    unittest.main()
