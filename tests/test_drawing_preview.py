import os
import runpy
import shutil
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class DrawingPreview(unittest.TestCase):
    def test_stale_export_gets_a_new_preview_without_overwriting(self):
        import fitz
        with tempfile.TemporaryDirectory() as profile:
            folder=Path(profile)
            drawing=folder/'Деталь.cdw'
            exported=folder/'Деталь.pdf'
            drawing.write_bytes(b'drawing')
            with fitz.open() as doc:
                doc.new_page(width=595,height=842)
                doc.save(str(exported))
            old_pdf=exported.read_bytes()
            stamp=drawing.stat().st_mtime_ns
            os.utime(exported,ns=(stamp,stamp+100))
            with patch.dict(os.environ,LOCALAPPDATA=profile):
                app=runpy.run_path(str(Path(__file__).resolve().parents[1]/'src'/'Менеджер проекта.pyw'))
            state=app['spec_preview'].__globals__
            state['snapshot']={'rows':[{'docs':['drawing']}],'files':{'drawing':str(drawing),'pdf':str(exported)}}
            args=dict(key='drawing',drawing=True,pdf='pdf')
            self.assertEqual(app['spec_preview'](args),{'state':'current'})
            os.utime(exported,ns=(stamp,stamp-100))
            conversions=[]
            def convert(source,target,*_):
                self.assertEqual(Path(source),drawing)
                conversions.append(target)
                shutil.copy2(exported,target)
            state['connect']=lambda:None
            state['opened']=lambda:{}
            state['app']=type('App',(),{'Converter':lambda *_:type('Converter',(),{'Convert':staticmethod(convert)})()})()
            result=app['spec_preview'](args)
            self.assertEqual(result['formats'],'А4')
            first=app['drawing_sheet132'](drawing)
            self.assertTrue(first.is_file())
            self.assertEqual(app['spec_preview'](args),result)
            self.assertEqual(len(conversions),1)
            drawing.write_bytes(b'changed drawing')
            app['spec_preview'](args)
            self.assertNotEqual(first,app['drawing_sheet132'](drawing))
            self.assertEqual(len(conversions),2)
            self.assertEqual(exported.read_bytes(),old_pdf)
            state['projects']={'project':state['snapshot']}
            send=[]
            state['send_thumb']=lambda handler,token,make,large:send.append((token,large))
            handler=type('Request',(),{'path':'/preview/project/drawing?hq=1&page=0'})()
            app['preview_request'](handler)
            self.assertEqual(send[0][0][0],app['drawing_sheet132'](drawing))
            self.assertTrue(send[0][1])
            drawing.write_bytes(b'unsaved changes in open document')
            state['opened']=lambda:{drawing:type('Open',(),{'Changed':True})()}
            self.assertEqual(app['spec_preview'](args),{'state':'dirty'})
            self.assertEqual(len(conversions),2)
