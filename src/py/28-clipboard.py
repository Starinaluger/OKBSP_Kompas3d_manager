import struct

# The clipboard history is kept in memory for this session.
clipboard_history131=[]
clipboard_lock131=threading.Lock()
clipboard_window131=None

def remember_clipboard131(kind,value):
    with clipboard_lock131:
        existing=next((item for item in clipboard_history131 if item['kind']==kind and item['value']==value),None)
        if existing:clipboard_history131.remove(existing)
        else:existing=dict(id=uuid.uuid4().hex,kind=kind,value=value)
        clipboard_history131.insert(0,existing)
        del clipboard_history131[30:]

def watch_clipboard131(stop):
    import win32clipboard as clip
    from pywintypes import error as win32clipboard_error131
    sequence=None
    while not stop.is_set():
        try:
            current=ctypes.windll.user32.GetClipboardSequenceNumber()
            if sequence!=current:
                clip.OpenClipboard()
                try:
                    if clip.IsClipboardFormatAvailable(clip.CF_HDROP):
                        files=list(clip.GetClipboardData(clip.CF_HDROP))
                        if files and len(files)<=1000 and sum(map(len,files))<=120_000:
                            remember_clipboard131('files',files)
                    elif clip.IsClipboardFormatAvailable(clip.CF_UNICODETEXT):
                        text=clip.GetClipboardData(clip.CF_UNICODETEXT)
                        if text and len(text)<=120_000:remember_clipboard131('text',text)
                    sequence=current
                finally:clip.CloseClipboard()
        except (OSError,ValueError,win32clipboard_error131):pass
        stop.wait(.3)

def clipboard_drop131(files):
    return struct.pack('<IiiII',20,0,0,0,1)+('\0'.join(files)+'\0\0').encode('utf-16-le')

def restore_clipboard131(item):
    import win32clipboard as clip
    import win32gui
    from pywintypes import error as clipboard_error
    is_files=item['kind']=='files'
    content=clipboard_drop131(item['value']) if is_files else item['value']
    # EmptyClipboard needs a real window handle to assign ownership before SetClipboardData.
    owner=win32gui.CreateWindowEx(0,'STATIC','',0,0,0,0,0,0,0,0,None)
    try:
        for _ in range(8):
            try:clip.OpenClipboard(owner);break
            except (OSError,clipboard_error):time.sleep(.025)
        else:raise ValueError('Буфер обмена занят. Повторите.')
        try:
            clip.EmptyClipboard()
            clip.SetClipboardData(clip.CF_HDROP if is_files else clip.CF_UNICODETEXT,content)
        finally:clip.CloseClipboard()
    finally:win32gui.DestroyWindow(owner)

def drag_out130(params):
    """Files of «Папка проекта» dragged out of the window into another program, as from the Explorer of Windows.
    The interface calls it while the left button is still held. The data object is the one of the shell (all its formats),
    DoDragDrop runs on this thread, joined to the input of the window so that it gets the mouse."""
    import pythoncom,winerror,win32api,win32con,win32gui,win32process
    from win32com.shell import shell
    from win32com.server.util import wrap
    paths=[Path(str(p)) for p in (params.get('paths') or [])[:500]]
    require(paths,'Нет файлов для перетаскивания')
    for p in paths:require(p.is_absolute() and p.exists() and p.resolve()==p,'Файл не найден: '+p.name)
    parent=paths[0].parent
    require(all(p.parent==parent for p in paths),'Перетащить можно файлы одной папки')
    user32=ctypes.windll.user32
    # The button was released before the request came: no drag, or the files would be dropped wherever the mouse is.
    if not win32api.GetAsyncKeyState(win32con.VK_LBUTTON)&0x8000:return dict(effect=0)
    pythoncom.OleInitialize()
    mine=win32api.GetCurrentThreadId()
    window=win32gui.GetForegroundWindow()
    gui=win32process.GetWindowThreadProcessId(window)[0] if window else 0
    attached=bool(gui and gui!=mine and user32.AttachThreadInput(mine,gui,True))
    try:
        desktop=shell.SHGetDesktopFolder()
        folder=desktop.BindToObject(shell.SHParseDisplayName(str(parent),0)[0],None,shell.IID_IShellFolder)
        kids=[folder.ParseDisplayName(0,None,p.name)[1] for p in paths]
        data=folder.GetUIObjectOf(0,kids,pythoncom.IID_IDataObject,0)
        data=data[1] if isinstance(data,tuple) else data
        class Source:
            _com_interfaces_=[pythoncom.IID_IDropSource]
            _public_methods_=['QueryContinueDrag','GiveFeedback']
            def QueryContinueDrag(self,escape,keys):
                if escape:return winerror.DRAGDROP_S_CANCEL
                if not keys&win32con.MK_LBUTTON:return winerror.DRAGDROP_S_DROP
                return winerror.S_OK
            def GiveFeedback(self,effect):return winerror.DRAGDROP_S_USEDEFAULTCURSORS
        # Copy and link only: a file of the project is never moved away by a drop.
        try:effect=pythoncom.DoDragDrop(data,wrap(Source(),pythoncom.IID_IDropSource),1|4)
        except pythoncom.com_error as e:
            require(e.hresult in (winerror.DRAGDROP_S_CANCEL,winerror.DRAGDROP_S_DROP),'Перетаскивание не удалось')
            effect=0
        return dict(effect=int(effect[1] if isinstance(effect,tuple) else effect or 0))
    finally:
        if attached:user32.AttachThreadInput(mine,gui,False)
        pythoncom.OleUninitialize()

