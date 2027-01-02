function modal(title,html,save,ok='Применить'){
const isCard2=String(html).includes('<div id="card105"')
if(!isCard2)unpinCard2()
$('ok').classList.toggle('primary',!isCard2)
$('cardBar2')?.remove()
$('cardImpact2')?.remove()
const lightDismiss=/^(Настройки(?: |$)|Видимые столбцы$|Столбцы |Вхождение$|Фильтр ·|Водяной знак ·|Папки экспорта$)/.test(title)
// Every window closes with a click past it, as «Отмена» (the user asked for it in all of them).
$('dlg').dataset.lightDismiss='true'
$('dlg').dataset.explicitClose=String(!!save&&!lightDismiss)
$('dlg').style.translate=''
// The card stands at the right half, by the data (41-halves190.js); every other window in the middle.
$('dlg').classList.toggle('right190',isCard2)
delete $('dlg').dataset.dirty181
document.getElementById("ok").disabled=false
$('heading').title='';$('heading').textContent=title;$('body').innerHTML=html;$('error').textContent=''
// Classes, not :has() in the styles: with it any change of a row restyled the whole page.
for(const [name,id] of [['options200','options'],['advanced200','advanced33']])$('dlg').classList.toggle(name,!!$('body').querySelector('#'+id))
$('cancel').hidden=!save;$('cancel').style.display=save?'':'none'
$('ok').textContent=save?ok:'Закрыть'
$('form').onsubmit=e=>{e.preventDefault();if(!save||save()!==false)$('dlg').close()}
if(!$('dlg').open)$('dlg').showModal()
placeDialog130(/id="card105"/.test(html)?'Карточка':title.split(' · ')[0].trim().slice(0,60))
// In the card a stray key must not write over a field: nothing there is in focus until it is clicked.
const card=$('card105');if(card){card.tabIndex=-1;$('body').scrollTop=0;if($('dlg').classList.contains('pinnedCard2'))return;card.focus({preventScroll:true});return}
const input=$('body').querySelector('input');if(input){input.focus();if(input.type==='text')input.select()}
}
$('cancel').onclick=()=>$('dlg').close()
function moveDialog134(){
 const dialog=$('dlg'),header=$('heading')
 let drag=null
 header.addEventListener('pointerdown',e=>{
  if(e.button!==0||!dialog.open||dialog.classList.contains('pinnedCard2')||$('bigThumb'))return
  const rect=dialog.getBoundingClientRect()
  const [x=0,y=0]=dialog.style.translate.split(' ').map(value=>parseFloat(value)||0)
  drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,x,y,rect}
  header.setPointerCapture(e.pointerId)
  e.preventDefault()
 })
 header.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return
  const {rect,x,y,startX,startY}=drag
  const dx=Math.max(0,Math.min(Math.max(0,innerWidth-rect.width),rect.left+e.clientX-startX))-rect.left
  const dy=Math.max(0,Math.min(Math.max(0,innerHeight-rect.height),rect.top+e.clientY-startY))-rect.top
  dialog.style.translate=(x+dx)+'px '+(y+dy)+'px'
 })
 header.addEventListener('lostpointercapture',()=>{
  if(drag&&dialog.dataset.kind130){
   const box=dialog.getBoundingClientRect()
   look.dlgPlace130={...(look.dlgPlace130||{}),[dialog.dataset.kind130]:[Math.round(box.left),Math.round(box.top)]}
   savePrefs()
  }
  drag=null
 })
 dialog.addEventListener('close',()=>{drag=null})
 // A window may grow after it has been put in its place (the graph is drawn into an empty one): it is put there anew, inside the screen.
 const again=()=>{if(dialog.open&&!drag&&dialog.dataset.kind130)placeDialog130(dialog.dataset.kind130)}
 new ResizeObserver(again).observe(dialog)
 window.addEventListener('resize',again)
}
// Every kind of window opens where it was left: the card, «Настройки», «Удалить из сборки…» and the rest, each its own place
// (the first part of the title, «Карточка» for all the cards). The place is kept inside the window of the program.
function placeDialog130(kind){
 const dialog=$('dlg'),saved=look.dlgPlace130?.[kind]
 if(dialog.classList.contains('pinnedCard2'))return
 dialog.dataset.kind130=kind
 dialog.style.translate=''
 if(!saved)return
 const box=dialog.getBoundingClientRect()
 const left=Math.max(0,Math.min(innerWidth-Math.min(box.width,innerWidth),saved[0]))
 const top=Math.max(0,Math.min(innerHeight-Math.min(box.height,innerHeight),saved[1]))
 dialog.style.translate=(left-box.left)+'px '+(top-box.top)+'px'
}
moveDialog134()
let settingsBackdrop59=false
$('dlg').addEventListener('pointerdown',e=>{settingsBackdrop59=e.target===$('dlg')})
// A window with a «Применить» button and typed but not applied values does not close with a click past it
// (user's decision 2026-12-21): it says so, «Применить» keeps the values, «Отмена» or Esc drops them.
// Windows that only show something, the card (its fields apply at once) and the settings windows close as before.
$('dlg').addEventListener('input',e=>{if(e.target.closest?.('#body')&&!$('cancel').hidden)$('dlg').dataset.dirty181='true'})
$('dlg').addEventListener('close',()=>{
 if($('dlg').open)return
 delete $('dlg').dataset.dirty181
 unpinCard2()
})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||!$('dlg').open||!$('dlg').classList.contains('pinnedCard2'))return
 if(e.target.closest?.('input,textarea,select,[contenteditable]')&&!e.target.closest('#dlg'))return
 if(!document.querySelector('dialog:modal,:popover-open')&&pop.hidden){
  e.preventDefault();e.stopImmediatePropagation();unpinCard2()
 }
},true)
$('dlg').addEventListener('click',e=>{
 if(!(e.target===$('dlg')&&settingsBackdrop59&&$('dlg').dataset.lightDismiss==='true'))return
 if($('dlg').dataset.dirty181==='true'&&$('dlg').dataset.explicitClose==='true'&&!$('cancel').hidden){
  $('error').textContent='Есть несохранённые правки. «'+$('ok').textContent+'» — сохранить, «Отмена» — закрыть без них.'
  $('dlg').classList.remove('nudge181');void $('dlg').offsetWidth;$('dlg').classList.add('nudge181')
  return
 }
 $('dlg').close()
})
// Escape cancels the topmost dialog, including pending confirmations.
$('dlg').addEventListener('cancel',e=>{
 e.preventDefault();$('dlg').close()
})
$('dlg').addEventListener('click',e=>{
 if($('dlg').open&&$('bigThumb')){e.preventDefault();e.stopPropagation();$('dlg').close()}
},true)
function batchNames(rows,k){
let rename=k==='idx',groups=new Map(),dest=new Map(),used=new Map()
let dir=r=>r.filename.slice(0,r.filename.lastIndexOf('\\')+1).toLowerCase()
let path=(r,v)=>(dir(r)+v+r.filename.slice(-4)).toLowerCase()
let key=r=>JSON.stringify([r.file,rename?null:r.emb])
let models=new Map()
for(let r of data)if(r.file){
 for(let f of [path(r,r.idx),r.filename.toLowerCase()])used.set(f,r.file)
 let id=key(r)
 if(!models.has(id))models.set(id,[])
 models.get(id).push(r)
}
let skipped=0
for(let r of rows){
 let issue=compareNames(r)
 if(!issue?.fields.includes('name')){skipped++;continue}
 let id=key(r),title=String(r.name||'').trim()
 let value=rename?r.idx.slice(0,-issue.fileTitle.length)+title:issue.fileTitle
 if(groups.has(id)){
  let prev=groups.get(id)
  if(prev.value!==value)prev.error='Разные значения для одного файла'
  continue
 }
 let g={r,value,items:models.get(id),error:''}
 groups.set(id,g)
 if(!rename)continue
 let target=path(r,value)
 if(!title)g.error='Пустое наименование'
  else if(!inProject83(r))g.error='Вне папки проекта'
 else if(!value||/^[.]|[.]$|[\\/:*?"<>|\x00-\x1f]|[.](a3d|m3d)$/i.test(value)||value.length+4>255||/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(value))g.error='Недопустимое имя файла'
 else if(used.has(target)&&used.get(target)!==r.file)g.error='Имя уже занято в сборке'
 else if(dest.has(target))dest.get(target).error=g.error='Совпадают новые имена'
 else dest.set(target,g)
}
let all=[...groups.values()],valid=all.filter(g=>!g.error)
let html='<div id="batchNames"><p>Выбрано строк · '+rows.length+'　К исправлению · <b>'+valid.length+'</b>　Конфликты · '+(all.length-valid.length)+'</p>'
if(skipped)html+='<p class="muted">Без расхождения в наименовании · '+skipped+'. Эти строки пропущены.</p>'
html+='<div class="review">'+all.map(({r,value,error,items})=>'<p><b>'+esc(fullFileName(r))+'</b>'+(items.length>1?' · Вхождений '+items.length:'')+'<br>'+esc(rename?fullFileName(r):r[k]||'—')+' → <b>'+esc(value+(rename?r.filename.slice(-4):''))+'</b>'+(error?'<br><strong>Пропуск · '+esc(error)+'</strong>':'')+'</p>').join('')+'</div><p class="muted">Изменения затронут все вхождения модели. Обозначения сохранятся. Для записи на диск нажмите «Записать».</p></div>'
modal(rename?'Переименовать файлы по наименованиям':'Взять наименования из имён файлов',html,valid.length?()=>{
 saveStep()
 for(let {items,value} of valid)for(let item of items)item[k]=value
 clearSelection();render()
}:null,'Внести в таблицу · '+valid.length)
}

function nameActions(r,cell){
if(!cell)return []
let issue=compareNames(r)
if(!issue)return []
let title=String(r.name||'').trim()
let prefix=r.idx.slice(0,r.idx.length-issue.fileTitle.length)
let stem=prefix+title
let actions=[
 ['Взять наименование из имени файла…',()=>edit([r.id],['name'],issue.fileTitle),!issue.fields.includes('name')],
 ['Переименовать файл по наименованию…',()=>edit([r.id],['idx'],stem),!title||stem===r.idx]
]
if(issue.markFix)actions.push(['Оставить в обозначении только номер…',()=>edit([r.id],['mark'],issue.markFix)])
if(issue.fields.includes('mark'))actions.push(['Изменить обозначение…',()=>edit([r.id],['mark'])])
return [...actions,null]
}
function validateEdit60(first,k,value,multi){
let v=value.trim()
 if(v.length>250&&k!=='idx')throw Error('Не более 250 знаков')
 if(!v&&k==='mat')throw Error('Выберите материал из списка или справочника')
 if(!v&&(!['mark','section130','note200'].includes(k)||multi))throw Error('Введите значение')
if(k==='idx'){
v=v.replace(/[.](a3d|m3d)$/i,match=>match.toLowerCase()===first.filename.slice(-4).toLowerCase()?'':match)
if(!v||/^[.]|[.]$|[\\/:*?"<>|\x00-\x1f]|[.](a3d|m3d)$/i.test(v))throw Error('Проверьте имя файла')
}
 if(k==='idx'&&(/[\\/:*?"<>|]/.test(v)||data.some(r=>r.file&&r.file!==first.file&&r.filename.slice(0,r.filename.lastIndexOf('\\')+1).toLowerCase()===first.filename.slice(0,first.filename.lastIndexOf('\\')+1).toLowerCase()&&r.filename.slice(-4).toLowerCase()===first.filename.slice(-4).toLowerCase()&&r.idx.toLowerCase()===v.toLowerCase())))throw Error('Индекс занят или содержит недопустимые символы')
 if(k==='idx'&&v.length>250)throw Error('Имя файла без расширения должно быть не длиннее 250 знаков')
 if(k==='virtualMass46'){
  const mass=Number(v.replace(',','.'))
  if(!/^\d+(?:[.,]\d+)?$/.test(v)||!Number.isFinite(mass)||mass>=1e8)throw Error('Введите массу от 0 до 100 000 000 г')
  return v.replace(',','.')
 }
 if(k==='section130'){if(v&&!SECTIONS130.includes(v))throw Error('Неизвестный раздел спецификации');return v}

 return v
}
// The note belongs to the component of its assembly: an assembly used twice has it in both branches.
function sameNote200(a,b){
 const p=data[a.parent],q=data[b.parent]
 return !!(p&&q&&q.file&&p.file===q.file&&p.emb===q.emb&&a.file===b.file&&a.filename===b.filename&&a.emb===b.emb&&a.name===b.name&&a.mark===b.mark&&a.excluded===b.excluded)
}
// changes: the fields for all the rows, or a function that gives the fields of a row.
function applyEdit60(targets,changes,via='Структура'){
const own=typeof changes==='function'?changes:()=>changes
if(targets.some(r=>Object.entries(own(r)).some(([k,v])=>r[k]!==v))){
saveStep()
for(let r of targets)for(let [k,v] of Object.entries(own(r))){
if(k==='layer'&&r.parent===null)continue
const changed=r[k]!==v
for(let item of data){
if(k==='note200'?item.id===r.id||sameNote200(item,r):item.id===r.id||(r.file&&item.file===r.file&&(k==='idx'||(item.emb===r.emb&&!['layer','section130'].includes(k)))))item[k]=v
}
if(changed)centerSource2(r,k,via)
}
render()
}
}
function materialShort60(value){
 const full=String(value||'').trim()
 if(!full)return '—'
 // A terminal standards reference can be omitted. Keep any qualifiers beyond it.
 const suffix=/(?:\s+|\s*[,;(]\s*)(?:\(\s*)?(?:ГОСТ(?:\s+(?:Р|ИСО|ISO|EN))?|ТУ|ОСТ|СТО)\s+\d[\p{L}\d./\u2010-\u2015-]*\s*\)?$/iu
 const match=suffix.exec(full)
 if(!match)return full
 const compact=full.slice(0,match.index).trim()
 return /\p{L}/u.test(compact)?compact:full
}
