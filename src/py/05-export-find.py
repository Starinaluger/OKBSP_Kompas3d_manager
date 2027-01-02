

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
def archive_name200(stem):
    """The name of a PDF of the archive without its tails: (designation and name, a specification, with a watermark). See archive42."""
    marked=spec=False
    while True:
        m=re.search(r'\s*(?:( — с водяным знаком)|( — Спецификация)|\((?:[АA]\d(?:[×x]\d+)?\+?)+\)|_\d+)$',stem,re.I)
        if not m:return stem.strip(),spec,marked
        marked=marked or bool(m[1]);spec=spec or bool(m[2]);stem=stem[:m.start()]
def archive_drop200(state,doc=None):
    """The PDF of the archive goes away from the rows: of one drawing after a new PDF, of all before the next search."""
    kept=state.setdefault('archive200',{})
    for pk in [k for k,v in kept.items() if doc is None or v==doc]:
        del kept[pk]
        for r in state['rows']:
            if pk in r.get('pdf',[]):r['pdf'].remove(pk)
        for k in [k for k,v in state.get('specPdf',{}).items() if v==pk]:del state['specPdf'][k]
def archive_find200(state,root):
    """A drawing or a specification without a PDF of its own gets the one of the archive, found by the designation in the name.
    state['archive200']: {PDF: its CDW or SPW}, the interface compares their dates."""
    archive_drop200(state)
    try:folder=export_dirs43(root,prefs_load().get('okbspLook',{}).get('export43',{}))['PDF_archive']
    except Exception:folder=root/'PDF_archive'
    if not folder.is_dir():return
    found=[]
    for f in folder.glob('*.pdf'):
        try:
            title,spec,marked=archive_name200(f.stem)
            if f.is_file() and f.resolve()==f:found.append((marked,-f.stat().st_mtime_ns,f,title,spec))
        except OSError:pass
    # The newest first; those with a watermark are taken only when there is nothing else.
    found.sort(key=lambda x:x[:2])
    owners=defaultdict(set)
    for r in state['rows']:
        if r.get('file') and (r.get('mark') or '').strip():owners[r['mark'].strip().casefold()].add(r['filename'])
    def take(marks,spec,fits=lambda f:True):
        for mark in marks:
            # «…001-02» is another version of «…001», «…001СБ» another document.
            rule=re.compile(re.escape(mark)+r'(?=$|[ _–]|-(?!\d{2}(?:\D|$)))',re.I)
            for _,_,f,title,s in found:
                if s==spec and rule.match(title) and fits(f):return f
    def add(f,doc):
        k=ident(str(f).casefold());state['files'][k]=str(f);state['archive200'][k]=doc
        return k
    done={}
    for r in state['rows']:
        mark=(r.get('mark') or '').strip()
        # One designation on two models: the archive cannot say whose PDF it is.
        if not r.get('file') or not mark or mark=='—' or len(owners[mark.casefold()])>1:continue
        for k in r.get('spw',[]):
            if k in state['specPdf'] or k in state.get('external44',{}) or k not in state['files']:continue
            f=take([mark],True)
            if f:state['specPdf'][k]=add(f,k)
        docs=[k for k in r.get('docs',[]) if k in state['files'] and Path(state['files'][k]).suffix.lower()=='.cdw' and Path(state['files'][k]).is_relative_to(root)]
        stems=spec_stems43(state,r)
        own=[Path(state['files'][k]) for k in r.get('pdf',[]) if k in state['files'] and k not in state['archive200']]
        own=[f for f in own if not (r.get('a') and f.stem.casefold() in stems and spec_sheets(f))]
        for k in docs:
            stem=Path(state['files'][k]).stem
            if any(f.stem.casefold()==stem.casefold() for f in own) or len(docs)==1 and own:continue
            if not done.get(k):
                # The code of the document (СБ, Э4, РЭ) and the version (-01) of the drawing itself have to be in the name too.
                m=re.match(r'^\S*?\d(-\d{2})?(?: ?(СБ)|([А-ЯЁ]{2,3}|[А-ЯЁ]\d))?(?=[ _-]|$)',stem)
                code=m and (m[2] or m[3]);own_mark=mark+m[1] if m and m[1] and not mark.endswith(m[1]) else mark
                marks=[own_mark+code,own_mark+' '+code] if code else [own_mark+'СБ',own_mark+' СБ',own_mark] if r.get('a') else [own_mark]
                f=take(marks,False,lambda f:not (r.get('a') and not code and spec_sheets(f)))
                done[k]=add(f,k) if f and ident(str(f).casefold()) not in state['archive200'] else None
            if done[k] and done[k] not in r['pdf']:r['pdf'].append(done[k])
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
    missing=[];pending=0;done=0;linked=[]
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
                # A subassembly opened alone can be the only local A3D among the
                # dependencies of its parent's drawing. The view still belongs to the parent.
                views=saved.get('views',[])
                outside=not main and len(views)==1 and Path(views[0]).suffix.lower()=='.a3d' and Path(views[0]) in refs
                if outside:refs=[Path(views[0])]
                elif len({x.name.casefold() for x in main})==1:refs=main[:1]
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
                if not outside and len(targets)!=1:continue
                target=None if outside else next(iter(targets))
                if target is not None:
                    state['files'][k]=str(f);linked.append(k)
                for r in state['rows']:
                    if Path(r['filename'])==target:continue
                    if k in r['docs']:r['docs'].remove(k)
                    # The PDF was found by the same number in the name: it goes away together with the drawing of the other model.
                    if any(Path(state['files'].get(d,'')).stem.casefold()==f.stem.casefold() for d in r['docs']):continue
                    r['pdf']=[p for p in r['pdf'] if Path(state['files'].get(p,'')).stem.casefold()!=f.stem.casefold()]
                for r in bypath.get(target,()):
                    if k not in r['docs']:r['docs'].append(k)
            except Exception:missing.append(f.name)
    if read:
        try:save_json(cacheFile,cache)
        except OSError:pass
        state['unchecked43']=missing
    state['pending43']=pending;state['linked200']=linked   # the drawings bound to their object by the link in КОМПАС, not by the name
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
    archive_find200(state,root)
    datasheets200(state)
    own_names200(state)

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
