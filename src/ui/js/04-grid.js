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
// The icons of the documents in the chosen order. The button of the specification belongs to the assemblies of the structure.
const docIcons110={model:'Модель',doc:'Чертёж',spec:'Спецификация',pdf:'PDF'}
function docOrder110(){
 const own=(Array.isArray(look.docOrder110)?look.docOrder110:[]).filter((k,i,all)=>Object.hasOwn(docIcons110,k)&&all.indexOf(k)===i)
 return [...own,...Object.keys(docIcons110).filter(k=>!own.includes(k))]
}
function showsSpecs110(){return look.marks98?.specs!==false}
function modelLinks(r,specs=false){
 const hasModel=!!r.file&&/[.](a3d|m3d)$/i.test(r.filename)
 const modelIcon=icon(r.a?'tree':'box')
 const absent=(label,content,cls='')=>'<span class="docMissing61'+cls+'" title="'+esc(label)+'" role="img" aria-label="'+esc(label)+'">'+content+'</span>'
 const active=(attribute,label,content,tooltip=label)=>'<button type="button" class="plain" '+attribute+' aria-label="'+esc(label)+'" title="'+esc(tooltip)+'">'+content+'</button>'
 const model=hasModel?active('data-open','Открыть модель',modelIcon,'Открыть модель · '+baseName77(r.filename)):absent('Нет 3D-модели',modelIcon)
 const count=r.docs.length
 const drawing=count?active('data-doc',count===1?'Открыть чертёж':'Выбрать чертёж',icon('doc'),
  count===1?'Открыть чертёж · '+(baseName77(snapshot.files[r.docs[0]])||'CDW'):'Связанных чертежей · '+count):absent('Нет чертежа КОМПАС',icon('doc'))
 const key=r.pdf[0],formats=(snapshot.pdfFormats?.[key]||'').trim().split(/\s+/).filter(Boolean)
 const label=formats.length?formats[0]+(formats.length>1?' ('+formats.length+')':''):'PDF'
 const tip=[formats.length?'Форматы листов · '+formats.join(' '):'Форматы листов недоступны',
  formats.length?'Всего листов · '+formats.length:'',baseName77(snapshot.files[key])].filter(Boolean).join('\n')
 const pdf=key?active('data-pdf','Открыть PDF',esc(label),tip):absent('Нет PDF','PDF',' noPdf110')
 const sheets=r.spw||[]
 const spec=!r.a?'<span aria-hidden="true"></span>':sheets.length?active('data-spw110',sheets.length===1?'Открыть спецификацию':'Выбрать спецификацию','СП',
  sheets.length===1?'Открыть спецификацию · '+(baseName77(snapshot.files[sheets[0]])||'SPW'):'Спецификаций · '+sheets.length):absent('Нет спецификации','СП')
 const cells={model,doc:drawing,spec,pdf},order=docOrder110().filter(k=>k!=='spec'||specs)
 return '<span class="docGrid61" style="grid-template-columns:'+order.map((k,i)=>k!=='pdf'?'minmax(18px,28px)':i===order.length-1?'minmax(44px,1fr)':'minmax(44px,64px)').join(' ')+'">'+order.map(k=>cells[k]).join('')+'</span>'
}
let fitted={}
function longer60(a,b,measure){return measure(a)>=measure(b||'')?a:b}
function fitModels(){
 let measure=measureCells(table)
 let limits={idx:fullFile?514:pairs83.size?444:354,fname:380,name:325,mat:290,mark:275,parentName:300,comment:250}
 for(let k of visibleCols()){
  if(width[widthKey(k)])continue
  if(k==='docs'){fitted[k]=Math.max(showsSpecs110()?175:144,measure(cols[k][0])+36);continue}
  let heading=measure(cols[k][0])+(k==='qty'?40:k==='idx'||k==='parentName'?70:k==='fname'?122:52)
  let w={preview:130,pdf:73,comment:130,type:135}[k]||0
  if(k==='pdf'&&look.pdfSheets!==false)for(let r of data)if(r.pdf.length)w=Math.max(w,Math.min(295,measure(pdf33Title(r.pdf[0]))+45))
  if(!['preview','docs','pdf','color'].includes(k))for(let r of data){
   let pad=k==='idx'?92:k==='type'?35:24
   if(k==='idx'&&!flat)for(let par=r.parent;par!=null;par=data[par].parent)pad+=18
   w=Math.max(w,measure(k==='idx'?longer60(longer60(filenameColumn(r),r.mark,measure),indexShowsName63()?r.name:'',measure):k==='mat'?materialShort60(r.mat):k==='type'?typeLabel60(r):value(r,k))+pad)
   // The differing part of a name is often at its end, so the whole line has to fit.
   if(k==='idx'&&pairs83.has(r.id))w=Math.max(w,measure(look.decimal60?r.mark:filenameColumn(r))+measure(r.name)+pad+12)
  }
  fitted[k]=Math.max(heading,Math.min(w,limits[k]||320))
 }
}
function widthKey(k){return k==='idx'&&fullFile?'fullFile':k}
function colWidth(k){if(foldedColumn38('main',k))return foldWidth38;return width[widthKey(k)]||fitted[k]||cols[k][1]}
function setColWidth(k,w){width[widthKey(k)]=Math.round(w)}


