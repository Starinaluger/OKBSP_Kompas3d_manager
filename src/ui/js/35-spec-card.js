// Карточка спецификации: меню строки спецификации → POST /specCard170 (18-spec-card.py).
// Shows the attached documents of the SPW; the assembly drawing (СБ) of its assembly is attached or detached here.
const specCardTitle170='Карточка спецификации'
function specCardBody170(r,note=''){
 const kind=l=>l.kind==='a3d'?'Сборка':l.kind==='cdw'?(l.sb?'Сборочный чертёж':'Чертёж'):'Документ'
 const links=r.links.length?r.links.map(l=>'<div class="card170"><span class="kind170">'+esc(kind(l))+'</span> <span title="'+esc(l.path)+'">'+esc(l.name)+'</span>'+
  (l.exists?'':' <span class="bad">нет файла</span>')+(l.kind==='cdw'?' <button type="button" data-detach170="'+esc(l.path)+'">Отвязать</button>':'')+'</div>').join(''):'<p class="muted">Нет подключённых документов</p>'
 const free=r.candidates.filter(c=>!c.linked)
 const sb=r.candidates.length?free.length?free.map(c=>'<div class="card170"><span title="'+esc(c.path)+'">'+esc(c.name)+'</span> <button type="button" class="primary" data-attach170="'+esc(c.path)+'">Привязать</button></div>').join(''):'<p class="muted">Сборочный чертёж уже привязан.</p>'
  :'<p class="muted">У сборки нет сборочного чертежа: CDW с «СБ» в имени рядом с моделью.</p>'
 return '<p>Сборка · <b>'+esc([r.assembly.mark,r.assembly.name].filter(Boolean).join(' · '))+'</b></p>'+
  '<h3>Подключённые документы</h3>'+links+'<h3>Сборочный чертёж сборки</h3>'+sb+
  '<p class="muted">Перед записью делается резервная копия SPW. Документы в КОМПАСе с несохранёнными правками не трогаются.</p>'+
  (note?'<p>'+note+'</p>':'')+'<p id="cardError170" class="bad"></p>'
}
async function specCard170(key,action='info',cdw=''){
 if(action==='info')modal(specCardTitle170,'<p class="muted">Читаю спецификацию…</p>',null)
 const mine=()=>$('heading').textContent===specCardTitle170
 for(const b of $('body').querySelectorAll('button'))b.disabled=true
 if(action!=='info')busy(action==='attach'?'Привязываю чертёж…':'Отвязываю чертёж…')
 try{
  const r=await request('/specCard170',{spw:key,action,cdw,stamp:snapshot.stamp})
  const note=action==='attach'?'Чертёж привязан. Резервная копия · '+esc(r.backup):action==='detach'?'Чертёж отвязан. Резервная копия · '+esc(r.backup):''
  if(mine()){$('body').innerHTML=specCardBody170(r,note);bindCard170(key)}
 }catch(error){
  if(!mine())return
  if($('cardError170')){$('cardError170').textContent=error.message;for(const b of $('body').querySelectorAll('button'))b.disabled=false}
  else $('body').innerHTML='<p class="bad">'+esc(error.message)+'</p>'
 }finally{if(action!=='info')busy('')}
}
function bindCard170(key){
 for(const b of $('body').querySelectorAll('[data-attach170]'))b.onclick=()=>specCard170(key,'attach',b.dataset.attach170)
 for(const b of $('body').querySelectorAll('[data-detach170]'))b.onclick=()=>specCard170(key,'detach',b.dataset.detach170)
}
