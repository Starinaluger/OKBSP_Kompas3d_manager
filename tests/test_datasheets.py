"""Даташиты: PDF копируется в «Даташит» проекта, привязка переживает переименование. КОМПАС не нужен."""
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class Datasheets(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        with patch.dict(os.environ, LOCALAPPDATA=cls.temp.name):
            cls.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        cls.space = cls.app['datasheet_action200'].__globals__

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def setUp(self):
        self.box = tempfile.TemporaryDirectory()
        self.addCleanup(self.box.cleanup)
        self.base = Path(self.box.name).resolve() / 'Проект'
        self.base.mkdir()
        self.out = Path(self.box.name).resolve() / 'Загрузки'
        self.out.mkdir()
        self.state = dict(files={}, rows=[
            dict(uid='top', parent=None, file='a', filename=str(self.base / 'Блок.a3d'), name='Блок', mark='1', pdf=[]),
            dict(uid='pki', parent=0, file='b', filename=str(self.base / 'Разъём.m3d'), name='Разъём', mark='', pdf=['old']),
            dict(uid='virt', parent=0, file='', filename='', name='Контакт', mark='К1', pdf=[])])
        store = Path(self.box.name) / 'datasheets.json'
        for name, value in dict(snapshot=self.state, keepstate=lambda: None, project_base=lambda root: self.base,
                                datasheets_path200=lambda: store).items():
            p = patch.dict(self.space, {name: value})
            p.start()
            self.addCleanup(p.stop)

    def pdf(self, name, text=b'one'):
        p = self.out / name
        p.write_bytes(b'%PDF-1.4 ' + text)
        return p

    def attach(self, uid, source, **more):
        with patch.dict(self.space, receive_drop=lambda name, ext: source):
            return self.app['datasheet_action200'](dict(uid=uid, action='attach', drop=source.name, **more))

    def test_copy_once(self):
        source = self.pdf('Разъём.pdf')
        res = self.attach('pki', source)
        copy = self.base / 'Даташит' / 'Разъём.pdf'
        self.assertEqual(copy.read_bytes(), source.read_bytes())
        self.assertTrue(source.is_file())
        self.assertEqual([x['name'] for x in res['rows']['pki']['own_pdf200']], ['Разъём.pdf'])
        self.assertEqual(self.state['files'][res['rows']['pki']['pdf'][1]], str(copy))
        # The same file for another object and once more for the same one: no second copy, no second link.
        self.attach('virt', source)
        self.attach('pki', copy)
        self.assertEqual([p.name for p in copy.parent.iterdir()], ['Разъём.pdf'])
        self.assertEqual(len(self.state['rows'][1]['own_pdf200']), 1)
        self.assertEqual(len(self.state['rows'][2]['own_pdf200']), 1)

    def test_same_name(self):
        folder = self.base / 'Датащит'
        folder.mkdir()
        (folder / 'A.pdf').write_bytes(b'%PDF mine')
        res = self.attach('pki', self.pdf('A.pdf'))
        self.assertIn('отличается', res['said'])
        self.assertEqual((folder / 'A.pdf').read_bytes(), b'%PDF mine')
        self.assertEqual([p.name for p in folder.iterdir()], ['A.pdf'])
        self.assertEqual(self.state['rows'][1]['own_pdf200'][0]['path'], str(folder / 'A.pdf'))
        # Dropped from the folder itself.
        self.assertNotIn('отличается', self.attach('virt', folder / 'A.pdf')['said'])

    def test_not_a_pdf(self):
        bad = self.out / 'x.pdf'
        bad.write_bytes(b'text')
        with self.assertRaises(ValueError):
            self.attach('pki', bad)
        self.assertFalse((self.base / 'Даташит').exists())

    def test_detach_and_gone(self):
        self.attach('pki', self.pdf('A.pdf'))
        copy = self.base / 'Даташит' / 'A.pdf'
        key = self.state['rows'][1]['own_pdf200'][0]['key']
        copy.unlink()
        self.app['datasheets200'](self.state)
        self.assertTrue(self.state['rows'][1]['own_pdf200'][0]['gone'])
        self.assertEqual(self.state['rows'][1]['pdf'], ['old'])
        copy.write_bytes(b'%PDF')
        self.app['datasheet_action200'](dict(uid='pki', action='detach', key=key))
        self.assertTrue(copy.is_file())
        self.assertNotIn('own_pdf200', self.state['rows'][1])

    def test_renamed(self):
        self.attach('pki', self.pdf('A.pdf'))
        rows = [dict(r) for r in self.state['rows']]
        fresh = dict(files={}, rows=[dict(r, pdf=[]) for r in rows])
        fresh['rows'][1].update(uid='new', filename=str(self.base / 'Вилка.m3d'))
        fresh['rows'][1].pop('own_pdf200')
        self.app['datasheet_moved200'](rows, fresh, {'pki': 'new'})
        self.assertEqual(fresh['rows'][1]['own_pdf200'][0]['name'], 'A.pdf')


if __name__ == '__main__':
    unittest.main()
