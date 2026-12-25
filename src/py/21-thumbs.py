


from concurrent.futures import ThreadPoolExecutor
from collections import OrderedDict
thumb_pool=ThreadPoolExecutor(max_workers=2,thread_name_prefix='preview')
thumb_cache=OrderedDict()
# «Просмотр во время записи». The pictures have a thread of their own (28-run.py), КОМПАС may be writing at that moment.
# While a request works, the models, drawings and images are not opened: a file held open would break its saving.
# A PDF is read at one go and never held, see read_shared200.
import threading
filesTurn200=threading.Condition();filesHold200=threading.Event();filesOpen200=[0];LATER200=object()
def hold_files200(on):
    with filesTurn200:
        if not on:return filesHold200.clear()
        filesHold200.set()
        filesTurn200.wait_for(lambda:not filesOpen200[0],10)
def own_file200(make):
    def work():
        with filesTurn200:
            if filesHold200.is_set():return LATER200
            filesOpen200[0]+=1
        try:return make()
        finally:
            with filesTurn200:filesOpen200[0]-=1;filesTurn200.notify_all()
    work.waits200=True
    return work
def read_shared200(path):
    """All the bytes of a file. Others may rename, replace or delete it meanwhile: Python's own open() forbids that in Windows."""
    import msvcrt
    create=ctypes.windll.kernel32.CreateFileW;create.restype=ctypes.c_void_p
    create.argtypes=[ctypes.c_wchar_p,ctypes.c_uint32,ctypes.c_uint32,ctypes.c_void_p,ctypes.c_uint32,ctypes.c_uint32,ctypes.c_void_p]
    handle=create(str(path),0x80000000,7,None,3,0x80,None)
    if handle in (None,ctypes.c_void_p(-1).value):raise OSError('Файл не открылся · '+Path(path).name)
    with os.fdopen(msvcrt.open_osfhandle(handle,os.O_RDONLY|os.O_BINARY),'rb') as f:return f.read()
def model_thumb(path):
    try:
        from PIL import Image
        from io import BytesIO
        with ZipFile(path) as archive:
            part=archive.getinfo('Preview')
            if part.file_size>4000000 or part.compress_size>4000000:return None
            raw=archive.read(part)
        if raw.startswith(b'KF'):raw=raw[18:]
        with Image.open(BytesIO(raw),formats=('TIFF','JPEG','PNG','BMP')) as im:
            if im.width*im.height>4000000:return None
            limit=740 if path.suffix.lower()=='.spw' else 330
            im.thumbnail((limit,limit))
            dest=BytesIO()
            im.convert('RGB').save(dest,'JPEG',quality=87)
            return dest.getvalue()
    except Exception:return None
pdfLock=threading.Lock()
def pdf_thumb(path,large=False,index=0,wide=False,big=False):
    try:
        content=read_shared200(path)
        with pdfLock:
            import fitz
            with fitz.open(stream=content,filetype='pdf') as doc:
                page=doc[index]
                if wide:
                    w,h=page.rect.width,page.rect.height;box=fitz.Rect(0,0,w,h);far=OFF_FAR200
                    for _,r in off_page200(page):box=fitz.Rect(min(box.x0,r.x0),min(box.y0,r.y0),max(box.x1,r.x1),max(box.y1,r.y1))
                    # Something lost very far away must not turn the sheet into a dot.
                    box=(box+(-15,-15,15,15))&fitz.Rect(-1.5*w,-1.5*h,2.5*w,2.5*h)
                    page.draw_rect(fitz.Rect(far,far,far+w,far+h),color=(.2,.45,.8),width=1.2)
                    page.set_mediabox(fitz.Rect(box.x0,h-box.y1,box.x1,h-box.y0))
                z=((5600 if big else 2400) if large else 740)/max(page.rect.width,page.rect.height)
                pic=page.get_pixmap(matrix=fitz.Matrix(z,z),alpha=False)
                if large:return pic.tobytes('png')
                from PIL import Image
                from io import BytesIO
                buf=BytesIO()
                Image.frombytes('RGB',(pic.width,pic.height),pic.samples).save(buf,'JPEG',quality=90)
                return buf.getvalue()
    except Exception:return None
