"""Галочки «Источник» у свойств и чертёж из строки СП. КОМПАС не нужен."""
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class Keeper:
    def __init__(self, values):
        self.values = values

    def GetPropertyValue(self, p, *rest):
        if p not in self.values:
            raise RuntimeError('нет свойства')
        return self.values[p]


class Ticks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        with patch.dict(os.environ, LOCALAPPDATA=cls.temp.name):
            cls.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        cls.space = cls.app['ticks200'].__globals__

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def test_ticks(self):
        props = {4.0: 'mark', 5.0: 'name', 8.0: 'mass', 9.0: 'mat'}
        # The material was not read, the mass has an answer without a tick: nothing is said about them.
        keeper = Keeper({'mark': (True, 'А.1', True), 'name': (True, 'Вал', False), 'mass': (True, 1.0), 'mat': (False, None, False)})
        with patch.dict(self.space, CastTo=lambda x, name: x):
            self.assertEqual(self.app['ticks200'](keeper, props), dict(mark=True, name=False))
            self.assertEqual(self.app['ticks200'](Keeper({}), props), {})
            self.assertEqual(self.app['get_prop46'](keeper, 'name'), (True, 'Вал'))

    def test_drawing_of_the_row(self):
        line = lambda *docs: dict(pos='1', mark='А.1', name='Вал', docs=list(docs))
        part = dict(uid='u', file='f', filename='C:/П/Вал.m3d', mark='А.1', name='Вал')
        rows = self.app['record_rows200']
        self.assertEqual(rows([line('C:/П/Вал.m3d', 'C:/П/Другой вал.cdw')], [part])['u']['docs'], ['Другой вал.cdw'])
        self.assertNotIn('docs', rows([line('C:/П/Вал.m3d')], [part])['u'])


if __name__ == '__main__':
    unittest.main()
