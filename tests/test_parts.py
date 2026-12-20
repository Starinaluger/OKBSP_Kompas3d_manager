"""Запуск из корня проекта: python -m unittest discover -s tests."""
import shutil
import tempfile
import unittest
from pathlib import Path

from check_parts import SRC, check


class Parts(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.src = Path(tmp.name)
        for name in ('py', 'ui'):
            shutil.copytree(SRC / name, self.src / name)

    def test_missing_python(self):
        (self.src / 'py/19-folder.py').rename(self.src / 'disabled')
        with self.assertRaisesRegex(ValueError, '19-folder'):
            check(self.src)

    def test_missing_ui(self):
        (self.src / 'ui/js/09-save.js').rename(self.src / 'disabled')
        with self.assertRaisesRegex(ValueError, '09-save'):
            check(self.src)

    def test_duplicate_include(self):
        with (self.src / 'ui/page.html').open('a', encoding='utf8') as f:
            f.write('/*@include js/09-save.js*/\n')
        with self.assertRaisesRegex(ValueError, '09-save'):
            check(self.src)