function size(){
table.style.width=((look.mainGap36||35)+visibleCols().reduce((a,k)=>a+colWidth(k),0))+'px'
$('columns').innerHTML='<col style="width:'+(look.brackets111!==false&&!flat?Math.max(46,look.mainGap36||0):look.mainGap36||35)+'px">'+visibleCols().map(k=>'<col style="width:'+colWidth(k)+'px">').join('')
}
// Modes of a column under its title. A narrow column shows the current one only, and a click takes the next.
const ownerModes80=[['idx','Внутр.','Внутренний индекс'],['mark','Децим.','Децимальный номер'],['name','Наим.','Наименование']]
function modes80(list,current){
 return '<div class="modes80" role="group" data-count80="'+list.length+'">'+list.map(([k,text,tip])=>'<button type="button" class="plain" data-mode80="'+k+'" aria-pressed="'+(k===current)+'" title="'+tip+'">'+text+'</button>').join('')+'</div>'
}
function pickMode80(button){
 const all=[...button.parentNode.querySelectorAll('[data-mode80]')],on=button.getAttribute('aria-pressed')==='true'
 if(!on)return button.dataset.mode80
 return all.some(x=>x!==button&&x.offsetWidth)?null:all[(all.indexOf(button)+1)%all.length].dataset.mode80
}
function makeHead(){
fitModels();size()
heads.innerHTML='<th class="center"><input type="checkbox" id="all" title="Все видимые строки · ПКМ — выбрать столбцы"></th>'+visibleCols().map(k=>{
 const active=sortKey===k,dir=active?(direction>0?'↑':'↓'):'↕'
 const sort=k==='idx'||k==='qty'||k==='parentName'||k==='fname'
 const modes=k==='parentName'?modes80(ownerModes80,parentMode):k==='idx'?modes80(ownerModes80.slice(0,2),look.decimal60?'mark':'idx'):k==='fname'?modes80([['full','С инд.','Имя файла с индексом'],['bare','Без инд.','Имя файла без индекса']],look.fileIndex77===false?'bare':'full'):''
 const title=k==='idx'?'Переключить внутренний индекс и децимальный номер. Сейчас '+(look.decimal60?'децимальный номер':'внутренний индекс'):k==='fname'?'Показать имя файла '+(look.fileIndex77===false?'с индексом':'без индекса'):'Сортировать · убывание, возрастание, дерево'
 const filter=['qty','idx'].includes(k)?'':'<button class="plain filter '+(filters[k]?'active':'')+'" title="Фильтр · '+esc(cols[k][0])+'">'+icon('down')+'</button>'
 return '<th data-col="'+k+'" '+(active?'aria-sort="'+(direction>0?'ascending':'descending')+'"':'')+'><div class="head"><span draggable="true" '+(k==='idx'?'data-index60 role="button" tabindex="0"':k==='fname'?'data-file77 role="button" tabindex="0"':'')+' title="'+esc(title)+'">'+(!sort&&active?dir+' ':'')+esc(cols[k][0])+'</span>'+(sort?'<button class="plain sort60" data-sort60="'+k+'" title="'+(k==='idx'?'Сортировать по внутреннему индексу':k==='parentName'?'Сортировать по родительской сборке':k==='fname'?'Сортировать по имени файла':'Сортировать по количеству')+'" aria-label="Сортировка">'+dir+'</button>':'')+filter+modes+'</div><i class="resize" title="Потяните для изменения ширины"></i></th>'
}).join('')
$('all').onchange=()=>{picked.clear();shown.forEach(({r})=>$('all').checked?selected.add(r.id):selected.delete(r.id));sync()}
}
function toggleIndex60(){look.decimal60=!look.decimal60;delete filters.idx;savePrefs();render()}
function toggleFile77(){look.fileIndex77=look.fileIndex77===false;delete filters.fname;savePrefs();render()}
heads.addEventListener('keydown',e=>{if(e.target.matches('span[data-file77]')&&['Enter',' '].includes(e.key)){e.preventDefault();toggleFile77()}if(e.target.matches('[data-index60]')&&['Enter',' '].includes(e.key)){e.preventDefault();toggleIndex60()}})
heads.onclick=e=>{
 const mode=e.target.closest('[data-mode80]')
 if(mode){
  const next=pickMode80(mode),col=mode.closest('th').dataset.col
  if(next&&col==='idx')toggleIndex60()
  if(next&&col==='fname')toggleFile77()
  if(next&&col==='parentName'){changeParentMode(next);clearSelection();persist();render()}
  return
 }
 if(e.target.closest('[data-index60]'))return toggleIndex60()
 if(e.target.closest('[data-file77]'))return toggleFile77()
 const sort=e.target.closest('[data-sort60]')
 if(sort){cycleModelSort63(sort.dataset.sort60);return}if(e.target.closest('.filter'))filterBox(e.target.closest('th').dataset.col)}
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
 syncToolbars55();syncView74()
