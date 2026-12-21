"""Файл структуры для мобильной версии. КОМПАС и рабочие проекты не нужны."""
import json
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class Mobile(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base = Path(temp.name).resolve()
        with patch.dict(os.environ, LOCALAPPDATA=str(self.base)):
            app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        self.state = app['mobile_save'].__globals__
        self.state['storage'] = self.base / 'storage'
        self.state['storage'].mkdir()
        p = self.base / 'Проект'
        (p / '01 РКД').mkdir(parents=True)
        self.project = p
        p = p / '01 РКД'
        self.snapshot = dict(project='a' * 24, stamp='20.12.2026 12:00:00', files={
            'k1': str(p / 'Сборка.a3d'), 'k2': str(p / 'Детали' / 'Крышка.m3d'),
            'k3': str(p / 'Чертежи' / 'Крышка.cdw'), 'k4': str(self.base / 'Чужая.m3d')},
            rows=[
                dict(id=0, parent=None, filename=str(p / 'Сборка.a3d'), file='k1', name='Корпус', mark='ОКБСП.301.000', type='Сборка', qty=1, total=1),
                dict(id=1, parent=0, filename=str(p / 'Детали' / 'Крышка.m3d'), file='k2', name='Крышка', type='Деталь', qty=2, total=2, mat='Сталь 20', mass=1.25, docs=['k3']),
                dict(id=2, parent=0, filename=str(self.base / 'Чужая.m3d'), file='k4', name='Чужая', type='Деталь'),
            ])

    def test_tree_and_write(self):
        tree = self.state['mobile_tree'](self.snapshot)
        self.assertEqual(tree['root'], 'Сборка.a3d')
        self.assertEqual(tree['rows'][1]['file'], 'Детали/Крышка.m3d')
        self.assertEqual(tree['rows'][1]['docs'], ['Чертежи/Крышка.cdw'])
        self.assertTrue(Path(tree['rows'][2]['file']).is_absolute())
        self.state['mobile_write'](self.snapshot['project'], tree)
        # The assembly lies in «01 РКД»: the file goes to the home folder of the project, one level above.
        target = self.project / 'Сборка · структура ОКБСП.json'
        saved = json.loads(target.read_text(encoding='utf8'))
        self.assertEqual([r['name'] for r in saved['rows']], ['Корпус', 'Крышка', 'Чужая'])
        self.assertEqual(saved['place'], '01 РКД')
        self.assertEqual(sorted(x.name for x in self.project.iterdir()), ['01 РКД', target.name])

    def test_moves_with_home_folder(self):
        sid = self.snapshot['project']
        self.state['mobile_write'](sid, self.state['mobile_tree'](self.snapshot))
        first = self.project / 'Сборка · структура ОКБСП.json'
        self.assertTrue(first.is_file())
        self.state['project_base'] = lambda root: root.parent
        self.state['mobile_write'](sid, self.state['mobile_tree'](self.snapshot))
        self.assertFalse(first.exists())
        self.assertTrue((self.project / '01 РКД' / first.name).is_file())

    def test_missing_project_folder_gets_nothing(self):
        self.state['project_base'] = lambda root: self.base / 'Нет такой'
        self.state['mobile_write'](self.snapshot['project'], self.state['mobile_tree'](self.snapshot))
        self.assertFalse((self.base / 'Нет такой').exists())

    def test_errors_do_not_break_keepstate(self):
        self.state['mobile_save'](dict(project='b' * 24, rows=[dict(name='без пути')]))
        self.state['mobile_save']({})


if __name__ == '__main__':
    unittest.main()
