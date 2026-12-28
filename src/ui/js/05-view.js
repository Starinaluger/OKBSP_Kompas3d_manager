// The wheel button on «Свернуть всё» squeezes all the rows, foldTarget107 handles one row.
function drawCompact80(){
 for(const tr of $('rows').querySelectorAll('tr[data-id]')){
  const size=rowSize111(data[+tr.dataset.id]).trim()
  for(const name of ['compact77','open111'])tr.classList.toggle(name,name===size)
 }
 // The rows of the specifications in the structure: in the squeezed mode a little higher than a part (17-export.js).
 for(const tr of $('rows').querySelectorAll('tr[data-spw42]'))tr.classList.toggle('compactSpec130',!look.rowsOpen80)
 syncSqueeze104()
}
function drawCompacts200(){for(const n of sides200())inSide200(n,drawCompact80)}
function toggleRow77(r){
 const next=!isCompact80(r)
 manual77.delete(r.uid)
 if(isCompact80(r)!==next)manual77.set(r.uid,next)
 drawCompacts200()
}
$('fold').addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault()})
$('fold').addEventListener('auxclick',e=>{if(e.button===1){e.preventDefault();squeezeRows104()}})
function squeezeRows104(){
 if(specMode||outside||buy||drawingsOpen)return
 const rows=[...$('rows').querySelectorAll('tr[data-id]')].map(tr=>data[+tr.dataset.id])
 const rest=rows.filter(r=>!keepsOpen111(r))
 look.rowsOpen80=rest.length?rest.every(isCompact80):!look.rowsOpen80
 manual77.clear();savePrefs();drawCompacts200()
}
// The icon on «Свернуть всё» does the same as the middle button and shows whether the rows are squeezed.
function showSqueeze104(id,on,ready=true){
 const mark=document.querySelector('.squeeze104[data-for="'+id+'"]')
 if(!mark)return
 mark.classList.toggle('off104',!ready)
 mark.setAttribute('aria-pressed',String(ready&&on))
 mark.title=on?'Компактный режим включён · щёлкните, чтобы развернуть строки':'Компактный режим · сжать строки в одну линию'
}
function syncSqueeze104(){
 const rows=[...$('rows').querySelectorAll('tr[data-id]')],rest=rows.filter(tr=>!keepsOpen111(data[+tr.dataset.id]))
 showSqueeze104('fold',rows.length>0&&(rest.length?rest.every(tr=>tr.classList.contains('compact77')):!look.rowsOpen80),!specMode&&!outside&&!buy)
}
// A double click: a text that can be changed is edited in its place, the rest of the row opens the card. Nothing is opened in КОМПАС by it:
// the badges of «Документы» do that with one click, and Enter and the right button (docs/DOUBLE-CLICK.md).
$('rows').ondblclick=e=>{
if(e.target.matches('input[type=checkbox]')){
let r=data[+e.target.closest('tr').dataset.id];if(r.a)selectBranch(r);return}
if(e.target.closest('button,input,select'))return
const card200=()=>{const r=data[+e.target.closest('tr')?.dataset.id];if(r)card105(r)}
const own200=e.target.closest('td'),column200=own200?.dataset.key?.replace(/^\d+-/,'')
// A click past the tick is not a wish for the card.
if(own200?.matches('.center'))return
if(column200==='arch200')return local&&archAsk200(archRows200(data[+own200.closest('tr').dataset.id]))
if(column200==='first200'){
 const r=data[+own200.closest('tr').dataset.id]
 if(canInline60(own200,'first200'))return inlineEdit60(own200,'first200')
 if(r.docs?.length&&!firstRows200(r).length)return zonesLoad200().then(()=>firstRows200(r).length?inlineEdit60(document.querySelector(':is(#rows,#rows2) td[data-key="'+own200.dataset.key+'"]')||own200,'first200'):noteStatus('Чертёж ещё не прочитан: откройте «Чертежи»'))
 return noteStatus(r.a?'У сборки нет СП: записывать некуда':'У детали нет чертежа: записывать некуда')
}
if(column200==='note200'&&!canInline60(own200,'note200'))return noteStatus('У главной сборки нет строки в СП: примечание писать некуда')
// The own fields of an assembly are edited by a double click anywhere in the cell, as those of a part.
if(!(own200?.dataset.k&&column200!=='idx')&&!overText111(e)&&selectDirect111(data[+e.target.closest('tr').dataset.id],e.ctrlKey))return
if(e.target.closest('[data-key$="-type"]'))return card200()
if(e.target.closest('.ownerText'))return
const td=e.target.closest('[data-k]')
if(!td)return card200()
const id=+td.parentNode.dataset.id
const field=e.target.closest('[data-index-name63]')?'name':td.dataset.k
if(canInline60(td,field))inlineEdit60(td,field)
  else if(!['idx','mark','mat','name','layer','section130','note200'].includes(td.dataset.k))edit(td.dataset.k==='color'&&selected.has(id)?[...selected]:[id],[td.dataset.k])
  else card200()
}
$('batch').onclick=()=>edit([...selected],['mat'])
$('more').onclick=()=>edit([...selected],['color','layer'])
function syncView74(){
 const button=$('flat'),list=drawingsOpen?$('dwGrouping').value==='list':flat
 $('tree').classList.toggle('active',!drawingsOpen&&!outside&&!specMode&&!buy&&!inFolder111())
 button.innerHTML=icon(list?'list':'tree')+(list?'Список':'Дерево')
 button.title=list?'Показать деревом':'Показать списком'
 button.disabled=outside||!!buy||inFolder111()
}
$('tree').onclick=()=>{buy='';specSwitch(false);setOutside(false);render()}
$('flat').onclick=()=>{if(drawingsOpen){$('dwGrouping').click();return}toggleFlat200()}
function toggleFlat200(){flat=!flat;if(!flat){sortKey='';direction=1}renderOwn200()}
$('fold').onclick=()=>{
 clearSelection()
 let state=specMode?specClosed:foldSet
// The assemblies put out by the eye are folded again.
eyeDone200?.delete(state)
 if(state.structure&&state.size){state.clear();state.structure=false}
 else{
  state.clear();state.structure=true
  for(let r of data)if(specMode?r.a&&r.spw?.length:!r.a&&r.parent!=null)state.add(specMode?r.id:r.parent)
 }
 if(specMode)adjustView();else renderOwn200()
}
$('query').oninput=()=>{clearSelection();renderOwn200()}
$('undo').onclick=()=>{let step=historyList.pop();data=step.data;paint=step.paint;persist();render();undoSheet200(step)}
$('reset').onclick=()=>modal('Сбросить правки?','<p>Сбросятся правки, заливка и фильтры. Комментарии сохранятся. Вписанное на листах СП останется, его убирает «Ещё» → «Вернуть как в СП».</p>',()=>{data=structuredClone(initial);selected.clear();closed.clear();flat=false;anchor=null;historyList=[];filters={};$('query').value='';clearSelection();paint={};persist();render();for(const s of projects150.values()){s.back200=null;if(s===session150)sheetBack200(s)}},'Сбросить')
const groupNames={'Спецификация':'Спецификации','Сборка':'Подсборки','Деталь':'Детали','ПКИ':'ПКИ','Крепёж':'Крепёж'}
const standardGroups=[...Object.keys(groupNames).slice(1),'Спецификация']
const checkLabels={'Деталь':'Детали','Сборка':'Сборки и подсборки','ПКИ':'ПКИ, включая покупные сборки','Крепёж':'Крепёж'}
let nameTypes=new Set(['Деталь','Сборка'])
let groupOrder=standardGroups.slice(),nativeOrder=false
try{
const saved=JSON.parse(localStorage.getItem('okbsp.tree.order'))
if(Array.isArray(saved?.nameTypes))nameTypes=new Set(saved.nameTypes.filter(k=>standardGroups.includes(k)))
if(saved?.order?.length===4&&!saved.order.includes('Спецификация'))saved.order.push('Спецификация')
if(saved&&Array.isArray(saved.order)&&saved.order.length===5&&standardGroups.every(x=>saved.order.includes(x))){
groupOrder=saved.order;nativeOrder=!!saved.native
}
}catch{}

$('rows').addEventListener('change',e=>{
 const field=e.target.closest('select[data-section130]')
 const row=field&&data[+field.dataset.section130]
 if(canSection130(row)&&SECTIONS130.includes(field.value)&&field.value!==section130(row))applyEdit60(fillTargets200(row.id,'section130'),{section130:field.value})
})
