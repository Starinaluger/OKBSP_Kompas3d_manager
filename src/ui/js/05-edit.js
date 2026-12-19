function modal(title,html,save,ok='Применить'){
const lightDismiss=/^(Настройки(?: |$)|Видимые столбцы$|Столбцы |Вхождение$|Фильтр ·|Водяной знак ·|Папки экспорта$)/.test(title)
$('dlg').dataset.lightDismiss=String(lightDismiss)
$('dlg').dataset.explicitClose=String(!!save&&!lightDismiss)
document.getElementById("ok").disabled=false
$('heading').textContent=title;$('body').innerHTML=html;$('error').textContent=''
$('cancel').hidden=!save;$('cancel').style.display=save?'':'none'
$('ok').textContent=save?ok:'Закрыть'
$('form').onsubmit=e=>{e.preventDefault();if(!save||save()!==false)$('dlg').close()}
if(!$('dlg').open)$('dlg').showModal()
const input=$('body').querySelector('input');if(input){input.focus();if(input.type==='text')input.select()}
}
$('cancel').onclick=()=>$('dlg').close()
let settingsBackdrop59=false
$('dlg').addEventListener('pointerdown',e=>{settingsBackdrop59=e.target===$('dlg')})
$('dlg').addEventListener('click',e=>{
 if(e.target===$('dlg')&&settingsBackdrop59&&$('dlg').dataset.lightDismiss==='true')$('dlg').close()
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
 else if(!dir(r).startsWith(dir(root)))g.error='Вне папки проекта'
 else if(!value||/^[.]|[.]$|[\\/:*?"<>|\x00-\x1f]|[.](a3d|m3d)$/i.test(value)||value.length+4>255||/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(value))g.error='Недопустимое имя файла'
 else if(used.has(target)&&used.get(target)!==r.file)g.error='Имя уже занято в сборке'
 else if(dest.has(target))dest.get(target).error=g.error='Совпадают новые имена'
 else dest.set(target,g)
}
let all=[...groups.values()],valid=all.filter(g=>!g.error)
let html='<div id="batchNames"><p>Выбрано строк · '+rows.length+'　К исправлению · <b>'+valid.length+'</b>　Конфликты · '+(all.length-valid.length)+'</p>'
if(skipped)html+='<p class="muted">Без расхождения в наименовании · '+skipped+'. Эти строки пропущены.</p>'
html+='<div class="review">'+all.map(({r,value,error,items})=>'<p><b>'+esc(fullFileName(r))+'</b>'+(items.length>1?' · Вхождений '+items.length:'')+'<br>'+esc(rename?fullFileName(r):r[k]||'—')+' → <b>'+esc(value+(rename?r.filename.slice(-4):''))+'</b>'+(error?'<br><strong>Пропуск · '+esc(error)+'</strong>':'')+'</p>').join('')+'</div><p class="muted">Изменения затронут все вхождения модели. Обозначения сохранятся. Для записи на диск нажмите «Применить изменения».</p></div>'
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
if(issue.fields.includes('mark'))actions.push(['Изменить обозначение…',()=>edit([r.id],['mark'])])
return [...actions,null]
}
function validateEdit60(first,k,value,multi){
let v=value.trim()
if(!v&&(!['mark','mat'].includes(k)||multi))throw Error('Введите значение')
if(k==='idx'){
v=v.replace(/[.](a3d|m3d)$/i,match=>match.toLowerCase()===first.filename.slice(-4).toLowerCase()?'':match)
if(!v||/^[.]|[.]$|[\\/:*?"<>|\x00-\x1f]|[.](a3d|m3d)$/i.test(v))throw Error('Проверьте имя файла')
}
if(k==='idx'&&(/[\\/:*?"<>|]/.test(v)||data.some(r=>r.file&&r.file!==first.file&&r.filename.slice(0,r.filename.lastIndexOf('\\')+1).toLowerCase()===first.filename.slice(0,first.filename.lastIndexOf('\\')+1).toLowerCase()&&r.filename.slice(-4).toLowerCase()===first.filename.slice(-4).toLowerCase()&&r.idx.toLowerCase()===v.toLowerCase())))throw Error('Индекс занят или содержит недопустимые символы')

return v
}
function applyEdit60(targets,changes){
if(targets.some(r=>Object.keys(changes).some(k=>r[k]!==changes[k]))){
saveStep()
for(let r of targets)for(let [k,v] of Object.entries(changes)){
if(k==='layer'&&r.parent===null)continue
for(let item of data){
if(item.id===r.id||(r.file&&item.file===r.file&&(k==='idx'||(item.emb===r.emb&&k!=='layer'))))item[k]=v
}}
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
const types64={
 root:['Главная сборка','СБ','#d4efeb','#275a55','#173b39','#cde7e2'],
 sub:['Подсборка','Под','#cbe3f1','#334f62','#243d52','#d8e6f4'],
 part:['Деталь','Дет','#97d8bd','#244b3e','#214635','#d8ebdf'],
 fastener:['Крепёж','Крепёж','#e3c4e7','#513c56','#553659','#ead8eb'],
 bought:['Покупное / стандартное изделие','ПКИ','#ead8a9','#504632','#584728','#f2e7ca'],
 spec:['Спецификация','SPW','#bde3e1','#334d51','#285057','#d9ecee'],
 other:['Прочие','Проч.','#d0d4db','#424650','#404956','#e1e5eb'],
 virtual:['Виртуальная','Вирт.','#c5cce0','#40485d','#384666','#e1e7f6']
}
const assemblyLabels64={root:'Главная сборка',sub:'Подсборки 1-го уровня',deep:'Подсборки 2-го уровня и глубже'}
const swatches64={dark:['#205b54','#345259','#383e43','#344f70','#4e405f','#364d48'],light:['#bedcd6','#c4dadd','#d6dfe8','#cadced','#ded4e8','#cbded2']}
function typeKey64(row){
 if(row.virtual46)return 'virtual'
 if(row.a&&row.parent===null)return 'root'
 if(/\[прочие\]/iu.test(row.filename||''))return 'other'
 return {'ПКИ':'bought','Крепёж':'fastener','Спецификация':'spec'}[kind(row)]||(row.a?'sub':'part')
}
function defaultTypeColor64(key,mode=dark){
 const entry=types64[key]
 return {fg:entry[mode?2:4],bg:entry[mode?3:5]}
}
function safeColor64(value,fallback){return /^#[\da-f]{6}$/i.test(value||'')?value:fallback}
function badge64(key,caption=look.typeLabels60?.[key]||types64[key][1],colors){
 const base=defaultTypeColor64(key)
 const fg=colors?safeColor64(colors.fg,base.fg):'var(--type-'+key+'-fg64)'
 const bg=colors?safeColor64(colors.bg,base.bg):'var(--type-'+key+'-bg64)'
 return '<span class="tag typeBadge64" title="'+esc(types64[key][0])+'" style="--type-fg64:'+fg+';--type-bg64:'+bg+'">'+esc(caption)+'</span>'
}
function appearancePanels64(){
 const swatches=swatches64[dark?'dark':'light']
 const picker=(id,label)=>'<input type="color" class="swatchInput64" id="'+id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'">'
 const rows=Object.entries(assemblyLabels64).map(([key,title])=>'<div class="assemblySetting64"><span>'+title+'</span><div class="swatches64">'+swatches.map(color=>'<button type="button" class="swatch64" data-tone64="'+key+'" data-color64="'+color+'" style="--swatch64:'+color+';--swatch-ink:'+ink(color)+'" title="'+color+'" aria-label="'+color+'" aria-pressed="false"></button>').join('')+'</div><label class="chosenSwatch64">'+picker('tone_'+key,title)+'<output id="hex64_'+key+'"></output></label></div>').join('')
 const typeRows=Object.entries(types64).map(([key,entry])=>'<tr><th scope="row">'+entry[0]+'</th><td><input class="edit typeText64" id="type64_'+key+'" maxlength="24" aria-label="Подпись · '+entry[0]+'"></td><td>'+picker('fg64_'+key,'Цвет текста · '+entry[0])+'</td><td>'+picker('bg64_'+key,'Цвет фона · '+entry[0])+'</td><td id="badge64_'+key+'"></td></tr>').join('')
 return '<div class="appearance64 card74"><h4>Сборки и типы компонентов</h4><nav class="segments64" aria-label="Оформление компонентов"><button type="button" id="assemblyTab64" aria-pressed="true" class="active">Цвета сборок</button><button type="button" id="typeTab64" aria-pressed="false">Типы компонентов</button></nav><section id="assemblyPanel64">'+rows+'<div class="sampleTitle66">Предпросмотр</div><div class="assemblyPreview64" id="assemblyPreview64"></div><div class="actions74"><button type="button" id="resetAssembly64">По умолчанию</button></div></section><section id="typePanel64" hidden><table class="typeTable64"><thead><tr><th>Тип компонента</th><th>Обозначение</th><th>Цвет текста</th><th>Цвет фона</th><th>Предпросмотр</th></tr></thead><tbody>'+typeRows+'</tbody></table><div class="actions74"><button type="button" id="resetTypes64">По умолчанию</button></div></section></div>'
}
function bindAppearance64(paletteDefaults,preview){
 function tab(types){
  $('assemblyPanel64').hidden=types;$('typePanel64').hidden=!types
  for(const [id,on] of [['assemblyTab64',!types],['typeTab64',types]]){
   $(id).classList.toggle('active',on);$(id).setAttribute('aria-pressed',String(on))
  }
 }
 $('assemblyTab64').onclick=()=>tab(false)
 $('typeTab64').onclick=()=>tab(true)
 $('assemblyPanel64').addEventListener('click',e=>{
  const button=e.target.closest('[data-tone64]')
  if(button){$('tone_'+button.dataset.tone64).value=button.dataset.color64;preview()}
 })
 $('resetAssembly64').onclick=()=>{
  Object.keys(assemblyLabels64).forEach(key=>$('tone_'+key).value=paletteDefaults[Object.keys(tones).indexOf(key)+2])
  preview()
 }
 function fillTypes(reset=false){
  for(const [key,entry] of Object.entries(types64)){
   const defaults=defaultTypeColor64(key)
   const colors=(!reset&&look.typeColors64?.[dark?'dark':'light']?.[key])||defaults
   $('type64_'+key).value=(!reset&&look.typeLabels60?.[key])||entry[1]
   $('fg64_'+key).value=colors.fg||defaults.fg
   $('bg64_'+key).value=colors.bg||defaults.bg
  }
  refreshBadgePreview64()
 }
 $('resetTypes64').onclick=()=>fillTypes(true)
 fillTypes()
}
function refreshBadgePreview64(){
 for(const [key,entry] of Object.entries(types64)){
  const caption=$('type64_'+key).value.trim()||entry[1]
  $('badge64_'+key).innerHTML=badge64(key,caption,{fg:$('fg64_'+key).value,bg:$('bg64_'+key).value})
 }
}
function treePreview64(c){
 for(const key of Object.keys(assemblyLabels64))$('hex64_'+key).textContent=c[key].toUpperCase()
 for(const button of $('assemblyPanel64').querySelectorAll('[data-tone64]'))button.setAttribute('aria-pressed',String(button.dataset.color64.toLowerCase()===c[button.dataset.tone64].toLowerCase()))
 const rows=[['Главная сборка','root',[]],['Блок крышки','sub',[true]],['Корпус','',[true,false]],['Шторка','deep',[true,true]],['Крышка','',[true,true,false]],['Рычаг','',[true,true,true]]]
 const pane=$('assemblyPreview64')
 pane.style.setProperty('--preview-edge64',c.edge)
 pane.innerHTML=rows.map(([name,level,rails])=>'<div class="branch" style="background:'+c[level||'surface']+';color:'+(level?ink(c[level]):c.text)+'">'+railMarkup64(rails)+'<span class="treeSlot64">'+(level?icon('down'):'')+'</span><span class="modelSlot64">'+icon(level?'tree':'box')+'</span><span>'+name+'</span></div>').join('')
}
function saveTypes64(){
 look.typeLabels60=Object.fromEntries(Object.keys(types64).map(key=>[key,$('type64_'+key).value.trim()||types64[key][1]]))
 ;(look.typeColors64??={})[dark?'dark':'light']=Object.fromEntries(Object.keys(types64).map(key=>[key,{fg:$('fg64_'+key).value,bg:$('bg64_'+key).value}]))
}


function typeLabel60(row){
 const key=typeKey64(row)
 return look.typeLabels60?.[key]||types64[key][1]
}
function assemblyAppearance64(row,depth){
 if(!row.a)return ''
 const category=depth===0?'root':depth===1?'sub':'deep'
 return ' data-assembly-level64="'+category+'"'
}
function branchIds60(rootId){
 const ids=new Set([rootId])
 for(const row of data)if(ids.has(row.parent))ids.add(row.id)
 return ids
}
// Rows take one line. What was squeezed or opened by hand stays as it is.
const manual77=new Map()
let issues80=new Map(),pairs83=new Set(),notes88=new Map()
function isCompact80(r){return manual77.get(r.uid)??(!look.rowsOpen80&&!keepsOpen111(r))}
function foldRow60(row){
 const id=row.a?row.id:row.parent
 if(flat||id==null||!data.some(item=>item.parent===id))return
 foldSet.has(id)?foldSet.delete(id):foldSet.add(id)
 if(!foldSet.size)foldSet.structure=false
 render()
}
function canInline60(cell,key=cell?.dataset.k){
 if(!cell||cell.classList.contains('folded38'))return false
 const row=data[+cell.closest('tr').dataset.id]
 if(!row||!['idx','mark','mat','name','layer'].includes(key))return false
 if(key==='layer'&&row.parent==null)return false
 return key!=='idx'||inProject83(row)
}
function inlineEdit60(cell,key=cell?.dataset.k){
 if(!canInline60(cell,key)||cell.querySelector('.inline60'))return
 const id=+cell.closest('tr').dataset.id
 const targets=key==='mat'&&selected.has(id)&&selected.size>1?[...selected].map(i=>data[i]).filter(r=>!r.a):[data[id]]
 const row=targets[0],input=document.createElement('input')
 const original=targets.every(r=>r[key]===row[key])?row[key]:''
 input.type='text'
 input.className='inline60'
 input.setAttribute('aria-label',labels[key])
 input.value=key==='idx'?row.idx+row.filename.slice(-4):String(original??'')
 input.placeholder=targets.length>1?'Материал для '+targets.length+' деталей':''
 const tip=document.createElement('div')
 tip.className='inlineTip60'
 tip.textContent=targets.length>1?'Материал для '+targets.length+' деталей':String(row[key]??'')
 document.body.append(tip)
 const bounds=cell.getBoundingClientRect()
 tip.style.left=Math.max(4,Math.min(bounds.left,innerWidth-tip.offsetWidth-6))+'px'
 tip.style.top=Math.max(4,Math.min(bounds.bottom,innerHeight-tip.offsetHeight-6))+'px'
 tip.hidden=!tip.textContent
 const pane=cell.closest('.panel')
 const finder=key==='mat'?materialSearch78(input,cell):null
 if(finder){tip.hidden=true;input.placeholder='Найти материал'}
 const hideTip=()=>{tip.hidden=true;finder?.hide()}
 pane?.addEventListener('scroll',hideTip,{passive:true})
 const lost=()=>{if(document.hasFocus())cancel()}
 const cancel=()=>{
  input.removeEventListener('blur',lost)
  pane?.removeEventListener('scroll',hideTip)
  finder?.remove();input.remove();tip.remove()
 }
 // Another window, for example KOMPAS, may take the focus for a moment. The typed text must survive.
 input.addEventListener('blur',lost)
 input.onkeydown=e=>{
  if(finder?.key(e))return
  if(!['Escape','Enter','Tab'].includes(e.key))return
  e.preventDefault();e.stopPropagation()
  if(e.key==='Escape'){cancel();return}
  let change
  try{change=validateEdit60(row,key,input.value,targets.length>1)}
  catch(error){tip.textContent=error.message;tip.hidden=false;return}
  const keys=[...$('rows').querySelectorAll('td[data-k]')].filter(td=>canInline60(td))
  const fields=[cell.dataset.k,...(cell.querySelector('[data-index-name63]')?['name']:[])]
  const following=fields[fields.indexOf(key)+(e.shiftKey?-1:1)],sameCell=!!following
  const next=sameCell?cell.dataset.key:keys[keys.indexOf(cell)+(e.shiftKey?-1:1)]?.dataset.key
  const nextField=following
  const changed=targets.some(r=>r[key]!==change)
  cancel()
  if(changed)applyEdit60(targets,key==='mat'?materialChanges78(known78.get(change)||{name:change}):{[key]:change})
  if(e.key==='Tab'&&next){
   const nextCell=$('rows').querySelector('[data-key="'+CSS.escape(next)+'"]')
   nextCell?.scrollIntoView({block:'nearest',inline:'nearest'})
   inlineEdit60(nextCell,nextField)
  }
 }
 cell.append(input)
 // The field covers the line that is edited.
 const spots=[...cell.querySelectorAll('.indexText63>span')].filter(x=>x.offsetHeight)
 if(spots.length>1){
  const spot=cell.querySelector(key==='name'?'[data-index-name63]':'.indexCode63')||spots[0]
  const a=spot.getBoundingClientRect(),b=cell.getBoundingClientRect(),h=Math.max(22,a.height+4)
  Object.assign(input.style,{top:Math.max(0,Math.min(b.height-h,a.top-b.top+a.height/2-h/2))+'px',bottom:'auto',height:h+'px'})
 }
 input.focus({preventScroll:true})
 // The file name line selects the text after the index, because that is the part that differs.
 const title=key==='idx'&&cell.dataset.k!=='idx'&&compareNames(row)?.fileTitle
 if(title)input.setSelectionRange(row.idx.length-title.length,row.idx.length)
 else if(key==='idx')input.setSelectionRange(0,shortIndex(row).length||row.idx.length)
 else input.select()
}


function edit(ids,keys,proposal){
let targets=ids.map(i=>data[i]).filter(r=>!keys.includes('mat')||!r.a)
if(keys.length===1&&keys[0]==='layer'&&targets[0]?.parent===null){modal('Слой','<p>У главной сборки нет родительского слоя.</p>');return}
if(!targets.length)return
if(keys.length===1&&keys[0]==='mat')return pickMaterial78(targets,ids.length-targets.length)
let first=targets[0], multi=targets.length>1
if(keys.includes('idx')&&(!first.file||!first.filename.toLowerCase().startsWith(root.filename.slice(0,root.filename.lastIndexOf('\\')+1).toLowerCase()))){modal('Переименование недоступно','<p>Выберите модель с отдельным файлом в папке проекта.</p>');return}
let html='<p>'+esc(multi?'Выбрано объектов для правки — '+targets.length:first.name)+(ids.length>targets.length?' · Сборки пропущены':'')+'</p>'
for(let k of keys){
let value=targets.every(r=>r[k]===first[k])?first[k]:''
if(proposal!==undefined){
html+='<p style="overflow-wrap:anywhere">Было · '+esc(k==='idx'?fullFileName(first):first.name)+'</p>'
value=proposal
}
if(k==='idx')value+=first.filename.slice(-4)
html+='<label>'+labels[k]+'<input id="f'+k+'" class="edit" type="'+(k==='color'?'color':'text')+'" value="'+esc(value||(k==='color'?first.color:''))+'" placeholder="Разные значения"></label>'
if(k==='layer')html+='<select class="edit" id="layers42"><option value="">Загрузка слоёв…</option></select><p class="muted">Номер или название слоя в родительской сборке. Новый слой будет создан при записи.</p>'
if(k==='name')html+='<p class="muted">Файл · '+esc(first.filename.split('\\').pop())+'<br>Изменится свойство «Наименование» в КОМПАСе. Имя файла и обозначение сохранятся.</p>'
if(k==='idx'&&proposal!==undefined)html+='<p class="muted">Сохранены исходный префикс и расширение. Обозначение и наименование в КОМПАСе не изменятся.</p>'
else if(k==='idx')html+='<p class="muted">Исходный файл · '+esc(first.filename)+'<br>'+(shortIndex(first)?'Выделен индекс.':'Индекс в начале имени не найден.')+' Можно изменить и остальную часть имени. Расширение файла, наименование и обозначение сохранятся.</p>'
}
if(proposal!==undefined)html+='<p>Запись на диск произойдёт после нажатия «Применить изменения».</p>'
modal(proposal!==undefined?(keys[0]==='idx'?'Переименовать файл по наименованию':'Взять наименование из имени файла'):keys.length>1?'Цвет и слой':labels[keys[0]],html,()=>{
let changes={}
for(let k of keys){
let input=$('f'+k),v=input.value.trim()
if(keys.length>1&&!input.dataset.edited)continue
try{v=validateEdit60(first,k,v,multi)}catch(error){$('error').textContent=error.message;return false}
changes[k]=v
}
applyEdit60(targets,changes)
},proposal!==undefined?'Внести в таблицу':'Применить')
if($('fidx')){
let input=$('fidx')
if(proposal===undefined)input.setSelectionRange(0,shortIndex(first).length||first.idx.length)
else input.setSelectionRange(0,0)
input.scrollLeft=0
}
if($('layers42')){
 let sel=$('layers42')
 sel.onchange=()=>{if(sel.value){$('flayer').value=sel.value;$('flayer').dataset.edited=1}}
 request('/layers',{parents:[...new Set(targets.map(r=>data[r.parent]?.uid).filter(Boolean))]}).then(xs=>sel.innerHTML='<option value="">Выбрать слой…</option>'+xs.map(x=>'<option>'+esc(x)+'</option>').join('')).catch(e=>sel.options[0].textContent=e.message)
}
$('body').querySelectorAll('input').forEach(x=>x.oninput=()=>x.dataset.edited=1)
}
function rect(a,b){
let [ai,ak]=a.split('-'),[bi,bk]=b.split('-'),i=shown.findIndex(x=>x.r.id==ai),j=shown.findIndex(x=>x.r.id==bi),m=visibleCols().indexOf(ak),n=visibleCols().indexOf(bk)
if(i<0||j<0)return [b]
return shown.slice(Math.min(i,j),Math.max(i,j)+1).flatMap(x=>visibleCols().slice(Math.min(m,n),Math.max(m,n)+1).map(k=>x.r.id+'-'+k))
}
$('rows').onmousedown=e=>{
if(e.button||e.target.closest('button,input,tr.context,.ownerText'))return
let td=e.target.closest('[data-key]');if(!td)return
let key=td.dataset.key
if(!e.shiftKey||!originCell)originCell=key
let keep=e.ctrlKey?new Set(picked):new Set()
trail={keep,start:originCell}
picked=new Set([...keep,...rect(originCell,key)])
if(e.ctrlKey&&keep.has(key))picked.delete(key)
selectPicked()
}
function selectPicked(){selected=new Set([...picked].map(x=>Number(x.split('-')[0])));anchor=[...selected][0];sync()}
$('rows').onmouseover=e=>{let td=e.target.closest('[data-key]');if(trail&&td&&!td.closest('tr.context')&&e.buttons===1){picked=new Set([...trail.keep,...rect(trail.start,td.dataset.key)]);selectPicked()}}
window.addEventListener('mouseup',()=>trail=null)
window.addEventListener('blur',()=>trail=null)
// Colour sets of the cell fill, eight colours in a row. The set is chosen in the settings.
const fillSets76={
 classic:['Прежний','ffffff e2e8f0 b9d8fa bbe9eb b9ebc6 fff3a8 ffd5b0 f8cede cdd5df 859bb4 7ab7f9 6bd0c8 86d581 ffe44d f6a36e ee8daa 364859 173854 1e6ac2 047d87 23815d e9aa16 d9561d a33565'],
 pastel:['Пастельный','f1f3f5 dce8f5 d8eeec dcefdc f6f0cf f8e3d0 f6dbe0 e6def3 cbd3dc b5d0ea b0dad6 b9ddb8 ebdfa0 efc7a5 eab7c1 cbbce6 9eabb8 8bb1d8 85c2bc 93c592 d9c777 e0a67c d88f9f a996d3'],
 earth:['Природный','f2ede4 e6dccb dfe3cf cfdccb cddad8 e8d3c2 e3c8bd d9cdd0 cdbfa8 c2a987 b3bb8c 93ab8a 8fb0ab cf9f7c c08a78 a98f98 8a7a66 8c6f4e 7d8650 5f7d5c 56807c a8683f 96564a 7a5f6c'],
 cool:['Холодный','eef2f6 dde7f2 d3e6ee d2ebe8 d9e0f3 e0dcf2 e8e0ee dfe5e9 bfcddb a9c4e2 9fcadb 9ad3cc aab8e4 b9aee0 cbb2d8 b4c2cb 7f94aa 6f9ccb 62a8c2 5fb3a9 7c8fce 9180c8 a883bd 869aa7']
}
function fillSet76(){return Object.hasOwn(fillSets76,look.fillSet76)?look.fillSet76:'classic'}
function fillPanel76(){
 return card74('Набор цветов для заливки','<p class="muted">Эти цвета предлагает окно «Заливка». Уже залитые ячейки свой цвет не меняют.</p>'+
  Object.entries(fillSets76).map(([k,[name,colors]])=>'<label class="set74"><span><input type="radio" name="fillSet76" value="'+k+'" '+(k===fillSet76()?'checked':'')+'> '+name+'</span><span class="strip76">'+colors.split(' ').map(c=>'<i style="--paint:#'+c+'"></i>').join('')+'</span></label>').join(''))
}
$('fill').onclick=()=>{
let keys=picked.size?[...picked]:[...selected].flatMap(id=>visibleCols().map(k=>id+'-'+k))
let colors=fillSets76[fillSet76()][1].split(' ')
modal('Заливка ячеек · '+keys.length,'<div class="palette">'+colors.map(c=>'<button type="button" data-color="#'+c+'" style="--paint:#'+c+'"></button>').join('')+'</div>'+
 setting74('Насыщенность','<span class="fill76"><input type="range" id="fillAlpha76" min="10" max="100" step="5" value="'+fillAlpha76()+'"><output>'+fillAlpha76()+' %</output></span>','Чем меньше, тем прозрачнее. Действует на все залитые ячейки сразу')+
 '<p class="muted">Набор цветов меняется в «Настройки» → «Оформление».</p><div class="line"><button type="button" id="erase">Без заливки</button><span class="grow"></span>Свой цвет <input id="custom" type="color" value="#ffeb78"></div>',()=>apply($('custom').value))
function apply(c){saveStep();keys.forEach(k=>{if(c)paint[k]=c;else delete paint[k]});persist();render();$('dlg').close()}
$('erase').onclick=()=>apply(null)
$('fillAlpha76').oninput=e=>{look.fillAlpha76=+e.target.value;e.target.nextElementSibling.value=e.target.value+' %';tintCells76()}
$('fillAlpha76').onchange=()=>savePrefs()
$('body').querySelectorAll('[data-color]').forEach(x=>x.onclick=()=>apply(x.dataset.color))
}
const local=location.origin==='http://127.0.0.1:49288'
function post(path){return fetch(path,{method:'POST',headers:{'X-Project':snapshot.project||'','X-Manager':'1'}})}
if(local)setInterval(()=>post('/ping').catch(()=>{}),30000)
async function openFile(file){
if(!file){modal('Нет отдельного файла','<p>Компонент локальный, ссылка недоступна или файл находится за пределами тестовой копии.</p>');return}
if(local&&snapshot.files[file]?.toLowerCase().endsWith('.pdf')){window.open('/pdf/'+file+'/document.pdf','_blank','noopener');return}
if(!local){modal('Открытие в КОМПАСе','<p>Запустите «Менеджер проекта.exe» из папки outputs. </p><p><a href="http://127.0.0.1:49288/">Перейти в уже запущенное приложение</a></p>');return}
$('msg').textContent='Открываю '+snapshot.files[file].split('\\').pop()
try{let res=await post('/open/'+encodeURIComponent(file)),s=await res.text();if(!res.ok)throw Error(s);$('msg').textContent=s;if(s.startsWith('Только чтение'))modal('Файл открыт только для чтения','<p>'+esc(s)+'</p><p>Проверьте доступ к файлу. Внешние библиотечные файлы открываются только для чтения.</p>')}
catch(err){$('msg').textContent='';modal('Не удалось открыть документ','<p>'+esc(err.message)+'</p><p>Проверьте КОМПАС и перезапустите «Менеджер проекта.exe».</p>')}
}
$('open').onclick=()=>openFile(data[[...selected][0]].file)
$('rows').onclick=e=>{
let tr=e.target.closest('tr');if(!tr)return
let id=+tr.dataset.id,r=data[id]
if(e.target.closest('[data-branch60]'))return selectBranch(r)
if(e.target.closest('[data-problems88]'))return problems88(r)
if(e.target.closest('[data-links88]'))return links88(r)
if(e.target.closest('[data-card105]'))return card105(r)
if(e.target.closest('[data-open]'))return openFile(r.file)
if(e.target.closest('[data-doc]'))return showLinked(r,'docs')
if(e.target.closest('[data-pdf]'))return showLinked(r,'pdf')
if(e.target.closest('[data-spw110]'))return showLinked(r,'spw')
if(e.target.closest('[data-fold]'))return foldRow60(r)
if(!e.target.closest('input[type=checkbox]'))return
picked.clear();originCell=null
let pos=shown.findIndex(x=>x.r.id===anchor),end=shown.findIndex(x=>x.r.id===id)
if(e.shiftKey&&pos>=0)shown.slice(Math.min(pos,end),Math.max(pos,end)+1).forEach(x=>selected.add(x.r.id))
else{selected.has(id)?selected.delete(id):selected.add(id);anchor=id}
sync()
}

// The wheel button on «Свернуть всё» squeezes all the rows, foldTarget107 handles one row.
function drawCompact80(){
 for(const tr of $('rows').querySelectorAll('tr[data-id]')){
  const size=rowSize111(data[+tr.dataset.id]).trim()
  for(const name of ['compact77','open111'])tr.classList.toggle(name,name===size)
 }
 syncSqueeze104()
}
function toggleRow77(r){
 const next=!isCompact80(r)
 manual77.delete(r.uid)
 if(isCompact80(r)!==next)manual77.set(r.uid,next)
 drawCompact80()
}
$('fold').addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault()})
$('fold').addEventListener('auxclick',e=>{if(e.button===1){e.preventDefault();squeezeRows104()}})
function squeezeRows104(){
 if(specMode||outside||buy||drawingsOpen)return
 const rows=[...$('rows').querySelectorAll('tr[data-id]')].map(tr=>data[+tr.dataset.id])
 const rest=rows.filter(r=>!keepsOpen111(r))
 look.rowsOpen80=rest.length?rest.every(isCompact80):!look.rowsOpen80
 manual77.clear();savePrefs();drawCompact80()
}
// The icon on «Свернуть всё» does the same as the middle button and shows whether the rows are squeezed.
function showSqueeze104(id,on,ready=true){
 const mark=document.querySelector('.squeeze104[data-for="'+id+'"]')
 if(!mark)return
 mark.classList.toggle('off104',!ready)
 mark.setAttribute('aria-pressed',String(ready&&on))
 mark.title=on?'Компактный режим включён · щёлкните, чтобы развернуть строки':'Компактный режим · сжать строки в одну линию'
}
function syncSqueeze104(){
 const rows=[...$('rows').querySelectorAll('tr[data-id]')],rest=rows.filter(tr=>!keepsOpen111(data[+tr.dataset.id]))
 showSqueeze104('fold',rows.length>0&&(rest.length?rest.every(tr=>tr.classList.contains('compact77')):!look.rowsOpen80),!specMode&&!outside&&!buy)
}
$('rows').ondblclick=e=>{
if(e.target.matches('input[type=checkbox]')){
let r=data[+e.target.closest('tr').dataset.id];if(r.a)selectBranch(r);return}
if(e.target.closest('button,input'))return
if(!overText111(e)&&selectDirect111(data[+e.target.closest('tr').dataset.id],e.ctrlKey))return
if(e.target.closest('[data-key$="-type"]'))return openFile(data[+e.target.closest('tr').dataset.id].file)
if(e.target.closest('.ownerText'))return
const td=e.target.closest('[data-k]')
if(!td)return
const id=+td.parentNode.dataset.id
const field=e.target.closest('[data-index-name63]')?'name':td.dataset.k
if(canInline60(td,field))inlineEdit60(td,field)
else if(!['idx','mark','mat','name','layer'].includes(td.dataset.k))edit([id],[td.dataset.k])
}
$('batch').onclick=()=>edit([...selected],['mat'])
$('more').onclick=()=>edit([...selected],['color','layer'])
function syncView74(){
 const button=$('flat'),list=drawingsOpen?$('dwGrouping').value==='list':flat
 $('tree').classList.toggle('active',!drawingsOpen&&!outside&&!specMode&&!buy&&!inFolder111())
 button.innerHTML=icon(list?'list':'tree')+(list?'Список':'Дерево')
 button.title=list?'Показать деревом':'Показать списком'
 button.disabled=outside||!!buy||inFolder111()
}
$('tree').onclick=()=>{buy='';specSwitch(false);setOutside(false);render()}
$('flat').onclick=()=>{if(drawingsOpen){$('dwGrouping').click();return}flat=!flat;if(!flat){sortKey='';direction=1}render()}
$('fold').onclick=()=>{
 clearSelection()
 let state=specMode?specClosed:foldSet
 if(state.structure&&state.size){state.clear();state.structure=false}
 else{
  state.clear();state.structure=true
  for(let r of data)if(specMode?r.a&&r.spw?.length:!r.a&&r.parent!=null)state.add(specMode?r.id:r.parent)
 }
 if(specMode)adjustView();else render()
}
$('query').oninput=()=>{clearSelection();render()}
$('undo').onclick=()=>{let step=historyList.pop();data=step.data;paint=step.paint;persist();render()}
$('reset').onclick=()=>modal('Сбросить правки?','<p>Сбросятся правки, заливка и фильтры. Комментарии сохранятся.</p>',()=>{data=structuredClone(initial);selected.clear();closed.clear();flat=false;anchor=null;historyList=[];filters={};$('query').value='';clearSelection();paint={};persist();render()},'Сбросить')
const groupNames={'Спецификация':'Спецификации','Сборка':'Подсборки','Деталь':'Детали','ПКИ':'ПКИ','Крепёж':'Крепёж'}
const standardGroups=[...Object.keys(groupNames).slice(1),'Спецификация']
const checkLabels={'Деталь':'Детали','Сборка':'Сборки и подсборки','ПКИ':'ПКИ, включая покупные сборки','Крепёж':'Крепёж'}
let nameTypes=new Set(['Деталь','Сборка'])
let groupOrder=standardGroups.slice(),nativeOrder=false
try{
const saved=JSON.parse(localStorage.getItem('okbsp.tree.order'))
if(Array.isArray(saved?.nameTypes))nameTypes=new Set(saved.nameTypes.filter(k=>standardGroups.includes(k)))
if(saved?.order?.length===4&&!saved.order.includes('Спецификация'))saved.order.push('Спецификация')
if(saved&&Array.isArray(saved.order)&&saved.order.length===5&&standardGroups.every(x=>saved.order.includes(x))){
groupOrder=saved.order;nativeOrder=!!saved.native
}
}catch{}
