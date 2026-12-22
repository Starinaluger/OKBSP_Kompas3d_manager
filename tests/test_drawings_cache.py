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

    def code_drawing(self, cells):
        """A drawing whose form has only the given cells: КОМПАС takes the text of another one but does not list it."""
        class Text:
            Str = ''
        class Stamp:
            def __init__(self): self.texts = {}
            def Text(self, n): return self.texts.setdefault(n, Text())
            def Update(self): pass
            def GetNextColumnId(self, n):
                return next((c for c in sorted(sheet.cells) if c > n and self.Text(c).Str), -1)
        class Sheet:
            LayoutStyleNumber = 1
            def __setattr__(self, k, v):
                object.__setattr__(self, k, v)
                if k == 'LayoutLibraryFileName' and 'свой' in v: self.cells = {1, 2, 1500}
            def Update(self): pass
        class Sheets:
            Count = 1
            def Item(self, n): return sheet
        class Drawing:
            LayoutSheets = Sheets()
        sheet = Sheet(); sheet.Stamp = Stamp(); sheet.cells = set(cells)
        views = type('V', (), dict(Count=0))()
        self.state['CastTo'] = lambda d, _: type('D', (), dict(ViewsAndLayersManager=type('M', (), dict(Views=views))()))()
        return Drawing(), sheet

    def test_project_code_needs_its_cell(self):
        write, edit = self.state['cdw_code200'], {'stamp:0:1500': 'Л10-30'}
        d, sheet = self.code_drawing({1, 2, 1500})
        self.assertFalse(write(d, dict(edit), None))
        self.assertEqual(sheet.Stamp.Text(1500).Str, 'Л10-30')
        d, _ = self.code_drawing({1, 2})
        with self.assertRaisesRegex(ValueError, 'нет графы «Код проекта»'): write(d, dict(edit), None)
        form = self.base / 'свой.lyt'; form.write_bytes(b'lyt')
        d, sheet = self.code_drawing({1, 2})
        self.assertTrue(write(d, dict(edit), str(form)))
        self.assertEqual((sheet.LayoutLibraryFileName, sheet.LayoutStyleNumber), (str(form), 1))

    def test_same_fields(self):
        same = self.state['same_fields200']
        self.assertTrue(same({'name': 'А'}, {'name': 'А', 'stamp:0:114': ''}, False))
        self.assertFalse(same({}, {'name': ''}, False))
        self.assertFalse(same({'stamp:0:44': 'a.cdw'}, {}, False))
        self.assertTrue(same({'stamp:0:44': 'a.cdw'}, {}, True))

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
