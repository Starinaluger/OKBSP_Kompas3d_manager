# The debug log: what was asked, which files were opened, how long it took and the whole error. One file a day in the folder of
# the settings, never in a project. It must not stop the work: an error of the log itself is dropped.
import threading,traceback
LOG_DAYS200=14
# Requests that write files or make documents. The others are logged only when they fail or take long.
LOGGED200=('/solidNotes2','/saveView2','/videoSave2','/guideQr2','/assemblyGuide2','/notices200','/apply','/specNumber200','/spwStamp200','/specFormats200','/specDocuments200','/change46','/repair45','/modelBind200','/projection','/cdw','/datasheet200','/remove','/trash','/restore','/excel','/export','/print','/update')
log_lock200=threading.Lock()
log_now200=threading.local()
log_last200={}
def log_folder200():return storage/'Журнал'
def log200(text):
    try:
        with log_lock200:
            folder=log_folder200();p=folder/(time.strftime('%Y-%m-%d')+'.log')
            if not p.exists():
                folder.mkdir(parents=True,exist_ok=True)
                days=sorted(f for f in folder.glob('*.log') if re.fullmatch(r'\d{4}-\d{2}-\d{2}',f.stem))
                for f in days[:max(0,len(days)+1-LOG_DAYS200)]:f.unlink()
            with p.open('a',encoding='utf8') as out:out.write(time.strftime('%H:%M:%S')+' ['+str(threading.get_ident()%10000)+'] '+text.replace('\n','\n    ')+'\n')
    except Exception:pass
def log_file200(p,what):
    """A file КОМПАС opens or closes while a logged request works."""
    if getattr(log_now200,'on',False):log200('  '+what+' '+p.name)
# Where the time of a writing goes. A lap lasts until the next one, so nothing falls between them and their sum is the whole time.
LAP_SAY200={'открытие':'открываю','правка':'вписываю','перестроение':'перестраиваю','сохранение':'сохраняю','закрытие':'закрываю'}
LAP_KIND200={'.a3d':'сборка','.m3d':'деталь','.spw':'СП','.cdw':'чертёж'}
def lap200(what,p=None):
    laps=getattr(log_now200,'laps',None)
    if laps is None:return
    now=time.perf_counter()
    if laps:laps[-1][2]=now-laps[-1][3]
    laps.append([what,p.name if p else '',0.0,now])
    step200(what,p)
    if what in FEED_LAP200:feed_say200('lap',FEED_LAP200[what]+(' '+p.name if p else ''))
def lap_now200():
    """The lap that goes on, to be taken up again after a file is closed: lap200(*lap_now200())."""
    laps=getattr(log_now200,'laps',None)
    return (laps[-1][0],Path(laps[-1][1]) if laps[-1][1] else None) if laps else ('программа',None)
def lap_plan200(paths):
    """The files a writing will write: from now on the window says which of them is being written."""
    log_now200.plan=len(set(paths));log_now200.seen=[];log_now200.said=''
def step200(what,p):
    plan=getattr(log_now200,'plan',None)
    if plan is None or native is None:return
    if what in LAP_SAY200 and p:
        seen=log_now200.seen
        if p.name not in seen:seen.append(p.name)
        say=f'Пишу {len(seen)} из {max(plan,len(seen))} · {LAP_KIND200.get(p.suffix.lower(),"файл")} {p.stem} · {LAP_SAY200[what]}'
    elif what in ('чтение','чтение проекта'):say='Проверяю записанное'+(' · '+p.stem if p else '')
    elif what in ('поиск ссылок','резервная копия'):say=dict(zip(('поиск ссылок','резервная копия'),('Ищу ссылки на файл','Делаю резервную копию')))[what]
    else:return
    if say==log_now200.said:return
    log_now200.said=say
    try:native.run_js('window.showScanProgress122?.('+json.dumps(say,ensure_ascii=True)+')')
    except Exception:pass
