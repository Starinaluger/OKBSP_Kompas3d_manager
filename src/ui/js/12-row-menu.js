const pop=$('rowMenu')
// The menu is a popover: inside a window that was moved it would be counted from the window and cut by its edge.
pop.popover='manual'
// The signs of the menus, by the words of the item: every menu goes through openMenu, so all of them have the same ones.
Object.assign(paths,{
 mCheck200:'M5 12.5l4.5 4.5L19 7',mCopy200:'M9 9h11v11H9zM15 9V4H4v11h5',mCut200:'M6 6l12 12M18 6L6 18M4 4.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M4 19.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 mPaste200:'M8 4H5v17h14V4h-3M8 2.5h8v4H8z',mTrash200:'M4 6h16M9 6V3.5h6V6M6 6l1 15h10l1-15M10 10v7M14 10v7',mOpen200:'M10 4H4v16h16v-6M14 4h6v6M20 4l-9 9',
 mOut200:'M12 15V3M7.5 7.5 12 3l4.5 4.5M4 14v7h16v-7',mColor200:'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',mLayers200:'M12 3 2.5 8 12 13l9.5-5zM2.5 12.5 12 17.5l9.5-5M2.5 16.5 12 21.5l9.5-5',
 mPlus200:'M12 4v16M4 12h16',mEye200:'M2 12c3-5 6.5-7.5 10-7.5S19 7 22 12c-3 5-6.5 7.5-10 7.5S5 17 2 12zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',mHide200:'M4 4l16 16M9 5.2C13.500 3.500 18 6 22 12c-1 1.700-2 3-3.200 4.200M6 7.500C4.500 8.700 3.200 10.200 2 12c4 6.500 9 8.800 14 6.500',
 mFilter200:'M3 5h18l-7 8v6l-4 2v-8z',mPrint200:'M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z',mZip200:'M4 4h16v5H4zM5.500 9v11h13V9M10 13h4',mPin200:'M9 3h6l-1 7 3.500 3h-11L10 10zM12 13v8',
 mWidth200:'M3 5v14M21 5v14M6 12h12M9 9l-3 3 3 3M15 9l3 3-3 3',mSort200:'M7 4v16M3.500 16.500 7 20l3.500-3.500M17 20V4M13.500 7.500 17 4l3.500 3.500',mText200:'M5 5h14M12 5v15M9 20h6',mWarn200:'M12 3 2 20.500h20zM12 10v5M12 17.500v.500',
 mUp200:'M12 19V5M6 11l6-6 6 6',mDown200:'M12 5v14M6 13l6 6 6-6',
 mSwap200:'M4 8h15M15.500 4.500 19 8l-3.500 3.500M20 16H5M8.500 12.500 5 16l3.500 3.500',mStop200:'M6 6h12v12H6z',mCube200:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10'
})
const menuSigns200=[
 [/^‹/,'back105'],[/^Удалить|в корзину|Trash/,'mTrash200'],[/^Убрать из избранного|^В избранное/,'star'],[/^Вернуть|^Сбросить ширину|^Как (у всех|по умолчанию)|^Восстановить|^Снять/,'undo'],
 [/замечани|Проверить|проверк|проверять/i,'mWarn200'],[/^Карточка/,'card105'],[/^(Показать граф|Граф в окне)/,'graph200'],[/^Привязать даташит|^Брать из модели/,'link'],[/^Вписать вручную/,'edit'],[/^Из (модели|имени файла|обозначения|наименования)$|^Как сейчас на диске/,'mPaste200'],[/^PDF на /,'doc'],[/^PDF (с водяным|\+ знак)/,'outMark200'],[/^PDF( ·|$)/,'outPdf200'],[/^STEP$/,'outStep200'],[/^Excel/,'outExcel200'],[/шаблон СП/,'doc'],[/Копировать/,'mCopy200'],[/^Вырезать/,'mCut200'],[/^Вставить/,'mPaste200'],
 [/^Цвет сборки|^Заливка/,'mColor200'],[/слой/,'mLayers200'],[/[Вв]одян/,'mColor200'],[/^Печать|Напечатать/,'mPrint200'],[/^Экспорт|^Папки экспорта|этот документ|весь список/,'mOut200'],
 [/ZIP|[Аа]рхив|Распаковать|Комплектовщик/,'mZip200'],[/^Остановить/,'mStop200'],[/^Новая папка/,'mPlus200'],
 [/^(Открыть|Показать) (папку|в папке|в [«]?Проводник|в проводник)|Папка проекта|^Выбрать в окне|домашн/i,'folder'],[/спецификаци|^Открыть (чертёж|PDF)|^Штамп|^Перв/i,'doc'],
 [/^Добавить пункт ТТ|^Заменить текст|наименования из/,'mText200'],[/связи/i,'link'],[/^(Показать в (структуре|дереве)|Перейти к модели|Меню строки)|^Дерево|ветку$/,'tree'],
 [/^(Папка и путь|Связанные файлы)/,'folder'],[/^Открыть/,'mOpen200'],[/^Просмотр чертежа|Предпросмотр…|проекци|^(Первая|Вторая) ·|боковую панель|^Для (всех|этой)|наведении|^Показать ·|^Подсвечивать/,'mEye200'],[/^(Скрыть|Погасить)/,'mHide200'],[/^Изолировать/,'mCube200'],[/сечение|рассекать/i,'mCut200'],[/^Вернуть (сборку|внешние)/,'mEye200'],
 [/^Переименовать|^Дать |^Взять|^Изменить|^Исправить/,'edit'],[/^Развернуть|^Свернуть|^Сжать/,'fold'],[/^Фильтр|^Отобрать|^Исключить|^Искать/,'mFilter200'],[/^По (возрастанию|убыванию)/,'mSort200'],
 [/толбц|^Настройки|^Снимки|^Высота|^Указать/,'sliders'],[/^Не прокручивать/,'mPin200'],[/длина|разделитель|ряд$/,'mWidth200'],[/^Преобразовать|^Забрать/,'mCube200'],[/^Заменить/,'mSwap200'],
 [/^Убрать пустую/,'mTrash200'],[/^(Поднять|Опустить)/,'mSort200'],[/^Перенести/,'mSwap200'],[/^Записать/,'edit'],[/^(Добавить|Создать)/,'mPlus200'],[/^Обновить/,'refresh'],[/^(Выделить|Выбрать|Отметить)/,'mCheck200'],[/\.(cdw|pdf|spw)$/i,'doc'],[/\.[am]3d$/i,'mCube200']]