def show_clipboard131():
    global clipboard_window131
    require(native is not None,'Окно буфера обмена доступно при запуске с pywebview.')
    if clipboard_window131:
        clipboard_window131.restore()
        clipboard_window131.show()
        return
    import webview
    window=webview.create_window('Буфер обмена ОКБСП',url+'/clipboard-window',width=420,height=460,min_size=(310,270))
    clipboard_window131=window
    window.events.shown+=lambda:(tint_window131(window),place_window130(window,'clipboard'))
    window.events.closing+=lambda:save_place130(window,'clipboard')

    def closed():
        global clipboard_window131
        if clipboard_window131 is window:clipboard_window131=None

    window.events.closed+=closed

def close_clipboard131():
    if clipboard_window131:clipboard_window131.destroy()

def clipboard_action131(params):
    action=params.get('action')
    if action=='show':
        show_clipboard131()
        return {}
    if action=='list':
        with clipboard_lock131:items=clipboard_history131.copy()
        return dict(items=items,pinned=bool(clipboard_window131 and clipboard_window131.on_top))
    if action=='restore':
        with clipboard_lock131:
            item=next((item for item in clipboard_history131 if item['id']==params.get('id')),None)
        require(item,'Запись уже вышла из истории.')
        restore_clipboard131(item)
        return {'ok':True}
    if action=='remove':
        # Only the record of the history: what is in the clipboard of Windows now stays there.
        with clipboard_lock131:
            clipboard_history131[:]=[item for item in clipboard_history131 if item['id']!=params.get('id')]
        return {'ok':True}
    if action=='pin':
        require(clipboard_window131 is not None,'Откройте окно буфера обмена.')
        clipboard_window131.on_top=params.get('enabled') is True
        return dict(pinned=clipboard_window131.on_top)
    raise ValueError('Неизвестная команда буфера обмена')

# «Библиотека»: the button next to «Буфер обмена» starts the fastener manager. Its exe is chosen once (right button)
# and kept in the profile. The manager of fasteners keeps one copy itself: a second start brings its window.
library_file130=storage/'Библиотека.json'
def library_path130():
    try:p=json.loads(library_file130.read_text('utf8')).get('exe') or ''
    except (OSError,ValueError,AttributeError):p=''
    return p
def library130(params):
    action=params.get('action')
    if action=='info':
        p=library_path130()
        return dict(path=p,ok=bool(p) and Path(p).is_file())
    if action=='choose':
        import webview
        require(native is not None,'Выбор файла доступен в окне программы.')
        old=library_path130()
        chosen=native.create_file_dialog(webview.OPEN_DIALOG,directory=str(Path(old).parent) if old else '',allow_multiple=False,file_types=('Программа (*.exe)',))
        if not chosen:return dict(path=old,ok=bool(old) and Path(old).is_file())
        p=Path(chosen if isinstance(chosen,str) else chosen[0])
        require(p.suffix.lower()=='.exe' and p.is_file(),'Выберите файл программы EXE')
        library_file130.write_text(json.dumps(dict(exe=str(p)),ensure_ascii=False),'utf8')
        return dict(path=str(p),ok=True)
    if action=='run':
        p=library_path130()
        if not p:return dict(need=True)
        p=Path(p)
        require(p.is_file(),'Не найден менеджер крепежа · '+str(p)+'\nУкажите путь правой кнопкой по «Библиотеке».')
        subprocess.Popen([str(p)],cwd=str(p.parent),creationflags=0x00000008|0x00000200)
        return dict(started=str(p))
    raise ValueError('Неизвестная команда')
