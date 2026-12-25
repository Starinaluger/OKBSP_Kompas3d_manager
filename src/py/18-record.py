# What the files of КОМПАС say about every object of the table: its name and designation in the model, in the rows of the
# specifications and in the stamps (the user's request of 2026-12-24: one place for everything about an object).
# Nothing is kept as a second truth: these are the last read texts with the version of the file they were read from. A file that
# has changed since then is told apart at once by its date and size, КОМПАС is needed only to read it anew.
# The page asks every few seconds (89-record200.js) and judges there: the card and the marks of the rows have one rule.
record_specs200={}

def record_spec200(spw,version):
    """The rows and the stamp of a SPW read before, None when this version of the file was not read."""
    key=(str(spw).casefold(),version)
    if key in record_specs200:return record_specs200[key]
    try:data=json.loads((SB_SHEETS180/(ident(('record200',)+key)+'.json')).read_text('utf8'))
    except (OSError,ValueError):return None
    if not isinstance(data,dict) or not isinstance(data.get('rows'),list):return None
    if len(record_specs200)>200:record_specs200.clear()
    record_specs200[key]=data
    return data

def record_rows200(lines,parts):
    """The row of each component: {uid: {pos, mark, name}}. A row belongs to the component whose model is attached to it;
    a row without a model (a standard or a virtual item) is told by its text."""
    fold=lambda p:os.path.normcase(str(p or ''));flat=lambda v:re.sub(r'\s+','',str(v or '')).casefold()
    models={};texts={}
    for x in lines:
        own=[p for p in x['docs'] if str(p).lower().endswith(('.m3d','.a3d'))]
        for p in own:models.setdefault(fold(p),[]).append(x)
        if not own:texts.setdefault((flat(x['mark']),flat(x['name'])),x)
    out={}
    for r in parts:
        own=models.get(fold(r.get('filename'))) if r.get('file') else None
        # Several embodiments of one model: the row with the same designation.
        x=next((y for y in own or () if flat(y['mark'])==flat(r.get('mark'))),None) or (own[0] if own and len(own)==1 else None) \
            or texts.get((flat(r.get('mark')),flat(r.get('name'))))
        if x:
            out[r['uid']]=dict(pos=x['pos'],mark=x['mark'],name=x['name'])
            draws=[Path(p).name for p in x['docs'] if str(p).lower().endswith('.cdw')]
            if draws:out[r['uid']]['docs']=draws
    return out

def record_known200():
    """The files of the table: ({key: drawing}, {key: specification}, {path: rows of the model})."""
    files=snapshot.get('files') or {};rows=snapshot.get('rows') or []
    draws={k:Path(files[k]) for r in rows for k in r.get('docs') or [] if k in files and str(files[k]).lower().endswith('.cdw')}
    specs={k:Path(files[k]) for r in rows for k in r.get('spw') or [] if k in files and str(files[k]).lower().endswith('.spw')}
    models={}
    for r in rows:
        if r.get('file'):models.setdefault(Path(r['filename']),[]).append(r)
    return draws,specs,models

