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

    def test_laps_fill_the_whole_time(self):
        clock = [0.0]
        said = []
        part, asm = Path('Вал.m3d'), Path('Блок.a3d')

        def work():
            clock[0] = 2
            self.app['lap200']('открытие', part)      # before the plan nothing is said
            self.app['lap_plan200']([part, asm])
            clock[0] = 5
            self.app['lap200']('сохранение', part)
            was = self.app['lap_now200']()
            clock[0] = 6
            self.app['lap200']('чтение', asm)
            clock[0] = 10
            self.app['lap200'](*was)
            self.app['lap200']('открытие', asm)
            clock[0] = 11
        native = SimpleNamespace(run_js=said.append)
        with patch.object(self.g['time'], 'perf_counter', lambda: clock[0]), patch.dict(self.g, native=native):
            self.app['logged200']('/apply', {}, work)
        text = self.text()
        self.assertIn('время 4.0 с · Вал.m3d: открытие 3.0 · сохранение 1.0', text)
        self.assertIn('время по шагам, всего 11.0 с: открытие 4.0 · чтение 4.0 · подготовка 2.0 · сохранение 1.0', text)
        feed = [json.loads(x.split('(', 1)[1][:-1]) for x in said if x.startswith('window.doing200')]
        self.assertIn(['lap', 'Открываю для записи Вал.m3d'], feed)
        self.assertIn(['lap', 'Сохраняю Вал.m3d'], feed)
        said = [json.loads(x.split('(', 1)[1][:-1]) for x in said if 'showScanProgress122' in x]
        self.assertEqual(said, ['Пишу 1 из 2 · деталь Вал · сохраняю', 'Проверяю записанное · Блок',
                                'Пишу 1 из 2 · деталь Вал · сохраняю', 'Пишу 2 из 2 · сборка Блок · открываю'])

    def test_feed_says_what_is_done(self):
        said = []
        clock = [10.0]
        do, text = self.app['do200'], self.app['do_text200']

        def work():
            do(text('name', 'Крышка\n верхняя'))
            do(text('mark', ''))
            do('Читаю 1', True)
            do('Читаю 2', True)      # sooner than 0.4 s after the former one
            clock[0] += 1
            do('Читаю 3', True)
        native = SimpleNamespace(run_js=said.append)
        with patch.object(self.g['time'], 'monotonic', lambda: clock[0]), patch.dict(self.g, native=native):
            self.app['logged200']('/apply', {}, work)
            lines = [json.loads(x.split('(', 1)[1][:-1]) for x in said]
            self.assertEqual(lines, [['do', 'наименование → «Крышка верхняя»'], ['do', 'обозначение → пусто'], ['live', 'Читаю 1'], ['live', 'Читаю 3']])
            self.app['logged200']('/update', {}, work)
            do('после записи')
            self.assertEqual(len(said), 4)
        self.assertEqual(self.text().count('наименование → «Крышка верхняя»'), 1)
        self.assertNotIn('Читаю 1', self.text())

    def test_notice_and_sound(self):
        calls = []
        front = [False]
        with patch.dict(self.g, notify_front200=lambda: front[0], notify_toast200=lambda *a: calls.append(a[:3]),
                        notify_sound200=lambda ok: calls.append(ok)):
            ask = self.app['notify200']
            self.assertEqual(ask({'ok': False, 'text': 'Файл занят'}), {'toast': True, 'sound': True})
            self.assertEqual(ask({'ok': True, 'toast': False, 'sound': False}), {'toast': False, 'sound': False})
            front[0] = True
            self.assertEqual(ask({'ok': True, 'seconds': 4}), {'toast': False, 'sound': False})
            self.assertEqual(ask({'ok': True, 'seconds': 40}), {'toast': False, 'sound': True})
        for t in __import__('threading').enumerate():
            if t.daemon and t is not __import__('threading').current_thread():
                t.join(1)
        self.assertIn((False, 'Не записано', 'Файл занят'), calls)
        waves = [self.app['notify_wave200'](ok) for ok in (True, False)]
        self.assertNotEqual(*waves)

    def test_card_and_layers_open_a_file_once(self):
        spw, asm = self.base / 'Блок.spw', self.base / 'Блок.a3d'
        for p in (spw, asm):
            p.write_bytes(b'1')
        opened = []

        def open_(path, *_):
            opened.append(Path(path).name)
            return SimpleNamespace(PathName=str(path), Changed=False, Close=lambda how: None)
        layers = SimpleNamespace(Count=1, Layer3D=lambda i: SimpleNamespace(Name='Корпус', Number=0))
        app = SimpleNamespace(Documents=SimpleNamespace(Open=open_, Count=0), HideMessage=0)
        with patch.dict(self.g, app=app, connect=lambda *a: None, opened=lambda: {}, card_read200=lambda d: {'rows': [], 'sheets': []},
                        attached170=lambda d: (None, [Path('Блок СБ.cdw')]), getlayers=lambda d: layers, SB_SHEETS180=self.base / 'кэш',
                        snapshot={'rows': [{'a': True, 'uid': 'a', 'file': 'f', 'filename': str(asm)}]}):
            for _ in range(2):
                self.assertEqual(self.app['card_facts200'](spw, {}, False)['attached'], ['Блок СБ.cdw'])
                self.assertEqual(self.app['layer_list42']({'parents': ['a']}), ['Корпус'])
            self.assertEqual(opened, ['Блок.spw', 'Блок.a3d'])
            spw.write_bytes(b'longer')
            self.app['card_facts200'](spw, {}, False)
            self.assertEqual(opened[2:], ['Блок.spw'])

    def test_files_saved_after_the_reading(self):
        names = ['Блок.a3d', 'Узел.a3d', 'Вал.m3d', 'Гайка.m3d']
        rows = []
        for i, (name, parent) in enumerate(zip(names, (None, 0, 1, 0))):
            p = self.base / name
            p.write_bytes(b'1')
            rows.append(dict(uid=name, id=i, parent=parent, file='f' + str(i), filename=str(p), version=self.app['pathstat'](p)))
        with patch.dict(self.g, snapshot={'rows': rows}, connect=lambda: self.fail('КОМПАС не нужен')):
            ask = lambda uid, k, **more: self.app['preflight'](dict(stale=True, changes=[dict(uid=uid, k=k)], **more))['stale']
            self.assertEqual(ask('Вал.m3d', 'name'), [])
            Path(rows[1]['filename']).write_bytes(b'longer')
            # The assembly above is written too; a part beside it does not touch the file.
            self.assertEqual(ask('Вал.m3d', 'name'), ['Узел.a3d'])
            self.assertEqual(ask('Гайка.m3d', 'name'), [])
            self.assertEqual(ask('Вал.m3d', 'note200'), ['Узел.a3d'])
            self.assertEqual(ask('Узел.a3d', 'note200'), [])
            # A new name of a file reaches every file with a link to it.
            self.assertEqual(ask('Гайка.m3d', 'idx'), ['Узел.a3d'])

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