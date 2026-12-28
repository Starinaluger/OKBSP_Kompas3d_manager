function pages42(dock,b,key){
 dock.querySelector('.pages42')?.remove();dock.classList.remove('turn200')
 let count=key&&snapshot.pdfFormats?.[key]?.trim().split(/\s+/).length
 if(!key)return
 count=count||1
 let n=0,p=document.createElement('div')
 p.count=count;p.dataset.count=count;dock.classList.toggle('turn200',count>1)
 p.className='pages42 line';p.innerHTML='<button>←</button><span></span><button>→</button>'
 dock.append(p)
 function update(){
  p.firstChild.disabled=n===0;p.lastChild.disabled=n===count-1
  p.dataset.page=n
  p.children[1].textContent=(n+1)+' / '+count
 }
 p.turn=(d,wrap=false)=>{
 if(count===1||(!wrap&&(n+d<0||n+d>=count)))return
 n=(n+d+count)%count;update()
 display36(b,key,0,previewUrl37(key)+'&hq=1&page='+n,1,true)}
 p.firstChild.onclick=()=>p.turn(-1);p.lastChild.onclick=()=>p.turn(1);update()
}
function specs42(){
 const boxes=[...$('specRows').querySelectorAll('[data-sp42]')],all=$('all42')
 if(!all)return
 all.disabled=!boxes.length
 function sync(){
 let n=boxes.filter(b=>b.checked).length;all.checked=!!n&&n===boxes.length;all.indeterminate=n>0&&n<boxes.length
 boxes.forEach(b=>b.closest('tr').classList.toggle('sel',b.checked))
 }
 all.onchange=()=>{boxes.forEach(b=>b.checked=all.checked);sync()}
 boxes.forEach(b=>b.onchange=()=>{for(let x of boxes)if(x.value===b.value)x.checked=b.checked;sync()})
 sync()
}
// The new PDFs of an export (its answer) take their places in the open project.
async function exported200(res){
 const state=await request('/state')
 if(state.stamp!==snapshot.stamp)return
 snapshot.files=state.files;snapshot.archive200=state.archive200;snapshot.pdfFormats=res.pdfFormats;snapshot.specPdf=res.specPdf
 for(const r of state.rows)if(initial[r.id]?.uid===r.uid){initial[r.id].pdf=r.pdf;data[r.id].pdf=r.pdf}
 render()
 if(drawShown200())$('dwBody').refresh42?.(res.links42)
 freshPdf200(res.done)
}
// After an export the halves, the strip and the preview show the new sheets at once; the PDFs that were not exported keep
// their pictures.
function freshPdf200(done){
 const names=new Set(done.map(p=>p.split(/[\\/]/).pop().toLowerCase()).filter(n=>n.endsWith('.pdf')))
 if(!names.size)return
 for(const [key,file] of Object.entries(snapshot.files))if(names.has(String(file).split(/[\\/]/).pop().toLowerCase()))pdfFresh200.set(key,(pdfFresh200.get(key)||0)+1)
 for(const strip of Object.values(strips200))for(const el of strip.scroll?.querySelectorAll('[data-page190]')||[]){
  const p=strip.pages[+el.dataset.page190]
  if(!p||p.pdf&&!pdfFresh200.has(p.key))continue
  el.painted190=false;strip.seen.unobserve(el);strip.seen.observe(el)
 }
 for(const dock of [...docks36.values(),halves190?.dock2])if(dock)dock.current36=null
 if(look.dock36&&halves190?.main.offsetWidth)pairShow190()
}
// The lines of the tree at each row (04-render.js): the line of a specification stands among the components of its assembly.
var rails42=new Map()
// «Спецификации» is the only chip (or the counter «СП» is pressed): the table is a list of specifications, without the assemblies.
function onlySpecs200(){return structureSpw200()&&!out182&&(!!filters.quick?.has(7)||chipsOn200(filters.chips182).length===1&&filters.chips182.has('Спецификации'))}
// part: only the rows of one branch were drawn anew (patchBranch200, 04-render.js); of the assemblies over it the lines of the tree go through it.
function mainSpecs42(fold,part=null){
 const only=onlySpecs200()
 if(!structureSpw200()||!layer200('rows42')&&!only||filters.chips182?.has('не:Спецификации'))return
 const nodes=[...$('rows').querySelectorAll('tr[data-id]')]
 for(let [i,tr] of nodes.entries()){
 let r=data[+tr.dataset.id]
 const over=!!r&&!!part&&!part.has(r.id)
 if(over&&!part.over.has(r.id))continue
 if(!r?.spw?.length||(!flat&&!only&&fold.has(r.id))||tr.classList.contains('context'))continue
 let before=tr.nextElementSibling,last=true
 if(!flat&&!only){
 let j=i+1
 for(;j<nodes.length&&+nodes[j].dataset.depth>+tr.dataset.depth;j++){
 let c=data[+nodes[j].dataset.id]
 if(c.parent===r.id&&groupOrder.indexOf(c.type)>groupOrder.indexOf('Спецификация'))break
 }
 before=nodes[j]||null
 last=!(before&&data[+before.dataset.id].parent===r.id)
 if(last){
 const at=(rails42.get(r.id)||[]).length
 for(let k=i+1;k<j;k++){const rail=nodes[k].querySelectorAll('.branch>.rail')[at];rail?.classList.remove('last');if(!rail?.matches('.joint'))rail?.classList.add('lineage')}
 }
 }
 if(over)continue
 const keys42=r.spw.filter(key=>snapshot.files[key])
 for(let key of keys42){
 let el=document.createElement('tr'),file=snapshot.files[key]
 if(!file)continue
 el.dataset.spw42=key
 el.dataset.owner42=r.id
el.dataset.font='spec'
 if(!look.rowsOpen80)el.classList.add('compactSpec130')
 if(only)el.classList.add('onlySpec200')
 if(tr.classList.contains('eyeOff200'))el.classList.add('specOff200')
  let vals={idx:'<div class="branch branchText200'+(flat||only?'':' branchSlot200')+'">'+(flat||only?'':railMarkup64([...rails42.get(r.id)||[],last&&key===keys42.at(-1)])+'<i class="treeSlot64" aria-hidden="true"></i>')+'<button type="button" class="plain open modelSlot64" data-specgraph200 data-type200="spec" title="Спецификация · граф рядом · правая кнопка — граф в окне, карточка" aria-label="Граф спецификации">'+typeIcon200('spec')+'</button><span class="indexText63"><span class="specWord200">Спецификация</span><span class="indexCode63">'+shortCode200(esc(look.decimal60?r.mark||'—':shortIndex(r)))+'</span>'+(only&&r.name?'<span class="indexName63">'+esc(r.name)+'</span>':'')+'</span></div>',name:esc(file.split('\\').pop()),mark:esc(r.mark),type:badge64('spec'),docs:specLinks200(key,showsSpecs110()),pdf:specPdf43(snapshot.specPdf?.[key]),parentName:esc(r.name),arch200:'<span data-archspw200="'+esc(key)+'">'+archHtml200([key])+'</span>',first200:'<button class="plain" data-first200="'+esc(key)+'" title="Открыть карточку спецификации">'+esc(firsts200.map.get(key)||'—')+'</button>'}
 el.innerHTML='<td class="center"><input type="checkbox" data-sp42 value="'+esc(key)+'"></td>'+visibleCols().map(k=>'<td>'+(vals[k]||'')+'</td>').join('')
 if(snapshot.external44?.[key])el.querySelector('td:nth-child(2)').insertAdjacentHTML('beforeend',external44(key));el.title=baseName77(file);el.onclick=e=>{e.stopPropagation();if(e.target.closest('[data-sheet150]'))sheetButton150(el);else if(e.target.closest('[data-specgraph200]'))local?showSpecGraph200(key):specCard170(key);else if(e.target.closest('[data-first200]'))specCard170(key);else if(e.target.closest('[data-pdf33]'))openFile(snapshot.specPdf[key]);else if(e.target.closest('button'))openFile(key)}
 const box=el.querySelector('[data-sp42]')
 box.onchange=()=>{markSpec200(key,box.checked);sync()}
 el.ondblclick=e=>{e.stopPropagation();if(!e.target.closest('button,input'))specCard170(key)}
 $('rows').insertBefore(el,before)
 }
 }
 if(only)for(const tr of nodes)tr.remove()
}
// draws: the table of the drawings is asked, not the tree (a half may ask while the other one is active).
function scope42(all,draws=drawingsOpen){
 if(outside)return {ids:[],specs:[],drawKeys:[],outsideIds:eligible().filter(x=>all||x.checked).map(x=>x.value)}
 let docs,sp,rs
 let keys=id=>[...$(id).querySelectorAll('[data-sp42]'+(all?'':':checked'))].map(b=>b.value)
 if(draws){
 docs=$('dwBody').scope42?.(all)||[]
 rs=data.filter(r=>r.docs?.some(k=>docs.includes(k)))
 }else if(specMode){
 sp=keys('specRows');rs=data.filter(r=>r.spw?.some(k=>sp.includes(k)))
 }else{
 rs=shown.map(x=>x.r).filter(r=>!r.excluded&&(all||selected.has(r.id)))
 sp=keys('rows').concat(rs.flatMap(r=>r.spw||[]).filter(k=>all||specChoice200.get(selected)?.get(k)!==false))
 }
 return {ids:rs.map(r=>r.uid),specs:[...new Set(sp||rs.flatMap(r=>r.spw||[]))],drawKeys:[...new Set(docs||rs.flatMap(r=>r.docs||[]))]}
}
function export42(quick=false,wm=false,preview=null){
 if(buy)return
 // all200: what the half shows besides (99-half-export200.js); null: one object, there is nothing to choose from.
 const single=preview?.all200===null
 let one=preview||scope42(false),many=single?one:preview?.all200||scope42(true),has=one.ids.length||one.specs.length||one.outsideIds?.length
 if(wm&&!preview&&!has&&!outside){
 let dock=docks36.get($(drawingsOpen?'dwBody':specMode?'specRows':'rows'))
 if(dock&&!dock.hidden)preview=scopePreview46(dock.row45)
 if(preview)one=preview
 }
 if(preview&&preview.all200===undefined&&!one.ids.length&&!one.specs.length)return modal('PDF','Нет чертежа для этой строки')
 function run(s,draw,spec,part,asm){
 let formats=[],stepTypes=[]
 if(part)stepTypes.push('part')
 if(asm)stepTypes.push('assembly')
 if(stepTypes.length)formats.push('step')
 if(draw)formats.push('pdf')
 let payload={...s,all200:undefined,export43:look.export43||{},outName77:{sep:look.outSep77??' - ',name:look.outName77!==false,format:look.outFormat200!==false},outsideSpec:spec,specs:spec?s.specs:[],formats,stepTypes,watermark:wm?(look.water42||{text:'ОБРАЗЕЦ',opacity:12}):null,stay130:true}
 if(!(s.outsideIds?.length&&(draw||spec||stepTypes.length))&&!payload.specs.length&&!(draw&&s.drawKeys.length)&&(!stepTypes.length||!s.ids.length)){
 if(quick)modal('PDF','Выберите строки с документами.')
 else $('error').textContent='Выберите формат и подходящие строки'
 return false
 }
 const go200=()=>setTimeout(()=>task('Экспорт…',async()=>{
 let res=await request('/export',payload)
 if(res.done.length&&!wm&&!s.outsideIds){if(spec&&!res.skipped.length)for(const k of s.specs)live200.stale.delete(k);await exported200(res)}
 $('msg').textContent='Экспортировано '+res.done.length+' · В архиве '+(res.archive?.length||0)
 // Every export ends in «Папка проекта» with the new files chosen, as STEP does.
 // «Просмотр» (F) stays where it is and tells the result over its list (43-view190.js).
 if(document.body.dataset.view190)lookDone200(res,wm)
 else if(res.done.length)await showNew130(res.folder,res.done)
 if(res.skipped.length||!res.done.length)modal('Экспортировано · '+res.done.length,'<div class="review">'+(res.skipped.map(x=>'<p>'+esc(x)+'</p>').join('')||'Подходящих файлов нет')+'</div>')
 }),0)
 // What is typed on a sheet but not written into its SPW would be missing in the PDF.
 releaseAsk200(draw?s.drawKeys||[]:[],payload.specs,()=>{
 const typed=payload.outsideSpec?stampDrafts200().filter(x=>payload.specs.includes(x.spw)):[]
 if(typed.length)setTimeout(()=>askStamps200(typed,go200),0);else go200()
 })
 }
 if(quick)return preview?run(one,!!one.drawKeys.length,!!one.specs.length,false,false):run(one,!specMode,!drawingsOpen,false,false)
 modal('Экспорт файлов','<div'+(single?' hidden':'')+'><label class="option"><input type="radio" name="scope" id="one42" '+(has?'checked':'disabled')+'>Выделенные</label><label class="option"><input type="radio" name="scope" '+(has?'':'checked')+'>Все видимые</label><hr></div>'+['PDF из чертежей','PDF из спецификаций','STEP из деталей','STEP из сборок'].map((x,i)=>'<label class="option"><input type="checkbox" id="format42'+i+'" '+((!specMode&&!drawingsOpen||i===(specMode?1:0))?'checked':'')+'>'+x+'</label>').join('')+'<p>Папки экспорта · '+esc(Object.values(paths43()).join(' · '))+' . ПКМ по кнопке экспорта — настройки. Прежние версии → Old.</p>',()=>run($('one42').checked?one:many,...[0,1,2,3].map(i=>$('format42'+i).checked)),'Экспортировать')
}
$('drawingTab').closest('nav').insertAdjacentHTML('afterend','<nav id="move42"></nav><nav id="actions42"><button id="quick42" title="Выделенные в PDF · Shift+Enter">PDF</button><button id="water42" title="PDF с водяным знаком · ПКМ — текст и прозрачность">PDF + знак</button><button id="step130" title="Выделенные детали и сборки в STEP — сразу, без окна. Потом папка STEP в «Папке проекта», новые файлы выделены">STEP</button><button id="formats42">Экспорт</button></nav>')
$('settings').before($('move42'))
// The sides of the two halves are fixed (41-halves190.js): the button «⇄» that swapped them is gone.
$('quick42').onclick=()=>export42(true)
$('formats42').onclick=$('export').onclick=()=>export42()
$('water42').onclick=()=>export42(true,true)
$('step130').onclick=()=>step130()
// «STEP»: the chosen parts and assemblies to STEP without questions, then their folder in «Папка проекта» with the new files chosen.
// stay130: the server does not open the Explorer of Windows, our own explorer shows the files.
function step130(s=scope42(false)){
 if(buy)return
 if(!s.ids.length)return modal('STEP','Выделите детали или сборки.')
 setTimeout(()=>task('Экспорт STEP…',async()=>{
  const res=await request('/export',{...s,specs:[],outsideSpec:false,export43:look.export43||{},outName77:{sep:look.outSep77??' - ',name:look.outName77!==false,format:look.outFormat200!==false},formats:['step'],stepTypes:['part','assembly'],watermark:null,stay130:true})
  $('msg').textContent='STEP · '+res.done.length+(res.skipped.length?' · пропущено '+res.skipped.length:'')
  if(res.done.length)await showNew130(res.folder,res.done)
  if(res.skipped.length||!res.done.length)modal('STEP · '+res.done.length,'<div class="review">'+(res.skipped.map(x=>'<p>'+esc(x)+'</p>').join('')||'Подходящих файлов нет')+'</div>')
 }),0)
}
// New files in «Папка проекта»: the folder of the first one, all of them chosen, the first on the top line.
// The explorer comes in a window of its own (97-view-window200.js): the halves keep what the user works with. One that already stands
// in a half is used there.
function filesWin200(){
 if(free111||window.small200||!halves190||document.body.dataset.view190)return
 if(outside||specMode||buy)$('tree').click()
 if(halves190.split.offsetWidth&&hostOf200('files')in{'':1,win:1})openViewWin200('files')
}
async function showNew130(folder,done){
 const abs=done.map(p=>folder+'\\'+p)
 filesWin200()
 await revealFile111(abs[0])
 const here=new Set(files111.items.map(x=>x.path)),rel=abs.map(p=>relPath111(p)?.path).filter(p=>here.has(p))
 if(!rel.length)return
 files111.sel=new Set(rel);files111.anchor=files111.cursor=rel[0]
 markFiles111()
 toTop111([...$('fileList111').querySelectorAll('[data-file]')].find(el=>files111.sel.has(el.dataset.file))?.dataset.file||rel[0])
}
function watermark43(e){
 e.preventDefault()
 let v=look.water42||{text:'ОБРАЗЕЦ',opacity:12}
 modal('Водяной знак · 45°','<input class="edit" id="wt42" maxlength="90" value="'+esc(v.text)+'"><p>Прозрачность <output id="wo42"></output></p><input type="range" min="40" max="97" id="wa42" value="'+(100-v.opacity)+'">',()=>{
 let text=$('wt42').value.trim();if(!text){$('error').textContent='Введите надпись';return false}
 look.water42={text,opacity:100-$('wa42').value};savePrefs()
 })
 $('wa42').oninput=()=>$('wo42').value=$('wa42').value+'%';$('wa42').oninput()
}
document.addEventListener('keydown',e=>{
 if($('dlg').open||e.target.closest('textarea,input:not([type=checkbox]),select,[contenteditable=true]'))return
 if(document.body.classList.contains('busy')||!pop.hidden)return
 if(e.shiftKey&&e.key==='Enter'&&!buy){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)export42(true);return}
 let p
 if(!e.shiftKey&&!e.ctrlKey&&!e.altKey&&['ArrowRight','ArrowLeft'].includes(e.key))for(p of document.querySelectorAll('.pages42'))if(p.offsetWidth){e.preventDefault();e.stopImmediatePropagation();p.turn(e.key==='ArrowRight'?1:-1);break}
},true)


