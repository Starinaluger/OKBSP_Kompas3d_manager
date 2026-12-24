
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
    require(dest.is_absolute() and '..' not in dest.parts and dest.resolve()==dest and dest.is_relative_to(folder) and not (dest.exists() and not dest.is_dir()),'Папка вне проекта')
    made=[p for p in (dest,*dest.parents) if not p.exists()]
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
        dest.mkdir(parents=True,exist_ok=True)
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
        # Only the empty folders that were made for the copy.
        for p in made:
            try:p.rmdir()
            except OSError:break
        snapshot=prev
        reopen46()
        raise

# «Создать спецификацию»: a new SPW next to the assembly, with the name of its file, linked to it (AttachedDocuments).
# KOMPAS fills it with the objects of the assembly and writes the link into the assembly too, so the assembly is kept
# in the backup first and put back on any error. The spec stays open in KOMPAS for the work on it.
# The spec must be saved before the link is added: the link of an unsaved spec is lost at «Сохранить как».
def new_spec130(params):
    global snapshot
    connect()
    prev=snapshot
    root=rootfile()
    folder=project_base(root)
    require(params.get('stamp')==prev['stamp'] and params.get('root')==str(root),'Сборка изменилась. Обновите проект')
    row=next((x for x in prev['rows'] if x['uid']==params.get('uid')),None)
    require(row and row['a'] and row['file'],'Выберите сборку')
    p=Path(row['filename'])
    require(p.is_file() and p.suffix.lower()=='.a3d' and p.resolve()==p,'Нет файла сборки · '+p.name)
    require(p.is_relative_to(folder),'Сборка вне папки проекта')
    require(not row.get('spw'),'У сборки уже есть спецификация')
    require(row.get('version')==pathstat(p),'Изменился файл '+p.name+'. Обновите проект')
    target=p.with_suffix('.spw')
    require(not target.exists(),'В папке уже есть файл · '+target.name)
    active=opened()
    require(p not in active or not active[p].Changed,'Сохраните в КОМПАСе '+p.name+' · в нём есть несохранённые правки')
    backup=newfolder(storage,'Резервные копии')
    saved=backup/p.relative_to(folder);saved.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,saved)
    d=None
    try:
        d=app.Documents.Add(3,True)
        require(d,'КОМПАС не создал спецификацию')
        d.SaveAs(str(target))
        require(target.is_file(),'КОМПАС не сохранил '+target.name)
        links=CastTo(d,'ISpecificationDocument').AttachedDocuments
        require(links.Add(str(p),True) and links.Count,'КОМПАС не связал спецификацию со сборкой')
        chosen=form_file200('')
        if chosen:form_apply200(d,chosen)
        d.Save()
        require(not d.Changed,'Не удалось сохранить '+target.name)
        # An assembly open in KOMPAS gets the link in its window: it is saved, as a closed one is saved by KOMPAS itself.
        a=opened().get(p)
        if a and a.Changed:a.Save()
        with document(root,opened()) as r:fresh=scan(r,root)
        snapshot=fresh;keepstate()
        return dict(snapshot=fresh,spec=str(target))
    except Exception:
        if d is not None:
            try:d.Close(0)
            except Exception:pass
        if target.exists():target.rename(backup/target.name)
        if filehash(saved)!=filehash(p):shutil.copy2(saved,p)
        snapshot=prev
        raise

# «Создать чертёж»: a new CDW next to the model with its front view, open in KOMPAS for the work on it. The view brings the
# name, the designation, the material and the mass into the title block with their ticks. An assembly drawing has «СБ» in the
# name of the file and texts of its own in the title block, as the model cannot give them.
SCALES200=(10,5,4,2.5,2,1,.5,.4,.25,.2,.1,1/15,.05,.04,.025,.02,.01)
def draw_name200(p):
    stem=p.stem
    if p.suffix.lower()=='.a3d':stem=re.sub(r'\s+','СБ ',stem,count=1) if re.match(r'\S*\d\s+\S',stem) else stem+' СБ'
    return p.with_name(stem+'.cdw')
