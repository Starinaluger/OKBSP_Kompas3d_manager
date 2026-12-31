

# Data read from the drawings. A file with the same date and size is not opened in KOMPAS again.
def drawing_cache77(folder):
    file=storage/('drawings77-'+ident(str(folder).casefold())+'.json')
    try:
        saved=json.loads(file.read_text('utf8'))
        items=saved['items'] if saved.get('format')==1 else {}
    except (OSError,ValueError,KeyError,AttributeError):items={}
    return file,items if isinstance(items,dict) else {}
def show_drawing_progress130(stage,p):
    """The name of the drawing and what is read now, in the window, as show_scan_progress122 does for the models."""
    if native is None:return
    try:native.run_js(f'window.showDrawingProgress130?.({json.dumps(p.name,ensure_ascii=True)},{json.dumps(stage,ensure_ascii=True)})')
    except Exception:pass
def read_drawing77(p,docs,item):
    """Fill item from KOMPAS. Returns the part that may be cached, or None after an incomplete reading."""
    step=lambda stage:show_drawing_progress130(stage,p)
    step('открываю')
    with document(p,docs) as d:
        step('штамп и ТТ');fields=cdw_read(d)
        step('шероховатость');rough_=rough(d)
        step('местные знаки');locals_=local_marks35(d)
        step('форматы листов');formats=sheet_formats(d)
        step('масса в штампе');mass=stamp_mass(d)
        step('листы продолжения');continued=cdw_continued(d)
        step('выноски');leaders=leaders130(d)
        ticks=ticks200(d,props_by_id200(d))
        data=dict(fields=fields,rough=rough_,locals35=locals_,sheetFormat=formats,stampMass=mass,continued=continued,leaders130=leaders,src200=ticks)
        whole=not data['rough'].get('error') and data['locals35']['complete'] and leaders['complete'] and '?' not in data['sheetFormat']
        if item.pop('_dims200',False):
            step('привязки размеров')
            try:data['dimensions200']=dims_read200(d)
            except Exception as exc:data['dimensions200']={'error':str(exc)}
        step('ссылки на модели')
        try:data['links']=[str(x) for x in links(d) if x.suffix.lower() in ('.m3d','.a3d')]
        except Exception:data['links']=[];whole=False
        if p in docs and d.Changed:whole=False
    item.update(data)
    return data if whole and item['version'] and pathstat(p)==item['version'] else None
def drawing_cache_entry130(cache,p):
    saved=cache.get(str(p))
    if not isinstance(saved,dict):return {}
    data=saved.get('data')
    if not isinstance(data,dict) or not isinstance(data.get('fields'),dict):return {}
    return saved

def list_drawings77(known,docs,folder,params,offline):
    """With "budget" the answer comes after about a second, "rest" holds the keys that are still to be read."""
    file,cache=drawing_cache77(folder)
    keys=[k for k in params.get('keys',known) if k in known]
    deadline=time.monotonic()+1 if params.get('budget') else None
    out=[];rest=[];changed=False;done=0
    for key in keys:
        p=known[key]
        item=dict(key=key,file=p.name,version=pathstat(p))
        try:
            require(p.is_file() and p.suffix.lower()=='.cdw','Файл не найден')
            saved=drawing_cache_entry130(cache,p)
            if p not in docs and not params.get('fresh') and item['version'] and saved.get('version')==item['version']:
                item.update(saved['data'])
                # Read by an older version of the program: only the ticks are added, the sheet is not read again.
                if 'src200' not in item and not offline and not (done and deadline and time.monotonic()>deadline):
                    done+=1
                    with document(p,docs) as d:ticks=ticks200(d,props_by_id200(d))
                    if pathstat(p)==item['version']:
                        item['src200']=ticks;cache[str(p)]=dict(version=item['version'],data=dict(saved['data'],src200=ticks));changed=True
            else:
                if done and deadline and time.monotonic()>deadline:
                    rest.append(key);continue
                if offline:raise offline
                done+=1
                if params.get('dims200'):item['_dims200']=True
                data=read_drawing77(p,docs,item)
                if data:cache[str(p)]=dict(version=item['version'],data=data);changed=True
                elif cache.pop(str(p),None):changed=True
            if params.get('dims200') and 'dimensions200' not in item and p not in docs:
                # A cached table must not open KOMPAS just to fill the badge.
                try:
                    cached=dims200(dict(key=key,ready=True))
                    if cached.get('state')=='ready':item['dimensions200']=cached
                except (OSError,ValueError,RuntimeError):pass
            item['opened']=p in docs
            # The files the views were built from that are no longer there.
            item['lost200']=[x for x in item.get('links') or [] if not Path(x).is_file()]
            if p in docs and docs[p].Changed:item['lock']='Есть несохранённые правки в КОМПАСе. Сохраните и перечитайте.'
            elif not p.is_relative_to(folder) or p.resolve()!=p:item['lock']='Внешний файл защищён'
            elif not os.access(p,os.W_OK):item['lock']='Только чтение'
        except Exception as e:
            if e is offline:raise
            item['error']=str(e)
        out.append(item)
    if changed:
        for path in [x for x in cache if not Path(x).is_file()]:del cache[path]
        try:save_json(file,dict(format=1,items=cache))
        except OSError:pass
    return dict(items=out,rest=rest,order=list(known))

