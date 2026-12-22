const pop=$('rowMenu')
function dismiss(){pop.hidden=true;pop.replaceChildren()}
function openMenu(e,title,actions){
e.preventDefault();dismiss()
// Dialogs and popups lie above the page, so the menu opens inside them.
;(e.target?.closest?.(':popover-open,dialog[open]')||document.body).append(pop)
let heading=document.createElement('strong');heading.textContent=title;pop.append(heading)
for(let action of actions){
if(!action){pop.append(document.createElement('hr'));continue}
let [name,fn,disabled,cls]=action
let b=document.createElement('button');b.type='button';b.textContent=name;b.disabled=!!disabled;b.className='plain '+(cls||'')
b.onclick=()=>{dismiss();fn()}
pop.append(b)
}
pop.hidden=false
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
 else if($('dlg').open)close=()=>{if(!$('cancel').disabled)$('dlg').close()}
 else if(popups.length)close=()=>[...popups].at(-1).hidePopover()
 else if(!$('paletteMenu').hidden)close=()=>{$('paletteMenu').hidden=true}
 else if(!hover33.hidden)close=cancel33
 if(!close)return
 e.preventDefault();e.stopImmediatePropagation()
 if(!e.repeat)close()
},true)
document.addEventListener('scroll',e=>{if(e.target!==pop)dismiss()},true)
window.addEventListener('blur',dismiss)
window.addEventListener('resize',dismiss)
function exportMenu(fmt){
$('export').click()
for(let i=0;i<4;i++)$('format42'+i).checked=fmt==='pdf'?i===0:i>=2
}
$('rows').oncontextmenu=e=>{
let tr=e.target.closest('tr')
if(tr?.dataset.spw42)return openMenu(e,'Спецификация',[['Карточка спецификации…',()=>specCard170(tr.dataset.spw42)],['Проверить СП ↔ СБ…',()=>specCheck160(tr.dataset.spw42)],['Открыть папку',()=>folder43(tr.dataset.spw42)],['Копировать путь',()=>copyPaths90([snapshot.files[tr.dataset.spw42]])]])
if(!tr||e.target.matches('input.note'))return
if(out182&&+tr.dataset.id<-1)return outMenu200(e,+tr.dataset.id)
let r=data[+tr.dataset.id]
 if(!r)return
let corrections=nameActions(r,e.target.closest('td.nameMismatch'))
if(tr.classList.contains('context'))return openMenu(e,r.name,[...corrections,['Открыть папку',()=>folder43(r.file),!r.file],['Копировать путь',()=>copyPaths90([r.filename]),!r.file],['Открыть в КОМПАСе',()=>openFile(r.file),!r.file],['Снять фильтры',()=>$('clear').click()]])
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
// Several rows: one layer for all of them (the same window as «Цвет и слой»), written by «Применить изменения».
if(!single&&!drawingsOpen&&!specMode)actions.push(['Перенести на слой… · '+rows.length,()=>edit(rows.map(x=>x.id),['layer'])],null)
if(single){
actions.push(['Карточка объекта…',()=>card105(r)],[isCompact80(r)?'Развернуть строку':'Сжать строку',()=>toggleRow77(r)],['Открыть в КОМПАСе',()=>openFile(r.file),!r.file])
if(r.file)actions.push(['Показать в папке проекта',()=>revealFile111(r.filename)],['Открыть папку',()=>folder43(r.file)],['Копировать путь',()=>copyPaths90([r.filename])],['Предпросмотр…',()=>previewMenu41(e,r.file,+r.emb,false)])
 if(inProject83(r))actions.push(['Переименовать файл…',()=>edit([r.id],['idx'])])
 else if(outside46(r)&&r.parent!=null)actions.push(['Забрать в проект…',()=>takeIn46(r)])
actions.push(...dupActions33(r))
if(r.docs.length)actions.push(['Открыть чертёж',()=>showLinked(r,'docs')],['Копировать путь чертежа',()=>copyPaths90(r.docs.map(k=>snapshot.files[k]))])
if(r.pdf.length)actions.push(['Открыть PDF',()=>showLinked(r,'pdf')])
if(r.spw?.length)actions.push(['Открыть спецификацию',()=>showLinked(r,'spw')])
else if(r.a&&r.file&&inProject83(r))actions.push(['Создать спецификацию…',()=>newSpec130(r)])
if(r.a)actions.push(['Выбрать видимую ветку',()=>{clearSelection();selectBranch(r)}])
if(!drawingsOpen&&!specMode&&!flat)actions.push(null,[foldSet.structure&&foldSet.size?'Развернуть всё':'Свернуть всё',()=>$('fold').click()],['Отобрать по сборке…',()=>$('owner44').click()])
actions.push(null)
}
else actions.push(['Копировать пути',()=>copyPaths90(rows.filter(x=>x.file).map(x=>x.filename)),!rows.some(x=>x.file)],null)
actions.push(['Экспорт PDF из чертежей',()=>exportMenu('pdf'),!rows.some(x=>x.docs.length)],['Экспорт STEP',()=>exportMenu('step'),!rows.some(x=>x.file)],null,
['Заливка ячеек…',()=>$('fill').click()],['Цвет и слой модели…',()=>$('more').click()])
rowTrashActions(actions,rows)
openMenu(e,single&&corrections.length?'Исправить · '+r.name:single?r.name:'Выбрано строк · '+rows.length,actions)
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
