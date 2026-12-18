const measuring=document.createElement('canvas').getContext('2d')
function measureCells(el){
 let css=getComputedStyle(el),font=look.font||css.fontFamily,px=Number(look.size)||parseFloat(css.fontSize)||13
 measuring.font=(look.italic?'italic ':'')+(look.bold?'700 ':'500 ')+px+'px '+font
 let cache=new Map()
 return value=>{
  let text=String(value??'')
  if(!cache.has(text))cache.set(text,Math.ceil(Math.max(0,...text.split('\n').map(line=>measuring.measureText(line).width))))
  return cache.get(text)
 }
}
function modelLinks(r){
 const hasModel=!!r.file&&/[.](a3d|m3d)$/i.test(r.filename)
 const modelIcon=icon(r.a?'tree':'box')
 const absent=(label,content)=>'<span class="docMissing61" title="'+esc(label)+'" role="img" aria-label="'+esc(label)+'">'+content+'</span>'
 const active=(attribute,label,content,tooltip=label)=>'<button type="button" class="plain" '+attribute+' aria-label="'+esc(label)+'" title="'+esc(tooltip)+'">'+content+'</button>'
 const model=hasModel?active('data-open','Открыть модель',modelIcon,'Открыть модель · '+r.filename):absent('Нет 3D-модели',modelIcon)
 const count=r.docs.length
 const drawing=count?active('data-doc',count===1?'Открыть чертёж':'Выбрать чертёж',icon('doc'),
  count===1?'Открыть чертёж · '+(snapshot.files[r.docs[0]]||'CDW'):'Связанных чертежей · '+count):absent('Нет чертежа КОМПАС',icon('doc'))
 const key=r.pdf[0],formats=(snapshot.pdfFormats?.[key]||'').trim().split(/\s+/).filter(Boolean)
 const label=formats.length?formats[0]+(formats.length>1?' ('+formats.length+')':''):'PDF'
 const tip=[formats.length?'Форматы листов · '+formats.join(' '):'Форматы листов недоступны',
  formats.length?'Всего листов · '+formats.length:'',snapshot.files[key]||''].filter(Boolean).join('\n')
 const pdf=key?active('data-pdf','Открыть PDF',esc(label),tip):absent('Нет PDF','PDF')
 return '<span class="docGrid61">'+model+drawing+pdf+'</span>'
}
let fitted={}
function longer60(a,b,measure){return measure(a)>=measure(b||'')?a:b}
function fitModels(){
 let measure=measureCells(table)
 let limits={idx:fullFile?490:330,name:325,mat:290,mark:275,parentName:300,comment:250}
 for(let k of visibleCols()){
  if(width[widthKey(k)])continue
  if(k==='docs'){fitted[k]=Math.max(144,measure(cols[k][0])+36);continue}
  let heading=measure(cols[k][0])+(k==='qty'?40:k==='idx'||k==='parentName'?70:52)
  let w={preview:130,pdf:73,comment:130,type:135}[k]||0
  if(k==='pdf'&&look.pdfSheets!==false)for(let r of data)if(r.pdf.length)w=Math.max(w,Math.min(295,measure(pdf33Title(r.pdf[0]))+45))
  if(!['preview','docs','pdf','color'].includes(k))for(let r of data){
   let pad=k==='idx'?68:k==='type'?35:24
   if(k==='idx'&&!flat)for(let par=r.parent;par!=null;par=data[par].parent)pad+=18
   w=Math.max(w,measure(k==='idx'?longer60(longer60(filenameColumn(r),r.mark,measure),indexShowsName63()?r.name:'',measure):k==='mat'?materialShort60(r.mat):k==='type'?typeLabel60(r):value(r,k))+pad)
  }
  fitted[k]=Math.max(heading,Math.min(w,limits[k]||320))
 }
}
function widthKey(k){return k==='idx'&&fullFile?'fullFile':k}
function colWidth(k){if(foldedColumn38('main',k))return foldWidth38;return width[widthKey(k)]||fitted[k]||cols[k][1]}
function setColWidth(k,w){width[widthKey(k)]=Math.round(w)}


