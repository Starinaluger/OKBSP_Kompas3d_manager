

def find_specs(state,read=True,later=False):
    state['specPdf']={};state['external44']={}
    rootDir=Path(state['rows'][0]['filename']).parent
    # Restored tabs of older versions have no projectBase: the folder of the project is found on the fly.
    if 'projectBase' not in state:
        try:state['projectBase']=str(project_base(Path(state['rows'][0]['filename'])))
        except Exception:state['projectBase']=str(rootDir)
    dirs={Path(row['filename']).parent for row in state['rows'] if row.get('file') and Path(row['filename']).is_relative_to(rootDir)}
    state['duplicates']={}
    for d in dirs:
        try:state['duplicates'].update(duplicate_paths(p for p in d.iterdir() if p.suffix.lower() in ('.a3d','.m3d') and p.is_file()))
        except OSError:pass
    for r in state['rows']:
        if r['file']:r['idx']=Path(r['filename']).stem
        r['noteKey']=note_key(r)
    folder=Path(state['rows'][0]['filename']).parent
    aliases=readaliases()
    lookup={}
    def library(d):
        if d not in lookup:
            items=defaultdict(list)
            if d.is_dir():
                for p in d.glob('*.spw'):
                    if p.is_file() and p.resolve()==p:
                        for k in {token(p.stem),token(index(p.stem))}:items[k].append(p)
            lookup[d]=items
        return lookup[d]
    for r in state['rows']:
        if not r['a']:continue
        r['spw']=[]
        p=Path(r['filename'])
        if not r['file']:continue
        external=not p.is_relative_to(folder)
        if external and (p.stem.casefold().startswith('plib_') or 'polynomlib' in str(p).casefold()):continue
        base44=p.parent if external else folder
        former=aliases.get(str(p),'')
        stem=re.sub(r'\.(m3d|a3d)$','',p.stem,flags=re.I)
        dirs=dict.fromkeys([p.parent,base44,base44/'SPW',base44/'Спецификации'])
        for name in (p.stem,stem,r['mark'],index(stem),former,index(former),r['name'] if r['parent'] is None else ''):
            if not name:continue
            files=list(dict.fromkeys(f for d in dirs for f in library(d)[token(name)]))
            if external and len(files)>1:
                files=[f for f in files if token(f.stem)==token(name)]
                if len(files)!=1:continue
            if files:
                for f in files:
                    k=ident(str(f).casefold())
                    state['files'][k]=str(f)
                    r['spw'].append(k)
                    if external:state['external44'][k]=base44.parent.name
                    for sub in dict.fromkeys((base44/'PDF',f.parent/'PDF',f.parent,base44)):
                        if not sub.is_dir():continue
                        # A PDF with the plain name of the specification counts only with A4 sheets: another format is the assembly drawing.
                        candidates=[a for a in sub.glob('*.pdf') if re.fullmatch(re.escape(f.stem)+r' — Спецификация(?:_\d+)?',a.stem,re.I) or (a.stem.casefold()==f.stem.casefold() and not any(Path(state['files'][dk]).stem.casefold()==a.stem.casefold() for dk in r['docs'] if dk in state['files']) and (spec_sheets(a) or not pdf_formats(a)))]
                        if candidates:
                            a=max(candidates,key=lambda x:x.stat().st_mtime_ns)
                            pk=ident(str(a).casefold())
                            state['files'][pk]=str(a)
                            state['specPdf'][k]=pk
                            break
                break
    match43(state,read,0 if later else None)
    state['pdfFormats']={k:pdf_formats(Path(v)) for k,v in state['files'].items() if v.lower().endswith('.pdf')}
    order43(state)
    return state


def audit():
    connect()
    root=rootfile()
    folder=root.parent
    if not root.is_file() or folder==folder.parent:raise ValueError('Укажите сохранённую сборку проекта.')
    docs=opened()
    graph,errors,_=dependency_index(folder,docs,False)
    allfiles=list(graph)
    refs=defaultdict(set)
    used={Path(r['filename']) for r in snapshot['rows'] if r['file']}
    for p,targets in graph.items():
        for target in targets:
            if target!=p:refs[target].add(p)
    def closure(seeds):
        result=set(seeds)
        outgoing=defaultdict(set)
        for t,parents in refs.items():
            for parent in parents:outgoing[parent].add(t)
        stack=list(seeds)
        while stack:
            for t in outgoing[stack.pop()]:
                if t not in result:result.add(t);stack.append(t)
        return result
    duplicates=duplicate_paths(allfiles)
    tree=set(used)
    used=closure(used)
    rows=[]
    for p in sorted(allfiles):
        if p in tree or p.suffix.lower() not in ('.m3d','.a3d'):continue
        rel=str(p.relative_to(folder))
        who=sorted(refs[p])
        status='Используется в '+', '.join(str(x.relative_to(folder)) for x in who) if who else 'Связан со сборкой' if p in used else 'Открыт в КОМПАСе' if p in docs else 'Неполная проверка' if errors else ''
        stat=p.stat()
        rows.append(dict(id=ident((str(p),stat.st_size,stat.st_mtime_ns)),file=rel,status=status,size=stat.st_size,duplicate=duplicates.get(str(p))))
    snapshot['outside42']={r['id']:str(folder/r['file']) for r in rows}
    extras43(folder,rows,tree,snapshot)
    return dict(rows=rows,errors=errors,checked=len(allfiles),folder=str(folder))
def newfolder(root,sub):
    basepath=root/sub
    if basepath.resolve()!=basepath:raise ValueError('Папка назначения является ссылкой')
    dest=basepath/(time.strftime('%Y-%m-%d_%H-%M-%S')+'_'+uuid.uuid4().hex[:5])
    dest.mkdir(parents=True)
    return dest
def relocate(pairs):
    moved=[]
    try:
        for src,target in pairs:
            if target.exists() or src.resolve()!=src or target.resolve()!=target:raise ValueError('Конфликт пути '+target.name)
            target.parent.mkdir(parents=True,exist_ok=True)
            src.rename(target)
            moved.append((src,target))
    except Exception:
        for src,target in reversed(moved):
            if not src.exists():target.rename(src)
        raise
