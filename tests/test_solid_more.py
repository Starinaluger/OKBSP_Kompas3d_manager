"""«Объём»: screws and tools, gaps, the centre of mass, the numbers on the exploded view; the block of «Вхождение» with notices in it."""
import base64
import json
import re
import shutil
import subprocess
import tempfile
import types
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
JS = ROOT / 'src/ui/js'

# Boxes [from, to] in the units of the mesh as components of one face each; turn: the last one is turned about z by 45 degrees.
MESH = r'''
function mesh(boxes,turn){
 const pos=[],order=[],faces=[],groups=[]
 boxes.forEach(([a,b],n)=>{
  const base=pos.length/3,c=a.map((v,j)=>(v+b[j])/2)
  for(let i=0;i<8;i++){let p=[0,1,2].map(j=>i>>j&1?b[j]:a[j]);if(turn&&n===boxes.length-1){const [x,y]=[p[0]-c[0],p[1]-c[1]],k=Math.SQRT1_2;p=[c[0]+(x-y)*k,c[1]+(x+y)*k,p[2]]}pos.push(...p)}
  for(const [i,j,k,l] of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])order.push(base+i,base+j,base+k,base+i,base+k,base+l)
  faces.push([n,8,36]);groups.push([8,[n]])
 })
 return {pos,order,faces,groups}
}
'''


def part(name, start, end=None):
    text = (JS / name).read_text('utf8')
    return text[text.index(start):text.index(end) if end else len(text)]


