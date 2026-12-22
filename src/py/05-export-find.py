

formatCache={}
def pdf_formats(path):
    try:
        version=pathstat(path)
        if path in formatCache and formatCache[path][0]==version:return formatCache[path][1]
        with pdfLock:
            import fitz
            with fitz.open(str(path)) as doc:
                values=[]
                for page in doc:
                    w,h=sorted(round(n*25.4/72) for n in (page.rect.width,page.rect.height))
                    values.append(next(('А'+str(i) for i,(a,b) in enumerate([(841,1189),(594,841),(420,594),(297,420),(210,297),(148,210),(105,148)]) if abs(w-a)<=3 and abs(h-b)<=3),str(w)+'×'+str(h)))
                text=' '.join(values)
        formatCache[path]=(version,text)
        return text
    except Exception:return ''
def spec_sheets(path):
    """A PDF of an assembly with A4 sheets only is its specification; another format is the assembly drawing."""
    pages=pdf_formats(path).split()
    return bool(pages) and all(x=='А4' for x in pages)
def spec_stems43(state,r):
    return {Path(state['files'][k]).stem.casefold() for k in r.get('spw',[]) if k in state['files']}
def order43(state):
    """The PDF of the assembly drawing comes first; the PDF named as the specification, then one of A4 sheets only, after it."""
    formats=state.get('pdfFormats',{})
    a4=lambda k:bool(formats.get(k)) and all(x=='А4' for x in formats[k].split())
    for r in state['rows']:
        if r.get('a') and len(r.get('pdf',[]))>1:
            stems=spec_stems43(state,r)
            r['pdf'].sort(key=lambda k:(Path(state['files'].get(k,'')).stem.casefold() in stems,a4(k)))
def duplicate_paths(paths):
    sets=defaultdict(set)
    for p in paths:
        if p.suffix.lower() in ('.a3d','.m3d'):
            sets[(p.parent,re.sub(r'\s*\(\d+\)$','',p.stem).casefold(),p.suffix.lower())].add(p)
    return {str(p):' / '.join(sorted(q.name for q in group)) for group in sets.values() if len(group)>1 for p in group}
def export_dirs43(root,options):
    dirs={}
    for k in ('PDF','STEP','PDF_archive','STEP_archive'):
        name=options.get(k,k).strip()
        sub=Path(name)
        require(name and not sub.anchor and sub.parts and not any(x=='..' or x.lower()=='old' or x.endswith((' ','.')) or Path(x).is_reserved() or re.search(r'[<>:"|?*\x00-\x1f]',x) for x in sub.parts),'Нужен относительный путь внутри РКД без .., Old и недопустимых символов')
        q=root/sub
        require(q.resolve()==q and q.is_relative_to(root) and not q.is_file(),'Недоступная папка '+name)
        require(q not in dirs.values(),'Папки экспорта должны различаться')
        dirs[k]=q
    return dirs

failed43=set()
def views43(doc):
    """The models the associative views of the sheet are built from: the main model of the drawing, without its components."""
    found=[]
    views=CastTo(doc,'IKompasDocument2D').ViewsAndLayersManager.Views
    folder=Path(doc.PathName).parent
    for i in range(views.Count):
        try:name=str(CastTo(views.View(i),'IAssociationView').SourceFileName or '')
        except Exception:continue
        if name and (folder/name).suffix.lower() in ('.a3d','.m3d'):found.append(str((folder/name).resolve()))
    return list(dict.fromkeys(found))
