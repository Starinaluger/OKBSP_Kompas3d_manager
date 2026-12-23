
# The row is edited on the SPW. KOMPAS may also save the files attached to the whole SPW.
spec_doc_plans200={}

def spec_doc_edit_file200(params):
    key=params.get('spw')
    require(any(key in r.get('spw',()) for r in snapshot['rows']),'Обновите список документов.')
    p=Path(snapshot['files'].get(key,''))
    folder=project_base(rootfile()).resolve()
    require(p.suffix.lower()=='.spw' and p.is_file() and p.resolve()==p and p.is_relative_to(folder),
        'Для правки нужна спецификация в папке проекта')
    require(pathstat(p)==params.get('version'),'СП изменилась. Откройте меню строки заново.')
    return p,folder

def spec_doc_objects200(d,visible=False):
    descs=CastTo(d,'IKompasDocument').SpecificationDescriptions
    for i in range(descs.Count or 0):
        sd=CastTo(descs.Item(i),'ISpecificationDescription')
        for o in (sd.Objects if visible else sd.BaseObjects) or ():
            if o.ObjectType==1:yield o

def spec_doc_row200(d,key):
    matches=[o for o in spec_doc_objects200(d) if int(o.Section or 0)==5 and str(o.UniqueMetaObjectKey or '')==key]
    require(len(matches)==1,'Строка «Документация» изменилась или найдена неоднозначно. Обновите лист.')
    return matches[0]

def spec_doc_attached200(o):
    a=o.AttachedDocuments
    return [(str(a.Item(i).Name or ''),bool(a.Item(i).FormatTransmit)) for i in range(a.Count if a else 0)]

def spec_doc_full_links200(d,p):
    a=CastTo(d,'ISpecificationDocument').AttachedDocuments
    return list(dict.fromkeys((p.parent/str(a.Item(i).Name)).resolve() for i in range(a.Count if a else 0) if a.Item(i).Name))

def spec_doc_state200(d,key):
    def read(o,visible):
        row=str(o.UniqueMetaObjectKey or '')
        cols=o.Columns
        fields=[]
        for n in range(1,8):
            col=cols.Column(n,1,0) if cols else None
            fields.append(str(col.Text.Str or '') if col else '')
        # KOMPAS may derive the edited row's format from its new attachment.
        # Visible objects can have a different key than their base and give different FormatTransmit flags.
        if visible:return row,int(o.Section or 0),fields[1:]
        return row,int(o.Section or 0),fields[1:] if row==key else fields,[p for p,_ in spec_doc_attached200(o)] if row!=key else []
    return [[read(o,v) for o in spec_doc_objects200(d,v)] for v in (False,True)]

def spec_doc_file_choice200(p,folder):
    p=p.resolve()
    require(p.suffix.lower() in SPEC_DOC_EXT200 and p.is_file(),'Выберите существующий CDW, SPW или PDF')
    key=ident(str(p).casefold())
    spec_doc_keys200[(snapshot['project'],key)]=p
    return dict(key=key,path=str(p),name=p.name,inProject=p.is_relative_to(folder))

