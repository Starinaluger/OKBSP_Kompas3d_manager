# The graph of an assembly for the program itself (the user's request of 2026-12-24, docs/RIPPLE.md): one question, «what will this
# edit touch». The nodes are files: assemblies, parts, drawings, specifications, PDF. The edges are gathered from what was read
# before: the table (where a part stands, its drawings, specifications and PDF) and the saved index of links of the whole folder
# (03-kompas.py), which knows the assemblies outside of the table too. Nothing is stored here and КОМПАС is not asked.
# The writing (papers200, follow_names200, apply_changes) and the windows before it take the answer from the same functions.
GRAPH_KINDS200={'.a3d':'asm','.m3d':'part','.cdw':'draw','.spw':'spec','.pdf':'pdf'}
GRAPH_ORDER200=('asm','part','spec','draw','pdf')

def own_papers200(r):
    """The keys of the documents of an object itself: its drawings and its specifications."""
    return [*(r.get('docs') or []),*(r.get('spw') or [])]
def holders200(rows,filename):
    """The uids of the assemblies of the table a file stands in, whatever its embodiment."""
    return dict.fromkeys(rows[r['parent']]['uid'] for r in rows if r['filename']==filename and r['parent'] is not None)
def paper_keys200(rows,names,noted):
    """The documents that take a new name, designation, note or section: {key: why}. names, noted: as in papers200."""
    byid={r['uid']:r for r in rows};why={}
    for r in rows:
        if r['file'] and {'name','mark'}.intersection(names.get(Path(r['filename']),{}).get(r['emb'] or 0,{})):
            for key in own_papers200(r):why.setdefault(key,'штамп')
        elif r['file'] and 'mat' in names.get(Path(r['filename']),{}).get(r['emb'] or 0,{}):
            for key in r['docs']:why.setdefault(key,'материал в штампе')
    for uid in noted:
        for key in (byid[uid].get('spw') or [])[:1]:why[key]='строка и штамп' if why.get(key) else 'строка'
    return why
def above200(rows,p):
    """All the assemblies of the table over a file: a writing rebuilds them one after another."""
    found=set();stack=[p]
    while stack:
        now=stack.pop()
        for r in rows:
            if r['parent'] is None or Path(r['filename'])!=now:continue
            up=Path(rows[r['parent']]['filename'])
            if up not in found:found.add(up);stack.append(up)
    return found

def saved_links200(folder,root=None):
    """The links read before: ({file: its links}, the files of the project whose links are not known or have changed since)."""
    path=refcachefile(folder)
    # Read at one go without holding the file: the graph is also drawn while a writing renews this index (28-run.py).
    try:saved=json.loads(read_shared200(path).decode('utf8'));when=path.stat().st_mtime_ns
    except (OSError,ValueError):saved={};when=0
    try:draws=json.loads(read_shared200(storage/('cdw43-'+ident(str(root))+'.json')).decode('utf8')) if root else {}
    except (OSError,ValueError):draws={}
    known={};unread=[]
    for p in projectfiles(folder):
        x=saved.get(str(p)) or {}
        # The entries of older versions have no version: the file must not be newer than the index.
        if isinstance(x.get('refs'),list) and (x['v']==pathstat(p) if x.get('v') else p.stat().st_mtime_ns<=when):known[p]={Path(t) for t in x['refs']}
        # The links of the drawings are also read apart, right after a writing (match43).
        elif ':'.join(map(str,reversed((draws.get(str(p)) or {}).get('version') or ['?'])))==pathstat(p):known[p]={Path(t) for t in draws[str(p)].get('refs') or []}
        else:unread.append(p)
    return known,unread

def prints200(rows,state,key):
    """The PDF made from a drawing or a specification."""
    files=state.get('files') or {}
    if (state.get('specPdf') or {}).get(key):return [state['specPdf'][key]]
    stem=Path(files.get(key,'')).stem.casefold();archive=state.get('archive200') or {};found=[]
    for r in rows:
        if key not in (r.get('docs') or []):continue
        own=[k for k in r.get('pdf') or [] if archive.get(k)==key or k not in archive and Path(files.get(k,'')).stem.casefold()==stem]
        # The drawing was renamed and its PDF was not: the only two papers of a part belong together.
        if not own and not r.get('a') and r['docs']==[key] and len(r.get('pdf') or [])==1 and r['pdf'][0] not in archive:own=list(r['pdf'])
        found+=own
    return list(dict.fromkeys(found))

