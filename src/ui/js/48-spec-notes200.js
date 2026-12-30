// One assembly at a time (the user's list, points 7 and 8). An assembly chosen in the other half or in the list of a header
// is the only one «Структура» and «Чертежи» show; the path above the table leads up and back to «Все». A click in the table
// itself hides nothing there. The button ⊟ between the halves turns the hiding off (look.openAll200).
// scope200.tree and .dw keep the uid of the assembly each table shows, null is «Все».
var scope200={tree:null,dw:null,more:0,moreDraw:0,hold:false,area:null,last:null}
var down200=false
for(const type of ['pointerdown','pointerup','pointercancel'])addEventListener(type,()=>{down200=type==='pointerdown'},true)
function treeArea200(){
 const uid=scope200.tree,old=scope200.area
 if(!uid||(openAll200()&&scope200.mine!==uid)||!snapshot?.project)return null
 if(old?.uid===uid&&old.data===data)return old
 const a=data.find(r=>r.uid===uid&&r.a)
 if(!a)return null
 const ids=branchIds60(a.id)
 // The subassemblies inside are folded; those opened by hand stay open after a new reading and an edit.
 const open=old?.uid===uid?new Set(old.data.filter(r=>r.a&&old.ids.has(r.id)&&!old.folded.has(r.id)).map(r=>r.uid)):new Set([uid])
 const folded=new Set(data.filter(r=>r.a&&ids.has(r.id)&&!open.has(r.uid)).map(r=>r.id))
 folded.structure=false
 return scope200.area={uid,id:a.id,ids,folded,data}
}
function drawArea200(){
 return scope200.dw&&!look.openAll200&&hosted200(dwPanel)?initial.find(r=>r.uid===scope200.dw&&r.a)||null:null
}
function narrows200(){return !window.apart200?.()&&!look.openAll200&&!!look.dock36&&!!snapshot?.project&&!scope200.hold&&!document.body.dataset.view190}
// The assembly the other half stands at when it chooses the row r; null is «Все».
function home200(r,which){
 const view=halfView200(which)
 if(stripOf200(view)&&strips200[stripOf200(view)].all200)return null
 // Chosen on a sheet (68-places200.js): the table stays at the assembly of that sheet, or its other rows would be gone.
 if(scope200.sheet&&data[scope200.sheet.id]===scope200.sheet&&branchIds60(scope200.sheet.id).has(r.id))return scope200.sheet
 if(stripOf200(view))return r.a?r:data[r.parent]||r
 if(view==='sp'||view==='sb'){
  const a=assemblyOf190(which,view)
  if(a&&data[a.id]===a&&branchIds60(a.id).has(r.id))return a
 }
 return r.a?r:data[r.parent]||r
}
function setTree200(a,manual=false){
 const uid=a?.uid||null
 const wasManual=!!scope200.mine&&scope200.mine===scope200.tree
 if(scope200.tree===uid&&(!manual||wasManual))return
 scope200.tree=uid
 scope200.mine=manual?uid:null
 if((manual||wasManual||!openAll200())&&!specMode&&!outside&&!buy)renderOwn200()
}
function setDraw200(a){
 const uid=a?.uid||null
 if(scope200.dw===uid)return
 scope200.dw=uid
 if(hosted200(dwPanel)&&!look.openAll200)$('dwBody').narrow200?.()
}
// A row chosen outside the table (selectInTree180).
function aimTree200(r){
 // Isolated by the button of the row: the branch stays while the sheets that are turned belong to it.
 if(scope200.mine&&scope200.mine===scope200.tree&&treeArea200()?.ids.has(r.id))return
 // Two tables side by side do not narrow each other.
 if(narrows200()&&halfViews190().other==='tree'&&halfViews190().main!=='tree2')setTree200(home200(r,'main'))
 else if(!scope200.hold)admit200(r)
}
// The row must be there: an assembly that does not hold it gives way.
function admit200(r){const area=treeArea200();if(area&&!area.ids.has(r.id))setTree200(null)}
// The drawings follow a new row only, not every repaint of the table.
function aimDraw200(r){
 const key=snapshot.project+'|'+r.uid,before=scope200.last
 scope200.last=key
 if(before===key||before?.split('|')[0]!==snapshot.project||!narrows200()||selected.size>1||$('dwBody').marked200?.()>1)return
 setDraw200(home200(r,halfViews190().main==='dw'?'other':'main'))
}
// Chosen in a header or in the path: both tables.
function chooseArea200(a){setTree200(a);if(!window.apart200?.())setDraw200(a)}
function chooseRoot200(id){
 if(id!=='')return showAssembly190(data[+id])
 chooseArea200(null)
 if(!window.apart200?.())strip190.all200=true
 if(strip190.box&&!strip190.box.hidden&&!window.apart200?.())stripBuild190(data[root.id])
 if(anchor!=null){
  centerRow200($('rows').querySelector('tr[data-id="'+anchor+'"]'))
  const tr=$('dwBody').querySelector('tr.at200')
  if(tr&&!tr.hidden)centerRow200(tr)
 }
 syncHalves190()
}
function headerRoot200(which,view){
 if(view==='tree2')return inSide200(2,()=>headerRoot200(which,'tree'))
 if(stripOf200(view)&&strips200[stripOf200(view)].all200)return null
 if(!openAll200()&&view==='tree'){const area=treeArea200();return area&&data[area.id]}
 if(!look.openAll200&&view==='dw'){const a=drawArea200();return a&&data.find(r=>r.uid===a.uid)}
 return assemblyOf190(which,view)
}
// «Изолировать» on an assembly row (next to the composition counter): only this branch stays; the second click
// brings the whole scope back with the search and the filters as they were. The click does not fold the branch
// (selection skips buttons) and does not select the row.
// On the head assembly it folds all its subassemblies and leaves the rest; the second click brings back the branches as they were.
// The sign: a street lamp (the user's request of 2026-12-25, before it a torch). It shines while the branch stands alone.
const isoSign200='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="ray200" stroke="none" d="M11.500 8.500H18.500L22 21.500H8Z"/><path d="M2 21.500H7M4.500 21.500V6A3.500 3.500 0 0 1 8 2.500H15V4.500M11 8.500 12.800 4.500H17.200L19 8.500Z"/></svg>'
function lampBadge200(r){
 if(!r.a||specMode||outside||buy||flat)return ''
 const head=r.id===root.id
 if(head&&!headParts200().length)return ''
 const on=head?headAlone200():treeArea200()?.id===r.id
 const tip=head?on?'Раскрыть подсборки, как было':'Изолировать: свернуть все подсборки':on?'Показать все сборки':'Изолировать: оставить только эту ветку'
 return '<button type="button" class="plain iso200" data-iso200="'+r.id+'" aria-pressed="'+on+'" title="'+tip+'" aria-label="'+tip+'">'+isoSign200+'</button>'
}
function headParts200(){return data.filter(r=>r.a&&r.parent===root.id)}
function headAlone200(){return !foldSet.structure&&!foldSet.has(root.id)&&headParts200().every(r=>foldSet.has(r.id))}
// What was folded before the click, by the set itself: a new set (another project, a new reading) starts without it.
const headBefore200=new WeakMap()
function isolateHead200(){
 const on=headAlone200(),was=headBefore200.get(foldSet)
 if(on){
  for(const r of headParts200())if(!was?.has(r.id))foldSet.delete(r.id)
  // All of them were folded one by one before the click: the second click opens them.
  if(headAlone200())for(const r of headParts200())foldSet.delete(r.id)
  headBefore200.delete(foldSet)
 }else{
  headBefore200.set(foldSet,new Set(foldSet.structure?[]:foldSet))
  foldSet.structure=false;foldSet.delete(root.id)
  for(const r of headParts200())foldSet.add(r.id)
 }
 render()
}
$('rows').addEventListener('click',e=>{
 const eye=e.target.closest('[data-eye200]')
 if(eye){e.stopPropagation();const r=data[+eye.dataset.eye200];return eyeTurn200(r.a?[r]:eyeParts200(r))}
 const b=e.target.closest('[data-iso200]')
 if(!b)return
 e.stopPropagation()
 const id=+b.dataset.iso200,r=data[id]
 if(!r?.a)return
 if(id===root.id)return isolateHead200()
 if(treeArea200()?.id===id)setTree200(null)
 else setTree200(r,true)
})
function switchOnly200(){
 scope200.mine=null
 if(look.openAll200)delete look.openAll200;else look.openAll200=true
 savePrefs()
 const row=anchor!=null?data[anchor]:null
 if(!look.openAll200&&row){
  scope200.tree=halfViews190().other==='tree'?home200(row,'main')?.uid||null:null
  scope200.dw=halfViews190().main==='tree'||halfViews190().other==='tree'?home200(row,'other')?.uid||null:home200(row,'main')?.uid||null
 }
 render()
 if(hosted200(dwPanel))$('dwBody').narrow200?.()
 if(row)centerRow200($('rows').querySelector('tr[data-id="'+row.id+'"]'))
 syncHalves190()
}
// The choice of the assembly: the arrow at the end of the path in the header (99-path-bar200.js). An assembly that narrows the table is
// a step in the accent there, so that a part of the project is not taken for all of it (the user's request of 2026-12-25: with an
// assembly chosen «Чертежи» looked as if the drawings were lost). In the small window it is a list as before.
function rootList200(which){
 return halves190.bar.querySelector('[data-half190='+which+'] .halfRoot190')
}
// What the search has found outside the assembly of a table; the small window has the path «Все › … › the assembly» here, too.
// The path of the halves is in 99-path-bar200.js.
function syncPaths200(){
 if(side200!==1)return inSide200(1,syncPaths200)
 const h=halves190,views={other:halfView200('other'),main:look.dock36?halfViews190().main:''}
 const button=h.mid.querySelector('.only200'),table=Object.values(views).some(v=>v==='tree'||v==='dw')
 button.hidden=!look.dock36||!table||views.main==='tree2'&&views.other==='tree'
 button.setAttribute('aria-pressed',String(!look.openAll200))
 for(const cell of h.rows.children){
  const which=cell.dataset.half190,view=views[which]
  if(!which)continue
  const area=view==='tree'?treeArea200():view==='dw'?drawArea200():view==='tree2'?inSide200(2,treeArea200):null
  const on=['tree','tree2','dw'].includes(view)&&(area||look.dock36||!small200),rows=view==='dw'?initial:data
  let html=''
  if(on){
   const chain=[]
   for(let p=small200&&area&&rows[area.id];p;p=rows[p.parent])chain.unshift(p)
   const more=view==='dw'?scope200.moreDraw:view==='tree2'?inSide200(2,()=>scope200.more):scope200.more
   html=(chain.length?'<button type="button" class="plain" data-path200="">Все</button>':small200?'<b>Все сборки</b>':'')+
    chain.map((p,i)=>'<i>›</i>'+(i===chain.length-1?'<b title="'+esc(p.name)+'">'+esc(p.name||p.idx)+'</b>':'<button type="button" class="plain" data-path200="'+p.uid+'" title="'+esc(p.name)+'">'+esc(p.name||p.idx)+'</button>')).join('')+
    (area&&more?'<button type="button" class="more200" data-path200="" title="Показать все сборки">Найдено ещё '+more+' в других сборках</button>':'')
  }
  // The table gives way to this line only while there is something in it.
  const under=!!on&&(small200||!!html)
  if(which==='other')h.panel.classList.toggle('under200',under&&view==='tree')
  if(view==='dw')dwPanel.classList.toggle('under200',under)
  if(view==='tree2')twoPanel200().classList.toggle('under200',under)
  if(cell.html200!==html){cell.html200=html;cell.innerHTML=html}
  rootList200(which).classList.toggle('part200',!!on&&!small200&&!!area)
 }
}
halves190.rows.addEventListener('click',e=>{
 const b=e.target.closest('[data-path200]')
 if(!b)return
 const r=b.dataset.path200&&data.find(x=>x.uid===b.dataset.path200)
 chooseHalf200(b.closest('[data-half190]').dataset.half190,r?String(r.id):'')
})
// «Прим.»: the note of the row in the specification of its assembly (/specNotes200, 18-sb-check.py).
// КОМПАС reads one specification at a time, only while the column is shown.
var notes200={key:'',map:new Map(),wait:new Set(),error:''}
// An edited note is r.note200 until it is written (05-inline.js, «Записать»); without edits the row has no such field.
function specNote200(r){return r.note200??notes200.map.get(r.uid)??''}
function noteEdit200(r,text){return text===(notes200.map.get(r.uid)??'')?undefined:text}
function loadNotes200(){
 if(!local||!snapshot?.project||hidden.has('note200'))return
 const key=snapshot.project+'|'+snapshot.stamp
 if(notes200.key===key)return
 // The same project read again keeps its notes until the new ones come.
 const same=notes200.key.split('|')[0]===snapshot.project
 const job=notes200={key,map:same?notes200.map:new Map(),error:''}
 const specs=[...new Set(data.filter(r=>r.a&&!r.excluded&&r.spw?.length).map(r=>r.spw[0]))]
 const live=()=>notes200===job&&snapshot.project+'|'+snapshot.stamp===key
 ;(async()=>{
  let changed=false
  for(const spw of specs){
   while(live()&&(document.body.classList.contains('busy')||down200))await new Promise(done=>setTimeout(done,400))
   if(!live())return
   try{
    const reply=await request('/specNotes200',{spw})
    if(!live())return
    for(const [uid,text] of Object.entries(reply.notes)){
     if((job.map.get(uid)||'')===text)continue
     changed=true
     if(text)job.map.set(uid,text);else job.map.delete(uid)
    }
    paintNotes200()
   }catch(error){
    if(!live())return
    job.error=error.message
    if(/Запустите КОМПАС/.test(error.message))break
   }
   await new Promise(done=>setTimeout(done,150))
  }
  if(job.error)noteStatus('Столбец «Прим.»: '+job.error)
  // The width of the column, a filter and the order by it come from the new text.
  if(changed&&live()&&!down200&&!document.activeElement?.matches(':is(#rows,#rows2) :is(input:not([type=checkbox]),select,textarea)'))render()
 })()
}
function paintNotes200(){
 for(const td of document.querySelectorAll(':is(#rows,#rows2) td[data-key$="-note200"]')){
  const r=data[parseInt(td.dataset.key)],text=r&&specNote200(r)||'—'
  if(td.textContent!==text){td.textContent=text;td.title=text}
 }
}
