# «Формат» of the rows of a specification: why it is empty, and the drawing attached to the row (docs/SPEC-API.md).
# КОМПАС takes the format from the document attached to the row, the one marked FormatTransmit. The rows live in the
# assembly: what is attached in the SPW itself is lost at its next check with the assembly. So the assembly is written,
# then the SPW is opened in a window, where it takes the rows, and saved.

def format_rows200(d,sections=(15,20)):
    """The base rows of an assembly or a SPW: section, format, position, texts and the attached documents."""
    out=[]
    descs=CastTo(d,'IKompasDocument').SpecificationDescriptions
    for k in range(descs.Count or 0):
        for o in CastTo(descs.Item(k),'ISpecificationDescription').BaseObjects or ():
            if o.ObjectType!=1 or int(o.Section or 0) not in sections:continue
            cols=o.Columns
            def cell(n):
                x=cols.Column(n,1,0) if cols else None
                return ' '.join(str(x.Text.Str or '').split()) if x else ''
            a=o.AttachedDocuments
            out.append(dict(section=int(o.Section),format=cell(1),pos=cell(3),mark=cell(4),name=cell(5),
                docs=[str(a.Item(i).Name or '') for i in range(a.Count if a else 0)],
                row_key=str(getattr(o,'UniqueMetaObjectKey','') or '')))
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

def format_links200(lines,parts):
    """What is attached to the row of each component now: {uid: {pos, format, docs: [names]}}, for the window «Связи»."""
    out={}
    for r in parts:
        ext='.spw' if r.get('a') else '.cdw';model=os.path.normcase(str(r.get('filename') or ''))
        own=[x for x in lines if any(os.path.normcase(str(p))==model for p in x['docs'])]
        if not own:continue
        x=next((y for y in own if y['format']),own[0])
        out[r['uid']]=dict(pos=x['pos'],format=x['format'],docs=[Path(p).name for p in x['docs'] if p.lower().endswith(ext)])
    return out

def format_files200(params,parts):
    """The drawings (specifications for a subassembly) of the folder of the project, to be attached by hand. A key is good only for
    this project; the browser never sends a path."""
    r=next((r for r in parts if r['uid']==params.get('uid')),None)
    require(r,'Строка не найдена. Перечитайте проект.')
    folder=project_base(rootfile());ext='.spw' if r.get('a') else '.cdw';out=[]
    for p in projectfiles(folder):
        if p.suffix.lower()!=ext or set(x.casefold() for x in p.relative_to(folder).parts[:-1])&{'old','backup','trash','резервные копии'}:continue
        key=ident(str(p).casefold());spec_doc_keys200[(snapshot['project'],key)]=p
        out.append(dict(key=key,name=p.name,folder='' if p.parent==folder else str(p.parent.relative_to(folder))))
    return dict(files=sorted(out,key=lambda x:x['name'].casefold()))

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
    if params.get('action')=='files':return format_files200(params,parts)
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
    # The form the SPW was saved with: when it is not there, КОМПАС silently takes the standard one, without the project code.
    form=stamp_form200(spw)
    return dict(issues=format_issues200(lines,parts,files),rows=format_links200(lines,parts),form=dict(name=Path(form).name if form else '',found=bool(form) and Path(form).is_file()))

def linked200(d):
    """The assembly and the drawings of an open SPW: КОМПАС writes their files too when the SPW is saved."""
    att=CastTo(d,'ISpecificationDocument').AttachedDocuments
    return [p for p in (Path(att.Item(i).Name or '') for i in range(att.Count)) if p.suffix.lower() in ('.a3d','.cdw') and p.is_file()]

