"""«Изменения / К сдаче»: the code of the classifier beside the number of a part, and that nothing is called checked without a check."""
import json
import re
import shutil
import subprocess
import unittest
from pathlib import Path

JS = Path(__file__).resolve().parents[1] / 'src/ui/js'
READY = (JS / '99-project-ready.js').read_text('utf8')


def part(name, following):
    return READY[READY.index('function ' + name):READY.index('function ' + following)]


@unittest.skipUnless(shutil.which('node'), 'нет node')
class Codes(unittest.TestCase):
    def ask(self, mark, items, version='1'):
        code = '''const store={};globalThis.localStorage=store;const snapshot={project:'p'};
''' + part('classStore200', 'centerReady200') + '''
const r={filename:'C:/A/Part.m3d',emb:0,version:'1',mark:%s};
classKeep200(r,%s);r.version=%s
console.log(JSON.stringify(classCheck200(r,classStore200().p||{})))''' % (json.dumps(mark), json.dumps(items), json.dumps(version))
        return json.loads(subprocess.run(['node', '-e', code], capture_output=True, encoding='utf8', check=True).stdout)

    def test_same_and_other_code(self):
        self.assertEqual(self.ask('АБВГ.713141.001', [dict(index=0, code='713141')]), {})
        self.assertIn('713141', self.ask('АБВГ.715141.001', [dict(index=0, code='713141')])['bad'])

    def test_unsure_is_not_an_error(self):
        self.assertEqual(self.ask('АБВГ.733121.001', [dict(index=0, mask='73____')]), {})
        self.assertEqual(self.ask('АБВГ.741102.001', [dict(index=0, variants=[dict(code='741101'), dict(code='741102')])]), {})

    def test_not_measured(self):
        for items, version in ([], '1'), ([dict(index=0, code='713141')], '2'), ([dict(index=0, error='Нет тела')], '1'), ([dict(index=0)], '1'):
            self.assertEqual(list(self.ask('АБВГ.713141.001', items, version)), ['miss'])

    def test_a_number_without_a_code_is_not_compared(self):
        self.assertIsNone(self.ask('АШ.11.02', [dict(index=0, code='713141')]))


class Words(unittest.TestCase):
    def test_no_ready_and_no_per_cent(self):
        for name in ('99-project-ready.js', '99-project-center.js'):
            text = re.sub(r'//.*', '', (JS / name).read_text('utf8'))
            self.assertNotRegex(text, r"Готово\b|\d%'|'%")


if __name__ == '__main__':
    unittest.main()