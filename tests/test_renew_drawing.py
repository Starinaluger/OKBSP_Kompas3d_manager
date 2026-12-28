import os
import unittest
from pathlib import Path
from contextlib import contextmanager
from types import SimpleNamespace

import test_fresh_sheet


class RenewDrawing(unittest.TestCase):
    """«Обновить» у CDW и пометка «CDW старше модели»."""

    setUp = test_fresh_sheet.FreshSheet.setUp

    def late(self):
        return bool(self.scope['late_models200'](self.files['c']))

    def ready(self, fail=False):
        test = self
        self.rebuilt, self.steps, self.open, self.lit, self.broken = [], [], {}, [], False
        store = Path(self.folder).resolve() / 'store'
        store.mkdir()
        self.folder = Path(self.folder).resolve()
        self.files = {k: v.resolve() for k, v in self.files.items()}
        self.scope['snapshot']['files'] = {k: str(v) for k, v in self.files.items()}
        self.scope['storage'] = store

        class Doc:
            Changed = False
            ReadOnly = False

            def RebuildDocument(self):
                test.rebuilt.append(1)
                return True

            def Save(self):
                test.files['c'].write_bytes(b'new')
        self.doc = Doc()

        @contextmanager
        def document(p, docs):
            yield self.doc

        @contextmanager
        def writing(p):
            p.write_bytes(b'new')
            yield self.doc
            if fail:
                raise ValueError('КОМПАС не сохранил')
        self.scope.update(document=document, writing=writing, opened=lambda: self.open, CastTo=lambda d, name: d, app=SimpleNamespace(HideMessage=0),
                          cdw_read=lambda d: dict(tt='1'), links=lambda d: [self.files['p']], stamp_mass=lambda d: '', cdw_continued=lambda d: [],
                          ticks200=lambda d, props: {}, props_by_id200=lambda d: {}, log_file200=lambda *a: None, lap200=lambda *a: None,
                          record_step=lambda *a: self.steps.append(a[0]),
                          dims_read200=self.sizes, dims_light200=lambda d, p, refs, skip=(): self.lit.append(set(skip)))

    def sizes(self, d, refs=None):
        if self.broken:
            raise ValueError('размеры не читаются')
        return dict(total=3, free=[dict(sign='a')], missed=0, sheets=[])

    def renew(self, **more):
        return self.scope['renew_drawings200'](['c'], dict(c=self.files['c']), self.folder, **more)['items'][0]

    def test_views_stay_old_after_a_stamp(self):
        """Запись штампа делает CDW новее модели, но виды в нём прежние."""
        os.utime(self.files['p'], (2000, 2000))
        self.assertTrue(self.late())
        views = self.scope['views_time200'](self.files['c'])
        self.files['c'].write_bytes(b'stamp')
        self.assertFalse(self.late())
        self.scope['views_keep200'](self.files['c'], views)
        self.assertTrue(self.late())
        # Saved by КОМПАС afterwards: the kept time is of another version.
        os.utime(self.files['c'], (4000, 4000))
        self.assertFalse(self.late())

    def test_closed_drawing_is_rebuilt_and_saved(self):
        self.ready()
        os.utime(self.files['p'], (2000, 2000))
        self.assertNotIn('error', self.renew())
        self.assertEqual((len(self.rebuilt), self.steps, self.files['c'].read_bytes()), (1, ['Обновление чертежей'], b'new'))
        self.assertFalse(self.late())
        self.assertEqual(self.scope['app'].HideMessage, 0)

    def test_failure_brings_the_file_back(self):
        self.ready(fail=True)
        self.assertIn('КОМПАС не сохранил', self.renew()['error'])
        self.assertEqual((self.files['c'].read_bytes(), self.steps), (b'x', []))

    def test_open_with_changes_is_not_saved(self):
        self.ready()
        self.doc.Changed = True
        self.open = {self.files['c']: self.doc}
        self.assertIn('не записан', self.renew()['note'])
        self.assertEqual((len(self.rebuilt), self.files['c'].read_bytes()), (1, b'x'))

    def test_loose_sizes_come_with_the_rebuilt_drawing(self):
        self.ready()
        self.scope['DIMS200'] = self.folder / 'store' / 'dims'
        x = self.renew()
        self.assertEqual((x['dims']['free'], self.lit), ([dict(sign='a')], []))
        # Kept for the version that is saved: «Просмотр» does not ask КОМПАС again.
        self.assertEqual(self.scope['dims_known200']()['c']['version'], x['version'])

    def test_open_drawing_is_lit_in_its_window(self):
        self.ready()
        self.doc.DocumentFrames = SimpleNamespace(Item=lambda i: SimpleNamespace(RefreshWindow=lambda: None))
        self.open = {self.files['c']: self.doc}
        self.assertNotIn('error', self.renew(skips=dict(c=['b'])))
        self.doc.Changed = True
        self.assertIn('dims', self.renew(skips=dict(c=['b'])))
        self.assertEqual(self.lit, [{'b'}, {'b'}])

    def test_unread_sizes_do_not_stop_the_rebuilding(self):
        self.ready()
        self.broken = True
        x = self.renew()
        self.assertEqual((x['dims'], self.files['c'].read_bytes()), (None, b'new'))
        self.assertNotIn('error', x)

    def test_unsaved_model_stops(self):
        self.ready()
        self.open = {self.files['p']: SimpleNamespace(Changed=True)}
        self.assertIn('не сохранена', self.renew()['error'])
        self.assertEqual(self.rebuilt, [])


if __name__ == '__main__':
    unittest.main()
