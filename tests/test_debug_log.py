"""Журнал отладки и чтение ссылок, когда документ закрылся по ходу дела. КОМПАС не нужен."""
import json
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch


class Log(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.base = Path(temp.name).resolve()
        with patch.dict(os.environ, LOCALAPPDATA=str(self.base)):
            self.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        self.g = self.app['log200'].__globals__

    def text(self):
        return ''.join(p.read_text('utf8') for p in self.app['log_folder200']().glob('*.log'))

    def test_error_and_files(self):
        def work():
            self.app['log_file200'](Path('Пружина.m3d'), 'открываю')
            raise ValueError('Не открылся файл')
        with self.assertRaises(ValueError):
            self.app['logged200']('/apply', {'changes': [{'k': 'idx'}]}, work)
        text = self.text()
        for part in ('> /apply', '"k": "idx"', 'открываю Пружина.m3d', '! /apply', 'Не открылся файл', 'Traceback'):
            self.assertIn(part, text)
        self.app['log_file200'](Path('Вал.m3d'), 'открываю')
        self.assertNotIn('Вал.m3d', self.text())

    def test_poll_is_not_repeated(self):
        def work():
            raise ValueError('КОМПАС закрыт')
        for _ in range(3):
            with self.assertRaises(ValueError):
                self.app['logged200']('/spwSheet200', {}, work)
        self.assertEqual(self.text().count('! /spwSheet200'), 1)
        self.assertEqual(self.app['logged200']('/spwSheet200', {}, lambda: 5), 5)
        self.assertNotIn('готово', self.text())

    def test_old_days_go(self):
        folder = self.app['log_folder200']()
        folder.mkdir(parents=True)
        for n in range(1, 21):
            (folder / f'2026-01-{n:02}.log').write_text('x', 'utf8')
        (folder / 'моё.log').write_text('x', 'utf8')
        self.app['log200']('строка')
        names = sorted(p.name for p in folder.iterdir())
        self.assertEqual(len(names), 15)
        self.assertIn('моё.log', names)
        self.assertNotIn('2026-01-01.log', names)

    def test_closed_meanwhile(self):
        class Gone:
            @property
            def PathName(self):
                raise OSError('closed')
        live = lambda p: SimpleNamespace(PathName=str(p), Changed=False, Close=lambda how: None)
        folder = self.base / 'Проект'
        folder.mkdir()
        part = folder / 'Пружина.m3d'
        part.write_bytes(b'part')
        calls = []

        def open_(path, *_):
            calls.append(path)
            # КОМПАС gives nothing the first time.
            return live(part) if len(calls) > 1 else None
        app = SimpleNamespace(Documents=SimpleNamespace(Open=open_, Count=0))
        with patch.dict(self.g, app=app, links=lambda d: {folder / 'Вал.m3d'}):
            refs, errors, hits = self.app['dependency_index'](folder, {part: Gone()})
            self.assertEqual((refs, errors, hits, len(calls)), ({part: {folder / 'Вал.m3d'}}, [], 0, 2))
            # Known already: a file open without edits is not read again, one with edits is.
            self.assertEqual(self.app['dependency_index'](folder, {part: live(part)})[2], 1)
            dirty = live(part)
            dirty.Changed = True
            self.assertEqual(self.app['dependency_index'](folder, {part: dirty})[2], 0)
            self.assertEqual(len(calls), 2)

    def test_failure_keeps_what_was_read(self):
        folder = self.base / 'Проект'
        folder.mkdir()
        for name in ('А.m3d', 'Б.m3d'):
            (folder / name).write_bytes(name.encode())
        live = lambda p: SimpleNamespace(PathName=str(p), Changed=False, Close=lambda how: None)
        app = SimpleNamespace(Documents=SimpleNamespace(Open=lambda p, *_: live(p) if Path(p).name == 'А.m3d' else None, Count=0))
        with patch.dict(self.g, app=app, links=lambda d: set()):
            with self.assertRaises(ValueError):
                self.app['dependency_index'](folder, {})
        kept = json.loads(self.app['refcachefile'](folder).read_text('utf8'))
        self.assertEqual([Path(k).name for k in kept], ['А.m3d'])

    def strange(self, copy_links, needed=False, copy_opens=True):
        """КОМПАС отдаёт чужой документ вместо файла, не входящего в сборку."""
        folder = self.base / 'Проект'
        folder.mkdir()
        good, bad = folder / 'А.m3d', folder / 'Пружина.m3d'
        for p in (good, bad):
            p.write_bytes(p.name.encode())
        closed = []
        docs = SimpleNamespace(Count=0)

        def open_(path, *_):
            path = Path(path)
            if path.parent != folder and not copy_opens:
                return None
            docs.Count += 1

            def close(how):
                docs.Count -= 1
                closed.append(path.name)
            other = folder / 'Другая' / 'Пружина.m3d'
            return SimpleNamespace(PathName=str(other if path == bad else path), Visible=False, Changed=False, Close=close)
        docs.Open = open_
        app = SimpleNamespace(Documents=docs, HideMessage=0)
        read = lambda d: copy_links if Path(d.PathName).parent != folder else set()
        with patch.dict(self.g, app=app, links=read):
            result = self.app['dependency_index'](folder, {}, wanted={'Крышка.m3d'}, needed={bad} if needed else ())
            before = len(closed)
            again = self.app['dependency_index'](folder, {}, wanted={'Крышка.m3d'})
            if copy_opens:
                # Remembered: КОМПАС is not asked for it a second time.
                self.assertEqual((again[0][bad], again[2], len(closed)), (set(), 2, before))
        self.assertEqual(docs.Count, 0)
        self.assertIn('Пружина.m3d', closed)
        self.assertEqual(list((self.app['storage'] / 'Временные копии').iterdir()), [])
        return result, bad

    def test_stranger_is_read_from_a_copy(self):
        (refs, errors, _), bad = self.strange({Path('Вал.m3d')})
        self.assertEqual((refs[bad], errors), (set(), []))
        self.assertIn('КОМПАС отдал', self.text())

    def test_stranger_with_the_link_stops(self):
        with self.assertRaisesRegex(ValueError, 'есть ссылка на переименованное: Пружина.m3d. Папка: '):
            self.strange({Path('КРЫШКА.m3d')})

    def test_stranger_that_is_not_given_at_all(self):
        (refs, errors, _), bad = self.strange(set(), copy_opens=False)
        self.assertEqual((refs[bad], errors), (set(), [str(bad)]))

    def test_file_of_the_table_that_is_not_given_stops(self):
        with self.assertRaisesRegex(ValueError, 'Вместо файла Пружина.m3d КОМПАС открыл другой документ: .*Другая.*Папка: '):
            self.strange(set(), needed=True, copy_opens=False)


if __name__ == '__main__':
    unittest.main()