def cached_drawings130(known,folder):
    """The last data of every drawing from the cache, at once and without KOMPAS.
    Every item is "pending": the interface keeps it grey and locked until list_drawings77 confirms it."""
    _,cache=drawing_cache77(folder)
    # The links are read apart too (match43), so after a writing they are known sooner than the rest of the sheet.
    try:linked=json.loads((storage/('cdw43-'+ident(str(rootfile().parent))+'.json')).read_text('utf8'))
    except (OSError,ValueError):linked={}
    out=[]
    for key,p in known.items():
        item=dict(key=key,file=p.name,pending=True)
        saved=drawing_cache_entry130(cache,p)
        if saved:
            item.update(saved['data']);item['version']=saved.get('version')
            now=pathstat(p)
            if item['version']!=now:
                fresh=linked.get(str(p)) or {}
                if now and ':'.join(map(str,reversed(fresh.get('version') or [])))==now:item['links']=list(fresh.get('refs') or [])
                else:item['old200']=True   # the file is newer than its links: they are no reason for a remark
        item.update(key=key,file=p.name,pending=True)
        out.append(item)
    return dict(items=out,order=list(known),cached=sum(1 for x in out if 'fields' in x))
def current_mass200(key,p,folder,docs):
    # Do not advance row.version: the rest of the part has not been reread.
    rows=[r for r in snapshot['rows'] if key in r['docs'] and r.get('file')]
    if not any(r.get('version') and pathstat(Path(r['filename']))!=r['version'] for r in rows):return
    require(len({(r['file'],r.get('emb',0)) for r in rows})==1,'У чертежа несколько моделей или исполнений. Нажмите «Считать из КОМПАСа» и проверьте связь.')
    r=rows[0];part=Path(r['filename']);version=pathstat(part)
    require(not r['a'] and part==Path(snapshot['files'][r['file']]) and part.suffix.lower()=='.m3d' and version and part.resolve()==part and part.is_relative_to(folder),
            'Изменился файл модели. Нажмите «Считать из КОМПАСа» и проверьте массу.')
    require(part not in docs or not docs[part].Changed,'В детали есть несохранённые изменения. Сохраните её перед записью.')
    do200('уточняю массу · '+part.name)
    with document(p,docs) as d:
        require({v for v in links(d) if v.suffix.lower() in ('.m3d','.a3d')}=={part},'У чертежа другая или неоднозначная связь с моделью')
    with document(part,docs) as d:
        top=CastTo(d,'IKompasDocument3D').TopPart
        require(CastTo(top,'IEmbodimentsManager').CurrentEmbodimentIndex==r.get('emb',0),'В детали активно другое исполнение')
        mp=CastTo(top,'IMassInertiaParam7')
        require(mp.MassUnits==0 and mp.MassSettingMode==0,'Автоматическая сверка доступна для расчётной массы в граммах')
        grams=top.Mass
        require(isinstance(grams,(int,float)) and math.isfinite(grams) and grams>0,'Не удалось прочитать массу детали')
    require(pathstat(part)==version,'Деталь изменилась во время чтения')
    return dict(file=r['file'],emb=r.get('emb',0),grams=grams,version=version)