def touch200(state,folder,changes,links=None):
    """changes: [{uid, k}] with the keys of /apply. Returns {files: [{file, kind, act, why, by}], unread}.
    act: write — the program writes it; old — it keeps the former text; outside — nobody writes it, look at it yourself.
    by: the numbers of the changes that touch the file, so the page need not ask again when some of them are switched off."""
    rows=state['rows'];files=state.get('files') or {};byid={r['uid']:r for r in rows}
    links=links or None;near=Path(rows[0]['filename']).parent
    out={};rank=dict(write=2,old=1,outside=0);unread=0
    def put(p,act,why,i):
        p=Path(p);x=out.setdefault(p,{})
        if act!='outside' and not p.is_relative_to(folder):act,why='outside','файл вне проекта'
        x.setdefault(act,{}).setdefault(why,set()).add(i)
    def assembly(row,why,i):
        put(row['filename'],'write',why,i)
        for p in above200(rows,Path(row['filename'])):put(p,'write','перестроение',i)
    def papers(names,noted,i):
        for key,why in paper_keys200(rows,names,noted).items():
            p=Path(files.get(key,''))
            if p.suffix.lower() not in ('.cdw','.spw') or not p.is_file():continue
            put(p,'write',why,i)
            for pk in prints200(rows,state,key):put(files[pk],'old','выпускается отдельно',i)
    for i,ch in enumerate(changes):
        r=byid.get(ch.get('uid'));k=ch.get('k')
        if not r:continue
        if k in ('section130','note200','layer','tie200','spec200') or r.get('virtual46') and k in ('name','mark','virtualMass46'):
            if r['parent'] is None:continue
            parent=rows[r['parent']];assembly(parent,'свойство детали в сборке',i)
            if k not in ('layer','virtualMass46'):papers({},{parent['uid']:1},i)
            continue
        if not r['file']:continue
        p=Path(r['filename'])
        if k=='idx':
            if links is None:links=saved_links200(folder,near)
            known,late=links;unread=len(late)
            put(p,'write','новое имя файла',i)
            for q in above200(rows,p):put(q,'write','перестроение',i)
            # The specification of an assembly holds the files of its rows, though its links may not have been read yet.
            for uid in holders200(rows,r['filename']):
                for key in (byid[uid].get('spw') or [])[:1]:
                    if Path(files.get(key,'')).is_file():put(files[key],'write','ссылка на файл',i)
            for q,targets in known.items():
                if p in targets and q!=p:
                    put(q,'write','ссылка на файл',i)
                    for up in above200(rows,q):put(up,'write','перестроение',i)
            continue
        assembly(r,'свойства',i)
        if k in ('name','mark'):
            papers({p:{r['emb'] or 0:{k:1}}},holders200(rows,r['filename']),i)
            # An assembly nobody opened with this table: a component with a name of its own there keeps it.
            if links is None:links=saved_links200(folder,near)
            table={Path(x['filename']) for x in rows if x['file']}
            for q,targets in links[0].items():
                if q.suffix.lower()=='.a3d' and p in targets and q not in table:put(q,'outside','сборки нет в таблице',i)
        elif k=='mat' and not r['a']:
            for key in r.get('docs') or []:
                if Path(files.get(key,'')).is_file():put(files[key],'write','материал в штампе',i)
    result=[]
    for p,acts in out.items():
        # One line for each act: a file written because of one change may stay old because of another.
        for act,why in acts.items():
            if act!='write' and 'write' in acts and act=='outside':continue
            result.append(dict(file=str(p),name=p.name,kind=GRAPH_KINDS200.get(p.suffix.lower(),'part'),act=act,why={w:sorted(n) for w,n in why.items()},by=sorted(set().union(*why.values()))))
    result.sort(key=lambda x:(-rank[x['act']],GRAPH_ORDER200.index(x['kind']),x['name'].casefold()))
    return dict(files=result,unread=unread)

