# «Классификатор.exe»: the window of the classifier without the manager and its projects (the user's request of 2026-12-28).
# The same page with ?class=solo. Models come by dropping on the window or on the icon of the program; another start gives its files to the first one.
SOLO200=('/class71','/classModel71','/tabs','/prefs','/pin')
given71=[];given_sent71=0
def given_action71(params):
    """give: paths of the models, take: those not shown yet. The files are only read."""
    global given_sent71
    if 'give' in params:
        given71.extend(models71(params['give']))
        window=class_window200.get('window')
        if window:window.run_js('window.takeGiven71?.()')
        return {}
    start=given_sent71;given_sent71=len(given71)
    return dict(items=[dict(given=i,name=given71[i].name) for i in range(start,len(given71))])

def models71(paths):
    return [p for p in map(Path,paths) if p.suffix.lower() in ('.m3d',*STEP71) and p.is_file()]

def give_running71(paths):
    import urllib.request
    data=json.dumps(dict(give=[str(p.resolve()) for p in paths])).encode()
    call=urllib.request.Request(url+'/class71',data=data,headers={'Origin':url,'X-Manager':'1','Content-Type':'application/json'})
    urllib.request.build_opener(urllib.request.ProxyHandler({})).open(call,timeout=60).close()

def manager_window71(paths):
    """One classifier for both programs: with the manager open its window comes up and takes the models. False — no manager, or one that
    does not know it yet. Only an answer means that it is done."""
    import urllib.request
    home='http://127.0.0.1:49288'
    data=json.dumps(dict(action='class',give=[str(p.resolve()) for p in paths])).encode()
    call=urllib.request.Request(home+'/mini200',data=data,headers={'Origin':home,'X-Manager':'1','Content-Type':'application/json'})
    ctypes.windll.user32.AllowSetForegroundWindow(-1)   # the manager may bring its window to the front
    try:
        with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(call,timeout=8) as answer:return bool(json.loads(answer.read()).get('window'))
    except (OSError,ValueError,AttributeError):return False

def run_solo200():
    global native,current
    current='';paths=models71(sys.argv[1:])
    if '--own' not in sys.argv and manager_window71(paths):return
    try:server=Server((host,port),Handler)
    except OSError:
        text=other_copy()
        if text:ctypes.windll.user32.MessageBoxW(0,text,'Классификатор ЕСКД',48)
        elif paths:give_running71(paths)
        return
    given71.extend(paths);server.last=time.monotonic()
    def worker():
        pythoncom.CoInitialize()
        try:server.serve_forever(poll_interval=.3)
        finally:pythoncom.CoUninitialize()
    th=threading.Thread(target=worker,daemon=True);th.start()
    try:
        try:ctypes.windll.user32.SetProcessDpiAwarenessContext(ctypes.c_void_p(-4))
        except AttributeError:pass
        import webview
        native=webview.create_window('Классификатор ЕСКД · ОКБСП',url+'/?class=solo',width=1400,height=860,min_size=(760,480),background_color='#151B1A')
        class_window200['window']=native
        native.events.shown+=lambda:(tint_window131(native),place_window130(native,'solo'))
        native.events.closing+=lambda:save_place130(native,'solo')
        webview.start(gui='edgechromium',private_mode=False,storage_path=str(storage/'WebView'))
    finally:
        server.shutdown();server.server_close();th.join(20)
