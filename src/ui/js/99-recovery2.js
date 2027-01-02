// Drafts belong to this WebView profile and project. Only the normal writers touch CAD files.
// Keep the old session separate until the user either recovers it or explicitly removes it.
const drafts2=new Map()
function draftState2(){
 if(!local||small200||class200||detachedF200||!snapshot?.project||!initial?.[0]?.filename)return null
 const file=initial[0].filename,key='okbsp.v2.draft.1:'+JSON.stringify([snapshot.project,file.toLowerCase()])
 if(drafts2.has(key))return drafts2.get(key)
 const state={key,file,project:snapshot.project,waiting:[],last:'',versions:new Map(),saving:new Set(),error:''}
 drafts2.set(key,state)
 try{
  const raw=localStorage.getItem(key)
  if(raw){
   const d=JSON.parse(raw)
   if(d.schema!==1||d.file!==file||!Array.isArray(d.items)||!d.items.every(x=>x&&typeof x.id==='string'&&Array.isArray(x.refs)&&x.refs.every(f=>f&&typeof f.key==='string')))throw Error()
   state.waiting=d.items;state.at=d.at;state.pdf=d.pdf;state.last=JSON.stringify([d.items,d.pdf])
  }
 }catch{state.blocked=true;state.error='Не удалось прочитать черновик. Автосохранение остановлено.'}
 return state
}
function draftStatus2(state){
 const box=$('draftState2')
 if(!box||!state)return
 box.textContent=state.error||(state.waiting.length?'Черновик · '+state.waiting.length:state.active?'Сохранено в '+new Date(state.at).toLocaleTimeString('ru-RU'):'')
 box.hidden=!box.textContent
 box.classList.toggle('warn',!!state.error||!!state.waiting.length)
 box.disabled=!state.waiting.length
 box.title=state.error||'Локальный черновик этого проекта'
}
function draftRefs2(x){
 const r=x.r,owner=r&&initial[r.parent],refs=new Map()
 function model(row){if(row?.file)refs.set(row.file,row.version||'')}
 if(x.item)refs.set(x.key,x.item.version||'')
 else if(x.sheet){
  model(r)
  if(x.key)refs.set(x.key,x.sheet.form?.sourceVersion2||'')
 }else{
  model(r)
  if(!r?.file||['layer','section130','note200','spec200','tie200'].includes(x.k))model(owner)
  if(x.graph?.file)refs.set(x.graph.file,'')
 }
 return [...refs].map(([key,version])=>({key,version,path:snapshot.files[key]}))
}
function draftRecords2(list,state){
 const sheets=new Set(),items=[],prefs=centerChoices2.get(snapshot.project),missing=new Set()
 for(const x of list){
  const {r,id,k,label,via,group,after,before,key,graph}=x
  const s=x.job?.s||x.sheet
  if(s&&sheets.has(s))continue
  if(s)sheets.add(s)
  if(s?.recovered2&&!s.form){items.push(s.recovered2);continue}
  const refs=draftRefs2(s?{r,key,sheet:s}:x)
  if(graph?.file)for(const ref of refs)if(ref.key===graph.file){
   ref.version=state.versions.get(ref.key)||''
   if(!ref.version&&!state.saving.has(ref.key))missing.add(ref.key)
  }
  const row={id,group,k,via,label,before,after,key,graph,refs,uid:r?.uid,file:r?.file,emb:r?.emb,name:r?.name||baseName77(x.file),
   skip:!!prefs?.skip.has(centerToken2(x)),text:centerText200(x,after)}
  if(s){
   row.id='sheet|'+s.key;row.group='Лист СП';row.sheet=s.draft;row.label='Строки и штамп';row.text='Правки листа'
   row.deferred=list.filter(y=>(y.job?.s||y.sheet)===s&&prefs?.skip.has(centerToken2(y))).map(centerToken2)
  }
  items.push(row)
 }
 // Graph choices referring to a drawing or SPW do not carry a file date in the tree.
 if(missing.size){
  const source=snapshot
  for(const key of missing)state.saving.add(key)
  request('/draftCheck2',{keys:[...missing]}).then(result=>{
   if(snapshot===source&&result.project===source.project){
    for(const k of missing)if(result.versions[k])state.versions.set(k,result.versions[k])
    draftSave2()
   }
  }).catch(()=>{}).finally(()=>{for(const k of missing)state.saving.delete(k)})
 }
 return items
}
function draftSave2(list){
 const state=draftState2()
 if(!state||state.blocked||state.restoring)return state
 try{
  const current=draftRecords2(list||centerChanges200(),state)
  // A visit to Home can keep the live editors. Offer only entries actually lost on a switch.
  if(state.away){
   const present=new Set([...current,...state.waiting].map(x=>x.id))
   for(const x of state.away)if(!present.has(x.id))state.waiting.push(x)
   state.away=null
  }
  const items=state.waiting.concat(current),pdf=centerChoices2.get(snapshot.project)?.pdf??(state.waiting.length?state.pdf:false)
  const sign=JSON.stringify([items,pdf])
  if(sign!==state.last){
   const at=Date.now()
   if(items.length)localStorage.setItem(state.key,JSON.stringify({schema:1,file:state.file,at,pdf,items}))
   else if(state.last)localStorage.removeItem(state.key)
   state.last=sign;state.at=at
  }
  state.active=current.length;state.error=''
 }catch{state.error='Черновик не сохранён. Проверьте свободное место и не закрывайте окно.'}
 draftStatus2(state)
 return state
}
function draftLeave2(){
 const state=draftSave2()
 if(!state||state.blocked||state.error)return
 // The graph and editable preview only keep one active project in memory.
 state.away=draftRecords2(centerChanges200().filter(x=>x.graph||x.group==='На листе'),state)
}
function draftClosed2(sid){
 for(const [key,state] of drafts2)if(state.project===sid)drafts2.delete(key)
}
addEventListener('pagehide',()=>draftSave2())
addEventListener('beforeunload',()=>draftSave2())
document.addEventListener('visibilitychange',()=>{if(document.hidden)draftSave2()})