// A file to choose in a menu: its whole name and under it its folder, from the folder of the project where it can be.
function fileItem200(path,go){
 const at=path.lastIndexOf('\\'),dir=path.slice(0,Math.max(0,at)),base=projectFolder200(),low=dir.toLowerCase(),top=base.toLowerCase()
 return [path.slice(at+1),go,false,'',low===top?'папка проекта':low.startsWith(top+'\\')?dir.slice(base.length+1):dir]
}
// The copies of an archive stand under the files in work.
const archived200=path=>/\\[^\\]*(archive|архив|old|trash)[^\\]*\\/i.test(path)
const byArchive200=(a,b)=>archived200(a)-archived200(b)
function menuIcon200(name){const k=menuSigns200.find(([re])=>re.test(name))?.[1];return k&&paths[k]?icon(k):''}
let menuFrom200=null
function dismiss(){if(pop.matches(':popover-open'))pop.hidePopover();pop.hidden=true;pop.replaceChildren();menuFrom200=null}
// kind: a menu of an object, built and set up as the others of them (96-menus200.js).
// who: {r, key} — the row and the file it is about, for the items the user has added to it.
function openMenu(e,title,actions,kind=menuKind200(e),who=null){
if(kind)actions=menuTidy200(kind,actions,who)
e.preventDefault();dismiss();menuFrom200={path:new Set(e.composedPath?.()||[]),at:performance.now()}
 for(let x=e.target;x;x=x.parentNode)menuFrom200.path.add(x)
// Dialogs and popups lie above the page and take the clicks, so the menu opens inside them.
;(e.target?.closest?.(':popover-open,dialog[open]')||document.body).append(pop)
let heading=document.createElement('strong');heading.textContent=title;pop.append(heading)
// The settings are a window of their own and would take the place of the one that is open.
if(kind&&!$('dlg').open)heading.append(menuGear200(kind))
for(let action of actions){
// Never two lines in a row, nor one at an end.
if(!action){if(pop.lastChild!==heading&&pop.lastChild.tagName!=='HR')pop.append(document.createElement('hr'));continue}
let [name,fn,disabled,cls,note]=action
let b=document.createElement('button'),ticked=/^✓\s*/.test(name),text=document.createElement('span')
b.type='button';b.disabled=!!disabled;b.className='plain '+(cls||'')
text.textContent=name.replace(/^(✓|‹)\s*/,'')
b.innerHTML='<i class="menuIcon200" aria-hidden="true">'+(ticked?icon('mCheck200'):menuIcon200(name))+'</i>';b.append(text)
// The second line of an item: the folder of a file.
if(note){const small=document.createElement('small');small.textContent=note;text.append(small)}
if(ticked)b.setAttribute('aria-label',text.textContent+', включено')
b.onclick=()=>{dismiss();fn()}
pop.append(b)
}
if(pop.lastChild.tagName==='HR')pop.lastChild.remove()
pop.hidden=false;pop.showPopover()
pop.style.left=Math.max(6,Math.min(e.clientX,innerWidth-pop.offsetWidth-7))+'px'
pop.style.top=Math.max(6,Math.min(e.clientY,innerHeight-pop.offsetHeight-7))+'px'
}
document.addEventListener('pointerdown',e=>{if(!pop.contains(e.target))dismiss()},true)
pop.onmousedown=e=>e.preventDefault()
// Escape closes the topmost popup, also while a field inside it has focus.
window.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.isComposing)return
 const popups=document.querySelectorAll(':popover-open')
 let close
 if(!pop.hidden)close=dismiss
 // The assembly picker (10-browse.js) opens above #dlg.
 else if($('browse113')?.open)close=()=>browse113.finish?.('')
 // «Внешний вид» stands above the settings.
 else if($('quickLook200'))close=()=>$('quickLook200').querySelector('[data-close]').click()
 else if(e.target.closest?.('#noticeDraft200,.inlineDraft200')?.querySelector('.noticeSuggest200:not([hidden])'))return
 // A panel of the editor of notices goes first, the window with its text stays.
 else if(document.querySelector('[data-esc200]:not([hidden])'))close=()=>document.querySelector('[data-esc200]:not([hidden])').esc200()
 else if($('dlg').open)close=()=>{if(!$('cancel').disabled)$('dlg').close()}
 else if(popups.length)close=()=>[...popups].at(-1).hidePopover()
 else if(!hover33.hidden)close=cancel33
 if(!close)return
 e.preventDefault();e.stopImmediatePropagation()
 if(!e.repeat)close()
},true)
// The menu goes when its own place is scrolled. The other half follows the row that was pressed and scrolls by itself, and the
// table may bring the row in sight right after the press: neither closes it.
document.addEventListener('scroll',e=>{if(e.target!==pop&&(!menuFrom200||menuFrom200.path.has(e.target)&&performance.now()-menuFrom200.at>400))dismiss()},true)
window.addEventListener('blur',dismiss)
window.addEventListener('resize',dismiss)
// The folder of a file in Explorer of Windows with the file chosen in it.
function showFile200(key){task('Открываю папку…',()=>request('/folder43',{key,select:true}))}
function exportMenu(fmt){
$('export').click()
for(let i=0;i<4;i++)$('format42'+i).checked=fmt==='pdf'?i===0:i>=2
}
// The right button on an icon of «Документы»: the menu of that very file, the model, the drawing, the PDF or the specification.
function fileMenu200(e,keys,row){
 const list=[...new Set(keys)].filter(k=>snapshot.files[k]),name=k=>baseName77(snapshot.files[k]),tail=k=>list.length>1?' · '+name(k):''
 if(!list.length)return false
 e.stopImmediatePropagation()
 const inside=k=>inProject83({file:k,filename:snapshot.files[k]}),each=(text,fn,off)=>list.map(k=>[text+tail(k),()=>fn(k),off?.(k)])
 const k0=list[0],own=data[row?.dataset.id]?.file&&!row.closest('#dwBody')?data[row.dataset.id]:data.find(r=>r.file===k0||r.docs?.includes(k0)||r.pdf?.includes(k0)||r.spw?.includes(k0))
 openMenu(e,list.length>1?'Файлов · '+list.length:name(list[0]),[
  ...(own?[...fixMenu200(own),null]:[]),
  ...list.filter(isDrawing200).map(k=>['Просмотр чертежа'+tail(k),()=>drawingWindow200(k)]),...each('Открыть',openFile),...graphAct200(own,k0),null,...pdfMenu200(own),null,
  ...each('Показать в папке проекта',k=>task('Ищу файл в папке проекта…',()=>revealFile111(snapshot.files[k])),k=>!inside(k)),
  ...each('Показать в проводнике Windows',showFile200),[list.length>1?'Копировать пути':'Копировать путь',()=>copyPaths90(list.map(k=>snapshot.files[k]))],
  ...(row?[null,['Меню строки…',()=>(row.querySelector('.document69,.indexText63')||row.cells[1]).dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY}))]]:[])],'file',list.length>1?null:{r:own,key:k0})
 return true
}
document.addEventListener('contextmenu',e=>{
 const badge=e.target.closest?.(':is(#rows,#rows2,#dwBody,#specRows) :is([data-open],[data-doc],[data-pdf],[data-spw110],[data-pdf33],tr[data-spw42] button)'),tr=badge?.closest('tr')
 if(!badge||badge.matches('[data-sheet150],[data-first200]'))return
 const r=data[+tr.dataset.id],spw=tr.dataset.spw42
 // The CDW of «Чертежи» is known to its own menu only (09-commands.js).
 if(badge.dataset.pdf33)fileMenu200(e,[badge.dataset.pdf33],tr)
 else if(spw)fileMenu200(e,[spw],tr)
 else if(r&&tr.dataset.id)fileMenu200(e,badge.matches('[data-open]')?[r.file]:badge.matches('[data-doc]')?r.docs:badge.matches('[data-pdf]')?r.pdf:r.spw||[],tr)
},true)
// The menu of a specification: its row in «Структура» and in «Документация» (09-papers200.js).
function paperMenu200(r,key){
 return [...(r?[['Исправить связи…',()=>links200(r)]]:[]),['Проверить СП ↔ СБ…',()=>specCheck160(key)],['Применить шаблон СП…',()=>askForm200([key])],['Создать извещение…',()=>izvCreate200([r]),!local||!r],null,['Открыть спецификацию',()=>openFile(key)],['Карточка спецификации…',()=>specCard170(key)],...graphAct200(r,key),null,['Показать в проводнике Windows',()=>showFile200(key)],['Копировать путь',()=>copyPaths90([snapshot.files[key]])]]
}
$('rows').oncontextmenu=e=>{
let tr=e.target.closest('tr')
if(tr?.dataset.spw42)return openMenu(e,'Спецификация',paperMenu200(data[tr.dataset.owner42],tr.dataset.spw42),'spw',{r:data[tr.dataset.owner42],key:tr.dataset.spw42})
if(!tr||e.target.matches('input.note'))return
if(out182&&+tr.dataset.id<-1)return outMenu200(e,+tr.dataset.id)
let r=data[+tr.dataset.id]
 if(!r)return
let corrections=nameActions(r,e.target.closest('td.nameMismatch'))
if(tr.classList.contains('context'))return openMenu(e,r.name,[...corrections,['Показать в проводнике Windows',()=>showFile200(r.file),!r.file],['Копировать путь',()=>copyPaths90([r.filename]),!r.file],['Открыть в КОМПАСе',()=>openFile(r.file),!r.file],['Снять фильтры',()=>$('clear').click()]],'row',{r,key:r.file})
if(!selected.has(r.id)){
clearSelection();selected.add(r.id);anchor=r.id
let cell=e.target.closest('[data-key]')
if(cell)picked.add(cell.dataset.key)
sync()
}
let rows=shown.filter(x=>selected.has(x.r.id)).map(x=>x.r)
let single=rows.length===1
let actions=[...corrections]
if(!single&&rows.some(x=>compareNames(x)?.fields.includes('name')))actions=[
 ['Взять наименования из имён файлов…',()=>batchNames(rows,'name')],
 ['Переименовать файлы по наименованиям…',()=>batchNames(rows,'idx')],null]
// Several rows: one layer for all of them (the same window as «Цвет и слой»), written by «Записать».
if(!single&&!drawingsOpen&&!specMode)actions.push(...solidMenu200(rows),['Перенести на слой… · '+rows.length,()=>edit(rows.map(x=>x.id),['layer'])],null)
if(single){
// By need: repair · the object · its documents · the file · the view of the table · export · the look.
actions.push(...fixMenu200(r),null,['Карточка объекта…',()=>card105(r)],...graphAct200(r),['Открыть в КОМПАСе',()=>openFile(r.file),!r.file])
if(r.file)actions.push(['Предпросмотр…',()=>previewMenu41(e,r.file,+r.emb,false)])
actions.push(null)
if(r.docs.length)actions.push(['Просмотр чертежа',()=>drawingWindow200(r.docs[0])],['Открыть чертёж',()=>showLinked(r,'docs')])
if(r.pdf.length)actions.push(['Открыть PDF',()=>showLinked(r,'pdf')])
if(r.spw?.length)actions.push(['Открыть спецификацию',()=>showLinked(r,'spw')])
else if(r.a&&r.file&&inProject83(r))actions.push(['Создать спецификацию…',()=>newSpec130(r)])
if(canDraw200(r))actions.push(['Создать чертёж…',()=>newDraw200(r)])
actions.push(null)
if(r.file)actions.push(['Показать в папке проекта',()=>revealFile111(r.filename)],['Показать в проводнике Windows',()=>showFile200(r.file)],['Копировать путь',()=>copyPaths90([r.filename])])
if(local&&r.file&&modelDocs200.models[r.file])actions.push(['Чертёж в модели…',()=>modelBindAsk200(r),watchOn200])
if(r.docs.length)actions.push(['Копировать путь чертежа',()=>copyPaths90(r.docs.map(k=>snapshot.files[k]))])
if(inProject83(r))actions.push(['Переименовать файл…',()=>edit([r.id],['idx'])])
else if(outside46(r)&&r.parent!=null)actions.push(['Забрать в проект…',()=>takeIn46(r)])
actions.push(...dupActions33(r),null,[isCompact80(r)?'Развернуть строку':'Сжать строку',()=>toggleRow77(r)])
if(!drawingsOpen&&!specMode&&!flat)actions.push([foldSet.structure&&foldSet.size?'Развернуть всё':'Свернуть всё',()=>$('fold').click()])
if(!drawingsOpen&&!specMode)actions.push(...solidMenu200([r]))
if(!r.a&&!drawingsOpen&&!specMode)actions.push(...eyeMenu200(r))
if(r.a)actions.push(...eyeMenu200(r),['Выбрать видимую ветку',()=>{clearSelection();selectBranch(r)}],['Залить ячейки ветки…',()=>fillDialog76([...branchIds60(r.id)].flatMap(id=>visibleCols().map(k=>id+'-'+k)))])
if(!drawingsOpen&&!specMode&&!flat)actions.push(['Отобрать по сборке…',()=>$('owner44').click()])
if(!drawingsOpen&&!specMode)actions.push([(look.freshOff200?'':'✓ ')+'Подсвечивать изменённые за сутки',()=>{look.freshOff200=!look.freshOff200;savePrefs();render()}])
actions.push(null)
}
else actions.push(['Копировать пути',()=>copyPaths90(rows.filter(x=>x.file).map(x=>x.filename)),!rows.some(x=>x.file)],null)
actions.push([single?'Создать извещение…':'Создать извещения… · '+rows.length,()=>izvCreate200(rows),!local||!rows.some(izvDocs200)],['Сдано в архив…'+(single?'':' · '+rows.length),()=>archAsk200(rows),!local||!rows.some(izvDocs200)],null)
actions.push(['Экспорт PDF из чертежей',()=>exportMenu('pdf'),!rows.some(x=>x.docs.length)],['Экспорт STEP',()=>exportMenu('step'),!rows.some(x=>x.file)],null)
if(rows.some(x=>x.spw?.length&&inProject83(x)))actions.push(['Применить шаблон СП…',()=>askForm200(rows.filter(x=>x.spw?.length&&inProject83(x)).map(x=>x.spw[0]))],null)
if(rows.some(x=>x.a))actions.push(['Цвет сборки…',()=>askAsmColor200(rows)])
actions.push(['Заливка ячеек…',()=>$('fill').click()],['Цвет и слой модели…',()=>$('more').click()])
rowTrashActions(actions,rows)
if(!drawingsOpen&&!specMode){
 const cut=solidRowExcept2(r)
 if(cut)actions.unshift(cut,null)
}
openMenu(e,single&&corrections.length?'Исправить · '+r.name:single?r.name:'Выбрано строк · '+rows.length,actions,'row',single?{r,key:r.file}:null)
}
$('candidates').oncontextmenu=e=>{
let tr=e.target.closest('tr'),box=tr?.querySelector('input')
if(!box)return
if(!box.disabled&&!box.checked){eligible().forEach(x=>x.checked=x===box);outCount()}
openMenu(e,tr.querySelector('.outname').textContent,[['Удалить в Trash…',()=>$('move').click(),box.disabled,'danger'],['Вернуть последнее перемещение…',()=>$('restore').click()]])
}
table.parentNode.addEventListener('contextmenu',e=>{
if(e.defaultPrevented||e.target.closest('tbody'))return
let edge=heads.getBoundingClientRect()
if(e.clientY<edge.top||e.clientY>edge.bottom)return
e.preventDefault();$('choose').click()
})

