def remove_component(params):
    from collections import Counter
    global snapshot
    connect()
    root=rootfile()
    folder=root.parent
    rows=snapshot['rows']
    require(params.get('stamp')==snapshot['stamp'] and params.get('root')==str(root),'Сборка изменилась. Обновите проект.')
    row=next((x for x in rows if x['uid']==params.get('uid')),None)
    # A component without its own file (a virtual position «>…», a PLib part or a lost model) is found by name inside the assembly and is not moved anywhere.
    local=bool(row and not row['file'] and str(row.get('filename','')).startswith('>'))
    lib=bool(row and not row['file'] and not local)
    require(row and row['parent'] is not None and (row['file'] or local or lib),'Выберите строку внутри сборки.')
    parent=rows[row['parent']]
    owner=Path(parent['filename'])
    model=None if (local or lib) else Path(row['filename'])
    require(local or lib or (model!=root and model!=owner and model.is_file() and model.resolve()==model),'Модель недоступна.')
    require(parent['file'] and owner.suffix.lower()=='.a3d' and owner.is_relative_to(folder) and owner.resolve()==owner,'Родительская сборка вне папки проекта.')
    require(row['qty']==params.get('qty'),'Количество изменилось. Обновите проект.')
    chain=[]
    a=parent
    while True:
        p=Path(a['filename'])
        require(p.is_file() and p.resolve()==p and a.get('version')==pathstat(p),'Изменился файл '+p.name+'. Обновите проект.')
        chain.append(p)
        if a['parent'] is None:break
        a=rows[a['parent']]
    require(local or lib or pathstat(model)==row.get('version'),'Изменился файл модели. Обновите проект.')
    active=opened()
    reopen=[(p,bool(active[p].ReadOnly)) for p in reversed(chain) if p in active]
    for p,ro in reopen:
        require(not active[p].Changed,'Сохраните изменения в КОМПАСе и обновите проект: '+p.name)
    require(owner not in active or not active[owner].ReadOnly,'Родительская сборка открыта только для чтения.')
    backup=newfolder(storage,'Резервные копии')
    original=backup/owner.name
    shutil.copy2(owner,original)
    save_json(backup/'changes.json',dict(root=str(root),owner=str(owner),removed=row['filename'],qty=row['qty']))
    def signature(r):
        return (Path(r['filename']),r['name'],r['mark'],r['emb'],r['excluded'],r['layer'],r['color'],r['mat'])
    def direct(state):
        return Counter(signature(r) for r in state['rows'] if r['parent']==0 for _ in range(r['qty']))
    def expected_root(state):
        result=Counter()
        for r in state['rows']:
            if r['parent'] is None:continue
            a=state['rows'][r['parent']]
            if Path(a['filename'])==owner and a['emb']==parent['emb']:
                result[signature(r)]+=r['qty']
        return result
    expected=expected_root(snapshot)
    require(expected[signature(row)]>0,'Строка не найдена.')
    expected.pop(signature(row))
    previous=snapshot
    touched=False
    try:
        for p,ro in reopen:
            require(not active[p].Changed,'Документ изменён: '+p.name)
            active[p].Close(0)
        require(not set(chain).intersection(opened()),'Закройте сборки в КОМПАСе и повторите.')
        require(pathstat(owner)==parent['version'],'Файл изменился после чтения.')
        with writing(owner) as d:
            top=CastTo(d,'IKompasDocument3D').TopPart
            require(CastTo(top,'IEmbodimentsManager').CurrentEmbodimentIndex==(parent['emb'] or 0),'Активно другое исполнение родительской сборки.')
            before=direct(scan(d,owner))
            require(before[signature(row)]==row['qty'],'Нельзя однозначно определить вхождения. Обновите сборку.')
            before.pop(signature(row))
            def candidates():
                parts=top.Parts
                result=[]
                for i in range(parts.Count):
                    x=CastTo(parts.Item(i),'IPart7')
                    raw=prop(x,'FileName') or ''
                    if local or lib:
                        if raw!=row['filename']:continue
                    elif (owner.parent/raw)!=model:continue
                    try:emb=CastTo(x,'IEmbodimentsManager').CurrentEmbodimentIndex
                    except Exception:emb=None
                    sig=(Path(row['filename']) if (local or lib) else model,prop(x,'Name') or ('Без имени' if (local or lib) else model.stem),prop(x,'Marking') or '',emb,bool(CastTo(x,'IFeature7').Excluded),layerno(x),colorhex(x),prop(x,'Material') or '')
                    if sig==signature(row):result.append(x)
                return result
            for n in range(row['qty'],0,-1):
                matches=candidates()
                require(len(matches)==n,'Изменилось количество или свойства вхождений.')
                require(CastTo(d,'IKompasDocument1').Delete(matches[-1]),'КОМПАС не разрешил удалить вхождение.')
            require(CastTo(d,'IKompasDocument3D').RebuildDocument(),'Не удалось перестроить родительскую сборку.')
            require(direct(scan(d,owner))==before,'Затронуты другие позиции. Операция отменена.')
            touched=True
        with document(owner,{}) as d:
            require(direct(scan(d,owner))==before,'Ошибка проверки сохранённой сборки.')
        with document(root,{}) as d:fresh=scan(d,root)
        require(expected_root(fresh)==expected,'Состав сборки после удаления не прошёл проверку.')
        snapshot=fresh
        snapshot['project']=current
        keepstate()
    except Exception as e:
        snapshot=previous
        projects[current]=previous
        if touched:
            try:shutil.copy2(original,owner)
            except Exception as rollback:raise ValueError('Не удалось вернуть сборку. Резерв: '+str(original)+' · '+str(rollback)) from e
        raise ValueError(str(e)+' Резерв: '+str(original)) from e
    finally:
        for p,ro in reopen:
            if p not in opened():app.Documents.Open(str(p),True,ro)
    reason=''
    dest=''
    try:
        if local:reason='Виртуальная позиция: своего файла нет.'
        elif lib:reason='У позиции нет собственного файла в проекте.'
        elif not model.is_relative_to(folder):reason='Файл за пределами проекта.'
        elif any(Path(x['filename'])==model for x in fresh['rows']):reason='Модель ещё входит в изделие.'
        elif any(Path(x['filename'])==model for sid,s in projects.items() if sid!=current for x in s['rows']):reason='Модель есть в другой вкладке.'
        elif model in opened():reason='Файл открыт в КОМПАСе.'
        else:
            report=audit()
            rel=str(model.relative_to(folder))
            candidate=next((r for r in report['rows'] if r['file']==rel),None)
            if report['errors'] or not candidate:reason='Не удалось подтвердить отсутствие ссылок.'
            elif candidate['status']:reason=candidate['status']
            elif pathstat(model)!=row['version'] or model in opened():reason='Файл изменён или открыт.'
            else:
                target=newfolder(folder,'Trash')
                save_json(target/'manager.json',[rel])
                relocate([(model,target/rel)])
                dest=str(target/rel)
    except Exception as e:reason='Проверка или перенос не завершены. '+str(e)
    return dict(snapshot=snapshot,backup=str(original),reason=reason,dest=dest)


