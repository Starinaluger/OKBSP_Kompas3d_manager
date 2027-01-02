

def components46(t):
    return [CastTo(t.Parts.Item(i),'IPart7') for i in range(t.Parts.Count)]
def sequence46(x):
    return [] if x is None else list(x) if isinstance(x,(list,tuple)) else [x]
def same46(a,b):
    return len(a)==len(b) and all(math.isclose(x,y,abs_tol=1e-5,rel_tol=1e-7) for x,y in zip(a,b))
def geometry46(t):
    box=t.GetGabarit(False,False)
    require(box and box[0],'Не удалось определить габариты')
    return list(box[1:])+[t.Mass]
def use46(top,want,path):
    """Makes the execution want active in the open document. Returns the one that was active; None without executions."""
    try:
        mgr=CastTo(top,'IEmbodimentsManager');now=mgr.CurrentEmbodimentIndex
    except Exception:return None
    if now==want:return now
    ok=False
    try:ok=bool(mgr.SetCurrentEmbodiment(want)) and CastTo(top,'IEmbodimentsManager').CurrentEmbodimentIndex==want
    except Exception:pass
    require(ok,f'В «{path.name}» не удалось включить исполнение {want}, которое стоит в нашей сборке. Откройте файл в КОМПАСе, сделайте его активным и сохраните')
    return now
# Not copied: КОМПАС fills them itself, or they are set separately (name, mark, material).
SKIP46={'наименование','обозначение','масса','материал','раздел спецификации','позиция'}
def get_prop200(keeper,p):
    """(read, value, tick). The tick is «Источник» of КОМПАС: True — the value comes from the model, False — typed by hand, None — unknown."""
    # The out parameters of GetPropertyValue come back in a tuple; the form of the call depends on the COM wrapper.
    for args in ((p,True),(p,None,True,None),(p,None,True)):
        try:got=keeper.GetPropertyValue(*args)
        except Exception:continue
        if isinstance(got,tuple):return bool(got[0]),got[1],bool(got[2]) if len(got)>2 and got[2] is not None else None
        return True,got,None
    return False,None,None
def get_prop46(keeper,p):return get_prop200(keeper,p)[:2]
# The properties with a tick, by their numbers in КОМПАС.
TICKS200={'mark':4.0,'name':5.0,'mass':8.0,'mat':9.0}
def ticks200(x,props,keys=TICKS200):
    """{property: tick} of a component of an assembly or of a drawing. Unreadable ones are left out."""
    out={}
    try:keeper=CastTo(x,'IPropertyKeeper')
    except Exception:return out
    for k in keys:
        p=props.get(TICKS200[k])
        if p is None:continue
        try:ok,_,tick=get_prop200(keeper,p)
        except Exception:continue
        if ok and tick is not None:out[k]=tick
    return out
def tie200(x,props,keys,empty=()):
    """Gives the name or the designation of a component back to its model: an empty VARIANT puts the tick «Источник» on again (checked
    on a copy in KOMPAS v23; Update() answers False then, the tick is what counts). Returns the keys that stayed typed by hand:
    a file without a text of its own would leave the component without a name, so the former text comes back.
    empty: the properties that the user has just emptied in the model, nothing is right for them."""
    import pythoncom
    from win32com.client import VARIANT
    keeper=CastTo(x,'IPropertyKeeper');left=[]
    for k in keys:
        p=props.get(TICKS200[k]);attr={'name':'Name','mark':'Marking'}[k]
        if p is None:left.append(k);continue
        ok,_,tick=get_prop200(keeper,p)
        if ok and tick:continue
        before=getattr(x,attr) or ''
        try:keeper.SetPropertyValue(p,VARIANT(pythoncom.VT_EMPTY,None),False);x.Update()
        except Exception:pass
        ok,_,tick=get_prop200(keeper,p)
        if ok and tick and (getattr(x,attr) or not before or k in empty):continue
        left.append(k)
        if (getattr(x,attr) or '')!=before:setattr(x,attr,before);x.Update()
    return left
def spec_flag200(items,on,name):
    """«Создавать объекты спецификации» of the components: a row of the specification for them or none."""
    for x in items:
        if bool(x.CreateSpcObjects)==on:continue
        x.CreateSpcObjects=on
        require(x.Update() and bool(x.CreateSpcObjects)==on,('КОМПАС не включил в спецификацию: ' if on else 'КОМПАС не убрал из спецификации: ')+name)
