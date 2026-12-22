# «Формат» of the rows of a specification: why it is empty, and the drawing attached to the row (docs/SPEC-API.md).
# КОМПАС takes the format from the document attached to the row, the one marked FormatTransmit. The rows live in the
# assembly: what is attached in the SPW itself is lost at its next check with the assembly. So the assembly is written,
# then the SPW is opened in a window, where it takes the rows, and saved.

def format_rows200(d):
    """The base rows of an assembly or a SPW: section, format, position, texts and the attached documents."""
    out=[]
    descs=CastTo(d,'IKompasDocument').SpecificationDescriptions
    for k in range(descs.Count or 0):
        for o in CastTo(descs.Item(k),'ISpecificationDescription').BaseObjects or ():
            if o.ObjectType!=1 or int(o.Section or 0) not in (15,20):continue
            cols=o.Columns
            def cell(n):
                x=cols.Column(n,1,0) if cols else None
                return ' '.join(str(x.Text.Str or '').split()) if x else ''
            a=o.AttachedDocuments
            out.append(dict(section=int(o.Section),format=cell(1),pos=cell(3),mark=cell(4),name=cell(5),
                docs=[str(a.Item(i).Name or '') for i in range(a.Count if a else 0)]))
    return out

def format_issues200(lines,parts,files,exists=os.path.isfile):
    """What is wrong with the formats. lines: format_rows200 of the SPW; parts: the components of its assembly in the table;
    files: {key: path}. A row belongs to the component whose model is attached to it. The drawing of a part and the
    specification of a subassembly are offered from the links of the table."""
    fold=lambda p:os.path.normcase(str(p))
    rows={}
    for x in lines:
        model=next((p for p in x['docs'] if p.lower().endswith(('.m3d','.a3d'))),'')
        if model:rows.setdefault(fold(model),[]).append(x)
    out=[]
    for r in parts:
        own=rows.get(fold(r.get('filename') or ''))
        if not own:continue
        x=next((y for y in own if not y['format']),own[0]);asm=bool(r.get('a'))
        ext=('.spw',) if asm else ('.cdw',)
        # A subassembly may also hold its assembly drawing: only its specification gives the format.
        attached=[p for p in x['docs'] if p.lower().endswith(ext)]
        lost=[p for p in attached if not exists(p)]
        if x['format'] and not lost:continue
        found=[k for k in (r.get('spw') if asm else r.get('docs')) or [] if k in files and str(files[k]).lower().endswith(ext) and exists(files[k])]
        what='спецификация' if asm else 'чертёж'
        if lost:text='КОМПАС ищет '+('спецификацию' if asm else what)+' «'+Path(lost[0]).name+'», а такого файла больше нет: его переименовали, перенесли или удалили.'
        if lost and found:text='Строка СП ссылается на старый файл «'+Path(lost[0]).name+'», его больше нет. В проекте есть «'+Path(files[found[0]]).name+'».'+(' Формат пока остался от старого файла.' if x['format'] else '')
        elif lost:pass
        elif attached:text=('Спецификация подключена' if asm else 'Чертёж подключён')+' к строке, но формат не передаётся.'
        elif found:text='Есть '+what+' «'+Path(files[found[0]]).name+'», но к строке не подключ'+('ена.' if asm else 'ён.')
        else:text='Не найдена спецификация сборки.' if asm else 'Чертёж детали не найден. Если деталь без чертежа, впишите «БЧ» в КОМПАСе.'
        if lost and not found:text+=' Подходящего файла в проекте не найдено.'
        # An empty format without a document to take it from may be right: it is only worth a look.
        level='warn' if x['format'] and found else 'bad' if lost or found or attached else 'warn'
        out.append(dict(uid=r['uid'],level=level,kind='lost' if lost else 'off' if attached else 'free' if found else 'none',
            format=x['format'],pos=x['pos'],mark=x['mark'] or r.get('mark') or '',name=x['name'] or r.get('name') or '',text=text,found=[dict(key=k,name=Path(files[k]).name) for k in found]))
    num=lambda p:int(p) if str(p).isdigit() else 10**6
    out.sort(key=lambda i:num(i['pos']))
    return out

def format_owner200(params):
    files=snapshot.get('files') or {};key=str(params.get('spw') or '');rows=snapshot.get('rows') or []
    owner=next((r for r in rows if key in (r.get('spw') or [])[:1]),None)
    require(owner and key in files,'Спецификация не найдена в таблице. Перечитайте проект.')
    spw=Path(files[key])
    require(spw.suffix.lower()=='.spw' and spw.is_file(),'Нет файла '+spw.name)
    return files,owner,spw,[r for r in rows if r.get('parent')==owner['id'] and r.get('file') and not r.get('excluded')]

