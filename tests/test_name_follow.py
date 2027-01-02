"""Новое имя модели в штампах её документов: что меняется, а что остаётся. КОМПАС не нужен."""
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch


class Follow(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        with patch.dict(os.environ, LOCALAPPDATA=cls.temp.name):
            cls.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def test_automatic_mass_only(self):
        calc = self.app['auto_mass200']
        part = SimpleNamespace(Mass=14)
        mp = SimpleNamespace(MassSettingMode=1, MassUnits=0,
                             Calculate=lambda: setattr(part, 'Mass', 40.9))
        with patch.dict(calc.__globals__, CastTo=lambda *_: mp):
            self.assertIsNone(calc(part))
            self.assertEqual(part.Mass, 14)
            mp.MassSettingMode = 0
            self.assertEqual(calc(part), 40.9)

    def test_mass_skips_shared_execution_sheet(self):
        match = self.app['drawing_masses200']
        path = Path('Плечо.m3d')
        row = dict(file='part', filename=str(path), emb=0, docs=['own', 'both'])
        other = dict(row, emb=1, docs=['both'])
        self.assertEqual(match([row, row, other], {(path, 0): (path, 40.9)}),
                         {'own': (path, 40.9)})

    def test_text(self):
        text = self.app['follow_text200']
        self.assertEqual(text('Крышка', 'Крышка', 'Крышка новая'), 'Крышка новая')
        self.assertEqual(text('Крышка\nСборочный чертеж', 'Крышка', 'Крышка новая'), 'Крышка новая\nСборочный чертеж')
        self.assertEqual(text('Узел линейного\nперемещения', 'Узел линейного перемещения', 'Узел'), 'Узел')
        # The new text is there already, another part, an empty cell.
        for now in ('Крышка новая', 'Крышка новая\nСборочный чертеж', 'Крышка сальника', 'Крышка\nсальника', ''):
            self.assertIsNone(text(now, 'Крышка', 'Крышка новая'), now)
        self.assertEqual(text('АБВ.301.008СБ', 'АБВ.301.008', 'АБВ.301.009', True), 'АБВ.301.009СБ')
        self.assertIsNone(text('АБВ.301.008-01', 'АБВ.301.008', 'АБВ.301.009', True))

    def test_stale(self):
        stale = self.app['follow_stale200']
        marks = ('АБВ.301.008', None)
        self.assertEqual(stale('Крышка\nСхема соединений', 'Крышка новая', 'АБВ.301.008Э4', marks), 'Крышка новая\nСхема соединений')
        self.assertEqual(stale('Крышка', 'Крышка новая', 'АБВ.301.008', marks), 'Крышка новая')
        # The document of another part, or the kind of the document cannot be told from the name.
        self.assertIsNone(stale('Крышка', 'Крышка новая', 'АБВ.301.017', marks))
        self.assertIsNone(stale('Крышка в сборе', 'Крышка новая', 'АБВ.301.008СБ', marks))

    def write(self, cells, patch_, name='Крышка', mark='АБВ.301.008', busy=False):
        base = Path(tempfile.mkdtemp(dir=self.temp.name)).resolve()
        path = base / 'Крышка.cdw'
        path.write_bytes(b'before')
        texts = {k: SimpleNamespace(Str=v) for k, v in cells.items()}
        stamp = SimpleNamespace(Text=lambda n: texts[n], Update=lambda: None)
        doc = SimpleNamespace(PathName=str(path), ReadOnly=False, Changed=False, saved=0, Close=lambda how: None,
                              LayoutSheets=SimpleNamespace(Count=1, Item=lambda n: SimpleNamespace(Stamp=stamp)))

        def save():
            doc.saved += 1
        doc.Save = save
        app = SimpleNamespace(HideMessage=0, Documents=SimpleNamespace(Open=lambda *a: doc))
        model = base / 'Крышка.m3d'
        row = dict(filename=str(model), file='m', emb=0, name=name, mark=mark, docs=['d'])
        run = self.app['follow_names200']
        with patch.dict(run.__globals__, app=app, opened=lambda: {path: doc} if busy else {}):
            result = run({model: {0: patch_}}, [row], {'d': str(path)}, base, base / 'backup')
        return result, {k: v.Str for k, v in texts.items()}, doc.saved, (base / 'backup' / 'Крышка.cdw').exists()

    def test_write(self):
        (done, keys, notes), cells, saved, copy = self.write({1: 'Крышка\nСборочный чертеж', 2: 'АБВ.301.008СБ'}, {'name': 'Дно', 'mark': 'АБВ.301.010'})
        self.assertEqual((cells, keys, notes, saved, copy), ({1: 'Дно\nСборочный чертеж', 2: 'АБВ.301.010СБ'}, ['d'], [], 1, True))

    def test_stale_is_told(self):
        (done, keys, notes), cells, saved, copy = self.write({1: 'Старое', 2: 'АБВ.301.008'}, {'name': 'Дно'})
        self.assertEqual(cells[1], 'Дно')
        self.assertIn('Старое', notes[0])
        (done, keys, notes), cells, saved, copy = self.write({1: 'Чужое', 2: 'АБВ.777'}, {'name': 'Дно'})
        self.assertEqual((cells[1], keys, saved), ('Чужое', [], 0))
        self.assertIn('не тронут', notes[0])

    def test_open_in_kompas(self):
        (done, keys, notes), cells, saved, copy = self.write({1: 'Крышка', 2: 'АБВ.301.008'}, {'name': 'Дно'}, busy=True)
        self.assertEqual((cells[1], saved, copy), ('Крышка', 0, False))
        self.assertIn('открыт в КОМПАСе', notes[0])

    def test_spec_keeps_the_first_copy(self):
        """После переименования файла в копии лежит исходная СП: её нельзя заменить уже изменённой, иначе отмена вернёт не то."""
        from contextlib import nullcontext
        base = Path(tempfile.mkdtemp(dir=self.temp.name)).resolve()
        spw, asm = base / 'Блок.spw', base / 'Блок.a3d'
        spw.write_bytes(b'new link')
        asm.write_bytes(b'assembly')
        backup = base / 'backup'
        backup.mkdir()
        (backup / 'Блок.spw').write_bytes(b'original')

        def save():
            asm.write_bytes(b'assembly saved by KOMPAS')
        doc = SimpleNamespace(PathName=str(spw), ReadOnly=False, Close=lambda how: None, Save=save)
        app = SimpleNamespace(HideMessage=0, Documents=SimpleNamespace(Open=lambda *a: doc))
        run = self.app['sync_notes200']
        with patch.dict(run.__globals__, app=app, opened=lambda: {}, form_lost200=lambda d, p: None, linked200=lambda d: [asm],
                        document=lambda p, docs: nullcontext(doc), spw_notes200=lambda d: [], match_notes200=lambda rows, lines: {}):
            done, notes = run({'u': {}}, [dict(uid='u', name='Блок', spw=['s'])], {'s': str(spw)}, base, backup)
        self.assertEqual((backup / 'Блок.spw').read_bytes(), b'original')
        # The assembly КОМПАС has saved along is kept too and gets into the history.
        self.assertEqual(((backup / 'Блок.a3d').read_bytes(), done, notes), (b'assembly', {spw, asm}, []))

    def test_namesake_is_not_written(self):
        """КОМПАС открыл одноимённый чертёж из другой папки: его штамп остаётся прежним."""
        base = Path(tempfile.mkdtemp(dir=self.temp.name)).resolve()
        path = base / 'Крышка.cdw'
        path.write_bytes(b'before')
        closed = []
        docs = SimpleNamespace(Count=0)
        other = SimpleNamespace(PathName=str(base / 'архив' / 'Крышка.cdw'), ReadOnly=False, Changed=False, Visible=True, Close=closed.append)

        def open_(*a):
            docs.Count += 1
            return other
        docs.Open = open_
        app = SimpleNamespace(HideMessage=0, Documents=docs)
        model = base / 'Крышка.m3d'
        row = dict(filename=str(model), file='m', emb=0, name='Крышка', mark='АБВ.1', docs=['d'])
        run = self.app['follow_names200']
        with patch.dict(run.__globals__, app=app, opened=lambda: {}):
            done, keys, notes = run({model: {0: {'name': 'Дно'}}}, [row], {'d': str(path)}, base, base / 'backup')
        self.assertEqual((done, keys, closed), (set(), [], [0]))
        self.assertIn('Вместо файла Крышка.cdw КОМПАС открыл другой документ', notes[0])


if __name__ == '__main__':
    unittest.main()