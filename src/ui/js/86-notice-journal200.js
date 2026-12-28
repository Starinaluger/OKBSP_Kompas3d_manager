// «Извещения»: the notices that are issued already, in the same list under the drafts (88-notice-groups200.js, the user's request of
// 2026-12-27: one place, no tabs to walk through). A line says which document a notice changes and whether it stands in its title block
// and in the register; what is wrong is written right under it. It only reads, КОМПАС is not needed: POST /notices200
// {action:'journal'}, 18-notice-journal.py.
var journalWin200={project:'',got:null,busy:false,bad:'',key:'',now:'',task:0}
const journalLive200=()=>$('dlg').open&&!!$('journal200')&&journalWin200.project===snapshot.project
// The list with this notice in sight (from the window of a number, a row, a graph).
function journal200(key=''){if(data.length)return izvOpen200('all','',key)}
const journalItems200=()=>journalWin200.project===snapshot?.project&&journalWin200.got?journalWin200.got.sets.flatMap(s=>s.items):[]
async function journalLoad200(){
 const w=journalWin200,project=snapshot.project,task=++w.task
 if(w.project!==project)Object.assign(w,{project,got:null,now:''})
 w.bad='';w.busy=true;journalPaint200()
 let got,bad=''
 try{got=await request('/notices200',{action:'journal'})}catch(error){bad=error.message}
 if(task!==w.task||w.project!==project)return
 w.busy=false;w.bad=bad;if(got)w.got=got
 if(!journalLive200())return
 // «Извещений пока нет» depends on what was found. A field that is being typed is not drawn anew.
 if(!izv200.groups.length&&izvLive200())izvPaint200()
 journalPaint200()
}
const journalOwner200=key=>data.find(r=>r.docs?.includes(key)||r.spw?.includes(key))
function journalState200(x){
 const all=[...x.docs.map(d=>d.state),...x.issues.map(i=>i.level)]
 return all.includes('bad')?'bad':all.includes('warn')?'warn':'ok'
}
const journalWord200=x=>({bad:x.docs.some(d=>d.state==='bad')?'Не внесено':'Нет файла',warn:'Проверить',ok:'Внесено'})[journalState200(x)]
// A draft and the file issued from it have one number: «…-2026-2/11», «…-2026-2».
const journalNumber200=s=>String(s||'').replace(/(20\d\d)\s+(?=\d)/g,'$1-').replace(/(-\d+)\s*[/\\]\s*\d+\s*$/,'$1').replace(/[\s_]/g,'').toLowerCase()
const journalOf200=x=>x.number?journalItems200().find(y=>journalNumber200(y.number)===journalNumber200(x.number)):null
function journalItem200(s,x){
 const state=journalState200(x),main=x.docs[0]
 const button=(act,key,text,tip)=>'<button type="button" data-j200="'+act+'" data-key="'+esc(key)+'" title="'+esc(tip)+'">'+text+'</button>'
 const what=x.change.join(', ')||(main?main.mark:'')||x.number,name=main?main.name.replace(/\.[^.]+$/,''):x.change.length?'файла в проекте нет':'документ не определён'
 const title='<b>'+esc(what)+'</b> '+esc(name),odd=x.docs.filter(d=>d.state!=='ok'),calm=x.docs.slice(1).filter(d=>d.state==='ok')
 const says=[...x.issues.map(i=>'<li class="'+i.level+'">'+esc(i.text)+'</li>'),...odd.map(d=>'<li class="'+d.state+'"><span>'+esc(d.name)+' · '+esc(d.text)+'</span>'+button('open',d.key,'Открыть','Открыть документ в КОМПАСе')+'</li>')]
 return '<div class="item'+(x.key===journalWin200.now?' now200':'')+'" data-journal200="'+esc(x.key)+'"><b class="n">'+(x.n?x.n+(s.total?'/'+s.total:''):'')+'</b><div class="what">'+
  (main&&journalOwner200(main.key)?button('show',main.key,title,'Показать в «Структуре»'):'<span>'+title+'</span>')+
  (calm.length?'<small>Также: '+calm.map(d=>esc(d.name)).join(', ')+'</small>':'')+(says.length?'<ul>'+says.join('')+'</ul>':'')+'</div>'+
  '<span class="state '+state+'">'+journalWord200(x)+'</span><span class="acts">'+(x.file?button('look',x.key,'Просмотр','Показать листы извещения здесь же')+button('open',x.file.key,x.file.ext==='.pdf'?'Открыть PDF':x.file.ext==='.cdw'?'В КОМПАСе':'Открыть',(x.file.folder||'папка проекта')+' · '+x.file.name):'')+'</span></div>'
}
function journalPaint200(){
 const box=$('journal200'),w=journalWin200,got=w.project===snapshot.project?w.got:null
 if(!box)return
 izvTabs200()
 let html=w.bad?'<p class="bad" role="alert">Выпущенные извещения не прочитаны. '+esc(w.bad)+'</p>':!got&&w.busy?'<p class="muted" role="status">Ищу выпущенные извещения в папке проекта…</p>':''
 if(got){
  html+=got.sets.map(s=>{
   const list=s.items.filter(x=>izvTabHas200(x.izm,journalState200(x)!=='ok')),odd=s.items.filter(x=>journalState200(x)!=='ok').length
   if(!list.length)return ''
   const dates=[...new Set(s.items.map(x=>x.date).filter(Boolean))],reasons=[...new Set(s.items.map(x=>x.reason).filter(Boolean))]
   return '<section><h3 title="'+esc(reasons.join('\n'))+'">'+esc(s.name)+'<small>'+['выпущено',s.total?'комплект из '+s.total:'',dates.length===1?'от '+dates[0]:dates.length?'даты разные: '+dates.join(', '):'',odd?'проверить: '+odd:'всё внесено'].filter(Boolean).map(esc).join(' · ')+'</small></h3>'+
    s.issues.map(t=>'<p class="warnBox">'+esc(t)+'.</p>').join('')+'<div class="list">'+list.map(x=>journalItem200(s,x)).join('')+'</div></section>'
  }).join('')
  if(got.failed.length&&izv200.tab==='all')html+='<p class="warnBox">Не прочитано файлов: '+got.failed.length+'. '+esc(got.failed.slice(0,5).map(f=>f.name).join(', '))+(got.failed.length>5?' и другие':'')+'.</p>'
 }
 box.innerHTML=html
 box.onclick=e=>{const b=e.target.closest('[data-j200]');if(b)journalAct200(b.dataset.j200,b.dataset.key)}
 izvIssued200()
 if(w.key){const row=box.querySelector('[data-journal200="'+CSS.escape(w.key)+'"]');if(row){w.now=w.key;w.key='';box.querySelector('.now200')?.classList.remove('now200');row.classList.add('now200');row.scrollIntoView({block:'center'})}}
}
async function journalAct200(act,key){
 if(act==='look'){const x=journalItems200().find(x=>x.key===key);return x&&journalSheets200(x)}
 if(act==='show'){const r=journalOwner200(key);if(!r)return;$('dlg').close();return reveal70(r)}
 izvSay200('Открываю…')
 try{izvSay200((await request('/notices200',{action:'open',key})).message)}catch(error){izvSay200(error.message,true)}
}
// The sheets of an issued notice in the same window, and back to the same line of the list.
async function journalSheets200(x){
 const project=snapshot.project,tab=izv200.tab
 modal('Извещение · '+x.number,'<div id="noticeProof200"><div><button type="button" data-act="back">К списку</button><button type="button" data-act="open">'+(x.file.ext==='.cdw'?'Открыть в КОМПАСе':'Открыть файл')+'</button><button type="button" data-act="side">Рядом с таблицей</button><button type="button" data-act="prev" aria-label="Предыдущий лист" hidden>←</button><span></span><button type="button" data-act="next" aria-label="Следующий лист" hidden>→</button></div><small role="status">Готовлю листы…</small><section><img alt="Лист извещения" hidden></section></div>')
 const box=$('noticeProof200'),say=box.querySelector('small'),img=box.querySelector('img'),button=a=>box.querySelector('[data-act="'+a+'"]')
 const live=()=>box.isConnected&&snapshot.project===project
 img.onclick=()=>img.classList.toggle('zoom')
 button('back').onclick=()=>izvOpen200(tab,'',x.key)
 button('open').onclick=async()=>{say.textContent='Открываю…';let text;try{text=(await request('/notices200',{action:'open',key:x.file.key})).message}catch(e){text=e.message}if(live())say.textContent=text}
 button('side').onclick=()=>{$('dlg').close();noticeFile200(x.file,x.pdf)}
 try{
  const got=await request('/notices200',{action:'preview',key:x.file.key,pdf:x.pdf?.key})
  if(!live())return
  say.textContent=got.note||''
  if(got.blocks)return docText200(box.querySelector('section'),got)
  if(!got.pages){say.textContent='Не удалось прочитать листы';return}
  let page=0,turn=0
  const show=async n=>{
   const id=++turn;page=(n+got.pages)%got.pages
   box.querySelector('span').textContent=got.pages>1?(page+1)+' / '+got.pages:''
   let src=''
   try{src=await loadThumb('/preview/'+project+'/spdoc-'+got.doc+'?page='+page+(got.thumbnail?'&thumb=1':'')+'&v='+encodeURIComponent(got.version||''))}catch{}
   if(!live()||id!==turn)return
   img.hidden=!src;if(src)img.src=src;img.parentElement.scrollTo(0,0)
   if(!src)say.textContent='Лист показать не удалось';else if(got.thumbnail)say.textContent='Показана миниатюра из файла'
  }
  for(const [a,d] of [['prev',-1],['next',1]]){button(a).hidden=got.pages<2;button(a).onclick=()=>show(page+d)}
  show(0)
 }catch(error){if(live())say.textContent=error.message}
}
$('notices200').onclick=()=>{izv200.said='';izvOpen200()}