def around200(state,folder,uid,links=None):
    """The files bound to one object, for the picture («Показать граф»): {nodes, edges, unread, parts}. col: 0 — the object itself,
    1 — what depends on it directly, 2 and on — what depends on those. does: what a new name of the object (name) or of its file
    (idx) means for the file: [act, why] as in touch200, or nothing."""
    rows=state['rows'];files=state.get('files') or {};r=next(x for x in rows if x['uid']==uid)
    own=Path(r['filename']) if r['file'] else None;links=links or saved_links200(folder,Path(rows[0]['filename']).parent)
    nodes={};edges=[]
    def put(p,col,start=None):
        if p not in nodes:nodes[p]=dict(id=len(nodes),file=str(p),name=p.name,kind=GRAPH_KINDS200.get(p.suffix.lower(),'part'),col=col,does={})
        if start is not None and [start,nodes[p]['id']] not in edges and start!=nodes[p]['id']:edges.append([start,nodes[p]['id']])
        return nodes[p]['id']
    def paper(key,start):
        p=Path(files.get(key,''))
        if not p.suffix or not p.is_file():return
        at=put(p,1,start)
        # The views of a drawing older than its models (late_models200, 18-spec-preview.py).
        if p.suffix.lower()=='.cdw' and late_models200(p,state):nodes[p]['views']=True
        for pk in prints200(rows,state,key):
            q=Path(files[pk]);put(q,2,at)
            # Two seconds: the program writes the document and its PDF one right after the other.
            try:nodes[q]['late']=q.stat().st_mtime+2<p.stat().st_mtime
            except OSError:pass
    # A virtual component has no file: its place is the assembly it stands in.
    me=put(own or Path(r['name'] or r['mark'] or 'Виртуальная позиция'),0)
    for key in own_papers200(r) if own else ():paper(key,me)
    parents={rows[x['parent']]['uid'] for x in rows if x['filename']==r['filename'] and x['parent'] is not None} if own else {rows[r['parent']]['uid']}
    for x in rows:
        if x['uid'] in parents:
            for key in (x.get('spw') or [])[:1]:paper(key,me)
    level=[Path(x['filename']) for x in rows if x['uid'] in parents];start={p:[me] for p in level};col=1
    while level:
        up=[]
        for p in dict.fromkeys(level):
            # An assembly over several others gets a line from each of them.
            seen=p in nodes
            for a in start[p]:at=put(p,col,a)
            if seen:continue
            for x in rows:
                if x['parent'] is not None and Path(x['filename'])==p:
                    q=Path(rows[x['parent']]['filename']);start.setdefault(q,[]).append(at);up.append(q)
        level=up;col+=1
    # The rest of the folder: assembly drawings and the assemblies that are not in the table.
    for q,targets in links[0].items():
        if own and own in targets and q not in nodes:put(q,1,me)
    for k in ('name','idx','mat','section130','layer','tie200','spec200') if own else ('name','virtualMass46','section130','spec200'):
        for x in touch200(state,folder,[dict(uid=uid,k=k)],links)['files']:
            p=Path(x['file'])
            if p not in nodes:put(p,1,me)
            does=nodes[p]['does']
            if k not in does or x['act']=='write':does[k]=[x['act'],', '.join(x['why'])]
    return dict(nodes=list(nodes.values()),edges=edges,unread=len(links[1]),parts=sum(1 for x in rows if x['parent']==r['id']),virtual=own is None)

def graph200(params,state=None):
    """state: the project of the page, given when the graph is asked beside a working request (23-http.py)."""
    state=state or snapshot;folder=project_base(Path(state['rows'][0]['filename']))
    if params.get('uid'):
        require(any(r['uid']==params['uid'] and (r['file'] or r['parent'] is not None) for r in state['rows']),'Объекта нет в таблице. Обновите проект.')
        return around200(state,folder,params['uid'])
    changes=[dict(uid=str(x.get('uid')),k=str(x.get('k'))) for x in params.get('changes') or [] if isinstance(x,dict)][:2000]
    return touch200(state,folder,changes)

def versions_all200(state):
    return {p:pathstat(p) for p in {*(Path(f) for f in (state.get('files') or {}).values()),*(Path(r['filename']) for r in state['rows'] if r['file'])}}
def unforeseen200(plan,before,known):
    """The files of the table that have changed during a writing though neither the graph nor the copies knew of them. For the log:
    such a name means that an edge is missing here."""
    named={Path(x['file']) for x in plan['files'] if x['act']=='write'}|set(known)
    return sorted(p.name for p,v in before.items() if p not in named and pathstat(p) not in ('',v))
