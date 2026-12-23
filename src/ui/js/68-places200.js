// The places of a sheet that answer a click: a row of a printed specification and a number of a leader. In the strip a row chooses
// its component as a number does; in «Просмотр» (the picture of the side preview) the magnifier is left to the rest of the sheet.
// The places are found by the coordinates, nothing is laid over the picture but the frame of the one under the mouse.
// Both are read when the mouse first comes over the sheet, so passing the rows of a table asks nothing of КОМПАС.
function specReady200(e){return !!(e?.sheet&&e.s?.links)}
// The sheet lies whole in the middle of its box.
function fitSheet200(box,w,h){const k=Math.min(box.width/w,box.height/h)||1;return {k,left:box.left+(box.width-w*k)/2,top:box.top+(box.height-h*k)/2}}
function specHit200(e,page,fit,x,y){
 const mx=(x-fit.left)/fit.k,my=(y-fit.top)/fit.k
 return mx<20||mx>205?null:hoverPlaces200(e).find(p=>p.at.page===page&&my>=p.at.y&&my<p.at.y+8*p.lines)||null
}
const placeStem200=v=>baseName77(v||'').replace(/\.(pdf|cdw|spw)$/i,'').toLowerCase()
// {e} for a specification, {d} for an assembly drawing, null while it is not read or for any other picture.
function pictureSheet200(b){
 const img=b.querySelector('img.paper33'),key=img?.dataset.pdf39,file=key&&snapshot.files[key]
 if(!local||!file||!img.naturalWidth)return null
 const page=+(b.parentElement.querySelector('.pages42')?.dataset.page||0),print=/\.pdf$/i.test(file)
 let spw=/\.spw$/i.test(file)?key:print&&Object.keys(snapshot.specPdf||{}).find(k=>snapshot.specPdf[k]===key),r=spw&&data.find(x=>x.spw?.includes(spw))
 if(!spw&&print){r=data.find(x=>x.a&&x.spw?.length&&x.pdf?.includes(key)&&normSpec200({key,r:x}));spw=r?.spw[0]}
 if(spw){
  if(!r)return null
  const e=specEntry200({pdf:true,key,spw,r})
  if(!e.state)specLoad200(e)
  return e.sheet?{e,page,img,w:210,h:297}:null
 }
 r=assemblyDrawing150(file)&&data.find(x=>x.a&&[...x.pdf||[],...x.docs||[]].includes(key))
 if(!r)return null
 const id=JSON.stringify([snapshot.project,snapshot.stamp,r.uid,'']),result=drawings180.get(id)
 if(!result){pictureLeads200(id,r.uid);return null}
 const sheet=placeStem200(result.file)===placeStem200(file)&&result.sheets[page]
 return sheet?{d:{data:result,assembly:r,dock:true,box:img},page,img,w:sheet.width,h:sheet.height}:null
}
const leadsAsked200=new Map()
async function pictureLeads200(id,uid){
 if(performance.now()-(leadsAsked200.get(id)??-1e9)<60000)return
 leadsAsked200.set(id,performance.now())
 try{
  drawings180.set(id,await request('/sbDrawing180',{uid,cdw:''}))
  if(drawings180.size>16)drawings180.delete(drawings180.keys().next().value)
 }catch{}
}
// {uids, rect: its frame on the screen, pick(action)} of the place under the mouse.
function docPlace200(e,page,fit,x,y,el){
 const row=printedAt200(e,page,fit,x,y)
 if(row?.section!==5)return null
 const at=specSlot200(e.sheet,row.slot),doc=specDocRef200(e.spw,row,el)
 return {el,doc,uids:[],rect:{left:fit.left+20*fit.k,top:fit.top+at.y*fit.k,width:185*fit.k,height:8*(row.lines||1)*fit.k},
  pick:(action,event)=>specDocActions200(event||{target:el,clientX:x,clientY:y},doc,action===card105?'open':'preview')}
}
function placeAt200(target,x,y){
 const page=target.closest('.strip190 [data-page190]'),b=page?null:target.closest('.dock36 .picture36')
 if(page){
  const p=strip190.pages[+page.dataset.page190],e=specEntry200(p),sheet=e&&normSheet200(page)
  if(!sheet)return null
  if(!e.state)specLoad200(e)
  const fit=e.sheet&&fitSheet200(page.querySelector('.sheet190').getBoundingClientRect(),sheet.w,sheet.h)
  const doc=fit&&docPlace200(e,p.page,fit,x,y,page)
  if(doc)return doc
  const hit=fit&&specReady200(e)&&specHit200(e,p.page,fit,x,y)
  return hit?{el:page,uids:rowUids200(e,hit),pick:action=>pickRow200(e,hit,action||(row=>pickStrip200(row,e.s.assembly)))}:null
 }
 // The full screen view keeps its own click.
 if(!b||b.closest('#viewer45'))return null
 const s=pictureSheet200(b)
 // A thumbnail in place of the sheet has other proportions.
 if(!s||Math.abs(s.img.naturalWidth/s.img.naturalHeight/(s.w/s.h)-1)>.03)return null
 const fit=fitSheet200(s.img.getBoundingClientRect(),s.w,s.h),at=(l,t,w,h)=>({left:fit.left+l*fit.k,top:fit.top+t*fit.k,width:w*fit.k,height:h*fit.k})
 const act=row=>pickPicture200(b.closest('.dock36'),row,(s.e?.s||s.d).assembly)
 if(s.e){
  const doc=docPlace200(s.e,s.page,fit,x,y,b)
  if(doc)return doc
  const hit=specReady200(s.e)&&specHit200(s.e,s.page,fit,x,y)
  return hit?{el:b,uids:rowUids200(s.e,hit),rect:at(20,hit.at.y,185,8*hit.lines),pick:action=>pickRow200(s.e,hit,action||act)}:null
 }
 let best=-1,dist=10
 s.d.data.leaders.forEach((l,i)=>{
  if(!l.box||(l.page||0)!==s.page)return
  const r=at(l.box[0],l.box[1],l.box[2]-l.box[0],l.box[3]-l.box[1])
  const far=Math.hypot(Math.max(r.left-x,0,x-r.left-r.width),Math.max(r.top-y,0,y-r.top-r.height))
  if(far<dist){dist=far;best=i}
 })
 if(best<0)return null
 const lead={dataset:{sblead180:String(best)}},q=s.d.data.leaders[best].box
 return {el:b,uids:leaderHl180(lead,s.d).uids,rect:at(q[0],q[1],q[2]-q[0],q[3]-q[1]),pick:action=>goLeader200(lead,s.d,action||act)}
}
// A line printed in the table under the mouse, whether it is tied to a row of the specification or not.
function printedAt200(e,page,fit,x,y){
 const mx=(x-fit.left)/fit.k,my=(y-fit.top)/fit.k
 if(mx<20||mx>205)return null
 return e.sheet.rows.find(r=>{
  const at=r.title===undefined&&(r.name||r.mark)&&specSlot200(e.sheet,r.slot)
  return at&&at.page===page&&my>=at.y&&my<at.y+8*(r.lines||1)
 })||null
}
// A click on the printed table never turns the sheet by mistake. True when the click is done with.
function specMiss200(el,x,y,action){
 const p=strip190.pages[+el.dataset.page190],e=specEntry200(p)
 if(!e)return false
 if(!e.sheet||!e.s?.links){
  if(e.state==='error'){noteStatus('СП не прочитана · '+e.error);return true}
  noteStatus('Читаю строки СП…')
  specLoad200(e)
  const view=snapshot,from=performance.now()
  const wait=()=>{
   if(snapshot!==view||!el.isConnected||performance.now()-from>30000)return
   if(!specReady200(e)&&e.state!=='error')return setTimeout(wait,100)
   if(e.state==='error'&&!specReady200(e))return noteStatus('СП не прочитана · '+e.error)
   noteStatus('')
   const hit=placeAt200(el.querySelector('.sheet190'),x,y)
   if(hit)hit.pick(action);else specMiss200(el,x,y,action)
  }
  wait()
  return true
 }
 const sheet=normSheet200(el),fit=sheet&&fitSheet200(el.querySelector('.sheet190').getBoundingClientRect(),sheet.w,sheet.h)
 const doc=fit&&docPlace200(e,p.page,fit,x,y,el)
 if(doc){doc.pick(action);return true}
 const line=fit&&printedAt200(e,p.page,fit,x,y)
 if(!line)return false
 // The print differs from the specification of the program: the component is looked for by its own texts, then by the position.
 const kids=data.filter(r=>r.parent===e.r.id),mark=text200(line.mark||''),name=text200(line.name||'')
 const row=kids.find(r=>text200(r.mark||'')===mark&&text200(r.name||'')===name)||mark&&kids.find(r=>text200(r.mark||'')===mark)||name&&!mark&&kids.find(r=>text200(r.name||'')===name)
 if(row)(action||(r=>pickStrip200(r,e.r)))(row)
 else noteStatus((line.position?'Поз. '+line.position+' · ':'')+plain150(line.name||line.mark)+' · такой детали нет в составе сборки')
 return true
}
function rowUids200(e,hit){return [...links150(e.s).byRow.get(hit.row.id)||[]]}
function pickRow200(e,hit,action){
 const row=componentOf200({assembly:e.s.assembly},rowUids200(e,hit))
 if(row)return action(row)
 noteStatus((hit.row.position?'Поз. '+hit.row.position+' · ':'')+factText200(hit.row.name||hit.row.mark)+' · такой детали нет в составе сборки')
}
// The strip stays on its sheet, whatever row is chosen.
function pickStrip200(row,assembly){
 if(apart200())return showPart200(row)
 const at=strip190.current
 scope200.sheet=assembly
 try{stripTree190({r:row})}finally{scope200.sheet=null}
 if(strip190.current!==at)stripGo190(at)
}
// The half that was clicked keeps its sheet (showDock36 leaves it alone while hold200 is set), the row and the other half follow.
function pickPicture200(dock,row,assembly){
 clearTimeout(dock.hold200);dock.hold200=setTimeout(()=>{dock.hold200=0},500)
 scope200.sheet=assembly
 try{showPart200(row)}finally{scope200.sheet=null}
}
function placeShow200(hit){
 for(const el of document.querySelectorAll('.pick200'))if(el!==hit?.el)el.classList.remove('pick200')
 hit?.el.classList.add('pick200')
 let box=document.querySelector('.pickBox200')
 if(!hit?.rect){box?.remove();return}
 if(box?.parentNode!==hit.el){box?.remove();box=document.createElement('i');box.className='pickBox200';hit.el.append(box)}
 const from=hit.el.getBoundingClientRect(),r=hit.rect
 Object.assign(box.style,{left:r.left-from.left-hit.el.clientLeft+'px',top:r.top-from.top-hit.el.clientTop+'px',width:r.width+'px',height:r.height+'px'})
}
// Before the click of the magnifier (18-viewer.js) and of the picture of the second half.
for(const [type,action] of [['click',undefined],['dblclick',card105]])window.addEventListener(type,e=>{
 if(e.button||e.shiftKey&&type==='click'||!e.target.closest?.('.dock36 .picture36'))return
 const hit=placeAt200(e.target,e.clientX,e.clientY)
 if(!hit)return
 e.preventDefault();e.stopImmediatePropagation()
 if(!hit.doc||type==='dblclick'||e.detail<=1)hit.pick(action,e)
},true)
window.addEventListener('contextmenu',e=>{
 if(e.defaultPrevented||!e.target.closest?.('.strip190,.dock36 .picture36'))return
 const hit=placeAt200(e.target,e.clientX,e.clientY)
 if(!hit?.doc)return
 e.preventDefault();e.stopImmediatePropagation()
 specDocActions200(e,hit.doc,'menu')
},true)
