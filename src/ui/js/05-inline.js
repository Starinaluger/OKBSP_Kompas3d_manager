function branchIds60(rootId){
 const ids=new Set([rootId])
 for(const row of data)if(ids.has(row.parent))ids.add(row.id)
 return ids
}
// Rows take one line. What was squeezed or opened by hand stays as it is.
const manual77=new Map()
let issues80=new Map(),pairs83=new Set(),notes88=new Map()
function isCompact80(r){return r?manual77.get(r.uid)??(!!eyeBranch200(r)||sections200()&&!!r.a||!look.rowsOpen80&&!keepsOpen111(r)):false}
function foldRow60(row){
 const id=row.a?row.id:row.parent
 if(flat||id==null||!data.some(item=>item.parent===id))return
 foldSet.has(id)?foldSet.delete(id):foldSet.add(id)
 if(!foldSet.size)foldSet.structure=false
 renderOwn200(id)
}
function canInline60(cell,key=cell?.dataset.k){
 if(!cell||cell.classList.contains('folded38'))return false
 const row=data[+cell.closest('tr').dataset.id]
 if(!row||!['idx','mark','mat','name','layer','note200','first200'].includes(key))return false
 if(key==='first200')return local&&(!!row.spw?.length||firstRows200(row).length>0)
 return canChangeField200(row,key)
}
function inlineEdit60(cell,key=cell?.dataset.k){
 if(!canInline60(cell,key)||cell.querySelector('.inline60'))return
 const id=+cell.closest('tr').dataset.id
 const targets=fillTargets200(id,key),many=targets.length>1
 const row=many?data[id]:targets[0],input=document.createElement('input')
 const original=targets.every(r=>r[key]===row[key])?row[key]:''
 input.className='inline60'
 input.type='text'
 input.setAttribute('aria-label',labels[key])
 input.value=key==='first200'?first200(row)||firstState200(row).value:key==='note200'?targets.every(r=>specNote200(r)===specNote200(row))?specNote200(row):'':key==='idx'?row.idx+row.filename.slice(-4):String(original??'')
 input.placeholder=many?labels[key]+' · строк '+targets.length:''
 const tip=document.createElement('div')
 tip.className='inlineTip60'
 tip.textContent=many?labels[key]+' · впишется в выделенные строки · '+targets.length+' · Enter — принять':key==='first200'?row.spw?.length?'Штамп СП этой сборки. Enter — записать в SPW':'Штамп чертежа этой детали. Enter — записать в чертёж':key==='note200'?'Примечание в СП этой сборки. Enter — принять, запись кнопкой «Записать»':String(row[key]??'')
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
  if(key==='first200'){
   const text=input.value.trim();cancel()
   if(text!==first200(row))row.spw?.length?askFirst200(row,text):firstWrite200(row,oneLine200(text))
   return
  }
  let change
  try{change=validateEdit60(row,key,input.value,targets.length>1)}
  catch(error){tip.textContent=error.message;tip.hidden=false;return}
  const typed=change
  if(key==='note200')change=noteEdit200(row,change)
  const keys=e.key==='Tab'?[...cell.closest('tbody').querySelectorAll('td[data-k]')].filter(td=>canInline60(td)):[]
  const fields=[cell.dataset.k,...(cell.querySelector('[data-index-name63]')?['name']:[])]
  const following=fields[fields.indexOf(key)+(e.shiftKey?-1:1)],sameCell=!!following
  const next=sameCell?cell.dataset.key:keys[keys.indexOf(cell)+(e.shiftKey?-1:1)]?.dataset.key
  const body=cell.closest('tbody')
  const nextField=following
  const changed=targets.some(r=>key==='note200'?r.note200!==noteEdit200(r,typed):r[key]!==change)
  cancel()
  if(changed)applyEdit60(targets,key==='mat'?materialChanges78(known78.get(change)||{name:change}):key==='note200'?r=>({note200:noteEdit200(r,typed)}):{[key]:change})
  if(e.key==='Tab'&&next){
   const nextCell=body.querySelector('[data-key="'+CSS.escape(next)+'"]')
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
let targets=ids.map(i=>data[i]).filter(r=>keys.some(k=>canChangeField200(r,k)))
if(keys.length===1&&keys[0]==='layer'&&targets[0]?.parent===null){modal('Слой','<p>У главной сборки нет родительского слоя.</p>');return}
if(!targets.length)return noteStatus('У выбранных объектов нет доступных для записи полей')
if(keys.length===1&&keys[0]==='mat')return pickMaterial78(targets,ids.length-targets.length)
let first=targets[0], multi=targets.length>1
if(keys.includes('idx')&&!inProject83(first)){modal('Переименование недоступно','<p>Выберите модель с отдельным файлом в папке проекта.</p>');return}
let html='<p>'+esc(multi?'Выбрано объектов для правки — '+targets.length:first.name)+(ids.length>targets.length?' · Недоступные для записи пропущены':'')+'</p>'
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
if(proposal!==undefined)html+='<p>Запись на диск произойдёт после нажатия «Записать».</p>'
modal(proposal!==undefined?(keys[0]==='idx'?'Переименовать файл по наименованию':keys[0]==='mark'?'Оставить в обозначении только номер':'Взять наименование из имени файла'):keys.length>1?'Цвет и слой':labels[keys[0]],html,()=>{
let changes={}
for(let k of keys){
let input=$('f'+k),v=input.value.trim()
if(keys.length>1&&!input.dataset.edited)continue
try{v=validateEdit60(first,k,v,multi)}catch(error){$('error').textContent=error.message;return false}
changes[k]=v
}
applyEdit60(targets,r=>Object.fromEntries(Object.entries(changes).filter(([k])=>canChangeField200(r,k))))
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
