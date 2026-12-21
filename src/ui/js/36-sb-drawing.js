// «Интерактивный чертёж»: on the left the SPW sheet of the assembly (33-spec-editor.js), on the right its assembly
// drawing (СБ) as КОМПАС prints it, with the numbers of the position leaders as buttons (POST /sbDrawing180, 18-sb-drawing.py).
// A number lights the line of the sheet and its component; a line of the sheet lights its numbers; a double click opens the card.
let drawing180=null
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
  '<div class="sbBar180"><b id="sbName180">Сборочный чертёж</b><select id="sbChoice180" hidden aria-label="Сборочный чертёж"></select><span class="grow"></span>'+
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
 box.innerHTML='<div class="sbPage180"><img alt="Сборочный чертёж" src="'+r.image+'" draggable="false">'+
  r.leaders.map((l,i)=>l.box?'<button type="button" class="sbLead180" data-sblead180="'+i+'" data-pos180="'+esc(l.pos)+'" style="left:'+(l.box[0]/r.width*100)+'%;top:'+(l.box[1]/r.height*100)+'%;width:'+((l.box[2]-l.box[0])/r.width*100)+'%;height:'+((l.box[3]-l.box[1])/r.height*100)+'%"></button>':'').join('')+'</div>'+
  (r.pages>1?'<p class="muted sbNote180">Показан первый лист из '+r.pages+'.</p>':'')+(r.complete?'':'<p class="sbError180">Часть видов не прочиталась, выноски могут быть не все.</p>')
 layout180(d);paintLeaders180(d)
}
function layout180(d=drawing180){
 if(!d?.data)return
 const box=d.box,page=box.querySelector('.sbPage180')
 if(!page||box.clientWidth<=24)return
 const fit=fitDrawing180(d)
 page.style.width=(d.data.width*(d.zoom||fit))+'px'
}
function fitDrawing180(d){
 const width=(d.box.clientWidth-24)/d.data.width
 return d.dock&&d.box.clientHeight>24?Math.min(width,(d.box.clientHeight-24)/d.data.height):width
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
 const map=positions180(d),hl=d.dock?d.hl:s.hl,shown=new Set(d.data.leaders.map(l=>l.pos))
 let manual=0,ghost=0
 for(const b of d.box.querySelectorAll('.sbLead180')){
  const l=d.data.leaders[+b.dataset.sblead180],p=map.get(l.pos)
  const lit=!!hl&&!!p&&([...p.rows].some(id=>hl.rows.has(id))||[...p.uids].some(uid=>hl.uids.has(uid)))
  b.classList.toggle('sbHl180',lit)
  b.classList.toggle('sbManual180',!l.linked)
  b.classList.toggle('sbGhost180',!p?.rows.size)
  if(!l.linked)manual++
  if(!p?.rows.size)ghost++
  b.title='Поз. '+l.pos+' · '+l.view+(l.linked?'':' · номер вписан вручную, связи со строкой СП нет')+(p?.rows.size?'':' · на листе СП нет строки с этой позицией')+'\nКлик — строка СП · двойной клик — карточка'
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
 if(ghost)parts.push('нет в СП · '+ghost)
 const summary=d.dock?(d.box.parentElement.querySelector('.sbSummary180')):$('sbSummary180')
 if(summary){summary.textContent=(d.data.leaders.length?'Выносок '+d.data.leaders.length:'Выносок нет')+(parts.length?' · '+parts.join(' · '):'');summary.classList.toggle('bad',!!parts.length)}
}
function leaderHl180(b,d=drawing180){
 const l=d.data.leaders[+b.dataset.sblead180],p=positions180(d).get(l.pos)
 return {rows:[...(p?.rows||[])],uids:[...(p?.uids||[])]}
}
editor150.addEventListener('click',e=>{
 const b=e.target.closest('.sbLead180')
 if(b&&drawing180){const hl=leaderHl180(b);highlight150(hl.rows,hl.uids,'sheet');const uid=hl.uids[0],row=uid&&data.find(x=>x.uid===uid);if(row)selectInTree180(row)}
})
editor150.addEventListener('dblclick',e=>{
 const b=e.target.closest('.sbLead180')
 if(!b||!drawing180)return
 const uid=leaderHl180(b).uids[0],r=uid&&data.find(x=>x.uid===uid)
 if(r)card105(r)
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
function dockDrawing180(dock,r,mode){
 if(mode!=='interactive'||!r?.a||data[r.id]!==r){
  hideDockDrawing180(dock)
  return false
 }
 closeDock150()
 let box=dock.querySelector('.sbDockDraw180')
 if(!box){
  box=document.createElement('div');box.className='sbDock180 sbDockDraw180'
  box.innerHTML='<div class="sbBar180"><span class="muted sbSummary180"></span><span class="grow"></span><button type="button" class="sbOut180" title="Мельче">−</button><button type="button" class="sbFit180" title="Вписать лист">⇔</button><button type="button" class="sbIn180" title="Крупнее">+</button></div><div class="sbScroll180"></div>'
  dock.querySelector('.picture36').after(box)
  const state=()=>dock.sbDrawing180
  box.querySelector('.sbFit180').onclick=()=>{const d=state();if(d){d.zoom=0;layout180(d)}}
  box.querySelector('.sbIn180').onclick=()=>zoom180(1.25,state())
  box.querySelector('.sbOut180').onclick=()=>zoom180(1/1.25,state())
  const scroll=box.querySelector('.sbScroll180')
  scroll.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoom180(e.deltaY<0?1.15:1/1.15,state())}},{passive:false})
  new ResizeObserver(()=>{const d=state();if(d&&!d.zoom)layout180(d)}).observe(scroll)
  const leader=(e,action)=>{
   const b=e.target.closest('.sbLead180'),d=state()
   if(!b||!d?.data)return
   const uids=leaderHl180(b,d).uids
   const row=data.find(item=>uids.includes(item.uid))
   action(row,uids,d)
  }
  box.addEventListener('click',e=>leader(e,row=>{if(row)selectInTree180(row)}))
  box.addEventListener('dblclick',e=>leader(e,row=>{if(row)card105(row)}))
  box.addEventListener('mouseover',e=>leader(e,(_,uids,d)=>{
   const marked=new Set(uids)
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
onSelect180((hook,row)=>{
 const d=docks36.get($('rows'))?.sbDrawing180
 if(hook!=='tree'||!row||!d)return
 let item=row
 while(item&&item.parent!==d.assembly.id)item=data[item.parent]
 d.hl=d.selected=item?{rows:new Set(),uids:new Set([item.uid])}:null
 paintLeaders180(d)
})