def linked_keep200(d,folder,backup):
    """Keeps the copies of the files that the saving of an open SPW writes along. Returns {file: version before}."""
    kept={}
    for p in linked200(d):
        if not p.is_relative_to(folder):continue
        copy=backup/p.relative_to(folder)
        if not copy.exists():copy.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,copy)
        kept[p]=pathstat(p)
    return kept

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
    """jobs: [{uid, key}]: the drawing (specification) of the project for the rows of a component. other: the key is from
    format_files200, a file chosen by hand; replace: the drawing that is attached now goes, though its file is in place."""
    require(params.get('stamp')==snapshot.get('stamp'),'Проект изменился. Перечитайте проект.')
    folder=project_base(rootfile());asm=Path(owner['filename']);byid={r['uid']:r for r in parts};jobs={};swap=set()
    for job in params.get('jobs') or []:
        r=byid.get(job.get('uid'));key=job.get('key')
        if job.get('other') is True:
            p=spec_doc_keys200.get((snapshot['project'],key))
            require(r and p,'Файл не выбран. Откройте «Связи» заново.')
            require(p.resolve()==p and p.is_relative_to(folder) and p!=spw,'Подключить можно только файл из папки проекта: '+p.name)
        else:
            require(r and key in ((r.get('spw') if r.get('a') else r.get('docs')) or []) and key in files,'Документ не относится к этой строке. Перечитайте проект.')
            p=Path(files[key])
        if job.get('replace') is True:swap.add(os.path.normcase(r['filename']))
        require(p.is_file() and p.suffix.lower()==('.spw' if r.get('a') else '.cdw'),'Нет файла '+p.name)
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
                            if Path(names[i]).suffix==target.suffix.lower() and names[i]!=mine and (hit in swap or not Path(names[i]).is_file()):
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

# Documents linked to individual rows of «Документация». These keys belong to the current project
# and are only issued for files returned by a lookup; the browser never supplies a path to open.
SPEC_DOC_EXT200={'.cdw','.pdf','.spw'}
spec_doc_rows_cache200={}
spec_doc_keys200={}

def spec_doc_text200(value):
    return ' '.join(re.sub(r'@\d+~','',str(value or '')).casefold().split())

def spec_doc_matches200(rows,mark,name):
    mark=spec_doc_text200(mark)
    name=spec_doc_text200(name)
    matches=[row for row in rows if spec_doc_text200(row['mark'])==mark and
        (mark or name and spec_doc_text200(row['name'])==name)]
    exact=[row for row in matches if spec_doc_text200(row['name'])==name]
    return exact or matches


def spec_doc_name_pattern200(mark):
    # Same designation, optionally followed by a file name, without confusing an execution such as -01.
    compact=re.sub(r'\s+','',spec_doc_text200(mark))
    return re.compile(r'^'+r'\s*'.join(map(re.escape,compact))+r'(?:$|[\s_]|-(?!\d))',re.I) if compact else None


def spec_doc_also200(spw,owner_mark,mark):
    """The designations a file of this row may begin with besides that of the row: the files are named by the index of the
    assembly («АШСД.09.00.00Э4 …»), the row holds the decimal number («АШСД.468242.001Э4»). What follows the number is kept."""
    bare=lambda v:re.sub(r'\s+','',spec_doc_text200(v))
    own,full,index=bare(owner_mark),bare(mark),(Path(spw).stem.split() or [''])[0]
    rest=full[len(own):] if own and full.startswith(own) else ''
    return [index+rest] if re.match(r'[^\W\d_]',rest) and re.search(r'\d',index) and bare(index)!=own else []


def spec_doc_candidates200(spw,root,rows,mark,name,also=()):
    mark=spec_doc_text200(mark)
    attached={}
    for row in spec_doc_matches200(rows,mark,name):
        for raw in row['docs']:
            path=spw.parent/raw
            if path.suffix.lower() in SPEC_DOC_EXT200:attached[str(path).casefold()]=path
    found=[path for path in attached.values() if path.is_file()]
    missing=[str(path) for path in attached.values() if not path.is_file()]
    patterns=[p for p in map(spec_doc_name_pattern200,(mark,*also)) if p]
    if found or not patterns:return found,missing,bool(found)
    root=Path(root)
    for folder,dirs,files in os.walk(root):
        here=Path(folder)
        dirs[:]=[n for n in dirs if not n.startswith('.') and n.casefold() not in ('old','trash','корзина')
            and not (here/n).is_symlink()]
        for filename in files:
            path=here/filename
            if path.suffix.lower() in SPEC_DOC_EXT200 and any(p.match(path.stem) for p in patterns) and path.is_file() and not path.is_symlink():
                found.append(path)
    return sorted(found,key=lambda p:str(p).casefold()),missing,False

