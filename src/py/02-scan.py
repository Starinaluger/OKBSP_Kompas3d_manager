def ident(s):return hashlib.sha256(str(s).encode()).hexdigest()[:24]
def prop(obj,k,default=''):
    try:return getattr(obj,k)
    except Exception:return default
def token(s):
    return re.sub(r'[\s_-]+',' ',s.strip()).casefold()
_index_rules122=None

def update_index_examples122(examples):
    global _index_rules122
    default='АШСД.12.20.21\nАШСД.21.Т2.00.06'
    lines=('АШСД.12.20.21\n'+(examples if isinstance(examples,str) else default)).splitlines()
    patterns={}
    letters=r'[^\W\d_]'
    for line in lines:
        value=re.sub(r'\.(?:a3d|m3d|cdw|spw)$','',line.strip(),flags=re.I)
        match=re.match(r'([^\W\d_][^\W_]*(?:\.[^\W_]+){2,})(?:-[0-9]{2})?(?=$|[\s_–—-])',value)
        if not match:continue
        prefix,*parts=match[1].split('.')
        if not re.search(r'[0-9]',''.join(parts)):continue
        shape=r'\.'.join(''.join((r'[0-9]' if run[0].isascii() and run[0].isdigit() else letters)+'{'+str(len(run))+'}'
                              for run in re.findall(r'[0-9]+|[^\W\d_]+',part)) for part in parts)
        core=re.escape(prefix)+r'\.'+shape+r'(?:-[0-9]{2})?'
        pattern=r'^('+core+r')(?:СБ|ВО|ГЧ|МЧ|УЧ)?(?=$|[\s_–—-])'
        if pattern not in patterns:
            patterns[pattern]=re.compile(pattern,re.I)
    _index_rules122=list(patterns.values())

def index(stem):
    if _index_rules122 is None:update_index_examples122(prefs_load().get('okbspLook',{}).get('indexExamples122'))
    configured=max((match[1] for rule in _index_rules122 if (match:=rule.match(stem))),key=len,default='')
    if configured:return configured
    # A drawing code right after the number (АШСД.09.00.00СБ) is not part of the number; schemes (Э4) stay apart.
    m=re.match(r'^(\S+?\.\d+\.\d+\.\d+(?:-\d{2})?)(?:СБ|ВО|ГЧ|МЧ|УЧ)?(?=[ -]|$)',stem)
    return m[1] if m else stem
def kind200(a,name,mark,standard,other,own):
    # A screw or a washer by its name is a fastener, but one designed here is a part: it has a designation of its own
    # and its own model file. A standard number in «Обозначение» (ГОСТ, ISO, DIN) is not a designation.
    if a:return 'Сборка'
    if re.match(r'^(винт|гайка|шайба|болт|шпилька|шуруп)\b',name,re.I):
        designed=own and not standard and not other and mark.strip() and not re.match(r'\s*(ГОСТ|ОСТ|ИСО|ISO|DIN)\b',mark,re.I)
        return 'Деталь' if designed else 'Крепёж'
    return 'ПКИ' if standard or other else 'Деталь'
def show_scan_progress122(stage,path):
    if native is None:return
    try:
        label=json.dumps(f'{stage} · {Path(path).name}',ensure_ascii=True)
        native.run_js(f'window.showScanProgress122?.({label})')
    except Exception:
        # The window may close while KOMPAS is still reading the model.
        pass

