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
// The width of the visual half is kept per project in look.halves190 as a share of the window, so a window of another size
// opens as it was closed. A project whose border was never dragged opens 50/50. Widths in pixels saved before are not used.
// The width stands on the boxes that use it, not on the page: a variable of the page makes every element recount its styles.
// With the spaces on, the width belongs to the space (73-spaces200.js); null is «equal».
function ownShare200(){return spacesOn200()&&look.share200!==undefined?look.share200:look.halves190?.[snapshot?.project]}
function panelWidth39(){
 const own=ownShare200(),value=own>0&&own<1?'max(160px,'+own*100+'%)':'calc(50% - 21px)'
 for(const el of [...docks36.values(),$('drawingPanel'),$('folderView111'),$('tree2Panel200'),$('graphPanel200'),...(halves190?halves190.split.querySelectorAll('.halfBar190>[data-half190=main]'):[])])el?.style.setProperty('--dock39',value)
}
// While a border is dragged only the widths change, once a frame. The rest (the scale of the sheets, the toolbars, the
// heights of the fields) waits for the release.
var dragging200=false,late200=null
function wait200(fn){if(!dragging200)return false;(late200??=new Set()).add(fn);return true}
function dragBorder200(el,e,start,room){
 const x=e.clientX,sign=panelSide42()==='left'?1:-1
 let frame=0,width=start
 const apply=()=>{
  frame=0
  const share=+(width/room).toFixed(4)
  if(spacesOn200())look.share200=share
  else if(snapshot?.project)(look.halves190??={})[snapshot.project]=share
  panelWidth39()
 }
 el.setPointerCapture(e.pointerId)
 el.onpointermove=v=>{
  dragging200=true
  width=Math.round(Math.max(160,Math.min(room*.85,start+sign*(v.clientX-x))))
  frame||=requestAnimationFrame(apply)
 }
 el.onlostpointercapture=()=>{
  el.onpointermove=null
  if(!dragging200)return
  cancelAnimationFrame(frame);apply();dragging200=false
  const rest=[...late200||[]];late200=null
  for(const fn of rest)fn()
  savePrefs();scheduleTT()
 }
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
  dragBorder200(grip,e,dock.offsetWidth,dock.parentElement.clientWidth)
 }
 // A double click on the border: both halves equal again.
 grip.ondblclick=()=>{if(spacesOn200())look.share200=null;else if(look.halves190)delete look.halves190[snapshot?.project];delete look.panelWidth39;panelWidth39();savePrefs()}
}
window.addEventListener('wheel',e=>{
 let target=e.target.closest('.picture36,#bigThumb,#hover33,.modelThumb')
 const own=target?.closest('.picture36')
 if(!target||(own?mouseAct200('model',mouseKey200(e))!=='zoom'||e.altKey:!e.shiftKey))return
 e.preventDefault();e.stopImmediatePropagation()
 if(own)return modelZoom200(e,target)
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
// Every notch of the wheel is one row, however fast it turns: no notch is dropped. The notches of one frame make one jump
// (jumpRows200), or a fast turn would queue up and the table would go on after the hand has stopped.
// A touchpad sends many small steps: they are summed up to one row for every 100 px.
let dockWheel130={sum:0,time:0},jumpRows200=1
// The wheel goes over the rows of «Структура». «СБ» holds the wheel in its drawing (42-strip190.js), but not a walk that began before
// it: an assembly met on the way would stop it for good. A press of a button or a key ends the walk.
var rowWalk200=false
// The table narrowed to one assembly (⊟, the path over it) ends sooner than the product: from its last or first row the wheel goes to
// the next row of the whole tree. With a search or a filter the table is what the user asked for, and its end is the end.
function leaveArea200(step,fits=null){
 const body=cursorBody76()
 if(body!==$('rows')||!body.offsetWidth||$('query').value.trim()||Object.values(filters).some(v=>v?.size??v))return false
 const rows=arrowRows200(body),at=arrowAt200(body,rows),row=rows[at]
 if(!row||!fits&&rows[at+Math.sign(step)])return false
 const list=[data[root.id],...treeInside200(data[root.id])],from=list.findIndex(r=>r.id===+(row.dataset.id??row.dataset.owner42))
 if(from<0)return false
 if(!treeArea200()){if(!fits)noteStatus(step>0?'Это последняя строка таблицы':'Это первая строка таблицы');return !fits}
 const next=(step>0?list.slice(from+1):list.slice(0,from).reverse()).find(r=>!r.excluded&&(!fits||fits(r)))
 if(next){
  const tr=selectInTree180(next)
  // The table was drawn anew before the choice: the halves get the new row now, as from the arrows.
  if(tr&&docks36.has(body)&&!docks36.get(body).hidden)showDock36(body,tr)
 }else noteStatus(step>0?'Это последняя строка изделия':'Это первая строка изделия')
 return true
}
for(const type of ['pointerdown','keydown'])window.addEventListener(type,e=>{if(e.isTrusted&&!['Shift','Control','Alt'].includes(e.key))rowWalk200=false},true)
function wheelRows200(steps){
 rowWalk200=true
 const w=dockWheel130
 w.rows=(w.rows||0)+steps
 if(w.wait)return
 w.wait=true
 const go=()=>{
  if(!w.wait)return
  const n=w.rows
  w.wait=false;w.rows=0
  if(!n||leaveArea200(n))return
  jumpRows200=Math.abs(n)
  // On the body, not on the document: the handler of the arrows reads event.target.closest.
  try{document.body.dispatchEvent(new KeyboardEvent('keydown',{key:n>0?'ArrowDown':'ArrowUp',bubbles:true,cancelable:true}))}finally{jumpRows200=1}
 }
 // The timer is for a hidden window, where the frames stand still.
 requestAnimationFrame(go);setTimeout(go,60)
}
window.addEventListener('wheel',e=>{
 // The list of «Пересечения» scrolls by itself.
 if(e.target.closest('.clash200,.solid200 .low200'))return
 const pic=e.target.closest('.picture36,.solid200')
 if(!pic||!pic.closest('.dock2190')&&![...docks36.values()].some(d=>d.contains(pic))||e.altKey||!(e.deltaY||e.deltaX))return
 e.preventDefault()
 // Over the solid part the wheel is the scale (05-class-view.js), with Shift it goes over the rows.
 if(pic.matches('.solid200')?!e.shiftKey:mouseAct200('model',mouseKey200(e))!=='rows')return
 const w=dockWheel130,turn=e.deltaY||e.deltaX,dy=e.deltaMode===1?turn*33:e.deltaMode===2?turn*800:turn
 if(e.timeStamp-w.time>400||Math.sign(dy)!==Math.sign(w.sum))w.sum=0
 w.time=e.timeStamp
 let steps
 if(Math.abs(dy)>=50)steps=Math.sign(dy)
 else{w.sum+=dy;steps=Math.trunc(w.sum/100);w.sum-=steps*100}
 if(steps&&!window.ownWheel200?.(pic.closest('.dock36'),steps))wheelRows200(steps)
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
 window.paintBlocks200?.()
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
    document.querySelector('dialog[open]:not(.pinnedCard2)')||event.target.closest('#dlg')||!pop.hidden||locked200())return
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
 // The row the selection came with is already marked: the first Space keeps it and starts collecting.
 if(body===$('rows')&&!marks190&&selected.size===1&&selected.has(+row.dataset.id)){marks190=true;sync();return}
 if(!event.repeat&&!box.disabled){box.click();if(body===$('rows'))marks190=true}
})
// marks190: rows of the tree are collected with Space or their boxes, and the arrows keep them. A plain click on a row
// gives a single selection again, which the arrows carry.
let marks190=false
// Selecting an SPW alone must not select its assembly for export.
function specCurrent200(row){
 if(selected.size>1||marks190&&selected.size)return
 selected=new Set();picked.clear();anchor=+row.dataset.owner42;markSpec200(row.dataset.spw42,true);sync()
}
$('rows').addEventListener('click',e=>{
 const row=e.target.closest('tr[data-spw42]')
 if(row&&!e.target.closest('button,input,select')){marks190=false;specCurrent200(row);indicateRow40(row)}
},true)
$('rows').addEventListener('click',e=>{
 if(!e.target.closest('tr[data-id]'))return
 marks190=!!(e.target.matches('input[type=checkbox]')||e.ctrlKey||e.shiftKey||e.metaKey)
},true)
// The rows of a table the arrows go over, and the place of the current one among them.
function arrowRows200(body,horizontal){
 return [...body.rows].filter(row=>!row.hidden&&!row.matches('.dwGroup,.breakdown')&&(horizontal||!row.matches('.context'))&&
   (row.matches('[data-id],[data-copy],[data-buy-row],[data-depth]')||row.querySelector('input[type=checkbox]')))
}
function arrowAt200(body,rows){
 let index=rows.indexOf(cursorRow40)
 if(index<0&&body===$('rows')&&anchor!=null)index=rows.findIndex(row=>+row.dataset.id===anchor)
 if(index<0)index=rows.findIndex(row=>row.matches('.sel,.dwMarked')||row.querySelector('input:checked'))
 return index
}
document.addEventListener('keydown',event=>{
 const horizontal=['ArrowLeft','ArrowRight'].includes(event.key)
 if(horizontal&&(!event.shiftKey||flat||outside||buy||drawingsOpen))return
 if((!horizontal&&!['ArrowUp','ArrowDown'].includes(event.key))||event.ctrlKey||event.metaKey||event.altKey)return
 if(event.target.closest('textarea,select,input:not([type=checkbox]),[contenteditable]')||
    document.querySelector('dialog[open]:not(.pinnedCard2)')||event.target.closest('#dlg')||!pop.hidden||locked200())return
 const body=cursorBody76()
 if(!body.offsetWidth)return
 const rows=arrowRows200(body,horizontal)
 if(!rows.length)return
 const index=arrowAt200(body,rows)
 const step=(event.key==='ArrowDown'?1:-1)*jumpRows200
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
  // Plain arrows (and the wheel over the preview) carry the selection with the frame: one row has both.
  // Once rows are marked with Space or their boxes (marks190), the arrows keep the marks, so that Space can collect parts.
  if(!row.classList.contains('context')&&!horizontal&&event.shiftKey&&start>=0){
   selected=new Set(rows.slice(Math.min(start,next),Math.max(start,next)+1).map(r=>+r.dataset.id))
   picked.clear();sync()
  }else if(!row.classList.contains('context')){
   anchor=id
   if(!marks190||!selected.size){marks190=false;selected=new Set([id]);picked.clear();sync()}
  }
 }else if(row.dataset.spw42)specCurrent200(row)
 else if(body===$('dwBody'))body.navigate40?.(row,event.shiftKey)
 if(docks36.has(body)&&!docks36.get(body).hidden)showDock36(body,row)
 followRow42(row)
 requestAnimationFrame(()=>{if(cursorRow40===row)followRow42(row)})
})

// The visual view is always on the left and the structure on the right (two halves, 41-halves190.js):
// the user asked for no choice of sides.
// Item 4 of the plan (user's choice 2026-12-22, «как в Total Commander»): the halves change places by ⇄ or Ctrl+U
// (swap190, 41-halves190.js); look.swap190 keeps it. Without it the visual view stays on the left.
function panelSide42(){
 return look.swap190?'right':'left'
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
// A row chosen in another view: it goes to the middle, with its assembly in view as far as it fits.
function centerRow200(row){
 const panel=row?.closest('.panel,.dwGrid')
 if(!panel||!row.isConnected||!panel.clientHeight)return
 const top=panel.getBoundingClientRect().top+panel.clientTop+row.closest('table').tHead.getBoundingClientRect().height
 const bottom=panel.getBoundingClientRect().top+panel.clientTop+panel.clientHeight,rect=row.getBoundingClientRect()
 panel.scrollTop+=Math.round(fitBlock200(row,(rect.top+rect.bottom-top-bottom)/2,top,bottom))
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


