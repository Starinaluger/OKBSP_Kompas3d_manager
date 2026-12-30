"""«Измерить» of «Объём»: the radius of a fillet, a cone, a ball; the ways of the parts in the exploded view."""
import json
import shutil
import subprocess
import unittest
from pathlib import Path

JS = Path(__file__).resolve().parents[1] / 'src/ui/js'

# A profile [r, z, slope of the normal] turned about a slanted axis, rounded as the mesh is.
TURNED = r'''
const A=[2/3,1/3,2/3],E=[1/Math.sqrt(5),-2/Math.sqrt(5),0],F=[A[1]*E[2]-A[2]*E[1],A[2]*E[0]-A[0]*E[2],A[0]*E[1]-A[1]*E[0]],C=[1200,-800,300]
function turned(profile,sweep=360,steps=32){
 const P=[],N=[],I=[],n=profile.length
 for(let i=0;i<=steps;i++)for(const [r,z,tilt] of profile){
  const a=sweep*i/steps*Math.PI/180,out=E.map((v,j)=>v*Math.cos(a)+F[j]*Math.sin(a))
  P.push(...C.map((v,j)=>Math.round(v+r*out[j]+z*A[j])));N.push(...out.map((v,j)=>Math.round(127*(v*Math.cos(tilt)+A[j]*Math.sin(tilt)))))
 }
 for(let i=0;i<steps;i++)for(let k=0;k+1<n;k++){const a=i*n+k;I.push(a,a+1,a+n,a+1,a+n+1,a+n)}
 const ring=k=>solidRound200(Array.from({length:steps+1},(_,i)=>P.slice((i*n+k)*3,(i*n+k)*3+3)).flat())
 return solidLathe200(Int16Array.from(P),Int8Array.from(N),Uint16Array.from(I),0,I.length,[ring(0),ring(n-1)].filter(Boolean))
}
const arc=(a,b,r,from,to,n)=>Array.from({length:n+1},(_,i)=>{const t=(from+(to-from)*i/n)*Math.PI/180;return [a+r*Math.cos(t),b+r*Math.sin(t),t]})
'''


@unittest.skipUnless(shutil.which('node'), 'нет node')
class Sizes(unittest.TestCase):
    def node(self, code):
        run = subprocess.run(['node', '-'], input=code, capture_output=True, encoding='utf8')
        self.assertEqual(run.returncode, 0, run.stderr)
        return json.loads(run.stdout)

    def lathe(self, *calls):
        ruler = (JS / '99-solid-ruler200.js').read_text('utf8')
        part = ruler[ruler.index('function solidRound200'):ruler.index('// Orthographic projection shared')]
        return self.node(part + TURNED + 'console.log(JSON.stringify([' + ','.join(calls) + ']))')

    def test_fillet_on_a_round_edge(self):
        for got in self.lathe('turned(arc(5000,0,700,0,90,6))', 'turned(arc(5000,0,700,0,90,6),90,12)', 'turned(arc(5000,0,700,180,270,6))'):
            self.assertEqual(got['kind'], 'torus')
            self.assertAlmostEqual(got['r'], 700, delta=5)

    def test_one_strip_is_not_a_cone(self):
        got, = self.lathe('turned(arc(5000,0,700,0,90,1))')
        self.assertEqual(got['kind'], 'torus')
        self.assertAlmostEqual(got['r'], 700, delta=12)

    def test_ball(self):
        got, = self.lathe('turned(arc(0,0,3000,10,80,8))')
        self.assertEqual(got['kind'], 'ball')
        self.assertAlmostEqual(got['r'], 3000, delta=6)
        for a, b in zip(got['at'], (1200, -800, 300)):
            self.assertAlmostEqual(a, b, delta=6)

    def test_cone(self):
        got, = self.lathe('turned([[2000,0,-Math.PI/4],[2500,500,-Math.PI/4]])')
        self.assertEqual((got['kind'], got['half']), ('cone', 45))
        for key, value in (('low', 2000), ('high', 2500), ('height', 500)):
            self.assertAlmostEqual(got[key], value, delta=3)

    def test_another_surface_says_nothing(self):
        self.assertEqual(self.lathe('turned([[3000,0,0],[3400,900,.5],[3100,2000,-.6],[3900,2600,.2]])'), [None])

    def test_way_of_a_part(self):
        view = (JS / '05-class-view.js').read_text('utf8')
        path = view[view.index('function solidHosts200'):view.index('const stages200=new Map()')]
        way, still = self.node(path + """const p={center:[100,0,0],half:[50,20,500],delta:[4000,0,0]}
console.log(JSON.stringify([solidPath200(p,.5),solidPath200({...p,delta:[0,0,0]},1)]))""")
        self.assertEqual(way[0], [[100, 0, 0], [500, 0, 0]])
        # It ends where the box of the moved part begins.
        self.assertLessEqual(way[-1][1][0], 2050)
        self.assertGreater(way[-1][1][0], 1700)
        self.assertEqual(still, [])

    def test_screw_goes_to_its_threaded_hole(self):
        """The plate has a clearance hole on the same axis, the body the thread; both are moved."""
        view = (JS / '05-class-view.js').read_text('utf8')
        code = view[view.index('function solidHosts200'):view.index('const stages200=new Map()')]
        hole = lambda x, z, d, length, external=False: dict(center=[x, 0, z], axis=[0, 0, 1], d=d, length=length, external=external)
        model = dict(mmPerUnit=.01, origin=[1, 0, 0], faces=[[0, 4, 6]] * 5, groups=[[8, [1]], [4, [2]], [4, [3]], [4, [4]]], threads={'1': 'M3'},
                     holes={'0': hole(40, -5, 2.5, 10), '1': hole(10, -5, 2.5, 10), '2': hole(10, 2, 3.4, 4), '3': hole(10, -1, 2.46, 10, True), '4': hole(90, 0, 3, 5, True)})
        parts = [dict(center=[0, 0, -500], size=9000), dict(center=[0, 0, 200], size=5000), dict(center=[900, 0, 100], size=1300), dict(center=[8900, 0, 0], size=500)]
        hosts, way = self.node(code + 'const h=solidHosts200(' + json.dumps(model) + ',' + json.dumps(parts) + """)
console.log(JSON.stringify([h,solidPath200({center:[900,0,100],half:[1,1,1],delta:[0,6000,0],from:h[2].at,base:[0,0,-3000]},.5)]))""")
        self.assertIsNone(hosts[0])
        self.assertEqual(hosts[1]['host'], 0)
        self.assertEqual(hosts[2], dict(host=0, at=[900, 0, 0], pull=[0, 0, 1]))
        self.assertIsNone(hosts[3])
        # The line begins on the moved body.
        self.assertEqual(way[0][0], [900, 0, -1500])


if __name__ == '__main__':
    unittest.main()
