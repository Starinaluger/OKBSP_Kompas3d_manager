// Cells: what is written goes into every chosen row, and a cell is copied and pasted without its text being selected
// (the user, 2026-12-27). Here: «Структура» and the keys of both tables; the cells of «Документация» are in 09-cell-fill200.js.
// The designation and the file name are never spread: they differ in every row.
const FILL200=['mat','name','layer','note200','section130']
// A property of a file and a property of its occurrence have different owners.
function canChangeField200(r,k){
 if(!r)return false
 if(k==='note200'||k==='section130')return canSection130(r)
 if(k==='layer')return r.parent!=null&&(!local||!!r.file&&inProject83(data[r.parent]))
 if(k==='mat'&&r.a)return false
 if(r.virtual46)return ['mark','name','virtualMass46'].includes(k)&&canSection130(r)
 return !local||inProject83(r)
}
function canFill200(r,k){return FILL200.includes(k)&&canChangeField200(r,k)}
// The rows an edit of the row id goes into: all the chosen ones that are seen, if it is one of them.
function fillTargets200(id,key){
 const own=[data[id]]
 if(!FILL200.includes(key)||selected.size<2||!selected.has(id))return own
 const list=shown.map(x=>x.r).filter(r=>selected.has(r.id)&&data[r.id]===r&&canFill200(r,key))
 return list.includes(own[0])?list:own
}
// The set of rows that the first press of a double click on one of them has put out.
var setBefore200=null
function keepSet200(e,key){
 const id=+key.split('-')[0],was=setBefore200
 if(e.detail>1&&was?.key===key){
  picked=was.picked;selected=was.selected;anchor=id;setBefore200=null
  sync();return true
 }
 setBefore200=e.detail<2&&selected.size>1&&selected.has(id)?{key,picked:new Set(picked),selected:new Set(selected)}:null
 return false
}
// The last copied cells: the table shows a material without its standard, the cell pasted into takes it whole.
var cellClip200=null,cellHome200='rows'
function rawCell200(r,k){return ['mat','name','layer'].includes(k)?String(r[k]??''):k==='note200'?specNote200(r):k==='section'?section130(r):null}
const clipText200=v=>String(v??'').replace(/\r\n?/g,'\n').replace(/\n$/,'')
async function readCells200(){
 const {text}=await request('/clipboard',{}),plain=clipText200(text)
 if(!plain.trim())return null
 if(cellClip200&&clipText200(cellClip200.text)===plain)return cellClip200
 return {text:plain,grid:plain.split('\n').map(x=>x.split('\t')),cols:null}
}
// Not undone and seen by everybody, so another comment is never written over by a group.
function fillNotes200(list,text,was=''){
 let n=0
 for(const r of list)if((notes[r.uid]||'')===was&&noteSession?.items.get(r.noteKey)&&!noteSession.items.get(r.noteKey).conflict){
  typeNote105(r,text);n++
  for(const el of document.querySelectorAll(':is(#rows,#rows2) tr[data-id="'+r.id+'"] .note'))el.value=text
 }
 return n
}
function pasteRows200(clip){
 const cols=visibleCols(),ids=shown.map(x=>x.r.id).filter(i=>selected.has(i)),grid=clip.grid,one=grid.length===1&&grid[0].length===1
 const own=cols.filter(k=>ids.some(i=>picked.has(i+'-'+k)))
 let keys=own.length?own:(clip.cols||[]).filter(k=>cols.includes(k))
 if(!ids.length||!keys.length)return noteStatus('Щёлкните ячейку, в которую вставить')
 if(own.length&&grid[0].length>1)keys=cols.slice(cols.indexOf(own[0]),cols.indexOf(own[0])+grid[0].length)
 const from=shown.findIndex(x=>x.r.id===ids[0]),list=grid.length>1?shown.slice(from,from+grid.length).map(x=>x.r.id):ids
 const plan=new Map(),comments=[]
 let cells=0,skipped=0,why=''
 list.forEach((id,y)=>keys.forEach((column,x)=>{
  if(one&&own.length&&!picked.has(id+'-'+column))return
  const r=data[id],key=column==='section'?'section130':column,row=grid[grid.length>1?y:0],v=String(row[row.length>1?x:0]??'').trim()
  if(!r||!v||v==='—')return void skipped++
  if(key==='comment')return void comments.push([r,v])
  if(!canFill200(r,key)){skipped++;why||=key==='idx'||key==='fname'?'обозначение и имя файла меняются по одному, двойным щелчком':'';return}
  try{
   const text=validateEdit60(r,key,v,true)
   plan.set(id,{...plan.get(id),...(key==='mat'?materialChanges78(known78.get(text)||{name:text}):{[key]:key==='note200'?noteEdit200(r,text):text})})
   cells++
  }catch(error){skipped++;why||=error.message}
 }))
 for(const [r,v] of comments){const n=fillNotes200([r],v,comments.length>1?'':notes[r.uid]||'');cells+=n;if(!n){skipped++;why||='занятые комментарии не заменяются'}}
 if(plan.size)applyEdit60([...plan.keys()].map(id=>data[id]),r=>plan.get(r.id))
 noteStatus('Вставлено ячеек · '+cells+(skipped?' · пропущено · '+skipped+(why?' ('+why+')':''):''))
}
// The cell of «Документация» the keys work with. fresh: its field has only just been entered, nothing is typed yet.
var cellFresh200=false
const cellAt200=()=>$('dwBody').querySelector('td.cellAt200')
function markCell200(td){
 const was=cellAt200()
 if(was!==td){was?.classList.remove('cellAt200');td?.classList.add('cellAt200')}
}
document.addEventListener('pointerdown',e=>{
 if(e.button)return
 const td=e.target.closest?.('#dwBody tr[data-copy]>td')
 if(e.target.closest?.('#dwBody'))cellHome200='dw'
 else if(e.target.closest?.('#rows,#rows2'))cellHome200='rows'
 if(!td)return
 cellFresh200=!e.target.matches('textarea')||e.target!==document.activeElement
 markCell200(td.cellIndex?td:null)
},true)
$('dwBody').addEventListener('focusin',e=>{
 if(!e.target.matches('textarea'))return
 cellHome200='dw';cellFresh200=true
 markCell200(e.target.closest('td'));$('dwBody').cells200?.enter(e.target)
})
$('dwBody').addEventListener('focusout',e=>{if(e.target.matches('textarea'))$('dwBody').cells200?.leave()})
document.addEventListener('keydown',e=>{
 if(['Control','Shift','Alt','Meta'].includes(e.key))return
 const field=e.target.closest?.('input:not([type=checkbox]),textarea,select,[contenteditable]')
 const copy=e.code==='KeyC',paste=e.code==='KeyV',combo=(e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&(copy||paste)
 if(!combo){
  if(field)cellFresh200=false
  else if(['ArrowUp','ArrowDown'].includes(e.key)&&cellAt200())setTimeout(()=>{
   const at=cellAt200(),row=cursorRow40
   if(at&&row?.isConnected&&row.matches('#dwBody tr[data-copy]'))markCell200(row.cells[at.cellIndex])
  },0)
  return
 }
 if(e.defaultPrevented||document.querySelector('dialog[open]')||!pop.hidden||wide45)return
 if(cellHome200==='dw'&&drawingsOpen){
  const td=cellAt200(),cells=$('dwBody').cells200
  if(!td||!cells||td.closest('tr').hidden||!$('dwBody').getClientRects().length||field&&!td.contains(field))return
  if(field?.matches('.dwNote200')||field&&field.selectionStart!==field.selectionEnd||!field&&getSelection()?.toString())return
  if(copy){e.preventDefault();cells.copy(td);return}
  if(field&&!cellFresh200||locked200())return
  e.preventDefault()
  if(!e.repeat)cells.paste(td)
  return
 }
 if(!paste||field||e.repeat||locked200()||outside||specMode||buy||inFolder111()||!$('rows').getClientRects().length||!selected.size)return
 e.preventDefault()
 // What follows an await works in the first table (51-two200.js).
 const side=side200
 readCells200().then(clip=>clip?inSide200(side,()=>pasteRows200(clip)):noteStatus('В буфере нет текста')).catch(error=>noteStatus('Не удалось вставить · '+error.message))
})
// A comment typed in one of the chosen rows goes to the others that had the same one, as a rule none.
let noteWas200=''
$('rows').addEventListener('focusin',e=>{if(e.target.matches('.note'))noteWas200=e.target.value})
$('rows').addEventListener('change',e=>{
 const r=e.target.matches('.note')&&data[+e.target.closest('tr').dataset.id]
 if(!r||selected.size<2||!selected.has(r.id)||e.target.value===noteWas200)return
 const others=shown.map(x=>x.r).filter(x=>x!==r&&selected.has(x.id)),n=fillNotes200(others,e.target.value,noteWas200)
 noteStatus('Комментарий вписан · строк '+(n+1)+(n<others.length?' · другие комментарии не тронуты · '+(others.length-n):''))
})
