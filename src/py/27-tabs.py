

def pick_assembly():
    import webview
    require(native is not None,'Открытие файла доступно в EXE.')
    paths=native.create_file_dialog(webview.OPEN_DIALOG,allow_multiple=False,file_types=('Сборка КОМПАС (*.a3d)',))
    return Path(paths if isinstance(paths,str) else paths[0]) if paths else None

def choose_assembly(params):
    if params.get('pick') or params.get('drop') or params.get('homePath'):
        if params.get('homePath'):
            p=home_path(params['homePath'])
        elif params.get('drop'):
            p=receive_drop(params['drop'])
        else:
            p=pick_assembly()
            if not p:return None
        require(p.is_file() and p.suffix.lower()=='.a3d','Выберите файл сборки.')
        p=p.resolve()
        show_scan_progress122('Открываю сборку',p)
        try:connect()
        except ValueError:
            global app
            app=gencache.EnsureDispatch('Kompas.Application.7')
            app.Visible=True
        with document(p,opened()) as d:result=scan(d,p,True,show_progress=True)
    else:
        connect()
        result=scan(app.ActiveDocument,later=True,show_progress=True)
    sid=next((k for k,v in projects.items() if Path(v['rows'][0]['filename'])==Path(result['rows'][0]['filename'])),None)
    if sid and sid in params.get('dirty',[]):
        select_tab(sid)
        return projects[sid]
    return attach(result)
def select_tab(sid):
    global snapshot,current
    require(sid in projects,'Вкладка закрыта. Перезагрузите менеджер.')
    current=sid
    snapshot=projects[sid]
def tabs_action(path,params):
    if path=='/tabs' and projects and current in projects and not snapshot.get('_ready43'):
        find_specs(snapshot,False)
        snapshot['_ready43']=True
    if path=='/tabs':return dict(items=list(projects.values()),active=current,native=bool(native))
    if path=='/add':return choose_assembly(params)
    if path=='/select':
        select_tab(params['sid']);save_tabs()
        if not snapshot.get('_ready43'):
            find_specs(snapshot,later=True)
            snapshot['_ready43']=True
        return snapshot
    if path=='/close':
        sid=params['sid']
        require(len(projects)>1 and sid in projects,'Оставьте хотя бы одну вкладку.')
        del projects[sid]
        # As in a browser, the neighbour takes the place of the closed tab.
        if current==sid:select_tab(params['next'] if params.get('next') in projects else next(iter(projects)))
        save_tabs()
        return dict(active=current)
