const roughSymbol38='<span class="roughSign38" aria-label="Знак шероховатости в скобках">(<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M1 12l5 8L15 3h4"/></svg>)</span>'

function sideChoice39(){
 return look.orientation39||'auto'
}
function viewTitle39(value){
 if(value==='auto')return 'Авто · пользовательский вид'
 if(value.startsWith('user:'))return value.slice(5)
 return value
}
function currentKey39(){
 const body=drawingsOpen?$('dwBody'):specMode?$('specRows'):$('rows')
 const selectedRow=body.querySelector('tr.dwMarked,tr.sel')
 return model36(selectedRow)?.file||docks36.get(body).querySelector('.picture36').dataset.model35||
  model36(body.querySelector('tr[data-copy],tr[data-id],tr[data-owner42],tr[data-spw42]'))?.file
}
async function loadViewNames39(key){
 if(!key)return []
 const project=snapshot.project
 const result=await request('/views',{key})
 return project===snapshot.project?result.names.map(n=>'user:'+n):[]
}
async function fillViewList39(){
 const select=$('side36')
 if(!select)return
 const existing=new Set([...select.options].map(opt=>opt.value))
 try{
  const names=await loadViewNames39(currentKey39())
  if(!select.isConnected)return
  for(const name of names)if(!existing.has(name))select.add(new Option(viewTitle39(name),name),1)
 }catch(err){select.title=err.message}
}
function panelWidth39(){
 document.documentElement.style.setProperty('--dock39',look.panelWidth39?look.panelWidth39+'px':'23vw')
}
panelWidth39()
for(const [body,dock] of docks36){
 const grip=document.createElement('i')
 grip.className='panelGrip39'
 grip.title='Изменить ширину предпросмотра · Двойной щелчок для сброса'
 dock.append(grip)
 grip.onpointerdown=e=>{
  if(e.button)return
  e.preventDefault()
  const x=e.clientX,w=dock.offsetWidth,sign=panelSide42()==='left'?1:-1
  grip.setPointerCapture(e.pointerId)
  grip.onpointermove=v=>{
   look.panelWidth39=Math.round(Math.max(160,Math.min(dock.parentElement.clientWidth*.68,w+sign*(v.clientX-x))))
   panelWidth39()
  }
  grip.onlostpointercapture=()=>{grip.onpointermove=null;savePrefs();scheduleTT()}
 }
 grip.ondblclick=()=>{delete look.panelWidth39;panelWidth39();savePrefs()}
}
window.addEventListener('wheel',e=>{
 let target=e.target.closest('.picture36,#bigThumb,#hover33,.modelThumb')
 if(!target||!e.shiftKey)return
 e.preventDefault();e.stopImmediatePropagation()
 const img=target.matches('img')?target:target.querySelector('img')
 if(!img)return
 let scale=Math.max(1,Math.min(8,(+img.dataset.zoom39||1)*(e.deltaY||e.deltaX)>0? (+img.dataset.zoom39||1)/1.15:(+img.dataset.zoom39||1)*1.15))
 let box=target.getBoundingClientRect()
 img.dataset.zoom39=scale
 img.style.transformOrigin=((e.clientX-box.left)/box.width*100)+'% '+((e.clientY-box.top)/box.height*100)+'%'
 img.style.transform='scale('+scale+')'
},{passive:false,capture:true})
// The wheel over the picture of the side preview goes to the next or the previous row, as the arrows do.
// Shift+wheel above still zooms the picture.
// Every notch of the wheel is one row, however fast it turns: no notch is dropped.
// A touchpad sends many small steps: they are summed up to one row for every 100 px.
let dockWheel130={sum:0,time:0}
window.addEventListener('wheel',e=>{
 const pic=e.target.closest('.picture36')
 if(!pic||![...docks36.values()].some(d=>d.contains(pic))||e.shiftKey||e.ctrlKey||e.altKey||!e.deltaY)return
 e.preventDefault()
 const w=dockWheel130,dy=e.deltaMode===1?e.deltaY*33:e.deltaMode===2?e.deltaY*800:e.deltaY
 if(e.timeStamp-w.time>400||Math.sign(dy)!==Math.sign(w.sum))w.sum=0
 w.time=e.timeStamp
 let steps
 if(Math.abs(dy)>=50)steps=Math.sign(dy)
 else{w.sum+=dy;steps=Math.trunc(w.sum/100);w.sum-=steps*100}
 // On the body, not on the document: the handler of the arrows reads event.target.closest.
 for(let i=0;i<Math.abs(steps);i++)document.body.dispatchEvent(new KeyboardEvent('keydown',{key:steps>0?'ArrowDown':'ArrowUp',bubbles:true,cancelable:true}))
},{passive:false})
function openPdf39(img){
 const file=img.dataset.pdf39
 if(!file)return
 cancel33()
 openFile(file)
}
hover33.addEventListener('click',()=>openPdf39(hover33))