if(!look.initial45){look.dock36=true;look.hoverPdf=true;look.initial45=true}
if(look.hoverPdf===undefined)look.hoverPdf=true
if(!look.layers42){hidden.delete('layer');look.layers42=true}
function folder43(key){task('Открываю папку…',()=>request('/folder43',{key}))}
function external44(k){
 let dir=snapshot.external44?.[k]
 return dir?'<span class="ext44" title="'+esc('Спец. в другом проекте · '+dir+' · '+baseName77(snapshot.files[k]))+'">↗ Спец. в другом проекте · '+esc(dir)+'</span>':''
}
function ownerMatch44(r,set){
 for(let p=data[r.parent];p;p=data[p.parent]){
  if(set.has(p.uid))return true
  if(!set.has('+'))break
 }
 return false
}
function updateOwnerCaption59(){
let selected44=data.filter(r=>filters.owner44?.has(r.uid))
$('owner44').textContent=(selected44.length===1?selected44[0].name:selected44.length?'Вхождение · '+selected44.length:'Вхождение')+' ▾'
$('owner44').classList.toggle('active',!!selected44.length)
$('owner44').title='Отобрать по сборке · Колёсико листает сборки'
}
$('owner44').onclick=()=>{
 const wanted=buy?new Set(ownerSteps111(true).concat(ownerSteps111(false))):null
 let list=data.filter(x=>x.a&&(!wanted||wanted.has(x)||filters.owner44?.has(x.uid))),prev=filters.owner44,levels=new Map()
 const panel=$('ownerPopup73')||document.createElement('div')
 panel.id='ownerPopup73';panel.popover='auto'
 if(panel.matches(':popover-open')){panel.hidePopover();return}
 document.body.append(panel)
 panel.innerHTML='<input class="edit" id="search44"  placeholder="Наименование, индекс или обозначение"><div class="line"><label><input id="nested44" type="checkbox" '+(prev?.has('+')?'checked':'')+'> С вложенными подсборками</label><button type="button" id="reset44">Все сборки</button></div><div id="list44">'+list.map(x=>{
 let n=(levels.get(x.parent)??-1)+1;levels.set(x.id,n)
 return '<label style="padding-left:'+(6+16*n)+'px"><input type="checkbox" value="'+esc(x.uid)+'" '+(prev?.has(x.uid)?'checked':'')+'><span>'+esc(x.name)+'<br><small class="muted">'+esc([shortIndex(x),x.mark].filter(Boolean).join(' · '))+'</small></span><b></b></label>'
 }).join('')+'</div><div class="line"><small>Без отметок видны все сборки</small><button class="primary" id="applyOwner73">Применить</button></div>'
 // The button is off the toolbar: the list opens at the head of the column.
 const rect=($('owner44').offsetWidth?$('owner44'):specMode&&document.querySelector('[data-spec-filter77]')||heads).getBoundingClientRect()
 panel.style.top=rect.bottom+4+'px';panel.style.maxHeight=Math.max(140,innerHeight-rect.bottom-12)+'px'
 panel.showPopover()
 panel.style.left=Math.max(5,Math.min(rect.left,innerWidth-panel.offsetWidth-6))+'px'
 $('search44').focus()
 $('applyOwner73').onclick=()=>{
 panel.hidePopover()
 let ids=new Set(boxes.filter(b=>b.checked).map(b=>b.value))
 if(ids.size){if($('nested44').checked)ids.add('+');filters.owner44=ids}else delete filters.owner44
 clearSelection();render();table.parentNode.scrollTop=0
 }
 let boxes=[...$('list44').querySelectorAll('input')]
 function tally(){
 let counts=new Map()
 for(let x of data)if(!buy||bought111(x))for(let p=data[x.parent];p;p=data[p.parent]){
 counts.set(p.uid,(counts.get(p.uid)||0)+1)
 if(!$('nested44').checked)break
 }
 boxes.forEach(b=>b.parentNode.querySelector('b').textContent=counts.get(b.value)||0)
 }
 $('nested44').onchange=tally;tally()
 $('search44').oninput=e=>boxes.forEach(b=>b.parentNode.hidden=!norm(b.parentNode.textContent).includes(norm(e.target.value)))
 $('reset44').onclick=()=>{boxes.forEach(b=>b.checked=false);$('applyOwner73').click()}
}

