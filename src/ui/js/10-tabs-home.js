function openDrawings(rescan=false){
 if(diffs().length){modal('Есть правки в таблице','<p>Для сравнения используются сохранённые значения моделей. Сначала примените или отмените правки.</p>');return}
 if(!rescan&&drawingDrafts.has(snapshot.project)){showDrawings([],drawingDrafts.get(snapshot.project));return}
 const kept=drawingViews77.get(snapshot.project)
 if(!rescan&&kept?.items&&kept.stamp===snapshot.stamp){
  // Grey rows left from an unfinished reading are read again, the others are compared with the files.
  showDrawings(kept.items).then(()=>kept.items.some(x=>x.pending130)?confirmDrawings130():refreshDrawings77())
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
 await showDrawings(items)
 confirmDrawings130()
 return true
}
async function confirmDrawings130(){
 const state=snapshot,turn=cdwTurn77,same=()=>snapshot===state&&drawingsOpen&&turn===cdwTurn77
 const say=text=>{if(same()){$('dwStatus').textContent=text;$('drawingPanel').classList.toggle('reading130',!!$('dwBody').pending130?.())}}
 say('Сверяю чертежи с файлами… · серые строки — прежние данные, их пока нельзя править')
 try{
  await readDrawings77(false,false,(part,done,total)=>{
   if(!same())throw confirmDrawings130
   $('dwBody').merge130(part)
   say('Сверяю чертежи с файлами · '+done+' из '+total+' · серые строки — прежние данные, их пока нельзя править')
  })
  if(same()){$('dwBody').merge130([]);const left=$('dwBody').pending130();say(left?'Не сверено чертежей · '+left+' · нажмите «Перечитать»':'Чертежи сверены с файлами')}
 }catch(e){
  if(e!==confirmDrawings130)say('Чертежи не дочитаны · серые строки не проверены · '+e.message)
 }
}
// The table is already on the screen. Files changed since the last visit replace their rows.
async function refreshDrawings77(){
 const state=snapshot,turn=cdwTurn77
 const same=()=>snapshot===state&&drawingsOpen&&turn===cdwTurn77
 try{
  const items=await readDrawings77(false,false)
  if(!same())return
  const face=x=>JSON.stringify([x.key,x.file,x.version,!!x.opened,x.lock||'',x.error||'',x.fields||{},x.links||[]])
  const shown=$('dwBody').items77()
  if(items.length===shown.length&&items.every((x,i)=>face(x)===face(shown[i])))return
  if(drawingDrafts.has(state.project)||$('dlg').open||!pop.hidden||document.body.classList.contains('busy')||document.activeElement.closest('#drawingPanel textarea,#drawingPanel input:not([type=checkbox])')){
   $('dwStatus').textContent='Чертежи изменились на диске · нажмите «Перечитать»';return
  }
  $('dwBody').keepView77()
  await showDrawings(items)
 }catch(e){if(same())$('dwStatus').textContent='Показаны прежние данные · '+e.message}
}
$('drawingTab').onclick=()=>drawingsOpen?drawingMode(false):openDrawings()
$('historyBtn').onclick=()=>task('Открываю историю проекта…',async()=>{
 let h=await request('/history')
 let list=h.items.map(x=>'<details><summary>'+esc(x.date+' · '+x.title+' · '+x.files.length+(x.undone?' · отменено':''))+'</summary>'+x.files.map(f=>'<div>'+esc(f.before+(f.before!==f.after?' → '+f.after:''))+'</div>').join('')+'<pre>'+esc(JSON.stringify(x.changes,null,2))+'</pre></details>').join('')
 let can=!!h.latest&&!diffs().length&&!drawingDrafts.has(snapshot.project)
 modal('История проекта','<div id="historyList">'+(list||'Пока нет записанных изменений.')+'</div><p class="muted" style="overflow-wrap:anywhere">'+esc(h.path)+'</p>'+(h.latest?'<p>Можно вернуть предыдущую версию последовательно, начиная с последней операции. Для этого закройте затронутые документы в КОМПАСе и завершите правки таблицы.</p>':''),can?()=>{
  setTimeout(()=>modal('Вернуть предыдущую версию?','<p>Будут восстановлены все файлы последней операции от '+esc(h.items.find(x=>x.id===h.latest).date)+'. Если файлы изменились на диске, восстановление будет остановлено.</p>',()=>{
   setTimeout(()=>task('Восстанавливаю резервные копии…',async()=>{
    let result=await request('/history',{restore:h.latest})
    loadSnapshot(result.snapshot);noteStatus('Предыдущая версия восстановлена')
   }),0)
  },'Восстановить'),0)
 }:null,'Вернуть предыдущую версию…')
})


