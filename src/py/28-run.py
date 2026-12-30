class Server(HTTPServer):
    # HTTPServer lets a second program listen on the same port in Windows. The window then gets answers from both.
    allow_reuse_address=False
    def server_bind(self):
        import socket
        self.socket.setsockopt(socket.SOL_SOCKET,socket.SO_EXCLUSIVEADDRUSE,1)
        super().server_bind()
    def serve_forever(self,poll_interval=.3):
        """The thread that calls this one answers everything that needs КОМПАС, one request after another, as КОМПАС needs it.
        Two more threads stand beside it: accept200 takes the connections, look200 gives the ready pictures, PDFs and the graph,
        so they are seen while a long writing goes on (docs/MAP-SPACES.md, «Просмотр во время записи»)."""
        import queue
        self.stopping200=threading.Event();self.stopped200=threading.Event()
        self.slow200=queue.Queue();self.fast200=queue.Queue();self.net200=queue.Queue()
        self.quick200=threading.Thread(target=self.look200,args=(poll_interval,),daemon=True)
        beside=[threading.Thread(target=self.accept200,args=(poll_interval,),daemon=True),self.quick200]
        # The classifier may have to ask its site: nobody else waits for that. Three pictures come at a time.
        beside+=[threading.Thread(target=self.look200,args=(poll_interval,self.net200),daemon=True) for _ in range(3)]
        # «Объём» has a КОМПАС of its own (19-solid.py). One reads, the others give what is kept meanwhile.
        self.volume200=queue.Queue()
        self.solid200=[threading.Thread(target=self.look200,args=(poll_interval,self.volume200),daemon=True) for _ in range(4)]
        beside+=self.solid200
        for t in beside:t.start()
        try:
            while not self.stopping200.is_set():
                try:conn,address=self.slow200.get(timeout=poll_interval)
                except queue.Empty:continue
                hold_files200(True)
                try:self.answer200(conn,address)
                finally:hold_files200(False)
        finally:
            self.stopping200.set()
            for t in beside:t.join(5)
            for line in (self.slow200,self.fast200,self.net200,self.volume200):
                while not line.empty():self.shutdown_request(line.get()[0])
            self.stopped200.set()
    def answer200(self,conn,address):
        try:self.process_request(conn,address)
        except Exception:self.shutdown_request(conn)
    def look200(self,poll_interval,line=None):
        import queue
        line=line or self.fast200
        while not self.stopping200.is_set():
            try:conn,address=line.get(timeout=poll_interval)
            except queue.Empty:continue
            self.answer200(conn,address)
    def line200(self,conn):
        """Which thread answers. Pictures and PDFs always go beside; the graph and the sign of life only while the first thread is at work."""
        import socket
        start=conn.recv(64,socket.MSG_PEEK)
        if start.startswith((b'GET /preview/',b'GET /file111/',b'GET /pdf/')):return self.fast200
        if start.startswith(b'GET /eskd74/'):return self.net200
        if start.startswith(b'POST /solid200 '):return self.volume200
        if start.startswith((b'POST /select ',b'POST /graph200 ',b'POST /ping ',b'POST /mini200 ',b'GET /?')) and (filesHold200.is_set() or not self.slow200.empty()):return self.fast200
        return self.slow200
    def accept200(self,poll_interval):
        """WebView2 opens connections in advance and says nothing on them: such a one is kept aside until its request comes.
        Read at once, it held every other request for 3 seconds."""
        import select
        quiet={}
        try:
            while not self.stopping200.is_set():
                ready,_,_=select.select([self.socket,*quiet],[],[],poll_interval)
                if self.socket in ready:
                    try:conn,address=self.get_request()
                    except OSError:pass
                    else:quiet[conn]=(address,time.monotonic())
                for conn in ready:
                    if conn is self.socket:continue
                    address,_=quiet.pop(conn)
                    try:self.line200(conn).put((conn,address))
                    except OSError:self.shutdown_request(conn)
                for conn in [c for c,(_,since) in quiet.items() if time.monotonic()-since>120]:
                    quiet.pop(conn);self.shutdown_request(conn)
                while len(quiet)>200:
                    conn=next(iter(quiet));quiet.pop(conn);self.shutdown_request(conn)
        finally:
            for conn in quiet:self.shutdown_request(conn)
    def shutdown(self):
        self.stopping200.set();self.stopped200.wait()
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

BROWSER200='''<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><title>Менеджер проекта ОКБСП</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:14px;font:16px "Segoe UI",sans-serif;background:#1b1f1e;color:#e8eeeb;text-align:center}
p{margin:0}a{color:#76d6a3;font-weight:600}</style></head>
<body><p id="say">Открываю менеджер…</p><p><a href="@url@">Открыть менеджер</a></p>
<script>
// The page only looks whether the program answers; the manager itself is served by the program.
const url='@url@/'
async function look(){
 try{await fetch(url,{mode:'no-cors',cache:'no-store'});location.replace(url)}
 catch{document.getElementById('say').textContent='Менеджер не запущен. Запустите «@exe@» из этой же папки, страница откроется сама.';setTimeout(look,2000)}
}
look()
</script></body></html>
'''
def browser_file200(folder,exe):
    """«Открыть в браузере.html» next to the program: a double click shows the running manager in the browser.
    A folder that cannot be written to is left alone."""
    from html import escape
    text=BROWSER200.replace('@url@',url).replace('@exe@',escape(exe).replace("'",'’'));p=Path(folder)/'Открыть в браузере.html'
    try:
        if not p.is_file() or p.read_text('utf8')!=text:p.write_text(text,'utf8')
    except (OSError,ValueError):return None
    return p

def run():
    global native
    if solo200:return run_solo200()
    setup_tabs()
    if frozen:browser_file200(Path(sys.executable).parent,Path(sys.executable).name)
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
                    asks=kompas_asks200()
                    ctypes.windll.user32.MessageBoxW(0,'КОМПАС открыл своё окно и ждёт ответа, а менеджер ждёт КОМПАС.\n\nОтветьте в окне КОМПАСа и закройте менеджер ещё раз.' if asks else 'Менеджер ещё работает с файлами. Подождите немного и закройте его ещё раз.','Менеджер проекта',48)
                    if asks:kompas_front200()
                    return False
                if archive_job.get('state')=='running':
                    ctypes.windll.user32.MessageBoxW(0,'Создаётся архив проекта. Дождитесь окончания или остановите его через меню вкладки.','Менеджер проекта',48)
                    return False
                save_place130(native,'main')
                if clipboard_window131:save_place130(clipboard_window131,'clipboard')
                if mini_window200:save_place130(mini_window200,'mini')
                for w in viewer_windows200.values():save_place130(w,'viewer')
                if class_window200 and not spare200.get('class'):save_place130(class_window200['window'],'class')
            native.events.closing+=closing
            native.events.closed+=close_clipboard131
            native.events.closed+=close_mini200
            native.events.closed+=stop_solid200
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
        ctypes.windll.user32.MessageBoxW(0,str(e),'Классификатор ЕСКД' if solo200 else 'Менеджер проекта',16)
