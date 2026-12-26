import os
import runpy
import tempfile
import time
import unittest
from contextlib import contextmanager
from pathlib import Path
from types import SimpleNamespace as N
from unittest.mock import patch

SRC = Path(__file__).resolve().parents[1] / 'src'


def size(kinds=(), **more):
    """Линейный размер 10 мм с привязками этих видов."""
    return N(Constraints=[N(ConstraintType=k) for k in kinds] or None, NominalValue=10.0, AutoNominalValue=True, Orientation=1,
             **dict(dict(X1=0, Y1=0, X2=10, Y2=0, X3=5, Y3=5), **more))


class Items(list):
    @property
    def Count(self): return len(self)
    def Item(self, i): return self[i]
    def View(self, i): return self[i]


def drawing(*views, sheets=((210, 297),)):
    made = Items(sheets and [N(Format=N(FormatWidth=w, FormatHeight=h)) for w, h in sheets])
    return N(LayoutSheets=made, ViewsAndLayersManager=N(Views=Items(views)), Changed=False)


def view(name, sizes, x=0, y=0, angle=0, scale=1, shown=True):
    kinds = {k: Items() for k in ('BreakLineDimensions', 'AngleDimensions', 'DiametralDimensions', 'RadialDimensions', 'BreakRadialDimensions', 'ArcDimensions', 'HeightDimensions')}
    return N(Name=name, X=x, Y=y, Angle=angle, Scale=scale, Visible=shown, LineDimensions=Items(sizes), **kinds)


class Dims(unittest.TestCase):
    """«Проверка размеров»: что считается непривязанным и где оно на листе."""

    def setUp(self):
        profile = tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        self.folder = Path(profile.name).resolve()
        with patch.dict(os.environ, LOCALAPPDATA=profile.name):
            self.scope = runpy.run_path(str(SRC / 'Менеджер проекта.pyw'))['dims200'].__globals__
        self.scope['CastTo'] = lambda x, name: x
        self.cdw = self.folder / 'Втулка.cdw'
        self.pdf = self.folder / 'Втулка.pdf'
        self.cdw.write_bytes(b'x')
        self.pdf.write_bytes(b'y')
        self.reads = 0
        self.scope.update(snapshot=dict(project='p', rows=[dict(docs=['c'])], files=dict(c=str(self.cdw), d=str(self.pdf))),
                          connect=lambda: None, opened=lambda: {}, app=N(HideMessage=0))

        @contextmanager
        def document(p, docs):
            self.reads += 1
            yield drawing(view('Вид 1', [size(), size([11])]))
        self.scope['document'] = document

    def read(self, *views, **more):
        return self.scope['dims_read200'](drawing(*views, **more))

    def test_only_a_link_to_the_drawing_counts(self):
        # 13 — размер с переменной, 14 — фиксированный: сами по себе ни к чему не привязывают.
        got = self.read(view('Вид 1', [size([11, 13]), size([12]), size([13]), size([13, 14]), size()]))
        self.assertEqual((got['total'], len(got['free']), got['missed']), (5, 3, 0))

    def test_a_hidden_view_is_not_on_the_sheet(self):
        self.assertEqual(self.read(view('Вид 1', [size()], shown=False))['total'], 0)

    def test_the_place_is_counted_from_the_top_left_corner(self):
        got = self.read(view('Вид 1', [size()], x=100, y=100, scale=2))['free'][0]
        self.assertEqual(got['line'], [[100, 197], [100, 187], [120, 187], [120, 197]])

    def test_a_size_of_the_second_sheet(self):
        got = self.read(view('Вид 1', [size()], x=250, y=100), sheets=((210, 297), (420, 297)))['free'][0]
        self.assertEqual((got['page'], got['line'][0]), (1, [40, 197]))

    def test_the_direction_is_the_one_that_gives_the_value(self):
        # КОМПАС говорит «параллельно», а размер вертикальный: 20 мм по высоте между точками (0,0) и (50,20).
        line = self.scope['dim_line200']((0, 0), (50, 20), (-10, 5), 0, 20.0)
        self.assertEqual([tuple(round(v, 3) for v in p) for p in line], [(0, 0), (-10, 0), (-10, 20), (50, 20)])

    def test_equal_sizes_have_their_own_signs(self):
        got = self.read(view('Вид 1', [size(), size(X1=50, X2=60, X3=55)]))
        self.assertEqual(sorted(x['sign'] for x in got['free']), ['dim|Вид 1|Line|10', 'dim|Вид 1|Line|10|2'])

    def test_read_once_for_a_version_of_the_file(self):
        ask = self.scope['dims200']
        self.assertEqual(ask(dict(key='c', ready=True)), dict(state='ask'))
        self.assertEqual(len(ask(dict(key='c'))['free']), 1)
        self.assertEqual(ask(dict(key='c', ready=True))['state'], 'ready')
        self.assertEqual(self.reads, 1)
        os.utime(self.cdw, (time.time() + 5,) * 2)
        self.assertEqual(ask(dict(key='c', ready=True, pdf='d')), dict(state='ask'))
        self.assertTrue(ask(dict(key='c', pdf='d'))['oldPdf'])

    def test_unsaved_edits_are_not_read(self):
        self.scope['opened'] = lambda: {self.cdw: N(Changed=True)}
        with self.assertRaisesRegex(ValueError, 'несохранённые'):
            self.scope['dims200'](dict(key='c'))


if __name__ == '__main__':
    unittest.main()