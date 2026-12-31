
// The skeleton is drawn once, its parts are redrawn separately.
function drawFolder111(){
 const box=$('folderView111')
 if(!box.firstChild){
  box.innerHTML='<div class="fBar111"><div id="fCrumbs111"></div><span class="grow"></span><select id="fSort111" title="Порядок файлов" aria-label="Порядок файлов"><option value="name">По имени</option><option value="time">По дате</option><option value="ext">По типу</option><option value="size">По размеру</option></select><div class="segments111" role="group" aria-label="Вид">'+Object.entries(fileViews111).map(([k,[name,d]])=>'<button data-view111="'+k+'" title="'+name+'" aria-label="'+name+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg></button>').join('')+'</div><button id="fLook111" title="Режим просмотра: крупный лист и список рядом · Ctrl+Пробел">Просмотр</button><button id="fSide111" title="Предпросмотр слева или справа" aria-label="Предпросмотр слева или справа">'+icon('swap111')+'</button><button id="fPrint111" title="Напечатать выбранные PDF · Ctrl+P">Печать</button><button id="fWater111" title="PDF с водяным знаком · ПКМ — текст и прозрачность">PDF + знак</button><button id="fNew111">+ Папка</button><button id="fShow111" title="Открыть эту папку в Проводнике">Проводник</button><button id="fFresh111" title="Обновить · F5" aria-label="Обновить">'+icon('refresh')+'</button></div>'+
   '<div class="fBody111"><div id="fLeft111"><div id="fTreePane121"><div class="fBar111" id="fTreeNav121" role="group" aria-label="Навигация по папкам"><button id="fBack111" title="Назад · Alt+←" aria-label="Назад">'+icon('back111')+'</button><button id="fAhead111" title="Вперёд · Alt+→" aria-label="Вперёд">'+icon('ahead111')+'</button><button id="fUp111" title="На уровень выше · Backspace" aria-label="На уровень выше">'+icon('up111')+'</button><button id="fHome111" title="Вернуться в папку проекта · Alt+Home">'+icon('home111')+'В проект</button><button id="fBase111" title="Выбрать папку проекта" aria-label="Выбрать папку проекта">'+icon('sliders')+'</button></div><nav id="fTree111" class="scroll111" aria-label="Папки"></nav></div><div id="fChips111" role="group" aria-label="Тип файлов"></div></div><div id="fileList111" class="scroll111" tabindex="0" aria-label="Файлы"></div><div id="fSplit111" role="separator" aria-orientation="vertical" title="Перетащите, чтобы изменить ширину предпросмотра · двойной щелчок — ширина по умолчанию"></div><aside id="fInfo111"></aside><section id="fStage111" aria-label="Просмотр"></section><div id="fRailSplit111" role="separator" aria-orientation="vertical" title="Перетащите, чтобы изменить ширину списка"></div><div id="fTicks111"></div></div><div class="fFoot111"><b id="fCount111"></b><span id="fileNote111"></span></div>'
  bindFolder111(box)
 }
 const prefs=files111Look()
 box.querySelectorAll('[data-view111]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view111===prefs.view&&!prefs.look111)))
 $('fSort111').value=prefs.sort
 $('fBack111').disabled=!files111.back.length;$('fAhead111').disabled=!files111.ahead.length
 $('fUp111').disabled=!files111.path&&!above111()
 // Not disabled: a disabled button gets no right click, and the right click chooses the home folder.
 $('fHome111').classList.toggle('idle111',!files111.view&&!files111.path)
 // Without a project «В проект» returns to the home folder.
 $('fHome111').lastChild.textContent=free111?'Домой':'В проект'
 $('fHome111').title=free111?'Вернуться в домашнюю папку · Alt+Home · правый клик — сделать домашней текущую папку':'Вернуться в папку проекта · Alt+Home · правый клик — выбрать домашнюю папку проекта'
 $('fBase111').disabled=(files111.levels||[]).length<2
 $('query111').placeholder=files111.path?'Поиск в «'+files111.path.split('\\').pop()+'»':files111.view||free111?'Поиск в «'+files111.name+'»':'Поиск в папке проекта'
 const parts=files111.path?files111.path.split('\\'):[]
 $('fCrumbs111').innerHTML=(files111.view?'<span class="above111">'+(free111?'Выше домашней папки':'Выше проекта')+'</span>':'')+[['',files111.name||'Папка проекта'],...parts.map((name,i)=>[parts.slice(0,i+1).join('\\'),name])].map(([path,name])=>'<button class="plain" data-go111="'+esc(path)+'">'+esc(name)+'</button>').join('<i>›</i>')
 $('fCrumbs111').title=files111.folder?files111.folder+(files111.path?'\\'+files111.path:''):''
 lookBar111();drawSkips111()
 drawTree111();drawFiles111()
 window.paintPath200?.()
}
// The folder of the project inside the shown folder: '' when it is the shown folder, null when it is not inside.
function projectPath111(){
 const base=files111.base||'',top=files111.folder||''
 if(!base||!top)return null
 if(base===top)return ''
 return base.startsWith(top+'\\')?base.slice(top.length+1):null
}
function drawTree111(){
 const kids=new Map(),own=files111.view?projectPath111():null
 for(const d of files111.dirs){const up=upper111(d);if(!kids.has(up))kids.set(up,[]);kids.get(up).push(d)}
 const row=(path,name,level,more)=>'<div class="fDir111'+(path===files111.path?' active':'')+(path===own?' own111':'')+'" style="--depth111:'+level+'" data-go111="'+esc(path)+'" title="'+esc((path===own?'Папка проекта\n':'')+(path?files111.folder+'\\'+path:files111.folder||''))+'">'+(more?'<button class="plain tw111" data-open111="'+esc(path)+'" aria-label="Раскрыть">'+icon(files111.open.has(path)?'down':'right')+'</button>':'<i class="tw111"></i>')+folderIcon76+'<span>'+esc(name)+'</span></div>'
 const walk=(up,level)=>(kids.get(up)||[]).sort((a,b)=>a.localeCompare(b,'ru',{numeric:true})).map(d=>row(d,d.slice(up?up.length+1:0),level,kids.has(d))+(files111.open.has(d)?walk(d,level+1):'')).join('')
 const top=$('fTree111').scrollTop
 $('fTree111').innerHTML='<h4>'+icon('star')+'Избранное</h4>'+(files111.stars.map(x=>'<div class="fDir111 star111" data-star111="'+esc(x.path)+'" title="'+esc(x.path)+'">'+fileIcon111({dir:x.dir,ext:(x.path.match(/\.[^.\\]+$/)||[''])[0].toLowerCase()})+'<span>'+esc(x.path.split('\\').pop())+'</span><button class="plain" data-unstar111 title="Убрать из избранного" aria-label="Убрать из избранного">×</button></div>').join('')||'<p class="muted">Отметьте звёздочкой частые документы</p>')+
  '<h4>'+icon('folder')+(files111.view?'Выше проекта':(free111?'Папки':'Папки проекта'))+'</h4>'+row('',files111.name||'Проект',0,false)+walk('',1)
 $('fTree111').scrollTop=top
}
function allFiles111(){
 const {sort,dir}=files111Look(),compare=new Intl.Collator('ru',{numeric:true,sensitivity:'base'}).compare
 return files111.items.slice().sort((a,b)=>b.dir-a.dir||dir*(sort==='name'?0:sort==='ext'?compare(a.ext,b.ext):a[sort]-b[sort])||(sort==='name'?dir:1)*compare(a.name,b.name))
}
// The files of the chosen kind (the chips under the tree, lookFilters111); the folders stay, so one can go through them.
function sorted111(){
 const f=lookFilter111()
 return allFiles111().filter(x=>x.dir||!f[2]||f[2](x.ext,x))
}
// The chips under the tree: the same in the ordinary explorer and in «Просмотр».
function chips111(){
 const all=allFiles111(),counts=Object.fromEntries(lookFilters111.map(([k,,test])=>[k,all.filter(x=>!x.dir&&(!test||test(x.ext,x))).length]))
 $('fChips111').innerHTML=lookFilters111.map(([k,t])=>'<button type="button" data-filter111="'+k+'" aria-pressed="'+(lookFilter111()[0]===k)+'">'+t+' <b>'+counts[k]+'</b></button>').join('')
}
// Recently changed files, as in XYplorer: the last hour brighter, the rest of today softer. Folders are not marked.
function fresh130(x){
 if(x.dir||!x.time)return ''
 const age=Date.now()-x.time
 return age>=0&&age<36e5?' fresh130':new Date(x.time).toDateString()===new Date().toDateString()?' today130':''
}
// The width of the table with all its columns (the name at its 220 px least) and the scroll bar: the list does not get narrower,
// the side preview gives way (#fileList111 min-width in 19-folder.css). Other views have no columns: no wish.
function need130(box){
 const table=box.querySelector(':scope>table')
 if(table)box.style.setProperty('--need111',(parseFloat(table.style.minWidth)+box.offsetWidth-box.clientWidth+2)+'px')
 else box.style.removeProperty('--need111')
}
let seenFiles111=null
function drawFiles111(){
 if(looking111())return drawLook111()
 const prefs=files111Look(),list=sorted111(),box=$('fileList111'),query=$('query111').value.trim(),top=box.scrollTop,left=box.scrollLeft
 const cut=new Set(files111.clip?.move?files111.clip.paths:[])
 const star=x=>'<button class="plain starBtn111'+(starred111(x.path)?' on':'')+'" data-mark111 title="'+(starred111(x.path)?'Убрать из избранного':'В избранное')+'" aria-label="Избранное">'+icon('star')+'</button>'
 const attrs=x=>' data-file="'+esc(x.path)+'" class="fItem111'+fresh130(x)+(cut.has(x.path)?' cut111':'')+'" title="'+esc(x.name+(query?'\n'+(upper111(x.path)||files111.name):''))+'"'
 box.className='scroll111 view-'+prefs.view
 if(prefs.view==='details'){
  const cols=shownCols111(),rest=cols.filter(([k])=>k!=='name')
  const cell={
   name:x=>'<td><div>'+fileIcon111(x)+'<span class="fName111">'+esc(x.name)+(query&&upper111(x.path)?'<small>'+esc(upper111(x.path))+'</small>':'')+'</span>'+star(x)+'</div></td>',
   time:x=>'<td class="time130">'+fileTime111(x.time)+'</td>',ext:x=>'<td>'+esc(fileKind111(x)[2])+'</td>',
   size:x=>'<td class="num">'+(x.dir?'':fileSize111(x.size))+'</td>',used:x=>'<td class="muted">'+esc(x.used)+'</td>'}
  const head=([k,t])=>'<th data-col111="'+k+'"'+(k==='used'?'':' data-sort111="'+k+'"')+'>'+t+(prefs.sort===k?prefs.dir>0?' ↑':' ↓':'')+(k==='name'&&!rest.length?'':'<span class="grip111" data-grip111="'+k+'" title="Перетащите, чтобы изменить ширину · двойной щелчок — по умолчанию"></span>')+'</th>'
  // The name takes what is left, but not less than 220 px: then the table scrolls sideways.
  box.innerHTML='<table style="min-width:'+(220+rest.reduce((n,[k])=>n+colWidth111(k),0))+'px"><colgroup>'+cols.map(([k])=>'<col data-col111="'+k+'"'+(k==='name'?'':' style="width:'+colWidth111(k)+'px"')+'>').join('')+'</colgroup><thead><tr>'+cols.map(head).join('')+'</tr></thead><tbody>'+list.map(x=>'<tr'+attrs(x)+'>'+cols.map(([k])=>cell[k](x)).join('')+'</tr>').join('')+'</tbody></table>'
  for(const cell of box.querySelectorAll('th[data-col111]'))orientHead200(cell,'folder',cell.dataset.col111)
  need130(box)
 }else box.innerHTML=list.map(x=>'<div'+attrs(x)+'>'+(prefs.view==='list'?fileIcon111(x):'<div class="pic111"'+(!x.dir&&pictured111.has(x.ext)?' data-pic111':'')+'>'+fileIcon111(x)+'</div>')+'<span class="fName111">'+esc(x.name)+'</span>'+star(x)+'</div>').join('')
 if(!list.length)box.innerHTML='<div class="fEmpty111">'+folderIcon76+'<p>'+(query?'Ничего не найдено по запросу «'+esc(query)+'»':'Здесь пусто')+'</p></div>'
 box.scrollTop=top;box.scrollLeft=left
 chips111()
 seenFiles111?.disconnect()
 seenFiles111=new IntersectionObserver(entries=>{
  for(const {isIntersecting,target} of entries)if(isIntersecting){
   seenFiles111.unobserve(target)
   const x=files111.items.find(x=>x.path===target.parentNode?.dataset.file)
   if(x)showPicture111(target,fileUrl111(x),null,x)
  }
 },{root:box,rootMargin:'200px'})
 box.querySelectorAll('[data-pic111]').forEach(el=>seenFiles111.observe(el))
 markFiles111()
}
// box.want111: the last page asked for, so a late answer for another page is dropped.
// done: called once the picture is there (or could not be made), e.g. to ask for the next ones.
function showPicture111(box,url,done,file){
 box.want111=url
 const valid=()=>box.isConnected&&box.want111===url
 const model=file&&!file.dir&&/^[.](m3d|a3d)$/i.test(file.ext)
 const paint=(src,iso=false)=>{
  if(src){
   const img=new Image();img.alt='';img.draggable=false;img.src=src
   if(iso){img.className='isoThumb200';img.style.background='var(--ui-surface)';img.style.objectFit='contain'}
   else if(model)img.style.objectFit='scale-down'
   box.replaceChildren(img)
  }
  done?.()
 }
 const embedded=()=>embedded36(url,valid,paint)
 if(model&&!free111&&snapshot?.files){
  const path=file.path.toLowerCase()
  const row=data.find(r=>!+r.emb&&snapshot.files[r.file]?.toLowerCase()===path)
  if(row&&isoThumb200(row.file,0,previewOptions41(row.file).style,url.includes('&hq=1'),valid,src=>paint(src,true),embedded,box))return
 }
 embedded()
}
function markFiles111(){
 if(looking111())return markLook111()
 for(const el of $('fileList111').querySelectorAll('[data-file]'))el.classList.toggle('sel',files111.sel.has(el.dataset.file))
 const chosen=chosen111(),files=files111.items.filter(x=>!x.dir).length
 $('fCount111').textContent=chosen.length?'Выбрано · '+chosen.length+' · '+fileSize111(chosen.reduce((n,x)=>n+x.size,0)):'Папок · '+(files111.items.length-files)+' · Файлов · '+files+(files111.more?' · показаны не все':'')
 drawInfo111(chosen)
}
// The width and the side of the preview.
function placeInfo111(){
 const prefs=files111Look(),pane=$('fInfo111'),body=pane.parentNode
 const width=Math.round(Math.max(200,body.clientWidth>560?Math.min(prefs.info,body.clientWidth-360):prefs.info))
 pane.style.flexBasis=width+'px';pane.style.setProperty('--w111',width+'px')
 body.classList.toggle('left111',!!prefs.infoLeft)
 // «Просмотр» always has its big sheet, so the button of the side stays there.
 $('fSplit111').hidden=pane.hidden;$('fSide111').hidden=pane.hidden&&!files111Look().look111
}
let infoKey111=''
const pages111=new Map()
function drawInfo111(chosen){
 const pane=$('fInfo111')
 pane.hidden=!look.dock36
 placeInfo111()
 const x=chosen.length===1?chosen[0]:null,key=x?[files111.view,x.path,x.version,starred111(x.path)].join('|'):String(chosen.length)
 if(pane.hidden||key===infoKey111&&pane.firstChild)return
 infoKey111=key;pane.turn111=null
 if(!x){pane.innerHTML='<p class="muted">'+(chosen.length?'Выбрано файлов и папок · '+chosen.length:'Выберите файл, чтобы увидеть его')+'</p>';return}
 const facts=[['Тип',fileKind111(x)[2]],['Изменён',fileTime111(x.time)],...(x.dir?[]:[['Размер',fileSize111(x.size)]]),['Папка',upper111(x.path)||files111.name],...(x.used?[['В проекте',x.used]]:[])]
 const paper=['.pdf','.cdw','.spw'].includes(x.ext)
 // The name and the commands come first, so they are seen without scrolling.
 pane.innerHTML='<strong>'+esc(x.name)+'</strong><div class="line acts111"><button class="primary" data-do111="open">Открыть</button><button data-do111="star">'+(starred111(x.path)?'Убрать из избранного':'В избранное')+'</button>'+(paper?'<button data-do111="print">Печать</button><button data-do111="water" title="PDF с водяным знаком · ПКМ — текст и прозрачность">PDF + знак</button>':'')+'</div><div class="pic111">'+fileIcon111(x)+'</div><dl>'+facts.map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>'
 pane.querySelector('[data-do111=print]')?.addEventListener('click',print112)
 const water=pane.querySelector('[data-do111=water]')
 if(water){water.onclick=()=>water111([x]);water.oncontextmenu=watermark43}
 pane.querySelector('[data-do111=open]').onclick=()=>openFile111(x)
 pane.querySelector('[data-do111=star]').onclick=()=>star111(x.path)
 const pic=pane.querySelector('.pic111')
 if(!x.dir&&pictured111.has(x.ext))showPicture111(pic,fileUrl111(x,true),null,x)
 else if(!x.dir&&peeked111.has(x.ext))showPeek111(pic,x,()=>infoKey111===key&&pic.isConnected)
 if(paper)pager111(pane,pic,x,key)
}
// The pages of a document, as in the viewer: ← → in «Таблица», the buttons, a click on the picture.
async function pager111(pane,pic,x,key){
 let count=0,url
 const pdf=x.ext==='.pdf'?null:printable111(x).key
 if(x.ext==='.pdf'){
  const mark=files111.view+'|'+x.path+'|'+x.version
  if(!pages111.has(mark))pages111.set(mark,ask111('pages',{path:x.path}).then(r=>r.count).catch(()=>1))
  count=await pages111.get(mark)
  url=n=>fileUrl111(x,true)+'&page='+n
 }else if(pdf&&snapshot.files?.[pdf]){
  // A drawing of the project is shown by its PDF, as in the table.
  count=(snapshot.pdfFormats?.[pdf]||'').trim().split(/\s+/).filter(Boolean).length
  url=n=>previewUrl37(pdf)+'&hq=1&page='+n
 }
 if(infoKey111!==key||!pic.isConnected||count<2)return
 let n=0
 const bar=document.createElement('div')
 bar.className='pages111 line';bar.innerHTML='<button title="Предыдущая страница · ←">←</button><span></span><button title="Следующая страница · →">→</button>'
 pic.after(bar);pic.title='Щелчок — следующая страница';pic.classList.add('turn111')
 const update=()=>{bar.firstChild.disabled=n===0;bar.lastChild.disabled=n===count-1;bar.children[1].textContent=(n+1)+' / '+count}
 pane.turn111=(d,wrap=false)=>{
  if(!wrap&&(n+d<0||n+d>=count))return
  n=(n+d+count)%count;update()
  showPicture111(pic,url(n))
 }
 bar.firstChild.onclick=()=>pane.turn111(-1);bar.lastChild.onclick=()=>pane.turn111(1)
 pic.onclick=()=>pane.turn111(1,true)
 update()
 if(pdf)showPicture111(pic,url(0))
}