def trash(ids):
    if not ids:raise ValueError('Не выбраны файлы')
    update()
    test=audit()
    allowed={r['id']:r['file'] for r in test['rows'] if not r['status']}
    if set(ids)-allowed.keys():raise ValueError('Состав или зависимости изменились. Обновите список.')
    folder=rootfile().parent
    dest=newfolder(folder,'Trash')
    items=[allowed[i] for i in set(ids)]
    journal=dest/'manager.json'
    journal.write_text(json.dumps(items,ensure_ascii=False),encoding='utf8')
    relocate([(folder/x,dest/x) for x in items])
    return dict(folder=str(dest),count=len(items))
def restore():
    folder=rootfile().parent
    root=folder/'Trash'
    if root.resolve()!=root:raise ValueError('Путь Trash изменён')
    for file in sorted(root.glob('*/manager.json'),key=lambda f:f.stat().st_mtime_ns,reverse=True):
        if file.resolve()!=file:continue
        rels=json.loads(file.read_text(encoding='utf8'))
        pairs=[]
        for rel in rels:
            src=file.parent/rel
            target=folder/rel
            if not src.is_relative_to(file.parent) or not target.is_relative_to(folder) or src.suffix.lower() not in ('.m3d','.a3d') or src.resolve()!=src or target.resolve()!=target:raise ValueError('Проверьте журнал перемещения')
            pairs.append((src,target))
        if not pairs or not any(a.is_file() for a,b in pairs):continue
        if not all(a.is_file() and not b.exists() for a,b in pairs):raise ValueError('Невозможно восстановить без перезаписи. Проверьте '+str(file.parent))
        relocate(pairs)
        return dict(count=len(pairs),folder=str(folder))
    raise ValueError('Нет перемещений для восстановления')
