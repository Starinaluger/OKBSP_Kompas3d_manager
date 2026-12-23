import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class LinksWindow(unittest.TestCase):
    """The server side of «Связи» (18-spec-format.py) and the file for the browser (28-run.py), without КОМПАС."""

    def setUp(self):
        profile = tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        self.folder = Path(profile.name).resolve() / 'Проект'
        self.folder.mkdir()
        launcher = Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'
        with patch.dict(os.environ, LOCALAPPDATA=profile.name):
            self.app = runpy.run_path(str(launcher))
        self.scope = self.app['run'].__globals__
        for name in ('Узел.a3d', 'Узел.spw', 'Вал.m3d', 'CDW/Вал.cdw', 'CDW/Другой.cdw', 'Old/Вал.cdw'):
            p = self.folder / name
            p.parent.mkdir(exist_ok=True)
            p.touch()
        self.part = dict(uid='u', a=False, filename=str(self.folder / 'Вал.m3d'), name='Вал', docs=[], spw=[])
        self.owner = dict(filename=str(self.folder / 'Узел.a3d'))
        self.patches = dict(snapshot=dict(project='p', stamp='s', rows=[self.part], files={}),
                            rootfile=lambda: self.folder / 'Узел.a3d', project_base=lambda root: self.folder)

    def test_what_is_attached(self):
        lines = [dict(section=20, format='А4', pos='7', mark='', name='Вал', docs=[self.part['filename'], r'C:\P\Вал.cdw'])]
        self.assertEqual(self.app['format_links200'](lines, [self.part]), {'u': dict(pos='7', format='А4', docs=['Вал.cdw'])})

    def test_files_of_the_project(self):
        with patch.dict(self.scope, self.patches):
            got = self.app['format_files200'](dict(uid='u'), [self.part])['files']
        self.assertEqual([(x['name'], x['folder']) for x in got], [('Вал.cdw', 'CDW'), ('Другой.cdw', 'CDW')])

    def attach(self, job):
        def stop():
            raise RuntimeError('дошло до КОМПАСа')
        with patch.dict(self.scope, dict(self.patches, connect=stop)):
            self.app['format_attach200'](dict(stamp='s', jobs=[job]), {}, self.owner, self.folder / 'Узел.spw', [self.part])

    def test_only_a_file_that_was_offered(self):
        with patch.dict(self.scope, self.patches):
            key = self.app['format_files200'](dict(uid='u'), [self.part])['files'][1]['key']
        with self.assertRaisesRegex(ValueError, 'не относится'):
            self.attach(dict(uid='u', key=key))
        with self.assertRaisesRegex(ValueError, 'не выбран'):
            self.attach(dict(uid='u', key='чужой', other=True))
        with self.assertRaisesRegex(RuntimeError, 'КОМПАС'):
            self.attach(dict(uid='u', key=key, other=True))
        outside = self.folder.parent / 'Чужой.cdw'
        outside.touch()
        self.scope['spec_doc_keys200'][('p', 'x')] = outside
        with self.assertRaisesRegex(ValueError, 'из папки проекта'):
            self.attach(dict(uid='u', key='x', other=True))

    def test_file_for_the_browser(self):
        p = self.app['browser_file200'](self.folder, 'Менеджер проекта.exe')
        text = p.read_text('utf8')
        self.assertEqual(p.name, 'Открыть в браузере.html')
        self.assertIn(self.app['url'] + '/', text)
        self.assertIn('«Менеджер проекта.exe»', text)
        self.assertNotIn('@', text)
        self.assertIsNone(self.app['browser_file200'](self.folder / 'нет такой', 'x.exe'))


if __name__ == '__main__':
    unittest.main()
