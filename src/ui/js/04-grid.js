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
function showsSpecs110(){return structureSpw200()&&layer200('specs')}
function modelLinks(r,specs=false){
 const hasModel=!!r.file&&/[.](a3d|m3d)$/i.test(r.filename)
 // The left button (card) has the sheet of the card, this one opening the model has the cube (three cubes for an assembly).
 const modelIcon=icon(r.a?'asm113':'box')
 const absent=(label,content,cls='')=>'<span class="docMissing61'+cls+'" title="'+esc(label)+'" role="img" aria-label="'+esc(label)+'">'+content+'</span>'
 const active=(attribute,label,content,tooltip=label)=>'<button type="button" class="plain" '+attribute+' aria-label="'+esc(label)+'" title="'+esc(tooltip)+'">'+content+'</button>'
 const model=hasModel?active('data-open','Открыть модель',modelIcon,'Открыть модель · '+baseName77(r.filename)):absent('Нет 3D-модели',modelIcon)
 const count=r.docs.length
 const drawing=count?active('data-doc',count===1?'Показать чертёж':'Выбрать чертёж',icon('doc'),
  count===1?'Показать чертёж · двойной щелчок откроет в КОМПАСе\n'+(baseName77(snapshot.files[r.docs[0]])||'CDW'):'Связанных чертежей · '+count):absent('Нет чертежа КОМПАС',icon('doc'))
 const key=(specs||!structureSpw200()?structurePdfs200(r):r.pdf)[0],formats=(snapshot.pdfFormats?.[key]||'').trim().split(/\s+/).filter(Boolean)
 const label=formats.length?formats[0]+(formats.length>1?' ('+formats.length+')':''):'PDF'
 const tip=[formats.length?'Форматы листов · '+formats.join(' '):'Форматы листов недоступны',
  formats.length?'Всего листов · '+formats.length:'',baseName77(snapshot.files[key])].filter(Boolean).join('\n')
 const pdf=key?active('data-pdf','Показать PDF',esc(label),tip+'\nДвойной щелчок откроет PDF'):absent('Нет PDF','PDF',' noPdf110')
 const sheets=r.spw||[]
 const spec=!r.a?'<span aria-hidden="true"></span>':sheets.length?active('data-spw110','Показать спецификацию','СП',
  sheets.length===1?'Показать лист СП · двойной щелчок откроет в КОМПАСе\n'+(baseName77(snapshot.files[sheets[0]])||'SPW'):'Спецификаций · '+sheets.length):absent('Нет спецификации','СП')
 const cells={model,doc:drawing,spec,pdf},order=docOrder110().filter(k=>k!=='spec'||specs)
 return '<span class="docGrid61" style="grid-template-columns:'+order.map((k,i)=>k!=='pdf'?'minmax(18px,28px)':i===order.length-1?'minmax(44px,1fr)':'minmax(44px,64px)').join(' ')+'">'+order.map(k=>cells[k]).join('')+'</span>'
}
// The files of a specification in the grid of the documents: the SPW and how many sheets its PDF has; a pale «PDF» when it has none.
function specLinks200(key,specs){
 const pdf=snapshot.specPdf?.[key],sheets=pdf?(snapshot.pdfFormats?.[pdf]||'').trim().split(/\s+/).filter(Boolean):[]
 const text='PDF'+(sheets.length?' · '+sheets.length:'')
 const cells={file:'<button type="button" class="plain" data-spwfile200 title="'+esc('Открыть спецификацию в КОМПАСе\n'+baseName77(snapshot.files[key]))+'">СП</button>',
  pdf:pdf&&snapshot.files[pdf]?'<button type="button" class="plain" data-pdf33="'+esc(pdf)+'" title="'+esc('Открыть PDF · листов: '+(sheets.length||'не известно')+'\n'+baseName77(snapshot.files[pdf]))+'">'+text+'</button>':'<span class="docMissing61 noPdf110" title="PDF спецификации не выпущен" role="img" aria-label="PDF спецификации не выпущен">PDF</span>'}
 const order=docOrder110().filter(k=>k!=='spec'||specs),own=specs?'spec':'doc'
 return '<span class="docGrid61" style="grid-template-columns:'+order.map((k,i)=>k!=='pdf'?'minmax(18px,28px)':i===order.length-1?'minmax(44px,1fr)':'minmax(44px,64px)').join(' ')+'">'+order.map(k=>k==='pdf'?cells.pdf:k===own?cells.file:'<span aria-hidden="true"></span>').join('')+'</span>'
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


function sizeSide200(){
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
if(side200===2)$('all').id='all2'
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