def preview_request(handler):
    sid,_,key=handler.path.split('?',1)[0][len('/preview/'):].partition('/')
    state=projects.get(sid,{})
    if state and key.startswith('spdoc-'):
        path=spec_doc_keys200.get((sid,key[6:]))
        if not path or not path.is_file():return handler.reply(404,'')
        args=handler.path.partition('?')[2].split('&')
        page=next((int(v[5:]) for v in args if v.startswith('page=') and v[5:].isdigit() and len(v)<12),0)
        if 'thumb=1' in args and path.suffix.lower()!='.pdf':
            return send_thumb(handler,(path,pathstat(path),False),own_file200(lambda:model_thumb(path)))
        pdf=(path if path.suffix.lower()=='.pdf' else
            drawing_sheet132(path) if path.suffix.lower()=='.cdw' else spec_sheet(path))
        if not pdf.is_file():return handler.reply(404,'')
        return send_thumb(handler,(pdf,pathstat(pdf),True,page,False,False),lambda:pdf_thumb(pdf,True,page),True)
    row=next((x for x in state.get('rows',()) if key and x.get('file')==key),None)
    p=Path(state.get('files',{}).get(key,''))
    if key in state.get('outside42',{}):
        p=Path(state['outside42'][key])
        if not p.resolve().is_relative_to(Path(state['rows'][0]['filename']).parent):return handler.reply(404,'')
        row={'version':pathstat(p)}
    pdf=p.suffix.lower()=='.pdf'
    spec=p.suffix.lower()=='.spw' and any(key in r.get('spw',[]) for r in state.get('rows',()))
    drawing=p.suffix.lower()=='.cdw' and any(key in r.get('docs',[]) for r in state.get('rows',()))
    hq='hq=1' in handler.path.partition('?')[2].split('&')
    if not p.is_file() or not (pdf or spec or drawing and hq or row and p.suffix.lower() in ('.a3d','.m3d')):return handler.reply(404,'')
    if (spec or drawing) and hq:
        p=drawing_sheet132(p,state) if drawing else spec_sheet(p);pdf=True
        if not p.is_file():return handler.reply(404,'')
    large=pdf and hq
    index=next((int(v[5:]) for v in handler.path.partition('?')[2].split('&') if v.startswith('page=') and v[5:].isdigit() and len(v)<12),0) if pdf else 0
    asked=handler.path.partition('?')[2].split('&');wide,big=large and 'wide=1' in asked,large and 'big=1' in asked
    token=(p,pathstat(p) if pdf or spec else row.get('version'),large,index,wide,big)
    send_thumb(handler,token,(lambda:pdf_thumb(p,large,index,wide,big)) if pdf else own_file200(lambda:model_thumb(p)),large)
def later200(handler):
    # X-Wait: the file is busy, ask again without counting the tries (loadThumb).
    handler.send_response(202)
    handler.send_header('X-Wait','1');handler.send_header('Cache-Control','no-store');handler.send_header('Content-Length','0')
    handler.end_headers()
def send_thumb(handler,token,make,large=False):
    if token not in thumb_cache:
        if getattr(make,'waits200',False) and filesHold200.is_set():return later200(handler)
        if sum(not f.done() for f in thumb_cache.values())>=6:return handler.reply(202,'')
        thumb_cache[token]=thumb_pool.submit(make)
        while len(thumb_cache)>256:thumb_cache.popitem(last=False)
    thumb_cache.move_to_end(token)
    job=thumb_cache[token]
    if not job.done():return handler.reply(202,'')
    content=job.result()
    if content is LATER200:
        thumb_cache.pop(token,None)
        return later200(handler)
    if not content:return handler.reply(204,'')
    handler.send_response(200)
    handler.send_header('Content-Type','image/png' if large else 'image/jpeg')
    handler.send_header('Content-Length',str(len(content)))
    handler.send_header('Cache-Control','private, max-age=3600')
    handler.end_headers()
    handler.wfile.write(content)
