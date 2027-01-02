import os
import runpy
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch


class ProjectEdits2(unittest.TestCase):
    def setUp(self):
        profile = tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        self.folder = Path(profile.name)
        app = Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'
        with patch.dict(os.environ, LOCALAPPDATA=profile.name):
            self.g = runpy.run_path(str(app))['useemb'].__globals__

    def model(self, count):
        mgr = SimpleNamespace(CurrentEmbodimentIndex=0, EmbodimentCount=count, SetCurrentEmbodiment=Mock())
        doc = SimpleNamespace(Name='ножка коптера.m3d', TopPart=mgr)
        self.g['CastTo'] = lambda obj, iface: obj
        return doc

    def test_excluded_occurrence_of_single_embodiment(self):
        doc = self.model(1)
        self.assertIs(self.g['useemb'](doc, -1), doc.TopPart)
        doc.TopPart.SetCurrentEmbodiment.assert_not_called()

    def test_unknown_embodiment_never_guessed(self):
        for count in (0, 2, 4):
            doc = self.model(count)
            with self.assertRaisesRegex(ValueError, 'Не определено исполнение'):
                self.g['useemb'](doc, -1)
            doc.TopPart.SetCurrentEmbodiment.assert_not_called()

    def test_known_embodiment_is_selected_and_verified(self):
        doc = self.model(2)
        with self.assertRaisesRegex(ValueError, 'Исполнение недоступно'):
            self.g['useemb'](doc, 1)
        doc.TopPart.SetCurrentEmbodiment.assert_called_once_with(1)

    def test_draft_reads_only_project_keys_and_detects_changed_files(self):
        path = self.folder / 'узел.spw'
        path.write_bytes(b'original')
        state = dict(project='test', files={'sp': str(path)})
        def versions():
            return self.g['draft_versions2']({'keys': ['sp', 'sp', str(path)]}, state)['versions']
        before = versions()
        self.assertEqual(list(before), ['sp'])
        path.write_bytes(b'changed content')
        self.assertNotEqual(before, versions())
        path.unlink()
        self.assertEqual(versions(), {'sp': ''})
