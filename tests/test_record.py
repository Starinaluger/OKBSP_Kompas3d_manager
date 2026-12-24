"""Где записаны имя и обозначение объекта: модель, строки СП, штампы. Факты собираются без КОМПАСа."""
import json
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class Record(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        with patch.dict(os.environ, LOCALAPPDATA=cls.temp.name):
            cls.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        cls.space = cls.app['record200'].__globals__

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def project(self):
        base = Path(tempfile.mkdtemp(dir=self.temp.name)).resolve()
        for name in ('Блок.a3d', 'Крышка.m3d', 'Крышка.cdw', 'Блок.spw'):
            (base / name).write_bytes(b'x')
        version = self.app['pathstat']
        rows = [dict(id=0, uid='a', parent=None, file='fa', filename=str(base / 'Блок.a3d'), emb=0, name='Блок', mark='А.1', docs=[], spw=['s'], version=version(base / 'Блок.a3d')),
                dict(id=1, uid='k', parent=0, file='fk', filename=str(base / 'Крышка.m3d'), emb=0, name='Крышка', mark='А.2', docs=['d'], spw=[], version=version(base / 'Крышка.m3d')),
                dict(id=2, uid='v', parent=0, file='', filename='', emb=0, name='Винт М3', mark='', docs=[], spw=[])]
        return base, dict(project='t', stamp='1', rows=rows, files={'d': str(base / 'Крышка.cdw'), 's': str(base / 'Блок.spw')})

    def facts(self, base, snapshot, **params):
        with patch.dict(self.space, snapshot=snapshot, rootfile=lambda: base / 'Блок.a3d', project_base=lambda root: base):
            return self.app['record200'](params)

    def test_versions(self):
        base, snapshot = self.project()
        first = self.facts(base, snapshot)
        self.assertEqual(first['models'], {'fa': True, 'fk': True})
        # The drawing and the specification were never read: no texts, and it is said so.
        self.assertFalse(first['stamps']['d']['now'])
        self.assertNotIn('name', first['stamps']['d'])
        self.assertFalse(first['specs']['s']['now'])
        self.assertEqual(self.facts(base, snapshot, sig=first['sig']), {'same': True})

        # The model is saved in КОМПАС past the program, the drawing is gone.
        (base / 'Крышка.m3d').write_bytes(b'longer')
        (base / 'Крышка.cdw').unlink()
        second = self.facts(base, snapshot, sig=first['sig'])
        self.assertNotIn('same', second)
        self.assertEqual(second['models']['fa'], True)
        self.assertEqual(second['models']['fk'], self.app['pathstat'](base / 'Крышка.m3d'))
        self.assertIsNone(second['stamps']['d']['now'])

    def test_specification(self):
        base, snapshot = self.project()
        spw = base / 'Блок.spw'
        lines = [dict(docs=[str(base / 'Крышка.m3d')], pos='1', mark='А.2', name='Крышка старая'),
                 dict(docs=[], pos='2', mark='', name='Винт  М3')]
        self.space['SB_SHEETS180'].mkdir(parents=True, exist_ok=True)
        name = self.app['ident'](('record200', str(spw).casefold(), self.app['pathstat'](spw)))
        (self.space['SB_SHEETS180'] / (name + '.json')).write_text(json.dumps(dict(rows=lines, cells={'1': 'Блок', '2': 'А.1'}), ensure_ascii=False), 'utf8')
        spec = self.facts(base, snapshot)['specs']['s']
        self.assertTrue(spec['now'])
        self.assertEqual((spec['name'], spec['mark']), ('Блок', 'А.1'))
        # A row with a model is found by the file though its name is old, a standard item by its text.
        self.assertEqual(spec['rows'], {'k': dict(pos='1', mark='А.2', name='Крышка старая'), 'v': dict(pos='2', mark='', name='Винт  М3')})

        # The specification is saved in КОМПАС: the former texts are not shown as the present ones.
        spw.write_bytes(b'longer')
        spec = self.facts(base, snapshot)['specs']['s']
        self.assertFalse(spec['now'])
        self.assertNotIn('rows', spec)


if __name__ == '__main__':
    unittest.main()
