
# Перенос материала мышью из «Базы крепежа ОКБСП» в ячейку «Материал».
# База крепежа сама ведёт перетаскивание и шлёт POST /dropMaterial113 с экранными координатами курсора:
#   {"stage":"hover"|"drop"|"leave","x":..,"y":..,"material":{"name","color","finish","rho"}}
# Заголовки как у страницы: Origin http://127.0.0.1:49288 и X-Manager: 1.
# Сервер переводит координаты в точки окна и вызывает в странице materialDrop113 (10-material-drop.js).
def window_handle113():
    try:return int(native.native.Handle.ToInt64())
    except Exception:
        import win32gui
        return win32gui.FindWindow(None,'Менеджер проекта ОКБСП')
def material_drop113(params):
    import win32gui,win32con
    stage=params.get('stage')
    require(stage in ('hover','drop','leave'),'Неизвестный этап переноса')
    require(native is not None,'Перенос материала работает в окне менеджера, а не в браузере.')
    hwnd=window_handle113()
    require(hwnd,'Окно менеджера не найдено')
    if stage=='leave':
        native.evaluate_js('materialDrop113({"stage":"leave"})')
        return dict(over=False)
    x,y=int(params.get('x',0)),int(params.get('y',0))
    # Only the manager's own window under the cursor counts, not a window above it.
    under=win32gui.WindowFromPoint((x,y))
    if not under or win32gui.GetAncestor(under,win32con.GA_ROOT)!=hwnd:
        native.evaluate_js('materialDrop113({"stage":"leave"})')
        return dict(over=False)
    cx,cy=win32gui.ScreenToClient(hwnd,(x,y))
    material=params.get('material') or {}
    require(isinstance(material,dict),'Нет данных материала')
    keep={k:material.get(k) for k in ('name','color','finish','rho')}
    require(stage=='hover' or (isinstance(keep['name'],str) and keep['name'].strip()),'У материала нет названия')
    result=native.evaluate_js('materialDrop113('+json.dumps(dict(stage=stage,x=cx,y=cy,material=keep),ensure_ascii=True)+')')
    if stage=='drop' and result and result.get('ok'):
        try:win32gui.SetForegroundWindow(hwnd)
        except Exception:pass
    return dict(over=True,**(result or {}))