def tie_mat200(d):
    """The material of a drawing follows its model again. True when КОМПАС has put the tick on. The text of the stamp is written apart."""
    props=props_by_id200(d);p=props.get(TICKS200['mat'])
    if p is None:return False
    keeper=CastTo(d,'IPropertyKeeper')
    try:
        got=keeper.GetComplexPropertyValue(p);text=got[0] if isinstance(got,tuple) else got
        new=re.sub(r'(<property id="name"[^>]*fromSource=")[^"]*',r'\1true',text or '')
        if new!=text:keeper.SetComplexPropertyValue(p,new)
    except Exception:pass
    return bool(ticks200(d,props,('mat',)).get('mat'))
# A drawing keeps «Источник» of its own properties in MetaProductInfo, a part of the CDW archive. The API of КОМПАС v23 puts the tick back
# for the material only; the rest is changed in the closed file, one word for each property (docs/SOLUTIONS.md).
DRAW_TIES200={'mark':'marking','name':'name','mass':'mass'}
def tie_xml200(text,ids):
    """(text, [ids]): fromSource="true" for these properties of the drawing itself, not of the models it shows."""
    me=re.search(r'<product\b[^>]*\bthisDocument="([^"]+)"',text)
    at=text.find('<document id="'+me.group(1)+'"') if me else -1
    if at<0:return text,[]
    start=text.index('>',at)+1;depth=1;out=[];last=0;done=[]
    for m in re.finditer(r'<(/?)([\w:]+)([^<>]*?)(/?)>',text[start:]):
        if m.group(1):
            depth-=1
            if not depth:break
            continue
        if depth==1 and m.group(2)=='property':
            name=re.search(r'\bid="([^"]+)"',m.group(3));word='fromSource="false"'
            if name and name.group(1) in ids and word in m.group(3):
                q=start+m.start()+m.group(0).index(word)+len('fromSource="')
                out.append(text[last:q]+'true');last=q+len('false');done.append(name.group(1))
        if not m.group(4):depth+=1
    return ''.join(out)+text[last:],done
def tie_file200(p,keys):
    """Puts «Источник» on in a closed CDW. Every other part of the file stays as it is. The caller has the backup and checks the result."""
    import zipfile
    part=p.with_name(p.name+'.part')
    try:
        with zipfile.ZipFile(p) as z:
            require('MetaProductInfo' in z.namelist(),'Чертёж старого формата: сохраните его в КОМПАСе и повторите')
            raw=z.read('MetaProductInfo');new,done=tie_xml200(raw.decode('utf-16'),{DRAW_TIES200[k] for k in keys})
            if not done:return []
            with zipfile.ZipFile(part,'w') as w:
                for i in z.infolist():w.writestr(i,b'\xff\xfe'+new.lstrip('\ufeff').encode('utf-16-le') if i.filename=='MetaProductInfo' else z.read(i),compress_type=i.compress_type)
        os.replace(part,p)
    finally:
        if part.exists():part.unlink()
    return done
def tie_wrong200(values,ticks,fields,masses,keys):
    """Why the tick may not stay, or ''. The model has to give the same text the stamp has, the mass — that of the model (grams)."""
    flat=lambda s:' '.join(str(s or '').replace('@/',' ').split())
    for k in keys:
        if k=='mat':continue
        title={'mark':'обозначение','name':'наименование','mass':'масса'}[k];v=values.get(k)
        if not ticks.get(k):return 'КОМПАС не принял галочку «Источник» · '+title
        if k!='mass':
            if flat(v)!=flat(fields.get(k)):return 'Галочка «Источник» не поставлена · '+title+': модель даёт «'+(flat(v) or 'пусто')+'», а в штампе «'+flat(fields.get(k))+'»'
        elif not isinstance(v,(int,float)) or not any(abs(v*1000-m)<=m*.01 for m in masses if m):
            return 'Запись отменена · масса: чертёж получает '+(('%.4g'%(v*1000)).replace('.',',')+' г' if isinstance(v,(int,float)) else 'пустое значение')+', а в модели по данным структуры '+' / '.join(('%.4g'%m).replace('.',',')+' г' for m in masses)+'. Сначала перечитайте сборку и проверьте исполнение детали'
    return ''