def record_facts200(folder):
    """Without КОМПАС. stamps: {key: {name, mark, now, v}}, specs: {key: {name, mark, rows, now, v}}, models: {file: now}.
    now: True — read from this very file, False — the file has changed since (for a model its new version, a text), None — there is
    no file; no texts — never read. v: the version of the file."""
    draws,specs,models=record_known200();versions={p:pathstat(p) for p in {*draws.values(),*specs.values(),*models}}
    sig=ident(sorted((str(p),v) for p,v in versions.items()))
    _,cache=drawing_cache77(folder)
    stamps={}
    for key,p in draws.items():
        saved=drawing_cache_entry130(cache,p);fields=(saved.get('data') or {}).get('fields')
        stamps[key]=dict(dict(name=fields.get('name',''),mark=fields.get('mark','')) if fields else {},now=None if not versions[p] else bool(saved) and saved.get('version')==versions[p],v=versions[p])
    owners={(r.get('spw') or [''])[0]:r for r in snapshot.get('rows') or [] if r.get('spw')}
    rows=snapshot.get('rows') or [];found={}
    for key,p in specs.items():
        data=record_spec200(p,versions[p]) if versions[p] else None;owner=owners.get(key)
        parts=[r for r in rows if owner and r.get('parent')==owner['id'] and not r.get('excluded')]
        found[key]=dict(dict(name=data['cells'].get('1',''),mark=data['cells'].get('2',''),code=data['cells'].get('1500',''),rows=record_rows200(data['rows'],parts)) if data else {},now=None if not versions[p] else bool(data),v=versions[p])
    state={rs[0]['file']:None if not versions[p] else not rs[0].get('version') or rs[0]['version']==versions[p] or versions[p] for p,rs in models.items()}
    return dict(sig=sig,stamps=stamps,specs=found,models=state)

def record_signature200():
    draws,specs,models=record_known200()
    return ident(sorted((str(p),pathstat(p)) for p in {*draws.values(),*specs.values(),*models}))

def record_read200(wanted,folder):
    """Reads the named files through КОМПАС. wanted: keys of drawings and specifications, files of models.
    Returns ({file of a model: {embodiment: {name, mark, mat}}}, [what was not read])."""
    draws,specs,models=record_known200();bykey={rs[0]['file']:(p,rs) for p,rs in models.items()}
    try:connect()
    except ValueError:raise ValueError('Запустите КОМПАС-3D: файлы читаются через него.')
    docs=opened();hide=app.HideMessage;app.HideMessage=1;actual={};errors=[]
    try:
        for key in dict.fromkeys(wanted):
            p=draws.get(key) or specs.get(key) or (bykey.get(key) or (None,))[0]
            if p is None:continue
            try:
                require(p.is_file(),'файла нет')
                version=pathstat(p);live=p in docs and docs[p].Changed
                if key in draws:
                    file,cache=drawing_cache77(folder)
                    data=read_drawing77(p,docs,dict(version=version))
                    require(data,'в нём несохранённые правки' if live else 'прочитан не весь')
                    cache[str(p)]=dict(version=version,data=data);save_json(file,dict(format=1,items=cache))
                elif key in specs:
                    with document(p,docs) as d:data=dict(rows=format_rows200(d,range(1000)),cells=stamp_cells200(d))
                    require(not live and pathstat(p)==version,'в ней несохранённые правки' if live else 'файл меняется, повторите')
                    SB_SHEETS180.mkdir(parents=True,exist_ok=True)
                    (SB_SHEETS180/(ident(('record200',str(p).casefold(),version))+'.json')).write_text(json.dumps(data,ensure_ascii=False),'utf8')
                    record_specs200[str(p).casefold(),version]=data
                else:actual[key]=record_model200(p,docs,bykey[key][1])
            except Exception as error:errors.append(p.name+' — '+str(error))
    finally:app.HideMessage=hide
    return actual,errors

def record_model200(p,docs,rows):
    """The model's own texts by embodiments. An open document is only looked at when it stands in that embodiment."""
    out={}
    with document(p,docs) as d:
        mine=p not in docs;start=CastTo(CastTo(d,'IKompasDocument3D').TopPart,'IEmbodimentsManager').CurrentEmbodimentIndex
        for num in sorted({r['emb'] or 0 for r in rows}):
            if num!=start and not mine:continue
            t=useemb(d,num);out[num]=dict(name=str(t.Name or ''),mark=str(t.Marking or ''),mat=str(t.Material or ''))
    return out

def record200(params):
    folder=project_base(rootfile())
    if params.get('read'):
        actual,errors=record_read200([str(k) for k in params['read']][:60],folder)
        return dict(record_facts200(folder),actual=actual,errors=errors)
    if params.get('sig') and params['sig']==record_signature200():return dict(same=True)
    return record_facts200(folder)