function size(){
table.style.width=((look.mainGap36||35)+visibleCols().reduce((a,k)=>a+colWidth(k),0))+'px'
$('columns').innerHTML='<col style="width:'+(look.mainGap36||35)+'px">'+visibleCols().map(k=>'<col style="width:'+colWidth(k)+'px">').join('')
}
function makeHead(){
fitModels();size()
heads.innerHTML='<th class="center"><input type="checkbox" id="all" title="Все видимые строки · ПКМ — выбрать столбцы"></th>'+visibleCols().map(k=>{
 const active=sortKey===k,dir=active?(direction>0?'↑':'↓'):'↕'
 const sort=k==='idx'||k==='qty'||k==='parentName'
 const parent=k==='parentName'?'<button class="plain toggleParent" title="Изменить вид вхождения">'+({idx:'Внутр.',name:'Наим.',mark:'Дец.'})[parentMode]+'</button>':''
 const title=k==='idx'?'Переключить внутренний индекс и децимальный номер. Сейчас '+(look.decimal60?'децимальный номер':'внутренний индекс'):'Сортировать · убывание, возрастание, дерево'
 const filter=k==='qty'?'':'<button class="plain filter '+(filters[k]?'active':'')+'" title="Фильтр · '+esc(cols[k][0])+'">'+icon('down')+'</button>'
 return '<th data-col="'+k+'" '+(active?'aria-sort="'+(direction>0?'ascending':'descending')+'"':'')+'><div class="head"><span draggable="true" '+(k==='idx'?'data-index60 role="button" tabindex="0"':'')+' title="'+esc(title)+'">'+(!sort&&active?dir+' ':'')+esc(cols[k][0])+'</span>'+(sort?'<button class="plain sort60" data-sort60="'+k+'" title="'+(k==='idx'?'Сортировать по внутреннему индексу':k==='parentName'?'Сортировать по родительской сборке':'Сортировать по количеству')+'" aria-label="Сортировка">'+dir+'</button>':'')+parent+filter+'</div><i class="resize" title="Потяните для изменения ширины"></i></th>'
}).join('')
$('all').onchange=()=>{picked.clear();shown.forEach(({r})=>$('all').checked?selected.add(r.id):selected.delete(r.id));sync()}
}
function toggleIndex60(){look.decimal60=!look.decimal60;delete filters.idx;savePrefs();render()}
heads.addEventListener('keydown',e=>{if(e.target.matches('[data-index60]')&&['Enter',' '].includes(e.key)){e.preventDefault();toggleIndex60()}})
heads.onclick=e=>{if(e.target.closest('[data-index60]'))return toggleIndex60()
 const sort=e.target.closest('[data-sort60]')
 if(sort){cycleModelSort63(sort.dataset.sort60);return}if(e.target.closest('.toggleParent')){changeParentMode(({idx:'name',name:'mark',mark:'idx'})[parentMode]);clearSelection();persist();render();return}if(e.target.closest('.filter'))filterBox(e.target.closest('th').dataset.col)}
