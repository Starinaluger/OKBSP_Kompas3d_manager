// Reading in the background (the user's request of 2026-12-30): while «Объём» reads a model or «Обновить» reads a project, the other projects can be
// looked at. The tab of the project tells that it is being read and that it is ready.
// The server answers /solid200 beside everything else, and /select, /graph200 beside a long reading (28-run.py). All the rest needs the КОМПАС that is
// reading now, so it waits here and takes no connection of the browser: it has only six of them for the pictures too.
// Nobody goes away from a writing: busy() keeps the tabs shut then.
const BESIDE200=new Set(['/notes','/update','/solid200','/graph200','/select','/ping','/mini200'])
// These do not depend on the open project (the same list in Handler.do_POST, 23-http.py).
const LOOSE200=new Set(['/clipboard','/notify200','/materials','/templates200','/project79','/solidNotes2','/notes','/prefs','/tabs','/home56'])
// update200: the project «Обновить» reads now, {sid, since, end}. arrived200: what has been read while another project was open.
var update200=null
const arrived200=new Map(),tabWork200=new Map(),solidLine200=[]
let solidGoing200=0
function tabMark200(sid,by,ok){
 const w=tabWork200.get(sid)||{n:0,done:false};w.n+=by
 if(by<0&&ok&&sid!==snapshot.project)w.done=true
 tabWork200.set(sid,w);tabMarks200()
}
function tabMarks200(){
 const here=!homeVisible56&&!blankTab&&!free111&&snapshot.project
 for(const el of $('projects').querySelectorAll('[data-key111]')){
  const sid=el.dataset.key111,w=tabWork200.get(sid)
  if(sid===here&&w)w.done=false
  const going=!!w?.n||update200?.sid===sid,ready=!going&&(!!w?.done||arrived200.has(sid)),said=going?'читается':ready?(arrived200.get(sid)?.error?'не прочиталось, откройте вкладку':'прочитано'):''
  el.classList.toggle('reading200',going);el.classList.toggle('ready200',ready)
  const b=el.querySelector('[data-proj]')
  if(b){b.title=(tabs.get(sid)?.rows[0].filename||'')+(said?'\n'+said[0].toUpperCase()+said.slice(1):'');said?b.setAttribute('aria-description',said):b.removeAttribute('aria-description')}
 }
}
/** A picture of «Объём». Two readings go at a time, the next waits; alive(): is it still wanted? What has begun is read to the end and kept. */
async function solidAsk200(q,alive){
 if(!q.read)return request('/solid200',q)
 while(solidGoing200>=2){
  await new Promise(go=>solidLine200.push(go))
  if(!alive()){solidLine200.shift()?.();return null}
 }
 solidGoing200++;tabMark200(q.project,1)
 let ok=false
 try{const got=await request('/solid200',q);ok=true;return got}
 finally{solidGoing200--;tabMark200(q.project,-1,ok);solidLine200.shift()?.()}
}
{
 const paint=paintTabs,ask=request,change=switchTab
 let turning=false
 paintTabs=()=>{paint();tabMarks200()}
 request=async(path,obj)=>{
  if(update200&&!BESIDE200.has(path)){
   const sid=snapshot.project
   while(update200)await update200.end
   if(sid!==snapshot.project&&!LOOSE200.has(path))throw Error('Открыт другой проект. Повторите действие.')
  }
  return ask(path,obj)
 }
 switchTab=async sid=>{
  if(turning)return
  if(sid===snapshot.project||!update200&&!arrived200.has(sid))return change(sid)
  turning=true;busy('Открываю проект…')
  try{
   stash()
   // The project that is being read, or has been, comes as it was left: its edits and folded branches are taken over to the new reading.
   if(arrived200.has(sid)||update200?.sid===sid)activate(tabs.get(sid))
   else{
    const next=await request('/select',{sid}),view=views.get(sid)
    if(view&&next.stamp!==tabs.get(sid).stamp&&!view.dirty)views.delete(sid)
    activate(views.get(sid)?.dirty?tabs.get(sid):next)
   }
  }catch(e){modal('Проект пока не открыть',faultHtml200(e))}
  finally{turning=false;busy('')}
  if(update200?.sid===snapshot.project)updateBusy200()
  const got=arrived200.get(snapshot.project)
  if(got){arrived200.delete(snapshot.project);tabMarks200();await updateDone200(got)}
 }
}
function updateBusy200(){
 busy('Обновляю данные сборки…');busySince122=update200.since;paintProgress122()
}
async function updateDone200({got,error}){
 if(error)return modal('Не удалось выполнить операцию',faultHtml200(error))
 await updateApply200(got)
}
/** «Обновить»: the answer goes only to the project that asked for it. */
async function updateBack200(){
 const sid=snapshot.project
 if(!sid)return
 if(update200)return noteStatus('Сначала дочитается проект «'+(tabs.get(update200.sid)?.rows[0].name||'')+'»')
 let end,got,error
 update200={sid,since:performance.now(),end:new Promise(go=>{end=go})}
 updateBusy200();tabs.has(sid)||tabs.set(sid,snapshot);tabMarks200()
 try{
  // The notes typed just now go before the reading; the wait of request() is not for them.
  await flushNotes()
  got=await request('/update',{project:sid})
 }catch(e){error=e}
 update200=null;end()
 if(snapshot.project===sid){busy('');tabMarks200();return updateDone200({got,error})}
 arrived200.set(sid,{got,error});tabMarks200()
}
$('update').onclick=()=>updateBack200()
// The home page, a new project and closing need the КОМПАС that is reading.
$('tabs').addEventListener('click',e=>{
 if(!update200||e.target.closest('[data-proj]')||!e.target.closest('button'))return
 e.preventDefault();e.stopImmediatePropagation();noteStatus('Идёт чтение проекта. Можно переходить по открытым вкладкам')
},true)
