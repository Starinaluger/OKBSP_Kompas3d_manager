# «Структура», «Просмотр» (F) and «Классификатор ЕСКД» in windows of their own: the same page of the manager with ?small=, ?viewer= or
# ?class=<project> in its address. What each hides and how the windows tell each other about a writing: 98-small200.js, 99-class-window200.js.
# «Просмотр» and the classifier are not thrown away when they are closed: the page of 2,8 MB, its table and the browser of a new window took
# seconds every time. The closed window is hidden and is given again at once, for any project.
viewer_windows200={}
spare200={}
leaving200=False
def ready_window200(kind,title,address,size,least,hidden=False,on_top=False):
    """A new window that hides instead of closing. gone(): it leaves the screen."""
    import webview
    window=webview.create_window(title,address,width=size[0],height=size[1],min_size=least,background_color='#151B1A',hidden=hidden,on_top=on_top)
    window.placed200=not hidden
    # A window made in advance gets its place when it is shown: the place shows it.
    window.events.shown+=lambda:(tint_window131(window),window.placed200 and place_window130(window,kind))
    def closing():
        if leaving200:return None
        # A second spare one is not needed.
        if spare200.get(kind) not in (None,window):save_place130(window,kind);return None
        put_away200(kind,window)
        return False
    window.events.closing+=closing
    def closed():
        for sid in [k for k,w in viewer_windows200.items() if w is window]:viewer_windows200.pop(sid,None)
        if spare200.get(kind) is window:spare200.pop(kind,None)
        class_window200.get('window') is window and class_window200.clear()
    window.events.closed+=closed
    return window
def put_away200(kind,window):
    save_place130(window,kind)
    for sid in [k for k,w in viewer_windows200.items() if w is window]:viewer_windows200.pop(sid,None)
    spare200[kind]=window
    window.hide()
def take200(kind):
    """The hidden window, still unseen: its page is changed first, then bring200 shows it."""
    return spare200.pop(kind,None)
def bring200(kind,window):
    if not window.placed200:window.placed200=True;place_window130(window,kind)
    window.show()
    # A minimized window comes up as it was, a maximized one stays so. restore() of pywebview makes both ordinary.
    import win32gui,win32con
    handle=window.native.Handle.ToInt64()
    if win32gui.IsIconic(handle):win32gui.ShowWindow(handle,win32con.SW_RESTORE)
def page200(kind,params):
    from urllib.parse import urlencode
    return url+'/?'+urlencode({kind:params['sid'],'row':int(params.get('row',0))})
def tell200(window,name,params):
    window.run_js('window.'+name+'?.('+json.dumps([params['sid'],int(params.get('row',0)),str(params.get('stamp',''))])[1:-1]+')')
def viewer_action200(params):
    sid=params.get('sid');act=params['action'];existing=viewer_windows200.get(sid)
    if act=='closeViewer':
        if existing:
            if spare200.get('viewer') is None:put_away200('viewer',existing)
            else:existing.destroy()
        return {}
    require(native is not None and sid in projects,'Откройте проект в программе')
    make=lambda hidden:ready_window200('viewer','Просмотр · ОКБСП',page200('viewer',params),(1200,800),(800,500),hidden)
    if act=='warm':
        # Made in advance, unseen, so that the first F of the day does not wait either.
        if not viewer_windows200 and not spare200.get('viewer'):spare200['viewer']=make(True)
        return {}
    window=existing or take200('viewer')
    if not window:viewer_windows200[sid]=make(False);return {}
    viewer_windows200[sid]=window
    tell200(window,'seekViewer200',params);bring200('viewer',window)
    return {}

class_window200={}
def class_action200(params):
    # give: «Классификатор.exe» was started with the manager open (28-class-solo.py). Without a project the window is the same, only the list is empty.
    outside='give' in params
    if outside:params=dict(params,sid=current if current in projects else 'solo',row=0)
    sid=params.get('sid')
    require(native is not None and (outside or sid in projects),'Откройте проект в программе')
    if outside:given71.extend(models71(params['give']))
    window=class_window200.get('window')
    if window:
        spare200.pop('class',None)
        if outside:window.run_js('window.takeGiven71?.()')
        else:tell200(window,'showClass200',params)
        bring200('class',window)
        return dict(window=True)
    class_window200['window']=ready_window200('class','Классификатор ЕСКД · ОКБСП',page200('class',params),(1400,860),(760,480),on_top=not outside and params.get('top') is not False)
    return dict(window=True)

mini_window200=None
def mini_action200(params):
    global mini_window200
    if params.get("action") in ("viewer","closeViewer","warm"):return viewer_action200(params)
    if params.get("action")=="class":return class_action200(params)
    require(params.get('action')=='show','Неизвестная команда окна структуры')
    sid=params.get('sid')
    require(sid in projects,'Откройте проект заново')
    require(native is not None,'Отдельное окно доступно в программе, а не в браузере.')
    title='Структура · '+projects[sid]['rows'][0]['name']
    if mini_window200:
        mini_window200.restore();mini_window200.show()
        mini_window200.run_js('window.smallShow200?.('+json.dumps(sid)+')')
        return {}
    import webview
    window=webview.create_window(title,url+'/?small='+sid,width=760,height=640,min_size=(480,300),background_color='#1B1B1B',on_top=True)
    mini_window200=window
    window.events.shown+=lambda:(tint_window131(window),place_window130(window,'mini'))
    window.events.closing+=lambda:save_place130(window,'mini')
    def closed():
        global mini_window200
        if mini_window200 is window:mini_window200=None
    window.events.closed+=closed
    return {}
def close_mini200():
    global leaving200
    leaving200=True
    for window in {id(w):w for w in (*viewer_windows200.values(),*spare200.values(),*class_window200.values())}.values():window.destroy()
    if mini_window200:mini_window200.destroy()