# The feed of the window during a writing (99-feed200.js): what is being done this very moment, in plain words.
FEED_LAP200={'возврат файла':'Возвращаю из копии','правка':'Правлю','откат':'Возвращаю файлы из резервной копии','копирование':'Копирую в резерв','открытие':'Открываю для записи','перестроение':'Перестраиваю','сохранение':'Сохраняю','закрытие':'Закрываю','открытие для чтения':'Открываю для чтения','чтение':'Читаю',
             'чтение проекта':'Перечитываю всю сборку','поиск ссылок':'Ищу файлы, которые ссылаются на переименованный','резервная копия':'Делаю резервную копию','завершение':'Завершаю'}
def feed_say200(kind,text):
    if not getattr(log_now200,'feed',False) or native is None:return
    try:native.run_js('window.doing200?.('+json.dumps([kind,text],ensure_ascii=True)+')')
    except Exception:pass
def do200(text,live=False):
    """One action inside a lap: a property, a link, a check. live: a line that is replaced by the next one (a reading of many parts)."""
    if not getattr(log_now200,'feed',False):return
    text=' '.join(str(text).split())[:180]
    if live:
        if time.monotonic()-log_now200.live<.4:return
        log_now200.live=time.monotonic()
    else:log200('    '+text)
    feed_say200('live' if live else 'do',text)
DO_NAMES200={'name':'наименование','mark':'обозначение','mat':'материал','color':'цвет','finish':'оптические свойства','mass':'масса','tt':'технические требования','ra':'неуказанная шероховатость',
             'note200':'примечание','section130':'раздел спецификации','virtualMass46':'масса'}
def do_text200(k,v):return DO_NAMES200.get(k,'графа' if re.match(r'(stamp|text):',str(k)) else str(k))+' → '+('«'+str(v)+'»' if str(v or '').strip() else 'пусто')
def laps_log200(laps):
    """The times in the log: by files, then by kinds of work."""
    if not laps:return
    laps[-1][2]=time.perf_counter()-laps[-1][3]
    files={};kinds={}
    for what,name,spent,_ in laps:
        row=files.setdefault(name or 'без файла',{});row[what]=row.get(what,0)+spent;kinds[what]=kinds.get(what,0)+spent
    whole=sum(kinds.values())
    if whole<1:return
    say=lambda row:' · '.join(k+' '+format(v,'.1f') for k,v in sorted(row.items(),key=lambda x:-x[1]) if v>=.05) or 'меньше 0,1'
    for name,row in files.items():log200('  время '+format(sum(row.values()),'.1f')+' с · '+name+': '+say(row))
    log200('  время по шагам, всего '+format(whole,'.1f')+' с: '+say(kinds))
def logged200(path,params,work):
    notice=path=='/notices200'
    on=path in LOGGED200 and (path!="/solidNotes2" or params.get("action") in ("save","delete")) and (not notice or params.get('action') in ('draft-pdf','draft-save','group-new','group-save','attach','detach'))
    started=time.perf_counter()
    if on:
        log200('> '+path+' '+json.dumps({'action':params.get('action')} if notice or path in ('/guideQr2','/solidNotes2') else params,ensure_ascii=False)[:1500])
        log_now200.on=True;log_now200.laps=[];log_now200.plan=None
        log_now200.feed=path!='/update' and not (isinstance(params,dict) and params.get('quiet'));log_now200.live=0
        lap200('подготовка')
    try:
        result=work()
        spent=time.perf_counter()-started
        if on or spent>5:log200('< '+path+' готово, '+format(spent,'.1f')+' с'+(' · '+str(result['noteWarning']) if isinstance(result,dict) and result.get('noteWarning') else ''))
        return result
    except Exception as error:
        # A poll that fails over and over is one record in a minute.
        same=(path,str(error));now=time.monotonic()
        if on or now-log_last200.get(same,-60)>=60:
            if len(log_last200)>200:log_last200.clear()
            log_last200[same]=now
            log200('! '+path+' ошибка через '+format(time.perf_counter()-started,'.1f')+' с: '+str(error)+'\n'+traceback.format_exc().strip())
        raise
    finally:
        if on:
            try:laps_log200(log_now200.laps)
            except Exception:pass
        log_now200.on=log_now200.feed=False;log_now200.laps=log_now200.plan=None