def grams200(text):
    """(grams, one unit of the last figure) of a mass typed in a stamp, or None. The same as grams200 of 23-links.js."""
    m=re.match(r'(\d+(?:[.,](\d+))?)(мг|mg|г|g|кг|kg|т|t)?\.?$',re.sub(r'\s','',str(text or '')).lower())
    if not m:return None
    unit={'мг':.001,'mg':.001,'г':1,'g':1,'т':1e6,'t':1e6}.get(m.group(3),1000)
    return float(m.group(1).replace(',','.'))*unit,unit/10**len(m.group(2) or '')
def mass_late200(text,value):
    """The stamp shows another number than the mass the drawing gets from the model (kg). A text that is no number is left alone."""
    if not isinstance(value,(int,float)) or not value:return False
    if not str(text or '').strip():return True
    got=grams200(text)
    return bool(got) and abs(got[0]-value*1000)>max(got[1],value*10)*1.001
def mass_again200(p,masses,rebuilt):
    """RebuildDocument renews the mass of a stamp only when the file of the model has changed: an old number under a standing tick stays old.
    So the number is written anew and the tick is put back, as one does it by hand. The caller has the backup and checks the result."""
    def seen():
        with document(p,{}) as d:
            prop_=props_by_id200(d).get(TICKS200['mass'])
            return get_prop200(CastTo(d,'IPropertyKeeper'),prop_)[1] if prop_ is not None else None,stamp_mass(d)
    right=lambda v:isinstance(v,(int,float)) and any(abs(v*1000-m)<=m*.01 for m in masses if m)
    v,text=seen()
    if not rebuilt and not right(v):
        do200('перестраиваю чертёж, чтобы он взял массу модели')
        with writing(p) as d:CastTo(d,'IKompasDocument2D1').RebuildDocument()
        v,text=seen()
    if not right(v) or not mass_late200(text,v):return
    do200('масса в штампе старая: '+(text or 'пусто')+', вписываю заново и возвращаю связь')
    with writing(p) as d:
        require(CastTo(d,'IPropertyKeeper').SetPropertyValue(props_by_id200(d)[TICKS200['mass']],v,False),'Масса не записана в чертёж')
    tie_file200(p,['mass'])
def props_by_id200(doc):
    try:return {p.Id:p for p in (CastTo(q,'IProperty') for q in CastTo(app,'IPropertyMng').GetProperties(doc) or ())}
    except Exception:return {}
def props46(x,doc):
    """The properties of the component as in our assembly: name → (value, type). Unreadable ones are skipped."""
    out={}
    try:
        mng=CastTo(app,'IPropertyMng');keeper=CastTo(x,'IPropertyKeeper')
        for p in mng.GetProperties(doc) or ():
            p=CastTo(p,'IProperty')
            try:
                name=p.Name
                if not name or name.strip().casefold() in SKIP46:continue
                ok,value=get_prop46(keeper,p)
                if ok and value not in (None,''):out[name]=(value,p.ValueType)
            except Exception:pass
    except Exception:pass
    mat=prop(x,'Material') or ''
    if mat:out['\0material']=(mat,prop(x,'Density',0) or 0)
    return out
def write_props46(d,t,props):
    """Writes the properties into the new part. Returns the names that did not take."""
    failed=[]
    try:
        mng=CastTo(app,'IPropertyMng');keeper=CastTo(t,'IPropertyKeeper')
        have={CastTo(p,'IProperty').Name.casefold():CastTo(p,'IProperty') for p in mng.GetProperties(d) or ()}
    except Exception:
        return [n for n in props if n!='\0material']
    for name,(value,kind) in props.items():
        if name=='\0material':continue
        try:
            p=have.get(name.casefold())
            if p is None:
                p=CastTo(mng.AddProperty(d,None),'IProperty');p.Name=name;p.ValueType=kind;p.Update()
            require(keeper.SetPropertyValue(p,value,True),'')
        except Exception:failed.append(name)
    if '\0material' in props:
        mat,rho=props['\0material']
        try:require(t.SetMaterial(mat,rho) and t.Update(),'')
        except Exception:failed.append('Материал')
    return failed
