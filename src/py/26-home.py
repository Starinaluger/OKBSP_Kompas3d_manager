def home_path(value):
    require(isinstance(value,str) and 0<len(value)<=4096,'Укажите путь к сборке')
    path=Path(value)
    require(path.is_absolute() and path.suffix.lower()=='.a3d','Укажите полный путь к сборке A3D')
    return path.resolve()

def home_catalog():
    file=storage/'home-projects.json'
    if file.is_file():
        return json.loads(file.read_text('utf8'))
    tiles=[]
    for state in projects.values():
        root=state['rows'][0]
        path=home_path(root['filename'])
        if all(tile['id']!=ident(str(path).casefold()) for tile in tiles):
            tiles.append(dict(id=ident(str(path).casefold()),path=str(path),name=root['name'],mark=root['mark'],view='saved'))
    save_json(file,tiles)
    return tiles

def remember_home(root):
    path=home_path(root['filename'])
    key=ident(str(path).casefold())
    tiles=home_catalog()
    for tile in tiles:
        if tile['id']==key:
            tile['mark']=root['mark']
            break
    else:
        tiles.append(dict(id=key,path=str(path),name=root['name'],mark=root['mark'],view='saved'))
    save_json(storage/'home-projects.json',tiles)

def tile_picture(tile):
    key=tile.get('picture','')
    if re.fullmatch(r'[a-f0-9]{32}',key):
        return storage/'Tile pictures'/(key+'.png')

def save_tile_picture(value):
    from io import BytesIO
    from PIL import Image,ImageOps
    require(isinstance(value,str) and len(value)<=14_000_000,'Выберите изображение до 10 МБ.')
    try:
        raw=base64.b64decode(value,validate=True)
        with Image.open(BytesIO(raw)) as image:
            if image.width*image.height>32_000_000:raise ValueError('Размер изображения')
            image=ImageOps.exif_transpose(image)
            image.thumbnail((1024,768))
            result=BytesIO()
            image.convert('RGBA').save(result,format='PNG')
    except (OSError,ValueError,Image.DecompressionBombError) as exc:
        raise ValueError('Не удалось прочитать изображение. Попробуйте PNG, JPEG или WebP.') from exc
    key=uuid.uuid4().hex
    target=tile_picture({'picture':key})
    target.parent.mkdir(exist_ok=True)
    temporary=target.with_suffix('.tmp')
    temporary.write_bytes(result.getvalue())
    temporary.replace(target)
    return key

