
# Перенос материала мышью из «Базы крепежа ОКБСП» в ячейку «Материал».
# База крепежа сама ведёт перетаскивание и шлёт POST /dropMaterial113 с экранными координатами курсора:
#   {"stage":"hover"|"drop"|"leave","x":..,"y":..,"material":{"name","color","finish","rho"}}
# Заголовки как у страницы: Origin http://127.0.0.1:49288 и X-Manager: 1.
# Сервер переводит экранные координаты в физические пиксели внутри окна и вызывает в странице materialDrop113.
def window_handle113():
    try:return int(native.native.Handle.ToInt64())
    except Exception:
        import win32gui
        return win32gui.FindWindow(None,'Менеджер проекта ОКБСП')
def drop_client113(hwnd,x,y):
    # Win32 and GetPhysicalCursorPos must use the same coordinate space.
    # WebView2 converts local physical pixels to CSS pixels using devicePixelRatio.
    import win32gui
    dpi=getattr(ctypes.windll.user32,'SetThreadDpiAwarenessContext',None)
    if dpi:
        dpi.argtypes=[ctypes.c_void_p]
        dpi.restype=ctypes.c_void_p
    previous=dpi(ctypes.c_void_p(-4)) if dpi else None
    try:
        left,top,right,bottom=win32gui.GetWindowRect(hwnd)
        if not win32gui.IsIconic(hwnd) and left<=x<right and top<=y<bottom:
            return win32gui.ScreenToClient(hwnd,(x,y))
    except win32gui.error:
        return None
    finally:
        if previous:dpi(ctypes.c_void_p(previous))

def material_drop113(params):
    import win32gui
    stage=params.get('stage')
    require(stage in ('hover','drop','leave'),'Неизвестный этап переноса')
    require(native is not None,'Перенос материала работает в окне менеджера, а не в браузере.')
    hwnd=window_handle113()
    require(hwnd,'Окно менеджера не найдено')
    if stage=='leave':
        native.run_js('materialDrop113({"stage":"leave"})')
        return dict(over=False)
    point=drop_client113(hwnd,int(params.get('x',0)),int(params.get('y',0)))
    if point is None:
        native.run_js('materialDrop113({"stage":"leave"})')
        return dict(over=False)
    cx,cy=point
    material=params.get('material') or {}
    require(isinstance(material,dict),'Нет данных материала')
    keep={k:material.get(k) for k in ('name','color','finish','rho')}
    require(stage=='hover' or (isinstance(keep['name'],str) and keep['name'].strip()),'У материала нет названия')
    # evaluate_js injects a global 'value' declaration that clashes with the table's constant.
    result=native.run_js('materialDrop113('+json.dumps(dict(stage=stage,x=cx,y=cy,material=keep),ensure_ascii=True)+')')
    require(isinstance(result,dict),'Таблица проекта не ответила на перенос материала')
    if stage=='drop' and result.get('ok'):
        try:win32gui.SetForegroundWindow(hwnd)
        except Exception:pass
    return dict(over=True,**result)
