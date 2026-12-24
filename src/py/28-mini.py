# «Структура» in a window of its own over КОМПАС (the user's request of 2026-12-24): the same page of the manager with ?small=<project>
# in its address. What it hides and how the two windows tell each other about a writing: 98-small200.js.
mini_window200=None
def mini_action200(params):
    global mini_window200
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
    if mini_window200:mini_window200.destroy()
