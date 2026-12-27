// session: a tab with unsaved edits. The view comes from drawingViews77, so it outlives every reading.
async function showDrawings(items,session){
 const kept=drawingViews77.get(snapshot.project),view=kept,base77=initial
 const byUid77=new Map(initial.map(r=>[r.uid,r])),ids77=set=>new Set([...set||[]].map(uid=>uid==='-'?-1:byUid77.get(uid)?.id).filter(id=>id!==undefined))
 let pinned77=new Set(kept?.focus?[kept.focus]:[])
 let box=$('drawingPanel'), rows=session?.rows||drawingRows(items),sid=snapshot.project
 if(session){
  let fresh=drawingRows(rows)
  rows.forEach((r,i)=>{r.previewModel=fresh[i].previewModel;r.model=fresh[i].model;r.reason=fresh[i].reason;r.canFill=fresh[i].canFill})
 }
 let controls=()=>[...box.querySelectorAll('textarea')]
 let drawUndo=[]
 box.onkeydown=e=>{
  if(e.target.matches('#dwBody textarea'))$('dwBody').cells200.key(e)
  if(e.key==='Enter'&&e.target.matches('.paperRow200 input')){e.preventDefault();e.target.blur();return}
  if(e.ctrlKey&&!e.shiftKey&&e.code==='KeyZ'&&!e.target.matches('input:not([type=checkbox]),textarea')&&drawUndo.length&&!saving){
   e.preventDefault()
   for(let [i,k,v] of drawUndo.pop())rows[i].draft[k]=v
   status.textContent='Перенос отменён';redraw()
  }
 }
 let pending=()=>rows.filter(r=>Object.keys(drawPatch(r)).length)
 let info=$('dwInfo'),status=$('dwStatus')
 $('dwInfo').addEventListener('click',e=>{if(e.target.closest('[data-dwempty180]'))$('folder111').click()})
  let checked=new Set(rows.flatMap((r,i)=>kept?.checked.has(r.key)?[i]:[])),lastLine34=null
 rebuild33=build
 $('dwFill33').onclick=()=>drawFill33(rows,checked,paintChecks)
 // The digits (99-digits200.js): the chosen drawings take a colour or lose it.
 $('dwBody').repaint200=paintChecks
 $('dwBody').fill200=color=>{
  const map=look.drawingPaint??={}
  for(const i of checked)if(color)map[rows[i].key]=color;else delete map[rows[i].key]
  if(checked.size){savePrefs();paintChecks()}
  return checked.size
 }
 function eligibleDrawings(g=null){
  let ids=new Set()
  placements.forEach(({i,g:parent},j)=>{
   if(!lines[j].hidden&&(!g||parent===g||parent?.anc42?.includes(g))&&!rows[i].error&&(!rows[i].lock||rows[i].opened))ids.add(i)
  })
  return ids
 }
 function paintChecks(){
 $('dwBody').item45=i=>rows[i]
 $('dwBody').scope42=all=>[...(all?eligibleDrawings():checked)].map(i=>rows[i].key)
 $('dwBody').refresh42=links=>{for(let r of rows){
 if(links?.[r.key]){r.pdf33=links[r.key];continue}
 let pdf=data.flatMap(x=>x.docs?.includes(r.key)?x.pdf||[]:[]).find(k=>snapshot.files[k]?.split(/[\\/]/).pop().slice(0,-4)===r.file.split(/[\\/]/).pop().slice(0,-4))
 if(pdf)r.pdf33=pdf
 }build();refresh36()}
 lines.forEach((tr,j)=>{let color=look.check42?.[rows[placements[j].i].key];tr.cells[0].style.setProperty('background',color||'','important')})
  let valid=eligibleDrawings()
  info.innerHTML=rows.length?'':'<p>Чертежей нет · модели без чертежей можно найти в «Папке проекта».</p><button type="button" class="primary" data-dwempty180>Найти в папке проекта</button>'
  for(let i of checked)if(!valid.has(i))checked.delete(i)
  function mark(box,ids){
   let n=[...ids].filter(i=>checked.has(i)).length
   box.disabled=ids.size===0
   box.checked=n>0&&n===ids.size
   box.indeterminate=n>0&&n<ids.size
  }
  mark($('dwAll'),valid)
  groups.forEach(g=>mark(g.el.querySelector('input'),eligibleDrawings(g)))
  lines.forEach((tr,j)=>{
   let on=checked.has(placements[j].i)
   tr.querySelector('input').checked=on
   tr.classList.toggle('dwMarked',on)
   let fill=look.drawingPaint?.[rows[placements[j].i].key]
   tr.classList.toggle('filled33',!!fill)
   tr.style.setProperty('--fill33',fill||'transparent')
  })
  let editable=[...checked].filter(i=>!rows[i].lock).length
  $('dwFill33').disabled=!checked.size
  $('dwCloseDocs').textContent='Закрыть чертежи'+(checked.size?' · '+checked.size:'')
  $('dwBatch').textContent='Перв. примен. · '+editable
  $('dwTTBatch').disabled=$('dwBatch').disabled=$('dwStamp130').disabled=!editable
 }
 function toggleDraw(ids,on){
  for(let i of ids)on?checked.add(i):checked.delete(i)
  paintChecks()
 }
 $('dwHead').onchange=e=>{if(e.target.id==='dwAll')toggleDraw(eligibleDrawings(),e.target.checked)}
 $('dwBody').onchange=e=>{
  let t=e.target
  if(t.closest('.paperRow200'))return changePaper200(t)
  if(t.matches('textarea'))return $('dwBody').cells200.done(t)
  if(t.matches('[data-pick]'))toggleDraw([+t.dataset.pick],t.checked)
  if(t.matches('[data-pickgroup]'))toggleDraw(eligibleDrawings(groups.find(g=>g.id===+t.dataset.pickgroup)),t.checked)
 }
