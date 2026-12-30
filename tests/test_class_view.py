"""The picture of the measured part in the classifier and one classifier for both programs. No КОМПАС."""
import base64
import json
import math
import re
import shutil
import subprocess
import unittest
from array import array
from collections import Counter
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from test_class74 import SRC, Solid, circle, hole, rect, rounded

api = {'Path': Path, 're': re}
for name in ('19-class-view.py', '19-class71.py', '19-class721.py', '19-class753.py', '19-class73.py', '19-class74.py', '19-class745.py'):
    exec((SRC / name).read_text('utf8'), api)


def tree_of(shape, threads=()):
    """The same cylinders as read_tree71 gives them."""
    faces = []
    for f in shape['faces']:
        if f['kind'] != 'cyl':
            continue
        pts = [p for l in f['loops'] for r in l['edges'] for p in (shape['edges'][r]['pts'][0], shape['edges'][r]['pts'][-1])]
        x = f['p'][0] - f['n'][0] * f['r'], f['p'][1] - f['n'][1] * f['r']
        y = f['p'][0] + f['n'][0] * f['r'], f['p'][1] + f['n'][1] * f['r']
        edge = next(shape['edges'][r] for l in f['loops'] for r in l['edges'] if shape['edges'][r]['k'] == 'A')
        out = math.dist(x, edge['c'][:2]) < math.dist(y, edge['c'][:2])
        faces.append(dict(ref=f['ref'], r=f['r'], v=f['v'], p=f['p'], n=f['n'], normal=True, salient=1 if out else -1, pts=pts))
    return dict(bodies=1, ops=[], threads=list(threads), faces=faces, pts=[p for e in shape['edges'].values() for p in e['pts']], box=None, cones=False)