// «Возможный дубль»: the other file of the pair goes to Trash, as in «Вне дерева» (/audit, then /trash with its checks).
// A file used in the tree is not offered: the assembly would lose it.
function dupActions33(r){
 const names=snapshot.duplicates?.[r.filename]
 if(!r.file||!names)return []
 const dir=r.filename.slice(0,r.filename.lastIndexOf('\\')+1),own=r.filename.split('\\').pop().toLowerCase()
 const used=new Set(data.filter(x=>x.file).map(x=>x.filename.toLowerCase()))
 return names.split(' / ').filter(n=>n.toLowerCase()!==own).map(n=>used.has((dir+n).toLowerCase())
  ?['Дубль в сборке · '+n,null,true]
  :['Дубль в Trash · '+n+'…',()=>trashDup33(dir+n),false,'danger'])
}
function trashDup33(path){
 const name=path.split('\\').pop()
 task('Проверяю связи A3D, M3D, CDW и SPW…',async()=>{
  const rep=await request('/audit')
  const x=rep.rows.find(v=>(rep.folder+'\\'+v.file).toLowerCase()===path.toLowerCase())
  if(!x)throw Error('Файл не найден среди моделей вне дерева · '+name)
  if(x.status)throw Error('Дубль не удалён · '+name+' · '+x.status)
  if(rep.errors.length)throw Error('Проверены не все документы, перенос заблокирован · '+rep.errors[0])
  modal('Перенести дубль в Trash?','<p><b>'+esc(name)+'</b></p><p class="muted">'+esc(path)+'</p><p>Ссылок на него в проекте не найдено. Файл попадёт в '+esc(rep.folder)+'\\Trash, вернуть его можно в «Вне дерева» → «Вернуть последнее перемещение».</p>',()=>{
   setTimeout(()=>task('Переношу в Trash…',async()=>{
    const res=await request('/trash',{ids:[x.id]})
    // The pair is no longer a pair: the marks go away without a full update.
    const left=Object.entries(snapshot.duplicates||{}).filter(([k,v])=>k.toLowerCase()!==path.toLowerCase()&&v.split(' / ').some(n=>n.toLowerCase()===name.toLowerCase()))
    delete snapshot.duplicates[Object.keys(snapshot.duplicates).find(k=>k.toLowerCase()===path.toLowerCase())]
    for(const [k,v] of left){const rest=v.split(' / ').filter(n=>n.toLowerCase()!==name.toLowerCase());if(rest.length>1)snapshot.duplicates[k]=rest.join(' / ');else delete snapshot.duplicates[k]}
    render()
    modal('Дубль перенесён в Trash','<p>'+esc(res.folder)+'</p>')
   }),0)
  },'В Trash')
 })
}
function rowTrashActions(actions,rows){
if(rows.length===1&&rows[0]?.a&&(rows[0].file||/^plib_/i.test(rows[0].filename.split(/[\\/]/).pop()))){
 const r=rows[0]
 if(r.file)actions.push(null,['Добавить виртуальную позицию…',()=>changeDialog46(r,false)])
 if(r.parent!=null&&!r.excluded)actions.push(['Преобразовать в деталь…',()=>changeDialog46(r,true)])
}
let row=rows[0]
// A component without its own file (a virtual position, a PLib part or a lost model) is removed from its assembly only (remove_component in 07-remove-trash.py).
if(rows.length!==1||!row||row.parent===null||!data[row.parent]?.file)return
actions.push(null,['Удалить из сборки…',()=>removeRow(row),false,'danger'])
}
function removeRow(r){
if(diffs().length){modal('Есть неприменённые правки','<p>Перед удалением примените или отмените правки свойств на этой вкладке.</p>');return}
let parent=data[r.parent],uses=data.filter(x=>x.file===parent.file).reduce((n,x)=>n+x.total,0)
let html='<p><b>'+esc(r.name)+'</b> · '+r.qty+' шт.</p><p>Из сборки <b>'+esc(parent.name)+'</b></p><p class="muted">'+esc(parent.filename)+'</p>'
if(r.qty>1)html+='<p class="err">Будут удалены все '+r.qty+' экземпляра этой строки в родительской сборке.</p>'
if(uses>1)html+='<p class="err">Родительская сборка повторяется в изделии. Изменение отразится на всех её вхождениях.</p>'
const local=!r.file
html+=local?(String(r.filename).startsWith('>')?'<p>Это виртуальная позиция: своего файла у неё нет, она удалится только из сборки. Менеджер создаст резервную копию сборки и сохранит её.</p>':'<p>У позиции нет собственного файла в проекте (библиотечная или локальная): удалится только её вхождение из сборки. Менеджер создаст резервную копию сборки и сохранит её.</p>'):'<p>Менеджер создаст резервную копию и сохранит изменённую сборку. При удалении могут измениться сопряжения. Файл модели попадёт в Trash, если проверка не найдёт других ссылок.</p><p class="muted">'+esc(r.filename)+'</p><p>Ссылки из закрытых проектов вне папки изделия не проверяются. Возврат файла из Trash не восстанавливает его вхождение.</p>'
modal(local?(String(r.filename).startsWith('>')?'Удалить виртуальную позицию из сборки?':'Удалить позицию из сборки?'):'Удалить из сборки и перенести в Trash?',html,()=>{
let payload={uid:r.uid,qty:r.qty,stamp:snapshot.stamp,root:root.filename}
setTimeout(()=>task('Удаляю вхождение и проверяю связи…',async()=>{
let result=await request('/remove',payload)
views.delete(snapshot.project)
loadSnapshot(result.snapshot)
modal('Вхождение удалено',local?'<p>Позиция удалена из сборки.</p>'+backup():result.dest?'<p>Модель перенесена в Trash</p><p>'+esc(result.dest)+'</p>'+backup():'<p>Файл модели оставлен на месте.</p><p>'+esc(result.reason)+'</p>'+backup())
function backup(){return '<p>Резервная копия родительской сборки</p><p class="muted">'+esc(result.backup)+'</p>'}
}),0)
},'Удалить из сборки')
}

theme();decorate()