def scan(active,expected=None,later=False,show_progress=False):
    if not active or active.DocumentType!=5:raise ValueError('Откройте сборку A3D в КОМПАСе и сделайте её активной.')
    path=Path(active.PathName)
    if not path.is_file():raise ValueError('Для чтения нужна сохранённая сборка.')
    if expected and path!=expected:raise ValueError('Сборка не совпадает с тестовой копией.')
    folder=path.parent
    files={}
    warnings=[]
    catalogs={}
    finishes={}
    aliases=readaliases()
    def register(f):
        if not f:return ''
        key=ident(str(f).casefold())
        files[key]=str(f)
        return key
    def catalog(directory):
        if directory not in catalogs:
            byname=defaultdict(list)
            if directory.is_dir():
                for f in directory.iterdir():
                    ext=f.suffix.lower()
                    if ext=='.pdf' and re.search(r' — Спецификация(?:_\d+)?$',f.stem,re.I):continue
                    if ext=='.pdf' and ' — с водяным знаком' in f.stem:continue
                    if ext in ('.pdf','.cdw') and f.is_file():
                        for k in {token(f.stem),token(index(f.stem))}:
                            byname[ext,k].append(f)
            catalogs[directory]=byname
        return catalogs[directory]
    def related(p,mark,ext):
        if not p or p.stem.lower().startswith('plib_'):return []
        dirs=list(dict.fromkeys([p.parent,folder]))
        # Drawings are often kept apart: in «CDW» or «Чертежи» next to the assembly (as match43 reads them).
        if ext=='.cdw':dirs+=[d for d in (folder/'CDW',folder/'Чертежи') if d not in dirs]
        folders=([d/'PDF' for d in dirs] if ext=='.pdf' else [])+dirs
        former=aliases.get(str(p),'')
        for key in dict.fromkeys([token(p.stem),token(index(p.stem)),token(mark),token(former),token(index(former))]):
            if key:
                found=list(dict.fromkeys(f for d in folders for f in catalog(d)[ext,key]))
                if found:return [register(f) for f in found]
        return []
    resolved_paths={}
    versions={}
    last_progress=0
    if show_progress:show_scan_progress122('Читаю сборку',path)

    # «Позиция» (ID 15) of a component, as КОМПАС wrote it: the SPW gives the number, the assembly keeps it after
    # it is saved with the updated SPW (checked on a copy in KOMPAS v23). Often only one instance has it.
    # «Раздел спецификации» (ID 20): empty when КОМПАС decides by the kind (a subassembly, a part); the interface shows the implied one.
    props130={}
    def property130(x,pid):
        if pid not in props130:
            try:props130[pid]=next((p for p in (CastTo(q,'IProperty') for q in CastTo(app,'IPropertyMng').GetProperties(active) or ()) if p.Id==pid),None)
            except Exception:props130[pid]=None
        if not props130[pid]:return ''
        try:ok,value=get_prop46(CastTo(x,'IPropertyKeeper'),props130[pid])
        except Exception:return ''
        return str(value).strip() if ok and value not in (None,'') else ''
    def position130(x):return property130(x,15.0)
    # The ticks «Источник» of a component. The name and the designation are looked at in every instance: КОМПАС pins them one by one.
    # The rest is read once for the same model in the same assembly, each answer of КОМПАС takes about 10 ms.
    tickProps=props_by_id200(active);tickMemo={};tickIn=[None]
    def tick200(x,key):
        out=ticks200(x,tickProps,('mark','name'))
        if key not in tickMemo:
            fmt=''
            try:
                ok,value=get_prop46(CastTo(x,'IPropertyKeeper'),tickProps[1.0])
                fmt=str(value).strip() if ok and value else ''
            except Exception:pass
            tickMemo[key]=(ticks200(x,tickProps,('mat','mass')),fmt)
        return {**out,**tickMemo[key][0]},tickMemo[key][1]
    def walk(x,owner,depth):
        nonlocal last_progress
        raw=prop(x,'FileName') or ''
        if show_progress and raw and time.monotonic()-last_progress>=.4:
            last_progress=time.monotonic()
            show_scan_progress122('Читаю',raw)
        if raw:do200('Читаю '+Path(raw).name,True)
        local=depth and raw.startswith('>')
        p=path if not depth else (Path(raw) if raw and not local else None)
        if p and not p.is_absolute():p=owner/p
        if p:
            if p not in resolved_paths:
                candidate=p.resolve() if not p.stem.lower().startswith('plib_') and p.suffix.lower() in ('.a3d','.m3d') and p.is_file() else None
                if not candidate and folder==base and not p.resolve().is_relative_to(base) and not p.resolve().is_relative_to(Path(r'C:\Program Files\ASCON\KOMPAS-3D v23\Libs')):
                    candidate=folder/p.name if (folder/p.name).is_file() else None
                resolved_paths[p]=candidate
                if candidate:versions[candidate]=pathstat(candidate)
            p=resolved_paths[p]
        a=not x.Detail
        name=prop(x,'Name') or (p.stem if p else 'Без имени')
        mark=prop(x,'Marking') or ''
        mass=prop(x,'Mass',None)
        if mass is not None and (not math.isfinite(mass) or mass<0):mass=None
        mat=prop(x,'Material') or ''
        try:excluded=bool(CastTo(x,'IFeature7').Excluded)
        except Exception:excluded=False
        try:emb=CastTo(x,'IEmbodimentsManager').CurrentEmbodimentIndex
        except Exception:emb=None
        kind=kind200(a,name,mark,prop(x,'Standard',False),'[ПРОЧИЕ]' in raw,bool(p) and not p.stem.lower().startswith('plib_'))
        file=register(p)
        layer=layerno(x) if depth else ''
        color=colorhex(x)
        key=ident((file or raw,mark,name,emb,a,mat,excluded,layer,color))
        if (file,emb) not in finishes:finishes[file,emb]=optical(x) if file and not a else ''
        row=dict(finish=finishes[file,emb],purchaseAssembly=bool(depth and a and prop(x,'Standard',False)),idx=p.stem if p else '',file=file,filename=str(p or raw or 'Локальный компонент'),name=name,mark=mark,a=a,qty=1,mat=mat,mass=mass,type=kind,excluded=excluded,emb=emb,docs=related(p,mark,'.cdw'),pdf=related(p,mark,'.pdf'),color=color,layer=layer,comment='',version=versions.get(p,''),rho=prop(x,'Density',0) or 0)
        children={}
        if depth and not excluded:
            try:
                pose=list(x.Placement.GetMatrix3D())
                if len(pose)==16:row['poses200']=[pose]
            except Exception:pass
        if depth:
            section=property130(x,20.0)
            if section:row['section130']=section
            ticks,fmt=tick200(x,(tickIn[0],key))
            # КОМПАС calls every tick of an excluded component off, though its link is whole in the file (docs/SOLUTIONS.md).
            if ticks and not excluded:row['src200']=ticks
            if fmt:row['fmt200']=fmt
            # The name of the file stands in for an empty name: the row says so (94-source200.js, 11-apply-changes.py).
            if p and not prop(x,'Name'):row['noName200']=True
        if a and not file and Path(raw).stem.lower().startswith('plib_'):row['plib47']=True
        if not file and not a and not excluded:
            try:
                if local and x.IsLocal and not CastTo(x,'IFeature7').ResultBodies:
                    row['virtual46']=True
                    row['virtualMass46']=format(mass,'.15f').rstrip('0').rstrip('.') if mass else ('0' if mass==0 else '')
            except Exception:pass
        # The number of every part and subassembly, to compare with the SPW («Слои → Номер позиции»).
        if depth and not excluded:
            pos=position130(x)
            if pos:row['pos130']=pos
            # «Создавать объекты спецификации» is off: the component gives no row to the specification.
            try:
                if not x.CreateSpcObjects:row['noSpec200']=True
            except Exception:pass
        if a:
            parts=x.Parts
            for i in range(parts.Count):
                sub=CastTo(parts.Item(i),'IPart7')
                tickIn[0]=p or raw   # the assembly the next component stands in
                sig,child,desc=walk(sub,p.parent if p else owner,depth+1)
                if sig in children:
                    children[sig][0]['qty']+=1
                    if child.get('poses200'):children[sig][0].setdefault('poses200',[]).extend(child['poses200'])
                    # One instance with a text of its own is enough to say so.
                    for k,v in (child.get('src200') or {}).items():
                        if not v:children[sig][0].setdefault('src200',{})[k]=False
                    if child.get('pos130'):children[sig][0].setdefault('pos130',child['pos130'])
                    if not child.get('noSpec200'):children[sig][0].pop('noSpec200',None)
                else:children[sig]=(child,desc)
            if depth and not children:warnings.append(name)
        return ident((key,row.get('section130'),round(mass,5) if mass!=None else None,[(k,c[0]['qty']) for k,c in children.items()])),row,children
    rows=[]
    def flatten(r,children,parent,total,branch):
        i=len(rows)
        uid=ident((branch,r['file'] or r['filename'],r['emb'],r['excluded'],r['mark'],r['name']))
        if uid in used:uid=ident((uid,i))
        used.add(uid)
        r.update(id=i,parent=parent,total=total*r['qty'],uid=uid)
        rows.append(r)
        for child,desc in children.values():flatten(child,desc,i,r['total'],uid)
    used=set()
    _,r,children=walk(CastTo(active,'IKompasDocument3D').TopPart,folder,0)
    flatten(r,children,None,1,'')
    if show_progress:show_scan_progress122('Сопоставляю документы',path)
    return find_specs(dict(rows=rows,files=files,warnings=warnings,materials=materials(),stamp=time.strftime('%d.%m.%Y %H:%M:%S'),projectBase=str(project_base(path))),later=later)



import time
def materials():
    path=Path(r'C:\Program Files\ASCON\KOMPAS-3D v23\Sys\GRAPHIC.DNS')
    if not path.exists():return []
    return list(dict.fromkeys(l.partition('=')[0].strip() for l in path.read_text(encoding='utf-16' if path.read_bytes().startswith(b'\xff\xfe') else 'cp1251',errors='replace').splitlines() if re.search(r'=\s*\d',l)))