function specPdf43(key){
 if(!key)return '—'
 let formats=(snapshot.pdfFormats?.[key]||'').trim().split(/\s+/).filter(Boolean)
 let label=formats.length?[...new Set(formats)].join(' ')+' ('+formats.length+')':'PDF'
 return '<button class="plain pdf" data-pdf33="'+esc(key)+'" title="'+esc(baseName77(snapshot.files[key]))+'">'+icon('doc')+esc(label)+'</button>'
}
$('allRows43').onclick=()=>{
 scope200.tree=null
 flat=false;filters={};$('query').value='';closed.clear();closed.structure=false;filterClosed.clear();filterClosed.structure=false
 clearSelection();render();table.parentNode.scrollTop=0
}
const destinations43=['PDF','STEP','PDF_archive','STEP_archive']
function paths43(){return Object.fromEntries(destinations43.map(k=>[k,look.export43?.[k]||k]))}
function exportSettings43(){
 let labels=['PDF','STEP','Архив PDF','Архив STEP']
 modal('Папки экспорта','<p class="muted">Относительно папки главной сборки. Например, Выдача\\PDF. В каждой папке предыдущие версии попадают в Old.</p>'+destinations43.map((k,i)=>'<label style="display:grid;align-items:center;grid-template-columns:115px 1fr;margin:8px 0">'+labels[i]+'<input id="dest43'+i+'" class="edit" value="'+esc(paths43()[k])+'"></label>').join('')+'<button type="button" id="default43">По умолчанию</button>',()=>{
 let values=destinations43.map((k,i)=>$('dest43'+i).value.trim().replaceAll('/','\\'))
 if(values.some(v=>v.split('\\').some(x=>!x||/[<>:"|?*]|[. ]$/.test(x)||/^(old|con|aux|nul|prn|lpt\d|com\d)$/i.test(x)))||new Set(values.map(v=>v.toLowerCase())).size!==4){
 $('error').textContent='Укажите четыре разные папки внутри РКД без .. и Old';return false}
 look.export43=Object.fromEntries(destinations43.map((k,i)=>[k,values[i]]));savePrefs()
 })
 $('default43').onclick=()=>destinations43.forEach((k,i)=>$('dest43'+i).value=k)
}
for(let id of ['quick42','formats42','water42']){
 $(id).oncontextmenu=e=>{
 e.preventDefault();e.stopPropagation()
 if(id==='water42')openMenu(e,'Экспорт',[['Водяной знак…',()=>watermark43(e)],['Папки экспорта…',exportSettings43]])
 else exportSettings43()
 }
}