delete filters.qty
if(buy&&!outside&&!specMode){buyView();return}
document.querySelector('footer .hint').hidden=specMode
if(specMode&&!outside){
adjustView();return
}
$('summary').textContent=''
$('specPanel').hidden=true
$('specTab').classList.remove('active')
let q=$('query').value.trim().toLowerCase(),filter=q||Object.keys(filters).length
prepare43();pairs83=new Set();let issues=issues80=new Map(),dupes=duplicates33(),tips33=notes88=new Map(),drawn88=drawings88()
for(let r of data){let issue=compareNames(r);if(issue)issues.set(r.id,issue)
if(listed83(r,issue))pairs83.add(r.id)
let duplicate=dupes.get(r.filename)||(snapshot.duplicates?.[r.filename]?'Возможный дубль · '+snapshot.duplicates[r.filename]:'')
if(duplicate&&!ignored33(r,'dup'))tips33.set(r.id,duplicate)
if(!fileExcluded72(r)&&ambiguous43.has(r.id)&&!ignored33(r,'idx'))tips33.set(r.id,ambiguous43.get(r.id))
if(r.file&&!fileExcluded72(r)&&nameTypes.has(kind(r))&&!shortIndex(r)&&!ignored33(r,'idx')&&!/PolynomLib|PLib_/i.test(r.filename))tips33.set(r.id,[tips33.get(r.id),'Нет внутреннего индекса в имени файла'].filter(Boolean).join(' · '))}
let check=$('nameCheck'),onlyIssues=!!filters.nameCheck
check.hidden=outside||specMode||!!buy
check.setAttribute('aria-pressed',String(onlyIssues))
check.classList.toggle('hasIssues',issues.size>0)
check.textContent=onlyIssues?'Все строки · ×':!nameTypes.size?'Проверка выкл.':'Расхождения · '+issues.size
check.title=(onlyIssues?'Вернуть предыдущий вид':'Показать расхождения по всему изделию')+' · Строк с расхождениями: '+issues.size
if(!onlyIssues)check.title=nameTypes.size?check.title+' · '+[...nameTypes].map(k=>checkLabels[k]).join(', '):'Выбрать типы для проверки имён'
makeHead();$('clear').hidden=!filter
let baseMatch=r=>(!q||[r.idx,r.name,r.mark,r.mat,materialShort60(r.mat),r.layer,r.filename,parentLabel(r),notes[r.uid],modifiedLabel(r)].join(' ').toLowerCase().includes(q))&&Object.entries(filters).every(([k,s])=>k==='quick'?true:k==='nameCheck'?pairs83.has(r.id):k==='mass'?massPass34(r,s):k==='owner44'?ownerMatch44(r,s):k==='parentName'?matchOwner33(r,s):s.has(filterValue(r,k)))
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
const issue77=issues.get(r.id),pair80=issue77?pairs80(r,issue77):{}
let idx='<div class="branch">'+lines+(!flat?(hasChild?'<button class="plain tw treeSlot64" data-fold aria-label="Свернуть или раскрыть ветку">'+icon(foldSet.has(r.id)?'right':'down')+'</button>':'<i class="treeSlot64" aria-hidden="true"></i>'):'')+'<button class="plain open modelSlot64'+(r.file?'':' missingModel64')+'" data-card105 title="Карточка объекта'+(r.file?'':' · нет отдельного файла')+'" aria-label="Карточка объекта">'+icon(r.a?'tree':'box')+'</button>'+marks88(r,drawn88)+'<span class="indexText63"><span class="indexCode63">'+(r.excluded?'⊘ ':'')+(look.decimal60&&pair80.mark||esc(code))+'</span>'+(secondLine||pair80.name!=null?'<span class="indexName63" data-index-name63>'+(pair80.name??esc(r.name))+'</span>':'')+'</span></div>'

