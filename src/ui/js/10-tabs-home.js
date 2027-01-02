function openDrawings(rescan=false){
 if(diffs().length){modal('Есть правки в таблице','<p>Для сравнения используются сохранённые значения моделей. Сначала примените или отмените правки.</p>');return}
 reading130(false)
 if(!rescan&&drawingDrafts.has(snapshot.project)){
  const draft=drawingDrafts.get(snapshot.project)
  showDrawings([],draft).then(()=>{if(draft.recovered2&&draft.rows.some(r=>r.pending130))confirmDrawings130()})
  return
 }
 const kept=drawingViews77.get(snapshot.project)
 if(!rescan&&kept?.items&&kept.stamp===snapshot.stamp){
  // Grey rows left from an unfinished reading are read again, the others are compared with the files.
  const grey=kept.items.some(x=>x.pending130)
  if(grey)reading130(true)
  showDrawings(kept.items).then(()=>grey?confirmDrawings130():refreshDrawings77())
  return
 }
 task(rescan?'Обновляю данные сборки…':'Читаю чертежи…',async()=>{
  if(rescan)loadSnapshot(await request('/update'))
  else if(await openCached130())return
  busy('Читаю чертежи…')
  await showDrawings(await readDrawings77(rescan))
 })
}
// Fast opening. The last data of the drawings comes from the cache without KOMPAS and is shown at once,
// every row grey and locked: it may be an old version of the file. Then the usual reading goes on in the background
// and every row it confirms becomes normal. Writing is also guarded by the server: it compares the date and size of the file.
const pendingLock130='Чертёж ещё сверяется с файлом · подождите'
async function openCached130(){
 let cached
 try{cached=await request('/cdw',{cached:true,quiet:true})}catch{return false}
 if(!cached.cached)return false
 const items=(cached.order||cached.items.map(x=>x.key)).map(k=>cached.items.find(x=>x.key===k)).filter(Boolean)
  .map(({pending,...x})=>({...x,fields:x.fields||{},pending130:true,lock:pendingLock130}))
 reading130(true)
 await showDrawings(items)
 confirmDrawings130()
 return true
}
// While the rows are compared with the files: the preview stays in its place, dimmed and still, so nothing jumps;
// the bar above says which drawing and which data KOMPAS reads now (showDrawingProgress130, sent by 14-drawings.py).
// var: 14-preview.js reads it, also before this file has run.
var read130={on:false,done:0,total:0,file:'',stage:''}
function reading130(on){
 read130.on=on;$('drawingPanel').classList.toggle('reading130',on)
 if(on)return
 read130.file='';read130.stage=''
 if(!document.body.classList.contains('busy'))$('progress').textContent=''
 if(drawShown200())updateDock36($('dwBody'),true)
}
function paintRead130(){
 if(!read130.on)return
 const now=read130.file?' · '+read130.file+' · '+read130.stage:''
 $('progress').textContent='Сверяю чертежи'+(read130.total?' · '+read130.done+' из '+read130.total:'')+now
 $('progress').title=$('progress').textContent
}
window.showDrawingProgress130=(file,stage)=>{
 if(busyClock122){showScanProgress122('Чертёж · '+file+' · '+stage);return}
 read130.file=file;read130.stage=stage;paintRead130()
}
async function confirmDrawings130(){
 const state=snapshot,turn=cdwTurn77,same=()=>snapshot===state&&drawShown200()&&turn===cdwTurn77
 const say=text=>{if(same())$('dwStatus').textContent=text}
 const note=' · серые строки — прежние данные, их пока нельзя править'
 read130.done=0;read130.total=$('dwBody').pending130?.()||0
 say('Сверяю чертежи с файлами…'+note);paintRead130()
 try{
  await readDrawings77(false,false,(part,done,total)=>{
   if(!same())throw confirmDrawings130
   $('dwBody').merge130(part)
   read130.done=done;read130.total=total;paintRead130()
   say('Сверяю чертежи с файлами · '+done+' из '+total+note)
  })
  if(same()){$('dwBody').merge130([]);const left=$('dwBody').pending130();say(left?'Не сверено чертежей · '+left+' · нажмите «Перечитать»':'Чертежи сверены с файлами')}
 }catch(e){
  if(e!==confirmDrawings130)say('Чертежи не дочитаны · серые строки не проверены · '+e.message)
 }finally{
  // Another reading of the drawings took over: it keeps its own state.
  if(turn===cdwTurn77)reading130(false)
 }
}// The table is already on the screen. Files changed since the last visit replace their rows.
async function refreshDrawings77(){
 const state=snapshot,turn=cdwTurn77
 const same=()=>snapshot===state&&drawShown200()&&turn===cdwTurn77
 try{
  const items=await readDrawings77(false,false)
  if(!same())return
  const face=x=>JSON.stringify([x.key,x.file,x.version,!!x.opened,x.lock||'',x.error||'',x.fields||{},x.links||[]])
  const shown=$('dwBody').items77()
  if(items.length===shown.length&&items.every((x,i)=>face(x)===face(shown[i])))return
  if(drawingDrafts.has(state.project)||$('dlg').open||!pop.hidden||document.body.classList.contains('busy')||document.activeElement.closest('#drawingPanel textarea:not([readonly]),#drawingPanel input:not([type=checkbox])')){
   $('dwStatus').textContent='Чертежи изменились на диске · нажмите «Перечитать»';return
  }
  $('dwBody').keepView77()
  await showDrawings(items)
 }catch(e){if(same())$('dwStatus').textContent='Показаны прежние данные · '+e.message}
}
// A row is closed while its drawing has unsaved changes in КОМПАС. It opens by itself when the drawing has been saved there: the files are
// asked when the user comes back to this window and at a click on a closed field. A field that stays closed says why.
let dwUnlocking200=null
function dwUnlock200(keys){
 if(dwUnlocking200)return dwUnlocking200
 const state=snapshot
 return dwUnlocking200=(async()=>{
  try{
   const {items}=await request('/cdw',{keys,quiet:true})
   if(snapshot===state&&drawShown200())$('dwBody').reread200?.(items)
  }finally{dwUnlocking200=null}
 })()
}
addEventListener('focus',()=>setTimeout(()=>{
 if(!local||!drawShown200()||document.body.classList.contains('busy'))return
 const keys=($('dwBody').locked200?.()||[]).filter(r=>/^(Есть несохран|Файл изменился)/.test(r.lock)).map(r=>r.key)
 if(keys.length)dwUnlock200(keys).catch(()=>{})
},80))
$('dwBody').addEventListener('click',async e=>{
 const field=e.target.closest('textarea[readonly][data-row]')
 if(!field||!local||String(getSelection()))return
 const key=field.closest('tr').dataset.drawkey200,k=field.dataset.k,find=()=>$('dwBody').locked200?.().find(r=>r.key===key)
 if(!find())return
 let error=''
 $('dwStatus').textContent='Смотрю, можно ли править чертёж…'
 try{await dwUnlock200([key])}catch(x){error=x.message}
 $('dwStatus').textContent=''
 if(!drawShown200()||$('dlg').open)return
 const row=find()
 if(!row){const open=$('dwBody').querySelector('tr[data-drawkey200="'+CSS.escape(key)+'"] textarea[data-k="'+CSS.escape(k)+'"]:not([readonly])');open?.focus();return}
 modal('Этот чертёж пока нельзя править','<p>'+esc(row.file)+'</p><p>'+(/^Есть несохран/.test(row.lock)?'Он открыт в КОМПАСе, и там есть несохранённые изменения. Сохраните его в КОМПАСе и щёлкните ячейку ещё раз.':esc(row.lock))+'</p>'+(error?'<p class="muted">'+esc(error)+'</p>':''))
})
$('drawingTab').onclick=()=>hosted200(dwPanel)?wholePanel200('dw'):drawingsOpen?drawingMode(false):openDrawings()
$('historyBtn').onclick=()=>task('Открываю историю проекта…',async()=>{
 let h=await request('/history')
 let list=h.items.map(x=>'<details><summary>'+esc(x.date+' · '+x.title+' · '+x.files.length+(x.undone?' · отменено':''))+'</summary>'+x.files.map(f=>'<div>'+esc(f.before+(f.before!==f.after?' → '+f.after:''))+'</div>').join('')+'<pre>'+esc(JSON.stringify(x.changes,null,2))+'</pre></details>').join('')
 let can=!!h.latest&&!diffs().length&&!drawingDrafts.has(snapshot.project)&&!zonePending200().length
 modal('История проекта','<div id="historyList">'+(list||'Пока нет записанных изменений.')+'</div><p class="muted" style="overflow-wrap:anywhere">'+esc(h.path)+'</p><p><button type="button" id="debugLog200" title="Что программа записывала, какие файлы открывала и полный текст ошибок за последние 14 дней">Журнал отладки…</button></p>'+(h.latest?'<p>Можно вернуть предыдущую версию последовательно, начиная с последней операции. Для этого закройте затронутые документы в КОМПАСе и завершите правки таблицы.</p>':''),can?()=>{
  setTimeout(()=>modal('Вернуть предыдущую версию?','<p>Будут восстановлены все файлы последней операции от '+esc(h.items.find(x=>x.id===h.latest).date)+'. Если файлы изменились на диске, восстановление будет остановлено.</p>',()=>{
   setTimeout(()=>task('Восстанавливаю резервные копии…',async()=>{
    await historyBack200(h.latest)
   }),0)
  },'Восстановить'),0)
 }:null,'Вернуть предыдущую версию…')
 $('debugLog200').onclick=()=>request('/history',{log:true}).catch(e=>{$('error').textContent=e.message})
})


