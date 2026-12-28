# «Сдано в архив» (the user's request of 2026-12-27): the drawings and the specifications that were handed over, with the date.
# A copy of each is kept, so that what has changed since can be told later. The documents themselves are never written.
# %LOCALAPPDATA%\OKBSP\ProjectManager\archive-<project>.json:
#   {rev, items: {path from the folder of the project: {date, hash, size, stat, mark, past: [{date, hash, size}]}}}
# archive\<project>\<hash>.<cdw|spw> — the copies. Asked through /notices200 with the actions «archive» and «archive-save».
archive_hash200={}
def archive_path200():return storage/('archive-'+snapshot['project']+'.json')
def archive_read200():
    path=archive_path200()
    if not path.exists():return dict(rev=0,items={})
    try:
        saved=json.loads(path.read_text('utf8'));return dict(rev=int(saved['rev']),items=dict(saved['items']))
    except (OSError,ValueError,KeyError,TypeError):raise ValueError('Файл с отметками «Сдано в архив» не читается: '+str(path))
def archive_docs200():
    """{key of the file: (its path, the designation of its object)}"""
    out={};files=snapshot['files']
    for r in snapshot['rows']:
        for k in notice_docs200(r):out.setdefault(k,(Path(files[k]),str(r.get('mark') or '').strip()))
    return out
def archive_sum200(p,stat):
    key=(str(p).casefold(),stat)
    if key not in archive_hash200:
        if len(archive_hash200)>5000:archive_hash200.clear()
        archive_hash200[key]=hashlib.sha256(p.read_bytes()).hexdigest()
    return archive_hash200[key]
def archive_match200(items,docs,base):
    """{key: path in items}. A renamed document is found by its content, then by the designation when only one fits."""
    names={k:notice_rel200(p,base) for k,(p,_) in docs.items()};by={x.casefold():x for x in items}
    out={k:by[n.casefold()] for k,n in names.items() if n.casefold() in by};free=[k for k in docs if k not in out]
    for name,x in items.items():
        if name in out.values() or (base/name).exists():continue
        ext=Path(name).suffix.lower();near=[k for k in free if docs[k][0].suffix.lower()==ext and docs[k][0].is_file()]
        same=[k for k in near if docs[k][0].stat().st_size==x['size'] and archive_sum200(docs[k][0],pathstat(docs[k][0]))==x['hash']] or [k for k in near if x.get('mark') and docs[k][1]==x['mark']]
        if len(same)==1:out[same[0]]=name;free.remove(same[0])
    return out
def archive_view200(saved=None):
    saved=saved or archive_read200();docs=archive_docs200();out={}
    for k,name in archive_match200(saved['items'],docs,project_base(rootfile())).items():
        x=saved['items'][name];p=docs[k][0];stat=pathstat(p)
        try:changed=bool(stat) and stat!=x['stat'] and archive_sum200(p,stat)!=x['hash']
        except OSError:changed=False
        out[k]=dict(date=x['date'],changed=changed,past=[y['date'] for y in x['past']])
    return dict(rev=saved['rev'],items=out)
def archive_keep200(p):
    """The file is read once: the copy and the hash are of the same content."""
    stat=pathstat(p);raw=p.read_bytes();require(raw and pathstat(p)==stat,'файл сейчас записывается')
    digest=hashlib.sha256(raw).hexdigest();folder=storage/'archive'/snapshot['project'];folder.mkdir(parents=True,exist_ok=True)
    copy=folder/(digest+p.suffix.lower())
    if not copy.exists():
        tmp=copy.with_suffix('.tmp');tmp.write_bytes(raw);tmp.replace(copy)
    return dict(hash=digest,size=len(raw),stat=stat)
def archive_save200(params):
    """date '' takes the last mark away (the one before it comes back); only: the date is corrected, the copy stays."""
    saved=archive_read200();require(params.get('rev')==saved['rev'],'Отметки изменены в другом окне. Откройте окно ещё раз.')
    date=str(params.get('date') or '');docs=archive_docs200();base=project_base(rootfile());keys=list(dict.fromkeys(params.get('keys') or []))
    if date:
        try:require(re.fullmatch(r'\d{4}-\d\d-\d\d',date) and '1990-01-01'<=time.strftime('%Y-%m-%d',time.strptime(date,'%Y-%m-%d')),'')
        except ValueError:raise ValueError('Неверная дата сдачи в архив')
        require(date<=time.strftime('%Y-%m-%d'),'Дата сдачи в архив ещё не наступила')
    require(keys and all(k in docs for k in keys),'Документов нет в проекте. Обновите проект.')
    items=saved['items'];known=archive_match200(items,docs,base);bad=[];done=0
    for k in keys:
        p,mark=docs[k];x=items.get(known.get(k,''));name=notice_rel200(p,base)
        if not date:
            if not x:continue
            items.pop(known[k])
            if x['past']:items[name]=dict(x['past'][-1],stat='',mark=x.get('mark',''),past=x['past'][:-1])
            done+=1;continue
        if x and params.get('only'):x['date']=date;done+=1;continue
        try:kept=archive_keep200(p)
        except (OSError,ValueError) as e:bad.append(p.name+' · '+(getattr(e,'strerror',None) or str(e)));continue
        past=list(x['past']) if x else []
        # The same content handed over again is a corrected date, not a new delivery.
        if x and x['hash']!=kept['hash']:past.append({y:x[y] for y in ('date','hash','size')})
        if x:items.pop(known[k])
        items[name]=dict(kept,date=date,mark=mark,past=past);done+=1
    if done:saved=dict(rev=saved['rev']+1,items=items);save_json(archive_path200(),saved)
    return dict(archive_view200(saved),done=done,bad=bad)