def spec_formats200(params):
    files,owner,spw,parts=format_owner200(params)
    if params.get('action')=='attach':return format_attach200(params,files,owner,spw,parts)
    # The drawings of the parts are still being looked for: «не найден» would be wrong.
    if snapshot.get('pending43'):return dict(wait=True)
    version=pathstat(spw);saved=SB_SHEETS180/(ident(('formats200',str(spw).casefold(),version))+'.json')
    try:lines=json.loads(saved.read_text('utf8'))
    except (OSError,ValueError):lines=None
    if not isinstance(lines,list):
        connect();docs=opened();live=spw in docs and docs[spw].Changed
        hide=app.HideMessage;app.HideMessage=1
        try:
            with document(spw,docs) as d:lines=format_rows200(d)
        finally:app.HideMessage=hide
        if not live and pathstat(spw)==version:
            try:SB_SHEETS180.mkdir(parents=True,exist_ok=True);saved.write_text(json.dumps(lines,ensure_ascii=False),'utf8')
            except OSError:pass
    return dict(issues=format_issues200(lines,parts,files))

def linked200(d):
    """The assembly and the drawings of an open SPW: КОМПАС writes their files too when the SPW is saved."""
    att=CastTo(d,'ISpecificationDocument').AttachedDocuments
    return [p for p in (Path(att.Item(i).Name or '') for i in range(att.Count)) if p.suffix.lower() in ('.a3d','.cdw') and p.is_file()]

def new_versions200(paths):
    """The table was read from these very files: only their version is new, so the edits that wait in the table stay."""
    for r in snapshot['rows']:
        if r.get('version') and Path(r['filename']) in paths:r['version']=pathstat(Path(r['filename']))
    keepstate()

def to_front200(front):
    try:
        if front is not None:front.Active=True
    except Exception:pass

def put_back200(touched,backup,folder,error):
    """The files as they were before a failed writing, open again in КОМПАС when they were open. Returns the error to raise."""
    bad=[]
    for p in touched:
        try:
            now=opened().get(p)
            if now:now.Close(0)
            shutil.copy2(backup/p.relative_to(folder),p)
            if now:app.Documents.Open(str(p),True,False)
        except Exception:bad.append(p.name)
    return ValueError(str(error)+(' · Не восстановлены: '+', '.join(bad)+'.' if bad else ' · Файлы возвращены.' if touched else ' · Файлы не менялись.')+(' Резервная копия: '+str(backup) if touched else ''))

