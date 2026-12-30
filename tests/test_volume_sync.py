"""Regression checks for the two viewports. No project files or COM."""
import json
from pathlib import Path
import subprocess
import unittest

JS = Path(__file__).resolve().parents[1] / 'src/ui/js'


def part(name, start, end):
    code = (JS / name).read_text('utf-8')
    return code[code.index(start):code.index(end, code.index(start))]


def run_js(script):
    result = subprocess.run(['node', '-'], input=script, text=True, encoding='utf8',
                            capture_output=True, timeout=12)
    if result.returncode:
        raise AssertionError(result.stderr)
    return json.loads(result.stdout)


class LinkedVolume(unittest.TestCase):
    def test_visible_occurrences_and_position(self):
        search = part('99-solid-parts200.js', 'function solidFound200', '/** The rows of the components')
        result = run_js(search + """
const data=['root','cap','screw','arm','extra'].map((name,id)=>({name,id,pos130:id+1}))
const groups=[[0,[0,1,2]],[0,[0,1,2]],[0,[0,1,3]]]
const text={strip:'screw',strip2:'arm',tree:'cap',sb:'3'}
let calls=0
const findText200=v=>text[v],inSide200=(n,f)=>f(),drawings88=()=>({})
const findIn200=(r,q)=>{calls++;return r.name===q}
const hits=(v,hidden=[])=>solidFound200(groups,data[0],[v],new Set(hidden))
const list=[hits('strip'),calls,hits('strip',[1]),hits('strip2'),hits('sb'),hits('tree',[1])]
text.tree='root';list.push(hits('tree'));text.tree='';list.push(hits('tree'))
console.log(JSON.stringify(list))
""")
        self.assertEqual(result, [[0, 1], 3, [0], [2], [0, 1], [0, 2], [], None])

    def test_only_linked_sb_follows_tree(self):
        source = part('99-solid-preview.js', ' function sources(){', ' function seek(){')
        result = run_js(source + """
const dock={},s={groups:[1]},a={box:{},n:1,dock,volume200:true},b={box:{},n:2,dock:{},volume200:true}
const strips200={1:a,2:b},halfView200=w=>w==='main'?'sb':'tree2'
let off=false;const window={apart200:()=>off}
const list=[sources()];a.sb=true;list.push(sources());off=true;list.push(sources())
a.box.hidden=true;list.push(sources());b.dock=dock;list.push(sources())
console.log(JSON.stringify(list))
""")
        self.assertEqual(result, [['strip'], ['sb', 'tree2'], ['sb'], [], ['strip2']])

    def test_preview_sizes_and_late_answer(self):
        code = (JS / '99-solid-thumb200.js').read_text('utf8')
        source = code[code.index('function isoThumb200'):]
        result = run_js(source + """
const local=true,ISO200={wire:1},snapshot={files:{a:'demo.a3d'}},data=[{file:'a'}]
const isoKey200=()=>1,isoReady200=new Map(),isoJobs200=new Map(),isoNone200=new Map(),isoLine200=[]
const isoPump200=()=>{},log=[],ask=(big,ok)=>isoThumb200('a',0,'wire',big,ok,x=>log.push(x),()=>log.push('fallback'))
let valid=true;ask(false,()=>true);ask(true,()=>true);ask(true,()=>valid);valid=false
log.push(isoLine200.length);isoLine200.pop().done({s:'table',l:'panel'})
setImmediate(()=>console.log(JSON.stringify(log)))
""")
        self.assertEqual(result, [1, 'table', 'panel'])