@unittest.skipUnless(shutil.which('node'), 'нет node')
class More(unittest.TestCase):
    def node(self, code):
        run = subprocess.run(['node', '-'], input=code, capture_output=True, encoding='utf8')
        self.assertEqual(run.returncode, 0, run.stderr)
        return json.loads(run.stdout)

    def gaps(self, boxes, turn=False, gap=.5):
        return self.node(part('99-solid-more200.js', 'function solidGapWork200', '/** The name in one line') + MESH
                         + 'console.log(JSON.stringify(solidGapWork200({...mesh(%s,%s),unit:.01,gap:%s,touch:.02})))' % (json.dumps(boxes), json.dumps(turn), gap))

    def test_gap_between_walls(self):
        cube, near = [[0, 0, 0], [1000, 1000, 1000]], [[1030, 200, 200], [2000, 800, 800]]
        got, = self.gaps([cube, near])
        self.assertEqual((got['a'], got['b']), (0, 1))
        self.assertAlmostEqual(got['gap'], .3, places=6)
        self.assertEqual((got['at'][0], got['to'][0]), (1000, 1030))
        self.assertEqual(self.gaps([cube, near], gap=.2), [])

    def test_touching_and_crossing_are_not_gaps(self):
        cube = [[0, 0, 0], [1000, 1000, 1000]]
        self.assertEqual(self.gaps([cube, [[1000, 200, 200], [2000, 800, 800]]]), [])
        # A long bar goes through both walls: no corner of one part is near the other.
        self.assertEqual(self.gaps([cube, [[-5000, 480, 480], [5000, 520, 520]]]), [])

    def test_gap_to_an_edge(self):
        # A turned box looks at the wall with its edge: half of its diagonal is 707.
        got, = self.gaps([[[0, 0, 0], [1000, 1000, 1000]], [[1240, 0, 0], [2240, 1000, 1000]]], turn=True)
        self.assertAlmostEqual(got['gap'], (1740 - 1000 * 2 ** .5 / 2 - 1000) * .01, delta=.004)

    def test_light_copy_stays_closed(self):
        """A ball of small triangles: fewer of them, every edge still has two sides, the ends of the parts are kept."""
        got = self.node(part('05-class-view.js', 'function* solidQuick200', '/** How far every component') + '''
const N=60,pos=[],nor=[],order=[];for(const cx of [0,9000])
 {const at=pos.length/3;for(let i=0;i<=N;i++)for(let j=0;j<N;j++){const a=Math.PI*i/N,b=2*Math.PI*j/N,n=[Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b),Math.cos(a)];pos.push(...n.map((v,k)=>Math.round(v*1500)+(k?0:cx)));nor.push(...n.map(v=>Math.round(v*127)))}
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){const a=at+i*N+j,b=at+i*N+(j+1)%N,c=a+N,d=b+N;order.push(a,c,b,b,c,d)}}
const n=order.length/2,v=pos.length/6,segments=Int16Array.from([0,0,0,900,0,0,0,0, 900,0,0,960,0,0,0,0, 0,0,0,30,0,0,0,0, 9000,0,0,9000,900,0,0,0]),rim=new Int16Array(20);rim.set([0,0,0,1900,0,0],0);rim.set([0,0,0,60,0,0],10)
const work=solidQuick200({pos:Int16Array.from(pos),nor:Int8Array.from(nor),tags:new Uint8Array(v*2),order:Uint32Array.from(order),groups:[{from:0,n,v0:0,v1:v},{from:n,n,v0:v,v1:2*v}],segments,rim,ends:[[3,4],[1,2]],grid:300})
let q;do q=work.next();while(!q.done);q=q.value
const edges=new Map(),key=i=>q.pos.slice(i*3,i*3+3).join();for(let k=0;k<q.order.length;k+=3)for(let j=0;j<3;j++){const e=[key(q.order[k+j]),key(q.order[k+(j+1)%3])].sort().join('|');edges.set(e,(edges.get(e)||0)+1)}
console.log(JSON.stringify([q.order.length/order.length,[...edges.values()].every(x=>x%2===0),q.groups.map(g=>[g.v0<g.v1,Math.min(...q.order.slice(g.from,g.from+g.n))>=g.v0,Math.max(...q.order.slice(g.from,g.from+g.n))<g.v1]),q.ends,[...q.segments.slice(0,16)]]))''')
        self.assertLess(got[0], .3)
        self.assertTrue(got[1])
        self.assertEqual(got[2], [[True] * 3] * 2)
        # Of the lines only the ones longer than some dots are kept, each with its part.
        self.assertEqual(got[3], [[0, 0], [1, 1]])
        self.assertEqual(got[4], [])

    def test_directions_of_the_exploded_view(self):
        code = part('05-class-view.js', 'function solidLay200', 'const stages200') + '''
const box=(i,c,h)=>({i,center:c,half:[h,h,h],size:h*3.46}),make=()=>[box(0,[0,0,0],5000),box(1,[3000,0,0],1000),box(2,[4000,0,0],1000),box(3,[-3000,0,0],900),box(4,[3000,0,900],100)]
const run=(way,own)=>{const parts=make(),hosts=[null,null,null,null,{host:1,at:[3000,0,1000],pull:[0,0,1]}];solidLay200({parts,sorted:[...parts].sort((a,b)=>b.size-a.size),hosts,axes:[[1,0,0],[0,1,0]]},{way,own:new Map(own)});return parts.map(p=>p.delta.map(Math.round))}
console.log(JSON.stringify([run(0,[]),run('all',[]),run('all',[[1,{move:[0,0,7000]}]]),run('all',[[2,{axis:1,sign:-1}]]),run('all',[[1,{axis:2,sign:1}]])]))'''
        x, fan, moved, axis, free = self.node(code)
        # Along X nothing stands in another: the first beyond the body, the second beyond the first, the third to the other side.
        self.assertGreater(3000 + x[1][0] - 1000, 5000)
        self.assertGreater(4000 + x[2][0] - 1000, 3000 + x[1][0] + 1000)
        self.assertLess(-3000 + x[3][0] + 900, -5000)
        self.assertEqual([d[1:] for d in x[:4]], [[0, 0]] * 4)
        # The screw goes with its part and out of the hole.
        self.assertEqual((x[4][0], x[4][2] > 0), (x[1][0], True))
        self.assertEqual(fan[0], [0, 0, 0])
        self.assertEqual((moved[1], moved[4][:2]), ([0, 0, 7000], [0, 0]))
        self.assertGreater(moved[4][2], 7000)
        # Nothing in the way: it still goes a distance that is seen, and its screw with it.
        self.assertGreater(free[1][2], 5000)
        self.assertGreater(free[4][2], free[1][2])
        self.assertEqual((axis[2][0], axis[2][2], axis[2][1] < -5000), (0, 0, True))

    def test_wave_only_for_parts(self):
        cuts = part('99-solid-cuts200.js', '  // The wave is only for the look', '  set.notch=o.notch')
        got = self.node('const cutBasis200' + part('05-class-view.js', 'const cutBasis200', 'const CUT200').split('const cutBasis200', 1)[1] + '''
const live=o=>o.cuts,where=()=>10,look=o=>{''' + cuts + '''return set}
const c=look({parts:[1],size:[[0,1000],[0,500],[0,100]],cuts:[{axis:2,flip:1,wave:1}]})[0],h=[];for(let i=0;i<400;i++)h.push(cutWave200(c,[i*7,i*3,5]))
console.log(JSON.stringify([c,look({parts:null,size:null,cuts:[{axis:2,flip:1,wave:1}]})[0],Math.max(...h),Math.min(...h)]))''')
        self.assertEqual((got[0][:4], len(got[0]), got[1]), ([0, 0, 1, 10], 8, [0, 0, 1, 10]))
        self.assertAlmostEqual(got[0][4], 11)
        self.assertTrue(5 < got[2] <= 11 and -11 <= got[3] < -5)

    def test_plane_of_a_wavy_section_has_four_numbers(self):
        """With the wave the plane is eight numbers long: WebGL takes none of them, and the section stays without its hatching."""
        text = part('05-class-view.js', 'const stages200', 'const layer=')
        self.assertIn('uniform4fv(at.plane,c.slice(0,4))', text)
        self.assertEqual(text.count('uniform4fv(at.plane'), 1)

    def test_centre_of_mass(self):
        code = part('99-solid-more200.js', 'function solidMiddles200', '/** view: {view: the picture, groups(), row(), chosen()')
        got = self.node(code + MESH + '''const m=mesh([[[0,0,0],[200,400,600]],[[1000,0,0],[1200,400,600]]])
const open={...m,faces:[[0,8,6],[1,8,36]]};open.order=[...m.order.slice(0,6),...m.order.slice(36)]
const mid=x=>solidMiddles200({vertices:x.pos,indices:x.order},x)
console.log(JSON.stringify([mid(m),solidMass200(mid(m),[3,1,null],[0,1]),solidMass200([...mid(m),{at:[0,0,0]}],[3,1,null],[0,2]),mid(open)[0]]))''')
        for a, b in zip(got[0][1]['at'], (1100, 200, 300)):
            self.assertAlmostEqual(a, b)
        self.assertEqual(got[1]['mass'], 4)
        self.assertAlmostEqual(got[1]['at'][0], (3 * 100 + 1100) / 4)
        self.assertEqual((got[2]['mass'], got[2]['none']), (3, 1))
        self.assertTrue(got[3]['rough'])

    def screws(self, tail):
        names = part('99-clash200.js', 'const clashPitch200', 'const clashTol200')
        return self.node('const solidName200=r=>r.name\n' + names + part('99-solid-screws200.js', 'function solidScrewWork200', '/** The tab. view:') + MESH + tail)

    def test_grip_and_empty_thread(self):
        """A body 20 mm thick with two threads M3 8 mm deep, a screw goes 5 mm into the first."""
        got = self.screws('''const m=mesh([[[0,0,-2000],[2000,2000,0]],[[850,850,-500],[1150,1150,200]],[[720,720,200],[1280,1280,400]]])
// The head and the shank are one part.
m.groups=[[8,[0]],[16,[1]]]
const at=(x,y,z,d,length,external=false)=>({center:[x,y,z],axis:[0,0,1],d,length,external})
m.faces=[[0,4,18],[0,4,18],[1,8,36],[1,8,36]]
const say=q=>solidScrewWork200({...m,unit:.01,origin:[0,0,0],sizes:clashFirst200.sizes,axis:.1,threads:{0:'Внутренняя резьба · Ø3 мм · шаг 0,5 мм'},screws:[null,{d:3,pitch:.5,length:7}],grip:[1.5,1.5],...q})
const holes={0:at(10,10,-4,2.5,8),1:at(15,15,-4,2.5,8),2:at(10,10,-1.5,3,7,true)},found=say({holes})
console.log(JSON.stringify([found,found.filter(s=>s.grip!=null).map(solidScrewSay200),say({holes:{...holes,2:at(10.3,10,-1.5,3,7,true)}})[0].why]))''')
        screw, empty = got[0]
        self.assertAlmostEqual(screw['grip'], 5)
        self.assertEqual((screw['part'], screw['host'], screw['norm']), (1, 0, 4.5))
        self.assertEqual(got[1][0]['bad'], '')
        # The second hole has no name of the thread of its own: КОМПАС does not give it to the copies.
        self.assertTrue(empty['empty'])
        self.assertEqual((empty['part'], empty['d'], empty['length']), (0, 3, 8))
        self.assertEqual(empty['at'][0][:2], [15, 15])
        self.assertEqual(got[2]['kind'], 'aside')

    def test_what_to_do_with_a_screw(self):
        got = self.screws('''const s=x=>solidScrewSay200({length:8,grip:4,norm:4.5,over:0,room:5,most:9,...x})
console.log(JSON.stringify([s({}),s({most:4}),s({grip:6,over:1.8,stop:'bottom'}),s({why:{kind:'plain',d:2.5}}),
 ['Сталь 12Х18Н10Т','Д16Т','ABS пластик',''].map(m=>solidGrip200(m,[1,1.5,2]))]))''')
        self.assertEqual([x['bad'] for x in got[:4]], ['short', 'short', 'over', 'none'])
        self.assertEqual(got[0]['tip'], 'подойдёт длина 10')
        self.assertIn('не поможет', got[1]['tip'])
        self.assertEqual(got[2]['tip'], 'подойдёт длина 6')
        self.assertEqual(got[4], [1, 1.5, 2, 1.5])

    def test_tools_and_fasteners(self):
        got = self.screws('''const set=clashFirst200,t=n=>solidTool200(n,set)?.title
const rows=[{id:0,a:true},{id:1,parent:0,a:true,qty:2,name:'Узел'},{id:2,parent:1,qty:3,name:'Винт М2,5 x 5 -A2-70 ГОСТ ISO 14579'},{id:3,parent:0,qty:1,name:'Винт M2.5х5-А2-70 ГОСТ ISO 14579'},
 {id:4,parent:0,qty:9,excluded:true,name:'Винт М3 x 5 ГОСТ ISO 14579'},{id:5,parent:0,qty:4,name:'Шайба 3 ГОСТ 6958'},{id:6,parent:0,qty:1,name:'Корпус'}]
console.log(JSON.stringify([['Винт М3 x 8 ГОСТ ISO 14579','Винт ГОСТ ISO 10642-М3 x 8','Винт М2 x 4 DIN 7985','Гайка М3 ГОСТ 5915','Втулка резьбовая М2','Корпус'].map(t),
 solidFasteners200(rows[0],rows,set),solidTools200(rows[0],rows,set).map(x=>[x.title,x.count])]))''')
        self.assertEqual(got[0], ['Бита TX 10', 'Шестигранник 2', 'Бита PH 0', 'Ключ или головка 5,5', 'Оправка для резьбовых втулок М2', None])
        self.assertEqual([x['count'] for x in got[1]], [7, 4])
        self.assertEqual(got[2], [['Бита TX 8', 7]])

    def test_outline_position_in_current_assembly(self):
        code=part('99-solid-steps200.js','function solidItems200','/** Where the numbers stand:')
        got=self.node(code+'''
const data=[{id:0},{parent:0},{parent:0},{parent:1},{parent:1},{parent:0},{parent:0}]
const groups=[[1,[1,3]],[1,[1,4]],[1,[2]],[1,[5]],[1,[6]],[1,[2]]]
const keys=['','8|unit','8|unit','1|nut','2|bolt','8|shaft','']
const run=(root,picks)=>[...solidPositionParts2(solidItems200(groups,{id:root}),new Set(picks),t=>keys[t.id],i=>i===5)]
console.log(JSON.stringify([run(0,[1]),run(0,[2]),run(0,[3]),run(0,[4]),run(0,[5]),run(1,[1]),run(0,[])]))
''')
        self.assertEqual(got,[[0,1,2],[0,1,2],[3],[],[],[1],[]])

    def test_numbers_do_not_cover_each_other(self):
        got = self.node(part('99-solid-steps200.js', 'function calloutPlace200', '/** view: {groups(), row()') + '''
const p=Array.from({length:14},(_,i)=>({x:i<12?100+i:700,y:300+i,n:i}))
console.log(JSON.stringify([calloutPlace200(p,800,400,{edge:20,right:60,top:20,bottom:20,gap:40}),calloutPlace200(p.concat(p),800,400,{gap:40})]))''')
        self.assertEqual(len(got[0]), 14)
        for side, x in ((0, 20), (1, 740)):
            own = [c for c in got[0] if c['side'] == side]
            self.assertTrue(all(c['tx'] == x for c in own))
            self.assertTrue(all(b['ty'] - a['ty'] >= 40 and b['y'] >= a['y'] for a, b in zip(own, own[1:])))
            self.assertTrue(all(20 <= c['ty'] <= 380 for c in own))
        self.assertLess(len(got[1]), 28)

    def test_notices_stay_in_the_block(self):
        code = part('04-render.js', 'function groupOwners200', '// Replace just the toggled branch')
        got = self.node(code + '''
const td=()=>{const s=new Set();return {s,classList:{add:(...x)=>x.forEach(v=>s.add(v)),contains:x=>s.has(x)},querySelector:()=>({})}}
const data=[{id:0,parent:null,a:true},{id:1,parent:0},{id:2,parent:0},{id:3,parent:0},{id:4,parent:0,a:true},{id:5,parent:4}],cells=[]
const row=id=>{const c=td(),izv=id==null;cells.push(c);return {dataset:{id},hidden:false,classList:{contains:x=>izv&&x==='izvRow200'},querySelector:()=>c}}
groupOwners200({rows:[0,null,1,null,null,2,3,null,4,null,5,null].map(row)})
console.log(JSON.stringify(cells.map(c=>+c.s.has('ownerPrev200')+2*c.s.has('ownerNext200'))))''')
        # 1 closes a block, 2 opens it, 3 is inside. The notices of an assembly and of a lone row have no block.
        self.assertEqual(got, [0, 0, 2, 3, 3, 3, 3, 1, 0, 0, 0, 0])