let cells={idx,fname:!r.file?'—':'<span class="ndText">'+(issue77&&r.idx.endsWith(fileTitle77(r))&&fileTitle77(r).endsWith(issue77.fileTitle)?esc(fileTitle77(r).slice(0,fileTitle77(r).length-issue77.fileTitle.length))+pair80.file:esc(fileTitle77(r)))+'</span>',preview:visibleCols().includes('preview')?thumbCell(r):'',parentName:parentCell(r),comment:'<input class="note" aria-label="Комментарий" maxlength="8000" title="Общий комментарий к модели" placeholder="Написать…" value="'+esc(notes[r.uid]||'')+'">',pdf:r.pdf.length?'<button class="plain pdf" data-pdf title="'+esc(baseName77(snapshot.files[r.pdf[0]]))+'">'+icon('doc')+esc(pdf33Title(r.pdf[0]))+'</button>':'—',type:badge64(typeKey64(r)),color:!r.color?'—':'<span class="swatch" style="background:'+r.color+'"></span>',mat:esc(materialShort60(r.mat)),docs:modelLinks(r,showsSpecs110())}
return '<tr data-font="'+rowType(r)+'" data-id="'+r.id+'" data-depth="'+level+'"'+assemblyAppearance64(r,level)+' title="'+esc([baseName77(r.filename),skipped71(r)].filter(Boolean).join(' · '))+'" class="'+(context?'context ':'')+rowSize111(r)+(r.excluded?'dim ':'')+(r.a?'asm ':'')+(r.id===root.id?'root ':'')+(Object.keys(labels).some(k=>propertyChanged(r,initial[r.id],k))?'edited99 ':'')+'"><td class="center">'+(context?'<span title="Родительская сборка вне фильтра">↳</span>':'<input type="checkbox" title="'+(r.a?'Двойной клик — выбрать видимую ветку':'Выбрать строку')+'">')+(r.a&&parents60.has(r.id)?'<button class="plain branchSelect60" data-branch60 title="Выделить всю ветку" aria-label="Выделить всю ветку">▸</button>':'')+'</td>'+visibleCols().map(k=>{
let note33=k==='idx'?tips33.get(r.id):'',issue=issues.get(r.id),warn=issue&&(k==='idx'||k==='fname'||issue.fields.includes(k))
const indexTitle=k==='idx'?indexTooltip63(r,[note33,warn?issue.tip:'']):k==='fname'&&r.file?fullFileName(r)+(warn?'\n\n⚠ '+issue.tip:''):''
let key=r.id+'-'+k,editKey=k==='idx'&&look.decimal60?'mark':k==='fname'&&r.file?'idx':k,c=paint[key]
return '<td title="'+esc(indexTitle||(note33?note33+(warn?' · '+issue.tip:''):warn?'⚠ '+issue.tip:k==='parentName'?(parentNumber(r)||'—'):k==='qty'?'Количество в родительской сборке':k==='total'?'Количество по этой ветке':k==='mass'?'Масса одной единицы, г':k==='idx'&&r.file?'Двойной щелчок — переименовать · '+r.idx+r.filename.slice(-4):k==='type'||k==='idx'?(r.file?'Открыть · '+baseName77(r.filename):'Нет отдельного файла'):value(r,k)))+'" data-key="'+key+'" '+(labels[editKey]&&!(r.a&&k==='mat')?'data-k="'+editKey+'"':'')+' class="'+(['qty','mass','total'].includes(k)?'num':['docs','pdf','color'].includes(k)?'center':'')+((labels[editKey]&&propertyChanged(r,initial[r.id],editKey)||k==='idx'&&(indexShowsName63()&&propertyChanged(r,initial[r.id],'name')||propertyChanged(r,initial[r.id],'idx')||propertyChanged(r,initial[r.id],'mark')))?' changed':'')+(note33?' pos33':'')+(k==='idx'&&secondLine?' indexTwo63':'')+(warn?' nameMismatch':'')+(c?' painted':'')+'" style="'+(c?'--paint:'+c:'')+'">'+(warn&&!['idx','fname'].includes(k)?'<span class="ndText">'+(k==='mark'&&/^[A-ZА-ЯЁ]{4}[.]\d+/iu.test(r.mark.trim())?esc(r.mark):pairs80(r,issue)[k])+'</span>':(cells[k]??esc(value(r,k))))+'</td>'
}).join('')+'</tr>'
}).join('')


