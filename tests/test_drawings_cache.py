"""Быстрое открытие «Чертежей» из кэша: без КОМПАСа, каждая строка помечена как ещё не сверенная."""
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class DrawingsCache(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base = Path(temp.name).resolve()
        with patch.dict(os.environ, LOCALAPPDATA=str(self.base)):
            app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        self.app = app
        self.state = app['cdw_action'].__globals__
        p = self.base / 'Проект'
        p.mkdir()
        self.old = p / 'Плита.cdw'
        self.new = p / 'Крышка.cdw'
        for f in (self.old, self.new):
            f.write_bytes(b'cdw')
        self.state['snapshot'] = dict(rows=[dict(docs=['1', '2'])], files={'1': str(self.old), '2': str(self.new)})
        self.state['rootfile'] = lambda: p / 'Сборка.a3d'
        self.state['project_base'] = lambda root: p
        file, _ = self.state['drawing_cache77'](p)
        self.state['save_json'](file, dict(format=1, items={str(self.old): dict(version='старая', data=dict(fields=dict(name='Плита')))}))

    def test_cached_without_kompas(self):
        self.state['connect'] = lambda: self.fail('Кэш не должен обращаться к КОМПАСу')
        result = self.state['cdw_action'](dict(cached=True))
        self.assertEqual(result['cached'], 1)
        self.assertEqual(result['order'], ['1', '2'])
        old, new = result['items']
        self.assertTrue(old['pending'] and new['pending'])
        self.assertEqual(old['fields'], dict(name='Плита'))
        self.assertEqual(old['version'], 'старая')
        self.assertNotIn('fields', new)

    def test_invalid_cache_entry_and_empty_batch(self):
        file,_=self.state['drawing_cache77'](self.base/'Проект')
        self.state['save_json'](file,dict(format=1,items={str(self.old):{'data':None}}))
        result=self.state['cdw_action']({'cached':True})
        self.assertEqual(result['cached'],0)
        self.assertTrue(all(item['pending'] for item in result['items']))
        def read(*args):self.fail('Пустой список не должен запускать чтение')
        self.state['read_drawing77']=read
        result=self.state['list_drawings77']({'1':self.old},{},self.base/'Проект',{'keys':[]},None)
        self.assertEqual(result['items'],[])


if __name__ == '__main__':
    unittest.main()
