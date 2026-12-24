def picture_thumb(path,large):
    try:
        from PIL import Image,ImageOps
        from io import BytesIO
        with Image.open(str(path)) as im:
            if im.width*im.height>120000000:return None
            im.draft('RGB',(1600,1600))
            im=ImageOps.exif_transpose(im);im.thumbnail((1600,1600) if large else (420,420))
            if im.mode in ('RGBA','LA','P'):
                im=im.convert('RGBA');back=Image.new('RGBA',im.size,'white');back.alpha_composite(im);im=back
            dest=BytesIO();im.convert('RGB').save(dest,'JPEG',quality=88);return dest.getvalue()
    except Exception:return None
def file_thumb(handler):
    where,_,query=handler.path.partition('?')
    sid,_,rel=where[len('/file111/'):].partition('/')
    free=sid=='-'  # «Проводник» without a project
    if not free and sid not in projects:return handler.reply(404,'')
    args=dict(v.split('=',1) for v in query.split('&') if '=' in v)
    try:p=project_item(unquote(rel),files_folder({'view':unquote(args.get('view','')),'free':free},None if free else Path(projects[sid]['rows'][0]['filename'])))
    except ValueError:return handler.reply(404,'')
    ext=p.suffix.lower();large=args.get('hq')=='1'
    page=int(args['page']) if args.get('page','').isdigit() and len(args['page'])<6 else 0
    if ext=='.pdf':make=lambda:pdf_thumb(p,large,page)
    elif ext in ('.m3d','.a3d','.cdw','.spw','.frw'):make=own_file200(lambda:model_thumb(p))
    elif ext in ('.png','.jpg','.jpeg','.bmp','.gif','.webp','.tif','.tiff'):make=own_file200(lambda:picture_thumb(p,large))
    else:return handler.reply(204,'')
    send_thumb(handler,('file111',p,pathstat(p),large,page),make,large and ext=='.pdf')

def clipboard_text():
    """Text for the «Вставить» command. WebView does not give the clipboard to the page without a question."""
    import win32clipboard
    for attempt in range(5):
        try:win32clipboard.OpenClipboard();break
        except Exception:
            if attempt==4:raise ValueError('Буфер обмена занят другой программой')
            time.sleep(.05)
    try:return win32clipboard.GetClipboardData(win32clipboard.CF_UNICODETEXT) if win32clipboard.IsClipboardFormatAvailable(win32clipboard.CF_UNICODETEXT) else ''
    finally:win32clipboard.CloseClipboard()