heads.ondblclick=e=>{
 if(!e.target.matches('.resize'))return
 delete width[widthKey(e.target.parentNode.dataset.col)];fitModels();size();persist()
}
heads.onpointerdown=e=>{
if(e.button||!e.target.matches('.resize'))return
let k=e.target.parentNode.dataset.col,x=e.clientX,w=colWidth(k),el=e.target
const boundary=resizeBoundary42(el,x)
el.setPointerCapture(e.pointerId)
el.onpointermove=v=>{setColWidth(k,Math.max(k==='idx'?119:52,w+boundary.delta(v.clientX)));size();boundary.follow()}
el.onlostpointercapture=()=>{el.onpointermove=null;persist()}
}
heads.ondblclick=e=>{if(e.target.matches('.resize')){let k=e.target.parentNode.dataset.col;delete width[widthKey(k)];fitModels();size();persist()}}
heads.ondragstart=e=>{drag=e.target.closest('th').dataset.col;e.dataTransfer.setData('text/plain',drag)}
heads.ondragover=e=>{if(!drag)return;e.preventDefault();heads.querySelectorAll('.drop').forEach(x=>x.classList.remove('drop'));e.target.closest('th')?.classList.add('drop')}
heads.ondragend=()=>{drag=null;heads.querySelectorAll('.drop').forEach(x=>x.classList.remove('drop'))}
heads.ondrop=e=>{e.preventDefault();let k=e.target.closest('th')?.dataset.col;if(!drag||!k)return;let i=order.indexOf(k);order.splice(order.indexOf(drag),1);order.splice(i,0,drag);drag=null;persist();render()}
function clearSelection(){selected.clear();picked.clear();originCell=null;anchor=null}
function filterValue(r,k){
 if(k==='idx'&&look.decimal60)return r.mark||'—'
 if(k==='mat')return String(r.mat||'—')
 if(k==='type'&&suppressed(r))return 'Погашенные'
 if(k==='type'&&/\[прочие\]/iu.test((r.filename||'').split(/[\\/]/).pop()))return '[ПРОЧИЕ]'
 return value(r,k)
}
function mass34(v){return Math.round(v*1000)/1000}
function massPass34(r,f){
 let {min,max,blank}=f.bounds
 if(!Number.isFinite(r.mass))return blank
 let m=mass34(r.mass)
 return m>=min&&(max===null||m<=max)
}
function massFilter34(){
 let values=data.map(x=>x.mass).filter(Number.isFinite),limit=values.reduce((m,x)=>Math.max(m,mass34(x)),0)
 let old=filters.mass?.bounds
 let low=Math.min(old?.min||0,limit),high=Math.min(old?.max??limit,limit)
 let useLog=limit>500,steps=100000
 const pos=n=>!limit?0:Math.round(steps*(useLog?Math.log1p(n)/Math.log1p(limit):n/limit))
 const val=n=>mass34(useLog?Math.expm1(n/steps*Math.log1p(limit)):n/steps*limit)
 let print=n=>String(n).replace('.',',')
 let label=n=>n.toLocaleString('ru',{maximumFractionDigits:3})+' г'
 modal('Фильтр · Масса, г','<div id="mass34"><div class="mInputs"><label>От, г<input id="mLo" class="edit" inputmode="decimal"></label><span>—</span><label>До, г<input id="mHi" class="edit" inputmode="decimal"></label></div><div class="mTrack" id="mTrack"><i></i><input aria-label="Минимальная масса" type="range" min="0" max="'+steps+'" id="mA"><input aria-label="Максимальная масса" type="range" min="0" max="'+steps+'" id="mB"></div><div class="mLabels"><span>0 г</span><span>'+label(limit)+'</span></div><p class="muted">'+(useLog?'Шкала растянута для лёгких деталей. ':'')+'Границы включены. Точность до 0,001 г.</p><label class="option"><input id="mBlank" type="checkbox" '+(old?.blank?'checked':'')+'> Включить позиции без массы ('+(data.length-values.length)+')</label><b id="mCount"></b><div class="line"><button type="button" class="plain" id="hide">Скрыть столбец</button><button type="button" class="plain" id="remove">Снять фильтр</button></div></div>',()=>{
  if(!read())return false
  let blank=$('mBlank').checked
  if(low===0&&high===limit&&(blank||values.length===data.length))delete filters.mass
  else{
   let bounds={min:low,max:high===limit?null:high,blank}
   filters.mass=Object.assign(new Set([JSON.stringify(bounds)]),{bounds})
  }
  clearSelection();render()
 },'Применить')
 let a=$('mA'),b=$('mB'),track=$('mTrack'),lo=$('mLo'),hi=$('mHi')
 a.disabled=b.disabled=!limit
 function draw(write){
  if(write){lo.value=print(low);hi.value=print(high)}
  a.value=pos(low);b.value=pos(high)
  a.setAttribute('aria-valuetext',label(low));b.setAttribute('aria-valuetext',label(high))
  let p=pos(low)/steps,q=pos(high)/steps
  track.style.setProperty('--from',100*p+'%');track.style.setProperty('--to',100*q+'%')
  a.style.zIndex=p+q>1?'3':'2';b.style.zIndex=p+q>1?'2':'3'
  let bounds={min:low,max:high,blank:$('mBlank').checked}
  $('mCount').textContent='В диапазоне · '+data.filter(r=>massPass34(r,{bounds})).length+' из '+data.length+' позиций проекта'
  $('error').textContent='';$('ok').disabled=false
 }
 function read(){
  let parse=t=>{let v=t.value.replace(/\s/g,'').replace(',','.');return /^(?:\d+(?:\.\d{0,3})?|\.\d{1,3})$/.test(v)?Number(v):NaN}
  let l=parse(lo),h=parse(hi)
  if(!(l>=0&&l<=h&&h<=limit)){
   $('ok').disabled=true;$('error').textContent='Укажите диапазон от 0 до '+label(limit)+' по возрастанию.';return false
  }
  low=l;high=h;draw(false);return true
 }
 a.oninput=()=>{low=Math.min(val(+a.value),high);draw(true)}
 b.oninput=()=>{high=Math.max(val(+b.value),low);draw(true)}
 track.onpointerdown=e=>{
  if(e.target!==track||e.button!==0||!limit)return
  let rect=track.getBoundingClientRect(),at=Math.max(0,Math.min(steps,Math.round((e.clientX-rect.left-9)/(rect.width-18)*steps)))
  let t=at<(pos(low)+pos(high))/2?a:b;t.value=at;t.oninput()
 }
 lo.oninput=hi.oninput=$('mBlank').onchange=read
 $('remove').onclick=()=>{delete filters.mass;clearSelection();$('dlg').close();render()}
 $('hide').onclick=()=>{$('dlg').close();hideCol('mass')}
 draw(true)
}

