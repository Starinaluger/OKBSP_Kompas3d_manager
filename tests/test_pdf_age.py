import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class PdfAge(unittest.TestCase):
    """«PDF» in «Просмотр» asks whether the PDF is older than its file. KOMPAS must not be touched for it."""

    def setUp(self):
        profile = tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        self.folder = Path(profile.name)
        launcher = Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'
        with patch.dict(os.environ, LOCALAPPDATA=profile.name):
            self.app = runpy.run_path(str(launcher))
        self.scope = self.app['spec_preview'].__globals__
        self.cdw, self.pdf = self.folder / 'Вал.cdw', self.folder / 'Вал.pdf'
        for p in (self.cdw, self.pdf):
            p.touch()

    def ask(self, cdw, pdf):
        os.utime(self.cdw, (cdw, cdw))
        os.utime(self.pdf, (pdf, pdf))
        shot = dict(project='p', rows=[dict(docs=['c'], spw=[])], files=dict(c=str(self.cdw), d=str(self.pdf)))

        def never(*args):
            raise AssertionError('КОМПАС не нужен')
        with patch.dict(self.scope, snapshot=shot, connect=never, prepare_spec_sheet200=never):
            return self.app['spec_preview'](dict(key='c', drawing=True, pdf='d', check=True))

    def test_age(self):
        self.assertEqual(self.ask(2000, 1000), dict(state='stale'))
        self.assertEqual(self.ask(1000, 2000), dict(state='current'))


if __name__ == '__main__':
    unittest.main()