function draftGraph2(r,x){
 const g=x.graph,w=webWaitOf200(r)
 if(g.op==='heal')w.heal.add(g.field)
 if(g.op==='stamp')w.stamps.set(g.file,{...w.stamps.get(g.file),[g.field]:x.after})
 if(g.op==='tie'||g.op==='draw'){
  const map=g.op==='tie'?w.ties:w.draws,key=g.uid||g.file
  map.set(key,(map.get(key)||new Set()).add(g.field))
 }
 if(g.op==='spec')w.spec.set(g.uid,g.on)
}
function draftReason2(x,r,versions,rows,live){
 if(live.has(x.id))return 'Уже есть правка в этом сеансе'
 if(x.uid&&(!r||r.file!==x.file||r.emb!==x.emb))return 'Объект или исполнение не найдено'
 if(!x.refs.length)return 'Неизвестна версия источника'
 for(const f of x.refs){
  if(snapshot.files[f.key]!==f.path||!versions[f.key])return 'Файл не найден'
  if(!f.version||versions[f.key]!==f.version)return 'Версия файла изменилась или неизвестна'
  if(f.key===r?.file&&r.version!==f.version)return 'Перечитайте модель'
 }
 if(x.sheet){
  if(!r||x.key!==r.spw?.[0]||!Array.isArray(x.sheet.rows)||!x.sheet.stamp)return 'Проверьте ссылку СП'
  if([...projects150.values()].some(s=>s.assembly?.uid===r.uid&&liveEdits200(s)))return 'Лист уже редактируется'
 }else if(x.graph){
  if(!r||x.graph.uid&&!data.some(y=>y.uid===x.graph.uid))return 'Вхождение не найдено'
  if(x.graph.op==='heal'&&r[x.k]!==x.after)return 'Значение в модели отличается'
 }else if(x.group==='Структура'){
  if(!r||!Object.hasOwn(labels,x.k)||!['string','number'].includes(typeof x.after))return 'Неизвестное свойство'
  const old=x.k==='note200'?specNote200(r):r[x.k]
  if(old!==x.before)return 'Прежнее значение отличается'
  if(x.k==='idx')try{validateEdit60(r,x.k,x.after,false)}catch(e){return e.message}
 }else if(['Документация','На листе'].includes(x.group)){
  const row=rows.get(x.key)
  const liveRow=x.group==='На листе'?(zones200.project===snapshot.project&&zones200.rows.get(x.key)):drawingDrafts.get(snapshot.project)?.rows.find(y=>y.key===x.key)
  if(liveRow&&(liveRow.version!==versions[x.key]||liveRow.error||liveRow.pending))return 'Нужно перечитать чертёж'
  if(liveRow&&JSON.stringify(liveRow.draft[x.k])!==JSON.stringify(x.before))return 'В этом поле уже есть правка'
  if(!row||row.error||row.version!==versions[x.key]||!Object.hasOwn(row.original,x.k))return 'Нужно перечитать чертёж'
  if(JSON.stringify(row.original[x.k])!==JSON.stringify(x.before))return 'Графа уже изменилась'
 }else return 'Неизвестный тип правки'
 return ''
}
async function draftCheck2(state){
 const view=snapshot,items=state.waiting.slice(),keys=[...new Set(items.flatMap(x=>x.refs.map(y=>y.key)))]
 const cached=items.some(x=>x.group==='Документация'||x.group==='На листе')?await request('/cdw',{cached:true,quiet:true}):null
 const result=await request('/draftCheck2',{keys})
 if(view!==snapshot||state!==draftState2()||view.project!==result.project)throw Error('Сменился проект. Откройте черновик ещё раз.')
 const rows=new Map(drawingRows(cached?.items||[]).map(r=>[r.key,r]))
 const byUid=new Map(data.map(r=>[r.uid,r])),live=new Set(centerChanges200().map(x=>x.id))
 const plan=items.map(x=>{
  const r=byUid.get(x.uid)
  return {x,r,why:draftReason2(x,r,result.versions,rows,live)}
 })
 return {plan,rows}
}
function draftApply2(state,selected,rows){
 const changes=new Map(),dw=drawingDrafts.get(snapshot.project),skip=new Set(centerChoices2.get(snapshot.project)?.skip)
 let drawings=false,notes=false
 for(const {x,r} of selected){
  if(x.skip)skip.add(x.id)
  for(const id of x.deferred||[])skip.add(id)
  if(x.sheet){
   const s=draft150(r)
   s.undo.push(structuredClone(s.draft));s.draft=structuredClone(x.sheet);s.fresh=null;s.legacy=false
   if(!s.form)s.recovered2=x
   persist150(s)
   if(s===session150)remount150()
  }else if(x.graph){
   draftGraph2(r,x)
   for(const f of x.refs)if(x.graph.file===f.key)state.versions.set(f.key,f.version)
  }else if(x.group==='Структура'){
   changes.set(r,{...changes.get(r),[x.k]:x.after})
  }else if(x.group==='На листе'){
   if(zones200.project!==snapshot.project){
    zones200.project=snapshot.project;zones200.key='';zones200.rows=new Map();zones200.byPdf=new Map();zones200.stale=new Map()
   }
   const row=zones200.rows.get(x.key)||structuredClone(rows.get(x.key))
   row.draft[x.k]=x.after;zones200.rows.set(x.key,row);zones200.issues=null;notes=true
  }else{
   const row=dw?.rows.find(y=>y.key===x.key)||rows.get(x.key)
   if(dw&&!dw.rows.includes(row))dw.rows.push(row)
   row.draft[x.k]=x.after;drawings=true
  }
 }
 if(drawings){
  // Preserve all the other drawings in the table. They follow the normal background check on first opening.
  const session=dw||{rows:[...rows.values()],recovered2:true,restoreField(row,k,value=row.original[k]){
   row.draft[k]=value;this.dirty=this.rows.filter(y=>Object.keys(drawPatch(y)).length).length
   if(this.dirty)drawingDrafts.set(view.project,this);else drawingDrafts.delete(view.project)
  }}
  const view=snapshot
  session.dirty=session.rows.filter(y=>Object.keys(drawPatch(y)).length).length
  if(!dw)for(const row of session.rows)if(!Object.keys(drawPatch(row)).length){row.pending130=true;row.lock=pendingLock130}
  drawingDrafts.set(view.project,session)
  if(drawShown200())showDrawings([],session)
 }
 if(notes)zonesPaint200()
 if(changes.size)applyEdit60([...changes.keys()],r=>changes.get(r),'Черновик')
 for(const {x,r} of selected)if(x.group==='Структура')centerSource2(r,x.k,x.via||'Структура')
 const chosen=centerChanges200()
 centerChoices2.set(snapshot.project,{pdf:!!state.pdf,skip:new Set(chosen.filter(x=>skip.has(x.id)).map(centerToken2))})
 state.waiting=state.waiting.filter(x=>!selected.some(item=>item.x===x))
 reviewCount200()
}
async function openDraft2(){
 const state=draftState2(),view=snapshot
 if(!state?.waiting.length||!remarksHere200())return
 modal('Черновик проекта','<p id="draftCheck2">Проверяю исходные файлы…</p>')
 const check=$('draftCheck2')
 const here=()=>view===snapshot&&$('dlg').open&&check.isConnected
 let plan
 try{({plan}=await draftCheck2(state))}catch(e){if(here())check.textContent=e.message;return}
 if(!here())return
 const safe=plan.filter(y=>!y.why),held=plan.length-safe.length
 const line=({x,why})=>'<div class="draftRow2"><span><b>'+esc(x.name)+'</b><small>'+esc(x.group+' · '+x.label)+'</small></span><span>'+esc(x.text||'—')+'</span><small class="'+(why?'hold2':'')+'">'+esc(why||(x.skip?'Отложено':'Можно вернуть'))+'</small></div>'
 modal('Вернуть незавершённую работу?', '<div id="draftReview2"><p>'+esc(baseName77(state.file))+' · '+esc(new Date(state.at).toLocaleString('ru-RU'))+'</p>'+
  '<div class="draftList2">'+plan.map(line).join('')+'</div><p>В проект вернутся только проверенные правки. Файлы на диске не изменятся.</p>'+
  (held?'<p>Останутся в черновике · '+held+'. Перед повторной проверкой обновите проект.</p>':'')+
  '<button type="button" class="plain" id="draftDrop2">Удалить этот черновик…</button></div>',()=>{
   const box=$('draftReview2')
   if(!safe.length||$('ok').disabled)return false
   $('ok').disabled=true
   draftCheck2(state).then(({plan:again,rows})=>{
    if(!box.isConnected||!$('dlg').open||snapshot!==view)return
    const fit=again.filter(y=>!y.why&&safe.some(t=>t.x===y.x))
    if(fit.length!==safe.length){openDraft2();return}
    state.restoring=true
    try{draftApply2(state,fit,rows)}finally{state.restoring=false}
    draftSave2();centerBadge200();$('dlg').close()
    noteStatus('Восстановлено · '+fit.length+' · Проверьте «Изменения» перед записью')
   }).catch(e=>{if(box.isConnected){$('error').textContent=e.message;$('ok').disabled=false}})
   return false
  },'Восстановить · '+safe.length)
 $('ok').disabled=!safe.length
 $('draftDrop2').onclick=()=>modal('Удалить черновик?','<p>Будут удалены только невосстановленные правки проекта «'+esc(baseName77(state.file))+'». Текущие правки останутся.</p>',()=>{
  if(snapshot!==view)return
  for(const x of state.waiting)if(x.sheet&&x.id.startsWith('sheet|specEditor150:v2:'+view.project)){
   const key=x.id.slice(6)
   if(localStorage.getItem(key)===JSON.stringify(x.sheet))localStorage.removeItem(key)
  }
  state.waiting=[];draftSave2();centerBadge200()
 },'Удалить черновик')
}