function filterBox(k){
if(k==='mass')return massFilter34()
if(k==='parentName')return ownerFilter33()
const list=[...new Set(k==='modified'?data.slice().sort((a,b)=>(modifiedTime(b)??-Infinity)-(modifiedTime(a)??-Infinity)).map(modifiedLabel):data.map(r=>filterValue(r,k)))]
if(k!=='modified')list.sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}))
modal('Фильтр · '+cols[k][0],'<button type="button" class="plain" id="hide">Скрыть столбец</button><input class="edit" id="find"  placeholder="Поиск значений"><div class="line" style="justify-content:space-between;margin:6px 0"><label class="option"><input type="checkbox" id="every">Все видимые</label><button type="button" class="plain" id="remove">Снять фильтр</button></div><div id="options">'+list.map((v,i)=>'<label><input type="checkbox" value="'+i+'" '+(!filters[k]||filters[k].has(v)?'checked':'')+'>'+(k==='color'?'<i class="swatch" style="background:'+v+'"></i>':'')+esc(v)+'</label>').join('')+'</div>',()=>{
if(k==='type'){look.showSpecs42=$('spMode42').checked;savePrefs()}
let s=new Set(visible().filter(x=>x.checked).map(x=>list[x.value]))
if(k==='type'&&!s.size&&look.showSpecs42){$('dlg').close();$('specTab').click();return}
if(!s.size){$('error').textContent='Выберите значение';return false}
if(s.size===list.length)delete filters[k];else filters[k]=s
clearSelection();render()
})
if(k==='type')$('options').insertAdjacentHTML('beforebegin','<label class="option"><input id="spMode42" type="checkbox" '+(look.showSpecs42?'checked':'')+'>Спецификация</label>')
$('hide').onclick=()=>{$('dlg').close();hideCol(k)}
let items=[...$('options').querySelectorAll('input')],visible=()=>items.filter(x=>!x.parentNode.hidden)
function tally(){let li=visible(),n=li.filter(x=>x.checked).length;$('every').checked=n===li.length;$('every').indeterminate=n>0&&n<li.length}
$('find').oninput=()=>{items.forEach(x=>{const value=list[x.value],query=$('find').value.toLowerCase();x.parentNode.hidden=!value.toLowerCase().includes(query)&&!(k==='mat'&&materialShort60(value).toLowerCase().includes(query))});tally()}
$('options').onchange=tally;$('every').onchange=()=>{visible().forEach(x=>x.checked=$('every').checked);tally()};tally()
$('remove').onclick=()=>{delete filters[k];clearSelection();$('dlg').close();render()}
}
$('clear').onclick=()=>{filters={};$('query').value='';clearSelection();render()}
$('layout').onclick=()=>{order=modelKeys60();width=defaults();persist();render()}
let filterClosed=new Set(),filterSig='',foldSet=closed
function render(){
 syncToolbars55()
delete filters.qty
if(buy&&!outside&&!specMode){buyView();return}
document.querySelector('footer .hint').hidden=specMode
if(!drawingsOpen&&!outside){
 $('tree').classList.toggle('active',!flat)
 $('flat').classList.toggle('active',flat)
}
if(specMode&&!outside){
$('tree').classList.toggle('active',!flat);$('flat').classList.toggle('active',flat)
adjustView();return
}
$('summary').textContent=''
$('specPanel').hidden=true
$('specTab').classList.remove('active')
let q=$('query').value.trim().toLowerCase(),filter=q||Object.keys(filters).length
prepare43();let issues=new Map(),dupes=duplicates33(),tips33=new Map()
for(let r of data){let issue=compareNames(r);if(issue)issues.set(r.id,issue)
let duplicate=dupes.get(r.filename)||(snapshot.duplicates?.[r.filename]?'Возможный дубль · '+snapshot.duplicates[r.filename]:'')
if(duplicate&&!ignored33(r,'dup'))tips33.set(r.id,duplicate)
if(!fileExcluded72(r)&&ambiguous43.has(r.id)&&!ignored33(r,'idx'))tips33.set(r.id,ambiguous43.get(r.id)+' · '+r.filename)
if(r.file&&!fileExcluded72(r)&&nameTypes.has(kind(r))&&!shortIndex(r)&&!ignored33(r,'idx')&&!/PolynomLib|PLib_/i.test(r.filename))tips33.set(r.id,[tips33.get(r.id),'Нет внутреннего индекса в имени файла'].filter(Boolean).join(' · '))}
let check=$('nameCheck'),onlyIssues=!!filters.nameCheck
check.hidden=outside||specMode||!!buy
check.setAttribute('aria-pressed',String(onlyIssues))
check.classList.toggle('hasIssues',issues.size>0)
check.textContent=onlyIssues?'Все строки · ×':!nameTypes.size?'Проверка выкл.':'Расхождения · '+issues.size
check.title=(onlyIssues?'Вернуть предыдущий вид':'Показать расхождения по всему изделию')+' · Строк с расхождениями: '+issues.size
if(!onlyIssues)check.title=nameTypes.size?check.title+' · '+[...nameTypes].map(k=>checkLabels[k]).join(', '):'Выбрать типы для проверки имён'
makeHead();$('clear').hidden=!filter
let baseMatch=r=>(!q||[r.idx,r.name,r.mark,r.mat,materialShort60(r.mat),r.layer,r.filename,parentLabel(r),notes[r.uid],modifiedLabel(r)].join(' ').toLowerCase().includes(q))&&Object.entries(filters).every(([k,s])=>k==='quick'?true:k==='nameCheck'?issues.has(r.id):k==='mass'?massPass34(r,s):k==='owner44'?ownerMatch44(r,s):k==='parentName'?matchOwner33(r,s):s.has(filterValue(r,k)))
matchForCount=baseMatch
let match=r=>baseMatch(r)&&(!filters.quick||quickMatch(r,[...filters.quick][0]))
const signature=JSON.stringify([snapshot.project,q,Object.entries(filters).map(([k,v])=>[k,[...v]])])
if(filterSig!==signature){filterSig=signature;filterClosed.clear();filterClosed.structure=false}
foldSet=filter?filterClosed:closed
const tree=new Map(),matches=new Set(data.filter(match).map(r=>r.id)),keep=new Set(matches)
$('rows').viewerModels=data.filter(r=>matches.has(r.id))
if(!flat&&filter)for(let id of matches){
let parent=data[id].parent
while(parent!=null&&!keep.has(parent)){keep.add(parent);parent=data[parent].parent}
}
for(let r of data)if(keep.has(r.id)){
if(!tree.has(r.parent))tree.set(r.parent,[])
tree.get(r.parent).push(r)
}
shown=[]
function visit(r,rails=[]){
if(!keep.has(r.id))return
let children=branchOrder(tree.get(r.id)||[])
shown.push({r,rails:flat?[]:rails,context:!matches.has(r.id),hasChild:!flat&&((look.showSpecs42||filters.quick?.has(7))&&r.spw?.length||children.some(x=>!foldSet.structure||!x.a))})
let visibleKids=flat||!foldSet.has(r.id)?children:foldSet.structure?children.filter(x=>x.a):[]
visibleKids.forEach((x,i)=>visit(x,[...rails,i===visibleKids.length-1]))
}
if(flat)shown=data.filter(r=>matches.has(r.id)).map(r=>({r,rails:[]}))
else visit(data[root.id])
sortRows()
const parents60=new Set(data.map(row=>row.parent))
const displayed=shown
shown=displayed.filter(x=>!x.context)
$('rows').innerHTML=displayed.map(({r,rails,context,hasChild})=>{
const level=modelDepth64(r)
const lines=railMarkup64(rails)
const secondLine=indexShowsName63()&&r.name
const code=look.decimal60?r.mark||'—':filenameColumn(r)
let idx='<div class="branch">'+lines+(!flat?(hasChild?'<button class="plain tw treeSlot64" data-fold aria-label="Свернуть или раскрыть ветку">'+icon(foldSet.has(r.id)?'right':'down')+'</button>':'<i class="treeSlot64" aria-hidden="true"></i>'):'')+(r.file?'<button class="plain open modelSlot64" data-open title="Открыть в КОМПАСе · '+esc(r.filename)+'">'+icon(r.a?'tree':'box')+'</button>':'<span class="modelSlot64 missingModel64" title="Нет отдельного файла · '+esc(r.filename)+'">'+icon(r.a?'tree':'box')+'</span>')+'<span class="indexText63"><span class="indexCode63">'+(r.excluded?'⊘ ':'')+esc(code)+'</span>'+(secondLine?'<span class="indexName63" data-index-name63>'+esc(r.name)+'</span>':'')+'</span></div>'

let cells={idx,preview:visibleCols().includes('preview')?thumbCell(r):'',parentName:parentCell(r),comment:'<input class="note" aria-label="Комментарий" maxlength="8000" title="Общий комментарий к модели" placeholder="Написать…" value="'+esc(notes[r.uid]||'')+'">',pdf:r.pdf.length?'<button class="plain pdf" data-pdf title="'+esc(snapshot.files[r.pdf[0]])+'">'+icon('doc')+esc(pdf33Title(r.pdf[0]))+'</button>':'—',type:badge64(typeKey64(r)),color:!r.color?'—':'<span class="swatch" style="background:'+r.color+'"></span>',mat:esc(materialShort60(r.mat)),docs:modelLinks(r)}
return '<tr data-font="'+rowType(r)+'" data-id="'+r.id+'" data-depth="'+level+'"'+assemblyAppearance64(r,level)+' title="'+esc([r.filename,skipped71(r)].filter(Boolean).join(' · '))+'" class="'+(context?'context ':'')+(r.excluded?'dim ':'')+(r.a?'asm ':'')+(r.id===root.id?'root ':'')+'"><td class="center">'+(context?'<span title="Родительская сборка вне фильтра">↳</span>':'<input type="checkbox" title="'+(r.a?'Двойной клик — выбрать видимую ветку':'Выбрать строку')+'">')+(r.a&&parents60.has(r.id)?'<button class="plain branchSelect60" data-branch60 title="Выделить всю ветку" aria-label="Выделить всю ветку">▸</button>':'')+'</td>'+visibleCols().map(k=>{
let note33=k==='idx'?tips33.get(r.id):'',issue=issues.get(r.id),warn=issue&&(k==='idx'||issue.fields.includes(k))
const indexTitle=k==='idx'?[indexTooltip63(r),note33,warn?issue.tip:''].filter(Boolean).join('\n'):''
let key=r.id+'-'+k,editKey=k==='idx'&&look.decimal60?'mark':k,c=paint[key],ink=c&&parseInt(c.slice(1,3),16)*.299+parseInt(c.slice(3,5),16)*.587+parseInt(c.slice(5),16)*.114<135?'white':'#162f46'
return '<td title="'+esc(indexTitle||(note33?note33+(warn?' · '+issue.tip:''):warn?issue.tip:k==='parentName'?(parentNumber(r)||'—'):k==='qty'?'Количество в родительской сборке':k==='total'?'Количество по этой ветке':k==='mass'?'Масса одной единицы, г':k==='idx'&&r.file?'Двойной щелчок — переименовать · '+r.idx+r.filename.slice(-4):k==='type'||k==='idx'?(r.file?'Открыть · ':'Нет отдельного файла · ')+r.filename:value(r,k)))+'" data-key="'+key+'" '+(labels[editKey]&&!(r.a&&k==='mat')?'data-k="'+editKey+'"':'')+' class="'+(['qty','mass','total'].includes(k)?'num':['docs','pdf','color'].includes(k)?'center':'')+((labels[editKey]&&propertyChanged(r,initial[r.id],editKey)||k==='idx'&&indexShowsName63()&&propertyChanged(r,initial[r.id],'name'))?' changed':'')+(note33?' pos33':'')+(k==='idx'&&secondLine?' indexTwo63':'')+(warn?' nameMismatch':'')+(c?' painted':'')+'" style="'+(c?'--paint:'+c+';--ink:'+ink:'')+'">'+(warn&&k!=='idx'?'<span class="ndText">'+(k==='mark'&&/^[A-ZА-ЯЁ]{4}[.]\d+/iu.test(r.mark.trim())?esc(r.mark):nameDelta(issue.fileTitle,r[k]))+'</span>':(cells[k]??esc(value(r,k))))+'</td>'
}).join('')+'</tr>'
}).join('')


$('empty').textContent=onlyIssues&&!issues.size?'Для выбранных типов расхождений нет. Нажмите «Все строки», чтобы вернуться.':'Ничего не найдено. Измените запрос или фильтры.'
$('empty').hidden=!!displayed.length
$('allRows43').textContent=shown.length<data.length?'Показать всё · '+shown.length+' из '+data.length:'Все позиции · '+data.length
$('owner44').hidden=$('allRows43').hidden=!!buy||specMode||outside
updateOwnerCaption59()
mainSpecs42(foldSet);tallyFiles();observeThumbs($('rows'))
$('titleidx').textContent=shortIndex(data[root.id])
document.querySelector('h1').textContent=data[root.id].name
$('undo').disabled=!historyList.length
$('review').textContent='Применить изменения · '+diffs().length
$('review').disabled=!diffs().length
$('tree').classList.toggle('active',!drawingsOpen&&!flat);$('flat').classList.toggle('active',!drawingsOpen&&flat)
$('fold').disabled=flat
$('fold').title=foldSet.structure&&foldSet.size?'Развернуть всё':'Свернуть всё'
$('fold').textContent=$('fold').title
sync()
}
function sync(){
$('export').textContent=selected.size?'Экспорт · '+selected.size:'Экспорт'
$('fill').disabled=!selected.size;$('open').disabled=selected.size!==1
$('rows').querySelectorAll('[data-key]').forEach(x=>x.classList.toggle('picked',picked.has(x.dataset.key)))
let n=0
const totals=new Map(),checks=new Map()
for(let i=data.length-1;i>=0;i--){
 const row=data[i],total=(totals.get(row.id)||0)+1,count=(checks.get(row.id)||0)+Number(selected.has(row.id))
 totals.set(row.id,total);checks.set(row.id,count)
 if(row.parent!=null){
  totals.set(row.parent,(totals.get(row.parent)||0)+total)
  checks.set(row.parent,(checks.get(row.parent)||0)+count)
 }
}
for(const tr of $('rows').children){
if(!tr.hasAttribute('data-id'))continue
const id=+tr.dataset.id,on=selected.has(id)
if(!tr.classList.contains('context')){
 n+=on;tr.classList.toggle('sel',on);tr.querySelector('input').checked=on
}
const toggle=tr.querySelector('[data-branch60]'),count=checks.get(id)
if(toggle)toggle.setAttribute('aria-pressed',count===totals.get(id)?'true':count?'mixed':'false')
}
$('all').checked=n>0&&n===shown.length;$('all').indeterminate=n>0&&n<shown.length
$('status').textContent=picked.size?'Ячеек '+picked.size:'Строк '+selected.size
$('batch').disabled=![...selected].some(i=>!data[i].a)
$('more').disabled=!selected.size
}
$('legend').onclick=()=>{
const line=(example,text,css='',style='')=>'<div class="ex '+css+'" style="'+style+'">'+example+'</div><div>'+text+'</div>'
const tag=t=>'<span class="tag '+t+'">'+t+'</span>'
modal('Легенда таблицы','<div id="keyGuide"><h3>Иерархия и типы</h3>'+
line(icon('tree')+'Главная сборка','Корень проекта. Линии слева показывают, куда входит каждый компонент.','','background:var(--ui-root);color:var(--rootInk);font-weight:600')+
line('└─ <span class="tag Сборка">Подсборка</span>','Сборка внутри другой сборки. Стрелка раскрывает или сворачивает ветку.','','background:var(--ui-sub)')+
line('　└─ <span class="tag Сборка">Подсборка</span>','Фон строки отмечает вложенность на втором уровне и глубже.','','background:var(--ui-deep)')+
line(tag('Деталь')+tag('ПКИ'),'Деталь или покупное комплектующее изделие (ПКИ).')+
line(tag('Крепёж'),'Винты, болты, гайки и другие крепёжные изделия.')+
'<h3>Состояние и выбор</h3>'+
line('⊘ '+tag('Деталь'),'Зачёркнутый компонент исключён в КОМПАСе. Его ветка пропускается в закупке и Excel.','dim')+
line('↳　Родитель','Строка вне фильтра показывает путь к совпадению. В общий выбор она не входит.')+
line('☑　Строка','Галочка отмечает выбранную строку. Подсветка также появляется при наведении.','','background:var(--ui-sel)')+
line('Рамка ячейки','Ячейка выделена для работы с её содержимым или заливкой.','keySelect')+
line('Дата изменения','Время последнего сохранения файла модели на диске при считывании сборки. Чтобы получить свежие даты, нажмите «Обновить». Прочерк означает, что дата недоступна.')+
line('Правки чертежей','Жёлтая строка — несохранённые правки. Зелёная — чертёж записан в этом сеансе. Прочерк в предпросмотре означает, что миниатюра недоступна.')+line('Расхождение','Красная полоса отмечает различие между именем файла без индекса и названием в КОМПАСе. Красным выделена замена, зачёркнут лишний символ. Жёлтая черта отмечает пропуск. Наведите на неё для подсказки. Выберите одну или несколько строк и нажмите ПКМ для переноса названий из файлов или из КОМПАСа. Обозначение редактируется отдельно. Кнопка «Расхождения» покажет такие строки.','nameMismatch')+
line('Правка','Свойство изменено в таблице. Для записи в модель нажмите «Применить изменения».','keyChange')+
line('Заливка','Цвет, заданный вручную, виден только вам. Цвет модели задаётся отдельно.','','background:#c9d7ff;color:#162f46')+
'<h3>Файлы и закупка</h3>'+
line('◇　/　—','Ромб — нет отдельного файла модели. Прочерк — нет значения или связанного документа.')+
line(icon('doc')+'CDW · SPW · <span class="pdf">PDF</span>','Чертёж, спецификация и PDF. Двойной щелчок по типу открывает модель, по строке SPW — спецификацию.')+
line('<span style="color:#d69028;font-size:18px">△</span> Материал','В закупке материал указан не для всех вхождений. Раскройте строку для проверки.')+'</div>')
}
