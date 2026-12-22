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
  (r.cells?'<h3>Штамп</h3><p><label>Перв. примен.<input class="edit" id="cardFirst200" maxlength="250" autocomplete="off" value="'+esc(r.cells[25])+'"></label>'+
   (r.parent&&r.parent!==r.cells[25]?' <button type="button" id="cardParent200" title="Обозначение сборки, в которую входит эта">Подставить '+esc(r.parent)+'</button>':'')+
   '</p><p><label>Код проекта<input class="edit" id="cardCode200" maxlength="250" autocomplete="off" value="'+esc(r.cells[1500])+'"></label></p><p><button type="button" class="primary" id="cardWrite200" disabled>Записать в СП</button></p>':'')+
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
  if(mine()){$('body').innerHTML=specCardBody170(r,note);bindCard170(key,r.cells)}
 }catch(error){
  if(!mine())return
  if($('cardError170')){$('cardError170').textContent=error.message;for(const b of $('body').querySelectorAll('button'))b.disabled=false}
  else $('body').innerHTML='<p class="bad">'+esc(error.message)+'</p>'
 }finally{if(action!=='info')busy('')}
}
function bindCard170(key,cells){
 bindStamp200(key,cells)

 for(const b of $('body').querySelectorAll('[data-attach170]'))b.onclick=()=>specCard170(key,'attach',b.dataset.attach170)
 for(const b of $('body').querySelectorAll('[data-detach170]'))b.onclick=()=>specCard170(key,'detach',b.dataset.detach170)
}
function bindStamp200(key,cells){
 const button=$('cardWrite200'),fields={25:$('cardFirst200'),1500:$('cardCode200')}
 if(!button)return
 const patch=()=>Object.fromEntries(Object.entries(fields).filter(([k,el])=>el.value.trim()!==cells[k]).map(([k,el])=>[k,{from:cells[k],to:el.value.trim()}]))
 const check=()=>{button.disabled=!Object.keys(patch()).length}
 for(const el of Object.values(fields))el.oninput=check
 if($('cardParent200'))$('cardParent200').onclick=()=>{fields[25].value=$('cardParent200').textContent.replace('Подставить ','');check()}
 button.onclick=async()=>{
  button.disabled=true;$('cardError170').textContent=''
  try{
   const r=await writeStamp200(key,patch())
   await specCard170(key)
   if($('cardError170'))$('cardError170').insertAdjacentHTML('beforebegin','<p>Штамп записан. Резервная копия · '+esc(r.backup)+(r.hint?'<br>'+esc(r.hint):'')+'</p>')
   // The open sheet of this specification takes the new print.
   if(session150?.assembly.spw?.[0]===key)print200(session150)
  }catch(error){if($('cardError170')){$('cardError170').textContent=error.message;check()}}
 }
}