def meshed(shape):
    """A triangle on every face, as КОМПАС gives its mesh: points, numbers, normals."""
    for f in shape['faces']:
        pts = [p for l in f['loops'] for r in l['edges'] for p in shape['edges'][r]['pts']]
        f['mesh'] = tuple(c for p in (pts[0], pts[len(pts) // 2], pts[-1]) for c in p), (0, 1, 2), tuple(f['n']) * 3
    return shape


def numbers(kind, text):
    out = array(kind)
    out.frombytes(base64.b64decode(text))
    return out


class Marks(unittest.TestCase):
    def test_flat_part(self):
        shape = Solid(rounded(100, 60, 5), 10, [hole(30, 30, 6)]).shape()
        tags, up = api['marks200'](api['suggest74'](shape), shape)
        kinds = {f['ref']: f for f in shape['faces']}
        self.assertEqual({kinds[r]['r'] for r, t in tags.items() if t == 'off'}, {6})
        self.assertEqual([kinds[r]['r'] for r, t in tags.items() if t == 'skip'], [5] * 4)
        self.assertEqual(Counter(tags.values())['base'], 6)      # both planes and four sides
        self.assertGreater(abs(up[2]), .999)

    def test_a_large_rounding_is_counted(self):
        shape = Solid(rounded(100, 60, 25), 10).shape()
        self.assertNotIn('skip', api['marks200'](api['suggest74'](shape), shape)[0].values())

    def test_turned_part(self):
        shape = Solid(circle(0, 0, 20), 10, [hole(0, 0, 8), hole(14, 0, 2)]).shape()
        cyl = {f['r']: f['ref'] for f in shape['faces'] if f['kind'] == 'cyl'}
        tree = tree_of(shape, [dict(ref=cyl[8], diameter=16, pitch=1, internal=True)])
        found = api['suggest71'](tree=tree, shape=shape)
        self.assertEqual((found['holes'], found['bore']), (True, 6))
        tags, _ = api['marks200'](found, shape, tree)
        self.assertEqual({r: tags[ref] for r, ref in cyl.items()}, {20: 'base', 8: 'tin', 2: 'off'})

    def test_a_hole_lights_only_its_walls(self):
        # The end of the part touches the hole too: it stays the end of the part.
        shape = Solid(circle(0, 0, 20), 10, [hole(14, 0, 2)]).shape()
        tags, _ = api['marks200'](api['suggest71'](tree=tree_of(shape), shape=shape), shape, tree_of(shape))
        self.assertEqual([f['r'] for f in shape['faces'] if tags[f['ref']] == 'off'], [2])

    def test_a_bottom_belongs_to_its_hole(self):
        shape = Solid(rect(60, 40), 10, sinks=[(30, 20, 3, 6, 4, True)]).shape()
        tags, _ = api['marks200'](api['suggest74'](shape), shape)
        self.assertEqual(sorted((f['kind'], f.get('r', 0)) for f in shape['faces'] if tags[f['ref']] == 'off'), [('cyl', 3), ('cyl', 6), ('plane', 0)])

    def test_heights_follow_the_axis(self):
        # An axis against the coordinates is turned over: its heights are turned too, else the holes are drawn beside the part.
        shape = Solid(rect(40, 30), 10, [hole(10, 10, 3)]).shape()
        for f in shape['faces']:
            if f['kind'] == 'cyl':
                f['v'] = (0, 0, -1)
        self.assertEqual([x['z'] for g in api['round74'](shape, None) for x in g], [(0, 10)])


class Picture(unittest.TestCase):
    def test_numbers_of_the_picture(self):
        shape = meshed(Solid(rounded(100, 60, 5), 10, [hole(30, 30, 6)]).shape())
        view = api['view200'](api['suggest74'](shape), shape)
        self.assertEqual(set(view['used']), {'base', 'off', 'skip'})
        self.assertEqual((len(view['faces']), len(view['edges'])), (len(shape['faces']), len(shape['edges'])))
        points = sum(f[1] for f in view['faces'])
        order = numbers('H', view['order'])
        self.assertEqual(len(numbers('h', view['pos'])), points * 3)
        self.assertEqual(len(numbers('b', view['nor'])), points * 3)
        self.assertEqual((len(order), max(order)), (sum(f[2] for f in view['faces']), points - 1))
        line = numbers('h', view['line'])
        self.assertEqual(len(line), sum(e[2] for e in view['edges']) * 3)
        # The whole part is inside the ball the page draws.
        self.assertLessEqual(max(math.hypot(*line[i:i + 3]) for i in range(0, len(line), 3)), 30010)

    def test_the_part_is_not_mirrored(self):
        shape = meshed(Solid(rect(40, 30), 10).shape())
        view = api['view200'](api['suggest74'](shape), shape)
        pos, nor = numbers('h', view['pos']), numbers('b', view['nor'])
        size = [sum(abs(c) for c in pos[i::3]) for i in range(3)]
        self.assertEqual(size.index(min(size)), 2)      # lies flat: the height looks up
        top = next(i for i in range(0, len(nor), 3) if nor[i + 2] > 100)
        self.assertGreater(pos[top + 2], 0)

    def test_without_surfaces_it_is_said(self):
        shape = Solid(rect(40, 30), 10).shape()
        self.assertIn('поверхности', api['view200'](api['suggest74'](shape), shape)['skip'])

    def test_too_much_is_said_and_not_sent(self):
        shape = meshed(Solid(rect(40, 30), 10).shape())
        self.assertIn('сложная', api['view200'](None, shape, limit=5)['skip'])
        self.assertIsNone(api['view200'](None, None))

    def test_faces_are_read_only_when_needed(self):
        shape = meshed(Solid(rect(40, 30), 10).shape())
        view = api['viewer200']({'tree': {}, 'shape': shape}, lambda: self.fail('read again'))
        self.assertTrue(view(api['suggest74'](shape))['faces'])
        read = []
        self.assertTrue(api['viewer200']({'tree': {}}, lambda: read.append(1) or shape)(None)['faces'])
        self.assertEqual(read, [1])

        def broken():
            raise RuntimeError('COM')
        self.assertIn('skip', api['viewer200']({'tree': {}}, broken)(None))

    def test_never_the_part_of_another_execution(self):
        manager = SimpleNamespace(CurrentEmbodimentIndex=0, EmbodimentCount=2, SetCurrentEmbodiment=lambda i: False)
        doc = SimpleNamespace(TopPart=SimpleNamespace(Marking='', Name=''))
        client = SimpleNamespace(CastTo=lambda x, t: manager if t == 'IEmbodimentsManager' else x)

        def measure(i):
            raise ValueError('Нужна однотельная деталь')
        with patch.dict('sys.modules', {'win32com.client': client}):
            items = api['all_embodiments71'](doc, measure, lambda f: dict(faces=[1]))
        self.assertEqual([('error' in x, 'view' in x) for x in items], [(True, True), (True, False)])


@unittest.skipUnless(shutil.which('node'), 'нет node')
class Reasons(unittest.TestCase):
    """What a line of «Почему» lights. The lines are those of why71 and why74."""
    @classmethod
    def setUpClass(cls):
        page = (SRC.parent / 'ui/js/05-class-view.js').read_text('utf8')
        cls.code = page[page.index('function viewTags200'):page.index('function classView200')]

    def tags(self, *texts):
        run = subprocess.run(['node', '-'], input=self.code + ';console.log(JSON.stringify(' + json.dumps(texts) + '.map(viewTags200)))', capture_output=True, encoding='utf8')
        return [set(x) for x in json.loads(run.stdout)]

    def test_absent_signs_light_nothing(self):
        self.assertEqual(self.tags('центрального отверстия нет', 'отверстий нет', 'отверстий вне оси нет, пазов и шлицев снаружи нет'), [set()] * 3)

    def test_signs(self):
        bore, off, slot, outer = self.tags('центральное отверстие сквозное ступенчатое, с резьбой', 'отверстия вне оси есть: 6, пазов и шлицев снаружи нет',
                                           'отверстий вне оси нет, пазы или шлицы снаружи есть', 'снаружи ступенчатая с двух сторон, без резьбы')
        self.assertEqual(bore, {'bore', 'tin'})
        self.assertEqual(off, {'off', 'toff'})
        self.assertIn('slot', slot)
        self.assertFalse(slot & {'off', 'bore'})
        self.assertTrue({'step', 'base'} <= outer)
        self.assertFalse(outer & {'bore', 'tin'})


class OneClassifier(unittest.TestCase):
    """«Классификатор.exe» with the manager open gives its models to the window of the manager."""
    def setUp(self):
        self.calls = []
        self.g = dict(api, json=json, sys=SimpleNamespace(argv=['x']), ctypes=SimpleNamespace(windll=SimpleNamespace(user32=SimpleNamespace(AllowSetForegroundWindow=lambda n: 1))))
        for name in ('28-class-solo.py', '28-mini.py'):
            exec((SRC / name).read_text('utf8'), self.g)

        def require(ok, text):
            if not ok:
                raise ValueError(text)
        self.window = SimpleNamespace(run_js=lambda s: self.calls.append(s))
        self.g.update(require=require, native=object(), projects={}, current='', url='http://127.0.0.1:49288',
                      models71=lambda paths: [Path(p) for p in paths], bring200=lambda kind, w: self.calls.append('front'),
                      ready_window200=lambda kind, title, address, *a, **k: self.calls.append(address) or self.window)

    def test_window_without_a_project(self):
        self.assertEqual(self.g['class_action200'](dict(action='class', give=['a.m3d'])), dict(window=True))
        self.assertIn('class=solo', self.calls[0])
        self.assertEqual(self.g['given_action71'](dict(take=True)), dict(items=[dict(given=0, name='a.m3d')]))
        self.assertEqual(self.g['given_action71'](dict(take=True)), dict(items=[]))

    def test_open_window_takes_more(self):
        self.g['class_window200']['window'] = self.window
        self.g['class_action200'](dict(action='class', give=['b.step']))
        self.assertEqual(self.calls, ['window.takeGiven71?.()', 'front'])

    def test_the_project_is_still_needed_from_the_page(self):
        with self.assertRaises(ValueError):
            self.g['class_action200'](dict(action='class', sid='нет'))

    def test_without_the_manager_its_own_window(self):
        import urllib.request
        with patch.object(urllib.request, 'build_opener', side_effect=OSError('refused')):
            self.assertFalse(self.g['manager_window71']([]))


if __name__ == '__main__':
    unittest.main()