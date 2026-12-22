// «Просмотр»: the right half becomes a narrow column (about a quarter of the screen) for looking through many drawings
// with nothing else in sight. On top the choice of the assembly (the main one or a subassembly), below a plain list of
// the drawings of the strip (42-strip190.js) with the current one lit. No columns, toolbars or «Замечания».
// The button «Просмотр» over the table or the key F switches it on and off; the assembly and the sheet stay.
// The left half always shows «Лента чертежей» in it (dockPreference134, 14-preview.js).
const view190={aside:null}
function viewMount190(){
 if(view190.aside)return
 const wrap=$('rows').closest('.split36'),aside=document.createElement('aside')
 aside.className='look190';aside.hidden=true
 aside.innerHTML='<div class="lookBar190"><select id="lookRoot190" title="Сборка: главная или подсборка · колесо переключает" aria-label="Сборка"></select><span class="lookCode190" role="group" aria-label="Номер в списке"><button type="button" data-code190="idx" title="Внутренний индекс">Внутр.</button><button type="button" data-code190="mark" title="Децимальный номер (обозначение)">Децим.</button></span><button type="button" id="lookWork190" title="Вернуться к работе · F">Работа</button></div><input type="search" id="lookFind190" class="edit" placeholder="Найти по номеру или наименованию · Ctrl+F" autocomplete="off" spellcheck="false" aria-label="Поиск чертежа"><div id="lookList190" role="listbox" aria-label="Чертежи"></div>'
 // The column stands on the right: the split is reversed (the preview on the left), so it goes first.
 wrap.prepend(aside)
 view190.aside=aside
 $('lookWork190').onclick=()=>view190Toggle(false)
 // Внутр. / Децим.: the same switch as over the column of the table (look.decimal60, toggleIndex60).
 aside.querySelector('.lookCode190').onclick=e=>{
  const b=e.target.closest('[data-code190]')
  if(!b||(b.dataset.code190==='mark')===!!look.decimal60)return
  toggleIndex60();viewRoots190();viewList190()
 }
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
 find.oninput=()=>viewFilter190()
 find.onkeydown=e=>{
  const shown=[...$('lookList190').querySelectorAll('[data-look190]:not([hidden])')]
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(find.value){find.value='';viewFilter190()}else find.blur();return}
  if(!['Enter','ArrowDown','ArrowUp'].includes(e.key)||!shown.length)return
  e.preventDefault();e.stopPropagation()
  const at=shown.findIndex(x=>x.classList.contains('active190'))
  const next=e.key==='Enter'?(at<0?0:at):e.key==='ArrowDown'?Math.min(shown.length-1,at+1):Math.max(0,at<0?0:at-1)
  const i=+shown[next].dataset.look190
  stripGo190(i);stripTree190(strip190.pages[i])
 }
 $('lookList190').onclick=e=>{
  const item=e.target.closest('[data-look190]')
  if(!item)return
  const i=+item.dataset.look190
  stripGo190(i);stripTree190(strip190.pages[i])
 }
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
 list.innerHTML=lines.length?lines.map(({i,p})=>'<button type="button" role="option" class="plain'+(p.r.a?' asm190':'')+'" data-look190="'+i+'" title="'+esc([shortIndex(p.r),p.r.mark,p.r.name].filter(Boolean).join(' · '))+'"><span>'+esc(code190(p.r))+'</span><b>'+esc(p.r.name||'')+'</b>'+(p.spec?'<small>СП</small>':'')+(p.count>1?'<small>'+p.count+' л.</small>':'')+'</button>').join(''):'<p class="muted">Чертежей нет</p>'
 const root=$('lookRoot190')
 if(root&&s.root&&root.value!==String(s.root.id))root.value=String(s.root.id)
 viewFilter190(true)
 viewMark190(s.current)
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
 if(item){item.classList.add('active190');item.setAttribute('aria-selected','true');item.scrollIntoView({block:'nearest'})}
}
function view190Toggle(on=!document.body.dataset.view190){
 if(on&&(specMode||drawingsOpen||outside||buy||inFolder111()||$('workspace').hidden||!snapshot.project))return
 viewMount190()
 const tr=$('rows').querySelector('tr.cursor40[data-id]')||$('rows').querySelector('tr.sel[data-id]')||$('rows').querySelector('tr[data-id]')
 if(on){
  document.body.dataset.view190='on';delete document.body.dataset.max190
  view190.aside.hidden=false
  if(!look.dock36){view190.dockOff=true;look.dock36=true}
 }else{
  delete document.body.dataset.view190
  view190.aside.hidden=true
  if(view190.dockOff){view190.dockOff=false;look.dock36=false}
 }
 $('look190')?.setAttribute('aria-pressed',String(on))
 const dock=docks36.get($('rows'))
 dock.hidden=!look.dock36
 // The row in place keeps its sheet: the strip is built for its branch, the list follows.
 if(tr&&!dock.hidden)showDock36($('rows'),tr,true)
 if(on){viewRoots190();viewList190()}
 requestAnimationFrame(()=>{scheduleTT?.();if(strip190.current>=0)stripGo190(strip190.current)})
}
// The button over the table, by the name of the project.
document.querySelector('#workspace .projectHeading59 h1').insertAdjacentHTML('beforebegin','<button type="button" id="look190" aria-pressed="false" title="Просмотр чертежей: лента слева, список справа · F">Просмотр</button>')
$('look190').onclick=()=>view190Toggle(true)
document.addEventListener('keydown',e=>{
 const lookOn=!!document.body.dataset.view190
 if(lookOn&&e.ctrlKey&&!e.altKey&&e.code==='KeyF'&&!$('dlg').open){e.preventDefault();e.stopImmediatePropagation();$('lookFind190').focus();$('lookFind190').select();return}
 if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.target.closest('input,textarea,select,[contenteditable]')||$('dlg').open||!pop.hidden||document.body.classList.contains('busy'))return
 if(e.code==='KeyF'&&!e.shiftKey){e.preventDefault();view190Toggle();return}
 // Ctrl+F in «Просмотр» goes to its own search, not to the search of the tree (handled before the modifiers are left out).
 if(!lookOn)return
 // In «Просмотр» the arrows go through the drawings of the strip, Esc goes back to work.
 if(e.key==='Escape'){e.preventDefault();view190Toggle(false);return}
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();e.stopImmediatePropagation()
  const i=Math.max(0,Math.min(strip190.pages.length-1,strip190.current+(e.key==='ArrowDown'?1:-1)))
  stripGo190(i);stripTree190(strip190.pages[i])
 }
},true)
