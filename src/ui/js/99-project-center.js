// «Изменения · N / К сдаче» in the head: everything that waits for «Записать» in one list, and the state of the project before it is
// handed over (99-project-ready.js). Nothing is written here: every section hands its chosen edits to its own window of writing,
// where all the former checks stay. A line: {id, group, r, key, file, label, before, after, undo, …what its writing needs}.
const centerWrite200={'Структура':'Записать…','Выбор в графе':'Открыть граф','Строки СП':'Открыть лист','Штампы СП':'Записать…','Документация':'Записать…','На листе':'Записать…'}
function centerChanges200(){
 const out=[],project=snapshot.project,dw=drawingDrafts.get(project)
 const put=(group,id,x)=>out.push({group,id:group+'|'+id,...x})
 const base=key=>snapshot.files[key]||''
 for(const {r,k,old} of tableEdits200()){
  const before=k==='note200'?notes200.map.get(r.uid)||'':old
  put('Структура',r.uid+'|'+k,{r,k,uid:r.uid,file:r.filename,label:labels[k]||k,before,after:r[k],undo:()=>applyEdit60([r],{[k]:before})})
 }
 // What was chosen in the graph: it is written there, together with the edits of the table.
 if(webWait200.project===project)for(const [key,x] of webWait200){
  const r=data.find(r=>webKey200(r)===key),name=k=>labels[k]||zoneNames200[k]||k,drop=fn=>()=>{fn();render()}
  if(!r)continue
  const add=(id,more)=>put('Выбор в графе',key+'|'+id,{r,file:r.filename,before:'',...more})
  for(const k of x.heal)add('heal|'+k,{k,uid:r.uid,label:name(k),before:'в других файлах отстало',after:r[k],undo:drop(()=>x.heal.delete(k))})
  for(const [f,patch] of x.stamps)for(const [k,v] of Object.entries(patch))add('stamp|'+f+'|'+k,{file:base(f),label:'Штамп · '+(stampCells200[k]?stampCell200(k)[0]:name(k)),after:v,undo:drop(()=>{delete patch[k];if(!Object.keys(patch).length)x.stamps.delete(f)})})
  for(const [uid,ks] of x.ties)for(const k of ks)add('tie|'+uid+'|'+k,{k:'tie200',uid,label:name(k),after:'связь с моделью',undo:drop(()=>{ks.delete(k);if(!ks.size)x.ties.delete(uid)})})
  for(const [f,ks] of x.draws)for(const k of ks)add('draw|'+f+'|'+k,{file:base(f),label:name(k),after:'связь с моделью',undo:drop(()=>{ks.delete(k);if(!ks.size)x.draws.delete(f)})})
  for(const [uid,on] of x.spec)add('spec|'+uid,{k:'spec200',uid,label:'Строка СП',after:on?'включить':'убрать',undo:drop(()=>x.spec.delete(uid))})
 }
 // The rows of a sheet are taken back on the sheet: they hang together, so here is only their number.
 for(const s of projects150.values()){
  if(!s.form||!s.layout||!s.key.startsWith('specEditor150:'+project))continue
  const r=data.find(x=>x.uid===s.assembly.uid&&x.spw?.length),n=r?liveEdits200(s)-Object.keys(stampDiff200(s)).length-partEdits200(s).length:0
  if(n>0)put('Строки СП',r.uid,{r,key:r.spw[0],file:base(r.spw[0]),label:'Строки листа',before:'',after:editsText200(n)})
 }
 for(const job of stampDrafts200())for(const [k,v] of Object.entries(job.patch)){
  const {s,assembly:r,spw:key}=job
  put('Штампы СП',key+'|'+k,{job,r,key,file:base(key),k,label:k==='1'?'Наименование':k==='2'?'Обозначение':stampCell200(k)[0],before:v.from,after:v.to,
   undo:()=>{
    const reset=d=>{d.stamp[k==='1'?'name':k==='2'?'mark':k]=v.from}
    if(s===session150)mutate150(reset)
    else{s.undo.push(structuredClone(s.draft));reset(s.draft);persist150(s)}
    reviewCount200()
   }})
 }
 for(const [group,list] of [['Документация',dw?.rows||[]],['На листе',zones200.project===project?zonePending200():[]]])
  for(const item of list)if(item.draft&&item.original)for(const [k,after] of Object.entries(drawPatch(item))){
   const key=item.key,before=item.original[k]
   put(group,key+'|'+k,{item,key,r:data.find(r=>r.docs?.includes(key)),file:base(key)||item.file,k,label:zoneNames200[k]||k,before,after,
    undo:()=>group==='Документация'?dw.restoreField(item,k):zoneSet200(item,k,before)})
  }
 return out
}
// The rough mark is kept as a record, a text of the stamp may have its own signs: both are said as on the sheet.
const centerText200=(x,v)=>x.item?zoneText200(x.k,v??''):String(v??'')
var badgeTimerCenter
function centerBadge200(){
 clearTimeout(badgeTimerCenter)
 badgeTimerCenter=setTimeout(()=>{
  const b=$('projectCenter200')
  if(!b)return
  b.hidden=!remarksHere200()
  if(b.hidden)return
  const n=centerChanges200().length
  b.textContent=n?'Изменения · '+n:'К сдаче';b.dataset.short=n?'± '+n:'✓';b.setAttribute('aria-label',b.textContent)
  b.classList.toggle('pendingCenter',!!n)
 },150)
}
function centerNotice200(list){
 const keys=new Set(),lines=[]
 for(const x of list){
  if(x.key)keys.add(x.key)
  else for(const key of [...x.r.docs||[],...x.r.spw||[]])keys.add(key)
  lines.push((x.r?.mark||baseName77(x.file))+' · '+x.label+' — '+(centerText200(x,x.before)||'пусто')+' → '+(centerText200(x,x.after)||'пусто'))
 }
 return {keys,text:lines.join('\n')}
}
/** A document in «Просмотр», a model in the tree. */
function centerGo200(x){
 const key=x.key,r=x.r||key&&data.find(r=>r.docs?.includes(key)||r.spw?.includes(key))
 if(key&&/\.spw$/i.test(snapshot.files[key]||''))return r&&structureSpw200()?showDoc200({...r,spw:[key]},'spw'):specCard170(key)
 if(key&&/\.cdw$/i.test(snapshot.files[key]||''))return r?showDoc200({...r,docs:[key]},'docs'):drawingWindow200(key)
 if(r)reveal70(r)
}
// The chosen drawings of «Документация» are written by its own button, so its table has to be on the screen.
function centerDrawings200(keys){
 const view=snapshot,was=drawingDrafts.get(view.project),till=Date.now()+15000
 if(!was)return
 if(drawShown200()&&remarkRows181.get(view)===was.rows)return was.save(keys)
 if(halves190)chooseView190(halfViews190().main==='tree'?'other':'main','dw');else openDrawings()
 // The table is built after a pause and says so by giving its edits anew.
 const wait=()=>{
  const now=drawingDrafts.get(view.project)
  if(snapshot!==view||!now||$('dlg').open)return
  if(now!==was&&drawShown200())return now.save(keys)
  if(Date.now()<till)setTimeout(wait,150);else noteStatus('«Документация» не открылась. Откройте её и нажмите «Применить и обновить»')
 }
 wait()
}
function openCenter200(){
 if(!remarksHere200()||locked200())return
 const source=snapshot,dlg=document.createElement('dialog'),off=new Set()
 let list=centerChanges200(),ready=!list.length,turn=0,links=[],plan=null,planOf=''
 dlg.id='projectPlan200';dlg.setAttribute('aria-label','Изменения и подготовка к сдаче')
 document.body.append(dlg)
 dlg.onclose=()=>{turn++;dlg.remove();centerBadge200()}
 const active=()=>dlg.open&&snapshot===source&&remarksHere200()
 const close=fn=>{dlg.close();if(fn)fn()}
 const button=(name,act,attr='')=>'<button type="button" data-do="'+act+'" '+attr+'>'+esc(name)+'</button>'
 const link=x=>{links.push(x);return button(baseName77(x.file||snapshot.files[x.key]||x.r?.filename||x.r?.name||'')||'Показать','go'+(links.length-1),'class="plain" title="'+esc(x.file||snapshot.files[x.key]||x.r?.filename||'')+'"')}
 const chosen=group=>list.filter(x=>!off.has(x.id)&&(!group||x.group===group))
 const sign=l=>JSON.stringify(l.map(x=>[x.id,x.before,x.after]))
 const status=t=>{const el=dlg.querySelector('[role=status]');if(el)el.textContent=t}
 // Which files the writing reaches, by the graph of the assembly. Only the edits that go into the models are asked about: the others
 // stand in the list with their own file.
 function files(){
  const asked=list.filter(x=>x.uid&&x.k),id=asked.map(x=>x.uid+':'+x.k).join('|'),box=dlg.querySelector('[data-files]')
  if(!box||!asked.length||!local)return
  const draw=()=>{if(box.isConnected)box.innerHTML='<h3>Каких файлов коснутся правки моделей</h3>'+(plan.error?'<p class="muted">Список не получен · '+esc(plan.error)+'</p>':graphHtml200(plan,new Set(asked.flatMap((x,i)=>off.has(x.id)?[]:[i])))||'<p class="muted">Правки моделей не отмечены.</p>')}
  if(plan&&planOf===id)return draw()
  planOf=id;plan=null
  request('/graph200',{changes:asked.map(({uid,k})=>({uid,k}))}).catch(e=>({files:[],error:e.message})).then(x=>{if(planOf===id){plan=x;if(active())files()}})
 }
 function changesHtml(){
  const html=[]
  if(!list.length)html.push('<p class="muted">Все правки записаны. Отложенных нет ни в структуре, ни в чертежах, ни в СП.</p>')
  for(const group of new Set(list.map(x=>x.group))){
   const own=list.filter(x=>x.group===group),n=chosen(group).length,blocked=group==='Документация'&&list.some(x=>x.group==='Структура')
   html.push('<section data-group="'+group+'"><div class="headCenter"><label><input type="checkbox" data-all '+(n===own.length?'checked':'')+' aria-label="Все правки: '+group+'"><b>'+group+'</b></label><span class="muted">'+(n<own.length?n+' из '+own.length:own.length)+'</span>'+
    button(centerWrite200[group],'write','data-of="'+group+'" '+(blocked?'disabled title="Сначала запишите или отмените правки «Структуры»: чертежи сверяются с сохранёнными моделями"':n?'':'disabled'))+'</div>')
   for(const x of own)html.push('<div class="editCenter"><input type="checkbox" value="'+list.indexOf(x)+'" '+(off.has(x.id)?'':'checked')+' aria-label="Включить правку">'+link(x)+'<span>'+esc(x.label)+'</span><span class="wasCenter">'+esc(centerText200(x,x.before)||'—')+'</span><strong>'+esc(centerText200(x,x.after)||'—')+'</strong>'+(x.undo?button('↶','undo'+list.indexOf(x),'title="Отменить эту правку" aria-label="Отменить эту правку"'):'<span></span>')+'</div>')
   html.push('</section>')
  }
  if(list.length)html.push('<div data-files></div><p class="muted">Каждый раздел записывается отдельно, со своим окном подтверждения. Снятые правки остаются отложенными. Чертёж записывается целиком, со всеми своими правками.</p>')
  return html.join('')
 }
 function paint(keep){
  links=[]
  const body=dlg.querySelector('.bodyCenter'),top=keep&&body?body.scrollTop:0,open=new Set([...dlg.querySelectorAll('details[open]')].map(d=>d.dataset.name))
  const got=ready?centerReady200():null
  dlg.innerHTML='<div class="barCenter"><div class="tabsCenter" role="group" aria-label="Раздел">'+button('Изменения · '+list.length,'changes','aria-pressed="'+!ready+'"')+button('К сдаче','ready','aria-pressed="'+ready+'"')+'</div><b>'+esc(data[0]?.name||'Проект')+'</b>'+button('×','close','aria-label="Закрыть"')+'</div>'+
   '<div class="bodyCenter">'+(ready?readyHtml200(got,{link,button,open}):changesHtml())+'</div><div class="barCenter"><span role="status">'+(ready?esc(readySay200(got)):'')+'</span>'+(ready?button('Все замечания','remarks'):list.length?button('Черновик извещения из отмеченных','notice'):'')+'</div>'
  if(top)dlg.querySelector('.bodyCenter').scrollTop=top
  if(!ready)files()
 }
 dlg.onchange=e=>{
  const t=e.target
  if(!t.matches('input'))return
  const x=list[+t.value],own='all' in t.dataset?list.filter(y=>y.group===t.closest('section').dataset.group):list.filter(y=>y===x||x.group==='Документация'&&y.item===x.item||x.group==='На листе'&&y.item===x.item)
  for(const y of own)if(t.checked)off.delete(y.id);else off.add(y.id)
  const mark='all' in t.dataset?'[data-group="'+t.closest('section').dataset.group+'"] [data-all]':'input[value="'+t.value+'"]'
  paint(true);dlg.querySelector(mark)?.focus()
 }
 dlg.onclick=async e=>{
  if(e.target===dlg)return close()
  const b=e.target.closest('[data-do]')
  if(!b)return
  if(!active())return close()
  const act=b.dataset.do,seq=++turn,mine=()=>active()&&turn===seq
  if(act==='close')return close()
  if(act==='ready'||act==='changes'){ready=act==='ready';list=centerChanges200();paint();return ready&&auto(mine)}
  if(act.startsWith('go')){const x=links[+act.slice(2)];return x.tab?(ready=false,paint()):close(()=>x.go?x.go():centerGo200(x))}
  if(act==='remarks')return close(()=>showRemarks181())
  if(act.startsWith('read:')){
   for(const x of dlg.querySelectorAll('[data-do^="read:"]'))x.disabled=true
   try{await readyRead200(act.slice(5),mine,status)}catch(error){if(mine()){paint(true);status(error.message)}return}
   if(mine())paint(true)
   return
  }
  // The table, a sheet or the graph may have been changed meanwhile by an answer that came late.
  const fresh=centerChanges200()
  if(sign(fresh)!==sign(list)){list=fresh;paint();return status('Список обновился. Проверьте выбор.')}
  if(act.startsWith('undo')){
   list[+act.slice(4)].undo();list=centerChanges200();centerBadge200();return paint(true)
  }
  const group=b.dataset.of,some=chosen(group)
  if(!some.length)return status('Отметьте правки')
  if(act==='notice')return close(()=>izvEdit200('','','',null,centerNotice200(some)))
  if(group==='Структура')return close(()=>submitReview(new Set(some.map(x=>editId200(x.r,x.k)))))
  if(group==='Выбор в графе')return close(()=>openGraph200(some[0].r))
  if(group==='Строки СП')return close(()=>centerGo200(some[0]))
  if(group==='Штампы СП')return close(()=>askStamps200([...new Set(some.map(x=>x.job))].map(job=>({...job,patch:Object.fromEntries(some.filter(x=>x.job===job).map(x=>[x.k,job.patch[x.k]]))}))))
  if(group==='На листе')return close(()=>zoneSave200('',[...new Set(some.map(x=>x.item))]))
  if(group==='Документация')return close(()=>centerDrawings200(new Set(some.map(x=>x.key))))
 }
 // What needs only the dates of the files and the kept answers is asked at once; КОМПАС is not started for it.
 async function auto(mine){
  try{await readyQuick200(mine)}catch(e){if(mine())status(e.message)}
  if(mine()&&ready)paint(true)
 }
 paint();dlg.showModal()
 if(ready){const seq=turn;auto(()=>active()&&turn===seq)}
}
{
 const b=document.createElement('button')
 b.id='projectCenter200';b.type='button';b.hidden=true;b.onclick=openCenter200
 b.title='Все отложенные правки в одном списке и проверка проекта перед сдачей'
 $('remarks181').before(b);centerBadge200()
}
