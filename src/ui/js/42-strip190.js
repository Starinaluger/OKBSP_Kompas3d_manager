// «Лента чертежей» in the left half (14-preview.js, source 'strip'): the sheets of the drawings of the chosen branch one
// under another — the assembly drawing (СБ) first, then the drawings of its components in the order of the tree.
// - The branch: the chosen assembly, or the assembly of the chosen part; it stays while the rows of the branch are passed.
// - Its own search and chips narrow it (49-find200.js), not those of the table.
// - Every sheet of a PDF is a page; a drawing without PDF is a page with a hint (a double click opens it).
// - A notch of the wheel puts the next sheet in place, as the old view did; Ctrl+wheel zooms, and an enlarged sheet
//   scrolls first and turns to the next one at its edge.
// - The wheel never gets stuck in a chosen assembly: past its last (first) sheet the strip takes all the drawings of the
//   project and goes on. At the end of them all it stops, and a new notch after a pause begins again from the other end.
// - The sheet in place selects its row in the tree, and a row chosen in the tree brings its sheet (onSelect180).
// - It is the view «Просмотр» (the user's choice of 2026-12-22: «Просмотр» and «Лента» became one). The chips over it: «Подряд»
//   (look.stripOne200 is its off: only the drawing of the chosen row, the wheel goes to the next row), «Модель» (look.stripModel200:
//   the picture of the model; a row without a drawing shows it by itself), «Контроль ошибок» (63-zones200.js).
// - A click on a sheet turns the pages of its document round (Shift+click back), a document of one sheet is magnified; a number of a leader selects its component and a double click on it opens the card.
const strip190={dock:null,box:null,scroll:null,root:null,pages:[],sign:'',zoom:1,current:-1,quiet:false,all200:true,one:null,model:false,wheel:{sum:0,time:0}}
// The assembly for a row: itself or the one that holds it. «Все» (all200) keeps every drawing of the project; an assembly
// shows its own drawing and those of its parts, a subassembly has its own strip.
function stripRoot190(r){
 if(strip190.all200)return data[root.id]
 if(!r||data[r.id]!==r)return strip190.root
 if(r.a)return r
 return data[r.parent]||r
}
// The components of an assembly in the order of the tree (branchOrder, as render() does), whether its branch is folded or
// not. The strip opens a folded branch by itself: with another order for the folded ones its sheets changed places on
// the way, and the wheel came back to sheets already seen.
function treeInside200(r,kids){
 if(!kids){kids=new Map();for(const x of data){if(!kids.has(x.parent))kids.set(x.parent,[]);kids.get(x.parent).push(x)}}
 return branchOrder(kids.get(r.id)||[]).flatMap(x=>x===r?[]:[x,...treeInside200(x,kids)])
}
// What there is to show for a row besides its model.
function hasSheet200(r){return !!(structurePdfs200(r).some(k=>snapshot.files[k])||(r.docs||[]).some(k=>/\.cdw$/i.test(snapshot.files[k]||''))||structureSpw200()&&r.a&&(r.spw||[]).some(k=>snapshot.files[k]))}
function stripOne200(){return !!look.stripOne200&&!document.body.dataset.view190&&!find200.text.strip&&!find200.chips.strip.size}
function stripPages190(root){
 const ids=branchIds60(root.id),seen=new Set(),pages=[]
 const specs=new Set(Object.values(snapshot.specPdf||{}))
 const sb=key=>/СБ/i.test(baseName77(snapshot.files[key]||''))?1:0
 // The whole branch in the order of the tree: the chips and the search of «Структура» do not narrow it, its own ones do.
 const one=stripOne200()&&data.find(r=>r.uid===strip190.one)
 const rows=one?[one]:[root,...treeInside200(root)].filter(r=>ids.has(r.id)&&stripHit200(r))
 for(const r of rows){
  if(!one&&!strip190.all200&&r!==root&&(r.parent!==root.id||r.a))continue
  const pdfs=structurePdfs200(r).filter(key=>snapshot.files[key]&&!specs.has(key)).sort((a,b)=>sb(b)-sb(a))
  for(const key of pdfs){
   if(seen.has(key))continue
   seen.add(key)
   const count=(snapshot.pdfFormats?.[key]||'').trim().split(/\s+/).filter(Boolean).length||1
   for(let page=0;page<count;page++)pages.push({r,key,page,count,pdf:true})
  }
  // The specification of an assembly follows its drawing: always in «Просмотр» (F), in a half while «Структура» shows the
  // rows of the specifications (look.showSpecs42), whose sheets they are.
  const own=[]
  const bare=!pdfs.length&&!(r.docs||[]).some(key=>/\.cdw$/i.test(snapshot.files[key]||''))
  if(structureSpw200()&&(document.body.dataset.view190||look.showSpecs42||one||bare)&&r.a)for(const spw of r.spw||[]){
   const pdf=snapshot.specPdf?.[spw],has=!!(pdf&&snapshot.files[pdf]),key=has?pdf:spw
   if(!snapshot.files[key]||seen.has(key))continue
   seen.add(key)
   const count=has&&(snapshot.pdfFormats?.[key]||'').trim().split(/\s+/).filter(Boolean).length||1
   for(let page=0;page<count;page++)own.push({r,key,page,count,pdf:has,spec:true,spw})
  }
  if(pdfs.length){pages.push(...own);continue}
  const drawing=(r.docs||[]).find(key=>/\.cdw$/i.test(snapshot.files[key]||''))
  if(drawing&&!seen.has(drawing)){seen.add(drawing);pages.push({r,key:drawing,page:0,count:1,pdf:false})}
  pages.push(...own)
 }
 return pages
}
function stripHeight190(){return strip190.scroll.clientHeight}
// 80: the least height of a sheet, as in --h190 below. Without it a low window showed another sheet than the chosen one.
function stripPageHeight190(){return Math.round(Math.max(80,stripHeight190()-6)*strip190.zoom)+6}
// The page in place: the one that holds the middle of the visible part of a page height.
function stripAt190(){
 const s=strip190,h=stripPageHeight190()
 return Math.max(0,Math.min(s.pages.length-1,Math.floor((s.scroll.scrollTop+Math.min(h,stripHeight190())/2)/h)))
}
function stripMount190(dock){
 const s=strip190
 if(s.box&&s.dock===dock)return
 // The strip is one for the window: it moves to the half that shows it (46-equal190.js).
 if(s.box){hideStrip190(s.dock);dock.querySelector('.picture36').after(s.box);s.dock=dock;return}
 const box=document.createElement('div')
 box.className='strip190';box.hidden=true
 box.innerHTML='<div class="sbBar180"><span class="lookChips200" role="group" aria-label="Что показывать"><button type="button" data-look200="all" title="Листать все чертежи сборки подряд. Выключено — только чертёж выбранной строки, колесо ведёт к следующей строке">Подряд</button><button type="button" data-look200="model" title="Модель вместо чертежа">Модель</button><button type="button" data-look200="cdw" title="Показывать листы из самого файла CDW, а не из PDF. Нужен запущенный КОМПАС.&#10;Удерживать — большое окно с тем, что лежит за листом, пока кнопка зажата">CDW</button><button type="button" data-look200="dark">Чёрный</button></span><span class="grow"></span><span class="muted count190"></span><button type="button" data-zoom190="out" title="Мельче · Ctrl+колесо">−</button><button type="button" data-zoom190="fit" title="Лист целиком">⇔</button><button type="button" data-zoom190="in" title="Крупнее · Ctrl+колесо">+</button></div><div class="scroll190"></div>'
 dock.querySelector('.picture36').after(box)
 Object.assign(s,{dock,box,scroll:box.querySelector('.scroll190')})
 const scroll=s.scroll
 window.normMount200?.(box,scroll);window.zoneMount200?.(box,scroll)
 box.querySelector('.sbBar180').onclick=e=>{
  const chip=e.target.closest('[data-look200]')?.dataset.look200
  if(chip)return lookChip200(chip)
  const z=e.target.closest('[data-zoom190]')?.dataset.zoom190
  if(z==='fit'){stripZoom190(1/s.zoom);stripGo190(s.current)}
  else if(z)stripZoom190(z==='in'?1.25:1/1.25)
 }
 scroll.addEventListener('wheel',e=>{
  if(e.ctrlKey){e.preventDefault();stripZoom190(e.deltaY<0?1.15:1/1.15,e);return}
  if(e.shiftKey||e.altKey||!e.deltaY||!s.pages.length)return
  const dy=e.deltaMode===1?e.deltaY*33:e.deltaMode===2?e.deltaY*800:e.deltaY
  // The sheet of the last notch may still be on its way (stripMove200): the next one counts from it.
  const wait=s.move200,h=stripPageHeight190();let at=wait?wait.i:stripAt190();const top=at*h,bottom=top+h-6
  // An enlarged sheet scrolls by itself until its edge.
  if(!wait&&dy>0&&scroll.scrollTop+scroll.clientHeight<bottom-2)return
  if(!wait&&dy<0&&scroll.scrollTop>top+2)return
  e.preventDefault()
  const w=s.wheel,pause=e.timeStamp-w.time>400
  if(e.timeStamp-w.time>400||Math.sign(dy)!==Math.sign(w.sum))w.sum=0
  w.time=e.timeStamp
  let steps
  if(Math.abs(dy)>=50)steps=Math.sign(dy)
  else{w.sum+=dy;steps=Math.trunc(w.sum/100);w.sum-=steps*100}
  if(!steps)return
  // Going up from an enlarged sheet starts at its top, as going down ends at its bottom.
  const past=at+steps<0||at+steps>=s.pages.length
  // One drawing at a time: past its sheets the wheel goes over the rows, as over a picture.
  if(past&&stripOne200()){if(!window.ownWheel200?.(s.dock,steps))wheelRows200(steps);return}
  if(!s.all200&&past)at=stripWiden200(at)
  const count=s.pages.length
  let next=at+steps
  // The tail of a fast turn stops at the end; only a new notch goes round.
  if(next<0||next>=count){if(!pause||count<2)return;next=next<0?count-1:0}
  stripRowFirst200(s.pages[next])
  stripMove200(next,steps>0||s.zoom===1?next*h:Math.max(next*h,next*h+h-6-scroll.clientHeight))
 },{passive:false})
 // The scroll bar and the touchpad: the page in place is known when the strip rests.
 let rest=0
 scroll.addEventListener('scroll',()=>{clearTimeout(rest);rest=setTimeout(stripSettle190,120)})
 const resized=()=>{
  if(!scroll.clientHeight)return
  scroll.style.setProperty('--h190',Math.max(80,scroll.clientHeight-6)+'px')
  scroll.style.setProperty('--w190',Math.max(80,scroll.clientWidth)+'px')
  if(!box.hidden&&s.current>=0)stripGo190(s.current)
  stripPlaceAll190()
 }
 new ResizeObserver(()=>wait200(resized)||resized()).observe(scroll)
 // A click selects the row of the sheet, a double click opens its card; the picture itself opens nothing.
 // A click on the sheet or past it turns the pages round, as the old view did: a document of several sheets goes to
 // its next sheet and from the last one back to the first; a document of one sheet gives the next drawing, and the last
 // drawing gives the first. Shift+click goes back. A number of a leader selects its component and keeps the sheet.
 scroll.addEventListener('click',e=>{
  if(e.button||!s.pages.length)return
  e.preventDefault();e.stopPropagation()
  // A place of the title block or a remark (63-zones200.js).
  if(window.zoneClick200?.(e))return
  const lead=stripLead190(e)
  if(lead){goLeader200(lead.b,lead.d,row=>pickStrip200(row,lead.d.assembly));return}
  // A row of a printed specification (68-places200.js).
  const place=placeAt200(e.target,e.clientX,e.clientY)
  if(place){if(!place.doc||e.detail<=1)place.pick(undefined,e);return}
  const spec=e.target.closest('[data-page190]')
  if(spec&&!e.target.closest('[data-open190]')&&specMiss200(spec,e.clientX,e.clientY))return
  const open=e.target.closest('[data-open190]')
  if(open){openFile(open.dataset.open190);return}
  const page=e.target.closest('[data-page190]')
  // A sheet with the numbers of the leaders does not turn: a click that misses a number must not take the sheet away.
  if(page?.querySelector('.sbLead180'))return stripLens200(e)
  const at=page?+page.dataset.page190:s.current
  const p=s.pages[at],step=e.shiftKey?-1:1
  let next
  // Between drawings goes the wheel; a click only turns the sheets of its own document (the user's choice).
  if(!(p?.count>1))return page&&stripLens200(e)
  const first=at-p.page;next=first+(p.page+step+p.count)%p.count
  stripGo190(next);stripTree190(s.pages[next])
 },true)
 scroll.addEventListener('dblclick',e=>{
  // The first of the two clicks may have opened a small window or drawn the marks anew: the sheet is found by the place.
  zoneClose200()
  const page=(e.target.closest('[data-page190]')||document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-page190]'))
  if(!page)return
  e.preventDefault();e.stopPropagation()
  if(specPage200(s.pages[+page.dataset.page190])){
   if(e.target.closest('[data-zone200^="stamp"]'))return
   const place=placeAt200(page.querySelector('.sheet190'),e.clientX,e.clientY)
   if(place)place.pick(card105,e);else specMiss200(page,e.clientX,e.clientY,card105)
   return
  }
  if(e.target.closest('.zone200:not([data-zone200=tt])'))return
  const lead=stripLead190(e)
  if(lead){goLeader200(lead.b,lead.d,card105);return}
  placeAt200(e.target,e.clientX,e.clientY)?.pick(card105)
  // Only a position opens a card: a double click on the sheet is two turns of the pages.
 },true)
 s.seen=new IntersectionObserver(list=>{
  for(const x of list)if(x.isIntersecting)stripPaint190(x.target)
 },{root:scroll,rootMargin:'100% 0px'})
}
function stripPaint190(el){
 const p=strip190.pages[+el.dataset.page190]
 if(!p||el.painted190)return
 el.painted190=true;el.fresh200=''
 el.querySelector('.label190').textContent=stripTitle200(p)
 const b=el.querySelector('.sheet190')
 if(p.pdf)display36(b,p.key,0,previewUrl37(p.key)+'&hq=1'+(p.page?'&page='+p.page:''),1,true)
 else b.innerHTML='<span>Нет PDF · <u data-open190="'+esc(p.key)+'">открыть '+(p.spec?'спецификацию':'чертёж')+'</u></span>'
 if(stripSb190(p))stripLeaders190(el,p)
 window.zonePage200?.(el)
}
function stripTitle200(p){return [code190(p.r,decimal200('strip')),p.r.name,p.spec&&'Спецификация'].filter(Boolean).join(' · ')+(p.count>1?' · лист '+(p.page+1)+' из '+p.count:'')}
function stripBuild190(root){
 const s=strip190,pages=stripPages190(root)
 const sign=root.id+'|'+!!s.all200+'|'+pages.map(p=>p.key+'#'+p.page).join('|')
 if(sign===s.sign&&s.root===root)return
 s.root=root;s.pages=pages;s.sign=sign;s.current=-1;s.leaves=new Map()
 s.seen.disconnect()
 s.scroll.innerHTML=pages.length?pages.map((p,i)=>{
  const title=stripTitle200(p)
  return '<div class="page190'+(p.count>1?' many200':'')+'" data-page190="'+i+'"><button type="button" class="plain sheet190" title="'+esc(title)+(p.count>1?' · Щелчок — следующий лист по кругу, Shift+щелчок — предыдущий':' · Щелчок по свободному месту — крупнее и обратно')+'">…</button><span class="label190">'+esc(title)+'</span></div>'
 }).join(''):'<p class="muted empty190">'+(find200.text.strip||find200.chips.strip.size?'По поиску и чипсам этой половины':s.all200?'В проекте':'У сборки «'+esc(root.name||'')+'» и её деталей')+' нет чертежей</p>'
 for(const el of s.scroll.querySelectorAll('[data-page190]'))s.seen.observe(el)
 viewList190()
}
// From one assembly to «Все» with the same sheet in place. Returns its new number.
function stripWiden200(at){
 const s=strip190,p=s.pages[at]
 s.all200=true
 stripBuild190(data[root.id])
 const i=Math.max(0,s.pages.findIndex(x=>x.key===p.key&&x.page===p.page))
 stripGo190(i);syncHalves190()
 return i
}
// Brings page i in place without moving the tree.
function stripGo190(i){
 const s=strip190
 if(!s.pages.length||i<0)return
 i=Math.min(i,s.pages.length-1)
 s.move200=null
 s.scroll.scrollTop=i*stripPageHeight190()
 stripCurrent190(i)
}
function stripCurrent190(i){
 const s=strip190
 s.current=i
 s.scroll.querySelector('.current190')?.classList.remove('current190')
 s.scroll.querySelector('[data-page190="'+i+'"]')?.classList.add('current190')
 const p=s.pages[i]
 s.box.querySelector('.count190').textContent=p?(i+1)+' / '+s.pages.length:''
 const label=s.dock.querySelector('b')
 if(p){text130(label,p.r.name||shortIndex(p.r)||'');label.title=s.root?.name||''}
 viewMark190(i)
 window.zoneCurrent200?.()
 stripFresh200(i)
 // The keys of the leaders are read for the sheet in place only (36-sb-drawing.js).
 const leaf=s.leaves?.get(i)
 if(leaf)keysFor200(leaf)
}
// The magnifier: a click on a free place of the sheet, a second one shows the whole sheet again.
function stripLens200(e){
 const s=strip190
 if(s.zoom>1){stripZoom190(1/s.zoom);stripGo190(s.current)}else stripZoom190(2.5,e)
}
// A drawing saved after its PDF, or one that has no PDF, is shown as КОМПАС prints it from the file (POST /specPreview, the
// same as in the former «Просмотр»). Asked only for the sheet where the strip rests.
function stripFresh200(i){
 const s=strip190,p=s.pages[i]
 clearTimeout(s.fresh200)
 if(!local||!p)return
 // The sheet with the numbers comes from the CDW as it is (stripLeaders190).
 if(stripSb190(p)&&p.pdf)return stripSbLabel200(i)
 const key=p.spec?p.spw:p.pdf?drawingOf200(p):p.key,cdw=!!look.stripCdw200
 if(!key||!cdw&&p.spec&&look.sharpSpw111===false)return
 const label=text=>{const x=s.scroll.querySelector('[data-page190="'+i+'"] .label190');if(x)x.textContent=stripTitle200(p)+(text?' · '+text:'')}
 s.fresh200=setTimeout(async()=>{
  const here=()=>s.pages[i]===p&&s.current===i&&!s.box.hidden&&!s.model
  while(document.body.classList.contains('busy'))await new Promise(r=>setTimeout(r,200))
  if(!here())return
  const id=viewKey35(key)+'|strip|'+cdw+(p.pdf?viewKey35(p.key):''),known=sharp111.get(id)
  let got=known&&(known.formats||known.state==='current'||performance.now()-known.at<30000)?known:null
  if(!got){
   if(cdw)label('читаю '+(p.spec?'SPW':'CDW')+'…')
   try{got=await request('/specPreview',{key,drawing:!p.spec,force:cdw||!p.pdf,...(p.pdf&&!cdw?{pdf:p.key}:{})})}catch(error){got={text:error.message}}
   got.at=performance.now();sharp111.set(id,got)
   if(sharp111.size>160)sharp111.delete(sharp111.keys().next().value)
  }
  const el=here()&&s.scroll.querySelector('[data-page190="'+i+'"]')
  if(cdw!==!!look.stripCdw200)return
  if(el&&cdw&&!got.formats)label('это PDF: '+(got.state==='off'?'КОМПАС закрыт':got.state==='dirty'?'в КОМПАСе несохранённые правки':got.text||'лист из файла не получен'))
  if(!el||!got.formats||el.fresh200===got.version||p.page>=got.formats.trim().split(/\s+/).length)return
  el.fresh200=got.version
  display36(el.querySelector('.sheet190'),key,0,previewUrl37(key,got.version)+'&hq=1'+(p.page?'&page='+p.page:''),1,true)
  label(cdw?'из файла '+(p.spec?'SPW':'CDW'):p.pdf?'из файла, PDF старее':'из файла, PDF нет')
 },cdw?150:500)
}
// The strip has stopped: its page in place selects its row.
function stripSettle190(){
 const s=strip190
 if(!s.box||s.box.hidden||!s.pages.length)return
 if(s.move200)return
 const at=stripAt190()
 if(at===s.current)return
 stripCurrent190(at)
 stripTreeLater200(s.pages[at])
}
// The row is what the eye follows (the user's choice), so a notch lights it at once and the sheet comes a frame later:
// drawn in one frame, the row waited for the picture. A row in a folded branch lights the assembly that holds it.
// The full selection (ticks, the other views, the opening of the branch, up to 200 ms) is made when the wheel rests.
// The row of the specification in the table (mainSpecs42, 17-export.js), while it is shown.
function specRow200(p){
 return p?.spec?$('rows').querySelector('tr[data-spw42="'+p.spw+'"][data-owner42="'+p.r.id+'"]'):null
}
function stripRowFirst200(p){
 // The SP row and its assembly can be far apart. Choose the landing row once, when the wheel rests.
 if(p.spec||window.apart200?.())return
 let r=p.r,tr=null
 for(;r&&!tr;r=data[r.parent])tr=$('rows').querySelector('tr[data-id="'+r.id+'"]')
 if(!tr)return
 if(selected.size<2)for(const x of $('rows').querySelectorAll('tr.sel'))if(x!==tr){x.classList.remove('sel');const box=x.querySelector('input[type=checkbox]');if(box)box.checked=false}
 indicateRow40(tr);strip190.dock.row45=tr
 if(tr.offsetWidth)centerRow200(tr)
}
function stripMove200(i,top){
 const s=strip190,job=s.move200={i}
 clearTimeout(s.later200)
 const go=()=>{
  if(s.move200!==job)return
  s.move200=null
  if(s.box.hidden||!s.pages[i])return
  s.scroll.scrollTop=top
  stripCurrent190(i);stripTreeLater200(s.pages[i])
 }
 requestAnimationFrame(()=>requestAnimationFrame(go))
 // A window without frames (covered, minimized) still gets its sheet.
 setTimeout(go,90)
}
function stripTreeLater200(p){
 const s=strip190
 clearTimeout(s.later200)
 s.later200=setTimeout(()=>{if(!s.box.hidden&&s.pages[s.current]===p)stripTree190(p)},160)
}
function stripTree190(p){
 if(!p)return
 const s=strip190
 clearTimeout(s.later200)
 if(window.apart200?.()){if(s.dock)s.dock.own200={uid:p.r.uid,spw:''};return}
 const findRow=()=>specRow200(p)
 if(p.spec&&anchor===p.r.id){
  const tr=findRow()||$('rows').querySelector('tr[data-id="'+p.r.id+'"]')
  if(tr&&tr===cursorRow40)return
 }
 s.quiet=true
 try{
  marks190=false
  // A row chosen by the strip itself does not narrow the branch when the preview is drawn again.
  s.lastStrip=p.r.id
  const tr=selectInTree180(p.r,p.spec?{findRow,scroll:followRow42}:undefined)
  if(tr)s.dock.row45=tr
  // The table was drawn again for this row and the strip built anew: the sheet in place stays.
  const at=s.pages.findIndex(x=>x.key===p.key&&x.page===p.page)
  if(at>=0&&at!==s.current)stripGo190(at)
 }finally{s.quiet=false}
}
// The first page of a row; a row without a drawing keeps the page in place.
function stripRow190(r){
 const s=strip190
 if(!r)return
 // The sheet in place may be a later one of the same row, or the specification whose row is the current one.
 const now=s.pages[s.current]
 if(now?.r.id===r.id&&(!now.spec||cursorRow40?.dataset.spw42===now.spw))return
 let i=s.pages.findIndex(p=>p.r.id===r.id)
 if(i<0&&r.pdf?.length)i=s.pages.findIndex(p=>r.pdf.includes(p.key))
 if(i>=0&&i!==s.current)stripGo190(i)
 else if(s.current<0)stripGo190(0)
}
// The row of a specification brings its first sheet.
function stripSpec200(tr){
 const s=strip190,now=s.pages[s.current],spw=tr.dataset.spw42
 if(now?.spw===spw)return
 const i=s.pages.findIndex(p=>p.spw===spw)
 if(i>=0)stripGo190(i);else stripRow190(data[+tr.dataset.owner42])
}
function stripZoom190(factor,e){
 const s=strip190,scroll=s.scroll
 const zoom=Math.max(1,Math.min(6,s.zoom*factor))
 if(zoom===s.zoom)return
 const box=scroll.getBoundingClientRect()
 const x=e?e.clientX-box.left:scroll.clientWidth/2,y=e?e.clientY-box.top:scroll.clientHeight/2
 const fx=(scroll.scrollLeft+x)/Math.max(1,scroll.scrollWidth),fy=(scroll.scrollTop+y)/Math.max(1,scroll.scrollHeight)
 s.zoom=zoom;scroll.style.setProperty('--z190',zoom)
 scroll.classList.toggle('zoomed200',zoom>1)
 scroll.scrollLeft=fx*scroll.scrollWidth-x;scroll.scrollTop=fy*scroll.scrollHeight-y
 stripPlaceAll190()
}
function hideStrip190(dock){
 const s=strip190
 if(!s.box||s.dock!==dock||s.box.hidden)return
 s.box.hidden=true;s.model=false;s.box.classList.remove('model200')
 dock.querySelector('.picture36').hidden=false;dock.querySelector('small').hidden=false
}
// The model takes the place of the sheets: the chip «Модель», or a row that has no drawing. The bar over them stays.
function stripModel200(r){return !!r&&data[r.id]===r&&!document.body.dataset.view190&&(!!look.stripModel200||!hasSheet200(r))}
function stripView200(r){
 const s=strip190,dock=s.dock,b=dock.querySelector('.picture36'),on=stripModel200(r),was=s.model
 s.model=on;s.bare200=on&&!hasSheet200(r)
 s.box.classList.toggle('model200',on);b.hidden=!on
 for(const chip of s.box.querySelectorAll('[data-look200]'))chip.setAttribute('aria-pressed',String(chip.dataset.look200==='all'?!look.stripOne200:!!look[chip.dataset.look200==='cdw'?'stripCdw200':'stripModel200']))
 stripDark200()
 if(on){
  const id=viewKey35(r.file)+'|'+(r.emb||0)
  if(!was||s.model200!==id||!b.querySelector('img')){
   s.model200=id;b.dataset.model35=r.file||'';b.dataset.emb35=r.emb||0;b.label36=r.name;b.token36=null;b.onclick=null
   paintDock134(dock,b,r,'thumbnail',dockDocuments134(r),{pdf:null,source:null},'Нет миниатюры')
  }
  text130(dock.querySelector('b'),r.name||shortIndex(r)||'')
 }else if(was){b.token36=null;b.replaceChildren();stripGo190(s.current)}
 if(on||was)window.zoneBar200?.()
}
// «Чёрный»: a dark sheet with light lines, as «СБ» has it in the dark theme. It belongs to «CDW» and waits while that is off.
function stripDark200(){
 const b=strip190.box.querySelector('[data-look200=dark]'),cdw=!!look.stripCdw200
 b.disabled=!cdw;b.setAttribute('aria-pressed',String(cdw&&!!look.stripDark200))
 b.title=cdw?'Чёрный лист со светлыми линиями, как в «СБ»':'Чёрный лист со светлыми линиями. Работает вместе с «CDW»'
 document.body.classList.toggle('cdwDark200',cdw&&!!look.stripDark200)
}
function lookChip200(k){
 const s=strip190
 if(k==='dark'){
  if(look.stripDark200)delete look.stripDark200;else look.stripDark200=true
  savePrefs();return stripDark200()
 }
 if(k==='cdw'){
  if(look.stripCdw200)delete look.stripCdw200;else look.stripCdw200=true
  savePrefs()
  s.box.querySelector('[data-look200=cdw]').setAttribute('aria-pressed',String(!!look.stripCdw200))
  stripDark200()
  // The sheets taken from the files give way to their PDF, and the other way round.
  for(const el of s.scroll.querySelectorAll('[data-page190]'))if(el.fresh200||!look.stripCdw200&&el.painted190&&!stripSb190(s.pages[+el.dataset.page190])){el.painted190=false;s.seen.unobserve(el);s.seen.observe(el)}
  return stripFresh200(s.current)
 }
 if(k==='all'){if(look.stripOne200)delete look.stripOne200;else look.stripOne200=true}
 else if(look.stripModel200)delete look.stripModel200;else look.stripModel200=true
 savePrefs()
 const r=window.apart200?.()&&data.find(x=>x.uid===s.dock.own200?.uid)||data[anchor]||s.pages[s.current]?.r||data[root.id]
 s.lastStrip=null
 if(r)turn200(s.dock,r)
}
// Called by showDock36 (14-preview.js) for the tree: true when the strip takes the place of the picture.
function dockStrip190(dock,tr,r,mode){
 if(mode!=='strip'){hideStrip190(dock);return false}
 hideDockDrawing180(dock);closeDock150(dock)
 stripMount190(dock)
 const picture=dock.querySelector('.picture36')
 if(!strip190.model){picture.hidden=true;picture.token36=null}
 pages42(dock,picture,null)
 dock.querySelector('small').hidden=true
 strip190.box.hidden=false
 dock.row45=tr;dock.current36='strip190'
 if(r&&data[r.id]===r&&!strip190.quiet)strip190.one=r.uid
 const root=r&&r.id===strip190.lastStrip&&strip190.root?strip190.root:stripRoot190(r)
 if(root)stripBuild190(root)
 // Drawn again while the strip itself selects its row (stripTree190): the row of the table is still the former one.
 if(!strip190.quiet){if(tr?.dataset?.spw42)stripSpec200(tr);else stripRow190(r);stripView200(r)}
 return true
}
// A row chosen in another view (the sheet, the leaders, the search) brings its sheet too.
onSelect180((hook,row)=>{
 const s=strip190
 if(s.quiet||!row||!s.box||s.box.hidden||window.apart200?.())return
 clearTimeout(s.later200)
 s.one=row.uid
 const root=stripRoot190(row)
 if(root&&(root!==s.root||stripOne200()))stripBuild190(root)
 stripRow190(row);stripView200(row)
})
// Leaders on the sheets of the assembly drawings (every sheet of the СБ of an assembly): the sheet as КОМПАС prints it
// and the boxes of the position numbers come from POST /sbDrawing180 (18-sb-drawing.py, read only; cached in drawings180
// with «Интерактивный чертёж»). Until they come, and when КОМПАС is closed, the page keeps its PDF without numbers.
// The colours are those of «Интерактивный чертёж» (paintLeaders180): a manual number, a number with no line of the SPW.
function stripSb190(p){
 return !!(local&&p?.r?.a&&!p.spec&&assemblyDrawing150(snapshot.files[p.key]?.replace(/\.pdf$/i,'.cdw')||''))
}
function stripSbLabel200(i){
 const s=strip190,p=s.pages[i],el=s.scroll.querySelector('[data-page190="'+i+'"]'),label=el?.querySelector('.label190'),error=el?.sbError200
 if(!label||!p||!stripSb190(p))return
 const cdw=look.stripCdw200&&(el.querySelector('.sbPage180')?'из файла CDW':error?'это PDF: '+error:'читаю CDW…')
 label.textContent=stripTitle200(p)+(cdw?' · '+cdw:'')
}
async function stripLeaders190(el,p){
 const s=strip190,key=JSON.stringify([snapshot.project,snapshot.stamp,p.r.uid,''])
 let result=drawings180.get(key)
 if(!result){
  try{result=await request('/sbDrawing180',{uid:p.r.uid,cdw:''})}
  catch(error){el.querySelector('.label190').title='Номера выносок недоступны · '+error.message;el.sbError200=error.message;stripSbLabel200(+el.dataset.page190);return}
  drawings180.set(key,result)
  if(drawings180.size>16)drawings180.delete(drawings180.keys().next().value)
 }
 if(!el.isConnected||s.pages[+el.dataset.page190]!==p)return
 if(!result.sheets[p.page])return
 const b=el.querySelector('.sheet190')
 b.token36=null
 b.innerHTML=sheetHtml200(result,p.page,' leaf190')
 const d={data:result,sheet:result.sheets[p.page],assembly:p.r,dock:true,box:b,hl:null,selected:null,page:el}
 s.leaves.set(+el.dataset.page190,d);el.sbError200='';stripSbLabel200(+el.dataset.page190)
 stripPlace190(d)
 window.zonePage200?.(el)
 stripMark190(d,data[anchor])
 if(s.current===+el.dataset.page190)keysFor200(d)
}
// The sheet keeps the proportions of the drawing inside its page, whatever the zoom.
function stripPlace190(d){
 const leaf=d.box.querySelector('.leaf190'),w=d.box.clientWidth,h=d.box.clientHeight
 if(!leaf||!w||!h)return
 const k=Math.min(w/d.sheet.width,h/d.sheet.height)
 leaf.style.width=Math.round(d.sheet.width*k)+'px';leaf.style.height=Math.round(d.sheet.height*k)+'px'
}
function stripPlaceAll190(){for(const d of strip190.leaves?.values()||[])stripPlace190(d)}
// The numbers of the selected component (or of the subassembly that holds it) are lit.
function stripMark190(d,row){
 let item=row
 while(item&&item.parent!==d.assembly.id)item=data[item.parent]
 d.hl=d.selected=item?{rows:new Set(),uids:new Set([item.uid])}:null
 paintLeaders180(d)
}
// The leader under a click and its component: the row of this assembly first.
// The number under the mouse, or the nearest one within 14 px of it: a near miss still hits the number.
function stripNear190(e,page=e.target.closest('[data-page190]')){
 const hit=e.target.closest('.sbLead180')
 if(hit)return hit
 let best=null,dist=14
 for(const b of page?.querySelectorAll('.sbLead180')||[]){
  const r=b.getBoundingClientRect()
  const d=Math.hypot(Math.max(r.left-e.clientX,0,e.clientX-r.right),Math.max(r.top-e.clientY,0,e.clientY-r.bottom))
  if(d<=dist){dist=d;best=b}
 }
 return best
}
function stripLead190(e){
 const b=stripNear190(e),page=b?.closest('[data-page190]')
 const d=page&&strip190.leaves?.get(+page.dataset.page190)
 if(!d)return null
 return {b,d}
}
onSelect180((hook,row)=>{if(!window.apart200?.())for(const d of strip190.leaves?.values()||[])stripMark190(d,row)})