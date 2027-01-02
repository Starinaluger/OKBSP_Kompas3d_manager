"""«По грани» in the sections of «Объём»: the axis of a part of a cylinder and the plane a click gives."""
import json
import shutil
import subprocess
import unittest
from pathlib import Path

JS = Path(__file__).resolve().parents[1] / 'src/ui/js'

ROD = r'''
// Part of a cylinder rounded to whole numbers, as the mesh is.
function part(axis,at,r,from,to,long,steps,cone=0){
 const unit=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 axis=unit(axis);const e=unit(cross(axis,Math.abs(axis[0])>.5?[0,1,0]:[1,0,0])),f=cross(axis,e),P=[],I=[]
 for(let i=0;i<=steps;i++)for(const s of [-1,1]){const a=(from+(to-from)*i/steps)*Math.PI/180,R=r+cone*s;P.push(...at.map((v,j)=>Math.round(v+R*(Math.cos(a)*e[j]+Math.sin(a)*f[j])+s*long/2*axis[j])))}
 for(let i=0;i<steps;i++){const k=2*i;I.push(k,k+1,k+2,k+1,k+3,k+2)}
 return solidRod200(P,I,0,I.length)
}
function off(got,axis,at){
 const unit=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};axis=unit(axis)
 const d=got.at.map((v,i)=>v-at[i]),t=d.reduce((s,v,i)=>s+v*axis[i],0)
 return {angle:Math.acos(Math.min(1,Math.abs(got.axis.reduce((s,v,i)=>s+v*axis[i],0))))*180/Math.PI,shift:Math.hypot(...d.map((v,i)=>v-t*axis[i])),r:got.r}
}
'''


