// «Просмотр»: the right half becomes a narrow column (about a quarter of the screen) for looking through many drawings
// with nothing else in sight. On top the choice of the assembly (the main one or a subassembly), below a plain list of
// the drawings of the strip (42-strip190.js) with the current one lit. No columns, toolbars or «Замечания».
// The button «Просмотр» over the table or the key F switches it on and off; the assembly and the sheet stay.
// The left half always shows «Лента чертежей» in it (dockPreference134, 14-preview.js).
const view190={aside:null,ticks:new Set(),tab:false,found:false}
function viewMount190(){
 if(view190.aside)return
 const wrap=$('rows').closest('.split36'),aside=document.createElement('aside')
 aside.className='look190';aside.hidden=true
 aside.innerHTML='<div class="lookBar190"><select id="lookRoot190" title="Сборка: главная или подсборка · колесо переключает" aria-label="Сборка"></select><span class="lookCode190" role="group" aria-label="Номер в списке"><button type="button" data-code190="idx" title="Внутренний индекс">Внутр.</button><button type="button" data-code190="mark" title="Децимальный номер (обозначение)">Децим.</button></span><button type="button" id="lookWork190" title="Вернуться к работе · F">Работа</button></div><div class="lookPdf200"><button type="button" data-pdf200="" title="Этот чертёж или спецификация в PDF · ПКМ — весь список">PDF</button><button type="button" data-pdf200="wm" title="Этот чертёж или спецификация в PDF с водяным знаком · ПКМ — весь список, текст и прозрачность">PDF + знак</button><span class="lookSay200" role="status"></span></div><label class="lookRow200" title="Листы многостраничного документа стоят рядом: ряд двигается мышкой, полосой снизу, стрелками ← →. Документы идут друг под другом"><input type="checkbox" id="lookRow200"><span>Листы документа слева направо</span></label><input type="search" id="lookFind190" class="edit" placeholder="Найти по номеру или наименованию · Ctrl+F" autocomplete="off" spellcheck="false" aria-label="Поиск чертежа"><div id="lookList190" role="listbox" aria-label="Чертежи"></div>'
 // The column stands on the right: the split is reversed (the preview on the left), so it goes first.
 wrap.prepend(aside)
 view190.aside=aside
 if(detachedF200)$('lookWork190').textContent='Закрыть'
 $('lookWork190').onclick=()=>view190Toggle(false)
 // Внутр. / Децим.: the same switch as over the column of the table (look.decimal60, toggleIndex60).
 aside.querySelector('.lookCode190').onclick=e=>{
  const b=e.target.closest('[data-code190]')
  if(!b||(b.dataset.code190==='mark')===!!look.decimal60)return
  toggleIndex60();viewRoots190();viewList190()
 }
 const pdf=aside.querySelector('.lookPdf200')
 pdf.onclick=e=>{
  const b=e.target.closest('[data-pdf200]')
  if(b)lookExport200(lookTicked200().length?lookTicked200():[strip190.pages[strip190.current]],!!b.dataset.pdf200)
  else if(e.target.closest('[data-folder200]'))showLookPdf200()
 }
 pdf.oncontextmenu=e=>{
  const b=e.target.closest('[data-pdf200]')
  if(!b)return
  const wm=!!b.dataset.pdf200,name=wm?'PDF + знак':'PDF',list=lookListed200(),ticked=lookTicked200()
  openMenu(e,name,[...(ticked.length?[[name+' · отмеченные · '+ticked.length,()=>lookExport200(ticked,wm)]]:[]),[name+' · этот документ',()=>lookExport200([strip190.pages[strip190.current]],wm)],[name+' · весь список · '+list.length,()=>lookExport200(list,wm),!list.length],null,['Отметить весь список',()=>{for(const p of list)view190.ticks.add(p.key);lookTicks200()},!list.length],['Снять отметки',()=>{view190.ticks.clear();lookTicks200()},!ticked.length],...(wm?[null,['Водяной знак…',()=>watermark43(e)]]:[])])
 }
 $('lookRow200').onchange=e=>rowSet200(e.target.checked)
 const root=$('lookRoot190')
 root.onchange=()=>{
  const r=data[+root.value]
  if(!r||!strip190.box)return
  strip190.lastStrip=null
  stripBuild190(r);stripGo190(0);stripTree190(strip190.pages[0])
 }
 root.addEventListener('wheel',e=>{
  if(!e.deltaY||root.options.length<2)return
  e.preventDefault()
  const next=Math.max(0,Math.min(root.options.length-1,root.selectedIndex+Math.sign(e.deltaY)))
  if(next!==root.selectedIndex){root.selectedIndex=next;root.onchange()}
 },{passive:false})
 // Search: the list narrows to the drawings whose numbers or name hold the text; Enter and the arrows go through them.
 const find=$('lookFind190')
 find.oninput=()=>{view190.found=false;viewFilter190()}
 find.onkeydown=e=>{
  const shown=[...$('lookList190').querySelectorAll('[data-look190]:not([hidden])')]
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(find.value){find.value='';viewFilter190()}else find.blur();return}
  if(!['Enter','ArrowDown','ArrowUp'].includes(e.key)||!shown.length)return
  e.preventDefault();e.stopPropagation()
  view190.found=true
  const at=shown.findIndex(x=>x.classList.contains('active190'))
  const next=e.key==='Enter'?(at<0?0:at):e.key==='ArrowDown'?Math.min(shown.length-1,at+1):Math.max(0,at<0?0:at-1)
  const i=+shown[next].dataset.look190
  stripGo190(i);stripTree190(strip190.pages[i])
 }
 // Shift+click chooses lines, not letters.
 $('lookList190').onmousedown=e=>{if(e.shiftKey)e.preventDefault()}
 $('lookList190').onclick=e=>{
  const item=e.target.closest('[data-look190]')
  if(!item)return
  const i=+item.dataset.look190
  if(e.shiftKey)return lookRange200(item)
  if(e.target.closest('.tick200')||e.ctrlKey)return lookTick200(i)
  stripGo190(i);stripTree190(strip190.pages[i])
 }
}
// The ticks of the list: Space puts one on the document in place, a click on the box (or Ctrl+click on the line) on its own.
// Shift+click makes all the lines from the last one touched (view190.last, its key) the same as the clicked one becomes; the lines hidden
// by the search are left out. Shift+↑ ↓ ticks the documents it goes over. «PDF» makes the ticked ones.
const lookShown200=()=>[...$('lookList190').querySelectorAll('[data-look190]:not([hidden])')]
const lookKey200=item=>strip190.pages[+item.dataset.look190]?.key
function lookRange200(item){
 const list=lookShown200(),to=list.indexOf(item),from=list.findIndex(x=>lookKey200(x)===view190.last),on=!view190.ticks.has(lookKey200(item))
 for(const x of list.slice(from<0?to:Math.min(from,to),Math.max(from,to)+1))view190.ticks[on?'add':'delete'](lookKey200(x))
 view190.last=lookKey200(item)
 lookTicks200()
}
function lookWalk200(step){
 const list=lookShown200(),at=list.findIndex(x=>x.classList.contains('active190')),next=list[at+step]
 if(at<0)return
 view190.ticks.add(lookKey200(list[at]))
 if(next){
  view190.ticks.add(lookKey200(next))
  const i=+next.dataset.look190
  stripGo190(i);stripTree190(strip190.pages[i])
 }
 lookTicks200()
}
function lookTick200(i){
 const p=strip190.pages[i]
 if(!p)return
 view190.last=p.key
 if(!view190.ticks.delete(p.key))view190.ticks.add(p.key)
 lookTicks200()
}
function lookTicked200(){return [...new Map(strip190.pages.filter(p=>p.page===0&&view190.ticks.has(p.key)).map(p=>[p.key,p])).values()]}
function lookTicks200(){
 for(const b of $('lookList190').querySelectorAll('[data-look190]')){
  const on=view190.ticks.has(strip190.pages[+b.dataset.look190]?.key)
  b.classList.toggle('ticked200',on);b.querySelector('.tick200').innerHTML=on?icon('mCheck200'):''
 }
 const n=lookTicked200().length
 for(const b of view190.aside.querySelectorAll('[data-pdf200]'))b.textContent=(b.dataset.pdf200?'PDF + знак':'PDF')+(n?' · '+n:'')
}
// «PDF» and «PDF + знак» from here: the same export as on the toolbar (export42, 17-export.js), for the sheet in place or
// for the documents left in the list by the search. «Просмотр» stays open; the new PDF takes the place of the old picture.
function lookListed200(){
 return [...$('lookList190').querySelectorAll('[data-look190]:not([hidden])')].map(x=>strip190.pages[+x.dataset.look190]).filter(Boolean)
}
// The drawings and the specifications of some pages. A PDF that is a specification stands for its SPW.
function lookScope200(pages){
 const scope={ids:[],drawKeys:[],specs:[]},ids=new Set(),draws=new Set(),specs=new Set()
 const stem=key=>baseName77(snapshot.files[key]||'').replace(/\.[^.]+$/,'').toLowerCase()
 for(const p of pages){
  if(!p)continue
  const spw=p.spec?p.spw:specPage200(p)?.spw
  if(spw){specs.add(spw);continue}
  // The page of a PDF: its drawing has the same name, otherwise it is the first drawing of the component.
  const docs=(p.r.docs||[]).filter(key=>/\.cdw$/i.test(snapshot.files[key]||''))
  const key=docs.includes(p.key)?p.key:docs.find(k=>stem(k)===stem(p.key))||docs[0]
  if(!key)continue
  draws.add(key)
  for(const r of data)if(r.docs?.includes(key))ids.add(r.uid)
 }
 scope.ids=[...ids];scope.drawKeys=[...draws];scope.specs=[...specs]
 return scope
}
function lookExport200(pages,wm){
 const scope=lookScope200(pages)
 if(!scope.drawKeys.length&&!scope.specs.length)return modal('PDF','<p>У этого листа нет файла чертежа или спецификации.</p>')
 view190.aside.querySelector('.lookSay200').textContent='Делаю PDF…'
 view190.sent=null;view190.page=strip190.pages[strip190.current]
 export42(true,wm,scope)
}
function lookDone200(res,wm){
 view190.sent=res.done.length?res:null
 view190.aside.querySelector('.lookSay200').innerHTML=res.done.length?'Готово · '+res.done.length+' <button type="button" class="plain" data-folder200 title="Показать новые файлы в «Папке проекта»">Показать</button>':'PDF не сделан'
 if(wm||!strip190.root)return
 // A drawing that had no PDF gets its sheets. The table was drawn anew on the way: the sheet of the button comes back.
 const p=view190.page
 stripBuild190(strip190.root)
 const same=x=>x.r.id===p.r.id&&!!x.spec===!!p.spec&&x.page===p.page
 let at=p?strip190.pages.findIndex(x=>x.key===p.key&&same(x)):-1
 if(p&&at<0)at=strip190.pages.findIndex(same)
 if(at>=0){stripGo190(at);stripTree190(strip190.pages[at])}
}
async function showLookPdf200(){
 const res=view190.sent
 if(!res)return
 if(!detachedF200)view190Toggle(false)
 await showNew130(res.folder,res.done)
}
// The assemblies with drawings, the main one first, indented by depth.
function viewRoots190(){
 const root=$('lookRoot190')
 if(!root)return
 const list=data.filter(r=>r.a&&!r.excluded&&branchHasDrawings190(r))
 root.innerHTML=list.map(r=>'<option value="'+r.id+'">'+'　'.repeat(modelDepth64(r))+esc([code190(r),r.name].filter(Boolean).join(' · '))+'</option>').join('')
 if(strip190.root)root.value=String(strip190.root.id)
}
function branchHasDrawings190(r){
 const ids=branchIds60(r.id)
 return data.some(x=>ids.has(x.id)&&((x.pdf||[]).some(key=>snapshot.files[key])||(x.docs||[]).some(key=>/\.cdw$/i.test(snapshot.files[key]||''))))
}
// The number of a line: the internal index or the decimal number (Обозначение), as the table shows it.
function code190(r,decimal=look.decimal60){return decimal?r.mark||'—':shortIndex(r)||r.mark||''}
// The list of the drawings: one line for each drawing, however many sheets it has. Called when the strip is built.
function viewList190(){
 const list=$('lookList190')
 if(!list||!document.body.dataset.view190)return
 const s=strip190,lines=[]
 s.pages.forEach((p,i)=>{if(p.page===0)lines.push({i,p})})
 list.innerHTML=lines.length?lines.map(({i,p})=>'<button type="button" role="option" class="plain'+(p.r.a?' asm190':'')+'" data-look190="'+i+'" title="'+esc([shortIndex(p.r),p.r.mark,p.r.name].filter(Boolean).join(' · '))+'"><i class="tick200" title="Отметить · Пробел&#10;Shift + щелчок — от прошлой строки до этой"></i><span>'+esc(code190(p.r))+'</span><b>'+esc(p.r.name||'')+'</b>'+(p.spec?'<small>СП</small>':'')+(p.count>1?'<small>'+p.count+' л.</small>':'')+'</button>').join(''):'<p class="muted">Чертежей нет</p>'
 const root=$('lookRoot190')
 if(root&&s.root&&root.value!==String(s.root.id))root.value=String(s.root.id)
 viewFilter190(true)
 viewMark190(s.current)
 lookTicks200()
 for(const b of view190.aside?.querySelectorAll('[data-code190]')||[])b.setAttribute('aria-pressed',String((b.dataset.code190==='mark')===!!look.decimal60))
}
// The text of the search, without spaces, dots and case, is looked for in the internal index, the decimal number,
// the name of the file and the name: «0910» finds АШСД.09.10.00.
const seek190=v=>String(v||'').toLowerCase().replace(/[\s.,_\-–—]+/g,'')
function viewFilter190(quiet){
 const list=$('lookList190'),q=seek190($('lookFind190')?.value)
 if(!list)return
 let n=0
 for(const item of list.querySelectorAll('[data-look190]')){
  const r=strip190.pages[+item.dataset.look190]?.r
  const hit=!q||!!r&&[shortIndex(r),r.mark,r.idx,r.name].some(v=>seek190(v).includes(q))
  item.hidden=!hit;if(hit)n++
 }
 let none=list.querySelector('.none190')
 if(q&&!n){if(!none)list.insertAdjacentHTML('beforeend','<p class="muted none190">Не найдено</p>')}else none?.remove()
 // The first drawing found is put in place at once, so the number typed is enough.
 if(!quiet&&q&&n){const cur=list.querySelector('.active190:not([hidden])');if(!cur){const i=+list.querySelector('[data-look190]:not([hidden])').dataset.look190;stripGo190(i);stripTree190(strip190.pages[i])}}
}
// The drawing of the sheet in place is lit and brought into view.
function viewMark190(i){
 const list=$('lookList190')
 if(!list||!document.body.dataset.view190)return
 const items=[...list.querySelectorAll('[data-look190]')]
 const key=strip190.pages[i]?.key
 const item=items.filter(x=>+x.dataset.look190<=i).at(-1)
 if(item&&strip190.pages[+item.dataset.look190]?.key!==key){list.querySelector('.active190')?.classList.remove('active190');return}
 list.querySelector('.active190')?.classList.remove('active190')
 if(key!==view190.at){view190.at=view190.last=key}
 if(item){item.classList.add('active190');item.setAttribute('aria-selected','true');item.scrollIntoView({block:'nearest'})}
}
function view190Toggle(on=!document.body.dataset.view190){
 if(on&&(specMode||drawingsOpen||outside||buy||inFolder111()||$('workspace').hidden||!snapshot.project))return
 if(!on&&detachedF200)return request('/mini200',{action:'closeViewer',sid:snapshot.project}).catch(e=>noteStatus(e.message))
 viewMount190()
 let tr=$('rows').querySelector('tr.cursor40[data-id]')||$('rows').querySelector('tr.sel[data-id]')||$('rows').querySelector('tr[data-id]')
 if(on){
  // The strip of the left half is the one that is looked through.
  if(twoStrips200()){activeStrip200=stripOf200(halfViews190().main);setStrip200(activeStrip200)}
  const now=twoStrips200()&&strip190.pages[strip190.current]?.r
  if(now)tr=$('rows').querySelector('tr[data-id="'+now.id+'"]')||{dataset:{id:String(now.id)}}
  if(nativeClient&&!detachedF200){
   try{localStorage.okbspF200='1'}catch{}
   return request('/mini200',{action:'viewer',sid:snapshot.project,row:Number(tr?.dataset.id)||0,stamp:snapshot.stamp}).catch(e=>noteStatus(e.message))
  }
  document.body.dataset.view190='on';delete document.body.dataset.max190
  if(!twoStrips200()){activeStrip200=1;setStrip200(1)}
  view190.aside.hidden=false
  if(!look.dock36){view190.dockOff=true;look.dock36=true}
 }else{
  delete document.body.dataset.view190
  view190.aside.hidden=true
  settleStrips200()
  if(view190.dockOff){view190.dockOff=false;look.dock36=false}
 }
 $('look190')?.setAttribute('aria-pressed',String(on))
 rowSync200()
 const dock=docks36.get($('rows'))
 dock.hidden=!look.dock36
 // The row in place keeps its sheet: the strip is built for its branch, the list follows.
 if(tr&&!dock.hidden)showDock36($('rows'),tr,true)
 if(on){viewRoots190();viewList190()}
 requestAnimationFrame(()=>{scheduleTT?.();if(strip190.current>=0)stripGo190(strip190.current)})
}
// Who uses F gets its window made in advance, unseen, a little after the start (28-mini.py).
function warmViewer200(){
 if(!nativeClient||!localStorage.okbspF200)return
 setTimeout(()=>{if(snapshot?.project)request('/mini200',{action:'warm',sid:snapshot.project,quiet:true}).catch(()=>{})},5000)
}
// The button over the table, by the name of the project.
document.querySelector('#workspace .projectHeading59 h1').insertAdjacentHTML('beforebegin','<button type="button" id="look190" aria-pressed="false" title="Просмотр чертежей: лента слева, список справа · F">Просмотр</button>')
$('look190').onclick=()=>view190Toggle(true)
// Whether the focus was brought by Tab. «:focus-visible» does not tell: any key pressed after a click makes the clicked button match it.
document.addEventListener('pointerdown',()=>{view190.tab=false;view190.found=false},true)
document.addEventListener('keydown',e=>{if(e.key==='Tab')view190.tab=true},true)
// Space in «Просмотр» ticks the document in place wherever the mouse clicked last: the sheet, a button, a box, the choice of the assembly.
// It stays with a text being typed (in the search until Enter or an arrow has chosen a drawing) and with a control reached by Tab.
function lookSpace200(e){
 if(e.code!=='Space'||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||$('dlg').open||!pop.hidden||locked200())return false
 const t=e.target
 if(t.id==='lookFind190')return view190.found
 if(t.closest('input:not([type=checkbox]),textarea,[contenteditable]'))return false
 return !view190.tab||!t.closest('button,input,select,summary,[role=button]')||!!t.closest('#lookList190')
}
document.addEventListener('keydown',e=>{
 const lookOn=!!document.body.dataset.view190
 if(lookOn&&lookSpace200(e)){
  e.preventDefault();e.stopImmediatePropagation()
  if(!e.repeat){lookTick200(strip190.current);view190.held=e.target}
  return
 }
 if(lookOn&&e.ctrlKey&&!e.altKey&&e.code==='KeyF'&&!$('dlg').open){e.preventDefault();e.stopImmediatePropagation();$('lookFind190').focus();$('lookFind190').select();return}
 if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.target.closest('input,textarea,select,[contenteditable]')||$('dlg').open||!pop.hidden||locked200())return
 if(e.code==='KeyF'&&!e.shiftKey){e.preventDefault();if(!e.repeat)view190Toggle();return}
 // Ctrl+F in «Просмотр» goes to its own search, not to the search of the tree (handled before the modifiers are left out).
 if(!lookOn)return
 // In «Просмотр» the arrows go through the drawings of the strip, Esc goes back to work.
 if(e.key==='Escape'){e.preventDefault();view190Toggle(false);return}
 if(e.shiftKey&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();e.stopImmediatePropagation();return lookWalk200(e.key==='ArrowDown'?1:-1)}
 if(strip190.lines200&&/^Arrow/.test(e.key)){e.preventDefault();e.stopImmediatePropagation();return rowKey200(e.key)}
 const next=e.key==='ArrowDown'
 if(next||e.key==='ArrowUp'){
  e.preventDefault();e.stopImmediatePropagation()
  const i=Math.max(0,Math.min(strip190.pages.length-1,strip190.current+(next?1:-1)))
  stripGo190(i);stripTree190(strip190.pages[i])
 }
},true)
// A button is pressed when Space is let go: not the one that has only given its Space to the tick.
document.addEventListener('keyup',e=>{if(e.code==='Space'&&view190.held){view190.held=null;e.preventDefault();e.stopImmediatePropagation()}},true)
