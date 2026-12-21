


def apply_changes(params):
    global snapshot
    project_id=snapshot['project']
    require(project_id==current and projects.get(project_id) is snapshot,'Выберите вкладку проекта заново.')
    started_at=time.perf_counter()
    connect()
    root=rootfile()
    folder=project_base(root)
    require(params.get('stamp')==snapshot['stamp'] and params.get('root')==str(root),'Сборка изменилась. Обновите таблицу.')
    byid={r['uid']:r for r in snapshot['rows']}
    edits=defaultdict(dict)
    layerplans=defaultdict(list)
    renames={}
    density=known_densities() if any(ch['k']=='mat' for ch in params['changes']) else {}
    def protected(p):
        return not p.is_file() or p.resolve()!=p or not p.is_relative_to(folder) or p.suffix.lower() not in ('.m3d','.a3d')
    for ch in params['changes']:
        r=byid[ch['uid']]
        k=ch['k'];v=ch['value'].strip()
        label={'mat':'Материал','name':'Наименование','mark':'Обозначение','idx':'Имя файла','layer':'Слой','color':'Цвет','finish':'Оптика'}.get(k)
        require(label,'Неизвестное свойство: '+k)
        # Only the designation may be cleared.
        require(v or k=='mark',label+' · '+r['name']+'. Значение не может быть пустым.')
        require(len(v)<=250 and '\0' not in v,label+' · '+r['name']+'. Слишком длинное значение или недопустимый символ.')
        p=Path(r['filename'])
        require(r['file'] and p.is_file(),'Нет файла: '+r['name'])
        if k=='layer':
            require(r['parent']!=None,'Для главной сборки нет родительского слоя')
            parent=snapshot['rows'][r['parent']]
            container=Path(parent['filename'])
            require(parent['file'] and not protected(container),'Недоступна родительская сборка')
            layerplans[container].append((parent['emb'] or 0,r,v))
            continue
        require(not protected(p),'Внешний файл защищён: '+p.name)
        if k=='idx':
            require(not re.search(r'[<>:"/\\|?*\x00-\x1f]',v) and not v.endswith('.') and not v.startswith('.') and not v.lower().endswith(('.m3d','.a3d')),'Введите имя без расширения и недопустимых символов.')
            to=p.with_name(v+p.suffix)
            require(to!=p,'Этот файл уже имеет указанное имя. Обновите таблицу.')
            require(not to.is_reserved() and not to.exists() and (to not in renames.values() or renames.get(p)==to),'Файл уже существует: '+to.name)
            require(p not in renames or renames[p]==to,'Заданы разные имена одного файла.')
            renames[p]=to
            continue
        if k=='mat':require(not r['a'] and density.get(v,0)>0,'Нет плотности материала: '+v+'. Выберите материал из библиотеки или справочника.')
        if k=='finish':require(not r['a'] and re.fullmatch(r'(?:100|[0-9]{1,2})(?:,(?:100|[0-9]{1,2})){5}',v),'Проверьте оптические параметры')
        if k=='color':require(re.fullmatch(r'#[a-fA-F0-9]{6}',v),'Неверный цвет')
        dest=edits[p].setdefault(r['emb'] or 0,{})
        require(k not in dest or dest[k]==v,'Конфликт изменений: '+p.name)
        dest[k]=v
    rename_request=params.get('drawingRename')
    if rename_request:
        require(not params['changes'],'Примените изменения отдельно.')
        drawing,models,source,target=drawing_rename(rename_request,folder,snapshot['rows'],snapshot['files'])
        renames[source]=target
    affected=set(edits)|set(layerplans)|set(renames)
    require(affected,'Нет изменений')
    active=opened()
    refs={};hits=0
    if renames:
        refs,_,hits=dependency_index(folder,active)
        if rename_request and source!=drawing:
            require(source in refs.get(drawing,set()),'Индекс не подтвердил ссылку чертежа.')
        affected.update(f for f,targets in refs.items() if targets.intersection(renames))
    rows=snapshot['rows']
    for r in reversed(rows):
        if r['file'] and Path(r['filename']) in affected and r['parent']!=None:
            parent=Path(rows[r['parent']]['filename'])
            require(not protected(parent),'Сборка вне проекта: '+parent.name)
            affected.add(parent)
    oldpaths=set(affected)
    for p in affected:
        require(p.is_relative_to(folder) and p.resolve()==p and p.is_file(),'Недоступен '+p.name)
        require(not any(x.get('version') and x['version']!=pathstat(p) for x in rows if x['filename']==str(p)),'Файл изменён после считывания: '+p.name+'. Обновите таблицу.')
        if p in active:require(not active[p].Changed,'Сохраните открытый документ с несохранёнными правками: '+p.name)
    backup=newfolder(storage,'Резервные копии')
    for p in affected:
        dest=backup/p.relative_to(folder)
        dest.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(p,dest)
    (backup/'changes.json').write_text(json.dumps(dict(root=str(root),renamed={str(k):str(v) for k,v in renames.items()},changes=params['changes']),ensure_ascii=False),encoding='utf8')
    reopen=[(p,bool(d.ReadOnly)) for p,d in active.items() if p in affected]
    oldaliases=readaliases()
    created=[]
    started=False
    def after(p):return renames.get(p,p)
    def reopen_docs(success):
        for p,ro in reopen:
            target=after(p) if success else p
            if target not in opened():app.Documents.Open(str(target),True,ro if not success else False)
    try:
        for p,ro in reopen:
            require(not active[p].Changed,'Документ изменился: '+p.name)
            active[p].Close(0)
        require(not set(opened()).intersection(affected),'Закройте изменяемые файлы в КОМПАСе и повторите')
        started=True
        for p,q in renames.items():
            with q.open('xb') as out:
                created.append(q)
                with p.open('rb') as src:shutil.copyfileobj(src,out)
        actual_layers={};replaced=set()
        order=list(dict.fromkeys([Path(r['filename']) for r in reversed(rows) if r['file'] and Path(r['filename']) in affected]+sorted(affected)))
        for p in order:
            target=after(p)
            relevant=refs.get(p,set()).intersection(renames)
            if p in renames and not relevant and p not in edits and p not in layerplans and p.suffix.lower() in ('.m3d','.cdw'):
                continue
            with writing(target) as d:
                for old in relevant:
                    # Ancestors can already see the updated link through a rebuilt child.
                    # Always verify the saved link after reopening every affected document.
                    if old in links(d):
                        replaced.add(p)
                        CastTo(d,'IKompasDocument1').ReplaceExternalFilesNames(False,str(old),str(after(old)))
                if p.suffix.lower() not in ('.m3d','.a3d'):continue
                doc=CastTo(d,'IKompasDocument3D')
                start=CastTo(doc.TopPart,'IEmbodimentsManager').CurrentEmbodimentIndex
                for num,changes in edits.get(p,{}).items():
                    t=useemb(d,num)
                    if 'name' in changes:t.Name=changes['name']
                    if 'mark' in changes:t.Marking=changes['mark']
                    if 'mat' in changes:
                        m=changes['mat']
                        e=CastTo(t,'IEmbodimentsManager').CurrentEmbodiment
                        require(e.SetMaterial(m,density[m]) and e.Update(),'Материал не принят: '+p.name)
                    if 'color' in changes:
                        color=CastTo(t,'IColorParam7')
                        color.UseColor=0
                        color.Color=int.from_bytes(bytes.fromhex(changes['color'][1:]),'little')
                    if 'finish' in changes:
                        c=CastTo(t,'IColorParam7')
                        vals=[int(v) for v in changes['finish'].split(',')]
                        vals[-1]=100-vals[-1]
                        for k,v in zip(optKeys,vals):setattr(c,k,v/100)
                    if set(changes)-{'mat'}:t.Update()
                    checked_part=useemb(d,num)
                    actual=dict(finish=optical(checked_part) if "finish" in changes else "",name=checked_part.Name,mark=checked_part.Marking,mat=checked_part.Material,color=colorhex(checked_part))
                    require(all(str(actual[k] or '').casefold()==v.casefold() for k,v in changes.items()),'Свойство не принято: '+p.name)
                for num,r,v in layerplans.get(p,[]):
                    t=useemb(d,num)
                    n=layerid(d,v)
                    layer_hits=0
                    for i in range(t.Parts.Count):
                        c=CastTo(t.Parts.Item(i),'IPart7')
                        if Path(c.FileName or '') not in (Path(r['filename']),after(Path(r['filename']))):continue
                        if CastTo(c,'IEmbodimentsManager').CurrentEmbodimentIndex!=r['emb'] or bool(CastTo(c,'IFeature7').Excluded)!=r['excluded']:continue
                        if layerno(c)!=r['layer'] and layerno(c)!=str(n):continue
                        CastTo(c,'IModelObject1').LayerNumber=n
                        require(c.Update() and layerno(c)==str(n),'Ошибка смены слоя')
                        layer_hits+=1
                    require(layer_hits==r['qty'],'Состав изменился: '+r['name']+'. Проверьте вхождения.')
                    actual_layers[r['uid']]=str(n)
                useemb(d,start)
                require(doc.RebuildDocument(),'Не удалось перестроить '+p.name)
        for p in order:
            if any('finish' in patch for patch in edits.get(p,{}).values()):
                with document(after(p),{}) as probe:
                    for num,patch in edits[p].items():
                        if 'finish' in patch:require(optical(useemb(probe,num))==patch['finish'],'Проверка оптических свойств: '+p.name)
            if p.suffix.lower()=='.a3d' and p in replaced:
                with writing(after(p)) as d:
                    require(CastTo(d,'IKompasDocument3D').RebuildDocument(),'Ошибка перестроения '+p.name)
        for p in refs:
            if p==root or p not in affected or not refs[p].intersection(renames):continue
            with document(after(p),{}) as d:
                check=links(d)
                for old in refs[p].intersection(renames):
                    require(old not in check and after(old) in check,'Не подтверждена ссылка: '+p.name)
        for p in renames:
            dest=backup/'До переименования'/p.relative_to(folder)
            dest.parent.mkdir(parents=True,exist_ok=True)
            shutil.move(str(p),str(dest))
        if renames:
            aliases=oldaliases.copy()
            for p,q in renames.items():aliases[str(q)]=aliases.pop(str(p),p.stem)
            aliasFile.write_text(json.dumps(aliases,ensure_ascii=False),encoding='utf8')
        with document(after(root),{}) as d:
            if refs.get(root,set()).intersection(renames):
                check=links(d)
                for old in refs[root].intersection(renames):
                    require(old not in check and after(old) in check,'Не подтверждена ссылка: '+root.name)
            fresh=scan(d,after(root))
        if rename_request:
            with document(after(drawing),{}) as probe:
                require({p for p in links(probe) if p.suffix.lower() in ('.m3d','.a3d')}=={after(p) for p in models},'Изменились связи чертежа.')
            key=ident(str(after(drawing)).casefold())
            fresh['files'][key]=str(after(drawing))
            owners={after(Path(r['filename'])) for r in rows if rename_request['key'] in r['docs'] and r['file']}
            for r in fresh['rows']:
                if Path(r['filename']) in owners and key not in r['docs']:r['docs'].append(key)
            match43(fresh,True)
        newrows=fresh['rows']
        require(sum(x['total'] for x in newrows)==sum(x['total'] for x in rows),'Изменилось число вхождений')
        mapping={}
        for r in rows:
            if not r['file']:continue
            p=Path(r['filename'])
            check=edits.get(p,{}).get(r['emb'] or 0,{}).copy()
            if r['uid'] in actual_layers:check['layer']=actual_layers[r['uid']]
            check.pop('finish',None)
            if not check and p not in renames:continue
            matches=[x for x in newrows if Path(x['filename'])==after(p) and x['emb']==r['emb'] and x['excluded']==r['excluded'] and (r['parent']==None or (x['parent']!=None and Path(newrows[x['parent']]['filename'])==after(Path(rows[r['parent']]['filename']))))]
            require(any(all(str(x[k]).casefold()==v.casefold() for k,v in check.items()) for x in matches),'Проверка после записи не прошла: '+p.name+' · '+', '.join(k for k in check if not any(str(x[k]).casefold()==check[k].casefold() for x in matches)))
        for r,n in zip(rows,newrows):
            if after(Path(r['filename']))==Path(n['filename']) and r['emb']==n['emb']:mapping[r['uid']]=n['uid']
    except Exception as error:
        problems=[]
        if renames:aliasFile.write_text(json.dumps(oldaliases,ensure_ascii=False),encoding='utf8')
        for p in oldpaths if started else ():
            try:shutil.copy2(backup/p.relative_to(folder),p)
            except Exception:problems.append(p.name)
        for p in created:
            try:
                if p.exists():p.rename(backup/(uuid.uuid4().hex+'_'+p.name))
            except Exception:problems.append(p.name)
        reopen_docs(False)
        raise ValueError(str(error)+(' · Ошибка восстановления: '+', '.join(problems) if problems else ' · Операция отменена.')+' Резервная копия: '+str(backup))
    fresh['project']=project_id
    snapshot=fresh
    projects[project_id]=fresh
    warnings=[]
    try:keepstate()
    except Exception as e:warnings.append('Документы записаны. Не удалось сохранить снимок вкладки. '+str(e))
    try:reopen_docs(True)
    except Exception as e:warnings.append('Документы записаны. Не удалось повторно открыть документ в КОМПАСе. '+str(e))
    try:
        log=[dict(file=Path(byid[ch['uid']]['filename']).name,field=ch['k'],before=byid[ch['uid']].get(ch['k'],''),after=ch['value']) for ch in params['changes']]
        if rename_request:log.append(dict(file=source.name,field='idx',before=source.name,after=target.name))
        record_step('Переименование' if rename_request else 'Модели',folder,backup,oldpaths,renames,log,oldaliases)
    except Exception as e:warnings.append('История не записана. '+str(e))
    message=copy_notes(rows,fresh,mapping)
    if message:warnings.append(message)
    return dict(noteWarning=' · '.join(warnings),snapshot=fresh,backup=str(backup),count=len(affected),mapping=mapping,seconds=round(time.perf_counter()-started_at,1),hits=hits)
