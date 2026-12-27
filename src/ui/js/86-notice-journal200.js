// «Извещения»: the journal of the project (stage 1, the user's request of 2026-12-23). The notices by sets, the documents each one
// changes and where the two disagree. It only reads, КОМПАС is not needed: POST /notices200 {action:'journal'}, 18-notice-journal.py.
// key: the notice that stands open at once (from the window of a number, 83-notices200.js).
var journalWin200=null
const journalWords200={bad:'Не внесено',warn:'Проверить',ok:'В порядке'}
function journal200(key=''){
 if(!data.length)return
 const w=journalWin200={project:snapshot.project,key,open:new Set(key?[key]:[]),got:null,bad:'',said:''}
 izvShell200('check');$('izvBody200').innerHTML='<div id="journal200"></div>'
 journalLoad200(w)
}
const journalLive200=w=>journalWin200===w&&snapshot.project===w.project&&$('dlg').open&&!!$('journal200')
async function journalLoad200(w){
 w.bad=w.said='';w.busy=true;journalPaint200(w)
 try{w.got=await request('/notices200',{action:'journal'})}catch(error){w.bad=error.message}
 w.busy=false
 if(!journalLive200(w))return
 journalPaint200(w)
 if(w.key)$('journal200').querySelector('[data-journal200="'+CSS.escape(w.key)+'"]')?.scrollIntoView({block:'center'})
 w.key=''
}
const journalOwner200=key=>data.find(r=>r.docs?.includes(key)||r.spw?.includes(key))
function journalState200(x){
 const all=[...x.docs.map(d=>d.state),...x.issues.map(i=>i.level)]
 return all.includes('bad')?'bad':all.includes('warn')?'warn':'ok'
}
function journalItem200(w,s,x){
 const state=journalState200(x),main=x.docs[0],count=x.docs.filter(d=>d.state!=='ok').length+x.issues.length
 const button=(act,f,text,tip)=>'<button type="button" data-j200="'+act+'" data-key="'+esc(f.key)+'" title="'+esc(tip)+'">'+text+'</button>'
 // The name of a document says more than its designation: both stand in the line.
 const what=x.change.join(', ')||(main?main.mark:'')||x.number,name=main?main.name.replace(/\.[^.]+$/,''):x.change.length?'файла в проекте нет':'документ не определён'
 const doc=d=>'<li><span><b>'+esc(d.name)+'</b><small class="'+(d.state==='ok'?'':d.state)+'">'+esc(d.text)+'</small></span>'+(journalOwner200(d.key)?button('show',d,'Показать','Показать в «Структуре»'):'')+button('open',d,'Открыть','Открыть в КОМПАСе')+'</li>'
 return '<details data-journal200="'+esc(x.key)+'"'+(w.open.has(x.key)?' open':'')+'><summary><b class="n">'+(x.n?x.n+(s.total?'/'+s.total:''):esc(x.number))+'</b><span class="what"><b>'+esc(what)+'</b> '+esc(name)+'</span><span class="state '+state+'">'+journalWords200[state]+(count?' · '+count:'')+'</span></summary><div class="inside">'+
  (x.issues.length?'<ul class="issues">'+x.issues.map(i=>'<li class="'+i.level+'">'+esc(i.text)+'</li>').join('')+'</ul>':'')+
  (x.docs.length?'<h4>Документы</h4><ul>'+x.docs.map(doc).join('')+'</ul>':'')+
  (x.text.length?'<h4>Содержание изменения</h4><div class="words">'+x.text.map(t=>'<p>'+esc(t.replace(/^П\s?р\s?и\s?м\s?е\s?ч\s?а\s?н\s?и\s?([ея])/,'Примечани$1'))+'</p>').join('')+'</div>':'')+
  (x.file?'<div class="line">'+button('look',x.file,'Просмотр','Показать листы извещения в половине окна')+button('open',x.file,x.file.ext==='.pdf'?'Открыть PDF':'Открыть извещение',(x.file.folder||'папка проекта')+' · '+x.file.name)+(x.pdf?button('open',x.pdf,'PDF',(x.pdf.folder||'папка проекта')+' · '+x.pdf.name):'')+'<small class="muted">'+esc((x.file.folder||'папка проекта')+' · '+x.file.name)+'</small></div>':'')+'</div></details>'
}
function journalPaint200(w){
 const box=$('journal200'),got=w.got
 let html=''
 if(!got)html=w.busy?'<p class="muted" role="status">Читаю чертежи, спецификации и извещения проекта…</p>':''
 else if(!got.sets.length)html='<p>В папке проекта нет извещений, и ни один чертёж или СП на них не ссылается.</p><p class="muted">Извещение узнаётся по бланку КОМПАСа «Извещен. об изменен.». Смотрел в «'+esc(got.base)+'».</p>'
 else html=got.sets.map(s=>{
  const dates=[...new Set(s.items.map(x=>x.date).filter(Boolean))],reasons=[...new Set(s.items.map(x=>x.reason).filter(Boolean))],odd=s.items.filter(x=>journalState200(x)!=='ok').length
  return '<section><h3>'+esc(s.name)+'<small>'+[s.total?'комплект из '+s.total:'',dates.length===1?'от '+dates[0]:dates.length?'даты разные: '+dates.join(', '):'',odd?'проверить: '+odd:'всё внесено'].filter(Boolean).map(esc).join(' · ')+'</small></h3>'+
   (reasons.length===1?'<p class="muted">'+esc(reasons[0])+'</p>':'')+s.issues.map(t=>'<p class="warnBox">'+esc(t)+'.</p>').join('')+
   '<div class="list">'+s.items.map(x=>journalItem200(w,s,x)).join('')+'</div></section>'
 }).join('')
 if(got?.failed.length)html+='<p class="warnBox">Не прочитано файлов: '+got.failed.length+'. '+esc(got.failed.slice(0,5).map(f=>f.name).join(', '))+(got.failed.length>5?' и другие':'')+'.</p>'
 html+='<div class="line foot"><button type="button" data-j200="again"'+(w.busy?' disabled':'')+'>'+(w.bad?'Повторить':'Обновить')+'</button><small role="status" class="'+(w.bad?'bad':'muted')+'">'+esc(w.bad||w.said||(got?'Проверено чертежей и СП: '+got.papers+'. Файлы только читаются.':''))+'</small></div>'
 box.innerHTML=html
 box.onclick=e=>{const b=e.target.closest('[data-j200]');if(b)journalAct200(w,b.dataset.j200,b.dataset.key)}
 // «toggle» does not bubble.
 for(const d of box.querySelectorAll('details'))d.ontoggle=()=>w.open[d.open?'add':'delete'](d.dataset.journal200)
}
async function journalAct200(w,act,key){
 if(act==='again')return journalLoad200(w)
 if(act==='look'){
  const x=w.got.sets.flatMap(s=>s.items).find(x=>x.file?.key===key)
  $('dlg').close();return noticeFile200(x.file,x.pdf)
 }
 if(act==='show'){const r=journalOwner200(key);if(!r)return;$('dlg').close();return reveal70(r)}
 const say=(text,bad)=>{const el=$('journal200')?.querySelector('.foot small');if(!journalLive200(w)||!el)return noteStatus(text);el.textContent=text;el.className=bad?'bad':'muted'}
 say('Открываю…')
 try{say((await request('/notices200',{action:'open',key})).message)}catch(error){say(error.message,true)}
}
{
 const b=$('notices200')
 b.onclick=()=>izvOpen200()
}
