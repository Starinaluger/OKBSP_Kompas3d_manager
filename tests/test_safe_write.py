"""Запись «всё или ничего»: проверка документов заранее, возврат файлов, прерванная запись. КОМПАС не нужен."""
import json
import os
import runpy
import subprocess
import sys
import tempfile
import unittest
from contextlib import nullcontext
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch


class SafeWrite(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        with patch.dict(os.environ, LOCALAPPDATA=cls.temp.name):
            cls.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        cls.space = cls.app['back200'].__globals__
        cls.space['storage'] = cls.space['storage'].resolve()

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def folder(self):
        return Path(tempfile.mkdtemp(dir=self.temp.name)).resolve()

    def test_papers(self):
        base = self.folder()
        for name in ('Крышка.cdw', 'Крышка.spw', 'Блок.spw', 'Чужой.cdw'):
            (base / name).write_bytes(b'x')
        files = {'d': str(base / 'Крышка.cdw'), 's': str(base / 'Крышка.spw'), 'b': str(base / 'Блок.spw'), 'x': str(base / 'Чужой.cdw'), 'gone': str(base / 'Нет.cdw')}
        rows = [dict(uid='a', file='a', filename=str(base / 'Блок.a3d'), emb=0, docs=[], spw=['b']),
                dict(uid='k', file='k', filename=str(base / 'Крышка.m3d'), emb=0, docs=['d', 'gone'], spw=['s']),
                dict(uid='x', file='x', filename=str(base / 'Чужой.m3d'), emb=0, docs=['x'], spw=[])]
        found = self.app['papers200'](rows, files, {base / 'Крышка.m3d': {0: {'name': 'Дно'}}}, {'a': {}})
        self.assertEqual({p.name for p in found}, {'Крышка.cdw', 'Крышка.spw', 'Блок.spw'})
        # A colour or a material does not touch the documents.
        self.assertEqual(self.app['papers200'](rows, files, {base / 'Крышка.m3d': {0: {'color': '#fff'}}}, {}), {})

        busy = self.app['papers_busy200'](found, base, {base / 'Блок.spw': SimpleNamespace(Changed=True), base / 'Крышка.cdw': SimpleNamespace(Changed=False)})
        self.assertEqual({p.name: x for p, x in busy.items()}, {'Блок.spw': 'в нём несохранённые правки в КОМПАСе'})

    def test_held_by_another_program(self):
        base = self.folder()
        path = base / 'Крышка.cdw'
        path.write_bytes(b'x')
        with path.open('rb'):
            # Python lets others write; a program that does not is told by held200.
            with patch.dict(self.space, held200=lambda p: True):
                self.assertEqual(self.app['papers_busy200']({path: 'd'}, base, {}), {path: 'он занят другой программой'})

    def test_back(self):
        base, backup = self.folder(), self.folder()
        (base / 'sub').mkdir()
        for name in ('a.m3d', 'sub/b.cdw', 'same.spw'):
            (base / name).write_bytes(b'before')
            (backup / name).parent.mkdir(exist_ok=True)
            import shutil
            shutil.copy2(base / name, backup / name)
        (backup / 'changes.json').write_text('{}')
        (backup / 'До переименования').mkdir()
        (backup / 'До переименования' / 'a.m3d').write_bytes(b'before')
        (base / 'a.m3d').unlink()
        made = base / 'new.m3d'
        made.write_bytes(b'new')
        (base / 'sub' / 'b.cdw').write_bytes(b'after')
        self.assertEqual(self.app['back200'](backup, base, [made]), [])
        self.assertEqual({str(p.relative_to(base)): p.read_bytes() for p in base.rglob('*') if p.is_file()},
                         {'a.m3d': b'before', 'sub\\b.cdw': b'before', 'same.spw': b'before'})

    def test_unfinished(self):
        base = self.folder()
        storage = self.space['storage']
        backup = storage / 'Резервные копии' / '2026-12-24_03-00-00_abcde'
        backup.mkdir(parents=True)
        model, new = base / 'a.m3d', base / 'b.m3d'
        model.write_bytes(b'before')
        import shutil
        shutil.copy2(model, backup / 'a.m3d')
        unfinished = self.app['unfinished200']
        self.app['writing_note200'](backup, base, {model: new})
        note = storage / 'Незаконченные записи' / (backup.name + '.json')
        # Nothing was changed yet: the note goes away by itself.
        self.assertEqual(unfinished(base), [])
        self.assertFalse(note.exists())

        self.app['writing_note200'](backup, base, {model: new})
        model.write_bytes(b'half')
        new.write_bytes(b'half')
        data = json.loads(note.read_text('utf8'))
        # Another window of the program is still writing.
        other = subprocess.Popen([sys.executable, '-c', 'input()'], stdin=subprocess.PIPE)
        try:
            note.write_text(json.dumps(dict(data, pid=other.pid)), 'utf8')
            self.assertEqual(unfinished(base), [])
        finally:
            other.communicate(b'\n')
        self.assertEqual([(x['id'], x['files']) for x in unfinished(base)], [(backup.name, ['a.m3d'])])
        self.assertEqual(unfinished(self.folder()), [])
        with patch.dict(self.space, opened=lambda: {}):
            self.app['unfinished_back200'](backup.name, base)
        self.assertEqual((model.read_bytes(), new.exists(), unfinished(base)), (b'before', False, []))

    def stamp(self, cells, patch_, typed=None, strict=True, keeps=True):
        """keeps=False: КОМПАС says it has saved the drawing, the file holds the former text."""
        base = self.folder()
        path = base / 'Крышка.cdw'
        path.write_bytes(b'before')
        saved, opens = dict(cells), []

        def open_(*a):
            now = {k: SimpleNamespace(Str=v) for k, v in saved.items()}
            stamp = SimpleNamespace(Text=lambda n: now[n], Update=lambda: None)
            doc = SimpleNamespace(PathName=str(path), ReadOnly=False, Changed=False, Close=lambda how: None,
                                  LayoutSheets=SimpleNamespace(Count=1, Item=lambda n: SimpleNamespace(Stamp=stamp)))

            def save():
                path.write_bytes(b'after')
                if keeps:
                    saved.update({k: v.Str for k, v in now.items()})
            doc.Save = save
            opens.append(1)
            return doc
        model = base / 'Крышка.m3d'
        row = dict(filename=str(model), file='m', emb=0, name='Крышка', mark='АБВ.1', docs=['d'])
        run = self.app['follow_names200']
        with patch.dict(run.__globals__, app=SimpleNamespace(HideMessage=0, Documents=SimpleNamespace(Open=open_)), opened=lambda: {}, time=SimpleNamespace(sleep=lambda n: None)):
            try:
                result = run({model: {0: patch_}} if patch_ else {}, [row], {'d': str(path)}, base, base / 'backup', typed, strict)
            except ValueError as error:
                result = str(error)
        return result, saved, path.read_bytes(), len(opens)

    def test_read_back(self):
        result, saved, data, opens = self.stamp({1: 'Крышка', 2: 'АБВ.1'}, {'name': 'Дно'})
        self.assertEqual((saved[1], data, opens), ('Дно', b'after', 2))
        result, saved, data, opens = self.stamp({1: 'Крышка', 2: 'АБВ.1'}, {'name': 'Дно'}, keeps=False)
        self.assertTrue(result.startswith('Документы не обновлены: Крышка.cdw'), result)
        self.assertIn('в файле осталось «Крышка»', result)
        # Two tries, and the file is as it was.
        self.assertEqual((data, opens), (b'before', 4))
        result, saved, data, opens = self.stamp({1: 'Крышка', 2: 'АБВ.1'}, {'name': 'Дно'}, keeps=False, strict=False)
        self.assertIn('Штамп не обновлён: Крышка.cdw', result[2][0])

    def test_typed(self):
        """Имя вписано в сам штамп: оно ставится, даже если прежний текст был чужим."""
        result, saved, data, opens = self.stamp({1: 'Чужое', 2: 'АБВ.777'}, {'name': 'Дно'}, {'d': {'1': 'Дно\nСборочный чертеж'}})
        self.assertEqual((saved, result[2]), ({1: 'Дно\nСборочный чертеж', 2: 'АБВ.777'}, []))


if __name__ == '__main__':
    unittest.main()