def match43(state,read=False,deadline=None):
    """Links of the drawings. New and changed files are read in KOMPAS until the deadline, the rest is counted in pending43."""
    root=Path(state['rows'][0]['filename']).parent
    if not root.is_dir():return
    try:pdfdir=export_dirs43(root,prefs_load().get('okbspLook',{}).get('export43',{}))['PDF']
    except Exception:pdfdir=root/'PDF'
    bypath=defaultdict(list)
    byname=defaultdict(set)
    for r in state['rows']:
        if not r['file']:continue
        model=Path(r['filename'])
        bypath[model].append(r)
        byname[model.name.casefold()].add(model)
    cacheFile=storage/('cdw43-'+ident(str(root))+'.json')
    try:cache=json.loads(cacheFile.read_text('utf8'))
    except Exception:cache={}
    active=None
    missing=[];pending=0;done=0
    for d in {root,root/'CDW',root/'Чертежи'}|{p.parent for p in bypath if p.is_relative_to(root)}:
        if not d.is_dir() or d.resolve()!=d:continue
        for f in d.glob('*.cdw'):
            try:
                if not f.is_file() or f.resolve()!=f:continue
                k=ident(str(f).casefold())
                st=f.stat()
                version=[st.st_size,st.st_mtime_ns]
                saved=cache.get(str(f),{})
                # Links read before the views were known are read once more; till then the former links serve.
                old=saved.get('version')==version
                if not old or 'views' not in saved:
                    mark=(str(f),tuple(version),state.get('stamp'))
                    if mark in failed43:
                        if not old:missing.append(f.name);continue
                    elif not read or deadline is not None and time.monotonic()>=deadline and (done or not deadline):
                        pending+=1
                        if not old:continue
                    else:
                        done+=1;failed43.add(mark)
                        if active is None:
                            connect()
                            active=opened()
                        with document(f,active) as doc:
                            refs=[str(x) for x in links(doc) if x.suffix.lower() in ('.a3d','.m3d')]
                            try:views=views43(doc)
                            except Exception:views=[]
                        saved={'version':version,'refs':refs,'views':views}
                        failed43.discard(mark)
                        if f not in active or not active[f].Changed:cache[str(f)]=saved
                refs=[Path(x) for x in saved['refs']]
                # The views of the sheet name the main model: with one project model in them the drawing is its own.
                main=[Path(x) for x in saved.get('views',[]) if Path(x) in bypath or Path(x).name.casefold() in byname]
                if len({x.name.casefold() for x in main})==1:refs=main[:1]
                # An assembly drawing often shows parts too: with one assembly on the sheet it belongs to that assembly.
                # Library assemblies (PLib_ bearings, collars) and files outside the project do not count.
                if len({x.name.casefold() for x in refs})!=1:
                    refs=[x for x in refs if x.suffix.lower()=='.a3d' and not x.stem.casefold().startswith('plib_') and (x in bypath or x.name.casefold() in byname)]
                    # Several assemblies on the sheet (АШСД.09.00.00СБ shows its subassemblies): the one with the number of the drawing.
                    same=[x for x in refs if token(index(x.stem))==token(index(f.stem))]
                    if same:refs=same
                    if len({x.name.casefold() for x in refs})!=1:continue
                targets=set(refs)&bypath.keys()
                if not targets:targets=byname.get(refs[0].name.casefold(),set())
                if len(targets)!=1:continue
                target=next(iter(targets))
                state['files'][k]=str(f)
                for r in state['rows']:
                    if k in r['docs'] and Path(r['filename'])!=target:r['docs'].remove(k)
                for r in bypath[target]:
                    if k not in r['docs']:r['docs'].append(k)
            except Exception:missing.append(f.name)
    if read:
        try:save_json(cacheFile,cache)
        except OSError:pass
        state['unchecked43']=missing
    state['pending43']=pending
    for r in state['rows']:
        for k in r.get('spw',[])+r.get('docs',[]):
            if k not in state['files']:continue
            f=Path(state['files'][k])
            spec=f.suffix.lower()=='.spw'
            for folder in dict.fromkeys([pdfdir,root/'PDF',f.parent] if k not in state['external44'] else [f.parent/'PDF',f.parent]):
                path=folder/(f.stem+(' — Спецификация' if spec else '')+'.pdf')
                if not path.is_file() or path.resolve()!=path:continue
                # A drawing named as the specification: its PDF of A4 sheets is the specification. A drawing on A4 with its own name (…СБ) keeps its PDF.
                if not spec and r.get('a') and f.stem.casefold() in spec_stems43(state,r) and spec_sheets(path):continue
                pk=ident(str(path).casefold())
                state['files'][pk]=str(path)
                if spec:state['specPdf'][k]=pk
                elif pk not in r['pdf']:r['pdf'].insert(0,pk)
                break

def extras43(folder,rows,tree,state):
    linked={Path(p) for p in state['files'].values()}
    known=tree|{folder/r['file'] for r in rows}
    for base,dirs,files in os.walk(folder):
        d=Path(base)
        dirs[:]=[x for x in dirs if x.casefold() not in ('trash','.git') and (d/x).resolve()==d/x]
        for name in sorted(files):
            p=d/name
            if p in known or p in linked or name.startswith('~$'):continue  # ~$: locks of KOMPAS and Office
            try:
                if p.resolve()!=p or not p.is_file():continue
                rows.append(dict(id=ident(str(p)),file=str(p.relative_to(folder)),status='Для обзора · связь не подтверждена',size=p.stat().st_size,extra43=True))
            except OSError:pass