$('empty').textContent=onlyIssues&&!issues.size?'Для выбранных типов расхождений нет. Нажмите «Все строки», чтобы вернуться.':'Ничего не найдено. Измените запрос или фильтры.'
$('empty').hidden=!!displayed.length
$('allRows43').textContent=shown.length<data.length?'Показать всё · '+shown.length+' из '+data.length:'Все позиции · '+data.length
$('owner44').hidden=specMode||outside;$('allRows43').hidden=!!buy||specMode||outside
updateOwnerCaption59()
mainSpecs42(foldSet);tallyFiles();observeThumbs($('rows'))
$('titleidx').textContent=shortIndex(data[root.id])
document.querySelector('h1').textContent=data[root.id].name
$('undo').disabled=!historyList.length
$('review').textContent='Применить изменения · '+diffs().length
$('review').disabled=!diffs().length
$('fold').disabled=flat
$('fold').textContent=foldSet.structure&&foldSet.size?'Развернуть всё':'Свернуть всё'
$('fold').title=$('fold').textContent+' · СКМ — сжать или развернуть строки'
sync();tintCells76();syncSqueeze104();brackets111()
}
// One strength for every filled cell. The text colour follows the resulting shade.
function fillAlpha76(){const n=look.fillAlpha76;return Number.isInteger(n)&&n>=10&&n<=100?n:40}
function tintCells76(){
 // Pastels on a dark background turn muddy grey, so dark themes get a weaker fill.
 const style=document.body.style,a=fillAlpha76()/100*(dark?.55:1)
 style.setProperty('--fill76',a*100+'%')
 for(const td of $('rows').querySelectorAll('td.painted')){
  const base=style.getPropertyValue('--ui-'+(td.parentNode.dataset.assemblyLevel64||'surface')).trim(),color=td.style.getPropertyValue('--paint').trim()
  const part=(c,i)=>parseInt(c.slice(i,i+2),16)
  td.style.setProperty('--ink',ink('#'+[1,3,5].map(i=>Math.round(part(color,i)*a+part(base,i)*(1-a)).toString(16).padStart(2,'0')).join('')))
 }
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
 const tone=(mode,name)=>'<span style="color:var(--mode-'+mode+');display:flex">'+icon(name)+'</span>'
 modal('Легенда','<div id="keyGuide"><h3>Иерархия и типы</h3>'+
 line(icon('tree')+badge64('root'),'Главная сборка. Линии слева показывают, куда входит каждый компонент.','','background:var(--ui-root);color:var(--assembly-root-ink64)')+
 line(icon('tree')+badge64('sub'),'Подсборка. Стрелка раскрывает или сворачивает ветку.','','background:var(--ui-sub);color:var(--assembly-sub-ink64)')+
 line('└─ '+icon('tree')+badge64('sub'),'Другой фон отмечает вложенность на втором уровне и глубже.','','background:var(--ui-deep);color:var(--assembly-deep-ink64)')+
 line(icon('box'),'Значок перед обозначением открывает карточку объекта: свойства, связи, состав, замечания и комментарий. Файл открывается из столбца «Документы».')+
 line(badge64('part')+badge64('bought'),'Деталь и покупное комплектующее изделие (ПКИ).')+
 line(badge64('fastener')+badge64('spec'),'Крепёж и спецификация. Подписи и цвета меняются в настройках.')+
 '<h3>Обозначение и имя файла</h3>'+
 line('<span>'+pairText80('Крышка верхняя','Крышка нижняя')[0]+'</span>','Наименование не совпадает с именем файла, отличие подсвечено. Исправить можно в окне красной кнопки. Двойной щелчок по тексту открывает правку.')+
 line('<span>'+pairText80('Крышка','Крышкаа')[0]+'</span>','Черта отмечает место, где в другой строке есть лишние буквы.')+
 line('<span>'+modes80(ownerModes80.slice(0,2),'idx')+'</span>','Режим столбца под его заголовком. Подсвечен текущий. В узком столбце виден только он, щелчок включает следующий.')+
 line('Заголовок',(foldButtons107[foldButton107()][1]?foldButtons107[foldButton107()][1]+' сворачивает столбец или строку. ':'')+'Щелчок по узкой полоске раскрывает столбец. '+(foldButton107()==='right'?'Ctrl + ':'')+'ПКМ открывает меню столбца: режим, сортировка, фильтр, ширина и выбор столбцов.')+
 line('Расхождение','Красная полоса отмечает ячейки с расхождением. Кнопка «Расхождения» покажет только такие строки. ПКМ переносит названия из файлов или из КОМПАСа.','nameMismatch')+
 line('Имя файла','Столбец без расширения. Щелчок по заголовку скрывает или возвращает индекс.')+
 '<h3>Состояние и выбор</h3>'+
 line('⊘ '+badge64('part'),'Компонент исключён в КОМПАСе. Его ветка пропускается в закупке и Excel.','dim')+
 line('↳　Родитель','Строка вне отбора показывает путь к совпадению. Её можно править, но в общий выбор она не входит.')+
 line('☑　Строка','Отмеченная строка. Стрелки переходят по строкам, пробел ставит отметку.','','background:var(--ui-sel)')+
 line('Рамка ячейки','Ячейка выделена для работы с её содержимым или заливкой.','keySelect')+
 line('Правка','Свойство изменено в таблице. Для записи в модель нажмите «Применить изменения».','keyChange')+
 line('Заливка','Цвет, заданный вручную, виден только вам. Цвет модели задаётся отдельно.','','background:#c9d7ff;color:#162f46')+
 line('Дата изменения','Время последнего сохранения файла модели. Чтобы получить свежие даты, нажмите «Обновить».')+
 '<h3>Документы</h3>'+
 line('<span style="color:var(--doc-model);display:flex">'+icon('box')+'</span><span style="color:var(--doc-drawing);display:flex">'+icon('doc')+'</span><span style="color:var(--doc-pdf)">А3 (2)</span>','Модель, чертёж и PDF. Рядом с PDF указаны формат и число листов. Щелчок открывает файл, бледный значок означает, что файла нет.')+
 line('—','Нет значения или связанного документа.')+
 '<h3>Чертежи</h3>'+
 line('Жёлтая строка','Есть несохранённые правки чертежа.','','background:linear-gradient(#ecac2833,#ecac2833),var(--ui-surface);box-shadow:inset 4px 0 #e9aa31')+
 line('Зелёная строка','Чертёж записан в этом сеансе.','','background:linear-gradient(#35ae7629,#35ae7629),var(--ui-surface);box-shadow:inset 4px 0 #35ae76')+
 line('<span>'+pairText80('Крышка верхняя','Крышка нижняя')[1]+'</span>','Подсвеченное в поле чертежа отличается от модели. Значение модели стоит под ним, ровно строка под строкой. Подпись или значение со стрелкой ставит этот вариант в чертёж.')+
 line('<span class="count85">2</span>','Число замечаний к детали или чертежу. Галочка — исправлено, но ещё не применено. Щелчок открывает окно, где их можно исправить.')+
 line('<span class="count85 good88">3</span>','Число связей: чертежи, спецификации, PDF и сборки, куда входит компонент. Щелчок открывает список.')+
 line('Ra ⚠','Нет общего знака шероховатости, значения или знака в скобках.')+
 '<h3>Мышь и клавиши</h3>'+
 line('Колесо · нажать','Сжимает строку в одну линию или возвращает её. Для всех строк сразу — значок со встречными стрелками на кнопке «Свернуть всё».')+
 line('Shift + колесо','Высота строк.')+
 line('Двойной щелчок','Правка обозначения, наименования, имени файла и материала. Enter — принять, Esc — отменить, Tab — следующая ячейка.')+
 line('Shift + пробел','Отмечает диапазон в просмотре.')+
 '<h3>Режимы и закупка</h3>'+
 line(tone('tree','tree')+tone('spec','doc')+tone('draw','doc'),'Структура, спецификации и чертежи. Вид чертежей сохраняется при переключении.')+
 line('<span style="color:#d69028;font-size:18px">△</span> Материал','В закупке материал указан не для всех вхождений. Раскройте строку для проверки.')+'</div>')
}
