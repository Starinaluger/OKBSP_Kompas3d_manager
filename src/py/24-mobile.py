import threading
# Структура проекта для мобильной версии: файл «<сборка> · структура ОКБСП.json» в домашней папке проекта
# (project_base, 19-folder.py). Телефон берёт его по SMB или через Яндекс.Диск вместе с папкой проекта.
MOBILE_NAME=' · структура ОКБСП.json'
mobileLock=threading.Lock()
mobilePending={}
mobileLast={}
def mobile_tree(s):
    rows=s.get('rows') or []
    if not rows:return None
    files=s.get('files') or {}
    root=Path(rows[0]['filename']);folder=root.parent
    def ref(key):
        if key not in files:return ''
        f=Path(files[key])
        try:return f.relative_to(folder).as_posix()
        except ValueError:return str(f)
    items=[dict(id=r.get('id',i),parent=r.get('parent'),name=r.get('name',''),mark=r.get('mark',''),type=r.get('type',''),qty=r.get('qty',1),total=r.get('total',1),mat=r.get('mat',''),mass=r.get('mass'),excluded=bool(r.get('excluded')),file=ref(r.get('file')),docs=[ref(k) for k in r.get('docs') or []],pdf=[ref(k) for k in r.get('pdf') or []]) for i,r in enumerate(rows)]
    # home: the home folder of the project, where the file lies; place: the folder of the assembly relative to it.
    # Paths of files are relative to the folder of the assembly.
    home=project_base(root)
    try:place=folder.relative_to(home).as_posix()
    except ValueError:place=''
    return dict(version=2,stamp=s.get('stamp',''),folder=str(folder),home=str(home),place=place if place!='.' else '',root=root.name,rows=items)
def mobile_target(tree):
    return Path(tree['home'])/(Path(tree['root']).stem+MOBILE_NAME)
def unc(p):
    # Диск Z: есть только на этом компьютере, телефону нужен путь \\сервер\папка.
    try:
        import win32wnet
        return win32wnet.WNetGetUniversalName(str(p),1)
    except Exception:return str(p)
def mobile_save(s):
    # Вызывается из keepstate. Здесь только копии списков, дерево и запись по сети делаются в фоне.
    try:
        sid=s.get('project')
        if not sid or not s.get('rows'):return
        copy=dict(rows=[dict(r) for r in s['rows']],files=dict(s.get('files') or {}),stamp=s.get('stamp',''))
        with mobileLock:
            idle=not mobilePending
            mobilePending[sid]=copy
        if idle:threading.Thread(target=mobile_flush,daemon=True,name='mobile').start()
    except Exception:pass
def mobile_flush():
    while True:
        with mobileLock:
            if not mobilePending:return
            sid,copy=mobilePending.popitem()
        try:
            tree=mobile_tree(copy)
            if tree:mobile_write(sid,tree)
        except Exception:pass
def mobile_write(sid,tree):
    names={}
    def fix(v):
        if not v or not Path(v).is_absolute():return v
        if v not in names:names[v]=unc(v)
        return names[v]
    target=mobile_target(tree)
    # The folder of the project is not created: a moved or deleted project gets no file.
    if not target.parent.is_dir():return
    tree['folder']=fix(tree['folder']);tree['home']=fix(tree['home'])
    for r in tree['rows']:
        r['file']=fix(r['file']);r['docs']=[fix(v) for v in r['docs']];r['pdf']=[fix(v) for v in r['pdf']]
    data=json.dumps(tree,ensure_ascii=False,indent=1)
    if mobileLast.get(sid)==(target,data):return
    tmp=target.with_suffix('.'+uuid.uuid4().hex+'.tmp')
    try:
        tmp.write_text(data,encoding='utf8')
        tmp.replace(target)
        # The home folder was changed: the file written by this program in the old one goes away.
        old=mobileLast.get(sid,(None,))[0]
        if old and old!=target and old.name.endswith(MOBILE_NAME) and old.is_file():
            try:old.unlink()
            except OSError:pass
        mobileLast[sid]=(target,data)
    finally:
        if tmp.exists():tmp.unlink()
