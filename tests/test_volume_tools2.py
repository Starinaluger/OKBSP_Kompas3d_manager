"""3D capture and dimensions. No real files or CAD application needed."""
import io
from pathlib import Path
import shutil
import subprocess
import tempfile
import threading
import unittest
from unittest.mock import Mock, patch


ROOT = Path(__file__).resolve().parents[1] / 'src'


class VolumeTools(unittest.TestCase):
    @unittest.skipUnless(shutil.which('node'), 'нет node')
    def test_dimensions_and_front(self):
        ruler = (ROOT/'ui/js/99-solid-ruler200.js').read_text('utf8')
        wheel = (ROOT/'ui/js/99-guide-pins2.js').read_text('utf8')
        script = ruler[ruler.index('function solidProjection2'):ruler.index('function solidRound200')]
        script += wheel[wheel.index('function guideBearings2'):wheel.index('function guideWheel2')]
        subprocess.run(['node', '-e', script + """
const assert=require('node:assert/strict'),a={at:[2,0,0]},b={at:[5,4,12]}
const x=solidProjection2(a,b,[-7,0,0],String)
assert.equal(x.text,'3 мм')
assert.deepEqual(x.ends,[[2,2,6],[5,2,6]])
assert.equal(solidProjection2(a,b,[3,4,0],String).text,'5 мм')
assert.equal(solidProjection2(a,b,[0,1,0],String).text,'4 мм')
const c=[0,0,2],z=[0,0,1]
assert.deepEqual(solidRim2(c,z,5,[4,3,2],[1,0,1]),[5,0,2])
assert.deepEqual(solidRim2(c,z,5,[-4,3,2],[1,0,1]),[-5,0,2])
assert.deepEqual(solidRim2(c,z,5,[4,3,2],z),[4,3,2])
const all=guideBearings2().map(x=>x[1]),eq=(p,q)=>assert(p.every((v,i)=>Math.abs(v-q[i])<1e-12))
for(const t of all){
 eq(wheelPose2(all[5],t),t)
 eq(wheelPose2(t,all[5]),t)
 eq(wheelPose2(t,null),t)
}
"""], check=True)

    def test_video_dialog(self):
        def require(ok, message):
            if not ok:
                raise ValueError(message)
        scope = dict(threading=threading, Path=Path, native=Mock(), require=require)
        exec((ROOT/'py/19-solid.py').read_text('utf-8-sig'), scope)
        save = scope['video_save2']
        dialog = scope['native'].create_file_dialog
        def send(body, extra=0):
            return save(dict(length=len(body)+extra, stream=io.BytesIO(body), name='test'))
        with tempfile.TemporaryDirectory() as d, patch.dict('sys.modules', webview=Mock()):
            for ext, magic in [('.mp4', b'1234ftyp'), ('.webm', bytes.fromhex('1a45dfa3')+b'webm')]:
                body = magic + bytes(128)
                dialog.return_value = None
                self.assertTrue(send(body)['cancel'])
                target = Path(d)/('model.m3d'+ext)
                dialog.return_value = [str(Path(d)/'model.m3d')]
                self.assertEqual(send(body)['file'], str(target))
                self.assertEqual(target.read_bytes(), body)
                with self.assertRaises(ValueError):
                    send(body)
                with self.assertRaises(ValueError):
                    send(body, 1)
            self.assertFalse((Path(d)/'model.m3d').exists())
            with self.assertRaises(ValueError):
                send(bytes(70))
            with self.assertRaises(ValueError):
                send(b'', 201*1024**2)

    def test_view_rejects_skew_reflection_and_infinity(self):
        def require(ok, message):
            if not ok:
                raise ValueError(message)
        src = (ROOT/'py/15-projections.py').read_text('utf-8-sig')
        scope = dict(require=require)
        exec(src[src.index('def view_matrix2('):], scope)
        matrix = scope['view_matrix2']
        self.assertEqual(matrix([1,0,0,0,0,-1,0,1,0]),
                         [1,0,0,0,0,0,1,0,0,-1,0,0,0,0,0,1])
        for pose in ([1,0,0,0,1,0,0,0,-1], [1,0,0,.2,1,0,0,0,1], [float('inf')]*9, [], None):
            with self.assertRaises(ValueError):
                matrix(pose)

    def test_staged_view_has_no_temporary_filename(self):
        import os, re, zipfile
        src = (ROOT/'py/15-projections.py').read_text('utf-8-sig')
        scope = dict(require=lambda ok, message: self.assertTrue(ok, message), os=os, re=re)
        exec(src[src.index('def view_matrix2('):], scope)
        with tempfile.TemporaryDirectory() as d:
            f = Path(d)/'вид.m3d'
            with zipfile.ZipFile(f,'x') as z:
                z.writestr('Contents',b'unchanged')
                z.writestr('MetaProductInfo',f'<property id="fullFileName" value="{f}" />'.encode('utf16'))
            scope['view_filename2'](f,'A&B.m3d')
            with zipfile.ZipFile(f) as z:
                self.assertEqual(z.read('Contents'),b'unchanged')
                self.assertEqual(z.read('MetaProductInfo').decode('utf16'),
                                 '<property id="fullFileName" value="A&amp;B.m3d" />')