class Picture(unittest.TestCase):
    def test_picture_is_written_where_told(self):
        code = (ROOT / 'src/py/19-solid.py').read_text('utf-8-sig')

        def require(ok, text):
            if not ok:
                raise ValueError(text)
        asked = []
        with tempfile.TemporaryDirectory() as folder:
            target = Path(folder) / 'схема'
            native = types.SimpleNamespace(create_file_dialog=lambda kind, **more: asked.append(more['save_filename']) or (str(target),))
            scope = dict(base64=base64, re=re, Path=Path, require=require, native=native)
            exec(code[code.index('def picture_save200'):code.index('SMALL200=')], scope)
            blob = b'\x89PNG\r\n\x1a\n123'
            import sys
            sys.modules.setdefault('webview', types.SimpleNamespace(SAVE_DIALOG=30))
            ask = dict(name='Блок: 1/2', image=base64.b64encode(blob).decode())
            self.assertEqual(scope['picture_save200'](ask)['file'], str(target) + '.png')
            self.assertEqual((Path(folder) / 'схема.png').read_bytes(), blob)
            self.assertEqual(asked, ['Блок 1 2.png'])
            # The name was completed by the program: Windows has not asked about the file that is there.
            with self.assertRaises(ValueError):
                scope['picture_save200'](ask)
            with self.assertRaises(ValueError):
                scope['picture_save200'](dict(image=base64.b64encode(b'text').decode()))


if __name__ == '__main__':
    unittest.main()
