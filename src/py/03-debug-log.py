# The debug log: what was asked, which files were opened, how long it took and the whole error. One file a day in the folder of
# the settings, never in a project. It must not stop the work: an error of the log itself is dropped.
import threading,traceback
LOG_DAYS200=14
# Requests that write files or make documents. The others are logged only when they fail or take long.
LOGGED200=('/apply','/specNumber200','/spwStamp200','/specFormats200','/specDocuments200','/change46','/repair45','/projection','/cdw','/datasheet200','/remove','/trash','/restore','/excel','/export','/print','/update')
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
def logged200(path,params,work):
    on=path in LOGGED200;started=time.perf_counter()
    if on:
        log200('> '+path+' '+json.dumps(params,ensure_ascii=False)[:1500])
        log_now200.on=True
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
    finally:log_now200.on=False