def build46(source,target,mode,tmp,props=None):
    def options(d,n):
        p=CastTo(CastTo(d,'IKompasDocument1').GetInterface(10131),'IAdditionConvertParameters')
        p.Format=n
        p.NeedCreateComponentsFiles=False
        p.SaveResultDocument=False
        return p
    def verify(d):
        t=CastTo(d,'IKompasDocument3D').TopPart
        require(t.Detail and d.DocumentType==4,'Полученный документ не является деталью')
        require(same46(geometry46(t),before),'Изменились масса или габариты. Замена отменена')
        if mode!='local':
            bodies=sequence46(CastTo(t,'IFeature7').ResultBodies)
            require(not t.Parts.Count and bodies and all(CastTo(x,'IBody7').IsSolid for x in bodies),'Не получены твёрдые тела')
            require(mode!='one' or len(bodies)==1,'В одно тело преобразовать не удалось')
        require(not any(f.suffix.lower() in ('.a3d','.m3d','.c3d') for f in links(d)),'У детали остались внешние зависимости')
    with document(source,{}) as d:
        t=CastTo(d,'IKompasDocument3D').TopPart
        before=geometry46(t)
        name,mark=t.Name,t.Marking
        require(CastTo(d,'IKompasDocument3D1').ConvertToAdditionFormat(str(tmp),options(d,7)) and tmp.is_file(),'Ошибка экспорта C3D')
    d=app.Documents.Add(4,False)
    try:
        require(CastTo(d,'IKompasDocument3D1').ConvertFromAdditionFormat(str(tmp),options(d,-7)),'Ошибка импорта C3D')
        doc=CastTo(d,'IKompasDocument3D')
        if mode!='local':require(doc.DeleteHistory(),'Не удалось удалить историю')
        t=doc.TopPart
        t.Name=name;t.Marking=mark
        t.Update();doc.RebuildDocument()
        failed=[]
        if props:
            failed=write_props46(d,t,props)
            t=doc.TopPart;t.Update();doc.RebuildDocument()
            # A material changes the mass by its density: the mass of the assembly is kept by hand.
            if not same46([t.Mass],[before[-1]]):
                mp=CastTo(t,'IMassInertiaParam7')
                require(mp.MassUnits==0,'Проверьте единицы массы в документе')
                mp.MassSettingMode=1;mp.ManualMass=before[-1]
                require(t.Update(),'Не удалось записать массу');doc.RebuildDocument()
        verify(d)
        require(not target.exists(),'Файл уже существует')
        d.SaveAs(str(target))
        require(target.is_file() and Path(d.PathName)==target,'Не удалось сохранить M3D')
    finally:d.Close(0)
    with document(target,{}) as d:verify(d)
    copied=[n if n!='\0material' else 'Материал' for n in (props or {})]
    return dict(copied=[n for n in copied if n not in failed],failed=failed)

# «Раздел спецификации» of a virtual position: the numbers of the sections in KOMPAS.
SECTIONS46={20:'Детали',25:'Стандартные изделия',30:'Прочие изделия',35:'Материалы',40:'Комплекты'}
EDIT_SECTIONS130={15:'Сборочные единицы',**SECTIONS46}
UNITS130=('мм','м','мл','л','г','кг','м²','шт')
def section46(d,items,name,mark,count,section,amount=None,unit=''):
    """A virtual position in another section than «Детали».
    КОМПАС gives a local part an automatic object of «Детали» and returns it there on saving, whatever the property says
    (checked on a copy in KOMPAS v23). So the automatic object is switched off, and one object of the chosen section
    is linked to all the instances: after saving it stays in its section, once, and the SPW takes it with a position.
    A material is written as in our specifications: «Кол.» the amount in its units (390), «Примечание» the unit (мм)."""
    for x in items:
        x.CreateSpcObjects=False
        require(x.Update(),'Ошибка записи позиции')
    sd=CastTo(d,'IKompasDocument').SpecificationDescriptions.Active
    require(sd,'В сборке нет описания спецификации')
    o=sd.BaseObjects.Add(section,1)
    require(o,'КОМПАС не создал объект спецификации')
    o=CastTo(o,'ISpecificationBaseObject')
    cols=o.Columns
    for j in range(cols.Count):
        c=cols.Item(j)
        if c.ColumnType==5:c.Text.Str=name
        elif c.ColumnType==4 and mark:c.Text.Str=mark
        elif c.ColumnType==6:c.Text.Str=str(count) if amount is None else amount if isinstance(amount,str) else format(amount,'.10g')
        elif c.ColumnType==7 and unit:c.Text.Str=unit
    for x in items:require(o.IncludeGeometry(x,False),'Не удалось связать позицию со спецификацией')
    require(o.Update(),'Ошибка записи объекта спецификации')

