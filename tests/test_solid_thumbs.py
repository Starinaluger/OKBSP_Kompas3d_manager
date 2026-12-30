"""Small pictures in isometry: which kept models are sent for them and when a drawn picture is out of date."""
import json
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class SolidThumbs(unittest.TestCase):
    def test_only_a_small_kept_model_is_sent(self):
        code = (ROOT / 'src/py/19-solid.py').read_text('utf-8-sig')
        scope = {}
        exec(code[code.index('SMALL200='):code.index('def solid_folder200():')], scope)
        with tempfile.TemporaryDirectory() as folder:
            kept = Path(folder) / 'kept'
            big = scope['solid_big200']
            self.assertFalse(big(dict(small=True), kept))
            kept.write_bytes(b'0' * 11)
            scope['SMALL200'] = 10
            self.assertTrue(big(dict(small=True), kept))
            self.assertFalse(big({}, kept))
            scope['SMALL200'] = 11
            self.assertFalse(big(dict(small=True), kept))

    def test_picture_follows_the_files_below(self):
        code = (ROOT / 'src/ui/js/99-solid-thumb200.js').read_text('utf8')
        code = code[code.index('let isoStamp200'):code.index('const isoKey200')]
        script = """const isoNone200=new Map();let snapshot={project:'p',stamp:1}
let data=[{id:0,a:true,file:'t',version:'1'},{id:1,parent:0,a:true,file:'u',version:'1'},{id:2,parent:1,file:'m',version:'1'},{id:3,parent:0,file:'n',version:'1'}]
""" + code + """
const all=()=>data.map(isoVersion200),was=all();isoNone200.set('x',1)
data=data.map(r=>({...r}));data[2].version='2';snapshot.stamp=2
const now=all();console.log(JSON.stringify([was.map((v,i)=>v!==now[i]),isoNone200.size]))"""
        out = subprocess.run(['node', '-e', script], capture_output=True, text=True, encoding='utf8')
        self.assertEqual(out.returncode, 0, out.stderr)
        self.assertEqual(json.loads(out.stdout), [[True, True, True, False], 0])


if __name__ == '__main__':
    unittest.main()
