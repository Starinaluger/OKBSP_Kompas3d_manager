import os
import re
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

SRC = Path(__file__).resolve().parents[1] / 'src'


class Preflight(unittest.TestCase):
    """Проверка перед записью: форма ответа и кто его читает."""

    def setUp(self):
        profile = tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        self.folder = Path(profile.name).resolve()
        with patch.dict(os.environ, LOCALAPPDATA=profile.name):
            self.scope = runpy.run_path(str(SRC / 'Менеджер проекта.pyw'))['preflight'].__globals__
        self.part = self.folder / 'Кольцо.m3d'
        self.part.write_bytes(b'x')
        row = dict(id=0, uid='u', parent=None, a=False, file='p', filename=str(self.part))
        self.scope.update(snapshot=dict(project='p', rows=[row], files=dict(p=str(self.part))), connect=lambda: None, opened=lambda: {},
                          rootfile=lambda: self.part, project_base=lambda root: self.folder)

    def ask(self, name):
        return self.scope['preflight'](dict(changes=[dict(uid='u', k='idx', value=name)]))

    def test_free_name_has_nothing_against(self):
        self.assertEqual(self.ask('Кольцо новое'), dict(errors={}, replaceable={}))

    def test_busy_name_can_be_replaced(self):
        (self.folder / 'Кольцо старое.m3d').write_bytes(b'y')
        self.assertEqual(self.ask('Кольцо старое'), dict(errors={}, replaceable={'u:idx': 'Кольцо старое.m3d'}))

    def test_bad_name_is_an_error(self):
        self.assertIn('нельзя', self.ask('Кольцо?')['errors']['u:idx'])

    def test_the_page_reads_the_answer_in_known_places(self):
        """stops200 и окно «Записать»; остальные зовут stops200. Вопрос stale:true сверяет только даты, его ответ другой."""
        found = sorted(p.name for p in (SRC / 'ui' / 'js').glob('*.js') for _ in re.findall(r"request\('/preflight'(?!,\{stale:true)", p.read_text('utf8')))
        self.assertEqual(found, ['10-apply.js', '89-record200.js'])


if __name__ == '__main__':
    unittest.main()
