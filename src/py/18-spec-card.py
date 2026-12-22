# Карточка спецификации: подключённые документы SPW и привязка сборочного чертежа (СБ) её сборки.
# Проверено на копии в КОМПАС-3D v23: AttachedDocuments.Add(cdw,True) и IAttachedDocument.Delete()
# сохраняются в SPW и видны после повторного открытия, видимого и невидимого.
SB170=re.compile(r'СБ(\s|$)',re.I)

def same_path170(a,b):return os.path.normcase(str(a))==os.path.normcase(str(b))

def spec_owner170(key):
    files=snapshot.get('files') or {}
    require(key in files,'Спецификация не найдена в таблице. Перечитайте проект.')
    spw=Path(files[key])
    require(spw.suffix.lower()=='.spw' and spw.is_file(),'Нет файла '+spw.name)
    owner=next((r for r in snapshot.get('rows') or [] if key in (r.get('spw') or [])),None)
    require(owner and owner.get('a'),'Не найдена сборка этой спецификации. Перечитайте проект.')
    sb=[Path(files[k]) for k in owner.get('docs') or [] if k in files and SB170.search(Path(files[k]).stem)]
    return spw,owner,sb

def attached170(d):
    a=CastTo(d,'ISpecificationDocument').AttachedDocuments
    return a,[Path(str(a.Item(i).Name or '')) for i in range(a.Count)]

def spec_card170(params):
    spw,owner,sb=spec_owner170(str(params.get('spw') or ''))
    action=params.get('action') or 'info'
    require(action in ('info','attach','detach'),'Неизвестное действие')
    connect()
    backup=''
    if action!='info':
        require(params.get('stamp')==snapshot.get('stamp'),'Проект изменился. Перечитайте проект.')
        cdw=Path(str(params.get('cdw') or ''))
        require(cdw.suffix.lower()=='.cdw','Укажите чертёж')
        if action=='attach':
            require(any(same_path170(cdw,p) for p in sb),'Привязать можно только сборочный чертёж этой сборки')
            require(cdw.is_file(),'Нет файла '+cdw.name)
        folder=project_base(rootfile())
        require(spw.is_relative_to(folder),'Спецификация вне папки проекта')
        docs=opened()
        require(spw not in docs or not docs[spw].Changed,'Сохраните в КОМПАСе '+spw.name+' · в ней есть несохранённые правки')
        saved=newfolder(storage,'Резервные копии')/spw.relative_to(folder)
        saved.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(spw,saved);backup=str(saved)
        own=spw not in docs
        d=app.Documents.Open(str(spw),False,False) if own else docs[spw]
        if not d or not same_path170(d.PathName,spw):raise ValueError(not_open200(spw))
        try:
            form=form_lost200(d,spw)
            if form:
                chosen=form_file200('')
                require(chosen,'Шаблон СП не найден: при сохранении она потеряла бы ваш бланк. Файл не изменён. Укажите бланк СП: «Настройки» → «Шаблоны»')
                was,d=d,None
                d=form_put200(was,spw,own,chosen)
            a,names=attached170(d)
            found=[i for i,p in enumerate(names) if same_path170(p,cdw)]
            if action=='attach':
                require(not found,'Чертёж уже привязан')
                require(a.Add(str(cdw),True),'КОМПАС не привязал чертёж')
            else:
                require(found,'Чертёж не привязан')
                require(a.Item(found[0]).Delete(),'КОМПАС не отвязал чертёж')
            d.Save()
            require(not d.Changed,'Не удалось сохранить '+spw.name)
        finally:
            if own and d is not None:d.Close(0)
    with document(spw,opened()) as d:_,names=attached170(d)
    if action!='info':
        linked=any(same_path170(p,cdw) for p in names)
        require(linked==(action=='attach'),'После сохранения связь не подтвердилась. Резервная копия · '+backup)
    links=[dict(path=str(p),name=p.name,kind=p.suffix.lower().lstrip('.'),exists=p.is_file(),sb=any(same_path170(p,x) for x in sb)) for p in names]
    candidates=[dict(path=str(p),name=p.name,linked=any(same_path170(p,x) for x in names)) for p in sb]
    return dict(spw=str(spw),name=spw.name,assembly=dict(mark=owner.get('mark') or '',name=owner.get('name') or '',file=owner.get('filename') or ''),
        cells=spw_stamp200(dict(spw=str(params.get('spw') or '')))['cells'],parent=next((r.get('mark') or '' for r in snapshot.get('rows') or [] if r.get('id')==owner.get('parent')),''),
        links=links,candidates=candidates,backup=backup)
