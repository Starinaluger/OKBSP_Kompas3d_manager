"""«Резьбы» of «Объём»: how long a thread is and on which end, and the list the picture draws."""
import json
import re
import shutil
import subprocess
import threading
import unittest
from pathlib import Path
from unittest.mock import Mock

SRC = Path(__file__).resolve().parents[1] / 'src'
TEXT = 'Внутренняя резьба · Ø3 мм · шаг 0,5 мм'


class Reading(unittest.TestCase):
    def setUp(self):
        self.api = dict(Path=Path, threading=threading, json=json, re=re)
        exec((SRC / 'py/19-solid.py').read_text('utf-8-sig'), self.api)

    def hole(self, x=0, axis=(0, 0, 1), **more):
        return dict(dict(center=[x, 0, 5], axis=list(axis), d=2.4587, length=10, external=False), **more)

    def test_run_begins_at_its_border(self):
        run = self.api['thread_run200']
        self.assertEqual(run(self.hole(), 6, (9, 9, 0)), [-5, 1])
        self.assertEqual(run(self.hole(), 6, (9, 9, 10)), [-1, 5])
        # The whole hole, an unknown beginning, no length told.
        for length, place in ((10, (0, 0, 0)), (12, (0, 0, 0)), (6, None), (0, (0, 0, 0))):
            self.assertIsNone(run(self.hole(), length, place))

    def test_labels_tell_length_border_and_hand(self):
        def thread(ref, border, auto=False):
            t = Mock(Valid=True, Excluded=False, Internal=True, Diameter=3, Pitch=.5, AutoLenght=auto, Lenght=6, LeftThread=ref == 2, InitialBorder=border)
            t.BaseObject.Reference = ref
            return t
        edge = Mock(ModelObjectType=7)
        edge.GetPoint.return_value = (True, 1, 2, 3)
        items = [thread(1, Mock(ModelObjectType=6, Reference=77)), thread(2, edge), thread(3, None, True)]
        top = Mock()
        top.Threads.Count = 3
        top.Threads.Item.side_effect = items
        runs = {}
        self.api['thread_labels200'](top, lambda x, _: x, None, runs)
        self.assertEqual(runs, {1: (6, 77, False), 2: (6, (1, 2, 3), True), 3: (0, None, False)})

    def test_copy_begins_at_the_flat_face(self):
        """The axis of a copy may look the other way."""
        face = lambda s, label='': ([], [], [], label, s)
        flat = face(dict(plane=[0, 0, -1], point=[50, 50, 0]))
        out = [face(self.hole(run=[-5, 1]), TEXT), face(self.hole(20, (0, 0, -1))), flat]
        got = self.api['lost_threads200'](out, {TEXT: 2})[1]
        self.assertEqual((got[3], got[4]['run']), (TEXT, [-1, 5]))
        # Open at both ends: nobody knows, the whole hole is shown.
        out = [face(self.hole(run=[-5, 1]), TEXT), face(self.hole(20)), flat, face(dict(plane=[0, 0, 1], point=[0, 0, 10]))]
        got = self.api['lost_threads200'](out, {TEXT: 2})[1]
        self.assertEqual(got[3], TEXT)
        self.assertNotIn('run', got[4])


@unittest.skipUnless(shutil.which('node'), 'нет node')
class Drawing(unittest.TestCase):
    def node(self, code):
        run = subprocess.run(['node', '-'], input=code, capture_output=True, encoding='utf8')
        self.assertEqual(run.returncode, 0, run.stderr)
        return json.loads(run.stdout)

    def test_list(self):
        page = (SRC / 'ui/js/99-solid-threads200.js').read_text('utf8')
        shaft = dict(center=[1, 0, 0], axis=[1, 0, 0], d=3, length=8, external=True)
        view = dict(mmPerUnit=.5, origin=[1, 0, 0], faces=[[1, 4, 6], [0, 4, 12], [0, 4, 6]], groups=[[4, [1]], [8, [2]]],
                    holes={'0': self_hole(run=[-5, 1], left=True), '1': shaft, '2': dict(shaft, d=5)}, threads={'0': TEXT})
        first, second = self.node(page + ';console.log(JSON.stringify(solidThreadList200(' + json.dumps(view) + ',[null,{d:3,pitch:.5}])))')
        self.assertEqual((first['part'], first['from'], first['n'], first['run'], first['left'], first['guess']), (0, 0, 6, [-10, 2], True, False))
        self.assertAlmostEqual(first['thin'], 3)
        self.assertEqual((second['part'], second['from'], second['n'], second['c'], second['run'], second['guess']), (1, 6, 12, [0, 0, 0], [-8, 8], True))
        self.assertAlmostEqual(second['thin'], (3 - 1.082532 * .5))

    def test_thin_line_of_a_section(self):
        page = (SRC / 'ui/js/05-class-view.js').read_text('utf8')
        thin = page[page.index(' function thin(t,c){'):page.index(' function contours(which,key,setOf){')]
        t = 'const t={c:[10,20,30],axis:[0,0,1],thin:5,run:[-4,6]};'
        along, across, away, slant = self.node(thin + t + 'console.log(JSON.stringify([thin(t,[1,0,0,13]),thin(t,[0,0,1,31]),thin(t,[1,0,0,16]),thin(t,[.6,0,.8,30])]))')
        self.assertEqual(sorted(tuple(round(x, 6) for x in end) for piece in along for end in piece), [(13, 16, 26), (13, 16, 36), (13, 24, 26), (13, 24, 36)])
        self.assertEqual(len(across), 60)
        self.assertEqual(away, [])
        for x, y, z in (p for piece in slant for p in piece):
            self.assertAlmostEqual(.6 * x + .8 * z, 30)
            self.assertAlmostEqual((x - 10) ** 2 + (y - 20) ** 2, 25)


def self_hole(**more):
    return dict(dict(center=[1, 0, 0], axis=[0, 0, 1], d=2.4587, length=10, external=False), **more)


if __name__ == '__main__':
    unittest.main()
