// The preview of a notice («просмотр извещений», the user, 2026-12-27): its sheets stand in the other half, in the place of the documents
// of a specification (specDocPreview200, 71-spec-documents200.js). A second call for the same notice closes it. The file is found by the
// number (18-notices.py, 'find' and 'preview'); when there is none, the window of the number opens, there a file can be attached.
let noticeLookTask200=0
async function noticeGallery200(el){
 const view=snapshot,half=noticeOwn200(el),task=++noticeLookTask200
 if(!view.project)return
 noteStatus('Ищу извещения проекта…')
 try{
  await izv200.job
  const result=await request('/notices200',{action:'gallery'})
  if(snapshot!==view||task!==noticeLookTask200||!el.isConnected)return
  const entries=result.groups.groups.flatMap(g=>g.items.map(x=>({
   key:x.id,edit:{id:x.id},name:[x.number,x.name].filter(Boolean).join(' · '),note:'Извещение проекта',
   ask:(page=0)=>request('/notices200',{action:'sheet',id:x.id,rev:result.groups.rev,page})
  })))
  for(const {main,pdf} of result.items){
   entries.push({key:main.key,edit:{},name:main.name+(main.folder?' · '+main.folder:''),note:'Файл проекта',
    ask:()=>request('/notices200',{action:'preview',key:main.key,pdf:pdf?.key})})
  }
  if(!entries.length)return noteStatus('В этом проекте извещений нет')
  noteStatus('')
  const show=i=>{
   if(snapshot!==view)return
   const doc=entries[i],sign='izv-list:'+doc.key
   doc.edit.refresh=(item,rev)=>{
    result.groups.rev=rev
    const updated={key:item.id,name:[item.number,item.name].filter(Boolean).join(' · '),note:'Извещение проекта',edit:{id:item.id},
     ask:(page=0)=>request('/notices200',{action:'sheet',id:item.id,rev:result.groups.rev,page})}
    if(doc.edit.id)entries[i]=updated
    else entries.splice(i,0,updated)
    return show(i)
   }
   const pending=specDocPreview200(doc,{el,half,sign},view)
   const box=specDocPane200?.sign===sign&&specDocPane200.box
   if(!box)return pending
   const pick=document.createElement('select')
   pick.setAttribute('aria-label','Извещения проекта')
   pick.style.maxWidth='min(440px,45vw)'
   entries.forEach((x,n)=>pick.add(new Option((n+1)+' · '+x.name,n)))
   pick.selectedIndex=i
   pick.onchange=()=>show(pick.selectedIndex)
   box.querySelector('header b').replaceWith(pick)
   return pending
  }
  await show(0)
 }catch(e){if(snapshot===view)noteStatus(e.message)}
}

