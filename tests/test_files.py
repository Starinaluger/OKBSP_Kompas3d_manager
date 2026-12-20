"""Изолированные проверки операций Windows. КОМПАС и рабочие проекты не нужны."""
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class Files(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base = Path(temp.name).resolve()
        self.p = self.base / 'Проект'
        self.p.mkdir()
        self.root = self.p / 'Сборка.a3d'
        self.root.write_bytes(b'model')
        with patch.dict(os.environ, LOCALAPPDATA=str(self.base)):
            app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        self.action = app['files_action']
        self.state = self.action.__globals__
        self.state['snapshot'] = dict(rows=[dict(filename=str(self.root), file=True, a=True, uid='1')], files={})
        self.state['recycle'] = lambda paths: self.fail('Нельзя удалять сборку')
        for name in ('А', 'Б', 'В'):
            self.call('make', name=name)
        self.paths = ['А/имя.txt', 'Б/имя.txt']
        for i, name in enumerate(self.paths):
            (self.p / name).write_bytes(bytes([i]))

    def call(self, action, **kwargs):
        return self.action(dict(action=action, **kwargs))

    def test_conflict_before_move(self):
        self.assertEqual(len(self.call('list', query='ИМЯ')['items']), 2)
        with self.assertRaises(ValueError):
            self.call('paste', paths=self.paths, target='В', move=True)
        self.assertFalse(list((self.p / 'В').iterdir()))
        for i, name in enumerate(self.paths):
            self.assertEqual((self.p / name).read_bytes(), bytes([i]))

    def test_copy_and_move(self):
        self.call('paste', paths=self.paths, target='В')
        self.assertEqual(sorted(p.read_bytes() for p in (self.p / 'В').iterdir()), [b'\0', b'\1'])
        with self.assertRaises(ValueError):
            self.call('paste', paths=self.paths[:1], target='В', move=True)
        self.call('paste', paths=self.paths[:1], target='', move=True)
        self.call('rename', paths=['имя.txt'], name='тест.txt')
        self.assertEqual((self.p / 'тест.txt').read_bytes(), b'\0')

    def test_boundaries(self):
        with self.assertRaises(ValueError):
            self.call('list', path='..')
        for action in ('delete', 'rename', 'paste'):
            with self.assertRaises(ValueError):
                self.call(action, paths=[self.root.name], name='x.a3d', target='В', move=True)

    def test_open_model(self):
        opened = []
        def fake_open(path):
            opened.append(path)
            return type('Document', (), {'ReadOnly': False})()
        self.state['open_for_edit'] = fake_open
        self.call('open', paths=[self.root.name])
        self.assertEqual(opened, [self.root])

    def test_step_plan(self):
        (self.p / 'test.step').write_bytes(b'mock')
        self.state.update(connect=lambda: None, step_to_part=lambda source, dest: (1, 0))
        item = dict(path='test.step', name='Корпус')
        result = self.call('step', target='А', items=[item])
        self.assertEqual(Path(result['done'][0]['path']), Path('А/Корпус.m3d'))
        with self.assertRaises(ValueError):
            self.call('step', target='А', items=[item, item])

    def test_standard_part_name(self):
        target = self.state['standard_target46']
        row = dict(name='Манжета 18 / 3')
        self.assertEqual(target(self.root, row), self.p / 'Манжета 18 - 3.m3d')
        self.assertEqual(target(self.root, row, 'Подшипник.m3d'), self.p / 'Подшипник.m3d')
        for name in ('PLib_Bearing', 'plib_x.m3d', '../test', '', '.m3d'):
            with self.assertRaises(ValueError):
                target(self.root, row, name)

    def test_free_folder_protects_loaded_assembly(self):
        self.state['projects'] = {'opened': self.state['snapshot']}
        self.state['browse_home'] = lambda: self.p
        args = dict(paths=[self.root.name], free=True)
        self.assertTrue(self.call('check', **args)['root'])
        with self.assertRaises(ValueError):
            self.call('rename', name='Другая.a3d', **args)
        with self.assertRaises(ValueError):
            self.call('paste', target='В', move=True, **args)
        with self.assertRaises(ValueError):
            self.call('delete', used=1, **args)
        self.assertEqual(self.root.read_bytes(), b'model')

    def test_changed_home_cannot_move_namesake(self):
        self.state['browse_home'] = lambda: self.p / 'Б'
        with self.assertRaisesRegex(ValueError, 'Папка изменилась'):
            self.call('rename', free=True, paths=['имя.txt'], name='новый.txt',
                      expectedFolder=str(self.p / 'А'))
        self.assertEqual((self.p / 'Б/имя.txt').read_bytes(), b'\1')

    def test_browse_unicode_and_natural_order(self):
        for name in ['10', '2', '²']:
            (self.p / name).mkdir()
        items = self.state['browse_action']({'action':'browse', 'path':str(self.p)})['items']
        names = [item['name'] for item in items]
        self.assertLess(names.index('2'), names.index('10'))
        self.assertIn('²', names)
