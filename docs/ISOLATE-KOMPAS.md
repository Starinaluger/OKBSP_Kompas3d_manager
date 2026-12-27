# Изоляция деталей в КОМПАСе (отложено пользователем 2026-12-27)

Просьба: выделить детали, нажать кнопку или пункт меню, и КОМПАС откроет сборку в режиме изоляции. В программу пока ничего не подключено.

- API есть: `IInsulateManager` (КОМПАС v22 и новее), второй интерфейс документа сборки: `CastTo(doc,'IInsulateManager')`. `StartInsulateMode(объекты)`, `StopInsulateMode()`, `IsInsulateMode`, `AddInsulate`, `DeleteInsulate`, `IsInsulate(объект)`.
- Проверено на копии учебной сборки «Heat gun» в отдельном процессе КОМПАСа v23: работает для деталей главной сборки и для деталей внутри подсборки, документ не помечается изменённым.
- На скрытом документе `StartInsulateMode` возвращает False. `Visible` у документа только читается, а повторный `Documents.Open(путь,True,…)` скрытый документ не показывает. Помогает закрыть и открыть видимым. Перед закрытием проверять `Changed`. По той же причине `doc.Visible=True` в `open_for_edit` и `close_doc200` (03-kompas.py) должен падать на скрытом документе: проверить.
- `InsulateObjects` вернул пустой список и при включённом режиме. Проверять по `IsInsulate`.
- Осталось: адрес `/isolate200` (20-operation.py и 23-http.py), кнопка в `toolSet200.tree`, пункт в меню строки и в `menuGroups200`, скрытый документ, проверка на копии проекта.

## Черновик серверной части

Функции поиска компонентов и включения проверены, `isolate200(params)` целиком не запускалась.

```python
# «Изолировать в КОМПАСе» (the user, 2026-12-27): the chosen rows alone are seen in the assembly of the project, as by the command of
# КОМПАС itself. IInsulateManager (v22 and later) is a second interface of the assembly document. Only the view changes, nothing is
# written: the document is not marked as edited by it.
def isolate_find200(top,folder,rows,uids):
    """[(row, its components in the open assembly)]. The way of a row is walked from the top; every instance is taken."""
    want=[r for r in rows if r['uid'] in uids];need={}
    for r in want:
        while r is not None and r['id'] not in need:need[r['id']]=r;r=rows[r['parent']] if r['parent'] is not None else None
    found={r['id']:[] for r in want}
    def walk(x,owner,row):
        kids=[r for r in need.values() if r['parent']==row['id']]
        if not kids:return
        parts=x.Parts
        for i in range(parts.Count):
            sub=CastTo(parts.Item(i),'IPart7');raw=prop(sub,'FileName') or ''
            file=Path(raw).name.casefold() if raw else 'локальный компонент'
            near=[r for r in kids if Path(r['filename']).name.casefold()==file and (prop(sub,'Marking') or '')==r['mark'] and (prop(sub,'Name') or (Path(raw).stem if raw and not raw.startswith('>') else 'Без имени'))==r['name']]
            if len(near)>1:
                # Rows that differ in the execution, the colour or the layer only.
                try:emb=CastTo(sub,'IEmbodimentsManager').CurrentEmbodimentIndex
                except Exception:emb=None
                off=bool(CastTo(sub,'IFeature7').Excluded)
                near=[r for r in near if r['emb']==emb and r['excluded']==off] or near
                near=[r for r in near if r['layer']==layerno(sub) and r['color']==colorhex(sub)] or near
            for r in near[:1]:
                if r['id'] in found:found[r['id']].append(sub)
                walk(sub,owner,r)
    walk(top,folder,rows[0])
    return [(r,found[r['id']]) for r in want]
def isolate_on200(doc,objects):
    import pythoncom
    from win32com.client import VARIANT
    try:mgr=CastTo(doc,'IInsulateManager')
    except Exception:raise ValueError('Эта версия КОМПАСа не умеет изолировать по команде программы: нужна v22 или новее.')
    if mgr.IsInsulateMode:mgr.StopInsulateMode()
    if objects:
        ok=mgr.StartInsulateMode(VARIANT(pythoncom.VT_ARRAY|pythoncom.VT_DISPATCH,[x._oleobj_ for x in objects]))
        require(ok and mgr.IsInsulateMode,'КОМПАС не включил изоляцию. Завершите в нём текущую команду и повторите.')
def isolate200(params):
    root=rootfile()
    if params.get('stop'):
        connect();doc=opened().get(root)
        require(doc,'Сборка проекта не открыта в КОМПАСе.')
        isolate_on200(doc,[]);kompas_front200()
        return dict(text='Изоляция снята · '+root.name)
    rows=snapshot['rows'];uids=set(params.get('uids') or ())
    want=[r for r in rows if r['uid'] in uids and r['parent'] is not None]
    require(want,'Выделите детали или подсборки внутри главной сборки.')
    seen=[r for r in want if not r['excluded']]
    require(seen,'Выделенные компоненты исключены из расчёта, КОМПАС их не показывает.')
    doc=open_for_edit(root)
    found=isolate_find200(CastTo(doc,'IKompasDocument3D').TopPart,root.parent,rows,{r['uid'] for r in seen})
    objects=[x for _,xs in found for x in xs];lost=[r['name'] for r,xs in found if not xs]
    require(objects,'В открытой сборке нет выделенных компонентов. Нажмите «Обновить» и повторите.')
    isolate_on200(doc,objects);kompas_front200()
    return dict(text='Изолировано в КОМПАСе · компонентов '+str(len(objects))+(' · не найдено: '+', '.join(lost[:3])+(' и ещё '+str(len(lost)-3) if len(lost)>3 else '') if lost else '')+(' · исключённых пропущено '+str(len(want)-len(seen)) if len(want)>len(seen) else ''))
```