// The half that takes the preview: the one beside own. With one half on the screen there is no other, the preview takes that one.
const noticeOwn200=el=>['main','other'].find(w=>shownViews200().get(halfView200(w))?.el.contains(el))||halves190.active
function noticeHalf200(own){
 if(!look.dock36){chooseView190('other','strip');return ['main','other'].find(w=>stripOf200(halfViews190()[w]))}
 const rest=own==='main'?'other':'main'
 return shownViews200().has(halfView200(rest))?rest:own
}
function noticeShown200(sign){return !!specDocPane200&&specDocPane200.sign===sign&&specDocPane200.project===snapshot.project}
// Different occurrences can share one notice. Only the same row toggles it closed.
function repeatNotice200(el){
 const row=el?.closest?.('.izvRow200')
 if(row&&specDocPane200.noticeRow!==row){specDocPane200.noticeRow=row;return}
 return backSpecDoc200()
}
function noticeFile200(file,pdf,o={}){
 const view=snapshot,sign=o.sign||'notice:'+file.key
 if(noticeShown200(sign))return
 return specDocPreview200({key:file.key,edit:['.cdw','.pdf'].includes(file.ext)?{}:null,name:file.name,path:(file.folder?file.folder+'\\':'')+file.name,note:file.folder||'папка проекта',
  ask:()=>request('/notices200',{action:'preview',key:file.key,pdf:pdf?.key}),
  open:()=>request('/notices200',{action:'open',key:file.key}).then(x=>noteStatus(x.message),error=>noteStatus(error.message))},{el:o.el||document.body,half:noticeHalf200(o.own||noticeOwn200(o.el||null)),sign},view)
}
async function noticeLook200(number,o={}){
 // The table may be drawn anew while the file is looked for: its half is remembered, not the row.
 const own=noticeOwn200(o.el||null)
 number=noticeText200(number)
 if(!number)return noteStatus('У извещения нет номера, файл не найти. Впишите номер')
 const sign='notice:'+number,project=snapshot.project,turn=++noticeLookTask200
 if(noticeShown200(sign))return repeatNotice200(o.el)
 noteStatus('Ищу извещение '+number+'…')
 let got
 try{got=await request('/notices200',{action:'find',number,doc:o.doc})}
 catch(error){if(turn===noticeLookTask200)noteStatus(error.message);return}
 if(turn!==noticeLookTask200||snapshot.project!==project)return
 noteStatus('')
 if(!got.main)return openNotice200(number,{x:o.x,y:o.y,open:false,doc:o.doc})
 return noticeFile200(got.main,got.pdf,{own,sign,el:o.el})
}
// A DOCX is shown as text, there are no sheets in it.
function docText200(paper,res){
 paper.classList.add('peekBox111','docText200')
 paper.innerHTML='<div class="peek111 doc111">'+res.blocks.map(([k,v])=>k==='t'?peekTable111(v):k==='h'?'<h4>'+esc(v)+'</h4>':'<p>'+(esc(v)||'&nbsp;')+'</p>').join('')+'</div>'+(res.more?'<small class="muted">Показано начало</small>':'')
}
// The sheet follows the hand while the left button is held. skip(e): the place keeps its own dragging (a field with the cursor, a grip).
// A press without a movement stays an ordinary click: the cursor stands where it was pressed.
function dragPan200(box,skip=()=>false){
 let drag=null,moved=false
 box.addEventListener('pointerdown',e=>{
  moved=false;drag=null
  const r=box.getBoundingClientRect()
  if(e.button||e.clientX>r.left+box.clientWidth||e.clientY>r.top+box.clientHeight||skip(e))return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:box.scrollLeft,top:box.scrollTop,focus:document.activeElement,far:false,stir:false}
 })
 box.addEventListener('pointermove',e=>{
  if(!drag)return
  if(!(e.buttons&1)){drag=null;return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag.stir=true
  if(!drag.far){
   if(Math.hypot(dx,dy)<=4)return
   drag.far=moved=true
   if(e.isTrusted)box.setPointerCapture(drag.id)
   box.classList.add('panning200')
   // The press has put the cursor into a field: moving the sheet is not typing.
   const now=document.activeElement
   if(now!==drag.focus&&box.contains(now))now.blur()
  }
  box.scrollLeft=drag.left-dx;box.scrollTop=drag.top-dy
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture'])box.addEventListener(type,()=>{drag=null;box.classList.remove('panning200')})
 box.addEventListener('selectstart',e=>{if(drag?.stir)e.preventDefault()})
 box.addEventListener('dragstart',e=>e.preventDefault())
 box.addEventListener('click',e=>{if(moved){moved=false;e.preventDefault();e.stopImmediatePropagation()}},true)
}
// The wheel magnifies the sheet under the pointer. Returns zoom(k,e); 0 is the whole sheet, no argument asks for the scale.
function docZoom200(paper,img){
 let scale=1
 const zoom=(k,e)=>{
  if(k===undefined)return scale
  const next=k?Math.max(1,Math.min(8,scale*k)):1
  if(next===scale||!img.naturalWidth)return
  const a=img.getBoundingClientRect(),ratio=img.naturalWidth/img.naturalHeight,had=scale>1
  // The picture is fitted into its place: its own size is smaller than that of the element.
  const w=had?a.width:Math.min(a.width,a.height*ratio),h=w/ratio,left=a.left+(a.width-w)/2,top=a.top+(a.height-h)/2
  const fx=Math.max(0,Math.min(1,(e.clientX-left)/w)),fy=Math.max(0,Math.min(1,(e.clientY-top)/h))
  scale=next
  paper.classList.toggle('docZoom200',scale>1)
  img.style.width='';img.style.height=''
  if(scale===1)return
  const box=paper.getBoundingClientRect(),fit=Math.min(paper.clientWidth,paper.clientHeight*ratio)
  img.style.width=Math.round(fit*scale)+'px';img.style.height=Math.round(fit*scale/ratio)+'px'
  const b=img.getBoundingClientRect()
  paper.scrollLeft+=b.left+fx*b.width-e.clientX;paper.scrollTop+=b.top+fy*b.height-e.clientY
 }
 dragPan200(paper)
 paper.addEventListener('wheel',e=>{if(e.shiftKey||!e.deltaY)return;e.preventDefault();e.stopPropagation();zoom(e.deltaY<0?1.25:.8,e)},{passive:false})
 return zoom
}
