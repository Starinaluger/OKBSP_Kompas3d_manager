class Server(HTTPServer):
    # HTTPServer lets a second program listen on the same port in Windows. The window then gets answers from both.
    allow_reuse_address=False
    def server_bind(self):
        import socket
        self.socket.setsockopt(socket.SOL_SOCKET,socket.SO_EXCLUSIVEADDRUSE,1)
        super().server_bind()
def page_version(page):
    found=re.search(r'Версия ([\d.]+)',page)
    return found[1] if found else '?'
def port_owners():
    out=subprocess.run(['netstat','-ano','-p','tcp'],stdout=subprocess.PIPE,creationflags=0x08000000).stdout.decode('ascii','ignore')
    return sorted({int(x.split()[-1]) for x in out.splitlines() if f'{host}:{port} ' in x and '0.0.0.0:0' in x})
def other_copy():
    """Shows the window of the running copy. Returns a message if that copy is not the same program."""
    import urllib.request,win32gui,win32con,win32process
    owners=port_owners();mine=page_version(ui_page())
    try:
        page=urllib.request.urlopen(url,timeout=4).read().decode()
        theirs=page_version(page) if 'Менеджер проекта ОКБСП' in page else ''
    except (OSError,ValueError):theirs=None
    if theirs=='':return f'Порт {port} занят другой программой. Номер процесса · {", ".join(map(str,owners))}'
    windows=[]
    def focus(hwnd,_):
        if win32gui.GetClassName(hwnd).startswith('WindowsForms') and win32gui.IsWindowVisible(hwnd) and win32process.GetWindowThreadProcessId(hwnd)[1] in owners:windows.append(hwnd)
    win32gui.EnumWindows(focus,None)
    for hwnd in windows[:1]:
        win32gui.ShowWindow(hwnd,win32con.SW_RESTORE if win32gui.IsIconic(hwnd) else win32con.SW_SHOW)
        try:win32gui.SetForegroundWindow(hwnd)
        except Exception:pass
    if len(owners)==1 and windows and theirs==mine:return ''
    return f'Уже работает другая копия программы{", версия "+theirs if theirs else ""}.\n\n'+(
        'Закройте её окно' if len(windows)==len(owners) else 'Она работает в фоне без окна. Завершите её в диспетчере задач')+\
        f' и снова запустите версию {mine}.\n\nНомер процесса · {", ".join(map(str,owners))}'
def tint_window131(window):
    hwnd=ctypes.c_void_p(window.native.Handle.ToInt64())
    for attr,color in ((20,1),(34,0x353535),(35,0x202020),(36,0xF5F5F5)):
        value=ctypes.c_uint(color)
        ctypes.windll.dwmapi.DwmSetWindowAttribute(hwnd,attr,ctypes.byref(value),4)

places130=storage/'windows130.json'
def place_window130(window,name):
    """The window opens where it was closed: place, size, maximized (GetWindowPlacement). A place that is now off
    every monitor (a monitor unplugged) is forgotten: Windows puts the window as usual."""
    import win32gui,win32api,win32con
    try:saved=json.loads(places130.read_text('utf8')).get(name)
    except (OSError,ValueError,AttributeError):saved=None
    if not saved:return
    try:
        _,show,low,high,rect=saved
        if not win32api.MonitorFromRect(tuple(rect),win32con.MONITOR_DEFAULTTONULL):return
        show=win32con.SW_SHOWMAXIMIZED if show==win32con.SW_SHOWMAXIMIZED else win32con.SW_SHOWNORMAL
        win32gui.SetWindowPlacement(window.native.Handle.ToInt64(),(0,show,tuple(low),tuple(high),tuple(rect)))
    except Exception:pass
def save_place130(window,name):
    import win32gui
    try:
        place=list(win32gui.GetWindowPlacement(window.native.Handle.ToInt64()))
        try:data=json.loads(places130.read_text('utf8'))
        except (OSError,ValueError):data={}
        if not isinstance(data,dict):data={}
        data[name]=place
        places130.write_text(json.dumps(data),'utf8')
    except Exception:pass

def run():
    global native
    setup_tabs()
    try:server=Server((host,port),Handler)
    except OSError:
        text=other_copy()
        if text:ctypes.windll.user32.MessageBoxW(0,text,'Менеджер проекта',48)
        return
    server.last=time.monotonic()
    def worker():
        import pythoncom
        pythoncom.CoInitialize()
        try:server.serve_forever(poll_interval=.3)
        finally:pythoncom.CoUninitialize()
    th=threading.Thread(target=worker,daemon=True)
    th.start()
    clipboard_stop=threading.Event()
    clipboard_worker=threading.Thread(target=watch_clipboard131,args=(clipboard_stop,),daemon=True)
    clipboard_worker.start()
    try:
        if frozen or '--desktop' in sys.argv:
            # Follow the scale of the current monitor. Otherwise Windows stretches the window after a monitor change
            # and the mouse no longer matches the picture. pywebview would fix the scale at the start.
            try:ctypes.windll.user32.SetProcessDpiAwarenessContext(ctypes.c_void_p(-4))
            except AttributeError:pass
            import webview
            native=webview.create_window('Менеджер проекта ОКБСП',url,width=1380,height=830,min_size=(1040,620),background_color='#1B1B1B')
            from webview.dom import _dnd_state
            _dnd_state['num_listeners']+=1
            native.events.shown+=lambda:(tint_window131(native),place_window130(native,'main'))
            def closing():
                if getattr(server,'writing',False):
                    ctypes.windll.user32.MessageBoxW(0,'Дождитесь окончания записи документов.','Менеджер проекта',48)
                    return False
                if archive_job.get('state')=='running':
                    ctypes.windll.user32.MessageBoxW(0,'Создаётся архив проекта. Дождитесь окончания или остановите его через меню вкладки.','Менеджер проекта',48)
                    return False
                save_place130(native,'main')
                if clipboard_window131:save_place130(clipboard_window131,'clipboard')
            native.events.closing+=closing
            native.events.closed+=close_clipboard131
            webview.start(gui='edgechromium',private_mode=False,storage_path=str(storage/'WebView'))
        else:
            subprocess.Popen([r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe','--app='+url])
            while time.monotonic()-server.last<300:time.sleep(5)
    finally:
        clipboard_stop.set()
        server.shutdown()
        server.server_close()
        th.join()
if __name__=='__main__':
    try:run()
    except Exception as e:
        import traceback
        (storage/'client-error.log').write_text(traceback.format_exc(),encoding='utf8')
        ctypes.windll.user32.MessageBoxW(0,str(e),'Менеджер проекта',16)
