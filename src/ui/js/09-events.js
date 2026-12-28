 function set(field,v){
  let i=+field.dataset.row,k=field.dataset.k
  rows[i].draft[k]=v;updateLine(rows[i],i)
 }
 let redraw=()=>{rows.forEach(updateLine);refresh()}
 $('dwBody').dimsChanged200=key=>{
  if(snapshot.project!==sid)return
  if(!key)return redraw()
  const i=rows.findIndex(r=>r.key===key)
  if(i>=0&&copies[i]){updateLine(rows[i],i);refresh()}
 }
 $('dwRevert72').onclick=()=>{
  if(saving||!pending().length)return
  modal('Вернуть всё?','Отменить неприменённые правки всех чертежей этой вкладки, включая скрытые строки?',()=>{
   const undo=[]
   rows.forEach((r,i)=>{
    for(const k of Object.keys(drawPatch(r)))undo.push([i,k,r.draft[k]])
    r.draft={...r.original}
   })
   drawUndo.push(undo);redraw()
  },'Вернуть всё')
 }
 $('dwBody').oninput=e=>{if(e.target.matches('textarea')){set(e.target,fracRead200(e.target.value,rows[+e.target.dataset.row].original[e.target.dataset.k]));refresh()}}
 $('dwBody').onfocusout=e=>{if(e.target.matches('textarea'))requestAnimationFrame(()=>{if($('dwBody').oninput===inputHandler)refresh()})}
 const inputHandler=$('dwBody').oninput
 $('dwBody').mark40=row=>{
  const input=row.querySelector('[data-pick]')
  if(!input||input.disabled)return
  lastLine34=row;toggleDraw([+row.dataset.copy],!checked.has(+row.dataset.copy))
 }
  // The row chosen in the other half: its tick goes with it, a set of several ticks stays.
  $('dwBody').marked200=()=>checked.size
  $('dwBody').follow200=row=>{
   const input=row?.querySelector('[data-pick]')
   if(!input||input.disabled||checked.size>1)return
   checked.clear();checked.add(+row.dataset.copy);lastLine34=row;paintChecks()
  }
  $('dwBody').eye200=()=>refresh()
  $('dwBody').narrow200=()=>{
   const a=drawArea200()
   if(a)for(const g of groups)if(identity(g.chain.at(-1))===identity(a)){folded.delete(g.id);structure42.delete(g.id)}
   refresh();dwGrid.scrollTop=0
  }
 $('dwBody').navigate40=(row,extend)=>{
  // Plain arrows keep the marks, so that Space can collect several drawings.
  if(!extend){lastLine34=row;return}
  const first=extend&&lastLine34&&!lastLine34.hidden?lines.indexOf(lastLine34):-1
  const end=lines.indexOf(row)
  checked.clear()
  if(first<0)lastLine34=row
  const start=first<0?end:first
  for(const item of lines.slice(Math.min(start,end),Math.max(start,end)+1)){
   if(!item.hidden&&!item.querySelector('[data-pick]').disabled)checked.add(+item.dataset.copy)
  }
  paintChecks()
 }
 function foldGroup42(id){
  if(folded.has(id))folded.delete(id);else folded.add(id)
  structure42.delete(id)
  refresh()
 }
 $('dwBody').ondblclick=e=>{
  const paper=e.target.closest('tr.paperRow200')
  if(paper){if(paper.dataset.paperspec200&&!e.target.closest('button'))specCard170(paper.dataset.paperspec200);return}
  const head=e.target.closest('tr.dwGroup')
  if(head){
   if(!e.target.closest('input,summary,details,label,.fold42')){window.getSelection()?.removeAllRanges();foldGroup42(+head.querySelector('[data-pickgroup]').dataset.pickgroup)}
   return
  }
  const name86=e.target.closest('[data-name86]')
  if(name86&&!e.altKey){if(!e.target.closest('button,input'))editName86(+e.target.closest('tr').dataset.copy,name86);return}
  const file=e.target.closest('td.file42')
  if((file||e.target.closest('.summary71'))&&!e.altKey&&!e.target.closest('button,input,textarea:not([data-k=mark])')){locate70(e.target.closest('tr'));return}
  const code=e.target.closest('.code69')
  if(code){
   const block=code.parentNode,editor=block.querySelector('textarea')
   if(!editor)return
   block.classList.add('editing69')
   editor.onblur=()=>block.classList.remove('editing69')
   editor.focus();editor.select();return
  }
  const field=e.target.closest('textarea[data-k=mat]:not([readonly])')
  if(field){field.focus({preventScroll:true});field.select()}
 }
 $('dwBody').onclick=e=>{
  const paper=e.target.closest('tr.paperRow200')
  if(paper)return clickPaper200(e,paper)
  let line=e.target.closest('tr[data-copy]')
  if(line&&e.target.closest('.ra35')){quickRa94(+line.dataset.copy);return}
  if(line&&e.target.closest('[data-problems87]')){problems87(+line.dataset.copy);return}
  const take=line&&e.target.closest('[data-take83]')
  if(take){
   const i=+line.dataset.copy,n=names86(rows[i]),id=take.dataset.take83
   if(n&&!saving&&e.detail<2)takeName86(i,n[id],{own:'Наименование чертежа',model:'Наименование из модели'}[id])
   return
  }
  if(line&&!e.target.closest('button,input:not([data-pick]),textarea,a')&&!window.getSelection().toString()){
   let input=line.querySelector('[data-pick]'),index=+line.dataset.copy
   if(input.disabled)return
   if(e.target===input){
    if(e.shiftKey&&lastLine34&&lines.includes(lastLine34)&&!lastLine34.hidden){
     const a=lines.indexOf(lastLine34),b=lines.indexOf(line)
     const range=lines.slice(Math.min(a,b),Math.max(a,b)+1).filter(tr=>!tr.hidden&&!tr.querySelector('[data-pick]').disabled)
     toggleDraw(range.map(tr=>+tr.dataset.copy),true)
    }else lastLine34=line
    return
   }
   if(e.shiftKey&&lastLine34&&lines.includes(lastLine34)&&!lastLine34.hidden){
    if(!e.ctrlKey&&!e.metaKey)checked.clear()
    let a=lines.indexOf(lastLine34),b=lines.indexOf(line)
    for(let tr of lines.slice(Math.min(a,b),Math.max(a,b)+1))
     if(!tr.hidden&&!tr.querySelector('[data-pick]').disabled)checked.add(+tr.dataset.copy)
   }else{
    if(e.ctrlKey||e.metaKey){
     if(checked.has(index))checked.delete(index);else checked.add(index)
    }else{
     checked.clear();checked.add(index)
    }
    lastLine34=line
   }
   paintChecks();return
  }
  // A click on an assembly chooses its drawings (Ctrl adds them), the arrow ▸ or a double click folds it.
  let group=e.target.closest('tr.dwGroup')
  if(group&&!e.target.closest('input,summary,details,label')){
   const id=+group.querySelector('[data-pickgroup]').dataset.pickgroup
   if(e.target.closest('.fold42')){foldGroup42(id);return}
   if(e.detail>1)return
   const g=groups.find(x=>x.id===id),ids=g?[...eligibleDrawings(g)]:[]
   if(!e.ctrlKey&&!e.metaKey)checked.clear()
   for(const i of ids)checked.add(i)
   lastLine34=lines.find(tr=>ids.includes(+tr.dataset.copy))||lastLine34
   paintChecks();return
  }
  let b=e.target.closest('button');if(!b)return
  if(b.dataset.open!==undefined){openFile(rows[b.dataset.open].key);return}
  if(!b.dataset.src)return
  let k=b.dataset.src,r=rows[b.dataset.row]
  drawUndo.push([[+b.dataset.row,k,r.draft[k]]]);set(b.previousElementSibling,drawTarget(r,k));refresh()
 }
 function foldCards73(){
  const ids=new Set(lines.filter(t=>t.dataset.viewerMatch==='1').map(t=>+t.dataset.copy))
  const fold=[...ids].some(i=>!compact71.has(savedKey(rows[i])))
  for(const i of ids){
   const key=savedKey(rows[i])
   if(fold)compact71.add(key);else compact71.delete(key)
   updateLine(rows[i],i)
  }
  refresh()
 }
 $('dwFoldAll').onmousedown=e=>{if(e.button===1)e.preventDefault()}
 $('dwFoldAll').onauxclick=e=>{if(e.button===1){e.preventDefault();foldCards73()}}
 $('dwFoldAll').onclick=()=>{
  if(!grouped)return foldCards73()
  let collapse=groups.some(g=>g.total42.size&&!folded.has(g.id))
  for(let g of groups)if(g.total42.size)collapse?folded.add(g.id):folded.delete(g.id)
  structure42=collapse?new Set(folded):new Set()
  refresh()
 }
 $('dwEditedOnly').onchange=$('dwOnly').onchange=$('dwQuery').oninput=()=>{pinned77.clear();folded.clear();refresh()}


