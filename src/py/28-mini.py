# «Структура» in a window of its own over КОМПАС (the user's request of 2026-12-24): the same page of the manager with ?small=<project>
# in its address. What it hides and how the two windows tell each other about a writing: 98-small200.js.
viewer_windows200={}
def viewer_action200(params):
    from urllib.parse import urlencode
    sid=params.get('sid')
    existing=viewer_windows200.get(sid)
    if params['action']=='closeViewer':
        if existing:existing.destroy()
        return {}
    require(native is not None and sid in projects,'Откройте проект в программе')
    row=int(params.get('row',0))
    address=url+'/?'+urlencode({'viewer':sid,'row':row})
    if existing:
        existing.restore()
        existing.show()
        existing.run_js('window.seekViewer200?.('+str(row)+')')
        return {}
    import webview
    window=webview.create_window('Просмотр · ОКБСП',address,width=1200,height=800,
                                 min_size=(800,500),background_color='#151B1A')
    viewer_windows200[sid]=window
    window.events.shown+=lambda:(tint_window131(window),place_window130(window,'viewer'))
    window.events.closing+=lambda:save_place130(window,'viewer')
    def closed():
        if viewer_windows200.get(sid) is window:viewer_windows200.pop(sid,None)
    window.events.closed+=closed
    return {}

mini_window200=None
def mini_action200(params):
    global mini_window200
    if params.get("action") in ("viewer","closeViewer"):return viewer_action200(params)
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
    for window in list(viewer_windows200.values()):window.destroy()
    if mini_window200:mini_window200.destroy()