def fit_view200(d,view):
    # The largest standard scale that leaves room for other views and the dimensions.
    sheet=d.LayoutSheets.Item(0).Format;w,h=sheet.FormatWidth,sheet.FormatHeight
    def box():
        got=CastTo(d,'IKompasDocument2D1').GetObjectsGabarit(view)
        x0,y0,x1,y1=[v for v in got if not isinstance(v,bool)][-4:]
        return min(x0,x1),min(y0,y1),max(x0,x1),max(y0,y1)
    x0,y0,x1,y1=box();a,b=max(x1-x0,.01),max(y1-y0,.01)
    scale=next((s for s in SCALES200 if a*s<=w*.45 and b*s<=(h-60)*.45),SCALES200[-1])
    view.Scale=scale;view.Update()
    x0,y0,x1,y1=box()
    view.X+=w*.4-(x0+x1)/2;view.Y+=60+(h-60)*.6-(y0+y1)/2;view.Update()
    return scale
def new_draw200(params):
    global snapshot
    connect()
    prev=snapshot
    root=rootfile()
    folder=project_base(root)
    require(params.get('stamp')==prev['stamp'] and params.get('root')==str(root),'Сборка изменилась. Обновите проект')
    sizes=dict(A4=4,A3=3,A2=2,A1=1)
    require(params.get('format') in sizes,'Неизвестный формат')
    row=next((x for x in prev['rows'] if x['uid']==params.get('uid')),None)
    require(row and row['file'],'Выберите деталь или сборку')
    p=Path(row['filename'])
    require(p.is_file() and p.suffix.lower() in ('.m3d','.a3d') and p.resolve()==p,'Нет файла модели · '+p.name)
    require(p.is_relative_to(folder),'Модель вне папки проекта')
    require(not row.get('docs'),'У модели уже есть чертёж')
    require(row.get('version')==pathstat(p),'Изменился файл '+p.name+'. Обновите проект')
    target=draw_name200(p)
    require(not target.exists(),'В папке уже есть файл · '+target.name)
    active=opened()
    require(p not in active or not active[p].Changed,'Сохраните в КОМПАСе '+p.name+' · в нём есть несохранённые правки')
    d=None
    try:
        d=app.Documents.Add(1,True)
        require(d,'КОМПАС не создал чертёж')
        sheet=d.LayoutSheets.Item(0);size=sheet.Format
        size.Format=sizes[params['format']];size.VerticalOrientation=params['format']=='A4'
        require(sheet.Update(),'КОМПАС не принял формат листа')
        views=CastTo(d,'IKompasDocument2D').ViewsAndLayersManager.Views
        before={views.View(i).Reference for i in range(views.Count)}
        require(views.AddStandartViews(str(p),'Спереди',[1],50.,50.,1.,0.,0.),'КОМПАС не построил вид спереди')
        view=next(views.View(i) for i in range(views.Count) if views.View(i).Reference not in before)
        fit_view200(d,view)
        if p.suffix.lower()=='.a3d':
            stamp=d.LayoutSheets.Item(0).Stamp;mark=stamp.Text(2).Str.strip()
            if mark and not mark.endswith('СБ'):stamp.Text(2).Str=mark+'СБ';stamp.Update()
        # «Сборочный чертёж» under the name does not stay: КОМПАС puts the name of the model back (docs/SPEC-API.md).
        d.SaveAs(str(target))
        require(target.is_file(),'КОМПАС не сохранил '+target.name)
        with document(root,opened()) as r:fresh=scan(r,root)
        snapshot=fresh;keepstate()
        return dict(snapshot=fresh,draw=str(target))
    except Exception:
        if d is not None:
            try:d.Close(0)
            except Exception:pass
        # It did not exist before: this very call has made it.
        if target.exists():target.unlink()
        snapshot=prev
        raise
