"""Галочка «Источник» в файле чертежа: меняется только признак свойств самого чертежа. КОМПАС не нужен."""
import os
import runpy
import tempfile
import unittest
import zipfile
from pathlib import Path
from unittest.mock import patch

XML = '''<?xml version="1.0" encoding="utf-16"?>
<document version="23.2.0"><product id="p" thisDocument="me"/>
<infObject id="i"><property id="mass" value="1" fromSource="false" type="double" /></infObject>
<document id="model"><property id="name" value="Чужая" fromSource="false" type="string" /></document>
<document id="me" curEmbKey="i">
<property id="marking" fromSource="false"><property id="base" value="А.1" fromSource="false" type="string" /></property>
<property id="mass" value="0.5" fromSource="false" direction="" type="double" />
<property id="material" value=""><property id="name" value="Сталь" fromSource="false" type="string" /></property>
<property id="name" value="Вал" fromSource="false" type="string" />
</document><document id="after"><property id="mass" value="2" fromSource="false" type="double" /></document></document>'''


class DrawTie(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        with patch.dict(os.environ, LOCALAPPDATA=cls.temp.name):
            cls.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def test_mass_target_requires_one_unchanged_closed_part(self):
        target = self.app['mass_target200']
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp).resolve()
            part = folder / 'arm.m3d'
            part.write_bytes(b'copy')
            row = dict(docs=['d'], file='a', filename=str(part), a=False, emb=0,
                       version=self.app['pathstat'](part), mass=100)
            rows = [row, dict(row)]
            opened = {}
            with patch.dict(target.__globals__, snapshot={'rows': rows, 'files': {'a': str(part)}}, opened=lambda: opened):
                self.assertEqual(target('d', folder)['file'], 'a')
                rows[-1]['emb'] = 1
                self.assertIsNone(target('d', folder))
                rows.pop()
                opened[part] = object()
                self.assertIsNone(target('d', folder))
                opened.clear()
                check = self.app['current_mass200']
                self.assertIsNone(check('d', None, folder, {}))
                part.write_bytes(b'new version')
                self.assertIsNone(check('unrelated', None, folder, {}))
                rows.append(dict(row, emb=1))
                with self.assertRaisesRegex(ValueError, 'Считать из КОМПАСа'):
                    check('d', None, folder, {})
                rows.pop()
                with self.assertRaisesRegex(ValueError, 'несохранённые'):
                    check('d', None, folder, {part: type('Doc', (), {'Changed': True})()})
                self.assertIsNone(target('d', folder))

    def test_only_the_drawing_itself(self):
        new, done = self.app['tie_xml200'](XML, {'marking', 'name', 'mass'})
        self.assertEqual(done, ['marking', 'mass', 'name'])
        want = XML.replace('<property id="marking" fromSource="false">', '<property id="marking" fromSource="true">')
        want = want.replace('value="0.5" fromSource="false"', 'value="0.5" fromSource="true"')
        want = want.replace('value="Вал" fromSource="false"', 'value="Вал" fromSource="true"')
        self.assertEqual(new, want)

    def test_nothing_to_do(self):
        self.assertEqual(self.app['tie_xml200'](XML, set()), (XML, []))
        self.assertEqual(self.app['tie_xml200']('<a/>', {'name'}), ('<a/>', []))

    def test_file(self):
        p = Path(self.temp.name) / 'Вал.cdw'
        with zipfile.ZipFile(p, 'w', zipfile.ZIP_DEFLATED) as z:
            z.writestr('Contents', b'\x00\x01sheet')
            z.writestr('MetaProductInfo', b'\xff\xfe' + XML.encode('utf-16-le'))
        self.assertEqual(self.app['tie_file200'](p, ['mass']), ['mass'])
        with zipfile.ZipFile(p) as z:
            self.assertEqual(z.namelist(), ['Contents', 'MetaProductInfo'])
            self.assertEqual(z.read('Contents'), b'\x00\x01sheet')
            text = z.read('MetaProductInfo').decode('utf-16')
        self.assertEqual(text, XML.replace('value="0.5" fromSource="false"', 'value="0.5" fromSource="true"'))
        self.assertEqual([x.name for x in p.parent.glob('Вал*')], ['Вал.cdw'])

    def test_wrong_model(self):
        wrong = self.app['tie_wrong200']
        on = dict(mark=True, name=True, mass=True)
        self.assertEqual(wrong(dict(name='Вал@/Сборочный чертеж'), on, dict(name='Вал\nСборочный чертеж'), [], ['name']), '')
        self.assertIn('А.1СБ', wrong(dict(mark='А.1'), on, dict(mark='А.1СБ'), [], ['mark']))
        self.assertIn('не принял', wrong(dict(mark='А.1'), {}, dict(mark='А.1'), [], ['mark']))
        self.assertEqual(wrong(dict(mass=0.0030384), on, {}, [3.04], ['mass']), '')
        self.assertIn('в модели', wrong(dict(mass=0.0018), on, {}, [3.04], ['mass']))
        self.assertIn('пустое', wrong(dict(mass=''), on, {}, [3.04], ['mass']))

    def test_old_mass_under_a_standing_tick(self):
        late = self.app['mass_late200']
        self.assertTrue(late('1 г', 0.0242))
        self.assertTrue(late('', 0.0242))
        self.assertFalse(late('24 г', 0.0242))
        self.assertFalse(late('0,024', 0.0242))
        self.assertFalse(late('1,2 кг', 1.2049))
        self.assertTrue(late('1,2 кг', 1.4))
        self.assertFalse(late('см. табл.', 0.0242))
        self.assertFalse(late('24 г', None))


if __name__ == '__main__':
    unittest.main()
