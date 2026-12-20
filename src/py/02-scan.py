def ident(s):return hashlib.sha256(str(s).encode()).hexdigest()[:24]
def prop(obj,k,default=''):
    try:return getattr(obj,k)
    except Exception:return default
def token(s):
    return re.sub(r'[\s_-]+',' ',s.strip()).casefold()
def index(stem):
    # A drawing code right after the number (АШСД.09.00.00СБ) is not part of the number; schemes (Э4) stay apart.
    m=re.match(r'^(\S+?\.\d+\.\d+\.\d+(?:-\d{2})?)(?:СБ|ВО|ГЧ|МЧ|УЧ)?(?=[ -]|$)',stem)
    return m[1] if m else stem
def scan(active,expected=None,later=False):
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
    def walk(x,owner,depth):
        raw=prop(x,'FileName') or ''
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
        kind='Сборка' if a else 'Крепёж' if re.match(r'^(винт|гайка|шайба|болт|шпилька|шуруп)\b',name,re.I) else 'ПКИ' if prop(x,'Standard',False) or '[ПРОЧИЕ]' in raw else 'Деталь'
        file=register(p)
        layer=layerno(x) if depth else ''
        color=colorhex(x)
        key=ident((file or raw,mark,name,emb,a,mat,excluded,layer,color))
        if (file,emb) not in finishes:finishes[file,emb]=optical(x) if file and not a else ''
        row=dict(finish=finishes[file,emb],purchaseAssembly=bool(depth and a and prop(x,'Standard',False)),idx=p.stem if p else '',file=file,filename=str(p or raw or 'Локальный компонент'),name=name,mark=mark,a=a,qty=1,mat=mat,mass=mass,type=kind,excluded=excluded,emb=emb,docs=related(p,mark,'.cdw'),pdf=related(p,mark,'.pdf'),color=color,layer=layer,comment='',version=versions.get(p,''),rho=prop(x,'Density',0) or 0)
        children={}
        if a and not file and Path(raw).stem.lower().startswith('plib_'):row['plib47']=True
        if not file and not a and not excluded:
            try:
                if local and x.IsLocal and not CastTo(x,'IFeature7').ResultBodies:row['virtual46']=True
            except Exception:pass
        if a:
            parts=x.Parts
            for i in range(parts.Count):
                sub=CastTo(parts.Item(i),'IPart7')
                sig,child,desc=walk(sub,p.parent if p else owner,depth+1)
                if sig in children:children[sig][0]['qty']+=1
                else:children[sig]=(child,desc)
            if depth and not children:warnings.append(name)
        return ident((key,round(mass,5) if mass!=None else None,[(k,c[0]['qty']) for k,c in children.items()])),row,children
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
    return find_specs(dict(rows=rows,files=files,warnings=warnings,materials=materials(),stamp=time.strftime('%d.%m.%Y %H:%M:%S')),later=later)



import time
def materials():
    path=Path(r'C:\Program Files\ASCON\KOMPAS-3D v23\Sys\GRAPHIC.DNS')
    if not path.exists():return []
    return list(dict.fromkeys(l.partition('=')[0].strip() for l in path.read_text(encoding='utf-16' if path.read_bytes().startswith(b'\xff\xfe') else 'cp1251',errors='replace').splitlines() if re.search(r'=\s*\d',l)))
