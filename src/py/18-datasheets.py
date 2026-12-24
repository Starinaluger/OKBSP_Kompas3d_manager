# The datasheets of bought parts and of the other goods: a PDF dropped on the object is copied into the folder «Даташит» of the project
# and bound to it. КОМПАС is not needed. The links are kept in the settings, by the project: {object: [file from the project folder]}.
import filecmp
DATASHEET_DIRS200=('даташит','датащит','даташиты','датащиты','datasheet','datasheets')
def datasheets_path200():return storage/'datasheets.json'
def datasheets_read200():
    try:saved=json.loads(datasheets_path200().read_text('utf8'))
    except (OSError,ValueError):return {}
    return saved if isinstance(saved,dict) else {}
def datasheet_key200(r,base):
    """An object of the project: its file, for a position without a file its designation and name."""
    if not r.get('file'):return '~'+' '.join(((r.get('mark') or '')+'|'+(r.get('name') or '')).split()).casefold()
    p=Path(r['filename'])
    return str(p.relative_to(base) if p.is_relative_to(base) else p).casefold()
def datasheet_dir200(base):
    """The folder of the project that is already there under any of the usual names, else «Даташит»."""
    try:have=[d for d in sorted(base.iterdir()) if d.is_dir() and d.name.casefold() in DATASHEET_DIRS200]
    except OSError:have=[]
    return have[0] if have else base/'Даташит'
def datasheets200(state):
    """Puts the bound files into the rows: own_pdf200 — [{key, name, path, gone}], those that are there also into pdf."""
    for r in state['rows']:
        mine={x['key'] for x in r.pop('own_pdf200',[])}
        if mine:r['pdf']=[k for k in r.get('pdf',[]) if k not in mine]
    base=project_base(Path(state['rows'][0]['filename']));saved=datasheets_read200().get(ident(str(base).casefold())) or {}
    if not saved:return
    for r in state['rows']:
        found=[]
        for name in saved.get(datasheet_key200(r,base),[]):
            p=base/name;k=ident(str(p).casefold());gone=not p.is_file()
            found.append(dict(key=k,name=p.name,path=str(p),gone=gone))
            if gone:continue
            state['files'][k]=str(p)
            if k not in r.setdefault('pdf',[]):r['pdf'].append(k)
        if found:r['own_pdf200']=found
def datasheet_moved200(rows,fresh,mapping):
    """After a renaming the links go to the new name. The old ones stay: the renaming can be undone."""
    base=project_base(Path(fresh['rows'][0]['filename']));items=datasheets_read200();mine=items.get(ident(str(base).casefold()))
    if not mine:return
    byid={r['uid']:r for r in fresh['rows']};before=json.dumps(mine)
    for r in rows:
        old,new=datasheet_key200(r,base),byid.get(mapping.get(r['uid']))
        if new and old in mine:mine[datasheet_key200(new,base)]=list(mine[old])
    if json.dumps(mine)!=before:save_json(datasheets_path200(),items);datasheets200(fresh)
def datasheet_copy200(source,folder):
    """The file in the folder of the datasheets: the one with this name that lies there already (the user's rule), else a copy."""
    target=folder/source.name
    if target.is_file():return target
    folder.mkdir(parents=True,exist_ok=True);part=target.with_name(target.name+'.part')
    try:shutil.copyfile(str(source),str(part));part.rename(target)
    finally:
        if part.exists():part.unlink()
    return target
def datasheet_action200(params):
    """action: attach (drop — the name of a dropped file, without it the window of Windows) or detach (key)."""
    r=next((x for x in snapshot['rows'] if x['uid']==params.get('uid')),None);action=params.get('action')
    require(r is not None and r['parent'] is not None,'Объекта нет в таблице. Обновите проект.')
    base=project_base(rootfile());items=datasheets_read200();mine=items.setdefault(ident(str(base).casefold()),{});key=datasheet_key200(r,base)
    said=''
    if action=='detach':
        gone=next((x for x in r.get('own_pdf200',[]) if x['key']==params.get('key')),None)
        require(gone is not None,'Этот PDF уже отвязан')
        mine[key]=[n for n in mine.get(key,[]) if base/n!=Path(gone['path'])]
        if not mine[key]:del mine[key]
        said='Отвязан '+gone['name']+' · файл остался в папке'
    else:
        require(action=='attach','Неизвестная команда')
        if params.get('drop'):source=receive_drop(params['drop'],'.pdf')
        else:
            require(native is not None,'Выбор файла доступен в окне менеджера')
            import webview
            folder=datasheet_dir200(base)
            chosen=native.create_file_dialog(webview.OPEN_DIALOG,directory=str(folder if folder.is_dir() else base),allow_multiple=False,file_types=('Документ PDF (*.pdf)',))
            if not chosen:return dict(cancel=True)
            source=Path(chosen[0])
        source=source.resolve()
        require(source.is_file() and source.suffix.lower()=='.pdf','Нужен файл PDF')
        with open(source,'rb') as f:require(b'%PDF' in f.read(1024),'Это не PDF: '+source.name)
        folder=datasheet_dir200(base);p=datasheet_copy200(source,folder);there=p==source or not filecmp.cmp(str(source),str(p),shallow=False)
        name=str(p.relative_to(base))
        if name.casefold() not in [n.casefold() for n in mine.get(key,[])]:mine.setdefault(key,[]).append(name)
        said='Привязан '+p.name+(' из папки «'+folder.name+'»'+('' if p==source else ', перетащенный файл отличается от него') if there else ' · лежит в папке «'+folder.name+'»')
    save_json(datasheets_path200(),items);datasheets200(snapshot);keepstate()
    rows={x['uid']:dict(pdf=x.get('pdf',[]),own_pdf200=x.get('own_pdf200',[])) for x in snapshot['rows']}
    return dict(said=said,rows=rows,files={y['key']:y['path'] for x in rows.values() for y in x['own_pdf200'] if not y['gone']})
