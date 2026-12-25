# «Записано» / «Не записано»: a message of Windows and a short sound of its own for each, when a writing ends while the window is
# behind others (the user's request of 2026-12-25). The page asks once for a whole work (99-notify200.js), so a writing of three
# requests rings once. The sign near the clock is there only while the message is news: until the manager is in front, 10 minutes at most.
notify_turn200=[0]
def notify_wave200(ok):
    """Two soft notes, up for a success and down for a failure, made here so that no sound of Windows has to be on."""
    import math,wave,io
    rate=22050;out=bytearray()
    for tone,long in (((660,.10),(990,.22)) if ok else ((392,.16),(262,.32))):
        n=int(rate*long)
        for i in range(n):out+=struct.pack('<h',int(6500*min(1,i/160)*(1-i/n)**1.6*math.sin(2*math.pi*tone*i/rate)))
    box=io.BytesIO()
    with wave.open(box,'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes(bytes(out))
    return box.getvalue()
def notify_sound200(ok):
    try:
        import winsound
        winsound.PlaySound(notify_wave200(ok),winsound.SND_MEMORY|winsound.SND_NODEFAULT)
    except Exception:pass
def notify_front200():
    """A window of this program is in front: the user sees the result there."""
    import win32gui,win32process
    try:return win32process.GetWindowThreadProcessId(win32gui.GetForegroundWindow())[1]==os.getpid()
    except Exception:return False
def notify_open200():
    import win32gui,win32con,win32process
    found=[]
    def look(h,_):
        if win32gui.IsWindowVisible(h) and win32process.GetWindowThreadProcessId(h)[1]==os.getpid() and win32gui.GetWindowText(h).startswith('Менеджер проекта'):found.append(h)
        return True
    win32gui.EnumWindows(look,None)
    for h in found[:1]:
        if win32gui.IsIconic(h):win32gui.ShowWindow(h,win32con.SW_RESTORE)
        try:win32gui.SetForegroundWindow(h)
        except Exception:pass
def notify_icon200():
    import win32gui,win32con
    if frozen:
        try:
            big,small=win32gui.ExtractIconEx(sys.executable,0,1)
            for h in small:win32gui.DestroyIcon(h)
            if big:return big[0]
        except Exception:pass
    else:
        try:return win32gui.LoadImage(0,str(here/'Cat.ico'),win32con.IMAGE_ICON,32,32,win32con.LR_LOADFROMFILE)
        except Exception:pass
    return win32gui.LoadIcon(0,win32con.IDI_APPLICATION)
def notify_toast200(ok,title,text,turn):
    """A sign near the clock with a message: Windows shows it as its notification. Lives in a thread with a line of messages of its own."""
    import win32gui,win32con
    hwnd=0;done=[]
    def heard(h,m,w,l):
        if l in (0x405,win32con.WM_LBUTTONUP):done.append(1);notify_open200()   # 0x405: a click on the message itself
        return 0
    try:
        kind=win32gui.WNDCLASS();kind.lpszClassName='OkbspNotify'+str(turn);kind.lpfnWndProc={win32con.WM_USER+20:heard}
        hwnd=win32gui.CreateWindow(win32gui.RegisterClass(kind),'',0,0,0,0,0,0,0,0,None)
        icon=notify_icon200();tip=title[:120]
        win32gui.Shell_NotifyIcon(win32gui.NIM_ADD,(hwnd,0,win32gui.NIF_ICON|win32gui.NIF_MESSAGE|win32gui.NIF_TIP,win32con.WM_USER+20,icon,tip))
        # 0x10: without the sound of Windows, ours says which it was.
        win32gui.Shell_NotifyIcon(win32gui.NIM_MODIFY,(hwnd,0,win32gui.NIF_INFO,win32con.WM_USER+20,icon,tip,text[:250],10000,title[:60],(win32gui.NIIF_INFO if ok else win32gui.NIIF_ERROR)|0x10))
        until=time.monotonic()+600
        while not done and time.monotonic()<until and turn==notify_turn200[0] and not notify_front200():
            win32gui.PumpWaitingMessages();time.sleep(.1)
    except Exception as error:log200('уведомление не показано: '+str(error))
    finally:
        if hwnd:
            for act in (lambda:win32gui.Shell_NotifyIcon(win32gui.NIM_DELETE,(hwnd,0)),lambda:win32gui.DestroyWindow(hwnd)):
                try:act()
                except Exception:pass
def notify200(params):
    """params: ok, title, text, seconds, toast and sound (the ticks of the settings), front (the page itself has the focus)."""
    ok=params.get('ok') is True;front=params.get('front') is True or notify_front200()
    toast=params.get('toast') is not False and not front
    # In front the sound is for a long writing only: the user has looked away from it.
    sound=params.get('sound') is not False and (not front or float(params.get('seconds') or 0)>=10)
    title=str(params.get('title') or ('Записано' if ok else 'Не записано'));text=str(params.get('text') or ' ')
    if toast:
        notify_turn200[0]+=1
        threading.Thread(target=notify_toast200,args=(ok,title,text,notify_turn200[0]),daemon=True).start()
    if sound:threading.Thread(target=notify_sound200,args=(ok,),daemon=True).start()
    return dict(toast=toast,sound=sound)
