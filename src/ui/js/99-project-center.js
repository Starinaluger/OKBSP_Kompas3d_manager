// «Изменения · N / К сдаче» in the head: everything that waits for «Записать» in one list, and the state of the project before it is
// handed over (99-project-ready.js). Nothing is written here: every section hands its chosen edits to its own window of writing,
// where all the former checks stay. A line: {id, group, r, key, file, label, before, after, undo, …what its writing needs}.
const centerWrite200={'Структура':'Записать…','Выбор в графе':'Открыть граф','Строки СП':'Открыть лист','Штампы СП':'Записать…','Документация':'Записать…','На листе':'Записать…'}
// UI preferences only. A replacement of a field value is a new decision.
const centerChoices2=new Map(),centerSources2=new WeakMap()
function centerSource2(r,k,via){
 if(!centerSources2.has(snapshot))centerSources2.set(snapshot,new Map())
 centerSources2.get(snapshot).set(editId200(r,k),{via,value:r[k]})
}
const centerToken2=x=>JSON.stringify([x.id,x.before,x.after])
function centerResume2(){
 const saved=centerChoices2.get(snapshot.project)
 return saved&&remarksHere200()&&centerChanges200().some(x=>saved.skip.has(centerToken2(x))||saved.pdf&&x.group==='Структура')
}
function centerChanges200(){
 const out=[],project=snapshot.project,dw=drawingDrafts.get(project)
 const put=(group,id,x)=>out.push({group,id:group+'|'+id,...x})
 const base=key=>snapshot.files[key]||''
 for(const {r,k,old} of tableEdits200()){
  const before=k==='note200'?notes200.map.get(r.uid)||'':old
  const after=r[k],from=centerSources2.get(snapshot)?.get(editId200(r,k)),via=from?.value===after&&from?.via||'Структура'
  put('Структура',r.uid+'|'+k,{r,k,uid:r.uid,file:r.filename,label:labels[k]||k,via,before,after,
   undo:()=>applyEdit60([r],{[k]:before}),redo:()=>applyEdit60([r],{[k]:after},via)})
 }
 // What was chosen in the graph: it is written there, together with the edits of the table.
 if(webWait200.project===project)for(const [key,x] of webWait200){
  const r=data.find(r=>webKey200(r)===key),name=k=>labels[k]||zoneNames200[k]||k,drop=fn=>()=>{fn();render()}
  if(!r)continue
  const add=(id,more)=>put('Выбор в графе',key+'|'+id,{r,file:r.filename,before:'',...more})
  for(const k of x.heal)add('heal|'+k,{graph:{op:'heal',field:k},k,uid:r.uid,label:name(k),before:'в других файлах отстало',after:r[k],undo:drop(()=>x.heal.delete(k)),redo:drop(()=>x.heal.add(k))})
  for(const [f,patch] of x.stamps)for(const [k,v] of Object.entries(patch))add('stamp|'+f+'|'+k,{graph:{op:'stamp',file:f,field:k},file:base(f),label:'Штамп · '+(stampCells200[k]?stampCell200(k)[0]:name(k)),after:v,undo:drop(()=>{delete patch[k];if(!Object.keys(patch).length)x.stamps.delete(f)}),redo:drop(()=>{patch[k]=v;x.stamps.set(f,patch)})})
  for(const [uid,ks] of x.ties)for(const k of ks)add('tie|'+uid+'|'+k,{graph:{op:'tie',uid,field:k},k:'tie200',uid,label:name(k),after:'связь с моделью',undo:drop(()=>{ks.delete(k);if(!ks.size)x.ties.delete(uid)}),redo:drop(()=>{ks.add(k);x.ties.set(uid,ks)})})
  for(const [f,ks] of x.draws)for(const k of ks)add('draw|'+f+'|'+k,{graph:{op:'draw',file:f,field:k},file:base(f),label:name(k),after:'связь с моделью',undo:drop(()=>{ks.delete(k);if(!ks.size)x.draws.delete(f)}),redo:drop(()=>{ks.add(k);x.draws.set(f,ks)})})
  for(const [uid,on] of x.spec)add('spec|'+uid,{graph:{op:'spec',uid,on},k:'spec200',uid,label:'Строка СП',after:on?'включить':'убрать',undo:drop(()=>x.spec.delete(uid)),redo:drop(()=>x.spec.set(uid,on))})
 }
 // The rows of a sheet are taken back on the sheet: they hang together, so here is only their number.
 for(const s of projects150.values()){
  if(!s.key.startsWith('specEditor150:v2:'+project))continue
  if(s.recovered2&&!s.form){
   const r=data.find(y=>y.uid===s.assembly.uid),key=s.recovered2.key
   if(r)put('Строки СП',r.uid,{r,key,sheet:s,file:base(key),label:'Черновик СП',before:'',after:'Откройте лист для сверки'})
   continue
  }
  if(!s.form||!s.layout)continue
  const r=data.find(x=>x.uid===s.assembly.uid&&x.spw?.length),n=r?liveEdits200(s)-Object.keys(stampDiff200(s)).length-partEdits200(s).length:0
  if(n>0)put('Строки СП',r.uid,{r,sheet:s,key:r.spw[0],file:base(r.spw[0]),label:'Строки листа',before:'',after:editsText200(n)})
 }
 for(const job of stampDrafts200())for(const [k,v] of Object.entries(job.patch)){
  const {s,assembly:r,spw:key}=job
  const set=value=>{
   const change=d=>{d.stamp[k==='1'?'name':k==='2'?'mark':k]=value}
   if(s===session150)mutate150(change)
   else{s.undo.push(structuredClone(s.draft));change(s.draft);persist150(s)}
   reviewCount200()
  }
  put('Штампы СП',key+'|'+k,{job,r,key,file:base(key),k,label:k==='1'?'Наименование':k==='2'?'Обозначение':stampCell200(k)[0],before:v.from,after:v.to,
   undo:()=>set(v.from),redo:()=>set(v.to)})
 }
 for(const [group,list] of [['Документация',dw?.rows||[]],['На листе',zones200.project===project?zonePending200():[]]])
  for(const item of list)if(item.draft&&item.original)for(const [k,after] of Object.entries(drawPatch(item))){
   const key=item.key,before=item.original[k]
   put(group,key+'|'+k,{item,key,r:data.find(r=>r.docs?.includes(key)),file:base(key)||item.file,k,label:zoneNames200[k]||k,before,after,
    undo:()=>group==='Документация'?dw.restoreField(item,k):zoneSet200(item,k,before),
    redo:()=>group==='Документация'?dw.restoreField(item,k,after):zoneSet200(item,k,after)})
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
  const edits=centerChanges200(),n=edits.length,state=draftSave2(edits)
  if(!n)centerChoices2.delete(snapshot.project)
  b.textContent=n?'Изменения · '+n:'К сдаче';b.dataset.short=n?'± '+n:'✓';b.setAttribute('aria-label',b.textContent)
  if(state?.waiting.length||state?.error){
   b.textContent=state.error?'Черновик не сохранён':'Черновик · '+state.waiting.length+(n?' / Изменения · '+n:'')
   b.dataset.short=state.error?'!':'↶ '+state.waiting.length
   b.title=state.error||'Нажмите, чтобы проверить и вернуть правки прошлого сеанса'
  }else b.title='Все отложенные правки и проверка проекта перед сдачей'
  b.setAttribute('aria-label',b.textContent)
  b.classList.toggle('pendingCenter',!!(n||state?.waiting.length||state?.error))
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
 if(was.save&&drawShown200()&&remarkRows181.get(view)===was.rows)return was.save(keys)
 if(halves190)chooseView190(halfViews190().main==='tree'?'other':'main','dw');else openDrawings()
 // The table is built after a pause and says so by giving its edits anew.
 const wait=()=>{
  const now=drawingDrafts.get(view.project)
  if(snapshot!==view||!now||$('dlg').open)return
  if(now!==was&&now.save&&drawShown200())return now.save(keys)
  if(Date.now()<till)setTimeout(wait,150);else noteStatus('«Документация» не открылась. Откройте её и нажмите «Применить и обновить»')
 }
 wait()
}
function openCenter200(force=false){
 if(!remarksHere200()||locked200()||$('projectPlan200')?.open)return
 const drafts=draftState2()
 if(!force&&drafts?.waiting.length&&!centerChanges200().length)return openDraft2()
 const source=snapshot,dlg=document.createElement('dialog'),off=new Set()
 let list=centerChanges200(),ready=!list.length,turn=0,links=[],plan=null,planOf=''
 dlg.id='projectPlan200';dlg.setAttribute('aria-label','Изменения и подготовка к сдаче')
 document.body.append(dlg)
 dlg.onclose=()=>{turn++;dlg.remove();centerBadge200()}
 const active=()=>dlg.open&&snapshot===source&&remarksHere200()
 const close=fn=>{dlg.close();if(fn)fn()}
 const button=(name,act,attr='')=>'<button type="button" data-do="'+act+'" '+attr+'>'+esc(name)+'</button>'
 const link=x=>{links.push(x);return button(baseName77(x.file||snapshot.files[x.key]||x.r?.filename||x.r?.name||'')||'Показать','go'+(links.length-1),'class="plain" title="'+esc(x.file||snapshot.files[x.key]||x.r?.filename||'')+'"')}
 const sign=l=>JSON.stringify(l.map(x=>[x.id,x.before,x.after]))
 const status=t=>{const el=dlg.querySelector('[role=status]');if(el)el.textContent=t}
 const token=centerToken2
 const memory=source.project||source.rows[0]?.filename
 const saved=centerChoices2.get(memory)
 const folded=new Set(),reverted=[]
 let query='',filter='all',pdf=!!saved?.pdf,review=false,shown=[],groups=[],generation=0
 const remember=()=>{
  centerChoices2.delete(memory)
  if(off.size||pdf)centerChoices2.set(memory,{pdf,skip:new Set(list.filter(x=>off.has(x.id)).map(token))})
  if(centerChoices2.size>20)centerChoices2.delete(centerChoices2.keys().next().value)
 }
 function refresh(next){
  const keep=new Set(list.filter(x=>off.has(x.id)).map(token))
  list=next;off.clear()
  for(const x of list)if(keep.has(token(x)))off.add(x.id)
  linkChoices();review=false;remember()
 }
 for(const x of list)if(saved?.skip.has(token(x)))off.add(x.id)
 const identity=x=>x.r?webKey200(x.r):'file|'+(x.key||x.file)
 const title=x=>initial[x.r?.id]?.name||x.r?.name||baseName77(x.file)
 const marked=x=>!off.has(x.id)
 const chosen=()=>list.filter(marked)
 const attr=v=>v?' checked':''
 const count=xs=>xs.filter(marked).length
 const box=(xs,which,label)=>'<input type="checkbox" data-pick="'+which+'" aria-label="'+esc(label)+'"'+attr(count(xs)===xs.length)+(count(xs)&&count(xs)<xs.length?' data-mixed':'')+'>'
 const related=x=>x.item|| (x.group==='Выбор в графе'?x.r:x)
 // A new field in a deferred drawing cannot be written separately from its siblings.
 function linkChoices(){
  const wait=new Set(list.filter(x=>off.has(x.id)).map(related))
  for(const x of list)if(wait.has(related(x)))off.add(x.id)
 }
 linkChoices()
 const scope=x=>x.item?'Все поля этого чертежа в разделе «'+x.group+'» выбираются вместе':x.group==='Выбор в графе'?'Связи одного объекта выбираются вместе':'Включить в запись'
 const actions=xs=>{
  const result=new Map()
  for(const x of xs){
   const separate=['Выбор в графе','Строки СП'].includes(x.group)
   const key=separate?x.group+'|'+identity(x):x.group
   if(!result.has(key))result.set(key,[])
   result.get(key).push(x)
  }
  return [...result.values()]
 }
 const blocked=g=>g==='Документация'&&list.some(x=>x.group==='Структура')
 const paths={
  layers:'M2 7 12 2l10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
  find:'M17 17l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  down:'M6 9l6 6 6-6',next:'M4 12h16m-6-6 6 6-6 6',undo:'M8 5 3 10l5 5 M3 10h12a5 5 0 0 1 0 10H9',
  info:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M12 11v6m0-10v.5',
 }
 function icon(k){return '<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'}
 function badge(ext,c){
  return '<svg class="ext" viewBox="0 0 40 44" style="color:var(--'+c+')" aria-hidden="true"><g stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="currentColor" fill-opacity=".055"><path d="M6 15V4Q6 2 8 2H24L34 12V40Q34 42 32 42H8Q6 42 6 40v-4"/><path d="M24 2v10h10"/><rect x="1" y="18" width="33" height="16" rx="3"/></g><text x="17.5" y="29.7" text-anchor="middle" fill="currentColor" font-size="11" font-weight="700" font-family="Segoe UI,Arial">'+ext+'</text></svg>'
 }

 function fileIcon(path){
  const ext=path.split('.').pop().toUpperCase(),color={A3D:'gold',M3D:'teal',SPW:'blue',CDW:'violet',PDF:'gold'}[ext]
  return color?badge(ext,color):icon('layers')
 }
 // Calculate the dependency graph once per set of fields. Toggle rows locally using the server's by[] indices.
 function files(){
  const panel=dlg.querySelector('.ccFiles')
  if(!panel)return
  const asked=list.filter(x=>x.uid&&x.k),id=JSON.stringify(asked.map(({uid,k})=>[uid,k]))
  if(id!==planOf){
   planOf=id;plan=null
   const seq=++generation
   if(asked.length&&local)request('/graph200',{changes:asked.map(({uid,k})=>({uid,k}))})
    .catch(e=>({files:[],error:e.message})).then(x=>{if(seq===generation&&active()){plan=x;files()}})
  }
  const selected=chosen(),write=new Map(),other=new Map()
  const on=ids=>ids.some(i=>asked[i]&&marked(asked[i]))
  function add(file,reason,act='write'){
   if(!file)return
   const key=file.toLowerCase(),dst=act==='write'?write:other
   if(!dst.has(key))dst.set(key,{file,why:new Set()})
   dst.get(key).why.add(reason)
  }
  for(const f of plan?.files||[])if(on(f.by)){
   const why=Object.entries(f.why).filter(([,by])=>on(by)).map(([w])=>w).join(', ')
   if(f.kind==='pdf'&&f.act==='old'&&pdf&&f.by.some(i=>asked[i]?.group==='Структура'&&marked(asked[i])))continue
   add(f.file,(f.act==='outside'?'Проверить вручную · ':f.act==='old'?'Без обновления · ':'')+why,f.act)
  }
  for(const x of selected)if(!x.uid)add(x.file,x.group)
  for(const key of write.keys())other.delete(key)
  const forModel=selected.some(x=>x.group==='Структура'),needsPlan=selected.some(x=>x.uid)
  const renderFile=({file,why})=>'<div class="ccFile" title="'+esc(file)+'">'+fileIcon(file)+'<div><b>'+esc(baseName77(file))+'</b><small>'+esc([...why].join(' · '))+'</small></div></div>'
  const message=!needsPlan?'':plan?.error||!local?'Связи не получены. Список неполный.':!plan?'Проверяю связи…':plan.unread?'Не прочитаны связи файлов · '+plan.unread+'. Проверим перед записью.':''
  const notice=text=>'<div class="ccHint">'+icon('info')+'<span>'+esc(text)+'</span></div>'
  const prev=panel.scrollTop,remaining=[...other.values()]
  panel.innerHTML='<div class="ccTitle"><b>Что обновится</b><small>'+filesText200(write.size)+'</small></div>'+
   [...write.values()].map(renderFile).join('')+(message?notice(message):'')+
   (!selected.length?notice('Выберите правки слева.'):!write.size&&!message?notice('Нет связанных файлов для записи. Изменения могут храниться в менеджере.'):'')+
   (forModel?'<label class="ccPdf"><input type="checkbox" data-pdf'+attr(pdf)+'>Обновить PDF</label><small>После записи структуры · только обновлённые чертежи и СП.</small>':'')+
   (selected.some(x=>x.k==='mat')?notice('После замены материала проверьте массу модели и значение в штампе.'):'')+
   (selected.some(x=>x.item)?notice('Поля одного чертежа в разделе записываются вместе.'):'')+
   (remaining.length?'<div class="ccTitle"><b>Вне записи</b></div>'+remaining.map(renderFile).join(''):'')
  panel.scrollTop=prev
  dlg.querySelector('.ccTotals').textContent=(message&&!plan?message:filesText200(write.size))+(forModel&&pdf?' · с PDF':'')+' · Отложено '+off.size
 }
 function row(x){
  const i=x.index,delay=!marked(x)
  const value=v=>(x.k==='color'&&/^#[a-f0-9]{6}$/i.test(v)?'<span class="ccColor" style="background:'+v+'"></span>':'')+esc(centerText200(x,v)||'—')
  return '<div class="ccLine'+(delay?' ccOff':'')+'"><label title="'+esc([scope(x),x.file].filter(Boolean).join(' · '))+'">'+box([x],i,scope(x))+'<span>'+esc(x.label)+'<small>'+esc(x.via||x.group)+(delay?' · отложено':'')+'</small></span></label>'+
   '<span class="ccOld">'+value(x.before)+'</span>'+icon('next')+'<strong>'+value(x.after)+'</strong>'+
   (x.undo?'<button data-do="undo'+i+'" title="Отменить правку" aria-label="Отменить правку">'+icon('undo')+'</button>':button('↗','go'+(links.push(x)-1),'title="Изменить на листе СП"'))+'</div>'
 }
 function showRows(){
  links=[]
  const buckets=new Map(),find=query.trim().toLowerCase()
  list.forEach((x,i)=>{
   x.index=i
   if(filter==='on'&&!marked(x)||filter==='off'&&marked(x))return
   if(find&&![title(x),x.r?.name,x.r?.mark,x.r?.idx,x.file,x.label,x.via,x.group,centerText200(x,x.before),centerText200(x,x.after)].join(' ').toLowerCase().includes(find))return
   const key=identity(x)
   if(!buckets.has(key))buckets.set(key,[])
   buckets.get(key).push(x)
  })
  groups=[...buckets.values()];shown=groups.flat()
  const hidden=list.length-off.size-count(shown)
  const warning=dlg.querySelector('.ccHidden')
  warning.hidden=!hidden
  warning.textContent=hidden?'В запись также войдут отмеченные правки вне фильтра · '+hidden:''
  const html=groups.map((xs,i)=>{
   const x=xs[0],open=!folded.has(identity(x)),name=title(x)
   const code=initial[x.r?.id]?.mark||x.r?.mark||x.r?.idx||x.group
   return '<div class="ccGroup"><div class="ccObject">'+box(xs,'g'+i,'Выбрать видимые правки · '+name)+
    '<button class="ccGo" data-do="go'+(links.push(x)-1)+'" title="Показать в проекте">'+fileIcon(x.r?.filename||x.file||'')+'<span><b>'+esc(name)+'</b><small>'+esc(code)+'</small></span></button>'+
    '<button data-do="fold'+i+'" aria-expanded="'+open+'" aria-label="Свернуть или раскрыть · '+esc(name)+'">'+count(xs)+' из '+xs.length+icon('down')+'</button></div>'+(open?xs.map(row).join(''):'')+'</div>'
  }).join('')
  dlg.querySelector('.ccRows').innerHTML=shown.length?'<div class="ccColumns"><label>'+box(shown,'all','Выбрать все видимые правки')+'Свойство</label><span>Было</span><span></span><span>Станет</span></div>'+html:
   '<p class="ccEmpty">'+(!list.length?'Нет незаписанных правок.':'Нет правок по этому фильтру. '+button('Показать все','clear'))+'</p>'
  for(const t of dlg.querySelectorAll('[data-mixed]'))t.indeterminate=true
 }
 function routes(){
  return '<div class="ccRoutes"><b>Проверка по разделам</b><p>У каждого раздела своё подтверждение. После записи откройте «Изменения» для следующего раздела.</p>'+actions(chosen()).map(([x,...rest],i)=>{
   const g=x.group,go=['Выбор в графе','Строки СП'].includes(g)
   return '<div><span><b>'+g+' · '+(rest.length+1)+'</b>'+(go?'<small>'+esc(title(x))+' · проверьте выбор в открывшемся окне</small>':'')+
    (blocked(g)?'<small>Сначала запишите или отмените правки структуры.</small>':'')+'</span>'+button(centerWrite200[g],'route'+i,blocked(g)?'disabled':'')+'</div>'
  }).join('')+button('Назад к выбору','back')+'</div>'
 }
 function changesHtml(){
  const n=list.length-off.size,last=reverted.at(-1)
  return '<div class="ccBar"><div class="ccLogo">'+icon('layers')+'</div><div class="ccName">Центр изменений<small>'+esc([initial[0]?.idx?.split(' ')[0],initial[0]?.name].filter(Boolean).join(' · '))+'</small></div>'+
   '<button id="draftState2" data-do="draft" hidden></button>'+button('К сдаче','ready')+button('×','close','aria-label="Закрыть"')+'</div>'+
   '<div class="ccBody"><div class="ccLeft">'+(review?routes():
   '<div class="ccFilter">'+[['all','Все',list.length],['on','К записи',n],['off','Отложено',off.size]].map(([k,label,num])=>button(label+'  '+num,'filter'+k,'aria-pressed="'+(filter===k)+'"')).join('')+
   '<label>'+icon('find')+'<input type="search" placeholder="Объект или свойство" aria-label="Поиск правок"></label></div><div class="ccHidden" hidden></div><div class="ccRows"></div>')+
   '<div class="ccInfo" role="status">'+(last?'Отменено · '+esc(last.label)+' '+button('Восстановить','redo'):list.length?'Снимите галочку, чтобы отложить правку. Стрелка справа вернёт прежнее значение.':'')+'</div></div>'+
   '<div class="ccFiles"></div></div><div class="ccBar ccBottom"><b>К записи · '+editsText200(n)+'</b><span class="ccTotals"></span>'+
   button('Черновик извещения','notice',n?'':'disabled')+(review?'':'<button class="ccPrimary" data-do="check" '+(n?'':'disabled')+'>Проверить и записать '+icon('next')+'</button>')+'</div>'
 }
 function paint(keep){
  links=[]
  const narrowTop=keep?dlg.querySelector('.ccBody')?.scrollTop:0
  const top=keep?dlg.querySelector('.bodyCenter,.ccLeft')?.scrollTop:0,right=keep?dlg.querySelector('.ccFiles')?.scrollTop:0
  dlg.classList.toggle('cc2',!ready)
  if(ready){
   const got=centerReady200(),open=new Set([...dlg.querySelectorAll('details[open]')].map(d=>d.dataset.name))
   dlg.innerHTML='<div class="barCenter"><div class="tabsCenter" role="group" aria-label="Раздел">'+button('Изменения · '+list.length,'changes')+button('К сдаче','ready','aria-pressed="true"')+'</div><b>'+esc(data[0]?.name||'Проект')+'</b>'+button('×','close','aria-label="Закрыть"')+'</div>'+
    '<div class="bodyCenter">'+readyHtml200(got,{link,button,open})+'</div><div class="barCenter"><span role="status">'+esc(readySay200(got))+'</span>'+button('Все замечания','remarks')+'</div>'
  }else{
   dlg.innerHTML=changesHtml();draftSave2(list)
   if(!review){dlg.querySelector('[type=search]').value=query;showRows()}
   files()
   if(right)dlg.querySelector('.ccFiles').scrollTop=right
   if(narrowTop)dlg.querySelector('.ccBody').scrollTop=narrowTop
  }
  if(top)dlg.querySelector('.bodyCenter,.ccLeft').scrollTop=top
 }
 dlg.oninput=e=>{
  if(!e.target.matches('[type=search]'))return
  query=e.target.value;showRows();dlg.querySelector('.ccLeft').scrollTop=0;dlg.querySelector('.ccBody').scrollTop=0
 }
 dlg.onchange=e=>{
  const t=e.target,key=t.dataset.pick
  if('pdf' in t.dataset){pdf=t.checked;remember();files();dlg.querySelector('[data-pdf]')?.focus({preventScroll:true});return}
  if(!key)return
  const pick=key==='all'?shown:key.startsWith('g')?groups[+key.slice(1)]:[list[+key]]
  const units=new Set(pick.map(related))
  for(const x of list)if(units.has(related(x))){if(t.checked)off.delete(x.id);else off.add(x.id)}
  remember();paint(true)
  dlg.querySelector('[data-pick="'+key+'"]')?.focus({preventScroll:true})
 }
 dlg.onclick=async e=>{
  if(e.target===dlg)return close()
  const b=e.target.closest('[data-do]')
  if(!b)return
  if(!active())return close()
  const act=b.dataset.do,seq=++turn,mine=()=>active()&&turn===seq
  if(act==='close')return close()
  if(act==='draft')return close(openDraft2)
  if(act==='ready'||act==='changes'){ready=act==='ready';refresh(centerChanges200());paint();return ready&&auto(mine)}
  if(act.startsWith('go')){const x=links[+act.slice(2)];return x.tab?(ready=false,refresh(centerChanges200()),paint()):close(()=>x.go?x.go():centerGo200(x))}
  if(act==='remarks')return close(()=>showRemarks181())
  if(act.startsWith('read:')){
   for(const x of dlg.querySelectorAll('[data-do^="read:"]'))x.disabled=true
   try{await readyRead200(act.slice(5),mine,status)}catch(error){if(mine()){paint(true);status(error.message)}return}
   if(mine())paint(true)
   return
  }
  if(act.startsWith('filter')||act==='clear'){
   if(act==='clear')query=''
   filter=act==='clear'?'all':act.slice(6);return paint()
  }
  if(act.startsWith('fold')){
   const key=identity(groups[+act.slice(4)][0])
   if(folded.has(key))folded.delete(key);else folded.add(key)
   return paint(true)
  }
  if(act==='back'){review=false;return paint()}
  // Late answers can replace the table or a draft while the dialog is open.
  const fresh=centerChanges200()
  if(sign(fresh)!==sign(list)){reverted.length=0;refresh(fresh);paint();return status('Список обновился. Проверьте выбор.')}
  if(act.startsWith('undo')||act==='redo'){
   if(act==='redo'){
    const x=reverted.pop()
    x.redo();refresh(centerChanges200())
    if(x.delayed&&list.some(y=>token(y)===token(x))){off.add(x.id);linkChoices()}
    remember()
   }else{
    const x=fresh[+act.slice(4)]
    x.delayed=!marked(x);x.undo()
    reverted.push(x);refresh(centerChanges200())
   }
   centerBadge200();return paint(true)
  }
  list=fresh
  const selected=chosen()
  if(!selected.length)return status('Отметьте правки')
  if(act==='notice')return close(()=>izvEdit200('','','',null,centerNotice200(selected)))
  const steps=actions(selected)
  if(act==='check'&&(steps.length>1||blocked(steps[0][0].group)||['Строки СП','Выбор в графе'].includes(steps[0][0].group))){review=true;return paint()}
  const some=steps[act==='check'?0:+act.slice(5)],group=some?.[0].group
  if(!group||blocked(group))return
  if(group==='Структура')return close(()=>submitReview(new Set(some.map(x=>editId200(x.r,x.k))),pdf))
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
 b.id='projectCenter200';b.type='button';b.hidden=true;b.onclick=()=>openCenter200()
 b.title='Все отложенные правки в одном списке и проверка проекта перед сдачей'
 $('remarks181').before(b);centerBadge200()
}