@unittest.skipUnless(shutil.which('node'), 'нет node')
class FaceCut(unittest.TestCase):
    def run_js(self, code):
        ruler = (JS / '99-solid-ruler200.js').read_text('utf8')
        rod = ruler[ruler.index('function solidCircle200'):ruler.index('// Orthographic projection shared')]
        cuts = (JS / '99-solid-cuts200.js').read_text('utf8')
        run = subprocess.run(['node', '-'], input=rod + cuts + ROD + code, capture_output=True, encoding='utf8')
        self.assertEqual(run.returncode, 0, run.stderr)
        return json.loads(run.stdout)

    def test_axis_of_a_part_of_a_cylinder(self):
        got = self.run_js('''console.log(JSON.stringify([
 off(part([0,0,1],[500,-900,40],3000,10,200,2500,24),[0,0,1],[500,-900,40]),
 off(part([1,2,3],[-4000,800,1500],5000,0,90,6000,16),[1,2,3],[-4000,800,1500])]))''')
        for g, r in zip(got, (3000, 5000)):
            self.assertLess(g['angle'], .1)
            self.assertLess(g['shift'], 8)
            self.assertAlmostEqual(g['r'], r, delta=8)

    def test_another_surface_has_no_axis(self):
        self.assertEqual(self.run_js('''console.log(JSON.stringify([
 part([0,0,1],[0,0,0],3000,0,180,2500,24,600),
 solidRod200([0,0,0,1000,0,0,0,1000,0,1000,1000,0],[0,1,2,1,3,2],0,6)]))'''), [None, None])

    def test_exempt_one_occurrence(self):
        got = self.run_js('''
const el=()=>({classList:{toggle(){}},addEventListener(){},append(){}});globalThis.document={createElement:el};globalThis.icon=()=>'';globalThis.esc=x=>x
const s=solidCuts200(el(),{bounds:()=>[[-1e4,1e4],[-1e4,1e4],[-1e4,1e4]],size:()=>null,look:()=>[0,0,1],outline(){},changed(){},pickMode(){}})
const log=[s.exceptAction(1)]
s.add();s.exceptAction(1)[1]();s.add()
log.push(s.whole.length,s.cuts.get(1).length,s.cuts.has(0))
const state=s.state();s.clear();s.restore(state)
log.push(s.exceptAction(1)[0]);s.exceptAction(1)[1]()
log.push(s.cuts.has(1),s.whole.length)
console.log(JSON.stringify(log))
''')
        self.assertEqual(got,[None,2,0,False,'Снова рассекать',False,2])

    def test_cut_from_structure_without_visible_geometry(self):
        preview = (JS / '99-solid-preview.js').read_text('utf8')
        row = preview[preview.index('function solidRowExcept2'):preview.index('function solidRowOmitPick2')]
        got = self.run_js(row + '''
const data=[{id:0,a:true},{id:1},{id:2}],snapshot={project:'test'}
let ids=[0],pending=[3],picker,draws=0
const own={project:'test',host:{},has:()=>true,groups:[[1,[0,2]],[1,[0,1]],[1,[0,1]],[1,[0,1]]],
 pendingParts:()=>new Set(pending),exceptAction:i=>solidOmitCommand2(i,new Set(ids),next=>{ids=next;draws++})}
const strips200=[{box:{},volume200:true,dock:{solid200:own}}]
function solidRowOmitPick2(o,r,list,action){picker=list;action.applySelection(list.map(i=>[i,true]))}
const menu=()=>solidRowExcept2(data[1]),log=[solidRowExcept2(data[0]),menu()[0]]
menu()[1]();log.push(picker,ids,draws,menu()[0])
pending=[2,3];menu()[1]();log.push(ids,menu()[0])
const stale=menu();own.groups=own.groups.slice();stale[1]();log.push(draws)
snapshot.project='other';log.push(menu());console.log(JSON.stringify(log))
''')
        self.assertEqual(got, [None, 'Не рассекать… · 2', [1,2], [0,1,2], 1, 'Снова рассекать… · 2',
                               [0,2], 'Не рассекать', 2, None])

    def test_plane_of_a_click(self):
        """The plane goes through the axis; the second click on it turns the plane; a face is cut a little under its surface."""
        got = self.run_js('''
const el=()=>({classList:{toggle(){}},addEventListener(){},append(){},set innerHTML(v){}});globalThis.document={createElement:el};globalThis.icon=()=>'';globalThis.esc=x=>x
const s=solidCuts200(el(),{bounds:()=>[[-1e4,1e4],[-1e4,1e4],[-1e4,1e4]],size:()=>null,look:()=>[.6,.5,.62],outline(){},changed(){},pickMode(){}}),handlers={}
// The button of the panel is pressed through its own listener.
''' .replace('addEventListener(){}', 'addEventListener(n,f){(globalThis.on??={})[n]=f}') + '''
const press=()=>{const row={},own={dataset:{own:'0'},querySelectorAll:()=>[row]};on.click({target:{closest:q=>q==='[data-axis]'?null:q==='[data-do]'?{dataset:{do:'face'}}:q==='[data-own]'?own:q==='.cut200'?row:null}})}
const now=()=>[...s.whole[0]],out=[]
s.add()
press();out.push(!!s.picking,s.whole);s.choose('axis',[0,0,1],[1000,2000,0]);out.push(now())
press();s.choose('axis',[0,0,1],[1000,2000,0]);out.push(now())
press();s.choose('plane',[0,.6,.8],[0,600,800]);out.push(now())
const kept=s.state();s.clear();s.restore(JSON.parse(JSON.stringify(kept)));out.push(now());console.log(JSON.stringify(out))''')
        picking, cut, first, second, face, kept = got
        self.assertTrue(picking)
        self.assertIsNone(cut)
        for plane in (first, second):
            self.assertAlmostEqual(plane[0] * 1000 + plane[1] * 2000, plane[3], places=3)
            self.assertAlmostEqual(plane[2], 0)
        self.assertAlmostEqual(first[0] * second[0] + first[1] * second[1], 0)
        self.assertEqual([round(x, 6) for x in face], [0, .6, .8, 997])
        self.assertEqual(kept, face)


    def test_letters_turn_about_the_axis(self):
        got = self.run_js('''
const el=()=>({classList:{toggle(){}},addEventListener(n,f){(globalThis.on??={})[n]=f},append(){}});globalThis.document={createElement:el};globalThis.icon=()=>'';globalThis.esc=x=>x
const s=solidCuts200(el(),{bounds:()=>[[-1e4,1e4],[-1e4,1e4],[-1e4,1e4]],size:()=>null,look:()=>[.6,.5,.62],outline(){},changed(){},pickMode(){}})
const press=(what,i)=>{const row={},own={dataset:{own:'0'},querySelectorAll:()=>[row]};on.click({target:{closest:q=>q==='[data-axis]'?what==='axis'?{dataset:{axis:String(i)}}:null:q==='[data-do]'?{dataset:{do:what}}:q==='[data-own]'?own:q==='.cut200'?row:null}})}
const now=()=>[...s.whole[0]],out=[]
s.add();press('face');s.choose('axis',[0,0,1],[1000,2000,500])
const first=s.state().list[0].cuts[0].axis,other=1-first
press('axis',other);out.push(now());press('axis',first);out.push(now());press('axis',2);out.push(now())
s.restore(JSON.parse(JSON.stringify(s.state())));press('axis',other);out.push(now())
press('axis',other);out.push(now())
console.log(JSON.stringify([first,...out]))''')
        first, turned, back, across, kept, plain = got
        other = 1 - first
        at = [1000, 2000, 500]
        unit = lambda i, w: [float(j == i) for j in range(3)] + [float(w)]
        for plane, expected in ((turned, unit(other, at[other])), (back, unit(first, at[first])), (across, unit(2, 500)), (kept, turned), (plain, unit(other, 0))):
            for a, b in zip(plane, expected):
                self.assertAlmostEqual(a, b, places=6)


if __name__ == '__main__':
    unittest.main()
