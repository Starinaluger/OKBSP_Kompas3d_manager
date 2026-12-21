
# «Забрать в проект»: an outside model (another project, a common folder) is copied into the project,
# and the assemblies of the project that use it get the copy (IPart7.FileName). Then it can be renamed as any file of ours.
# The original is not touched. The assemblies are kept in the backup and put back on any error.
def take_in46(params):
    global snapshot
    connect()
    prev=snapshot
    root=rootfile()
    folder=project_base(root)
    require(params.get('stamp')==prev['stamp'] and params.get('root')==str(root),'Сборка изменилась. Обновите проект')
    row=next((x for x in prev['rows'] if x['uid']==params.get('uid')),None)
    require(row and row['file'] and row['parent'] is not None,'Выберите компонент')
    source=Path(row['filename'])
    require(source.is_file() and source.suffix.lower() in ('.m3d','.a3d'),'Нет файла модели · '+source.name)
    require(not source.is_relative_to(folder),'Файл уже в папке проекта')
    require(not re.search(r'\\(PolynomLib|PLib_)',str(source),re.I),'Библиотечные изделия не забираются')
    # Every assembly of ours where this file stands.
    owners={}
    for r in prev['rows']:
        if r['file'] and r['parent'] is not None and Path(r['filename'])==source:
            parent=prev['rows'][r['parent']]
            owners.setdefault(Path(parent['filename']),parent)
    require(owners,'Не найдены сборки с этим компонентом')
    active=opened();reopen={}
    for p,parent in owners.items():
        require(p.is_relative_to(folder) and p.resolve()==p and p.suffix.lower()=='.a3d' and p.is_file(),'Сборка вне проекта · '+p.name)
        require(parent.get('version')==pathstat(p),'Изменился файл '+p.name+'. Обновите проект')
        if p in active:
            require(not active[p].Changed,'Сохраните в КОМПАСе '+p.name+' · в нём есть несохранённые правки')
            reopen[p]=bool(active[p].ReadOnly)
    require(source not in active or not active[source].Changed,'Сохраните в КОМПАСе '+source.name)
    # The copy goes next to the first assembly that uses it, or to the folder the user chose inside the project.
    dest=Path(params['dest']) if params.get('dest') else next(iter(owners)).parent
    require(dest.is_dir() and dest.resolve()==dest and dest.is_relative_to(folder),'Папка вне проекта')
    target=dest/source.name
    require(not target.exists(),'В папке уже есть файл · '+target.name)
    backup=newfolder(storage,'Резервные копии')
    for p in owners:
        saved=backup/p.relative_to(folder);saved.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,saved)
    def model(d):return CastTo(d,'IKompasDocument3D')
    def reopen46():
        for p,ro in reopen.items():
            try:
                if p.is_file() and p not in opened():app.Documents.Open(str(p),True,ro)
            except Exception:pass
    copied=False;log={}
    try:
        for p in reopen:
            active[p].Close(0)
            require(p not in opened(),'КОМПАС не закрыл '+p.name)
        shutil.copy2(source,target);copied=True
        for p in owners:
            with writing(p) as d:
                t=model(d).TopPart
                mass=t.Mass
                items=[x for x in components46(t) if Path(x.FileName or '')==source]
                require(items,'В сборке '+p.name+' не найден компонент')
                for x in items:
                    x.FileName=str(target)
                    require(x.Update(),'КОМПАС не подставил копию в '+p.name)
                require(model(d).RebuildDocument(),'Ошибка перестроения · '+p.name)
                t=model(d).TopPart
                require(not any(Path(x.FileName or '')==source for x in components46(t)),'Остались ссылки на исходный файл · '+p.name)
                require(same46([t.Mass],[mass]),'Масса сборки изменилась · '+p.name)
                log[p.name]=len(items)
        with document(root,{}) as d:fresh=scan(d,root)
        require(any(x['file'] and Path(x['filename'])==target for x in fresh['rows']),'Копия не появилась в дереве')
        record_step('Забрать в проект',folder,backup,set(owners),{},{'from':str(source),'to':str(target),**log})
        snapshot=fresh;keepstate()
        reopen46()
        return dict(snapshot=fresh,part=str(target),owners=list(log),reopened=[p.name for p in reopen])
    except Exception:
        for p in owners:
            saved=backup/p.relative_to(folder)
            if filehash(saved)!=filehash(p):shutil.copy2(saved,p)
        if copied and target.exists():target.rename(backup/('copy-'+target.name))
        snapshot=prev
        reopen46()
        raise