def mass_target200(key,folder):
    """Only one project part and one embodiment can be recalculated safely."""
    rows=[r for r in snapshot['rows'] if key in r['docs'] and r['file']]
    if len({(r['file'],r.get('emb'),r.get('version'),r.get('mass')) for r in rows})!=1:return
    r=rows[0];p=Path(r['filename'])
    if r['a'] or not r.get('mass') or p.suffix.lower()!='.m3d' or not p.is_relative_to(folder):return
    if not p.is_file() or p.resolve()!=p or pathstat(p)!=r.get('version') or p in opened():return
    return dict(file=r['file'],name=p.name,version=r['version'],emb=r.get('emb',0),grams=r['mass'])

def mass_recalc200(model,target):
    with writing(model) as d:
        top=CastTo(d,'IKompasDocument3D').TopPart
        require(CastTo(top,'IEmbodimentsManager').CurrentEmbodimentIndex==target['emb'],'Активно другое исполнение')
        mp=CastTo(top,'IMassInertiaParam7')
        require(mp.MassSettingMode==0 and mp.MassUnits==0,'Нужны автоматическая масса и единицы в граммах')
        mp.Calculate()
        require(abs(top.Mass-target['grams'])<=target['grams']*.01,'Изменилась масса. Обновите сборку')

def cdw_action(params):
    if params.get('cached'):
        known={key:Path(snapshot['files'][key]) for r in snapshot['rows'] for key in r['docs']}
        return cached_drawings130(known,project_base(rootfile()))
    offline=None
    try:connect()
    except ValueError as e:
        # Saved data of unchanged drawings can be shown without KOMPAS.
        if params.get('fresh') or any(k in params for k in ('searchReplace','inspectLinks','closeKeys','edits','renew')):raise
        offline=e
    docs={} if offline else opened()
    folder=project_base(rootfile())  # the whole folder of the project, as in apply_changes
    known={key:Path(snapshot['files'][key]) for r in snapshot['rows'] for key in r['docs']}
    specifications={key:Path(snapshot['files'][key]) for r in snapshot['rows'] for key in r.get('spw',[]) if key in snapshot['files']}
    if 'searchReplace' in params:return search_replacements(params['searchReplace'],known,specifications,docs,folder)
    if 'inspectLinks' in params:
        p=known[params['inspectLinks']]
        require(p.is_relative_to(folder) and p.resolve()==p,'Внешний чертёж защищён')
        with document(p,docs) as d:
            refs=links(d)
        models={x for x in refs if x.suffix.lower() in ('.a3d','.m3d')}
        specs={x for x in refs if x.suffix.lower()=='.spw'}
        errors=[]
        candidates={Path(snapshot['files'][key]) for row in snapshot['rows'] for key in row.get('spw',[]) if key in snapshot['files']}
        for spec in sorted(candidates-specs):
            if not spec.is_relative_to(folder) or spec.resolve()!=spec:continue
            try:
                with document(spec,docs) as d:
                    if p in links(d):specs.add(spec)
            except Exception:
                errors.append(spec.name)
        return dict(models=sorted(map(str,models)),specs=sorted(map(str,specs)),unread=errors)
    if params.get('renew'):return renew_drawings200(params['renew'],known,folder,params.get('skips'))
    if 'closeKeys' in params:return close_drawings(known,docs,params['closeKeys'],folder)
    if not params.get('edits'):return list_drawings77(known,docs,folder,params,offline)
    result=[]
    backup=newfolder(storage,'Резервные копии')
    saved={}
    for edit in params['edits']:
        key=edit['key']
        plans=edit.get('replacePlan')
        spec=plans is not None and key in specifications and key not in known
        p=(specifications if spec else known).get(key)
        started=form=massFailed=False
        model=None
        retry=edit.get('recalc200')
        try:
            require(p and p.is_relative_to(folder) and p.resolve()==p and p.suffix.lower()==('.spw' if spec else '.cdw'),'Внешний или недоступный файл')
            if plans is not None:require(key not in docs,'Закройте документ в КОМПАСе')
            if p in docs:
                require(not docs[p].Changed,'Есть несохранённые изменения в КОМПАСе. Сохраните и перечитайте.')
                require(edit.get('closeClean') and pathstat(p)==edit['version'],'Закройте чертёж в КОМПАСе')
                docs[p].Close(0)
                require(p not in opened(),'Окно чертежа осталось открытым')
            require(p.is_file() and os.access(p,os.W_OK) and pathstat(p)==edit['version'],'Файл изменён или защищён. Перечитайте чертежи.')
            patch=edit['patch'];ties=[k for k in edit.get('tie200') or [] if k=='mat' or k in DRAW_TIES200] if plans is None else [];tie=bool(ties);inside=[k for k in ties if k!='mat']
            masses=sorted({r['mass'] for r in snapshot['rows'] if key in r['docs'] and r['file'] and r.get('mass')})
            asm=any(r['a'] for r in snapshot['rows'] if key in r['docs'])
            fresh_mass=current_mass200(key,p,folder,opened()) if 'mass' in ties else None
            if fresh_mass:masses=[fresh_mass['grams']]
            require('mass' not in ties or masses,'В модели нет массы')
            if plans is not None:
                require(isinstance(plans,dict) and set(plans)==set(patch) and all(changes for changes in plans.values()),'Неверный план замены')
            require(p not in saved and (patch or tie) and all((k in (*stamp_fields,'tt','ra') or re.fullmatch(r'(stamp|text):\d+:\d+',k)) and isinstance(v,str) and len(v)<=50000 and '\0' not in v for k,v in patch.items()),'Некорректная правка')
            views=views_time200(p) if not spec and late_models200(p) else None
            dest=backup/p.relative_to(folder)
            dest.parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(p,dest)
            if retry is not None:
                require(len(params['edits'])==1 and 'mass' in ties and retry and retry==mass_target200(key,folder),'Обновите сборку и закройте файл детали')
                part=next(Path(r['filename']) for r in snapshot['rows'] if r['file']==retry['file'] and key in r['docs'])
                with document(p,{}) as d:
                    require({v for v in links(d) if v.suffix.lower() in ('.m3d','.a3d')}=={part},'У чертежа другая или неоднозначная связь с моделью')
                spare=backup/part.relative_to(folder)
                spare.parent.mkdir(parents=True,exist_ok=True)
                require(part not in opened() and pathstat(part)==retry['version'],'Деталь открыта или изменена')
                shutil.copy2(part,spare)
                model=part
                mass_recalc200(model,retry)
            with writing(p) as d:
                old=spw_read(d) if spec else cdw_read(d)
                if 'ra' in patch:old_marks35=local_marks35(d)
                started=True
                for k,v in patch.items():do200(do_text200(k,v))
                for k in ties:do200('возвращаю связь с моделью: '+DO_NAMES200.get(k,k))
                if plans is None:form=cdw_code200(d,patch,edit.get('form'),edit.get('spare'))
                else:apply_formatted_replacements(d,old,patch,plans,spec)
                # The text of the stamp first: writing it takes the tick off. A new text is worth keeping without the tick too.
                if 'mat' in patch and not ties and plans is None:
                    # A text typed in the stamp that is the material of the model follows it again; the look of the text stays as typed.
                    own={flat200(r['mat']).casefold() for r in snapshot['rows'] if key in r['docs'] and r['file'] and r.get('mat')}
                    if flat200(patch['mat']).casefold() in own and tie_mat200(d):
                        stamp_=d.LayoutSheets.Item(0).Stamp;cell_=stamp_.Text(stamp_fields['mat'])
                        if (cell_.Str or '')!=patch['mat']:cell_.Str=patch['mat'];stamp_.Update()
                if 'mat' in ties:require(tie_mat200(d) or patch or inside,'КОМПАС не вернул связь материала с моделью. Проверьте, что у модели задан материал')
                # An assembly drawing is rebuilt for minutes: its mass is written first, the tick comes after it.
                if 'mass' in ties and asm:
                    prop_=props_by_id200(d).get(TICKS200['mass'])
                    require(prop_ is not None and len(masses)==1 and CastTo(d,'IPropertyKeeper').SetPropertyValue(prop_,masses[0]/1000,False),'Масса не записана в чертёж')
            if inside:
                tie_file200(p,inside)
                if 'mass' in ties and not asm:
                    with writing(p) as d:CastTo(d,'IKompasDocument2D1').RebuildDocument()
                if 'mass' in ties:mass_again200(p,masses,not asm)
            with document(p,{}) as d:
                actual=spw_read(d) if spec else cdw_read(d)
                if 'ra' in patch:require(local_marks35(d)==old_marks35,'Набор местных обозначений изменился')
                continued=[] if spec else cdw_continued(d)
                stampMass='' if spec else stamp_mass(d)
                props_=props_by_id200(d);ticks={} if spec else ticks200(d,props_)
                values={k:get_prop200(CastTo(d,'IPropertyKeeper'),props_[TICKS200[k]])[1] for k in inside if TICKS200[k] in props_}
            wrong=tie_wrong200(values,ticks,actual,masses,inside)
            massFailed='mass' in ties and ('· масса' in wrong or (not wrong and mass_late200(stampMass,values.get('mass'))))
            require(not wrong,wrong)
            require('mass' not in ties or not mass_late200(stampMass,values.get('mass')),'В штампе осталась прежняя масса · '+stampMass)
            # The same for the name and the designation: the tick comes back by itself where the model gives this very text.
            again=[k for k in ('name','mark') if k in patch and k not in ties and ticks.get(k) is False] if plans is None and not spec else []
            if again and follow_tie200(p,again,{},ticks)[0]:
                now_,actual_,_=follow_ticks200(p,list(TICKS200))
                ticks={**ticks,**now_};actual=actual_
            wanted_={**old,**patch}
            if 'mass' in ties:wanted_.update({k:v for k,v in actual.items() if re.fullmatch(r'stamp:\d+:5',k)})
            require(same_fields200(actual,wanted_,form),'КОМПАС не подтвердил запись штампа, шероховатости или ТТ')
            if plans is None and any(k.endswith(':'+str(CODE_CELL200)) and v for k,v in patch.items()):code_place200(p,dest)
            if views and not ('mass' in ties and not asm):views_keep200(p,views)
            renewed={}
            if fresh_mass:
                part=Path(snapshot['files'][fresh_mass['file']])
                require(pathstat(part)==fresh_mass['version'] and (part not in docs or not docs[part].Changed),'Деталь изменилась во время записи')
                renewed['freshMass']=fresh_mass
                for r in snapshot['rows']:
                    if r['file']==fresh_mass['file'] and r.get('emb',0)==fresh_mass['emb']:r['mass']=fresh_mass['grams']
            if model:
                version=pathstat(model)
                renewed=dict(recalculated=dict(file=retry['file'],version=version))
                for r in snapshot['rows']:
                    if r['file']==retry['file']:r['version']=version
                saved[model]={'mass':['Пересчёт',str(retry['grams'])+' г']}
            saved[p]={k:[old.get(k,''),v] for k,v in patch.items()} or {'mat':[old.get('mat',''),old.get('mat','')]}
            result.append(dict(key=key,version=pathstat(p),fields=actual,continued=continued,stampMass=stampMass,src200=ticks,**renewed))
        except Exception as e:
            reason=str(e)
            for path in ([p] if started else [])+([model] if model else []):
                try:
                    require(path not in opened(),'Файл открыт')
                    shutil.copy2(backup/path.relative_to(folder),path)
                except Exception as er:
                    massFailed=False
                    reason+=' · Проверьте восстановление: '+str(er)+' · '+str(backup)
            result.append(dict(key=key,error=reason))
            if massFailed and retry is None:
                try:result[-1]['massRetry']=mass_target200(key,folder)
                except Exception:pass
            if '«Код проекта»' in reason and plans is None:result[-1]['form']=code_form200(dest,patch)
    if saved:
        try:record_step('Чертежи',folder,backup,saved,{}, {p.name:v for p,v in saved.items()})
        except Exception as e:return dict(items=result,warning='Не записана история: '+str(e)+' · '+str(backup))
        return dict(items=result,step=backup.name)
    return dict(items=result)
