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


LINE = N(DrawingObjectType=1, X1=0, Y1=-20, X2=0, Y2=20)
CIRCLE = N(DrawingObjectType=2)


def link(kind, index=-1, *held, at=0):
    """Привязка: вид, номер точки размера, за что держится и какой точкой."""
    return N(ConstraintType=kind, Index=index, Partner=held or None, PartnerIndex=at)


BOTH = (link(11, 0, CIRCLE), link(11, 1, CIRCLE))
count = iter(range(1, 10 ** 6))


def size(links=(), **more):
    """Линейный размер 10 мм с этими привязками."""
    return N(Constraints=list(links) or None, NominalValue=10.0, AutoNominalValue=True, Orientation=1, DrawingObjectType=9, Reference=next(count),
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
            yield drawing(view('Вид 1', [size(), size(BOTH)]))
        self.scope['document'] = document

    def read(self, *views, **more):
        return self.scope['dims_read200'](drawing(*views, **more))

    def test_only_a_link_to_the_drawing_counts(self):
        # 13 — размер с переменной, 14 — фиксированный: сами по себе ни к чему не привязывают.
        got = self.read(view('Вид 1', [size([*BOTH, link(13)]), size([link(12, -1, LINE, LINE)]), size([link(13)]), size([link(13), link(14)]), size()]))
        self.assertEqual((got['total'], [x['ends'] for x in got['free']], got['missed']), (5, [[0, 1]] * 3, 0))

    def ends(self, *sizes):
        return [x['ends'] for x in self.read(view('Вид 1', sizes))['free']]

    def test_one_loose_end_is_told(self):
        self.assertEqual(self.ends(size([link(11, 0, CIRCLE), link(13)])), [[1]])
        self.assertEqual(self.ends(size([link(11, 1, CIRCLE)])), [[0]])
        # Точка 2 — второй конец той же линии, на которой стоит первый конец размера.
        self.assertEqual(self.ends(size([link(11, 0, LINE), link(11, 2, LINE)])), [[1]])

    def test_a_link_to_one_line_holds_the_end_that_stands_on_it(self):
        self.assertEqual(self.ends(size([link(12, -1, LINE)])), [[1]])
        self.assertEqual(self.ends(size([link(12, -1, CIRCLE)])), [])

    def test_an_end_on_another_size_is_as_firm_as_that_one(self):
        base = size([link(11, 0, CIRCLE)])
        first = size([link(11, 0, base, at=0), link(11, 1, CIRCLE)])
        second = size([link(11, 0, first, at=0), link(11, 1, base, at=1)])
        self.assertEqual(self.ends(second, base, first), [[1], [1]])
        # Два размера держатся только друг за друга.
        a, b = size(), size()
        a.Constraints, b.Constraints = [link(11, 0, b)], [link(11, 0, a)]
        self.assertEqual(self.ends(a, b), [[0, 1], [0, 1]])

    def light(self, d, **params):
        """«Показать в КОМПАСе»: журнал подсветки, приближения и ответ."""
        log = []
        flat = N(ksLightObj=lambda r, on: log.append(('light', r, on)), ksZoom=lambda *q: log.append(('zoom', *(round(x, 1) for x in q))))
        lib = N(KompasObject=lambda o: N(TransferInterface=lambda *a: N(_oleobj_=0)), ksDocument2D=lambda o: flat)
        d.ReadOnly = False
        d.DocumentFrames = N(Item=lambda i: N(ZoomPrevNextOrAll=lambda k: log.append(('all', k)), RefreshWindow=lambda: None))
        self.scope.update(gencache=N(EnsureModule=lambda *a: None, GetModuleForTypelib=lambda *a: lib), GetActiveObject=lambda n: N(_oleobj_=0),
                          open_for_edit=lambda p: d, kompas_front200=lambda: None)
        return self.scope['dims200'](dict(key='c', show=True, **params)), log

    def test_the_loose_sizes_are_lit_in_kompas(self):
        one, two, held = size(), size(X2=20), size(BOTH)
        two.NominalValue = 20.0
        v = view('Вид 1', [one, two, held], x=100, y=50, scale=2)
        d = drawing(v)
        d.ViewsAndLayersManager.Views.ActiveView = v
        got, log = self.light(d, skip=['dim|Вид 1|Line|20'])
        self.assertEqual((got, log), (dict(lit=1, found=True, readonly=False), [('light', one.Reference, 1), ('all', 2)]))
        # Прежняя подсветка гаснет; приближение считается в активном виде.
        got, log = self.light(d, sign='dim|Вид 1|Line|20')
        self.assertEqual((log[0], got['lit'], log[-1]), (('light', one.Reference, 0), 2, ('zoom', -10, -17.5, 30, 22.5)))
        got, log = self.light(d, sign='нет такого')
        self.assertEqual((got['found'], log[-1]), (False, ('all', 2)))

    def test_the_reference_is_not_kept(self):
        self.assertFalse({'ref', 'raw'} & set(self.read(view('Вид 1', [size()]))['free'][0]))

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

    def test_known_sizes_come_without_reading(self):
        ask = self.scope['dims200']
        self.assertEqual(ask(dict(known=True)), dict(known={}))
        ask(dict(key='c'))
        self.assertEqual(len(ask(dict(known=True))['known']['c']['free']), 1)
        self.assertEqual(self.reads, 1)
        # Чертёж сохранён заново: прежний ответ о нём уже ничего не говорит.
        os.utime(self.cdw, (time.time() + 5,) * 2)
        self.assertEqual(ask(dict(known=True)), dict(known={}))

    def test_unsaved_edits_are_not_read(self):
        self.scope['opened'] = lambda: {self.cdw: N(Changed=True)}
        with self.assertRaisesRegex(ValueError, 'несохранённые'):
            self.scope['dims200'](dict(key='c'))


if __name__ == '__main__':
    unittest.main()