// «Лента чертежей» in the left half (14-preview.js, source 'strip'): the sheets of the drawings of the chosen branch one
// under another — the assembly drawing (СБ) first, then the drawings of its components in the order of the tree.
// - The branch: the chosen assembly, or the assembly of the chosen part; it stays while the rows of the branch are passed.
// - Its own search and chips narrow it (49-find200.js), not those of the table.
// - Every sheet of a PDF is a page; a drawing without PDF is a page with a hint (a double click opens it).
// - A notch of the wheel goes to the document of the next row, the sheets inside it are turned by a click on the free place or
//   by Shift+wheel, Ctrl+wheel zooms (all of it is chosen in the settings, 77-mouse200.js); an enlarged sheet
//   scrolls first and turns to the next one at its edge.
// - The wheel never gets stuck in a chosen assembly: past its last (first) sheet the strip takes all the drawings of the
//   project and goes on. At the end of them all it stops, and a new notch after a pause begins again from the other end.
// - The sheet in place selects its row in the tree, and a row chosen in the tree brings its sheet (onSelect180).
// - It is the view «Просмотр» (the user's choice of 2026-12-22: «Просмотр» and «Лента» became one). The chips over it: «Подряд»
//   (look.stripOne200 is its off: only the drawing of the chosen row, the wheel goes to the next row), «Модель» (look.stripModel200:
//   the picture of the model; a row without a drawing shows it by itself), «Контроль ошибок» (63-zones200.js).
// - A click on the left or the right half of a sheet turns the pages of its document round, a drawing of one sheet is magnified; a number of a leader selects its component and a double click on it opens the card.
// n: the number of the state, see 79-two-strips200.js.
function newStrip200(n){return {n,dock:null,box:null,scroll:null,root:null,pages:[],sign:'',zoom:1,current:-1,quiet:false,all200:true,one:null,model:false,wheel:{sum:0,time:0}}}
var strip190=newStrip200(1)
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
 return branchOrder(kids.get(r.id)||[]).flatMap(x=>x===r?[]:eyeOff200(x)&&!eyeHolds200(x)?x.id===anchor?[x]:[]:[x,...treeInside200(x,kids)])
}
// What there is to show for a row besides its model.
function hasSheet200(r){return !!(structurePdfs200(r).some(k=>snapshot.files[k])||(r.docs||[]).some(k=>/\.cdw$/i.test(snapshot.files[k]||''))||structureSpw200()&&r.a&&(r.spw||[]).some(k=>snapshot.files[k]))}
function stripOne200(){return !!look.stripOne200&&!document.body.dataset.view190&&!find200.text.strip&&!chipsOn200(find200.chips.strip).length}
function stripPages190(root){
 const ids=branchIds60(root.id),seen=new Set(),pages=[]
 const specs=new Set(Object.values(snapshot.specPdf||{}))
 const sb=key=>/СБ/i.test(baseName77(snapshot.files[key]||''))?1:0
 // The whole branch in the order of the tree: the chips and the search of «Структура» do not narrow it, its own ones do.
 // «СБ»: the assembly drawings of the project, whatever is searched for (the search lights the numbers there).
 if(strip190.sb)return [root,...treeInside200(root)].flatMap(r=>{
  if(!r.a||r.excluded||!dockDocuments134(r).interactive)return []
  const pdf=structurePdfs200(r).find(key=>snapshot.files[key]&&!specs.has(key)&&stripSb190({r,key})),key=pdf||(r.docs||[]).find(key=>assemblyDrawing150(snapshot.files[key]))
  const count=pdf&&(snapshot.pdfFormats?.[pdf]||'').trim().split(/\s+/).filter(Boolean).length||1
  if(seen.has(key))return []
  seen.add(key)
  return Array.from({length:count},(_,page)=>({r,key,page,count,pdf:!!pdf}))
 })
 const one=stripOne200()&&data.find(r=>r.uid===strip190.one)
 const asked=strip190.force200
 const rows=one?[one]:[root,...treeInside200(root)].filter(r=>ids.has(r.id)&&(stripHit200(r)||asked?.uid===r.uid))
 for(const r of rows){
  if(!one&&!strip190.all200&&r!==root&&(r.parent!==root.id||r.a))continue
  const all=structurePdfs200(r).filter(key=>snapshot.files[key]&&!specs.has(key)).sort((a,b)=>sb(b)-sb(a))
  // An older PDF of the same specification (a plain name beside «… — Спецификация.pdf») is not one more drawing: with it «PDF»
  // showed the sheet of May and «SPW» that of today. The current one of the specification stands for both.
  const current=snapshot.files[snapshot.specPdf?.[r.spw?.[0]]],pdfs=current?all.filter(key=>!specPage200({r,key,pdf:true})):all,former=pdfs.length<all.length
  for(const key of pdfs){
   if(seen.has(key))continue
   seen.add(key)
   const real=(snapshot.pdfFormats?.[key]||'').trim().split(/\s+/).filter(Boolean).length||1,spec=live200?.counts.size&&specPage200({r,key,pdf:true}),count=spec&&liveSheets200(spec.spw)||real
   for(let page=0;page<count;page++)pages.push({r,key,page,count,pdf:true,extra:page>=real})
  }
  // The specification of an assembly follows its drawing: always in «Просмотр» (F), in a half while «Структура» shows the
  // rows of the specifications (look.showSpecs42), whose sheets they are.
  const own=[]
  const bare=!pdfs.length&&!(r.docs||[]).some(key=>/\.cdw$/i.test(snapshot.files[key]||''))
  if(structureSpw200()&&(document.body.dataset.view190||!find200.chips.strip.has('не:Спецификации'))&&(document.body.dataset.view190||look.showSpecs42||one||bare||former||r.spw?.includes(asked?.key))&&r.a)for(const spw of r.spw||[]){
   const pdf=snapshot.specPdf?.[spw],has=!!(pdf&&snapshot.files[pdf]),key=has?pdf:spw
   if(!snapshot.files[key]||seen.has(key))continue
   seen.add(key)
   const real=has&&(snapshot.pdfFormats?.[key]||'').trim().split(/\s+/).filter(Boolean).length||1,count=liveSheets200(spw,has)||real
   for(let page=0;page<count;page++)own.push({r,key,page,count,pdf:has,spec:true,spw,extra:page>=real})
  }
  // A drawing chosen on the graph (92-graph-pick200.js) that no PDF of the row stands for.
  if(asked?.uid===r.uid&&/\.cdw$/i.test(snapshot.files[asked.key]||'')&&!seen.has(asked.key)&&!pages.some(p=>p.r===r&&stripShows200(p,asked.key))){seen.add(asked.key);pages.push({r,key:asked.key,page:0,count:1,pdf:false})}
  if(pdfs.length){pages.push(...own);continue}
  const drawing=(r.docs||[]).find(key=>/\.cdw$/i.test(snapshot.files[key]||''))
  if(drawing&&!seen.has(drawing)&&asked?.key!==drawing){seen.add(drawing);pages.push({r,key:drawing,page:0,count:1,pdf:false})}
  pages.push(...own)
 }
 return pages
}
// The whole height, the scroll bar at the bottom of an enlarged sheet included: the size of a sheet must not depend on the bars,
// or a bar comes, the sheet gives way, the bar goes and the sheet jumps for ever (the user's video of 2026-12-24).
function stripHeight190(){return strip190.scroll.offsetHeight}
// 80: the least height of a sheet, as in --h190 below. Without it a low window showed another sheet than the chosen one.
function stripPageHeight190(){return Math.round(Math.max(80,stripHeight190()-6)*strip190.zoom)+6}
// Several documents are seen at once when the sheets are made smaller (zoom<1). The one in place stays in place while it is seen whole.
function stripSeen200(i){
 const s=strip190,y=stripTop200(i)-s.scroll.scrollTop
 return s.zoom<1&&i>=0&&y>-2&&y+stripPageHeight190()-6<=s.scroll.clientHeight+2
}
// The page in place: the one that holds the middle of the visible part of a page height.
function stripAt190(){
 if(stripSeen200(strip190.current))return strip190.lines200?rowHere200(strip190.lines200[strip190.current]):strip190.current
 const s=strip190,h=stripPageHeight190(),line=Math.floor((s.scroll.scrollTop+Math.min(h,stripHeight190())/2)/h)
 if(s.lines200)return rowHere200(line)
 return Math.max(0,Math.min(s.pages.length-1,line))
}
// True when the strip has moved to another half: the name over it is written anew then.
function stripMount190(dock){
 const s=strip190
 if(s.box&&s.dock===dock)return
 // The strip moves to the half that shows it (46-equal190.js).
 if(s.box){hideStrip190(s.dock,strips200[3-s.n]);dock.querySelector('.picture36').after(s.box);s.dock=dock;return true}
 const box=document.createElement('div')
 box.className='strip190';box.hidden=true
 box.innerHTML='<div class="sbBar180"><span class="docSide200"><span class="docSwitch200" role="group" aria-label="Документы сборки"><button type="button" class="openSp200" data-doc200="sb" aria-pressed="false">СБ</button><button type="button" class="openSp200" data-doc200="sp" aria-pressed="false">СП</button></span><button type="button" class="openSp200 spSide200" data-side200="sp" aria-pressed="false">СП<svg viewBox="0 0 14 12" width="14" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 6h11M8.5 2l4 4-4 4"/></svg></button><button type="button" class="openSp200 spSide200 sbSide200" data-side200="sb" aria-pressed="false" aria-label="Чертёж"><span>Чертёж</span><i>Черт.</i><svg viewBox="0 0 14 12" width="14" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 6h11M8.5 2l4 4-4 4"/></svg></button></span><span class="lookChips200"><button type="button" data-look200="izv" title="Извещения проекта">ИЗВ</button><span class="fileSwitch200" role="group" aria-label="Откуда лист"><button type="button" data-look200="pdf" title="Выпущенный PDF как есть, без ваших незаписанных правок.&#10;Щелчок по любой половине переключает туда и обратно">PDF</button><button type="button" data-look200="cdw" title="Лист из самого файла, сверху ваши незаписанные правки. Нужен запущенный КОМПАС.&#10;Щелчок по любой половине переключает туда и обратно.&#10;Удерживать — большое окно с тем, что лежит за листом, пока кнопка зажата">CDW</button><button type="button" data-look200="solid" aria-pressed="false" disabled title="Объёмная модель детали">Объём</button><button type="button" data-renew200 disabled>'+icon('refresh')+'</button></span><button type="button" data-look200="marks" title="Зелёные точки, рамки граф и подпись поверх листа. Ваши незаписанные тексты остаются на листе">Разметка</button></span><button type="button" class="viewMenu200" popovertarget="viewPop200-'+s.n+'" title="Как показывать лист">Вид<svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 5.5 7 9l3.5-3.5"/></svg></button><div class="viewPop200" id="viewPop200-'+s.n+'" popover role="group" aria-label="Вид"><button type="button" data-look200="edges" title="Показывать рёбра граней поверх заливки в объёме">Линии</button><button type="button" data-look200="pale" title="Рёбра у скрытых деталей, пока они видны сквозь прозрачность. Прозрачность меняется во вкладке «Скрыто»">Линии на скрытых</button><button type="button" data-look200="dark">Чёрный лист</button><button type="button" data-look200="dims" aria-pressed="false">Проверка размеров</button><button type="button" data-look200="rows" title="Пометки на листе">Пометки на листе</button><button type="button" data-look200="all" title="Листать все чертежи сборки подряд. Выключено — только чертёж выбранной строки, колесо ведёт к следующей строке">Листы подряд</button><button type="button" data-look200="row" title="Листы многостраничного документа стоят рядом: ряд двигается мышкой, полосой снизу, Shift + колесо. Документы идут друг под другом">Листы слева направо</button><button type="button" data-look200="field" aria-pressed="false" title="Все чертежи проекта на одном большом поле, группами по сборкам. Сюда же приводит колесо, если отдалять листы дальше">Поле чертежей</button><button type="button" data-look200="model" title="Модель вместо чертежа">Модель вместо чертежа</button><button type="button" class="more200" data-viewmore200>Настройки предпросмотра…</button></div><span class="zoomSide200"><span class="muted count190"></span><span class="seg200" role="group" aria-label="Масштаб"><button type="button" data-zoom190="out" title="Мельче · Ctrl+колесо" aria-label="Мельче"><svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h8"/></svg></button><button type="button" data-zoom190="fit" title="Лист целиком" aria-label="Лист целиком"><svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5V2h3M9 2h3v3M12 9v3H9M5 12H2V9"/></svg></button><button type="button" data-zoom190="in" title="Крупнее · Ctrl+колесо" aria-label="Крупнее"><svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h8M7 3v8"/></svg></button></span></span><span class="grow"></span></div><div class="scroll190"></div><span class="muted sbSummary180"></span>'+counter200
 dock.querySelector('.picture36').after(box)
 Object.assign(s,{dock,box,scroll:box.querySelector('.scroll190')})
 sbChips200(s)
 const scroll=s.scroll
 mouseMount200(scroll)
 window.normMount200?.(box,scroll);window.zoneMount200?.(box,scroll)
 // «Вид»: the switches that are pressed once in a while. The list stays open, so that two of them take one opening.
 const views=box.querySelector('.viewPop200'),menu=box.querySelector('.viewMenu200')
 views.addEventListener('beforetoggle',e=>{
  menu.setAttribute('aria-expanded',String(e.newState==='open'))
  views.querySelector('[data-look200=edges]').setAttribute('aria-pressed',String(look.solidEdges200!==false))
  views.querySelector('[data-look200=pale]').setAttribute('aria-pressed',String(!!look.solidPaleEdges200))
  const r=menu.getBoundingClientRect()
  views.style.left=Math.max(6,Math.min(getComputedStyle(menu.parentElement).flexDirection==='row-reverse'?r.right-250:r.left,innerWidth-256))+'px';views.style.top=r.bottom+4+'px'
 })
 box.querySelector('.sbBar180').onclick=e=>{
  if(e.target.closest('[data-viewmore200]')){
   views.hidePopover()
   return s.dock.querySelector('.dockSettings134').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY}))
  }
  const renew=e.target.closest('[data-renew200]')
  if(renew)return renewDraw200(renew.dataset.renew200)
  const chip=e.target.closest('[data-look200]')?.dataset.look200
  if(chip==='izv')return noticeGallery200(s.box)
  if(chip)return lookChip200(chip)
  const z=e.target.closest('[data-zoom190]')?.dataset.zoom190
  if(z==='fit'&&s.field200)fieldFit200(s)
  else if(z==='fit'){stripZoom190(1/s.zoom);stripGo190(s.current)}
  else if(z)stripZoom190(z==='in'?1.25:1/1.25)
 }
 scroll.addEventListener('wheel',e=>{
  if(e.altKey||!(e.deltaY||e.deltaX)||!s.pages.length)return
  let act=mouseAct200(mouseMode200(s.pages[s.move200?.i??s.current]),mouseKey200(e))
  // «СБ» stays with its assembly: the wheel turns the sheets of this drawing round, Shift+wheel goes to the next assembly.
  const hold=s.sb&&act!=='none'&&act!=='zoom'&&act!=='sheets'
  if(s.sb&&act==='sheets')act='rows'
  // Ctrl+wheel must never enlarge the page of the program itself.
  if(act==='none'||act==='zoom'||act==='sheets'){
   e.preventDefault()
   if(act==='zoom')stripZoom190((e.deltaY||e.deltaX)<0?1.15:1/1.15,e)
   else if(act==='sheets'){const n=mouseNotch200(e,s.wheel);if(n)stripSheets200(s.move200?.i??s.current,n)}
   return
  }
  if(!e.deltaY&&!e.shiftKey)return
  const turn=e.deltaY||e.deltaX,dy=e.deltaMode===1?turn*33:e.deltaMode===2?turn*800:turn
  // The sheet of the last notch may still be on its way (stripMove200): the next one counts from it.
  const wait=s.move200,h=stripPageHeight190();let at=wait?wait.i:stripAt190();const top=stripTop200(at),bottom=top+h-6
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
  if(hold){
   const p=s.pages[at],page=p.page+steps
   // On a walk over the rows the sheets of the drawing come first, then the next row; a part of the assembly lights its number here.
   if(rowWalk200&&(page<0||page>=p.count)&&!window.apart200?.())return wheelRows200(steps)
   if(!stripSheets200(at,steps))noteStatus('У этой сборки один лист · Shift + колесо — следующая сборка')
   return
  }
  // Going up from an enlarged sheet starts at its top, as going down ends at its bottom.
  // A notch is a row of «Структура» with its own document; with «Все листы подряд» it is a sheet.
  const to=()=>act==='rows'?stripDoc200(at,steps):at+steps
  let next=to()
  const past=next<0||next>=s.pages.length
  // One drawing at a time: past its sheets the wheel goes over the rows, as over a picture.
  if(stripLeaves200(at,next)){if(!window.ownWheel200?.(s.dock,steps))wheelRows200(steps);return}
  if(!s.all200&&past){at=stripWiden200(at);next=to()}
  const count=s.pages.length
  // The tail of a fast turn stops at the end; only a new notch goes round.
  if(next<0||next>=count){if(!pause||count<2)return;next=next<0?act==='rows'?firstOf200(count-1):count-1:0}
  stripRowFirst200(s.pages[next])
  stripMove200(next,stripTop200(next)+(steps>0||s.zoom===1?0:Math.max(0,h-6-scroll.clientHeight)))
 },{passive:false})
 // The scroll bar and the touchpad: the page in place is known when the strip rests.
 let rest=0
 scroll.addEventListener('scroll',()=>inStrip200(s.n,()=>{clearTimeout(rest);rest=setTimeout(stripSettle190,120)}),true)
 const resized=()=>inStrip200(s.n,()=>{
  if(!scroll.clientHeight)return
  scroll.style.setProperty('--h190',Math.max(80,scroll.offsetHeight-6)+'px')
  scroll.style.setProperty('--w190',Math.max(80,scroll.clientWidth)+'px')
  if(!box.hidden&&s.current>=0)stripGo190(s.current)
  stripPlaceAll190();livePlace200();specHint200();sayFit200()
 })
 new ResizeObserver(()=>wait200(resized)||resized()).observe(scroll)
 // A click selects the row of the sheet, a double click opens its card; the picture itself opens nothing.
 // A number of a leader selects its component and keeps the sheet.
 scroll.addEventListener('click',e=>{
  if(e.button||!s.pages.length)return
  if(rowClick200(e)){e.preventDefault();e.stopPropagation();return}
  // The live sheet of a specification keeps its own clicks (76-spec-live200.js).
  if(livePass200(e))return
  // A dot or a button of a row over a picture (81-picture-marks200.js).
  if(picClick200(e)){e.preventDefault();e.stopPropagation();return}
  e.preventDefault();e.stopPropagation()
  // A place of the title block or a remark (63-zones200.js).
  if(window.zoneClick200?.(e))return
  const lead=stripLead190(e)
  if(lead){goLeader200(lead.b,lead.d,s.sb?showPart200:row=>pickStrip200(row,lead.d.assembly));return}
  // A row of a printed specification (68-places200.js).
  const place=placeAt200(e.target,e.clientX,e.clientY)
  if(place){if(!place.doc||e.detail<=1)place.pick(undefined,e);if(e.detail<=1)liveFromPdf200(e);return}
  if(e.detail<=1&&liveFromPdf200(e))return
  const spec=e.target.closest('[data-page190]')
  if(spec&&!e.target.closest('[data-open190]')&&specMiss200(spec,e.clientX,e.clientY))return
  const open=e.target.closest('[data-open190]')
  if(open){openFile(open.dataset.open190);return}
  // A free place: what it does is chosen in Настройки → «Мышь» (77-mouse200.js).
  freeClick200(e)
 },true)
 scroll.addEventListener('dblclick',e=>{
  // The first of the two clicks may have opened a small window or drawn the marks anew: the sheet is found by the place.
  zoneClose200();clearTimeout(live200.turn)
  if(rowJust200(e)){e.preventDefault();e.stopPropagation();return}
  if(e.target.closest('.specLive200')){if(!e.target.closest('[data-sprow150]'))e.stopPropagation();return}
  if(e.target.closest('.picRow200 button')){e.preventDefault();e.stopPropagation();return}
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
  inStrip200(s.n,()=>{for(const x of list)if(x.isIntersecting)rowNear200(x.target).forEach(stripPaint190)})
 },{root:scroll,rootMargin:'100% 0px'})
}
function stripPaint190(el){
 const p=strip190.pages[+el.dataset.page190]
 if(!p||el.painted190)return
 el.painted190=true;el.fresh200='';el.paper200=el.file200=null;p.file200=''
 el.querySelector('.label190').textContent=stripTitle200(p)
 const b=el.querySelector('.sheet190')
 if(p.extra)b.innerHTML=''
 else if(p.pdf){if(!stripWait200(el,p))stripPdf200(el,p)}
 else b.innerHTML='<span>Нет PDF · <u data-open190="'+esc(p.key)+'">открыть '+(p.spec?'спецификацию':'чертёж')+'</u></span>'
 if(stripSb190(p))stripLeaders190(el,p)
 window.zonePage200?.(el)
}
// In «CDW» an old PDF is not shown before the new sheet: the program says at once whether the PDF is as new as the drawing and its
// models (specPreview with ready, no КОМПАС). An old one gives its place to the sheet made before, or to a word until it is made.
function stripPdf200(el,p){display36(el.querySelector('.sheet190'),p.key,0,previewUrl37(p.key)+'&hq=1'+(p.page?'&page='+p.page:''),1,true)}
function stripSheet200(el,p,key,got){
 el.fresh200=got.version;el.formats200=got.formats;p.file200=p.spec?got.version:''
 display36(el.querySelector('.sheet190'),key,0,previewUrl37(key,got.version)+'&hq=1'+(p.page?'&page='+p.page:''),1,true)
}
const freshId200=(p,key,cdw)=>viewKey35(key)+'|strip|'+cdw+(p.pdf?viewKey35(p.key):'')+(zones200.rows.get(key)?.version||'')+modelsOf200(key)
function stripWait200(el,p){
 const key=local&&look.stripCdw200&&!p.spec&&drawingOf200(p),s=strip190,b=el.querySelector('.sheet190')
 if(!key)return false
 const sb=stripSb190(p),id=freshId200(p,key,true),known=sb?null:sharp111.get(id),fits=got=>p.page<got.formats.trim().split(/\s+/).length
 if(known?.formats&&fits(known)){stripSheet200(el,p,key,known);return true}
 b.token36=null;b.innerHTML='<span class="sheetWait200" role="status"></span>'
 // The word comes only if the answer is late, or it would blink on every sheet.
 const wait=b.firstChild,mine=()=>wait.isConnected&&s.pages[+el.dataset.page190]===p
 request('/specPreview',{key,drawing:true,pdf:p.key,ready:true}).catch(()=>({state:'current'})).then(got=>{
  if(!mine())return
  if(got.state==='current')return stripPdf200(el,p)
  if(!sb&&got.formats&&fits(got)){got.at=performance.now();sharp111.set(id,got);return stripSheet200(el,p,key,got)}
  wait.textContent=s.pages[s.current]===p?'Чертёж изменён, строю новый лист…':'Чертёж изменён, новый лист появится, когда вы его выберете'
 })
 return true
}
// The new sheet has not come: the PDF after all, its label says so.
function stripBack200(el,p){if(p.pdf&&el?.querySelector('.sheetWait200'))stripPdf200(el,p)}
function stripTitle200(p){return [code190(p.r,decimal200(strip190.sb?'sb':strip190.n===2?'strip2':'strip')),p.r.name,p.spec&&'Спецификация'].filter(Boolean).join(' · ')+(p.count>1?' · лист '+(p.page+1)+' из '+p.count:'')}
function stripBuild190(root){
 const s=strip190,pages=stripPages190(root)
 if(s.field200)fieldBuild200(s)
 const sign=root.id+'|'+!!s.all200+'|'+pages.map(p=>p.key+'#'+p.page).join('|')
 if(sign===s.sign&&s.root===root)return
 s.root=root;s.rootUid=root.uid;s.pages=pages;s.sign=sign;s.current=-1;s.leaves=new Map()
 s.seen.disconnect()
 s.scroll.innerHTML=pages.length?pages.map((p,i)=>{
  const title=stripTitle200(p)
  return '<div class="page190'+(p.count>1&&!livePage200(p)?' many200':'')+'" data-page190="'+i+'"><button type="button" class="plain sheet190" title="'+esc(title)+(livePage200(p)?' · Щелчок по тексту — правка':'')+'">…</button><span class="label190">'+esc(title)+'</span></div>'
 }).join(''):'<p class="muted empty190">'+(find200.text.strip||find200.chips.strip.size?'По поиску и чипсам этой половины':s.all200?'В проекте':'У сборки «'+esc(root.name||'')+'» и её деталей')+' нет чертежей</p>'
 rowWrap200()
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
 if(!stripSeen200(i))s.scroll.scrollTop=stripTop200(i)
 rowShow200(i)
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
 window.zoneCurrent200?.();window.winDocs200?.()
 fileSwitch200()
 specLive200()
 stripFresh200(i)
 // The keys of the leaders are read for the sheet in place only (36-sb-drawing.js).
 const leaf=s.leaves?.get(i)
 if(leaf)keysFor200(leaf)
 sbCurrent200()
}
// The magnifier: a click on a free place of the sheet, a second one shows the whole sheet again.
function stripLens200(e){
 const s=strip190
 if(s.zoom>1){stripZoom190(1/s.zoom);stripGo190(s.current)}else stripZoom190(s.zoom<1?1/s.zoom:2.5,e)
}
// A drawing saved after its PDF, or one that has no PDF, is shown as КОМПАС prints it from the file (POST /specPreview, the
// same as in the former «Просмотр»). Asked only for the sheet where the strip rests.
function stripFresh200(i){
 const s=strip190,p=s.pages[i]
 clearTimeout(s.fresh200)
 if(!local||!p||liveWant200(p))return
 const cdw=!!look.stripCdw200,key=p.spec?p.spw:p.pdf?drawingOf200(p):p.key,check=!cdw&&!!p.pdf
 // The sheet with the numbers comes from the CDW with them (stripLeaders190).
 if((cdw||!p.pdf)&&stripSb190(p))return stripSbLabel200(i)
 const label=(text,old=false)=>{const x=s.scroll.querySelector('[data-page190="'+i+'"] .label190');if(x){text130(x,stripTitle200(p)+(text?' · '+text:''));x.classList.toggle('old200',old)}}
 if(!key)return cdw&&label('это PDF: его файл КОМПАСа не найден')
 if(!cdw&&!check&&p.spec&&look.sharpSpw111===false)return
 s.fresh200=setTimeout(async()=>{
  const here=()=>s.pages[i]===p&&s.current===i&&!s.box.hidden&&!s.model
  while(document.body.classList.contains('busy'))await new Promise(r=>setTimeout(r,200))
  if(!here())return
  const id=freshId200(p,key,cdw),known=sharp111.get(id)
  let got=known&&s.lateAsk200!==key&&(known.formats||performance.now()-known.at<30000)?known:null
  if(!got){
   const wait=s.scroll.querySelector('[data-page190="'+i+'"] .sheetWait200')
   if(wait)wait.textContent='Чертёж изменён, строю новый лист…'
   if(cdw)label(s.lateAsk200===key?'перестраиваю по новой модели…':'читаю '+(p.spec?'SPW':'CDW')+'…')
   try{got=await request('/specPreview',{key,drawing:!p.spec,...(check?{pdf:p.key,check:true}:{force:true,live:!p.spec,...(s.lateAsk200===key?{fresh:true}:{})})})}catch(error){got={text:error.message}}
   if(s.lateAsk200===key)s.lateAsk200=''
   got.at=performance.now();sharp111.set(id,got)
   if(sharp111.size>160)sharp111.delete(sharp111.keys().next().value)
  }
  const el=here()&&s.scroll.querySelector('[data-page190="'+i+'"]')
  if(cdw!==!!look.stripCdw200)return
  if(!p.spec)renewLate200(key,got.late)
  // «PDF» shows the PDF itself, however old, and only says so.
  if(check)lateButton200(i,null)
  if(check)return got.state==='stale'?label('PDF старее '+(p.spec?'СП':'чертежа')+(got.late?', CDW старше модели':''),true):got.late?label('CDW старше модели, PDF тоже',true):label('')
  if(el&&cdw&&!got.formats)label('это PDF: '+(got.state==='off'?'КОМПАС закрыт':got.state==='dirty'?'в КОМПАСе несохранённые правки':got.text||'лист из файла не получен'))
  if(!el)return
  if(!got.formats)return stripBack200(el,p)
  if(p.page>=got.formats.trim().split(/\s+/).length){stripBack200(el,p);return label('это PDF: в файле такого листа нет')}
  label(lateText200(got)||'из файла '+(p.spec?'SPW':'CDW')+(p.pdf?'':', PDF нет'),got.late==='late');lateButton200(i,got)
  if(el.fresh200===got.version)return
  const paper=el.querySelector('.sheet190 img')
  if(paper?.dataset.pdf39===p.key)el.paper200=paper
  stripSheet200(el,p,key,got)
  fileLine200()
 },check?150:500)
}
// The models are newer than the drawing (late_models200, 18-spec-preview.py): the sheet is a rebuilt one, or its views are old.
function lateText200(got){return got?.late==='fresh'?'CDW старше модели · вид построен по новой':got?.late?'CDW старше модели'+(got.why?': '+got.why:' · перестроить вид'):''}
function lateButton200(i,got){
 const x=strip190.scroll?.querySelector('[data-page190="'+i+'"] .label190'),on=got?.late==='late'&&!got.why
 if(!x)return
 x.classList.toggle('late200',on)
 if(!on){for(const a of ['role','tabindex','title'])x.removeAttribute(a);return}
 x.setAttribute('role','button');x.tabIndex=0;x.title='Построить лист заново по моделям, как они сохранены. Сам CDW не меняется. У большой сборки это минуты, КОМПАС в это время занят. Обновить сам CDW: круглая стрелка рядом с «CDW»'
}
async function lateAsk200(i){
 const s=strip190,p=s.pages[i],el=s.scroll.querySelector('[data-page190="'+i+'"]'),label=el?.querySelector('.label190.late200')
 if(!label)return
 lateButton200(i,null)
 if(!stripSb190(p)){s.lateAsk200=p.pdf?drawingOf200(p):p.key;return stripFresh200(i)}
 label.textContent=stripTitle200(p)+' · перестраиваю по новой модели…'
 const id=JSON.stringify([snapshot.project,snapshot.stamp,p.r.uid,''])
 try{drawings180.set(id,await request('/sbDrawing180',{uid:p.r.uid,cdw:'',fresh:true}))}
 catch(error){const old=drawings180.get(id);if(old)drawings180.set(id,{...old,why:error.message})}
 if(el.isConnected)stripLeaders190(el,p)
}
document.addEventListener('click',e=>{
 const x=e.target.closest?.('.strip190 .label190.late200')
 if(x){e.preventDefault();e.stopImmediatePropagation();lateAsk200(+x.closest('[data-page190]').dataset.page190)}
},true)
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.label190.late200')){e.preventDefault();e.stopImmediatePropagation();lateAsk200(+e.target.closest('[data-page190]').dataset.page190)}},true)
// The strip has stopped: its page in place selects its row.
function stripSettle190(){
 const s=strip190
 // Under the picture of a model the sheets have no height: their place says nothing of what the user looks at.
 if(!s.box||s.box.hidden||s.model||!s.pages.length)return
 if(s.move200||s.even200)return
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
  s.scroll.scrollTop=top;rowShow200(i)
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
 if(!s.model){s.solidRow=p.r;solidSwitch200(s)}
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
 const now=s.pages[s.current],asked=s.force200
 if(asked?.uid===r.uid&&asked.key&&now&&stripShows200(now,asked.key))return
 if(now?.r.id===r.id&&(!now.spec||halves190?.redraw200||cursorRow40?.dataset.spw42===now.spw))return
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
// 1 is the whole sheet in the height of the view. The scale stops there on its way, up and down; from the small sheets it comes to the
// one under the mouse.
function stripZoom190(factor,e){
 const s=strip190,scroll=s.scroll
 // «Поле чертежей» (99-field200.js) has a scale of its own; past the smallest sheets the wheel comes to it.
 if(s.field200)return fieldZoom200(s,factor,e)
 if(factor<1&&s.zoom<=.25)return fieldOpen200(s)
 let zoom=Math.max(.25,Math.min(6,s.zoom*factor))
 if((s.zoom-1)*(zoom-1)<0||Math.abs(zoom-1)<.02)zoom=1
 if(zoom===s.zoom)return
 // A wheel or a click with a place: the point under the mouse stays there at any scale.
 if(e)return rowZoom200(zoom,e)
 if(s.zoom<1&&zoom===1){
  const i=s.current
  rowZoom200(zoom)
  stripGo190(i);stripTreeLater200(s.pages[i])
  return
 }
 if(s.lines200||zoom<1)return rowZoom200(zoom)
 const x=scroll.clientWidth/2,y=scroll.clientHeight/2
 const fx=(scroll.scrollLeft+x)/Math.max(1,scroll.scrollWidth),fy=(scroll.scrollTop+y)/Math.max(1,scroll.scrollHeight)
 s.zoom=zoom;scroll.style.setProperty('--z190',zoom)
 scroll.classList.toggle('zoomed200',zoom>1)
 scroll.scrollLeft=fx*scroll.scrollWidth-x;scroll.scrollTop=fy*scroll.scrollHeight-y
 stripPlaceAll190();livePlace200();actsPlace200()
}
function hideStrip190(dock,but){
 for(const s of Object.values(strips200)){
  if(s===but||!s.box||s.dock!==dock||s.box.hidden)continue
  if(s.model)dock.solid200?.show(null)
  s.box.hidden=true;s.model=false;s.box.classList.remove('model200');dock.classList.remove('modelled200')
  const other=strips200[3-s.n],taken=other.dock===dock&&other.box&&!other.box.hidden&&!other.model
  dock.querySelector('.picture36').hidden=!!taken;dock.querySelector('small').hidden=!!taken
  if(s.n===liveStrip200)liveClose200()
 }
}
// The model takes the place of the sheets: the chip «Модель», or a row that has no drawing. The bar over them stays.
function stripWire200(r){return solidPart200(r)||solidAssembly200(r)}
function stripModel200(r){
 const s=strip190
 if(s.field200||!r||data[r.id]!==r||document.body.dataset.view190)return false
 if(s.volume200&&(solidPart200(r)||solidRoot200(s,r)))return true
 if(s.sb)return !s.volume200&&stripWire200(r)&&!dockDocuments134(r).interactive
 // PDF/CDW change the preferred source for the next sheet. A model without sheets keeps its isometry.
 const bare=!hasSheet200(r)
 if(bare&&stripWire200(r))return true
 if(s.force200?.uid===r.uid)return s.force200.model
 return (!!look.stripModel200&&s.volume200!==false)||bare
}
function stripView200(r){
 strip190.solidRow=r
 const row=r,assembly=solidRoot200(strip190,r)
 if(assembly)r=assembly
 else if(strip190.sb&&!strip190.volume200&&!r?.a&&data[r?.parent]?.a)r=data[r.parent]
 const s=strip190,dock=s.dock,b=dock.querySelector('.picture36'),on=stripModel200(r),was=s.model
 s.model=on;s.bare200=on&&(s.sb?!s.volume200:!hasSheet200(r))
 s.box.classList.toggle('model200',on);dock.classList.toggle('modelled200',on);b.hidden=!on
 for(const chip of s.box.querySelectorAll('[data-look200=all],[data-look200=model]'))chip.setAttribute('aria-pressed',String(chip.dataset.look200==='all'?!look.stripOne200:s.force200&&s.force200.uid===r?.uid?s.force200.model:!!look.stripModel200))
 fileSwitch200();rowTick200()
 if(on){
  const graph=assembly&&s.force200?.uid===row.uid&&s.force200.graph?.frame===r.id&&graphVolume200()===s?s.force200.graph:null
  const wire=s.bare200&&!s.volume200&&stripWire200(r)
  dock.whole200=!!s.sb||!!graph;dock.volume200=wire?false:s.volume200;dock.instant200=s.instant200
  const id=viewKey35(r.file)+'|'+(r.emb||0)+'|'+(assembly?.uid||(wire&&r.a?r.uid:''))+'|'+s.volume200+'|'+(wire?'bare-wire':previewOptions41(r.file).style)+'|'+dark
  if(!was||s.model200!==id||!b.querySelector('img')){
   s.model200=id;b.dataset.model35=r.file||'';b.dataset.emb35=r.emb||0;b.label36=r.name;b.token36=null;b.onclick=null
   paintDock134(dock,b,r,'thumbnail',dockDocuments134(r),{pdf:null,source:null,wire},'Нет миниатюры')
  }
  if(assembly){
   const ids=graph?[graph.focus]:selected.size>1&&selected.has(row.id)?[...selected]:[row.id]
   dock.solid200?.focus(ids.includes(r.id)?[]:ids)
  }
  text130(dock.querySelector('b'),r.name||shortIndex(r)||'')
 }else if(was){dock.solid200?.show(null);b.token36=null;b.replaceChildren();stripGo190(s.current)}
 if(on||was){specLive200();window.zoneBar200?.()}
}
// «Чёрный лист»: a dark sheet with light lines. «PDF» and «CDW» have a switch each, the button shows the one in place (99-dark200.js).
function stripDark200(){
 const cdw=!!look.stripCdw200
 // Two «Просмотр» may stand side by side, one on «PDF»: each sheet is dark by its own switch.
 for(const s of Object.values(window.strips200||{1:strip190})){
  if(!s.box)continue
  const own=s===strip190?cdw:!!s.look?.[0],on=darkOn200(own),button=s.box.querySelector('[data-look200=dark]')
  button.setAttribute('aria-pressed',String(on))
  button.title='Чёрный лист со светлыми линиями, сейчас для «'+(own?'CDW':'PDF')+'». Для «'+(own?'PDF':'CDW')+'» он включается отдельно. Цвета: «Настройки» → «Чёрный лист»'
  s.box.classList.toggle('dark200',on);darkPaint200(s.box,own)
 }
 // The large window shows the CDW whatever the strip shows.
 document.body.classList.toggle('cdwDark200',darkOn200(true));darkPaint200(document.body,true)
 stripMarks200()
}
// «Разметка» of the F mode: the marks over the sheet go away and come back; the work views keep theirs.
function stripMarks200(){
 strip190.box.querySelector('[data-look200=marks]').setAttribute('aria-pressed',String(!look.cleanSheet200))
 document.body.classList.toggle('clean200',!!look.cleanSheet200)
}
function lookChip200(k){
 const s=strip190
 if(k==='edges'||k==='pale'){
  if(k==='pale')look.solidPaleEdges200=!look.solidPaleEdges200
  else look.solidEdges200=look.solidEdges200===false
  solidLines200()
  savePrefs();return
 }
 if(k==='dark'){
  const own=look.stripCdw200?'stripDark200':'paperDark200'
  if(look[own])delete look[own];else look[own]=true
  savePrefs();return stripDark200()
 }
 if(k==='marks'){
  if(look.cleanSheet200)delete look.cleanSheet200;else look.cleanSheet200=true
  savePrefs();return stripMarks200()
 }
 if(k==='dims')return dimsSwitch200()
 if(k==='rows')return marksSwitch200(!marksOn200())
 if(k==='row')return rowSet200(!rowOn200())
 if(k==='field')return s.field200?fieldClose200(s):fieldOpen200(s)
 if(k==='solid')return solidClick200(s)
 if(k==='cdw'||k==='pdf'){
  const wasVolume=s.volume200
  if(wasVolume){s.volume200=false;s.volumeRoot=null}
  if(s.model&&s.solidRow){
   // The pinned assembly can be on screen while a child row is selected.
   const row=s.sb&&wasVolume?s.dock.solid200?.row||s.solidRow:s.solidRow
   s.force200={uid:row.uid,model:false}
   if(wasVolume&&s.root)stripBuild190(s.root)
   if(s.sb||s.pages.some(p=>p.r===row)){
    stripView200(s.sb?row:s.solidRow)
    if(!s.model)stripRow190(row)
   }else if(wasVolume||s.bare200&&stripWire200(row))stripView200(row)
   syncFinds200()
  }
  if(!!look.stripCdw200===(k==='cdw'))return fileSwitch200()
  fadeArm200()
  if(k==='pdf')delete look.stripCdw200;else look.stripCdw200=true
  savePrefs()
  fileSwitch200();swapSheets200();liveSwitch200()
  return stripFresh200(s.current)
 }
 if(k==='model')delete s.volume200
 if(k==='all'){if(look.stripOne200)delete look.stripOne200;else look.stripOne200=true}
 else if(s.force200?s.force200.model:look.stripModel200)delete look.stripModel200;else look.stripModel200=true
 s.force200=null
 savePrefs()
 const r=window.apart200?.()&&data.find(x=>x.uid===s.dock.own200?.uid)||data[anchor]||s.pages[s.current]?.r||data[root.id]
 s.lastStrip=null
 if(r)turn200(s.dock,r)
}
// Called by showDock36 (14-preview.js) for the tree: true when the strip takes the place of the picture.
function dockStrip190(dock,tr,r,mode){
 if(mode!=='strip'){hideStrip190(dock);return false}
 hideDockDrawing180(dock);closeDock150(dock)
 // Two «Просмотр»: the row leads the strip it was chosen in, the other one keeps its sheet (79-two-strips200.js).
 const n=twoStrips200()&&stripOf200(halfViews190()[dock===halves190.main?'main':'other'])||1,own=!twoStrips200()||n===strip190.n||halves190.turn200===dock
 return inStrip200(n,()=>{hideStrip190(dock,strip190);return !own&&stripKeep200(dock)||dockOwnStrip200(dock,tr,r)})
}
function dockOwnStrip200(dock,tr,r){
 const moved=stripMount190(dock)
 const picture=dock.querySelector('.picture36')
 if(!strip190.model){picture.hidden=true;picture.token36=null}
 pages42(dock,picture,null)
 dock.querySelector('small').hidden=true
 strip190.box.hidden=false
 dock.row45=tr;dock.current36='strip190'
 const hold=liveHold200()&&strip190.root&&data[strip190.root.id]===strip190.root
 if(r&&data[r.id]===r&&!strip190.quiet&&!hold)strip190.one=r.uid
 const root=hold?strip190.root:r&&r.id===strip190.lastStrip&&strip190.root?strip190.root:stripRoot190(r)
 if(root)stripBuild190(root)
 // Drawn again while the strip itself selects its row (stripTree190): the row of the table is still the former one.
 if(hold){liveBack200();specLive200()}
 else if(!strip190.quiet){if(tr?.dataset?.spw42)stripSpec200(tr);else stripRow190(r);stripView200(r)}
 if(moved&&!strip190.model&&strip190.current>=0)stripGo190(strip190.current)
 return true
}
// A row chosen in another view (the sheet, the leaders, the search) brings its sheet too. «СБ» follows by pairDock190.
onSelect180((hook,row)=>strip190.sb?inStrip200(1,()=>stripFollow200(row)):stripFollow200(row))
function stripFollow200(row){
 const s=strip190
 if(s.quiet||!row||!s.box||s.box.hidden||window.apart200?.()||liveHold200())return
 clearTimeout(s.later200)
 s.one=row.uid
 if(s.force200?.uid!==row.uid)s.force200=null
 const root=stripRoot190(row)
 if(root&&(root!==s.root||stripOne200()))stripBuild190(root)
 // «СБ» of the same assembly stands in the other half: this one keeps its specification.
 const now=s.pages[s.current]
 if(!(now?.spec&&now.r.id===row.id&&s.sb!==true&&look.dock36&&Object.values(halfViews190()).includes('sb')))stripRow190(row)
 stripView200(row)
}
// Leaders on the sheets of the assembly drawings (every sheet of the СБ of an assembly): the sheet as КОМПАС prints it
// and the boxes of the position numbers come from POST /sbDrawing180 (18-sb-drawing.py, read only; cached in drawings180
// with «Интерактивный чертёж»). Until they come, and when КОМПАС is closed, the page keeps its PDF without numbers.
// The colours are those of «Интерактивный чертёж» (paintLeaders180): a manual number, a number with no line of the SPW.
function stripSb190(p){
 return !!(local&&p?.r?.a&&!p.spec&&assemblyDrawing150(snapshot.files[p.key]?.replace(/\.pdf$/i,'.cdw')||''))
}
function stripSbLabel200(i){
 const s=strip190,p=s.pages[i],el=s.scroll?.querySelector('[data-page190="'+i+'"]'),label=el?.querySelector('.label190'),error=el?.sbError200
 // In «PDF» the label says how old the PDF is (stripFresh200).
 if(!label||!p||!stripSb190(p)||!look.stripCdw200&&p.pdf)return
 const got=el.querySelector('.sbPage180')?s.leaves?.get(i)?.data:null,cdw=got?.late?lateText200(got):look.stripCdw200&&(got||el.querySelector('.sbPage180')?'из файла CDW':error?(p.pdf?'это PDF: ':'')+error:'читаю CDW…')
 if(got)renewLate200(p.pdf?drawingOf200(p):p.key,got.late)
 label.textContent=stripTitle200(p)+(cdw?' · '+cdw:'');label.classList.toggle('old200',got?.late==='late');lateButton200(i,got)
 fileLine200()
}
async function stripLeaders190(el,p){
 const s=strip190,key=JSON.stringify([snapshot.project,snapshot.stamp,p.r.uid,''])
 let result=drawings180.get(key)
 if(!result){
  try{
   result=await request('/sbDrawing180',{uid:p.r.uid,cdw:''})
   if(!result?.sheets?.length)throw Error('Нет данных о листах СБ')
  }catch(error){
   if(!el.isConnected||s.pages[+el.dataset.page190]!==p)return
   el.querySelector('.label190').title='Номера выносок недоступны · '+error.message
   el.sbError200=error.message;stripBack200(el,p)
   inStrip200(s.n,()=>stripSbLabel200(+el.dataset.page190))
   return
  }
  drawings180.set(key,result)
  if(drawings180.size>16)drawings180.delete(drawings180.keys().next().value)
 }
 if(!el.isConnected||s.pages[+el.dataset.page190]!==p)return
 if(!result.sheets?.[p.page])return stripBack200(el,p)
 const b=el.querySelector('.sheet190'),paper=b.querySelector('img')
 b.token36=null
 b.innerHTML=sheetHtml200(result,p.page,' leaf190')
 const d={data:result,sheet:result.sheets[p.page],assembly:p.r,dock:true,box:b,hl:null,selected:null,page:el}
 if(paper?.dataset.pdf39===p.key)d.paper200=paper
 leafPaper200(d,p)
 s.leaves.set(+el.dataset.page190,d);el.sbError200='';stripSbLabel200(+el.dataset.page190)
 stripPlace190(d)
 window.zonePage200?.(el)
 stripMark190(d,data[anchor])
 if(s.current===+el.dataset.page190){keysFor200(d);sbCurrent200()}
}
// The sheet keeps the proportions of the drawing inside its page, whatever the zoom.
function stripPlace190(d){
 rowSize200(d.box.closest('[data-page190]'),d.sheet.width/d.sheet.height)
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
onSelect180((hook,row)=>{if(!window.apart200?.())for(const d of sheetLeaves200())if(!d.page?.closest('.sb200'))stripMark190(d,row)})