def standard_target46(owner,row,requested=None):
    # A PLib_ prefix is reserved for library components by scan().
    stem=re.sub(r'[<>:"/\\|?*\x00-\x1f]+','-',row['name']).strip(' .') if requested is None else requested
    stem=file_name(stem)
    if stem.lower().endswith('.m3d'):stem=file_name(stem[:-4])
    require(not stem.lower().startswith('plib_'),'Выберите имя без библиотечного префикса PLib_')
    return owner.with_name(file_name(stem+'.m3d'))

def change46(params):
    global snapshot
    if params.get('action')=='take':return take_in46(params)
    if params.get('action')=='spec':return new_spec130(params)
    if params.get('action')=='draw':return new_draw200(params)
    connect()
    prev=snapshot
    root=rootfile()
    folder=root.parent
    require(root.resolve()==root,'Путь к сборке должен быть разрешён')
    require(params.get('stamp')==prev['stamp'] and params.get('root')==str(root),'Сборка изменилась. Обновите проект')
    row=next((x for x in prev['rows'] if x['uid']==params.get('uid')),None)
    lib=bool(row and not row['file'] and Path(row['filename']).stem.lower().startswith('plib_') and params.get('action')=='convert')
    require(row and row['a'] and (row['file'] or lib),'Выберите сборку')
    convert=params.get('action')=='convert'
    require(convert or params.get('action')=='virtual','Неизвестная команда')
    # Executions are taken as they are in our assembly: the one the parent uses (pe), the one of the component (row['emb']).
    if convert:require(row['parent']!=None and not row['excluded'],'Нужна активная подсборка')
    parent=prev['rows'][row['parent']] if convert else row
    pe=parent['emb'] or 0
    owner=Path(parent['filename'])
    active=opened()
    # Files open in KOMPAS are closed for the operation and opened again afterwards; unsaved edits stop it.
    reopen={}
    def check(r):
        p=Path(r['filename'])
        require(p.is_relative_to(folder) and p.resolve()==p and p.suffix.lower()=='.a3d' and p.is_file(),'Недоступная или внешняя сборка')
        require(r.get('version')==pathstat(p),'Изменился файл '+p.name+'. Обновите проект')
        if p in active:
            require(not active[p].Changed,'Сохраните в КОМПАСе '+p.name+' · в нём есть несохранённые правки')
            reopen[p]=bool(active[p].ReadOnly)
    if not lib:check(row)
    check(parent);check(prev['rows'][0])
    require(convert or not pe,'Выберите основное исполнение')
    dest=None;reason='';saved=None;target=None;source=None;props={};told={};spc=False
    if convert:
        source=Path(row['filename'])
        if lib:
            source=owner.parent/source.name
            require(not source.exists(),'Есть одноимённая локальная сборка')
        require(source not in (owner,root),'Неверная вложенность')
        # Another execution of the same file gets its own part: «Подшипник-05.m3d».
        target=standard_target46(owner,row,params.get('partName')) if lib else source.with_suffix('.m3d') if not row['emb'] else source.with_name(f"{source.stem}-{row['emb']:02d}.m3d")
        require(not target.exists(),'Файл уже существует · '+target.name)
        mode=params.get('mode','flat' if lib else None)
        require(mode in ('local','flat','one'),'Выберите вариант преобразования')
        count=row['qty']
    else:
        name=str(params.get('name','')).strip()
        mark=str(params.get('mark','')).strip()
        spc='kol' in params
        if spc:
            # The window repeats the columns of the specification: «Кол.» and «Примечание» go there as written, one instance in the assembly.
            amount=str(params.get('kol','')).strip();unit=str(params.get('note','')).strip()
            count=1;length=0;mass=float(params['mass'])
            require(0<len(amount)<=20 and len(unit)<=100,'Заполните «Кол.» (до 20 знаков) и «Примечание» (до 100)')
        else:count=int(params['qty']);mass=float(params['mass']);length=float(params.get('length',0))
        section=int(params.get('section') or 20)
        require(section in SECTIONS46,'Неизвестный раздел спецификации')
        require(0<count<=100 and 0<=mass<1e8 and 0<=length<1e9 and name and len(name)<160 and len(mark)<100,'Проверьте название, длину, массу и количество')
        if not spc:amount=None;unit=''
        if not spc and section==35 and params.get('unit'):
            # A material: one instance, its amount and unit go to «Кол.» and «Примечание».
            amount=float(params.get('amount',0));unit=str(params['unit'])
            require(unit in UNITS130 and 0<amount<1e9,'Проверьте количество и единицу материала')
            count=1;length=0
        if length:name+=' · L='+format(length,'.10g').replace('.',',')+' мм'
    backup=newfolder(storage,'Резервные копии')
    saved=backup/owner.relative_to(folder)
    saved.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(owner,saved)
    generated=False;touched=False;poses=[];mates=0
    def model(d):return CastTo(d,'IKompasDocument3D')
    def fields(x):return (x.Name,x.Marking)
    def matches(t):
        return [x for x in components46(t) if (Path(x.FileName or '').name.casefold()==source.name.casefold() if lib else Path(x.FileName or '')==source) and fields(x)==(row['name'],row['mark']) and layerno(x)==row['layer'] and not CastTo(x,'IFeature7').Excluded]
    def verify(d):
        use46(model(d).TopPart,pe,owner)
        t=model(d).TopPart
        parts=components46(t)
        require(len(parts)==prior+(0 if convert else count),'Количество позиций не прошло проверку')
        if convert:
            placed=[x for x in parts if Path(x.FileName or '')==target]
            require(len(placed)==count and not matches(t),'Ошибка замены вхождений')
            remaining=poses.copy()
            for x in placed:
                ix=next((i for i,p in enumerate(remaining) if same46(p,x.Placement.GetMatrix3D())),None)
                require(ix!=None,'Положение детали изменилось');remaining.pop(ix)
            require(same46([t.Mass],[weight]),'Масса сборки изменилась')
            require(CastTo(d,'IKompasDocument3D1').MateConstraints.Count==originalMates,'Проверьте сопряжения. Замена отменена')
        else:
            require(sum(1 for x in parts if fields(x)==(name,mark) and x.IsLocal and same46([x.Mass],[mass]))==count,'Проверка виртуальных позиций не пройдена')
            require(same46([t.Mass],[weight+count*mass]),'Масса сборки не соответствует сумме')
    def reopen46():
        for p,ro in reopen.items():
            try:
                if p.is_file() and p not in opened():app.Documents.Open(str(p),True,ro)
            except Exception:pass
    try:
        for p in reopen:
            active[p].Close(0)
            require(p not in opened(),'КОМПАС не закрыл '+p.name)
        if convert:
            staged=backup/'result.m3d'
            unit=source
            # A PLib component or one in another execution is taken exactly as it stands in our assembly:
            # it is copied into an assembly of its own, and that one becomes the part.
            copy=lib or bool(row['emb']) or bool(pe)
            with document(owner,{}) as original:
                use46(model(original).TopPart,pe,owner)
                group=matches(model(original).TopPart)
                require(len(group)==count and len({x.FileName.casefold() for x in group})==1,'Обновите сборку · разные источники компонента')
                x=group[0]
                props=props46(x,original)
                if copy:
                    unit=backup/source.name
                    require(all(same46([v.Mass],[x.Mass]) and v.Parts.Count==x.Parts.Count for v in group),'Вхождения различаются · разные исполнения')
                    tmp=app.Documents.Add(5,False)
                    try:
                        t=model(tmp).TopPart
                        require(t.Parts.CopyPart(x,t.Placement),'Не удалось скопировать компонент')
                        t.Name=x.Name;t.Marking=x.Marking;t.Update()
                        model(tmp).RebuildDocument()
                        require(t.Parts.Count==1 and same46([t.Mass],[x.Mass]),'Ошибка копирования компонента')
                        require(same46(components46(t)[0].Placement.GetMatrix3D(),t.Placement.GetMatrix3D()),'Смещение в промежуточной сборке')
                        tmp.SaveAs(str(unit))
                    finally:tmp.Close(0)
            told=build46(unit,staged,mode,backup/'model.c3d',props)
            staged.rename(target);generated=True
        require(filehash(saved)==filehash(owner),'Сборка изменилась за время операции')
        with writing(owner) as d:
            was=use46(model(d).TopPart,pe,owner)
            t=model(d).TopPart
            prior=t.Parts.Count;weight=t.Mass
            if convert:
                items=matches(t)
                require(len(items)==count,'Состав подсборки изменился')
                mc=CastTo(d,'IKompasDocument3D1').MateConstraints
                originalMates=mc.Count
                refs={mc.Item(j).Reference for j in range(originalMates)}
                for x in items:
                    poses.append(x.Placement.GetMatrix3D())
                    x.FileName=str(target)
                    require(x.Update() and x.Detail,'КОМПАС не подставил деталь')
                require({mc.Item(j).Reference for j in range(mc.Count)}==refs,'КОМПАС изменил набор сопряжений')
            else:
                require(not any(fields(x)==(name,mark) and x.IsLocal for x in components46(t)),'Такая локальная позиция уже есть')
                x=CastTo(t.Parts.CreateDocument(4,True,False),'IPart7')
                x.Name=name;x.Marking=mark;x.Fixed=True;x.CreateSpcObjects=True
                mp=CastTo(x,'IMassInertiaParam7')
                require(mp.MassUnits==0,'Проверьте единицы массы в документе')
                mp.MassSettingMode=1;mp.ManualMass=mass
                require(x.Update(),'Ошибка записи свойств')
                for i in range(1,count):require(t.Parts.CopyPart(x,x.Placement),'Ошибка создания экземпляра')
                if section!=20 or spc:section46(d,[p for p in components46(t) if fields(p)==(name,mark) and p.IsLocal],name,mark,count,section,amount,unit)
            require(model(d).RebuildDocument(),'Ошибка перестроения')
            verify(d)
            if convert:require({mc.Item(j).Reference for j in range(mc.Count)}==refs,'КОМПАС изменил сопряжения при перестроении')
            # The file is saved with the execution that was active before.
            if was not in (None,pe):use46(model(d).TopPart,was,owner)
            touched=True
        with document(owner,{}) as d:verify(d)
        with document(root,{}) as d:fresh=scan(d,root)
        if convert:
            require(any(x['file'] and not x['a'] and Path(x['filename'])==target for x in fresh['rows']),'Не удалось открыть созданную деталь из дерева')
            if lib:
                dest=newfolder(folder,'Trash')/unit.name
                shutil.copy2(unit,dest)
                reason='В Trash сохранена копия узла. Библиотека PLib не изменена.'
            elif any(Path(x['filename'])==source for x in fresh['rows']):reason='Остались другие вхождения'
            else:
                graph,errors,_=dependency_index(folder,opened(),False)
                used=[p.name for p,refs in graph.items() if p!=source and source in refs]
                if used:reason='Остались ссылки · '+', '.join(used)
                elif errors:reason='Не удалось проверить все ссылки'
                else:
                    dest=newfolder(folder,'Trash')/source.name
                    source.rename(dest)
        else:
            require(any(x['name']==name and x['qty']==count for x in fresh['rows']),'Не подтверждена позиция в дереве')
        fresh['project']=prev['project']
        snapshot=fresh;keepstate()
        save_json(backup/'operation.json',dict(action=params['action'],owner=str(owner),target=str(target or ''),trash=str(dest or '')))
        reopen46()
        if not convert:
            try:record_step('Виртуальная позиция',folder,backup,{owner},{},[dict(file=owner.name,field='Добавлено',before='',after=name)])
            except Exception as e:reason='История не записана · '+str(e)
        return dict(snapshot=fresh,backup=str(backup),trash=str(dest or ''),reason=reason,mates=mates,part=str(target or ''),props=told,reopened=[p.name for p in reopen])
    except Exception:
        if not lib and dest and dest.exists() and not source.exists():dest.rename(source)
        if touched or filehash(saved)!=filehash(owner):shutil.copy2(saved,owner)
        if generated and target.exists():target.rename(backup/target.name)
        snapshot=prev
        reopen46()
        raise
