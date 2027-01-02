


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
    edits=defaultdict(dict);calculated={}
    refused200={}
    layerplans=defaultdict(list)
    positionplans=defaultdict(dict)
    noted={}
    renames={};replaced200={}
    density=known_densities() if any(ch['k']=='mat' for ch in params['changes']) else {}
    def protected(p):
        return not p.is_file() or p.resolve()!=p or not p.is_relative_to(folder) or p.suffix.lower() not in ('.m3d','.a3d')
    for ch in params['changes']:
        r=byid[ch['uid']]
        k=ch['k'];v=ch['value'].strip()
        label={'mat':'Материал','name':'Наименование','mark':'Обозначение','idx':'Имя файла','layer':'Слой','color':'Цвет','finish':'Оптика','section130':'Раздел спецификации','virtualMass46':'Масса, г','note200':'Примечание','tie200':'Связь с моделью','spec200':'Строка в спецификации'}.get(k)
        require(label,'Неизвестное свойство: '+k)
        # Only the designation may be cleared.
        require(v or k in ('mark','note200'),label+' · '+r['name']+'. Значение не может быть пустым.')
        require(len(v)<=250 and '\0' not in v,label+' · '+r['name']+'. Слишком длинное значение или недопустимый символ.')
        p=Path(r['filename'])
        virtual=r.get('virtual46',False)
        if k in ('section130','note200','tie200','spec200') or virtual and k in ('name','mark','virtualMass46'):
            if k=='section130':require(v in EDIT_SECTIONS130.values(),'Неизвестный раздел спецификации')
            if k=='tie200':require(r['file'] and not virtual and set(v.split(','))<={'name','mark'},'Связь с моделью бывает у имени и обозначения детали в сборке')
            if k=='spec200':require(v in ('0','1'),'Строка в спецификации: да или нет')
            if k=='virtualMass46':require(re.fullmatch(r'[0-9]+(?:[.,][0-9]+)?',v) and 0<=float(v.replace(',','.'))<1e8,'Проверьте массу')
            require(r['parent'] is not None,'Нужна родительская сборка')
            parent=snapshot['rows'][r['parent']]
            container=Path(parent['filename'])
            require(parent['file'] and not protected(container),'Недоступна родительская сборка')
            patch=positionplans[container].setdefault((parent['emb'] or 0,r['uid']),{})
            require(k not in patch or patch[k]==v,'Конфликт изменений: '+r['name'])
            patch[k]=v
            # The SPW of the assembly takes a note, a section or a text of a virtual item when it is opened after the writing.
            if k!='virtualMass46':noted.setdefault(parent['uid'],{})
            if k=='note200':noted[parent['uid']][r['uid']]=v
            continue
        require(k!='virtualMass46','Масса задаётся виртуальной позиции')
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
            require(not to.is_reserved(),'Имя недопустимо: '+to.name)
            if to.exists():
                require((r['uid']+':'+k) in (params.get('replaceNames') or ()),'Имя занято: '+to.name+'. Отметьте замену файла.')
                require(not any(Path(x['filename'])==to for x in snapshot['rows'] if x.get('file')),'Файл с этим именем используется в проекте: '+to.name)
                require(all(Path(f)!=to for f in (snapshot.get('files') or {}).values()),'Файл с этим именем известен проекту: '+to.name)
                replaced200[to]=p
            else:
                require(to not in renames.values() or renames.get(p)==to,'Файл уже существует: '+to.name)
            require(p not in renames or renames[p]==to,'Заданы разные имена одного файла.')
            renames[p]=to
            continue
        if k=='mat':require(not r['a'] and density.get(v,0)>0,'Нет плотности материала: '+v+'. Выберите материал из библиотеки или справочника.')
        if k=='finish':require(not r['a'] and re.fullmatch(r'(?:100|[0-9]{1,2})(?:,(?:100|[0-9]{1,2})){5}',v),'Проверьте оптические параметры')
        if k=='color':require(re.fullmatch(r'#[a-fA-F0-9]{6}',v),'Неверный цвет')
        dest=edits[p].setdefault(r['emb'] or 0,{})
        require(k not in dest or dest[k]==v,'Конфликт изменений: '+p.name)
        dest[k]=v
        # One rule wherever the text was typed (the card, the table, the sheet of a specification): the specifications of all
        # the assemblies the part stands in take it too.
        if k in ('name','mark'):
            for uid in holders200(snapshot['rows'],r['filename']):noted.setdefault(uid,{})
    rename_request=params.get('drawingRename')
    if rename_request:
        require(not params['changes'],'Примените изменения отдельно.')
        drawing,models,source,target=drawing_rename(rename_request,folder,snapshot['rows'],snapshot['files'])
        renames[source]=target
        if rename_request.get('replace') and target.exists():replaced200[target]=source
    affected=set(edits)|set(layerplans)|set(positionplans)|set(renames)
    require(affected,'Нет изменений')
    named={p:x for p,x in edits.items() if any({'name','mark','mat'}.intersection(v) for v in x.values())}
    # The stamps typed by hand on a sheet: {key of the drawing or of the SPW: {'1': the name, '2': the designation, '3': the material}}.
    typed=params.get('typed200') or {}
    require(all(key in snapshot['files'] and set(cells)<={'1','2','3'} and all(isinstance(v,str) and len(v)<=250 and '\0' not in v for v in cells.values()) for key,cells in typed.items()),'Некорректная правка штампа')
    active=opened()
    # The documents that carry the same text are looked at before anything is written.
    papers=papers200(snapshot['rows'],snapshot['files'],named,noted,typed)
    busy=papers_busy200(papers,folder,active);strict=not params.get('partial200')
    require(not strict or not busy,PAPERS200+'; '.join(p.name+' — '+x for p,x in sorted(busy.items()))+'. Ничего не записано.')
    # What the graph expects, to be compared with what the writing has really changed.
    try:plan200=touch200(snapshot,folder,params['changes']);before200=versions_all200(snapshot)
    except Exception as error:plan200=None;log200('  граф не построен: '+str(error))
    refs={};hits=0;unread=[]
    if renames:
        lap200('поиск ссылок')
        table={Path(r['filename']) for r in snapshot['rows'] if r['file']}|{Path(f) for f in snapshot['files'].values()}
        # Only the files the graph marks as written (touch200) and the renamed ones are indexed.
        scope=({Path(x['file']) for x in plan200['files'] if x['act']=='write'}|set(renames)) if plan200 else set()
        refs,unread,hits=dependency_index(folder,active,wanted={p.name for p in renames},needed=scope or table)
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
    lap200('резервная копия')
    backup=newfolder(storage,'Резервные копии')
    for p in affected|{p for p in papers if p.is_relative_to(folder)}:
        lap200('копирование',p)
        dest=backup/p.relative_to(folder)
        dest.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(p,dest)
    (backup/'changes.json').write_text(json.dumps(dict(root=str(root),renamed={str(k):str(v) for k,v in renames.items()},changes=params['changes']),ensure_ascii=False),encoding='utf8')
    reopen=[(p,bool(d.ReadOnly)) for p,d in active.items() if p in affected or p in papers and p not in busy and p.is_relative_to(folder)]
    oldaliases=readaliases()
    created=[]
    started=False
    lap200('программа');lap_plan200(affected|{p for p in papers if p.is_relative_to(folder)})
    def after(p):return renames.get(p,p)
    def reopen_docs(success):
        for p,ro in reopen:
            target=after(p) if success else p
            now=opened().get(target)
            if now is None:app.Documents.Open(str(target),True,ro if not success else False)
            elif not now.Visible:now.Visible=True
    try:
        for p,ro in reopen:
            require(not active[p].Changed,'Документ изменился: '+p.name)
            active[p].Close(0)
        require(not set(opened()).intersection(affected),'Закройте изменяемые файлы в КОМПАСе и повторите')
        writing_note200(backup,folder,renames)
        started=True
        for to,p in replaced200.items():
            do200('файл с занятым именем уходит в резервную копию: '+to.name)
            dest=backup/'Заменённые'/to.relative_to(folder)
            dest.parent.mkdir(parents=True,exist_ok=True)
            shutil.move(str(to),str(dest))
        for p,q in renames.items():
            do200('копия под новым именем: '+p.name+' → '+q.name)
            with q.open('xb') as out:
                created.append(q)
                with p.open('rb') as src:shutil.copyfileobj(src,out)
        actual_layers={};actual_positions={};replaced=set();nested=[]
        order=list(dict.fromkeys([Path(r['filename']) for r in reversed(rows) if r['file'] and Path(r['filename']) in affected]+sorted(affected)))
        for p in order:
            target=after(p)
            relevant=refs.get(p,set()).intersection(renames)
            if p in renames and not relevant and p not in edits and p not in layerplans and p.suffix.lower() in ('.m3d','.cdw'):
                continue
            # ReplaceExternalFilesNames takes effect on reopening. Otherwise the component still
            # supplies the previous text and setting Name/Marking breaks its source flags.
            split=p.suffix.lower()=='.a3d' and any(f in named for f in relevant)
            def replace_refs(d):
                for old in relevant:
                    if old not in links(d):continue
                    replaced.add(p)
                    do200('ссылка: '+old.name+' → '+after(old).name)
                    CastTo(d,'IKompasDocument1').ReplaceExternalFilesNames(False,str(old),str(after(old)))
            if split:
                with writing(target) as d:replace_refs(d)
            with writing(target) as d:
                if not split:replace_refs(d)
                if p.suffix.lower()=='.cdw' and relevant.intersection(links(d)):nested.append(p)
                if p.suffix.lower() not in ('.m3d','.a3d'):continue
                doc=CastTo(d,'IKompasDocument3D')
                start=CastTo(doc.TopPart,'IEmbodimentsManager').CurrentEmbodimentIndex
                for num,changes in edits.get(p,{}).items():
                    t=useemb(d,num)
                    for k,v in changes.items():do200(do_text200(k,v))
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
                    if p.suffix.lower()=='.m3d' and {'name','mark','mat'}.intersection(changes):
                        grams=auto_mass200(checked_part)
                        if grams:calculated[p,num]=(target,grams)
                    actual=dict(finish=optical(checked_part) if "finish" in changes else "",name=checked_part.Name,mark=checked_part.Marking,mat=checked_part.Material,color=colorhex(checked_part))
                    require(all(str(actual[k] or '').casefold()==v.casefold() for k,v in changes.items()),'Свойство не принято: '+p.name)
                for num,r,v in layerplans.get(p,[]):
                    t=useemb(d,num)
                    n=layerid(d,v)
                    do200('слой → '+str(v)+' · '+r['name'])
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
                # The model is the base (the user's rule of 2026-12-24): the new text is written in its file only. A component with a copy
                # of its own in the assembly does not hear of it, so its link to the model is put back here. Only when КОМПАС refuses
                # that is the text written by hand, and the user is told.
                # The rebuild first: a new section would otherwise fix the former name.
                renamed200=defaultdict(dict)
                for r in rows:
                    if not r['file'] or r['parent'] is None:continue
                    parent=rows[r['parent']]
                    if Path(parent['filename'])!=p or not parent['file']:continue
                    text={k:v for k,v in edits.get(Path(r['filename']),{}).get(r['emb'] or 0,{}).items() if k in ('name','mark')}
                    if not text:continue
                    # The other property is linked again too, when nothing is seen to change by it.
                    same=[k for k in ('name','mark') if k not in text and (r.get('src200') or {}).get(k) is False and r[k] and (r.get('own200') or {}).get(k)==r[k]]
                    renamed200[parent['emb'] or 0][Path(r['filename']),r['emb'] or 0]=(text,same)
                if renamed200:lap200('перестроение',target);require(doc.RebuildDocument(),'Не удалось перестроить '+p.name);lap200('правка',target)
                props=props_by_id200(d) if renamed200 else {}
                for num,models in renamed200.items():
                    for c in components46(useemb(d,num)):
                        origin=Path(c.FileName or '')
                        text=next((v for (f,e),v in models.items() if origin in (f,after(f)) and e==CastTo(c,'IEmbodimentsManager').CurrentEmbodimentIndex),None)
                        if not text:continue
                        text,same=text
                        do200('имя и обозначение берутся из модели · '+origin.stem)
                        # An excluded component does not tell its ticks: nothing to put back there.
                        if not CastTo(c,'IFeature7').Excluded:tie200(c,props,[*text,*same],[k for k,v in text.items() if not v])
                        if all((c.Name if k=='name' else c.Marking)==v for k,v in text.items()):continue
                        if 'name' in text:c.Name=text['name']
                        if 'mark' in text:c.Marking=text['mark']
                        require(c.Update(),'КОМПАС не принял наименование или обозначение в сборке: '+origin.name)
                for (num,uid),patch in positionplans.get(p,{}).items():
                    r=byid[uid]
                    t=useemb(d,num)
                    section=next((n for n,label in EDIT_SECTIONS130.items() if label==patch.get('section130')),None)
                    model_path=Path(r['filename'])
                    edits_for_model=edits.get(model_path,{}).get(r['emb'] or 0,{})
                    layer=actual_layers.get(r['uid'],r['layer'])
                    items=[]
                    for c in components46(t):
                        filename=c.FileName or ''
                        if r['file']:
                            if Path(filename) not in (model_path,after(model_path)):continue
                        elif filename!=r['filename']:continue
                        if CastTo(c,'IEmbodimentsManager').CurrentEmbodimentIndex!=r['emb'] or bool(CastTo(c,'IFeature7').Excluded)!=r['excluded']:continue
                        if layerno(c)!=layer:continue
                        if (c.Name or (r['name'] if r.get('noName200') else '')) not in (r['name'],edits_for_model.get('name')) or c.Marking not in (r['mark'],edits_for_model.get('mark')):continue
                        items.append(c)
                    require(len(items)==r['qty'],'Не найдены вхождения позиции: '+r['name'])
                    for k,v in patch.items():
                        if k in DO_NAMES200:do200(do_text200(k,v)+' · '+r['name'])
                        elif k=='tie200' and v:do200('возвращаю связь с моделью · '+r['name'])
                        elif k=='spec200':do200(('включаю в спецификацию' if v=='1' else 'убираю из спецификации')+' · '+r['name'])
                    # «Создавать объекты спецификации»: on before the rest, the section and the note need the row; off after it.
                    if patch.get('spec200')=='1':
                        spec_flag200(items,True,r['name'])
                        if set(patch)-{'spec200','tie200'}:require(doc.RebuildDocument(),'Не удалось перестроить '+p.name)
                    sd=CastTo(d,'IKompasDocument').SpecificationDescriptions.Active
                    require(sd or section is None,'В сборке нет описания спецификации')
                    # The note of a usual component is its property; КОМПАС takes it into the row by itself.
                    alone=set(patch)<={'tie200','spec200'} or 'note200' in patch and set(patch)<={'note200','tie200','spec200'} and all(x.CreateSpcObjects for x in items)
                    related=[sd.GetSpecificationObjectsForGeom(x,0,0) or () for x in items] if sd and not alone else []
                    fallback=not any(related) and r.get('virtual46') and section is not None
                    if not fallback and (any(related) or section is not None):
                        require(all(len(objects)==1 for objects in related),'Неоднозначная связь со спецификацией: '+r['name'])
                    objects={obj.Reference:obj for group in related for obj in group}
                    selected={x.Reference for x in items}
                    others={x.Reference for x in components46(t)}-selected
                    new_name=patch.get('name',r['name'])
                    new_mark=patch.get('mark',r['mark'])
                    # A new section pins the name and the designation of the component in the assembly. What followed the model
                    # before follows it again, and so does what the user has asked for.
                    props=props_by_id200(d) if r['file'] and (section is not None or 'tie200' in patch) else {}
                    linked=[[k for k,on in ticks200(x,props,('name','mark')).items() if on] for x in items] if section is not None and props else [[]]*len(items)
                    for obj in objects.values():
                        require(not any(g.Reference in others for g in sequence46(obj.Geometry)),
                                'Объект спецификации связан с другими вхождениями: '+r['name'])
                        require(section is None or obj.Section==section or obj.SetSection(section) and obj.Update() and obj.Section==section,
                                'КОМПАС не изменил раздел: '+r['name'])
                    if {'name','mark','virtualMass46'}.intersection(patch):
                        for x in items:
                            require(x.IsLocal and not CastTo(x,'IFeature7').ResultBodies,'Компонент перестал быть виртуальной позицией')
                            x.Name=new_name
                            x.Marking=new_mark
                            if 'virtualMass46' in patch:
                                mass=CastTo(x,'IMassInertiaParam7')
                                require(mass.MassUnits==0,'Проверьте единицы массы в документе')
                                mass.MassSettingMode=1
                                mass.ManualMass=float(patch['virtualMass46'].replace(',','.'))
                            require(x.Update(),'Не удалось изменить виртуальную позицию')
                        for obj in objects.values():
                            if all(x.CreateSpcObjects for x in items):continue
                            for i in range(obj.Columns.Count):
                                column=obj.Columns.Item(i)
                                if column.ColumnType==4 and 'mark' in patch:column.Text.Str=new_mark
                                if column.ColumnType==5 and 'name' in patch:column.Text.Str=new_name
                            require(obj.Update(),'Не удалось изменить строку спецификации')
                    if 'note200' in patch:note_write200(d,items,objects.values(),patch['note200'],r['name'])
                    if fallback:
                        section46(d,items,new_name,new_mark,r['qty'],section)
                    asked=patch.get('tie200','').split(',') if patch.get('tie200') else []
                    for x,keys in zip(items,linked):
                        left=set(tie200(x,props,list(dict.fromkeys(keys+asked)))).intersection(asked) if keys or asked else ()
                        # Many links at once: the component КОМПАС refuses keeps its text and is named, the others are written.
                        if left and params.get('tieSoft200'):refused200.setdefault(uid,set()).update(left);continue
                        require(not left,'КОМПАС не вернул связь с моделью: '+r['name']+'. Проверьте, вписано ли '+' и '.join({'name':'наименование','mark':'обозначение'}[k] for k in sorted(left))+' в файле детали')
                    if patch.get('spec200')=='0':spec_flag200(items,False,r['name'])
                    actual_positions[uid]=patch
                useemb(d,start);lap200('перестроение',target)
                require(doc.RebuildDocument(),'Не удалось перестроить '+p.name)
        # A drawing of an assembly keeps the parts inside of it too. КОМПАС does not replace them by hand: they are renewed from the
        # assembly when the drawing is rebuilt, or when it is opened in a window, as the names in the stamp are. The rebuild without a
        # window is the faster of the two (91 s against 113 s for a big drawing); the window is left for a drawing it did not help.
        if nested:
            hide=app.HideMessage;app.HideMessage=1
            try:
                for p in nested:
                    target=after(p);log_file200(target,'обновляю ссылки')
                    for shown in (False,True):
                        d=open_sure200(target,shown,False)
                        try:
                            require(not d.ReadOnly,'Только чтение: '+target.name)
                            lap200('перестроение',target)
                            if set(renames).intersection(links(d)):CastTo(d,'IKompasDocument2D1').RebuildDocument()
                            if not shown and set(renames).intersection(links(d)):continue
                            lap200('сохранение',target);d.Save();require(not d.Changed,'Не удалось сохранить '+target.name)
                            break
                        finally:lap200('закрытие',target);d.Close(0);lap200('программа')
            finally:app.HideMessage=hide
        for p in order:
            if any('finish' in patch for patch in edits.get(p,{}).values()):
                with document(after(p),{}) as probe:
                    for num,patch in edits[p].items():
                        if 'finish' in patch:require(optical(useemb(probe,num))==patch['finish'],'Проверка оптических свойств: '+p.name)
        # The saved files are asked for their links, children first. An assembly that still holds the former name is written once more:
        # it used to be done for every one of them.
        def stale200(p):
            with document(after(p),{}) as d:check=links(d)
            return check,any(old in check or after(old) not in check for old in refs[p].intersection(renames))
        for p in [x for x in order if x in refs]+[x for x in refs if x not in order]:
            if p not in affected or not refs[p].intersection(renames) or p==root and p not in replaced:continue
            check,bad=stale200(p)
            if bad and p.suffix.lower()=='.a3d':
                log_file200(after(p),'ссылка прежняя, пишу ещё раз')
                with writing(after(p)) as d:
                    require(CastTo(d,'IKompasDocument3D').RebuildDocument(),'Ошибка перестроения '+p.name)
                check,bad=stale200(p)
            # The links of the head assembly are confirmed below, when the table is read from it.
            if p!=root:
                for old in refs[p].intersection(renames):
                    require(old not in check and after(old) in check,'Не подтверждена ссылка: '+p.name)
        for p in renames:
            do200('прежний файл уходит в резервную копию: '+p.name)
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
            lap200('чтение проекта',after(root));fresh=scan(d,after(root))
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
        do200('сверяю записанное с таблицей, строк: '+str(len(newrows)))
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
            require(any(all(str(x[k]).casefold()==v.casefold() for k,v in check.items()) for x in matches),'Проверка после записи не прошла: '+p.name+' · '+', '.join({'name':'наименование','mark':'обозначение','mat':'материал','color':'цвет','layer':'слой'}.get(k,k) for k in check if not any(str(x[k]).casefold()==check[k].casefold() for x in matches)))
        torn200=torn_after200(newrows,{(after(Path(r['filename'])),r['emb'] or 0):[k for k in ('name','mark') if k in edits.get(Path(r['filename']),{}).get(r['emb'] or 0,{})] for r in rows if r['file']})
        for r,n in zip(rows,newrows):
            if after(Path(r['filename']))==Path(n['filename']) and r['emb']==n['emb']:mapping[r['uid']]=n['uid']
        for uid,patch in actual_positions.items():
            row=byid[uid]
            parent=rows[row['parent']]
            source=Path(row['filename'])
            candidates=[x for x in newrows if x['parent'] is not None
                        and x['filename']==str(after(source)) and x['emb']==row['emb']
                        and x['excluded']==row['excluded']
                        and newrows[x['parent']]['filename']==str(after(Path(parent['filename'])))
                        and newrows[x['parent']]['emb']==parent['emb']]
            expected={k:patch[k] for k in ('name','mark','section130') if k in patch}
            wanted_mass=patch.get('virtualMass46')
            require(any(all(x.get(k)==v for k,v in expected.items()) and all((x.get('src200') or {}).get(k) for k in filter(None,patch.get('tie200','').split(',')) if k not in refused200.get(uid,())) and
                        ('spec200' not in patch or bool(x.get('noSpec200'))==(patch['spec200']=='0')) and
                        (wanted_mass is None or x.get('mass') is not None and same46([x['mass']],[float(wanted_mass.replace(',','.'))]))
                        for x in candidates),'Свойства позиции не прошли проверку после сохранения: '+row['name'])
        # The specifications and the stamps belong to the same writing: when one of them fails, the models come back too.
        synced=set();followed=[];paper_notes=torn200+['КОМПАС не вернул связь с моделью, текст прежний: '+Path(byid[u]['filename']).name+' в сборке '+Path(rows[byid[u]['parent']]['filename']).name for u in refused200]+[f'Поз. {byid[u]["pos130"]} убрана из спецификации, выноска на сборочном чертеже могла остаться: '+byid[u]['name'] for u,x in actual_positions.items() if x.get('spec200')=='0' and byid[u].get('pos130') and rows[byid[u]['parent']].get('docs')]
        # The files that are still the ones the table was read from. A SPW that is saved writes its assembly too.
        same={p for p,v in {Path(r['filename']):r.get('version') for r in newrows if r['file']}.items() if v and pathstat(p)==v}
        if noted:
            # Match the refreshed specification by the new text and position, keeping the old
            # uid to find the user's pending note even when a file has just been renamed.
            fresh_uid={r['uid']:r for r in newrows}
            note_rows=[]
            for old in rows:
                now=fresh_uid.get(mapping.get(old['uid'],old['uid']))
                note_rows.append(dict(old,**{k:now.get(k) for k in ('name','mark','pos130')}) if now else old)
            synced,notices=sync_notes200(noted,note_rows,snapshot['files'],folder,backup,strict)
            paper_notes+=notices
        if named or typed:
            stamped,followed,notices=follow_names200(named,rows,snapshot['files'],folder,backup,typed,strict,drawing_masses200(rows,calculated))
            synced|=stamped;paper_notes+=notices
        for r in newrows:
            if r.get('version') and Path(r['filename']) in synced&same:r['version']=pathstat(Path(r['filename']))
    except Exception as error:
        problems=[]
        if renames:aliasFile.write_text(json.dumps(oldaliases,ensure_ascii=False),encoding='utf8')
        if started:
            log200('  запись не прошла, возвращаю файлы: '+str(error))
            lap200('откат')
            problems+=back200(backup,folder,created)
            # A file that did not come back is offered again when the project is opened.
            if not problems:writing_done200(backup)
        try:reopen_docs(False)
        except Exception as again:log200('  не открыт снова: '+str(again))
        raise ValueError(str(error)+(' · Ошибка восстановления: '+', '.join(problems) if problems else ' · Операция отменена.')+' Резервная копия: '+str(backup))
    writing_done200(backup);lap200('завершение')
    if plan200:
        missed=unforeseen200(plan200,before200,affected|set(papers)|synced)
        if missed:log200('  граф не предвидел: '+', '.join(missed))
    fresh['project']=project_id
    snapshot=fresh
    projects[project_id]=fresh
    warnings=['КОМПАС не открыл файл, ссылки в нём не проверены: '+x for x in unread]+paper_notes
    try:keepstate()
    except Exception as e:warnings.append('Документы записаны. Не удалось сохранить снимок вкладки. '+str(e))
    try:reopen_docs(True)
    except Exception as e:warnings.append('Документы записаны. Не удалось повторно открыть документ в КОМПАСе. '+str(e))
    step=''
    try:
        log=[dict(file=Path(byid[ch['uid']]['filename']).name,field=ch['k'],before=ch.get('old','') if ch['k'] in ('note200','spec200') else byid[ch['uid']].get(ch['k'],''),after=ch['value']) for ch in params['changes']]
        if rename_request:log.append(dict(file=source.name,field='idx',before=source.name,after=target.name))
        for to in replaced200:log.append(dict(file=to.name,field='replaced',before=str(to),after='Резервная копия'))
        record_step('Переименование' if rename_request else 'Модели',folder,backup,oldpaths|synced,renames,log,oldaliases);step=backup.name
    except Exception as e:warnings.append('История не записана. '+str(e))
    try:datasheet_moved200(rows,fresh,mapping)
    except Exception as e:warnings.append('Привязки PDF не перенесены на новое имя. '+str(e))
    message=copy_notes(rows,fresh,mapping)
    if message:warnings.append(message)
    # Explicit PDF request in the review window uses only documents saved by this operation.
    changed={after(path) for path in oldpaths|synced}
    sheets={key for r in newrows for key in (r.get('spw') or []) if Path(fresh['files'].get(key,'')) in changed}
    return dict(step=step,followed=followed,updatedSpecs=sorted(sheets),noteWarning=' · '.join(warnings),snapshot=fresh,backup=str(backup),count=len(affected),mapping=mapping,seconds=round(time.perf_counter()-started_at,1),hits=hits)
