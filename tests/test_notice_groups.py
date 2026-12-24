"""Группы извещений: создание по строкам «Структуры», номер изменения, сохранение. Файлы временные, КОМПАС не нужен."""
import json
import os
import runpy
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parent))
from test_notice_journal import cdw, spw


class Groups(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        base = Path(temp.name).resolve()
        rkd = base / 'Изделие' / '01 РКД'
        rkd.mkdir(parents=True)
        root = rkd / 'Сборка.a3d'
        root.write_bytes(b'model')
        with patch.dict(os.environ, LOCALAPPDATA=str(base)):
            app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        self.app = app['notice_journal200'].__globals__
        self.assertTrue(str(self.app['storage']).startswith(str(base)))
        self.app['storage'].mkdir(parents=True, exist_ok=True)
        import zipfile
        files = {}
        for key, name, raw in (
                ('c1', 'Корпус.cdw', cdw([(2, 'АБВГ.301111.002'), (110, 'Иванов')])),
                ('c2', 'Шток.cdw', cdw([(2, 'АБВГ.301111.003'), (110, 'Иванов'), (140, '1'), (160, 'АБВГ.34-2026-1')])),
                ('s1', 'Сборка.spw', spw([(2, 'АБВГ.301111.001'), (110, 'Иванов')]))):
            p = rkd / name
            with zipfile.ZipFile(p, 'w') as z:
                z.writestr('Contents', raw)
            files[key] = str(p)
        row = lambda uid, name, mark, **k: dict(dict(uid=uid, name=name, mark=mark, filename=str(root), file=True, a=False, docs=[], spw=[]), **k)
        self.app['snapshot'] = dict(project='t', files=files, rows=[
            row('0', 'Сборка', 'АБВГ.301111.001', a=True, spw=['s1']), row('1', 'Корпус', 'АБВГ.301111.002', docs=['c1']),
            row('2', 'Шток', 'АБВГ.301111.003', docs=['c2']), row('3', 'Шток', 'АБВГ.301111.003', docs=['c2']), row('4', 'Винт', '')])
        self.act = lambda action, **k: self.app['notices_action200'](dict(action=action, **k))

    def test_new_group(self):
        got = self.act('group-new', uids=['0', '1', '2', '3', '4'])
        items = got['groups'][0]['items']
        self.assertEqual([x['name'] for x in items], ['АБВГ.301111.001 Сборка', 'АБВГ.301111.002 Корпус', 'АБВГ.301111.003 Шток'])
        self.assertEqual([x['izm'] for x in items], [1, 1, 2])
        self.assertEqual([x['docs'][0]['key'] for x in items], ['s1', 'c1', 'c2'])
        self.assertEqual(got['skipped'], ['Винт'])
        # Второе извещение на тот же чертёж — следующее изменение, и у группы своё имя.
        again = self.act('group-new', uids=['1'])['groups']
        self.assertEqual(again[0]['items'][0]['izm'], 2)
        self.assertNotEqual(again[0]['name'], again[1]['name'])
        self.assertEqual(self.act('groups')['groups'], again)
        with self.assertRaisesRegex(ValueError, 'нет чертежей'):
            self.act('group-new', uids=['4'])

    def test_save(self):
        got = self.act('group-new', uids=['1', '2'])
        pack = [dict(g, items=[dict(x, docs=[d['path'] for d in x['docs']]) for x in g['items']]) for g in got['groups']]
        pack[0]['items'].reverse()
        pack[0]['items'][0].update(name='  Замена   штока ', number='АБВГ.40-2026-1/2', izm=3)
        saved = self.act('group-save', groups=pack, rev=got['rev'])
        first = saved['groups'][0]['items'][0]
        self.assertEqual((first['name'], first['number'], first['izm'], first['docs'][0]['key']), ('Замена штока', 'АБВГ.40-2026-1/2', 3, 'c2'))
        with self.assertRaisesRegex(ValueError, 'в другом окне'):
            self.act('group-save', groups=pack, rev=got['rev'])
        pack[0]['items'][0]['izm'] = 0
        with self.assertRaisesRegex(ValueError, 'от 1 до 99'):
            self.act('group-save', groups=pack, rev=saved['rev'])
        # Группа без извещений исчезает.
        pack[0]['items'] = []
        self.assertEqual(self.act('group-save', groups=pack, rev=saved['rev'])['groups'], [])

    def test_izm_and_damaged(self):
        self.assertEqual(self.act('izm')['izm'], {'c2': dict(n=1, number='АБВГ.34-2026-1', id=self.app['notice_key200']('АБВГ.34-2026-1'))})
        path = self.app['notice_groups_path200']()
        path.write_text('{', 'utf8')
        # Испорченный файл не затирается новым списком.
        with self.assertRaisesRegex(ValueError, 'не читается'):
            self.act('group-new', uids=['1'])
        self.assertEqual(path.read_text('utf8'), '{')
        path.write_text(json.dumps(dict(rev=1, groups=[])), 'utf8')
        self.assertEqual(self.act('groups')['groups'], [])


if __name__ == '__main__':
    unittest.main()
