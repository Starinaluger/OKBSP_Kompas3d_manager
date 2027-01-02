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
    def test_assembly_without_drawing_prefers_own_spec_to_isometry(self):
        script = part('99-solid-preview.js', 'function solidPart200', 'function solidRoot200')
        script += part('42-strip190.js', 'function hasSheet200', 'function stripOne200')
        script += part('42-strip190.js', 'function stripWire200', 'function stripView200')
        result = run_js(script + """
const data=['a','b','c'].map((file,id)=>({id,file,uid:file,a:id!==2,parent:id?0:null}))
const snapshot={files:{a:'main.a3d',b:'cap.a3d',c:'leg.m3d',sp:'cap.spw',cd:'cap.cdw',p:'cap.pdf'}}
const document={body:{dataset:{}}},look={},strip190={},structurePdfs200=r=>r.pdf||[]
const structureSpw200=()=>look.docsSpw200!==false
function wire(r){
 strip190.force200={uid:r.uid,model:false}
 return stripModel200(r)&&stripWire200(r)&&!hasSheet200(r)
}
const [root,cap,leg]=data
cap.spw=['sp']
const states=data.map(wire)
look.docsSpw200=false
states.push(wire(cap))
look.docsSpw200=true
cap.spw=['missing']
states.push(wire(cap))
cap.docs=['cd']
states.push(wire(cap))
cap.docs=[];cap.pdf=['p']
states.push(wire(cap))
console.log(JSON.stringify(states))
""")
        self.assertEqual(result, [True, False, True, True, True, False, False])

    def test_sb_keeps_own_assembly_wire_even_with_a_spec(self):
        script = part('99-solid-preview.js', 'function solidPart200', 'function solidRoot200')
        script += part('42-strip190.js', 'function stripWire200', 'function stripView200')
        result = run_js(script + """
const data=[{id:0,file:'a',a:true,docs:['cd']},{id:1,file:'b',parent:0,a:true,spw:['sp']}]
const snapshot={files:{a:'main.a3d',b:'cap.a3d',sp:'cap.spw',cd:'mainСБ.cdw'}}
const document={body:{dataset:{}}},strip190={sb:true},dockDocuments134=r=>({interactive:!!r.docs?.length})
const states=data.map(stripModel200)
strip190.field200=true
states.push(stripModel200(data[1]))
console.log(JSON.stringify(states))
""")
        self.assertEqual(result,[False,True,False])

    def test_visible_occurrences_and_position(self):
        search = part('99-solid-parts200.js', 'function solidFound200', '/** The rows of the components')
        result = run_js(search + """
const data=['root','cap','screw','arm','extra'].map((name,id)=>({name,id,parent:id?0:null,pos130:id+1}))
const groups=[[0,[0,1,2]],[0,[0,1,2]],[0,[0,1,3]]]
const text={strip:'screw',strip2:'arm',tree:'cap',sb:'3'}
let calls=0
const solidTypes200=['Крепёж'],findChips200=()=>new Set(),findText200=v=>text[v],inSide200=(n,f)=>f(),drawings88=()=>({})
const findIn200=(r,q)=>{calls++;return r.name===q}
const hits=(v,hidden=[])=>solidFound200(groups,data[0],[v],new Set(hidden))
const list=[hits('strip'),calls,hits('strip',[1]),hits('strip2'),hits('sb'),hits('tree',[1])]
text.tree='root';list.push(hits('tree'));text.tree='';list.push(hits('tree'))
console.log(JSON.stringify(list))
""")
        self.assertEqual(result, [[0, 1], 3, [0], [2], [0, 1], [0, 2], [], None])

    def test_linked_volume_follows_tree_with_or_without_sb(self):
        source = part('99-solid-preview.js', ' function sources(){', ' function seek(){')
        result = run_js(source + """
const dock={},s={groups:[1]},a={box:{},n:1,dock,volume200:true},b={box:{},n:2,dock:{},volume200:true}
const strips200={1:a,2:b},halfView200=w=>w==='main'?'sb':'tree2'
let off=false;const window={apart200:()=>off}
const list=[sources()];a.sb=true;list.push(sources());off=true;list.push(sources())
a.box.hidden=true;list.push(sources());b.dock=dock;list.push(sources())
console.log(JSON.stringify(list))
""")
        self.assertEqual(result, [['strip', 'tree2'], ['sb', 'tree2'], ['sb'], [], ['strip2']])

    def test_position_numbers_stop_at_the_visible_assembly(self):
        pos = part('99-solid-steps200.js', 'function solidPos200', '/** «Слои»')
        search = part('99-solid-parts200.js', 'function solidFound200', '/** The rows of the components')
        result = run_js(pos + search + """
const data=[{id:0,parent:null},{id:1,parent:0,pos130:7,name:'Unit'},
 {id:2,parent:1,pos130:3},{id:3,parent:0,pos130:3}]
const groups=[[0,[0,1,2]],[0,[0,3]]],solidName200=r=>r.name
const findText200=()=>'3',inSide200=(n,f)=>f()
console.log(JSON.stringify([solidPos200(data[2],data[0]),solidPos200(data[2],data[1]),
 solidFound200(groups,data[0],['sb'],new Set()),solidFound200(groups,data[1],['sb'],new Set())]))
""")
        self.assertEqual(result, ['Поз. 7 · Unit', 'Поз. 3', [1], [0]])

    def test_tree_chip_selects_all_visible_occurrences(self):
        search = part('99-solid-parts200.js', 'function solidFound200', '/** The rows of the components')
        result = run_js(search + """
const data=[{id:0},{id:1},{id:2},{id:3}],groups=[[0,[0,1,2]],[0,[0,1,2]],[0,[0,3]]]
const findText200=()=>'',solidTypes200=['Крепёж'],findChips200=v=>new Set(v==='tree'?solidTypes200:[])
const chipHit182=r=>r.id===2,inSide200=(n,f)=>f()
const hits=(views,h=[])=>solidFound200(groups,data[0],views,new Set(h))
console.log(JSON.stringify([hits(['strip','tree']),hits(['strip','tree'],[0]),hits(['strip'])]))
""")
        self.assertEqual(result, [[0, 1], [1], None])

    def test_graph_parent_then_exact_occurrence(self):
        fn = part('92-graph-pick200.js', 'function graphAim200', 'function graphDetail200')
        result = run_js(fn + """
const data=[{id:0,a:true},{id:1,a:true,parent:0},{id:2,parent:1,file:'p'},
 {id:3,a:true,parent:0},{id:4,parent:3,file:'p'}]
data.forEach(r=>r.uid='u'+r.id)
const solidAssembly200=r=>r.a,s={dock:{solid200:{row:data[0]}}}
const aim=(i,x)=>graphAim200(s,data[i],x)
console.log(JSON.stringify([aim(4,false),aim(4,true),aim(2,true),aim(3,false)]))
""")
        self.assertEqual(result, [dict(frame=0, focus=i) for i in [3, 4, 2, 3]])

    def test_queue_and_dependency_versions(self):
        queue = part('99-iso-queue200.js', 'function isoQueue200', '// This function runs')
        version = part('99-solid-thumb200.js', 'let isoStamp200', 'const isoKey200')
        result = run_js(queue + version + """
const snapshot={project:'p',stamp:1},isoNone200=new Map()
const data=[{id:0,a:true,file:'a'},{id:1,a:true,parent:0,file:'b'},
 {id:2,parent:1,file:'x'},{id:3,parent:1,file:'x'},{id:4,parent:0,file:'y'},
 {id:5,parent:1},{id:6,parent:1,file:'x',emb:1}]
const versions={a:'1',b:'2',x:'3',y:'4'}
isoDisk200={snapshot,versions}
const ids=isoQueue200(data,versions).map(r=>r.id)
const before=data.map(isoVersion200)
versions.x='5';isoVersions200.clear()
console.log(JSON.stringify([ids,data.map((r,i)=>before[i]!==isoVersion200(r))]))
""")
        self.assertEqual(result, [[2, 4, 6, 1, 0], [True, True, True, True, False, False, True]])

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