function horizontalRow41(body,row,right){
 const specs=body===$('specRows')
 const hierarchy=specs?specClosed:foldSet
 const rows=[...body.rows]
 const index=rows.indexOf(row)
 const depth=r=>specs?Number(r.dataset.depth):0
 const isChild=r=>r&&(specs?depth(r)===depth(row)+1:data[r.dataset.id]?.parent===+row.dataset.id)
 const button=row.querySelector(specs?'[data-sfold]':'[data-fold]')
 const id=specs?Number(button?.dataset.sfold):Number(row.dataset.id)
 if(button&&hierarchy.has(id)===right){
  if(right)hierarchy.delete(id);else hierarchy.add(id)
  if(!hierarchy.size)hierarchy.structure=false
  if(specs)renderSpecs();else render()
  return body.rows[index]
 }
 if(right)return isChild(rows[index+1])?rows[index+1]:row
 const parent=specs?rows.slice(0,index).reverse().find(r=>depth(r)<depth(row)):
  rows.find(r=>+r.dataset.id===data[id]?.parent)
 return parent||row
}

let cursorRow40=null
function indicateRow40(row){
 cursorRow40?.classList.remove('cursor40')
 cursorRow40=row
 row?.classList.add('cursor40')
}
document.addEventListener('pointerdown',event=>{
 const row=event.target.closest('tbody tr')
 if(row)indicateRow40(row)
},true)
// The table that the arrows and Space work with.
function cursorBody76(){return drawingsOpen?$('dwBody'):outside?$('candidates'):specMode?$('specRows'):buy?$('buyRows'):$('rows')}
// Space marks the current row. Controls reached with Tab keep their own Space action.
document.addEventListener('keydown',event=>{
 if(event.code!=='Space'||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
 if(event.target.closest('textarea,select,input:not([type=checkbox]),[contenteditable]')||
    event.target.matches('button:focus-visible,summary:focus-visible,[role=button]:focus-visible,input:focus-visible')||
    document.querySelector('dialog[open]')||!pop.hidden||document.body.classList.contains('busy'))return
 const body=cursorBody76(),row=cursorRow40
 if(!body.offsetWidth||!body.contains(row)||row.hidden||row.matches('.context'))return
 if(drawingsOpen){
  if(!row.matches('[data-copy]'))return
  event.preventDefault()
  if(!event.repeat)body.mark40?.(row)
  return
 }
 const box=row.querySelector('input[type=checkbox]')
 if(!box)return
 event.preventDefault()
 if(!event.repeat&&!box.disabled)box.click()
})
document.addEventListener('keydown',event=>{
 const horizontal=['ArrowLeft','ArrowRight'].includes(event.key)
 if(horizontal&&(!event.shiftKey||flat||outside||buy||drawingsOpen))return
 if((!horizontal&&!['ArrowUp','ArrowDown'].includes(event.key))||event.ctrlKey||event.metaKey||event.altKey)return
 if(event.target.closest('textarea,select,input:not([type=checkbox]),[contenteditable]')||
    $('dlg').open||!pop.hidden||document.body.classList.contains('busy'))return
 const body=cursorBody76()
 if(!body.offsetWidth)return
 const rows=[...body.rows].filter(row=>!row.hidden&&!row.matches('.dwGroup,.breakdown')&&(horizontal||!row.matches('.context'))&&
   (row.matches('[data-id],[data-copy],[data-buy-row],[data-depth]')||row.querySelector('input[type=checkbox]')))
 if(!rows.length)return
 let index=rows.indexOf(cursorRow40)
 if(index<0&&body===$('rows')&&anchor!=null)index=rows.findIndex(row=>+row.dataset.id===anchor)
 if(index<0)index=rows.findIndex(row=>row.matches('.sel,.dwMarked')||row.querySelector('input:checked'))
 const step=event.key==='ArrowDown'?1:-1
 const next=index<0?(step>0?0:rows.length-1):Math.max(0,Math.min(rows.length-1,index+step))
 let row=rows[next]
 if(horizontal){
  row=index<0?rows[0]:horizontalRow41(body,rows[index],event.key==='ArrowRight')
 }
 event.preventDefault()
 // Space now belongs to the row, not to the control clicked before.
 if(document.activeElement?.matches('button,input[type=checkbox]'))document.activeElement.blur()
 indicateRow40(row)
 if(body===$('rows')&&row.hasAttribute('data-id')){
  const id=+row.dataset.id
  const start=rows.findIndex(r=>+r.dataset.id===anchor)
  // Plain arrows keep the marks, so that Space can collect several parts.
  if(!row.classList.contains('context')&&!horizontal&&event.shiftKey&&start>=0){
   selected=new Set(rows.slice(Math.min(start,next),Math.max(start,next)+1).map(r=>+r.dataset.id))
   picked.clear();sync()
  }else if(!row.classList.contains('context'))anchor=id
 }else if(body===$('dwBody'))body.navigate40?.(row,event.shiftKey)
 if(docks36.has(body)&&!docks36.get(body).hidden)showDock36(body,row)
 followRow42(row)
 requestAnimationFrame(()=>{if(cursorRow40===row)followRow42(row)})
})

function panelSide42(){
 return look.panelSide42 || 'left'
}
function resizeBoundary42(grip,x){
 const grid=grip.closest('.panel,.dwGrid')
 const reverse=look.align38==='right'
 const distance=grid.scrollWidth-grid.clientWidth-grid.scrollLeft
 return {
  delta(clientX){
   let bounds=grid.getBoundingClientRect(),left=bounds.left+grid.clientLeft,right=left+grid.clientWidth
   let edge=clientX<=left+9?left:clientX>=right-9?right:clientX
   return (edge-x)*(reverse?-1:1)
  },
  follow(){
   if(reverse)grid.scrollLeft=Math.max(0,grid.scrollWidth-grid.clientWidth-distance)
  }
 }
}
function hidePreview42(){
 if(drawingsOpen){
  if(drawKeys.length>1)$('dwBody').hidePreview42()
 }else if(specMode){
  look.specPreview42=false;look.specCols=specCols33().filter(k=>k!==5);savePrefs();renderSpecs()
 }else hideCol('preview')
}
function followRow42(row){
 const panel=row.closest('.panel,.dwGrid')
 if(!panel||!row.isConnected)return
 const bounds=panel.getBoundingClientRect()
 const head=row.closest('table').tHead
 const top=bounds.top+panel.clientTop+head.getBoundingClientRect().height
 const bottom=bounds.top+panel.clientTop+panel.clientHeight
 const rect=row.getBoundingClientRect()
 if(rect.top<top||rect.height>bottom-top)panel.scrollTop+=Math.floor(rect.top-top)
 else if(rect.bottom>bottom)panel.scrollTop+=Math.ceil(rect.bottom-bottom)
}
function specPreview42(tr){
 const key=tr.dataset.spec,model=data[+tr.dataset.owner42]
 if(!key&&model?.spw?.length)return specPreview42({dataset:{owner42:tr.dataset.owner42,spec:model.spw[0]}})
 if(!key)return model
 return {name:snapshot.files[key]?.split(/[\\/]/).pop()||'Спецификация',file:key,emb:1,pdf:[snapshot.specPdf?.[key]]}
}


