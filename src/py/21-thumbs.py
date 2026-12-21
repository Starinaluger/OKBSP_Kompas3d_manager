


from concurrent.futures import ThreadPoolExecutor
from collections import OrderedDict
thumb_pool=ThreadPoolExecutor(max_workers=2,thread_name_prefix='preview')
thumb_cache=OrderedDict()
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
import threading
pdfLock=threading.Lock()
def pdf_thumb(path,large=False,index=0):
    try:
        with pdfLock:
            import fitz
            with fitz.open(str(path)) as doc:
                page=doc[index]
                z=(2400 if large else 740)/max(page.rect.width,page.rect.height)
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
        p=drawing_sheet132(p) if drawing else spec_sheet(p);pdf=True
        if not p.is_file():return handler.reply(404,'')
    large=pdf and hq
    index=next((int(v[5:]) for v in handler.path.partition('?')[2].split('&') if v.startswith('page=') and v[5:].isdigit() and len(v)<12),0) if large else 0
    token=(p,pathstat(p) if pdf or spec else row.get('version'),large,index)
    send_thumb(handler,token,lambda:pdf_thumb(p,large,index) if pdf else model_thumb(p),large)
def send_thumb(handler,token,make,large=False):
    if token not in thumb_cache:
        if sum(not f.done() for f in thumb_cache.values())>=6:return handler.reply(202,'')
        thumb_cache[token]=thumb_pool.submit(make)
        while len(thumb_cache)>256:thumb_cache.popitem(last=False)
    thumb_cache.move_to_end(token)
    job=thumb_cache[token]
    if not job.done():return handler.reply(202,'')
    content=job.result()
    if not content:return handler.reply(204,'')
    handler.send_response(200)
    handler.send_header('Content-Type','image/png' if large else 'image/jpeg')
    handler.send_header('Content-Length',str(len(content)))
    handler.send_header('Cache-Control','private, max-age=3600')
    handler.end_headers()
    handler.wfile.write(content)
