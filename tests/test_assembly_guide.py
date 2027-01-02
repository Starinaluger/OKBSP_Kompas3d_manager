"""Offline assembly instructions. No CAD, network or user settings."""
import base64
import gzip
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import threading
import unittest
from unittest.mock import Mock, patch


class AssemblyGuide(unittest.TestCase):
    def setUp(self):
        def require(ok, message):
            if not ok:
                raise ValueError(message)
        root = Path(__file__).resolve().parents[1] / 'src'
        self.g = dict(threading=threading, Path=Path, require=require, assets=root,
                      base64=base64, json=json, native=Mock())
        exec((root/'py/19-solid.py').read_text('utf-8-sig'), self.g)
        groups = [[3,[1]],[3,[2]]]
        raw = lambda n: base64.b64encode(bytes(n)).decode('ascii')
        self.view = dict(cacheInfo=dict(saved=3), groups=groups, faces=[[0,3,3],[0,3,3]],
                         pos=raw(36), nor=raw(18), order=raw(12), internal='do-not-publish')
        self.g['solid200'] = Mock(return_value=self.view)
        self.steps = [dict(name='Основание', parts=[[0,[0,0,0]]]),
                      dict(name='Операция', tool='Кисть', supply='Клей', parts=[],
                           note='</script><script>oops()</script>'),
                      dict(name='Крышка', parts=[[1,[0,0,5000]]])]
        self.params = dict(steps=self.steps, name='Пример', pose=[1,0,0,0,1,0,0,0,1],
                           groups=groups, saved=3, file='private-path', uid='x', project='test')
        self.make = lambda: self.g['assembly_page2'](self.view,self.params)

    @unittest.skipUnless(shutil.which('node'), 'нет node')
    def test_copies_and_camera_scope(self):
        ui=self.g['assets']/'ui/js'
        steps=(ui/'99-solid-steps200.js').read_text('utf8')
        wheel=(ui/'99-guide-pins2.js').read_text('utf8')
        code=steps[steps.index('function guideTrack2'):steps.index('function solidSteps200(')]
        code+=wheel[wheel.index('function guideBearings2'):wheel.index('function guideWheel2')]
        subprocess.run(['node'],input=(code+'''
const assert=require('assert'),t={id:20,parts:[3,4]}
const halves=guideCopies2(t,'clamp',true)
assert.deepStrictEqual(halves.map(x=>[x.id,x.copy,x.parts]),[[20,1,[3]],[20,2,[4]]])
assert.strictEqual(halves[1].copyKey,'clamp')
assert.notStrictEqual(halves[0].copyKey,halves[1].copyKey)
assert.deepStrictEqual(guideCopies2(t,'clamp',false),[t])
const screws=guideCopies2({id:18,parts:[12,13,14,15,16,17]},'screw',true)
const book={screw:{tool:'TX 8',camera:{eye:[0,0,1]},pins:[{group:17}],route:[[2,3,4]]}}
guideSplitPrefs2(book,'screw',screws)
assert.deepStrictEqual(screws.map(t=>t.parts),[[12],[13],[14],[15],[16],[17]])
const first=book[screws[0].copyKey]
assert.deepStrictEqual(first,{tool:'TX 8',camera:{eye:[0,0,1]}})
first.camera.eye[0]=1;first.tool='TX 9'
guideSplitPrefs2(book,'screw',screws)
assert.strictEqual(book[screws[0].copyKey].tool,'TX 9')
assert.strictEqual(book.screw.camera.eye[0],0)
const base={id:18,parts:[12,13,14,15]},op={op:'test',parts:[]}
const [A,B,C,D]=guideCopies2(base,'x',true)
const one=guideRegroup2([A,op,B,C,D],base,'x',new Set([A,C]),false)
assert.deepStrictEqual(one.next.map(x=>x.parts),[[12,14],[],[13],[15]])
const two=guideRegroup2(one.next,base,'x',new Set([B,D]),false)
assert.deepStrictEqual(two.next.map(x=>x.parts),[[12,14],[],[13,15]])
const again=guideCopies2(base,'x',true,two.batches)
assert.deepStrictEqual(again.map(x=>x.copyKey),two.next.filter(x=>!x.op).map(x=>x.copyKey))
const separate=guideRegroup2(again,base,'x',new Set([again[0]]),true)
assert.deepStrictEqual(separate.next.map(x=>x.parts),[[12],[14],[13,15]])
const full=guideRegroup2(again,base,'x',new Set(again),false)
assert.deepStrictEqual(full.next,[base]);assert.strictEqual(full.split,false)
assert.deepStrictEqual(guideCopies2(base,'x',true,[[1,2],[2,3],[4,5]]).flatMap(t=>t.parts),base.parts)
const frames=[{},{camera:'first'},{},{tail:'all'},{camera:'own'},{}]
assert.deepStrictEqual(guideTrack2(frames,f=>f,'base'),['base','first','first','all','own','all'])
const sliced={axis:1,offset:37,flip:false,steps:3,targets:[{group:0,uid:'a'}]}
const row=[{},{cut:sliced},{op:'manual'},{},{}]
const at=()=>guideCuts2(row,f=>f).map(x=>x?.cut.axis??null)
assert.deepStrictEqual(at(),[null,1,1,1,null])
row[3].cut={axis:2}
assert.deepStrictEqual(at(),[null,1,1,2,null])
assert.strictEqual(guideCuts2(row,f=>f)[2].max,2)
row[3].cut=null
sliced.steps=1
assert.deepStrictEqual(at(),[null,1,null,null,null])
row.reverse();sliced.steps=9
assert.deepStrictEqual(at(),[null,null,null,1,1])
const bearings=guideBearings2()
assert.strictEqual(new Set(bearings.map(x=>x[1].join())).size,10)
for(const [,r] of bearings){
 const a=r.slice(0,3),b=r.slice(3,6),c=r.slice(6)
 const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0)
 for(const v of [a,b,c])assert(Math.abs(dot(v,v)-1)<1e-9)
 assert(Math.abs(dot(a,b))<1e-9)
 for(let j=0;j<3;j++)assert(Math.abs(c[j]-a[(j+1)%3]*b[(j+2)%3]+a[(j+2)%3]*b[(j+1)%3])<1e-9)
}
''').encode('utf8'),check=True)

    @unittest.skipUnless(shutil.which('node'), 'нет node')
    def test_pan_wheel_and_zoom_at_pointer(self):
        page=self.make().decode()
        code=page[page.index('function guideWheelFactor2'):page.index('function panZoom(')]
        subprocess.run(['node'],input=(code+'''
const assert=require('assert'),eye=[0,0,0],r={width:800,height:600,left:0,top:50}
const identity=[1,0,0,0,1,0,0,0,1],p={clientX:500,clientY:300}
assert(guideWheelFactor2(-120,0)<1.07)
assert(guideWheelFactor2(-1,0)>1&&guideWheelFactor2(-1,0)<1.001)
assert.strictEqual(guideWheelFactor2(0,0),1)
const z=guidePan2(identity,eye,1,r,p,p,2)
assert.deepStrictEqual(z,{zoom:2,pivot:[5000,2500,0]})
const back=guidePan2(identity,z.pivot,2,r,p,p,.5)
assert.deepStrictEqual(back.pivot,eye)
const q={clientX:600,clientY:320}
assert.deepStrictEqual(guidePan2(identity,eye,1,r,p,q,1).pivot,[-10000,2000,0])
assert.deepStrictEqual(guidePan2([1,0,0,0,0,-1,0,1,0],eye,1,r,p,q,1).pivot,[-10000,0,2000])
''').encode('utf8'),check=True)

    def test_route_seconds_and_limits(self):
        step=self.steps[2]
        step.update(route=[[100,50,0],[0,50,0]],seconds=4.5)
        data=json.loads(self.make().decode().split('id="data">')[1].split('</script>')[0])
        self.assertEqual(data['steps'][2]['route'],step['route'])
        self.assertEqual(data['steps'][2]['seconds'],4.5)
        for bad in ([],[[None,0,0]],[[150001,0,0]],[[0,0,0]]*25):
            step['route']=bad
            with self.assertRaises(ValueError):self.make()
        step.pop('route')
        for sec in (0,61,True,float('nan')):
            step['seconds']=sec
            with self.assertRaises(ValueError):self.make()

    @unittest.skipUnless(shutil.which('node'), 'нет node')
    def test_route_arc_length(self):
        code=(self.g['assets']/'ui/js/99-guide-pins2.js').read_text('utf-8-sig')
        subprocess.run(['node'],input=(code+"""
const assert=require('assert'),route=[[30,10,0],[30,10,0],[0,10,0]]
assert.deepStrictEqual(guideRoute2(route,1),route[0])
assert.deepStrictEqual(guideRoute2(route,.5),[10,10,0])
assert.deepStrictEqual(guideRoute2(route,.25),route[2])
assert.deepStrictEqual(guideRoute2(route,0),[0,0,0])
""").encode(),check=True)

    def test_qr_on_rotated_copy_only(self):
        try:import fitz
        except ImportError:self.skipTest('нет PyMuPDF')
        with tempfile.TemporaryDirectory() as folder,patch.dict('sys.modules',{'webview':Mock()}):
            src=Path(folder)/'sheet.pdf'
            out=Path(folder)/'copy.pdf'
            with fitz.open() as pdf:
                pdf.new_page(width=250,height=400).set_rotation(90)
                pdf.new_page()
                pdf.save(str(src))
            orig=src.read_bytes()
            run=self.g['guide_qr2']
            self.g['native'].create_file_dialog.side_effect=[[str(src)],str(src),str(out)]
            chosen=run(dict(action='open'))
            pix=fitz.Pixmap(fitz.csRGB,fitz.IRect(0,0,10,10),False)
            pix.clear_with(60)
            p=dict(action='save',token=chosen['token'],x=.2,y=.4,size=25.4,
                   image=base64.b64encode(pix.tobytes('png')).decode())
            with self.assertRaises(ValueError):run(dict(p,x=.99))
            with self.assertRaises(ValueError):run(p)
            run(p)
            self.assertEqual(src.read_bytes(),orig)
            with fitz.open(str(out)) as pdf:
                self.assertEqual(len(pdf),2)
                page=pdf[0]
                box=fitz.Rect(page.get_image_info()[0]['bbox'])*page.rotation_matrix
                self.assertEqual(tuple(round(x) for x in box),(80,100,152,172))
                self.assertFalse(pdf[1].get_images())
            src.write_bytes(orig+b' ')
            with self.assertRaises(ValueError):run(p)

    def test_only_display_data_and_reviewed_steps(self):
        html = self.make().decode()
        for secret in ('private-path','do-not-publish','<script>oops'):
            self.assertNotIn(secret, html)
        data = json.loads(html.split('id="data">')[1].split('</script>')[0])
        self.assertEqual(data['counts'],[3,3])
        self.assertEqual(gzip.decompress(base64.b64decode(data['mesh'])),bytes(66))
        self.assertEqual(data['steps'][1]['note'],self.steps[1]['note'])
        self.assertEqual(data['steps'][1]['supply'],'Клей')
        self.assertEqual(data['steps'][2]['parts'],self.steps[2]['parts'])

    def test_surface_callout_on_previous_part(self):
        pin=dict(group=0,at=[-11.2,0,510],pose=self.params['pose'],sign='glueLoop',
                 text='Обезжирить </script>',uid='private-id')
        self.steps[1]['pins']=[pin]
        html=self.make().decode()
        self.assertIn('function guidePins2(',html)
        self.assertNotIn('private-id',html)
        self.assertNotIn('Обезжирить </script>',html)
        data=json.loads(html.split('id="data">')[1].split('</script>')[0])
        self.assertEqual(data['steps'][1]['pins'],[{k:v for k,v in pin.items() if k!='uid'}])
        self.assertEqual(data['steps'][2]['pins'],[])
        pin['sign']='unexpected'
        with self.assertRaises(ValueError):self.make()

    @unittest.skipUnless(shutil.which('node'), 'нет node')
    def test_camera_path_half_turn_and_shortest_arc(self):
        code=(self.g['assets']/'ui/js/99-guide-pins2.js').read_text('utf-8-sig')
        self.assertIn(code,self.make().decode())
        subprocess.run(['node'],input=(code+"""
const assert=require('assert')
const view=(deg,zoom=1,x=0)=>{
 const a=Math.PI*deg/180,c=Math.cos(a),s=Math.sin(a)
 return {pose:[c,s,0,-s,c,0,0,0,1],pivot:[x,0,0],zoom}
}
const close=(a,b)=>assert(Math.abs(a-b)<1e-7)
const from=view(0),to=view(180,4,100),path=guideCameraPath2(from,to)
assert.deepStrictEqual(path(0),from)
assert.deepStrictEqual(path(1),to)
const half=path(.5)
close(half.pose[0],0);close(half.pose[1],1)
close(half.zoom,2);close(half.pivot[0],50)
close(guideCameraPath2(view(170),view(-170))(.5).pose[0],-1)
for(const target of [from,to,view(-175),{...to,pose:[1,0,0,0,-1,0,0,0,-1]},
                                  {...to,pose:[-1,0,0,0,1,0,0,0,-1]}]){
 const travel=guideCameraPath2(from,target)
 for(const f of [0,.1,.5,.9,.99999]){
  const m=travel(f).pose
  for(const j of [0,3,6])close(Math.hypot(...m.slice(j,j+3)),1)
  if(f>.99)m.forEach((x,i)=>close(x,target.pose[i]))
 }
}
""").encode('utf8'),check=True)

    @unittest.skipUnless(shutil.which('node'), 'нет node')
    def test_editor_matches_offline_camera_and_cancels_outdated_frames(self):
        js=self.g['assets']/'ui/js'
        shared=(js/'99-guide-pins2.js').read_text('utf-8-sig')
        editor=(js/'05-class-view.js').read_text('utf-8-sig')
        move=editor[editor.index(' function flyStep('):editor.index(' function fly(to)')]
        subprocess.run(['node'],input=(shared+move+"""
const assert=require('assert')
const pending=[], requestAnimationFrame=fn=>pending.push(fn), later=()=>{}
let now=0,flight=0,stepTurn=null
const performance={now:()=>now}
const tick=ms=>{now+=ms;pending.splice(0).forEach(fn=>fn(now))}
const start={pose:[1,0,0,0,1,0,0,0,1],eye:[.25,-.12,.8]}
const end={pose:[0,-1,0,1,0,0,0,0,1],eye:[-.1,.2,.05]}
let {pose,eye}=start
const path=guideCameraPath2(guideFrame2(start),guideFrame2(end))
flyStep(end)
for(let i=1;i<4;i++){
 tick(guideMoveMs2/4)
 const target=path(i/4)
 assert.deepStrictEqual(pose,target.pose)
 for(let j=0;j<2;j++){
  const screen=target.pivot.reduce((s,v,k)=>s+v*pose[j+3*k],0)/30000
  assert(Math.abs(eye[j]-screen)<1e-9)
 }
 assert(Math.abs(eye[2]*target.zoom-1)<1e-9)
}
tick(guideMoveMs2/4)
assert.deepStrictEqual({pose,eye},end)
flyStep(start);tick(100);flyStep(end);tick(guideMoveMs2)
assert.deepStrictEqual({pose,eye},end)
flyStep(start);tick(120)
const manuallyStopped={pose,eye}
flight++;tick(guideMoveMs2)
assert.deepStrictEqual({pose,eye},manuallyStopped)
assert.strictEqual(pending.length,0)
""").encode('utf8'),check=True)

    @unittest.skipUnless(shutil.which('node'), 'нет node')
    def test_transition_survives_slow_first_frame_and_respects_speed(self):
        page=self.make().decode()
        tick=page[page.index('function tick(t){'):page.index("$('#prev').onclick")]
        subprocess.run(['node'],input=(tick+"""
const assert=require('assert'), guideMoveMs2=720, playing=false, current=0
const steps=[{parts:[]}],motion={value:'1'},render=()=>{},redraw=()=>{}
let pose,zoom,pivot,elapsed,lastFrame,flight
function begin(mode){
 motion.value=mode;lastFrame=null;elapsed=0
 flight=t=>({zoom:t})
 tick(3000)
}
begin('1');assert.strictEqual(zoom,0)
tick(6000);assert(zoom>0 && zoom<.2)
for(let i=1;i<=7;i++)tick(6000+90*i)
assert.strictEqual(zoom,1);assert.strictEqual(flight,null)
begin('2')
for(let i=1;i<=8;i++)tick(3000+90*i)
assert.strictEqual(zoom,.5)
begin('0');assert.strictEqual(zoom,1);assert.strictEqual(flight,null)
""").encode('utf8'),check=True)

    @unittest.skipUnless(shutil.which('node'), 'нет node')
    def test_step_navigation_keeps_open_list(self):
        page=self.make().decode()
        go=page[page.index('function go(i,run='):page.index("guideDrag2($('#pins')")]
        subprocess.run(['node'],input=(go+"""
const assert=require('assert'),aside={dataset:{mode:'list'}},through={},labels=[]
const followBox={checked:true}, $=s=>s==='aside'?aside:s==='#follow'?followBox:{replaceChildren(){}}, panelMode=m=>aside.dataset.mode=m
const steps=[0,1,2].map(()=>({parts:[1],pins:[]})), noop=()=>{}
const auto=noop,render=noop,restoreSection=noop,redraw=noop
let current=0,pose,zoom,pivot,ready=true,flight,focusPin,start,lastFrame,elapsed,shown
const buttons=steps.map((s,i)=>({
 setAttribute(k,v){this.active=v},
 scrollIntoView(opts){assert.strictEqual(opts.block,'nearest');shown=i}
}))
for(const args of [[1],[2,true],[2,false,true],[0]]){
 go(...args)
 assert.strictEqual(aside.dataset.mode,'list')
 assert.strictEqual(shown,args[0])
 assert.strictEqual(buttons.findIndex(b=>b.active),args[0])
}
panelMode('step');go(1);assert.strictEqual(aside.dataset.mode,'step')
zoom=2;steps[1].camera={eye:[0,0,1]};steps[2].camera={eye:[0,0,1]}
go(2);assert.strictEqual(zoom,2)
followBox.checked=false;go(0);assert.strictEqual(zoom,2)
""").encode('utf8'),check=True)

    def test_step_views_are_independent_of_pins_and_order(self):
        self.steps[0]['camera']=dict(pose=self.params['pose'],eye=[0,0,1.35])
        self.steps[1]['camera']=dict(pose=[0,-1,0,1,0,0,0,0,1],eye=[.25,-.1,.04],private='do-not-publish')
        self.steps[1]['pins']=[dict(group=0,at=[1,2,3],text='Клей',pose=self.params['pose'])]
        for order in [(0,1,2),(0,2,1)]:
            self.params['steps']=[self.steps[i] for i in order]
            html=self.make().decode()
            steps=json.loads(html.split('id="data">')[1].split('</script>')[0])['steps']
            self.assertNotIn('do-not-publish',html)
            self.assertEqual(steps[0]['camera'],self.steps[0]['camera'])
            self.assertNotIn('camera',steps[order.index(2)])
            op=steps[order.index(1)]
            self.assertEqual(op['camera']['eye'],[.25,-.1,.04])
            self.assertEqual(op['camera']['pose'],self.steps[1]['camera']['pose'])
            self.assertEqual(op['pins'][0]['pose'],self.params['pose'])

    def test_step_view_rejects_bad_zoom_and_non_rotations(self):
        for camera in [dict(pose=self.params['pose'],eye=[0,0,z]) for z in (0,-1,True,float('inf'))]+[
                dict(pose=[1,0,0,0,1,0,0,0,-1],eye=[0,0,1]),
                dict(pose=[1,0,0,1,0,0,0,0,1],eye=[0,0,1]),
                dict(pose=[1,0,0],eye=[0,0,1])]:
            self.steps[1]['camera']=camera
            with self.subTest(camera=camera), self.assertRaises(ValueError):
                self.make()

    def test_export_label_and_color(self):
        pin=dict(group=0,at=[0,1,2],pose=self.params['pose'],text='Клей',label=[.21,.87],color='#e12d3b')
        self.steps[1]['pins']=[pin]
        doc=json.loads(self.make().decode().split('id="data">')[1].split('</script>')[0])
        self.assertEqual(doc['steps'][1]['pins'],[pin])
        for change in [dict(label=[-1,0]),dict(label=[.5,2]),dict(label=[True,.3]),
                       dict(label=[1]),dict(color='red;'),dict(color=None),dict(color='#00112233')]:
            self.steps[1]['pins']=[dict(pin,**change)]
            with self.assertRaises(ValueError): self.make()

    def test_section_and_face_between_parts(self):
        cut=dict(axis=2,offset=3,flip=True)
        pin=dict(group=0,face=0,at=[1,2,4],text='Клей',pose=self.params['pose'])
        self.steps[1].update(cut=cut,pins=[pin])
        self.steps[2]['pins']=[dict(pin,group=1,face=1)]
        steps=json.loads(self.make().decode().split('id="data">')[1].split('</script>')[0])['steps']
        self.assertEqual(steps[1]['cut'],cut)
        self.assertNotIn('cut',steps[2])
        self.assertEqual([s['pins'][0]['start'] for s in steps[1:]],[0,3])
        self.assertEqual(steps[1]['pins'][0]['count'],3)
        self.assertEqual(steps[1]['parts'],[])

    def test_whole_section_with_one_exempt_occurrence(self):
        cut=dict(axis=2,offset=3,flip=False,omit=[1])
        pin=dict(group=1,face=1,at=[1,2,4],text='Винт',pose=self.params['pose'])
        self.steps[2].update(cut=cut,pins=[pin])
        steps=json.loads(self.make().decode().split('id="data">')[1].split('</script>')[0])['steps']
        self.assertEqual(steps[2]['cut'],cut)
        for bad in [dict(omit=[0]),dict(omit=[3]),dict(omit=[1,1]),dict(omit=[1],groups=[0])]:
            self.steps[2]['cut']=dict(cut,**bad)
            with self.subTest(bad=bad),self.assertRaises(ValueError):self.make()

    def test_section_only_cuts_chosen_instances(self):
        cut=dict(axis=2,offset=3,flip=False,groups=[0])
        pin=dict(group=1,face=1,at=[1,2,4],text='Винт',pose=self.params['pose'])
        self.steps[2].update(cut=cut,pins=[pin])
        steps=json.loads(self.make().decode().split('id="data">')[1].split('</script>')[0])['steps']
        self.assertEqual(steps[2]['cut'],cut)
        for groups in ([],[1],[0,0],[True],[-1],[2],None):
            cut['groups']=groups
            with self.subTest(groups=groups),self.assertRaises(ValueError):self.make()
        del self.steps[2]['cut']
        self.steps[1]['cut']=dict(cut,groups=[1])
        with self.assertRaises(ValueError): self.make()

    def test_reject_wrong_owner_invalid_plane_or_clipped_pin(self):
        pin=dict(group=0,face=0,at=[1,2,4],text='Клей',pose=self.params['pose'])
        for face in (-1,1,2,False):
            self.steps[1]['pins']=[dict(pin,face=face)]
            with self.assertRaises(ValueError): self.make()
        self.steps[1]['pins']=[pin]
        for axis,offset,flip in [(2,3,False),(3,1,True),(0,30001,False),(0,0,1)]:
            self.steps[1]['cut']=dict(axis=axis,offset=offset,flip=flip)
            with self.assertRaises(ValueError): self.make()

    def test_cannot_point_to_future_part_or_invalid_coordinates(self):
        for change in [dict(group=1),dict(group=-1),dict(at=[1,2]),dict(at=[0,float('nan'),1]),dict(text=' ')]:
            pin=dict(group=0,at=[1,2,3],text='Клей',pose=self.params['pose'])
            pin.update(change)
            self.steps[1]['pins']=[pin]
            with self.subTest(change=change),self.assertRaises(ValueError):
                self.make()

    def test_stale_and_incomplete_cache_block_export(self):
        for change in [dict(cacheInfo=dict(stale=True)),dict(missing=1),dict(cacheInfo=dict(saved=7)),
                       dict(groups=[[3,[5]]]),dict(wait=True,groups=None)]:
            with self.subTest(change=change),patch.dict(self.view,change),self.assertRaises(ValueError):
                self.make()

    def test_omitted_or_repeated_parts_block_export(self):
        for parts in [[],[[0,[1,2,3]]],[[1,[1,None,3]]],[[2,[0,0,0]]]]:
            self.steps[2]['parts']=parts
            with self.assertRaises(ValueError):
                self.make()

    def test_save_or_cancel_uses_cache_only(self):
        self.g['re']=__import__('re')
        with tempfile.TemporaryDirectory() as folder, patch.dict('sys.modules',{'webview':Mock()}):
            path=Path(folder)/'Test'
            pick=self.g['native'].create_file_dialog
            pick.return_value=None
            self.assertEqual(self.g['assembly_guide2'](self.params),dict(cancel=True))
            self.g['solid200'].assert_not_called()
            pick.return_value=[str(path)]
            got=self.g['assembly_guide2'](self.params)
            self.g['solid200'].assert_called_once_with(dict(project='test',uid='x',file='private-path'))
            self.assertEqual(Path(got['file']),path.with_suffix('.html'))
            self.assertEqual(Path(got['file']).read_bytes(),self.make())
            with self.assertRaises(ValueError):
                self.g['assembly_guide2'](self.params)
