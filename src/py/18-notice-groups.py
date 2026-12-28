# The notices that are being prepared (the user's request of 2026-12-24): rows of «Структура» → a group of notices, one for a row.
# The bureau gives the numbers later, until then a notice lives under the name of its row. Nothing is written into the documents.
# %LOCALAPPDATA%\OKBSP\ProjectManager\notice-groups-<project>.json:
#   {rev, groups: [{id, name, created, items: [{id, name, number, izm, mark, docs}]}]}
# izm is the number of the change the notice brings; docs are paths from the folder of the project.
def notice_groups_path200():return storage/('notice-groups-'+snapshot['project']+'.json')
def notice_groups_read200():
    path=notice_groups_path200()
    if not path.exists():return dict(rev=0,groups=[])
    try:
        saved=json.loads(path.read_text('utf8'));return dict(rev=int(saved['rev']),groups=list(saved['groups']))
    except (OSError,ValueError,KeyError,TypeError):raise ValueError('Файл с группами извещений не читается: '+str(path))

def notice_izm200(p):
    """(the last change written in the title block or in the register, its notice). (0, '') when there is none or no way to tell."""
    try:data=journal_read200(Path(p))
    except Exception:return 0,''
    best=(0,'')
    for x in data['changes']+data['register']:
        m=re.match(r'\s*(\d{1,2})(?!\d)',str(x['izm'] or ''))
        if m and int(m[1])>best[0]:best=(int(m[1]),x['number'])
    return best
def notice_docs200(r):
    files=snapshot['files']
    return [k for k in dict.fromkeys([*(r.get('docs') or []),*(r.get('spw') or [])]) if Path(files.get(k,'')).suffix.lower() in ('.cdw','.spw')]
def notice_rel200(path,base):
    p=Path(path);return str(p.relative_to(base)) if p.is_relative_to(base) else str(p)

def notice_groups_view200(saved):
    base=project_base(rootfile());keys={str(p).casefold():k for k,p in snapshot['files'].items()}
    doc=lambda x:dict(path=x,name=Path(x).name,key=keys.get(str(base/x).casefold(),''))
    return dict(rev=saved['rev'],groups=[dict(g,items=[dict(x,docs=[doc(d) for d in x['docs']]) for x in g['items']]) for g in saved['groups']])
def notice_groups_write200(saved):
    saved=dict(rev=saved['rev']+1,groups=saved['groups']);save_json(notice_groups_path200(),saved);return notice_groups_view200(saved)

def notice_group_new200(uids):
    import uuid
    want=set(uids or []);base=project_base(rootfile());saved=notice_groups_read200();files=snapshot['files']
    planned={};items=[];skipped=[];seen=set()
    for g in saved['groups']:
        for x in g['items']:
            for d in x['docs']:planned[d.casefold()]=max(planned.get(d.casefold(),0),x['izm'])
    for r in snapshot['rows']:
        if r['uid'] not in want:continue
        name=' '.join(str(x).strip() for x in (r.get('mark'),r.get('name')) if str(x or '').strip()) or Path(r.get('filename') or 'Без названия').stem
        keys=notice_docs200(r)
        if not keys:skipped.append(name);continue
        # One part stands in several rows of the tree: its drawing is changed once.
        if tuple(keys) in seen:continue
        seen.add(tuple(keys));docs=[notice_rel200(files[k],base) for k in keys]
        last=max([notice_izm200(files[k])[0] for k in keys]+[planned.get(d.casefold(),0) for d in docs])
        items.append(dict(id=uuid.uuid4().hex[:12],name=name[:200],number='',izm=min(99,last+1),mark=str(r.get('mark') or ''),docs=docs))
    require(items,'У выбранных строк нет чертежей и спецификаций, извещение писать не на что')
    names={g['name'] for g in saved['groups']};first='Извещения от '+time.strftime('%d.%m.%Y');name=first;n=1
    while name in names:n+=1;name=first+' ('+str(n)+')'
    group=dict(id=uuid.uuid4().hex[:12],name=name,created=time.strftime('%Y-%m-%d'),items=items)
    saved['groups'].insert(0,group)
    return dict(notice_groups_write200(saved),added=group['id'],skipped=skipped)

def notice_group_save200(groups,rev):
    """The whole list as the window shows it: names, numbers, order, what was taken away."""
    saved=notice_groups_read200()
    require(rev==saved['rev'],'Извещения изменены в другом окне. Откройте их заново.')
    require(isinstance(groups,list) and len(groups)<=500,'Неверный список извещений')
    line=lambda x,n:' '.join(str(x or '').split())[:n];out=[];ids=set()
    def own(x):
        key=str(x['id']);require(re.fullmatch(r'[0-9a-f]{12}',key) and key not in ids,'Неверный список извещений');ids.add(key);return key
    for g in groups:
        items=[]
        for x in g['items']:
            izm=int(x['izm']);docs=[str(d) for d in x['docs']]
            require(1<=izm<=99,'Номер изменения: от 1 до 99')
            require(len(docs)<=100 and all(0<len(d)<=1000 for d in docs),'Неверный список документов')
            items.append(dict(id=own(x),name=line(x['name'],200) or 'Без названия',number=line(x.get('number'),100),izm=izm,mark=line(x.get('mark'),200),docs=docs))
            if 'details' in x:items[-1]['details']=notice_details200(x['details'])
        if items:out.append(dict(id=own(g),name=line(g['name'],200) or 'Без названия',created=line(g.get('created'),10),items=items))
    return notice_groups_write200(dict(rev=saved['rev'],groups=out))

def notice_groups_action200(params):
    action=params['action']
    if action=='groups':return notice_groups_view200(notice_groups_read200())
    if action=='group-new':return notice_group_new200(params.get('uids'))
    if action=='group-save':return notice_group_save200(params.get('groups'),params.get('rev'))
    # The change every document of the project has now: {key: {n, number, id of the notice for the journal}}.
    out={}
    for k in dict.fromkeys(k for r in snapshot['rows'] if not r.get('excluded') for k in notice_docs200(r)):
        n,number=notice_izm200(snapshot['files'][k])
        if n:out[k]=dict(n=n,number=number,id=notice_key200(number))
    return dict(izm=out)
