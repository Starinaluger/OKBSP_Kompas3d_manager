// «Интерактивный чертёж»: on the left the SPW sheet of the assembly (33-spec-editor.js), on the right its assembly
// drawing (СБ) as КОМПАС prints it, with the numbers of the position leaders as buttons (POST /sbDrawing180, 18-sb-drawing.py).
// A number lights the line of the sheet and its component; a line of the sheet lights its numbers; a double click opens the card.
let drawing180=null
const counter200='<span class="sbCount200" hidden><button type="button" data-lead200="-1" title="Предыдущая выноска этой детали">‹</button><span class="sbAtText200"></span><button type="button" data-lead200="1" title="Следующая выноска этой детали">›</button></span>'
const drawings180=new Map()
function showDrawing180(on,assembly){
 if(on&&(!snapshot.project||!root||$('workspace').hidden))return
 assembly=on?assembly||selectedAssembly150():null
 showSpecEditor150(false)
 if(!on){drawing180=null;return}
 if(inFolder111())folderMode111(false)
 if(drawingsOpen)drawingMode(false)
 editor150.hidden=false
 $('workspace').classList.add('specEditing150')
 $('specEditorTab150').classList.add('active');$('specEditorTab150').setAttribute('aria-pressed','true')
 editor150.innerHTML='<div class="sbPanels180"><div class="sbLeft180" id="sbSheet180"></div><section class="sbRight180">'+
  '<div class="sbBar180"><b id="sbName180">Сборочный чертёж</b><select id="sbChoice180" hidden aria-label="Сборочный чертёж"></select>'+counter200+'<span class="grow"></span>'+
  '<span id="sbSummary180" class="muted"></span><button type="button" id="sbOut180" title="Мельче · Ctrl+колесо">−</button><button type="button" id="sbFit180" title="По ширине">По ширине</button><button type="button" id="sbIn180" title="Крупнее · Ctrl+колесо">+</button>'+
  '<button type="button" id="sbReload180" title="Прочитать чертёж заново">↻</button></div>'+
  '<div class="sbScroll180" id="sbScroll180"><p class="muted sbWait180" id="sbWait180">Читаю сборочный чертёж через КОМПАС…</p></div></section></div>'
 mountDock150(assembly,$('sbSheet180'))
 drawing180={assembly,zoom:0,data:null,dock:false,box:$('sbScroll180')}
 hideDockDrawing180()
 $('sbFit180').onclick=()=>{drawing180.zoom=0;layout180()}
 $('sbIn180').onclick=()=>zoom180(1.25)
 $('sbOut180').onclick=()=>zoom180(1/1.25)
 $('sbReload180').onclick=()=>load180($('sbChoice180').value,drawing180,true)
 $('sbChoice180').onchange=e=>load180(e.target.value)
 $('sbScroll180').addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoom180(e.deltaY<0?1.15:1/1.15)}},{passive:false})
 new ResizeObserver(()=>{if(drawing180&&!drawing180.zoom)layout180()}).observe($('sbScroll180'))
 load180()
}
async function load180(cdw,d=drawing180,force=false){
 const a=d.assembly,box=d.box,view=snapshot
 const token=d.load={}
 const current=()=>snapshot===view&&d.load===token&&(d.dock?d.host.sbDrawing180===d:drawing180===d)
 if(!(a.docs||[]).some(key=>assemblyDrawing150(view.files[key]))){
  box.innerHTML='<p class="muted sbWait180">У сборки «'+esc(plain150(a.name)||a.mark||'')+'» нет сборочного чертежа: CDW с «СБ» в имени.</p>';return
 }
 box.innerHTML='<p class="muted sbWait180">Читаю сборочный чертёж через КОМПАС…</p>'
 try{
  const key=JSON.stringify([view.project,view.stamp,a.uid,cdw||''])
  const result=(!force&&drawings180.get(key))||await request('/sbDrawing180',{uid:a.uid,cdw:cdw||''})
  if(!current())return
  drawings180.set(key,result)
  if(drawings180.size>16)drawings180.delete(drawings180.keys().next().value)
  d.data=result
  draw180(d)
  keysFor200(d)
 }catch(error){if(current())box.innerHTML='<p class="sbError180">'+esc(error.message)+'</p>'}
}
function positions180(d=drawing180){
 const s=d.dock?draft150(d.assembly):session150,out=new Map()
 const at=pos=>{if(!out.has(pos))out.set(pos,{uids:new Set(),rows:new Set()});return out.get(pos)}
 const links=d.dock?links150(s):s.links
 for(const r of data)if(r.parent===d.assembly.id&&!r.excluded&&r.pos130)at(String(r.pos130)).uids.add(r.uid)
 for(const row of s.draft.rows)if(row.position){const p=at(String(row.position));p.rows.add(row.id);for(const uid of links?.byRow.get(row.id)||[])p.uids.add(uid)}
 return out
}
function draw180(d=drawing180){
 const r=d.data,box=d.box
 if(!d.dock){$('sbName180').textContent=r.name;$('sbName180').title=r.file
 const choice=$('sbChoice180')
 choice.hidden=r.choices.length<2
 choice.innerHTML=r.choices.map(p=>'<option value="'+esc(p)+'"'+(p===r.file?' selected':'')+'>'+esc(baseName77(p))+'</option>').join('')}
 box.innerHTML=r.sheets.map((_,n)=>sheetHtml200(r,n)).join('')+(r.complete?'':'<p class="sbError180">Часть видов не прочиталась, выноски могут быть не все.</p>')
 layout180(d);paintLeaders180(d);atLeader200(d)
 window.placeDrawn200?.(d)
}
// One sheet of the drawing with the numbers of its leaders. The sheets of a drawing stand one under another.
function sheetHtml200(r,n,css=''){
 const sheet=r.sheets[n],w=sheet.width,h=sheet.height
 return '<div class="sbPage180'+css+'" data-sheet200="'+n+'"><img alt="Сборочный чертёж'+(r.sheets.length>1?', лист '+(n+1):'')+'" src="'+sheet.image+'" draggable="false">'+
  r.leaders.map((l,i)=>l.box&&(l.page||0)===n?'<span role="button" class="sbLead180" data-sblead180="'+i+'" data-pos180="'+esc(l.pos)+'" style="left:'+(l.box[0]/w*100)+'%;top:'+(l.box[1]/h*100)+'%;width:'+((l.box[2]-l.box[0])/w*100)+'%;height:'+((l.box[3]-l.box[1])/h*100)+'%"></span>':'').join('')+'</div>'
}
function layout180(d=drawing180){
 if(!d?.data)return
 const box=d.box
 if(box.clientWidth<=24)return
 const k=d.zoom||fitDrawing180(d)
 for(const page of box.querySelectorAll('.sbPage180'))page.style.width=(d.data.sheets[+page.dataset.sheet200].width*k)+'px'
}
function fitDrawing180(d){
 const most=k=>Math.max(...d.data.sheets.map(s=>s[k])),width=(d.box.clientWidth-24)/most('width')
 return d.dock&&d.box.clientHeight>24?Math.min(width,(d.box.clientHeight-24)/most('height')):width
}
function zoom180(k,d=drawing180){
 if(!d?.data||d.box.clientWidth<=24)return
 const fit=fitDrawing180(d),now=d.zoom||fit
 d.zoom=Math.max(fit/2,Math.min(fit*6,now*k));layout180(d)
}
// Check «СП ↔ СБ» on the spot: numbers typed by hand, numbers with no line of the sheet, lines with no number.
function paintLeaders180(d=drawing180){
 const s=session150
 if(!d?.data||(!d.dock&&!s?.drawing))return
 const ties=ties200(d),hl=d.dock?d.hl:s.hl,shown=new Set(ties.map(p=>p.now))
 let manual=0,ghost=0,old=0
 const own=d.dock?draft150(d.assembly):s,states=rowStates200(own),marks=zonesOn200()
 for(const b of d.box.querySelectorAll('.sbLead180')){
  const l=d.data.leaders[+b.dataset.sblead180],p=ties[+b.dataset.sblead180],stale=!p.gone&&p.now!==l.pos
  b.classList.toggle('sbHl180',litBy200(p,hl))
  b.classList.toggle('sbManual180',marks&&(!l.linked||stale))
  b.classList.toggle('sbGhost180',marks&&p.gone)
  const worst=[...p.rows].map(id=>states.get(id)),state=!own.issues?'':p.gone||worst.includes('bad')?'bad':!l.linked||stale||worst.includes('warn')?'warn':worst.includes('ok')?'ok':'',note=state||(worst.includes('own')?'own':'')
  for(const k of ['bad','warn','ok'])b.classList.toggle(k+'200',marks&&state===k)
  if(!l.linked)manual++
  if(p.gone)ghost++
  if(stale)old++
  b.title='Поз. '+l.pos+(p.name?' · '+p.name:'')+' · '+l.view+(l.linked?'':' · номер вписан вручную, связи со строкой СП нет')+(stale?' · номер устарел, в СП поз. '+(p.now||'—'):'')+(p.gone?p.key?' · такой строки в СП больше нет':' · на листе СП нет строки с этой позицией':'')+(l.linked&&!p.key?' · пока найдено по номеру':'')+'\nКлик — деталь и строка СП · двойной клик — карточка'+(note?'\nПроверка: '+stateNames200[note]:own.issues?'\nПроверка: со сборкой не сверено, нажмите «Сравнить со сборкой» над листом СП':'')
 }
 let missing=0
 if(!d.dock)for(const el of s.root.querySelectorAll('.spRow150:not(.spMore150)')){
  const row=s.draft.rows.find(x=>x.id===el.dataset.sprow150),none=!!row?.position&&row.section!==5&&!shown.has(String(row.position))
  el.classList.toggle('sbNoLead180',none)
  if(none)missing++
 }
 const parts=[]
 if(missing)parts.push('без выноски · '+missing)
 if(manual)parts.push('вручную · '+manual)
 if(old)parts.push('номер устарел · '+old)
 if(ghost)parts.push('нет в СП · '+ghost)
 const summary=d.dock?(d.box.parentElement.querySelector('.sbSummary180')):$('sbSummary180')
 if(summary){summary.textContent=(d.data.leaders.length?'Выносок '+d.data.leaders.length:'Выносок нет')+(parts.length?' · '+parts.join(' · '):'');summary.classList.toggle('bad',!!parts.length);summary.title=d.data.keysError?'Выноски сопоставлены по номеру · '+d.data.keysError:''}
 count200(d)
 if(d.dock&&window.find200&&(find200.text.sb||find200.chips.sb.size))paintFind200('sb')
}
function leaderHl180(b,d=drawing180){
 const p=ties200(d)[+b.dataset.sblead180]
 return {rows:[...p.rows],uids:[...p.uids]}
}
// The component and the line of the СП of each leader. КОМПАС ties a leader to a row by a key, not by the number shown
// (POST /sbKeys200, 18-sb-check.py): an out-of-date number still leads to its own part. A number typed by hand has no
// key, and until the keys are read all the leaders go by their numbers.
// {uids, rows, key: found by the key, now: the position in the SPW, gone: the SPW has no such row, name}
// «&» is a control sign of КОМПАС: its texts come without it («FIX&FASTEN» → «FIXFASTEN»).
const text200=v=>plain150(v).replace(/[\s&]/g,'').toLocaleLowerCase('ru')
function ties200(d=drawing180){
 const map=positions180(d),s=d.dock?draft150(d.assembly):session150,byUid=(d.dock?links150(s):s.links)?.byUid
 const keys=d.data.keys
 const kids=keys?data.filter(r=>r.parent===d.assembly.id).map(r=>({uid:r.uid,out:!!r.excluded,pos:String(r.pos130||''),mark:text200(r.mark),name:text200(r.name)})):[]
 return d.data.leaders.map(l=>{
  const x=keys?.leads[l.lead]?.[l.pos]
  if(!x){const p=map.get(l.pos);return {uids:p?.uids||new Set(),rows:p?.rows||new Set(),key:false,now:l.pos,gone:!p?.rows.size,name:''}}
  const mark=text200(x.mark),name=text200(x.full)
  let hit=kids.filter(r=>!r.out&&r.mark===mark&&r.name===name)
  // The SPW may hold a longer or a shorter name than the model: then the position must be the same too.
  if(!hit.length&&x.known)hit=kids.filter(r=>!r.out&&r.pos===x.pos&&r.name&&name&&(name.startsWith(r.name)||r.name.startsWith(name)))
  // A leader may still lead to a component taken out of the specification: it stands in the model all the same.
  if(!hit.length)hit=kids.filter(r=>r.out&&r.mark===mark&&r.name===name)
  const uids=new Set(hit.map(r=>r.uid)),rows=new Set(hit.flatMap(r=>(byUid?.get(r.uid)||[]).map(row=>row.id)))
  if(!rows.size)for(const row of s.draft.rows)if(text200(row.mark)===mark&&text200(row.name)===name)rows.add(row.id)
  return {uids,rows,key:true,now:x.known?x.pos:l.pos,gone:keys.spw?!x.known:!rows.size,name:x.full}
 })
}
function litBy200(p,hl){return !!hl&&([...p.rows].some(id=>hl.rows.has(id))||[...p.uids].some(uid=>hl.uids.has(uid)))}
// The keys of a drawing, read once: the program answers one request at a time, so the server reads in parts.
function loadKeys200(result,uid){
 if(result.keys)return Promise.resolve()
 return result.keysJob??=(async()=>{
  try{
   for(let i=0;i<4&&!result.keys;i++){
    const reply=await request('/sbKeys200',{uid,cdw:result.file,version:result.version})
    if(!reply.wait)result.keys=reply
   }
   result.keysError=''
  }catch(error){result.keysError=error.message}
  finally{result.keysJob=null}
 })()
}
async function keysFor200(d){
 const result=d.data
 if(!result||result.keys)return
 await loadKeys200(result,d.assembly.uid)
 if(d.data!==result||!d.box.isConnected||data[d.assembly.id]!==d.assembly||!d.dock&&drawing180!==d)return
 paintLeaders180(d)
}
function componentOf200(d,uids){return data.find(x=>uids.includes(x.uid)&&x.parent===d.assembly.id)||data.find(x=>uids.includes(x.uid))}
// A click on a leader. A linked number waits for its key: a wrong part is worse than a second of waiting.
async function goLeader200(b,d,action=showPart200){
 const at=+b.dataset.sblead180,l=d.data.leaders[at],view=snapshot,token=d.go200={}
 if(l.linked&&!d.data.keys){
  noteStatus('Поз. '+l.pos+' · читаю связь выноски…')
  await keysFor200(d)
  if(snapshot!==view||d.go200!==token||!d.box.isConnected)return
  noteStatus(d.data.keys?'':'Поз. '+l.pos+' · найдено по номеру: '+d.data.keysError)
 }
 const p=ties200(d)[at],row=componentOf200(d,[...p.uids])
 d.at200=at
 if(!row){
  if(!d.dock)highlight150([...p.rows],[],'sheet')
  return noteStatus('Поз. '+l.pos+(p.name?' «'+p.name+'»':'')+' · такой детали нет в составе сборки')
 }
 if(p.key&&p.gone){
  const other=data.find(r=>r.parent===d.assembly.id&&!r.excluded&&String(r.pos130||'')===l.pos)
  noteStatus('Эта выноска «'+l.pos+'» ведёт к «'+plain150(row.name||row.mark)+'», такой строки в СП нет'+(other&&other!==row?'. Поз. '+l.pos+' в СП — «'+plain150(other.name||other.mark)+'»':''))
 }else if(p.key&&p.now!==l.pos)noteStatus('На чертеже поз. '+l.pos+', в СП это поз. '+(p.now||'—')+' · '+(row.name||''))
 action(row)
 atLeader200(d)
}
// A component chosen on the drawing or on the sheet: its row and the picture of the other half, while the half with the
// sheet stays where it is even when the component is an assembly with sheets of its own.
function showPart200(row){
 if(apart200())return ctrl200?leadOnce200(row):lightOwn200(row)
 selectInTree180(row)
}
// «Выноска 1 из 2»: the leaders of the chosen component, ‹ › go round them.
function litLeaders200(d){
 const hl=d.dock?d.selected:session150?.pin
 return hl?ties200(d).flatMap((p,i)=>litBy200(p,hl)&&d.data.leaders[i].box?[i]:[]):[]
}
function count200(d){
 const el=d.box.parentElement?.querySelector('.sbCount200')
 if(!el)return
 const list=litLeaders200(d),chosen=(d.dock?d.selected:session150?.pin)?.uids.size
 if(!list.includes(d.at200))d.at200=list[0]
 el.hidden=!chosen
 el.querySelector('.sbAtText200').textContent=list.length?'Выноска '+(list.indexOf(d.at200)+1)+' из '+list.length:'Нет выноски'
 for(const b of el.querySelectorAll('button'))b.hidden=list.length<2
 for(const b of d.box.querySelectorAll('.sbLead180'))b.classList.toggle('sbAt200',list.length>1&&+b.dataset.sblead180===d.at200)
}
// Brings the current leader into view: on an enlarged drawing or on another sheet it may be out of sight.
function atLeader200(d,step=0){
 if(!d?.data)return
 const list=litLeaders200(d)
 if(step&&list.length)d.at200=list[(Math.max(0,list.indexOf(d.at200))+step+list.length)%list.length]
 count200(d)
 const b=list.length&&d.box.matches('.sbScroll180')&&d.box.querySelector('[data-sblead180="'+d.at200+'"]')
 if(!b||!d.box.clientWidth)return
 const r=b.getBoundingClientRect(),box=d.box.getBoundingClientRect()
 if(r.top<box.top||r.bottom>box.bottom||r.left<box.left||r.right>box.right)b.scrollIntoView({block:'center',inline:'center'})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-lead200]')
 if(!b)return
 const d=b.closest('.dock36')?.sbDrawing180||drawing180
 if(d)atLeader200(d,+b.dataset.lead200)
})
editor150.addEventListener('click',e=>{
 const b=e.target.closest('.sbLead180')
 if(b&&drawing180)goLeader200(b,drawing180)
})
editor150.addEventListener('dblclick',e=>{
 const b=e.target.closest('.sbLead180')
 if(!b||!drawing180)return
 goLeader200(b,drawing180,card105)
})
editor150.addEventListener('mouseover',e=>{
 const b=e.target.closest('.sbLead180')
 if(b&&drawing180)hover150('l'+b.dataset.sblead180,leaderHl180(b))
})
editor150.addEventListener('mouseout',e=>{
 const b=e.target.closest('.sbLead180')
 if(b&&drawing180&&!b.contains(e.relatedTarget))hover150('',null)
})
$('specEditorTab150').onclick=()=>showDrawing180(editor150.hidden||!drawing180)
// «Интерактивный чертёж» в окне предпросмотра (вместо листа СП): только сборочный чертёж с номерами выносок;
// подсветку ведёт дерево (hover150/highlight150), клик по номеру выделяет строку в дереве (selectInTree180).
function hideDockDrawing180(dock=docks36.get($('rows'))){
 const state=dock?.sbDrawing180
 if(!state)return
 dock.sbDrawing180=null
 state.box.parentElement.hidden=true
 dock.querySelector('.picture36').hidden=false
 dock.querySelector('small').hidden=false
 for(const row of $('rows').querySelectorAll('.sbTreeHl180'))row.classList.remove('sbTreeHl180')
}
// The next (steps>0) or the previous visible assembly of the tree that has an assembly drawing: selected in the tree,
// brought into view and shown in the preview.
function stepAssembly190(dock,steps){
 const d=dock.sbDrawing180
 if(ownWheel200(dock,steps,r=>r.a&&dockDocuments134(r).interactive))return
 const rows=[...$('rows').querySelectorAll('tr[data-id]')].filter(tr=>!tr.hidden&&tr.offsetParent&&!tr.matches('.context')&&
  dockDocuments134(data[+tr.dataset.id]).interactive)
 if(!rows.length)return
 // The table shows one assembly only: the wheel goes through all of the project.
 if(treeArea200()){
  const all=data.filter(r=>r.a&&!r.excluded&&dockDocuments134(r).interactive),now=all.indexOf(d?.assembly)
  const next=all[Math.max(0,Math.min(all.length-1,(now<0?0:now)+steps))]
  if(next&&next!==d?.assembly)showAssembly190(next)
  return
 }
 const at=rows.findIndex(tr=>+tr.dataset.id===d?.assembly?.id)
 const tr=rows[Math.max(0,Math.min(rows.length-1,(at<0?0:at)+steps))]
 if(!tr||+tr.dataset.id===d?.assembly?.id)return
 marks190=false
 selectInTree180(data[+tr.dataset.id])
 indicateRow40(tr);followRow42(tr)
 showDock36($('rows'),tr)
}
function dockDrawing180(dock,r,mode){
 if(mode!=='interactive'||!r?.a||data[r.id]!==r){
  hideDockDrawing180(dock)
  return false
 }
 closeDock150(dock)
 let box=dock.querySelector('.sbDockDraw180')
 if(!box){
  box=document.createElement('div');box.className='sbDock180 sbDockDraw180'
  box.innerHTML='<div class="sbBar180"><span class="muted sbSummary180"></span>'+counter200+'<span class="grow"></span><span class="docSwitch200" role="group" aria-label="Документы сборки"><button type="button" class="openSp200" data-doc200="sb" aria-pressed="true">СБ</button><button type="button" class="openSp200" data-doc200="sp" aria-pressed="false">СП</button></span><span class="docGap200"></span><button type="button" class="sbOut180" title="Мельче">−</button><button type="button" class="sbFit180" title="Вписать лист">⇔</button><button type="button" class="sbIn180" title="Крупнее">+</button></div><div class="sbScroll180"></div>'
  dock.querySelector('.picture36').after(box)
  const state=()=>dock.sbDrawing180
  box.querySelector('.sbFit180').onclick=()=>{const d=state();if(d){d.zoom=0;layout180(d)}}
  box.querySelector('.sbIn180').onclick=()=>zoom180(1.25,state())
  box.querySelector('.sbOut180').onclick=()=>zoom180(1/1.25,state())
  const scroll=box.querySelector('.sbScroll180')
  scroll.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoom180(e.deltaY<0?1.15:1/1.15,state())}},{passive:false})
  // The wheel over a sheet that fits goes to the next or the previous assembly with an assembly drawing, as the wheel
  // over the picture goes to the next row (16-dock.js); an enlarged sheet scrolls first, and turns at its edge.
  const turn={sum:0,time:0}
  scroll.addEventListener('wheel',e=>{
   if(e.ctrlKey||e.shiftKey||e.altKey||!e.deltaY)return
   const dy=e.deltaMode===1?e.deltaY*33:e.deltaMode===2?e.deltaY*800:e.deltaY
   const edge=dy>0?scroll.scrollTop+scroll.clientHeight>=scroll.scrollHeight-1:scroll.scrollTop<=0
   if(!edge)return
   e.preventDefault()
   if(e.timeStamp-turn.time>400||Math.sign(dy)!==Math.sign(turn.sum))turn.sum=0
   turn.time=e.timeStamp
   let steps
   if(Math.abs(dy)>=50)steps=Math.sign(dy)
   else{turn.sum+=dy;steps=Math.trunc(turn.sum/100);turn.sum-=steps*100}
   if(steps)stepAssembly190(dock,steps)
  },{passive:false})
  const resized=()=>{const d=state();if(d&&!d.zoom)layout180(d)}
  new ResizeObserver(()=>wait200(resized)||resized()).observe(scroll)
  // A click or a double click that misses a number by a little still hits it (stripNear190, 42-strip190.js).
  const leader=(e,action)=>{
   const b=e.type==='mouseover'?e.target.closest('.sbLead180'):stripNear190(e,scroll),d=state()
   if(b&&d?.data)action(b,d)
  }
  box.addEventListener('click',e=>{if(!e.target.closest('.sbBar180'))leader(e,(b,d)=>goLeader200(b,d))})
  box.addEventListener('dblclick',e=>{if(!e.target.closest('.sbBar180'))leader(e,(b,d)=>goLeader200(b,d,card105))})
  box.addEventListener('mouseover',e=>leader(e,(b,d)=>{
   const marked=new Set(leaderHl180(b,d).uids)
   for(const tr of $('rows').querySelectorAll('tr[data-id]'))tr.classList.toggle('sbTreeHl180',marked.has(data[+tr.dataset.id]?.uid))
   d.hl={rows:new Set(),uids:marked};paintLeaders180(d)
  }))
  box.addEventListener('mouseleave',()=>{
   for(const row of $('rows').querySelectorAll('.sbTreeHl180'))row.classList.remove('sbTreeHl180')
   const d=state()
   if(d){d.hl=d.selected;paintLeaders180(d)}
  })
 }
 const picture=dock.querySelector('.picture36')
 picture.hidden=true;picture.token36=null
 dock.querySelector('small').hidden=true
 pages42(dock,picture,null)
 box.hidden=false
 const label=dock.querySelector('b')
 text130(label,r.name||'Сборочный чертёж');label.title=r.name||''
 const key=JSON.stringify([snapshot.project,snapshot.stamp,r.uid])
 if(dock.sbDrawing180?.key!==key){
  dock.current36=null
  box.querySelector('.sbSummary180').textContent=''
  const d=dock.sbDrawing180={key,assembly:r,zoom:0,data:null,dock:true,host:dock,box:box.querySelector('.sbScroll180')}
  load180('',d)
 }else{
  const d=dock.sbDrawing180
  d.assembly=r;layout180(d);paintLeaders180(d)
 }
 return true
}
// Both halves: a pair of views may show the drawing in the second one (46-equal190.js).
onSelect180((hook,row)=>{
 if(hook!=='tree'||!row||window.apart200?.())return
 for(const dock of [docks36.get($('rows')),window.pairOther190?.()]){
  const d=dock?.sbDrawing180
  if(!d)continue
  let item=row
  while(item&&item.parent!==d.assembly.id)item=data[item.parent]
  d.hl=d.selected=item?{rows:new Set(),uids:new Set([item.uid])}:null
  paintLeaders180(d);atLeader200(d)
 }
})