def spec_doc_edit200(action,params):
    sid=snapshot['project']
    if action=='apply':
        plan=spec_doc_plans200.pop(sid,None)
        require(plan and plan['token']==params.get('token') and plan['stamp']==snapshot.get('stamp'),
            'Подтверждение устарело. Откройте меню строки заново.')
        return spec_doc_write200(plan)
    spw,folder=spec_doc_edit_file200(params)
    if action=='options':
        also=spec_doc_also200(spw,spec_doc_owner200(params['spw']),params.get('mark'))
        candidates,_,_=spec_doc_candidates200(spw,folder,[],params.get('mark'),None,also)
        # Подключение PDF пока отключено: в испытании КОМПАС зависал на AddDocument(pdf). Предпросмотр PDF работает.
        good=[p for p in candidates if p!=spw and p.suffix.lower()!='.pdf']
        rest=[p for p in projectfiles(folder) if p.suffix.lower() in ('.cdw','.spw') and p!=spw and p not in good
            and not {x.casefold() for x in p.relative_to(folder).parts[:-1]}&{'old','backup','trash','резервные копии'}]
        pick=lambda p,near:dict(spec_doc_file_choice200(p,folder),near=near,folder='' if p.parent==folder else str(p.parent.relative_to(folder)))
        return dict(files=[pick(p,True) for p in good]+[pick(p,False) for p in sorted(rest,key=lambda p:p.name.casefold())])
    if action=='pick':
        require(native is not None,'Выбор с диска доступен в окне менеджера')
        import webview
        paths=native.create_file_dialog(webview.OPEN_DIALOG,directory=str(spw.parent),allow_multiple=False,
            file_types=('Документы (*.cdw;*.spw)',))
        return dict(file=spec_doc_file_choice200(Path(paths[0]),folder) if paths else None)
    verb=params.get('verb')
    require(verb in ('add','replace','remove'),'Неизвестное действие')
    old=str(params.get('old') or '')
    target=spec_doc_keys200.get((sid,params.get('key'))) if verb!='remove' else None
    if verb!='remove':
        require(target is not None and target.is_file() and target!=spw,'Выберите другой документ')
        require(target.suffix.lower()!='.pdf','КОМПАС не подключает PDF к строке СП. Выберите чертёж CDW или спецификацию SPW.')
    connect()
    docs=opened()
    require(spw not in docs or not docs[spw].Changed,'В КОМПАСе есть несохранённые изменения СП')
    key=str(params.get('row') or '')
    require(key,'Строка не найдена')
    with document(spw,docs) as d:
        o=spec_doc_row200(d,key)
        links=spec_doc_attached200(o)
        own=format_rows200(d,sections=(5,))
        row=next(r for r in own if r['row_key']==key)
        if verb!='add':
            old=str((spw.parent/old).resolve())
            require(sum(str((spw.parent/p).resolve())==old for p,_ in links)==1,'Прежняя ссылка изменилась')
        if target is not None:
            require(all((spw.parent/p).resolve()!=target for p,_ in links),'Документ уже подключён')
    token=uuid.uuid4().hex
    spec_doc_plans200[sid]=dict(token=token,stamp=snapshot.get('stamp'),spw=params['spw'],version=params['version'],
        row=key,verb=verb,old=old,target=target,target_version=pathstat(target) if target else '',
        links=[(spw.parent/p).resolve() for p,_ in links],
        title=' · '.join(filter(None,(row['mark'],row['name']))))
    patterns=[p for p in map(spec_doc_name_pattern200,(row['mark'],*spec_doc_also200(spw,spec_doc_owner200(params['spw']),row['mark']))) if p]
    return dict(token=token,row=spec_doc_plans200[sid]['title'],before=str((spw.parent/old).resolve()) if old else '',
        after=str(target or ''),outside=bool(target and not target.is_relative_to(folder)),
        differs=bool(target and patterns and not any(p.match(target.stem) for p in patterns)))

