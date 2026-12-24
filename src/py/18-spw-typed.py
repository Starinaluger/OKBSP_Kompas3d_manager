# «Лист регистрации изменений»: cells that nobody has typed into yet. КОМПАС never draws a text that a program puts into such a cell
# through the API, only what comes from its own editing of the sheet (docs/SOLUTIONS.md). So a КОМПАС of our own, a separate process
# without a window on the screen, opens the file, enters the editing and gets one space that does not break for every cell.
# After that the cells are written through the API like the others. The КОМПАС of the user takes no part in it.
CHANGE_X200=(20,30,42,54,66,78,93,133,173,189,205)
PAGE_VIEW200=33751  # «Отображать оформление»

def kompas_pids200():
    out=subprocess.run(['tasklist','/FI','IMAGENAME eq KOMPAS.Exe','/FO','CSV','/NH'],capture_output=True,text=True,encoding='cp866',creationflags=0x08000000).stdout
    return {int(l.split('","')[1]) for l in out.splitlines() if l.startswith('"')}

def main_window200(own):
    # Without the type library pywin32 has called the method already.
    h=own.ksGetHWindow
    return h() if callable(h) else h

def change_cells200(d,keys):
    """Of these cells of the last sheet the ones without any text."""
    stamp=stamp_sheet200(d,0).Stamp
    return [k for k in keys if not stamp.Text(int(k)).Str]

def change_type200(own,d,keys):
    import ctypes,win32api,win32con,win32gui,win32process
    from ctypes import wintypes
    class Info(ctypes.Structure):
        _fields_=[('size',wintypes.DWORD),('flags',wintypes.DWORD)]+[(n,wintypes.HWND) for n in ('active','focus','capture','menu','move','caret')]+[('rect',wintypes.RECT)]
    post=win32api.PostMessage
    main=main_window200(own)
    # To the right of every screen: a hidden window takes no input, at -32000 КОМПАС does not lay its sheets out.
    aside=win32api.GetSystemMetrics(win32con.SM_XVIRTUALSCREEN)+win32api.GetSystemMetrics(win32con.SM_CXVIRTUALSCREEN)+100
    if win32gui.IsIconic(main) or win32gui.GetWindowPlacement(main)[1]==win32con.SW_SHOWMAXIMIZED:win32gui.ShowWindow(main,win32con.SW_SHOWNOACTIVATE)
    win32gui.SetWindowPos(main,0,aside,0,1700,1300,win32con.SWP_NOACTIVATE|win32con.SWP_NOZORDER)
    d.Active=True
    if not d.Application.IsKompasCommandCheck(PAGE_VIEW200):d.Application.ExecuteKompasCommand(PAGE_VIEW200,False)
    def view():
        found=[]
        def look(h,_):
            if win32gui.GetClassName(h)=='View' and win32gui.IsWindowVisible(h):
                a,b,c,e=win32gui.GetWindowRect(h);found.append(((c-a)*(e-b),h))
        win32gui.EnumChildWindows(main,look,None)
        return max(found)[1] if found else 0
    def wait(ask,seconds=6):
        end=time.monotonic()+seconds
        while time.monotonic()<end:
            r=ask()
            if r:return r
            time.sleep(.1)
        return None
    time.sleep(.6)
    h=wait(view);require(h,'окно листа не найдено')
    def click(w,x,y,double=False):
        at=win32api.MAKELONG(int(x),int(y))
        post(w,win32con.WM_MOUSEMOVE,0,at);post(w,win32con.WM_LBUTTONDOWN,1,at);post(w,win32con.WM_LBUTTONUP,0,at)
        if double:post(w,win32con.WM_LBUTTONDBLCLK,1,at);post(w,win32con.WM_LBUTTONUP,0,at)
    # The registration sheet is the last one: at the very bottom it fills the window.
    for _ in range(4*d.LayoutSheets.Count):post(h,win32con.WM_KEYDOWN,win32con.VK_NEXT,1);post(h,win32con.WM_KEYUP,win32con.VK_NEXT,1)
    time.sleep(.6)
    _,_,w,b=win32gui.GetClientRect(h)
    thread=win32process.GetWindowThreadProcessId(h)[0]
    def field():
        i=Info();i.size=ctypes.sizeof(i);ctypes.windll.user32.GetGUIThreadInfo(thread,ctypes.byref(i))
        return i.caret if i.caret and i.caret!=h else 0
    # A panel of any width stands at the left, so the table is looked for from right to left. Its field covers the whole table,
    # 185 × 272 mm; the narrow column beside it and other sheets have fields of another shape.
    edit=k=0
    for part in (.72,.62,.8,.52,.42):
        click(h,w*part,b/2,True)
        edit=wait(field,2)
        if edit:
            _,_,fw,fh=win32gui.GetClientRect(edit)
            k=fw/185
            if k and abs(fh/k-272)<3:break
            click(h,2,2);wait(lambda:not field());edit=0
    require(edit,'лист регистрации не открылся для правки')
    for key in keys:
        n=int(key)-10000;row,col=n//10,n%10
        click(edit,((CHANGE_X200[col]+CHANGE_X200[col+1])/2-20)*k,(44+(row-1)*8+4-5)*k)
        post(edit,win32con.WM_CHAR,0xA0,1)
    time.sleep(.3)
    # A click beside the table ends the editing and keeps the texts.
    click(h,2,2)
    require(wait(lambda:not field()),'правка листа не закрылась')

def change_open200(spw,keys):
    """Makes the empty cells of the registration sheet of a closed file writable. The caller has the backup."""
    import win32api,win32con,win32process,win32com.client
    from win32com.client import gencache
    before=kompas_pids200()
    # Windows can hand out a КОМПАС that runs already, once for each kind of call. That one is let go of, untouched.
    for _ in range(4):
        own=win32com.client.DispatchEx('Kompas.Application.5')
        pid=win32process.GetWindowThreadProcessId(main_window200(own))[1]
        if pid not in before:break
        own=None
    require(own is not None,'отдельный КОМПАС не запустился')
    try:
        own7=gencache.EnsureDispatch(own.ksGetApplication7);own7.HideMessage=1;own7.Visible=True
        d=own7.Documents.Open(str(spw),True,False)
        require(d and Path(d.PathName)==Path(spw) and not d.ReadOnly,'файл не открылся для записи')
        change_type200(own,d,keys)
        left=change_cells200(d,keys)
        require(not left,'графы не приняты: '+', '.join(stamp_title200(k) for k in left))
        d.Save();require(not d.Changed,'файл не сохранён')
        d.Close(0)
    finally:
        try:
            for i in range(own7.Documents.Count-1,-1,-1):own7.Documents.Item(i).Close(0)
            own7.Quit()
        except Exception:pass
        d=own7=own=None
        for _ in range(20):
            if pid not in kompas_pids200():break
            time.sleep(.5)
        else:
            # Only the process that was started here.
            try:win32api.TerminateProcess(win32api.OpenProcess(win32con.PROCESS_TERMINATE,False,pid),1)
            except Exception:pass
