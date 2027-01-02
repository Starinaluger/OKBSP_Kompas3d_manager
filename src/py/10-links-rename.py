def pathstat(p):
    try:return str(p.stat().st_mtime_ns)+':'+str(p.stat().st_size)
    except OSError:return ''
def links(d):
    ok,items,_=CastTo(d,'IKompasDocument1').GetExternalFilesNamesEx(False)
    require(ok,'Не прочитаны связи '+d.Name)
    folder=Path(d.PathName).parent
    return {(folder/Path(f)).resolve() for f in set(items or ()) if f and '>' not in f}
def getlayers(d):return CastTo(d,'IKompasDocument3D1').Document3DManager.Layers3D
def layerid(d,text):
    layers=getlayers(d)
    for i in range(layers.Count):
        item=layers.Layer3D(i)
        if str(item.Number)==text or item.Name.casefold()==text.casefold():return item.Number
    item=layers.Add()
    if text.isdecimal():item.Number=int(text)
    else:item.Name=text
    require(item.Update() and (not text.isdecimal() or item.Number==int(text)),'Не удалось создать слой '+text)
    return item.Number
@contextmanager
def writing(p):
    require(p not in opened(),'Файл уже открыт в КОМПАСе: '+p.name)
    log_file200(p,'пишу');was=lap_now200()
    d=open_sure200(p,False,False)
    try:
        require(not d.ReadOnly,'Только чтение: '+p.name)
        yield d
        lap200('сохранение',p);d.Save()
        require(not d.Changed,'Не удалось сохранить '+p.name)
    finally:lap200('закрытие',p);d.Close(0);lap200(*was)
def resolved_emb2(mgr,num,name):
    # У исключённого вхождения КОМПАС может вернуть -1. Только сам файл
    # с единственным исполнением позволяет однозначно восстановить индекс.
    if num==-1:
        require(mgr.EmbodimentCount==1,'Не определено исполнение исключённого компонента: '+name+'. Включите его в сборке и обновите таблицу.')
        num=0
    return num

def useemb(d,num):
    top=CastTo(d,'IKompasDocument3D').TopPart
    mgr=CastTo(top,'IEmbodimentsManager')
    num=resolved_emb2(mgr,num,d.Name)
    if mgr.CurrentEmbodimentIndex!=num:
        require(mgr.SetCurrentEmbodiment(num) and mgr.CurrentEmbodimentIndex==num,'Исполнение недоступно: '+d.Name)
    return CastTo(d,'IKompasDocument3D').TopPart
def drawing_rename(request, folder, rows, files):
    key=request.get('key')
    require(key in files and any(key in r['docs'] for r in rows),'Чертёж отсутствует в проекте.')
    drawing=Path(files[key])
    require(drawing.is_relative_to(folder) and drawing.resolve()==drawing and drawing.suffix.lower()=='.cdw','Чертёж вне проекта.')
    require(drawing.is_file() and request.get('version')==pathstat(drawing),'Чертёж изменён. Перечитайте чертежи.')
    active=opened()
    require(drawing not in active or not active[drawing].Changed,'Сохраните изменения чертежа в КОМПАСе.')
    with document(drawing,active) as doc:
        models={p for p in links(doc) if p.suffix.lower() in ('.m3d','.a3d')}
    mode=request.get('mode')
    require(mode in ('manual','fromModel','toModel'),'Неизвестный способ переименования.')
    source=drawing
    stem=request.get('stem','').strip()
    if mode!='manual':
        model=Path(request['model'])
        require(model in models and model.is_file(),'Связь с моделью изменилась. Перечитайте чертежи.')
        if mode=='fromModel':
            stem=model.stem
        else:
            require(model.is_relative_to(folder) and model.resolve()==model,'Внешняя модель защищена.')
            require(any(r['file'] and Path(r['filename'])==model for r in rows),'Модель отсутствует в сборке.')
            source=model
            stem=drawing.stem
    require(stem and len(stem)<=250 and not re.search(r'[<>:"/\\|?*\x00-\x1f]',stem)
            and not stem.endswith('.') and not stem.startswith('.') and not stem.lower().endswith(('.a3d','.m3d','.cdw')),
            'Проверьте имя файла без расширения.')
    target=source.with_name(stem+source.suffix)
    require(source!=target,'Имена уже совпадают.')
    if target.exists():
        require(request.get('replace'),'Имя занято: '+target.name+'. Отметьте замену файла.')
        require(not any(Path(r['filename'])==target for r in rows if r.get('file')) and all(Path(f)!=target for f in files.values()),'Файл с этим именем используется в проекте: '+target.name)
    else:
        require(not target.is_reserved(),'Имя недопустимо: '+target.name)
    return drawing,models,source,target