def spec_doc_write200(plan):
    spw,folder=spec_doc_edit_file200(plan)
    target=plan['target']
    if target:require(pathstat(target)==plan['target_version'],'Подключаемый файл изменился. Выберите его заново.')
    connect()
    docs=opened()
    front=app.ActiveDocument
    front_path=Path(front.PathName) if front and front.PathName else None
    hide=app.HideMessage
    app.HideMessage=1
    previous_visible={}
    try:
        require(spw not in docs or not docs[spw].Changed,'В КОМПАСе есть несохранённые изменения СП')
        with document(spw,docs) as d:
            related=spec_doc_full_links200(d,spw)
            before=spec_doc_state200(d,plan['row'])
            require([(spw.parent/p).resolve() for p,_ in spec_doc_attached200(spec_doc_row200(d,plan['row']))]
                ==plan['links'],'Прежние ссылки изменились')
            require(not form_lost200(d,spw),'КОМПАС не нашёл бланк этой СП. Сохранение изменило бы бланк.')
        paths=list(dict.fromkeys([spw]+related))
        for p in paths:
            require(p.is_relative_to(folder) and p.is_file() and p.suffix.lower() in ('.spw','.a3d','.cdw','.m3d'),
                'Подключённый к СП документ отсутствует или находится вне проекта: '+str(p))
            require(p not in docs or not docs[p].Changed,'В КОМПАСе есть несохранённые изменения: '+p.name)
        backup=newfolder(storage,'Резервные копии')
        for p in paths:
            saved=backup/p.relative_to(folder)
            saved.parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(p,saved)
            require(filehash(saved)==filehash(p),'Файл меняется во время копирования: '+p.name)
        # Closing the clean SPW lets us reopen the saved file and verify what actually went to disk.
        if spw in docs:
            previous_visible[spw]=bool(docs[spw].Visible)
            docs[spw].Close(0)
        touched=False
        try:
            d=app.Documents.Open(str(spw),True,False)
            require(d and Path(d.PathName)==spw and not d.ReadOnly,'Не удалось открыть СП для записи')
            try:
                require(spec_doc_state200(d,plan['row'])==before and spec_doc_full_links200(d,spw)==related,
                    'При открытии КОМПАС обновил строки СП. Перечитайте документ.')
                o=spec_doc_row200(d,plan['row'])
                a=o.AttachedDocuments
                links=spec_doc_attached200(o)
                current=[(spw.parent/p).resolve() for p,_ in links]
                require(current==plan['links'],'Прежние ссылки изменились')
                touched=True
                transfer=False
                if plan['old']:
                    i=current.index(Path(plan['old']))
                    transfer=links[i][1]
                    fields=lambda obj:tuple(str(obj.Columns.Column(n,1,0).Text.Str or '') for n in (4,5))
                    text=fields(o)
                    printed=[v for v in spec_doc_objects200(d,True) if v.Section==5 and fields(v)==text]
                    if len(printed)==1:
                        transfer=next((flag for p,flag in spec_doc_attached200(printed[0])
                            if (spw.parent/p).resolve()==current[i]),transfer)
                    require(a.Item(i).Delete(),'КОМПАС не отключил документ')
                if target:
                    require(a.AddDocument(str(target),transfer if plan['old'] else False,False,''),
                        'КОМПАС не поддерживает подключение этого файла к строке')
                require(o.Update(),'КОМПАС не изменил строку')
                expected=spec_doc_attached200(o)
                kept=[p for p in current if str(p)!=plan['old']]
                actual=[(spw.parent/p).resolve() for p,_ in expected]
                intended=kept+([target] if target else [])
                require(sorted(actual)==sorted(intended),'Изменились другие ссылки строки')
                d.Save()
                require(not d.Changed,'Не удалось сохранить СП')
            finally:d.Close(0)
            verify=app.Documents.Open(str(spw),True,True)
            require(verify and Path(verify.PathName)==spw,'Не удалось повторно открыть СП')
            try:
                links=spec_doc_attached200(spec_doc_row200(verify,plan['row']))
                read_back=sorted((spw.parent/p).resolve() for p,_ in links)
                require(read_back==sorted(intended),'После открытия СП не совпали ссылки выбранной строки')
                require(spec_doc_state200(verify,plan['row'])==before,'После открытия СП изменились строки или позиции')
                require(spec_doc_full_links200(verify,spw)==related,'После открытия изменились общие ссылки СП')
            finally:verify.Close(0)
            changed=[p for p in paths if filehash(backup/p.relative_to(folder))!=filehash(p)]
            require(spw in changed,'Изменение не записалось в файл СП')
            record_step('Ссылки в документации СП',folder,backup,changed,{},[dict(file=spw.name,field='Документация',
                before=plan['old'],after=str(target or ''),row=plan['title'])])
        except Exception as error:
            if touched:raise put_back200(paths,backup,folder,error) from error
            raise
        spec_doc_rows_cache200.pop(spw,None)
        note=''
        try:new_versions200(changed)
        except Exception as e:note='Снимок вкладки не сохранён. '+str(e)
        return dict(backup=str(backup),note=note)
    finally:
        try:
            for p,visible in previous_visible.items():
                if p not in opened():app.Documents.Open(str(p),visible,False)
            to_front200(opened().get(front_path))
        finally:app.HideMessage=hide