def spec_doc_owner200(key):
    return next((str(r.get('mark') or '') for r in snapshot['rows'] if key in (r.get('spw') or ())),'')

def spec_documents200(params):
    action=params.get('action','list')
    sid=snapshot['project']
    if action in ('options','pick','plan','apply'):
        return spec_doc_edit200(action,params)
    if action!='list':
        path=spec_doc_keys200.get((sid,params.get('key')))
        require(path and path.is_file(),'Файл не найден')
        if action=='open':
            if path.suffix.lower()=='.pdf':
                os.startfile(str(path))
            else:
                connect()
                d=opened().get(path)
                if d is None:d=app.Documents.Open(str(path),True,True)
                require(d and Path(d.PathName)==path,'КОМПАС не открыл '+path.name)
                d.Visible=True
                d.Active=True
                kompas_front200()
            return {}
        if action=='reveal':
            subprocess.Popen(['explorer.exe','/select,',str(path)])
            return {}
        if action=='preview':
            if path.suffix.lower()=='.pdf':return dict(pages=len(pdf_formats(path).split()),version=pathstat(path))
            sheet=drawing_sheet132(path) if path.suffix.lower()=='.cdw' else spec_sheet(path)
            state=prepare_spec_sheet200(path,sheet)
            if state!='ready':return dict(pages=1,thumbnail=True,state=state,version=pathstat(path))
            return dict(pages=len(pdf_formats(sheet).split()),version=pathstat(sheet))
        raise ValueError('Неизвестное действие')
    key=params.get('spw')
    require(any(key in r.get('spw',()) for r in snapshot['rows']),'Обновите список документов.')
    spw=Path(snapshot['files'].get(key,''))
    require(spw.suffix.lower()=='.spw' and spw.is_file(),'Файл СП не найден')
    version=pathstat(spw)
    # why: the rows were not read (off) or the file cannot be written now (dirty); the window tells what to do about it.
    cached=spec_doc_rows_cache200.get(spw);why=''
    if cached and cached[0]==version:
        rows,plain=cached[1:]
    else:
        try:connect()
        except ValueError:why='off'
        rows=[];plain=[]
        if not why:
            docs=opened()
            # Unsaved edits do not hinder the reading: the open document is read as it is.
            if spw in docs and docs[spw].Changed:why='dirty'
            hide=app.HideMessage
            app.HideMessage=1
            try:
                with document(spw,docs) as d:
                    rows=format_rows200(d,sections=(5,))
                    plain=[x for x in spec_doc_lines200(d) if x[0]==5]
            finally:app.HideMessage=hide
        if not why and pathstat(spw)==version:
            if len(spec_doc_rows_cache200)>=64:spec_doc_rows_cache200.pop(next(iter(spec_doc_rows_cache200)))
            spec_doc_rows_cache200[spw]=(version,rows,plain)
    root=project_base(rootfile()).resolve()
    paths,missing,attached=spec_doc_candidates200(spw,root,rows,params.get('mark'),params.get('name'),
        spec_doc_also200(spw,spec_doc_owner200(params.get('spw')),params.get('mark')))
    files=[]
    for p in dict.fromkeys(path.resolve() for path in paths):
        key=ident(str(p).casefold())
        spec_doc_keys200[sid,key]=p
        files.append(dict(key=key,path=str(p),name=p.name,ext=p.suffix[1:].upper(),
            attached=attached,inProject=p.is_relative_to(root)))
    match=spec_doc_matches200(rows,params.get('mark'),params.get('name'))
    edit=dict(row=match[0]['row_key'],version=version,links=match[0]['docs']) if len(match)==1 and match[0]['row_key'] else None
    # aux: the line is there, but as plain text, not as an object of the specification.
    aux=[] if match else spec_doc_aux200(plain,params.get('mark'),params.get('name'))
    if not why and not edit:why='many' if len(match)>1 or len(aux)>1 else 'aux' if aux else 'new'
    return dict(files=files,missing=missing,edit=edit,why=why,unread=why=='off',version=version)