def format_attach200(params,files,owner,spw,parts):
    """jobs: [{uid, key}]: the drawing (specification) of the project for the rows of a component."""
    require(params.get('stamp')==snapshot.get('stamp'),'Проект изменился. Перечитайте проект.')
    folder=project_base(rootfile());asm=Path(owner['filename']);byid={r['uid']:r for r in parts};jobs={}
    for job in params.get('jobs') or []:
        r=byid.get(job.get('uid'));key=job.get('key')
        require(r and key in ((r.get('spw') if r.get('a') else r.get('docs')) or []) and key in files,'Документ не относится к этой строке. Перечитайте проект.')
        p=Path(files[key]);require(p.is_file() and p.suffix.lower()==('.spw' if r.get('a') else '.cdw'),'Нет файла '+p.name)
        jobs[os.path.normcase(r['filename'])]=(p,r)
    require(jobs,'Отметьте строки')
    for p in (asm,spw):require(p.is_file() and p.resolve()==p and p.is_relative_to(folder),'Файл вне папки проекта: '+p.name)
    require(not owner.get('version') or owner['version']==pathstat(asm),'Сборка изменена после считывания: '+asm.name+'. Обновите таблицу.')
    connect();docs=opened()
    for p in (asm,spw):require(p not in docs or not docs[p].Changed and not docs[p].ReadOnly,'Сохраните в КОМПАСе '+p.name+' · в ней есть несохранённые правки или она открыта только для чтения')
    hide=app.HideMessage;app.HideMessage=1
    try:
        with document(spw,docs) as d:own_files=list(dict.fromkeys([asm,spw]+linked200(d)))
    finally:app.HideMessage=hide
    for p in own_files:require(p.is_relative_to(folder) and (p not in docs or not docs[p].Changed),'Подключённый к СП файл вне папки проекта или с несохранёнными правками: '+p.name)
    backup=newfolder(storage,'Резервные копии')
    for p in own_files:
        saved=backup/p.relative_to(folder);saved.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,saved)
    hide=app.HideMessage;app.HideMessage=1;front=app.ActiveDocument;touched=[]
    bare=lambda rows:[(x['section'],x['pos'],x['mark'],x['name']) for x in rows]
    model=lambda x:next((os.path.normcase(p) for p in x['docs'] if p.lower().endswith(('.m3d','.a3d'))),'')
    try:
        try:
            with document(spw,docs) as d:before=format_rows200(d)
            own=asm not in docs
            d=app.Documents.Open(str(asm),False,False) if own else docs[asm]
            if not d or Path(d.PathName)!=asm:raise ValueError(not_open200(asm))
            touched.append(asm)
            try:
                require(not d.ReadOnly,'Только чтение: '+asm.name)
                was=format_rows200(d);done=set()
                descs=CastTo(d,'IKompasDocument').SpecificationDescriptions
                for k in range(descs.Count or 0):
                    for o in CastTo(descs.Item(k),'ISpecificationDescription').BaseObjects or ():
                        if o.ObjectType!=1 or int(o.Section or 0) not in (15,20):continue
                        a=o.AttachedDocuments;names=[os.path.normcase(a.Item(i).Name or '') for i in range(a.Count)]
                        hit=next((n for n in names if n in jobs),None)
                        if not hit:continue
                        target,r=jobs[hit];mine=os.path.normcase(str(target))
                        for i in range(a.Count-1,-1,-1):
                            if Path(names[i]).suffix==target.suffix.lower() and names[i]!=mine and not Path(names[i]).is_file():
                                require(a.Item(i).Delete(),'КОМПАС не отключил старый документ: '+r['name'])
                        if mine not in names:require(a.Add(str(target),False),'КОМПАС не подключил '+target.name)
                        for i in range(a.Count):a.Item(i).FormatTransmit=os.path.normcase(a.Item(i).Name or '')==mine
                        require(o.Update(),'КОМПАС не изменил строку: '+r['name']);done.add(hit)
                require(done==set(jobs),'В описании сборки нет строк: '+', '.join(jobs[n][1]['name'] for n in set(jobs)-done))
                now=format_rows200(d)
                require(bare(now)==bare(was),'Изменились другие строки сборки. Файл не сохранён.')
                empty={jobs[model(x)][1]['name'] for x in now if model(x) in jobs and not x['format']}
                require(not empty,'КОМПАС не взял формат из документа: '+', '.join(sorted(empty))+'. Проверьте формат листа в чертеже.')
                d.Save();require(not d.Changed,'Не удалось сохранить '+asm.name)
            finally:
                if own:d.Close(0)
            docs=opened();was_open=spw in docs
            if was_open:docs[spw].Close(0)
            d=app.Documents.Open(str(spw),True,False)
            if not d or Path(d.PathName)!=spw:raise ValueError(not_open200(spw))
            touched+=[p for p in own_files if p not in touched]
            try:
                require(not d.ReadOnly,'Только чтение: '+spw.name)
                if form_lost200(d,spw):
                    chosen=form_file200('')
                    require(chosen,'Бланк СП не найден, при сохранении она потеряла бы его. Укажите бланк: «Настройки» → «Шаблоны»')
                    form_apply200(d,chosen)
                after=format_rows200(d)
                empty={jobs[model(x)][1]['name'] for x in after if model(x) in jobs and not x['format']}
                require(set(jobs)<={model(x) for x in after} and not empty,'Формат не дошёл до СП'+(': '+', '.join(sorted(empty)) if empty else ''))
                d.Save();require(not d.Changed,'Не удалось сохранить '+spw.name)
            finally:
                if not was_open:d.Close(0)
        except Exception as error:
            raise put_back200(touched,backup,folder,error)
    finally:to_front200(front);app.HideMessage=hide
    note=''
    try:new_versions200(own_files)
    except Exception as e:note='Снимок вкладки не сохранён. '+str(e)
    try:record_step('Формат в СП',folder,backup,own_files,{},[dict(file=spw.name,field='format',before='',after=r['name']+' · '+p.name) for p,r in jobs.values()],readaliases())
    except Exception as e:note='История не записана. '+str(e)
    # Everything else that moved is the assembly catching up, not this edit.
    key=lambda x:(x['section'],x['pos'],x['mark'],x['name'])
    moved=len({key(x) for x in after}-{key(x) for x in before})
    return dict(count=len(jobs),moved=moved,backup=str(backup),note=note)
