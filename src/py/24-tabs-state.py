import threading,sys
native=None
projects={}
def save_json(path,val):
    tmp=path.with_suffix('.tmp')
    tmp.write_text(json.dumps(val,ensure_ascii=False),encoding='utf8')
    tmp.replace(path)
def keepstate():
    global current
    sid=snapshot.get('project') or ident(str(rootfile()).casefold())
    snapshot['project']=current=sid
    projects[sid]=snapshot
    save_json(storage/(sid+'.json'),snapshot)
    mobile_save(snapshot)
    save_tabs()
def save_tabs():
    save_json(storage/'tabs.json',dict(ids=list(projects),active=current))
def attach(s):
    global current,snapshot
    p=Path(s['rows'][0]['filename'])
    sid=next((k for k,v in projects.items() if Path(v['rows'][0]['filename'])==p),ident(str(p).casefold()))
    current=sid
    s['project']=sid
    snapshot=s
    keepstate()
    remember_home(s['rows'][0])
    return s
def setup_tabs():
    global current,snapshot
    current=''
    source=storage/'tabs.json'
    if source.is_file():
        cfg=json.loads(source.read_text(encoding='utf8'))
        for sid in cfg['ids']:
            if not re.fullmatch('[a-f0-9]{24}',sid):continue
            f=storage/(sid+'.json')
            if f.is_file():projects[sid]=find_specs(json.loads(f.read_text(encoding='utf8')),False);projects[sid].pop('_ready43',None)
        current=cfg.get('active')
    if projects:
        if current not in projects:current=next(iter(projects))
        snapshot=projects[current]
def receive_drop(name,ext='.a3d'):
    from webview.dom import _dnd_state
    require(isinstance(name,str) and Path(name).name==name and Path(name).suffix.lower()==ext,'Перетащите файл '+ext[1:].upper()+'.')
    queue=_dnd_state['paths']
    for _ in range(120):
        if queue:
            filename,path=queue.pop(0)
            require(filename.casefold()==name.casefold(),'Повторите перенос файла или выберите его через Проводник.')
            return Path(path)
        time.sleep(.025)
    raise ValueError('Не получен путь к файлу. Выберите '+ext[1:].upper()+' через Проводник.')