def home_action(params):
    if params.get('action')=='pick':return dict(path=str(pick_assembly() or ''))
    if params.get('action') in ('browse','browseHome'):return browse_action(params)
    tiles=home_catalog()
    action=params.get('action')
    key=params.get('id')
    tile=next((item for item in tiles if item['id']==key),None)
    if action=='thumb' and tile:
        picture=tile_picture(tile)
        if picture and picture.is_file():
            return dict(image='data:image/png;base64,'+base64.b64encode(picture.read_bytes()).decode())
    old_picture=None
    if action in ('image','resetImage','remove') and tile:
        old_picture=tile_picture(tile)
    if action in ('open','views','thumb'):
        require(tile,'Плитка удалена')
        path=home_path(tile['path'])
        require(path.is_file(),'Сборка недоступна. Исправьте путь в настройках плитки.')
        if action=='open':
            sid=next((sid for sid,s in projects.items() if Path(s['rows'][0]['filename'])==path),None)
            if sid:return dict(existing=sid)
            return dict(project=choose_assembly({'homePath':str(path)}))
        if action=='views':return dict(names=custom_views(path))
        view=tile['view']
        token=(str(path),pathstat(path),view)
        cache=storage/'Home thumbnails'
        cache.mkdir(exist_ok=True)
        thumb=cache/(ident(token)+'.img')
        if thumb.is_file():
            raw=thumb.read_bytes()
        else:
            if token not in home_thumbs:
                if len(home_thumbs)>=64:
                    for done in [k for k,job in home_thumbs.items() if job.done()][:16]:
                        del home_thumbs[done]
                if len(home_thumbs)>=64:return dict(pending=True)
                def extract():
                    raw=home_thumbnail(path,view)
                    if raw and token[1]==pathstat(path):
                        temporary=thumb.with_suffix('.tmp')
                        temporary.write_bytes(raw)
                        temporary.replace(thumb)
                    return raw
                home_thumbs[token]=home_pool.submit(extract)
            job=home_thumbs[token]
            if not job.done():return dict(pending=True)
            raw=job.result()
        mime='image/png' if raw and raw.startswith(b'\\x89PNG') else 'image/jpeg'
        return dict(image=f'data:{mime};base64,'+base64.b64encode(raw).decode() if raw else '')
    selected_id=None
    if action in ('image','resetImage'):
        require(tile,'Плитка удалена')
        if action=='image':tile['picture']=save_tile_picture(params.get('image'))
        else:tile.pop('picture',None)
    elif action=='save':
        path=home_path(params.get('path'))
        new_key=ident(str(path).casefold())
        require(not key or tile,'Плитка удалена')
        duplicate=next((x for x in tiles if x['id']==new_key),None)
        require(not duplicate or duplicate is tile,'Эта сборка уже есть на домашней странице')
        view=params.get('view','saved')
        require(isinstance(view,str) and len(view)<=240 and (view=='saved' or view in VIEWS35 or view.startswith('user:')),'Неизвестный вид')
        name=params.get('name','').strip()[:250] or path.stem
        updated=dict(id=new_key,path=str(path),name=name,mark=tile['mark'] if tile and key==new_key else '',view=view)
        selected_id=new_key
        if tile and tile.get('picture'):updated['picture']=tile['picture']
        if tile:tiles[tiles.index(tile)]=updated
        else:tiles.append(updated)
    elif action=='remove':
        require(tile,'Плитка удалена')
        tiles.remove(tile)
    elif action=='move':
        target=next((item for item in tiles if item['id']==params.get('target')),None)
        require(tile and target,'Плитка удалена')
        index=tiles.index(target)
        tiles.remove(tile)
        tiles.insert(index,tile)
    elif action=='order':
        # The whole order after a tile was dragged with the mouse (bindTileMove56).
        ids=params.get('ids')
        require(isinstance(ids,list) and sorted(map(str,ids))==sorted(x['id'] for x in tiles),'Плитки изменились. Обновите страницу')
        byid={x['id']:x for x in tiles}
        tiles[:]=[byid[i] for i in ids]
    elif action not in (None,'list'):raise ValueError('Неизвестная команда домашней страницы')
    if action in ('save','remove','move','order','image','resetImage'):
        save_json(storage/'home-projects.json',tiles)
        if old_picture:
            try:old_picture.unlink(missing_ok=True)
            except OSError:pass
    return dict(selected=selected_id,items=[{**entry,'available':Path(entry['path']).is_file()} for entry in tiles])

def home_thumbnail(path,view):
    pythoncom.CoInitialize()
    try:
        try:
            application=gencache.EnsureDispatch(GetActiveObject('Kompas.Application.7'))
            side='#'+view
            if view=='saved' or view.startswith('user:'):
                # Only read the orientation list. Geometry is built in a separate temporary drawing.
                documents=application.Documents
                opened_doc=next((doc for doc in (documents.Item(i) for i in range(documents.Count))
                                 if doc and Path(doc.PathName or '.')==path),None)
                doc=opened_doc or documents.Open(str(path),False,True)
                require(alive200(doc,path),'Сборка недоступна')
                try:
                    manager=CastTo(doc,'IKompasDocument3D1').ViewProjectionManager
                    names=[item.Name for item in (manager.ViewProjection(i) for i in range(manager.Count))
                           if item.UserProjectionIndex>=0 and item.Name]
                finally:
                    if opened_doc is None:doc.Close(0)
                side=(names[0] if names else '') if view=='saved' else view[5:]
                if not side:return model_thumb(path)
                require(side in names,'Пользовательский вид недоступен')
            curves=geometry35(path,side,application)
            return render35(curves,False) if curves else model_thumb(path)
        except Exception:
            return model_thumb(path)
    finally:
        pythoncom.CoUninitialize()

home_thumbs={}
home_pool=ThreadPoolExecutor(max_workers=1)
