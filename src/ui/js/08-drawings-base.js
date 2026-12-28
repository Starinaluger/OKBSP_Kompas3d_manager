const lostText88='Проверьте связь с моделью'
// What the views of a drawing are built from, against the model the drawing was found for by its name.
function linkTale200(item,r){
 const links=item?.links||[],same=links.some(x=>baseName77(x).toLowerCase()===baseName77(r?.filename||'').toLowerCase())
 // Two files of one name are told apart by their folders.
 const say=x=>'«'+(same?x:baseName77(x))+'»',gone=x=>item.lost200?.includes(x)?' (файла нет)':''
 if(!links.length)return {short:'Виды чертежа не связаны ни с одной моделью',full:'Виды чертежа не связаны ни с одной моделью. Модель найдена по имени файла.'}
 const from=links.map(x=>say(x)+gone(x)).join(', ')
 return {short:'Виды чертежа построены из '+from+(r?.filename?', а не из '+say(r.filename):''),full:'Виды чертежа построены из:\n'+links.map(x=>x+gone(x)).join('\n')+(r?.filename?'\nМодель, найденная по имени:\n'+r.filename:'')}
}
// The reading of a drawing by which its links may be judged: null when it was never read or the file has been written since.
function linkRead200(key,drawn=drawings88()){
 const z=zones200.rows.get(key)
 return drawn.get(key)||(z&&!z.unread200&&!z.old200?z:null)
}
// The model whose drawing this is, though its views do not lead to it.
function linkOwner200(key){return data.find(r=>r.file&&r.docs?.includes(key))}
function unlinked200(key){
 const r=linkOwner200(key),item=drawings88().get(key)
 return r&&item&&!item.error&&!linkedTo88(item,r)?{r,item}:null
}
// The views take the model found by name. КОМПАС can only change a link that is there; views without one are tied by hand.
function linkFix200(key){
 const x=unlinked200(key)
 if(!x||!local)return null
 return x.item.links?.length?['Перепривязать виды к этой модели…',()=>repairLinks88({key,model:x.r.filename})]:['Перепривязать виды · их привязывают в КОМПАСе вручную',()=>{},true]
}
function drawingRows(items){
 return items.map(item=>{
  let owners=initial.filter(r=>r.docs.includes(item.key))
  let links=new Set((item.links||[]).map(x=>x.toLowerCase()))
  let exact=owners.filter(r=>links.has(r.filename.toLowerCase()))
  let candidates=exact.length?exact:owners
  let refs=[...new Map(candidates.map(r=>[JSON.stringify([r.file,r.name,r.mark,r.mat]),r])).values()]
  let marked=refs.filter(r=>drawCompare(r.mark)&&drawCompare(r.mark)===drawCompare(item.fields?.mark))
  let sameFile=refs.length>0&&refs.every(r=>r.file===refs[0].file)
  let model=refs.length===1?refs[0]:marked.length===1?marked[0]:null
  let ambiguous=!model
  if(ambiguous&&sameFile){
   model={a:refs[0].a}
   for(let k of ['name','mat','mark'])if(refs.every(x=>drawCompare(x[k])===drawCompare(refs[0][k])))model[k]=refs[0][k]
  }
  let reason=!model?'Неоднозначная связь':!exact.length?lostText88:ambiguous?'Несколько исполнений · только общие поля':''
  let stem=x=>String(x).split(/[\\/]/).pop().slice(0,-4).toLowerCase()
  // A PDF of an assembly named as its specification and of A4 sheets only is the specification (spec_sheets in 05-export-find.py).
  // A drawing on A4 with its own name (…СБ) keeps its PDF.
  const specs=new Set(refs.flatMap(x=>(x.spw||[]).map(s=>stem(snapshot.files[s]||'.spw'))))
  const a4=k=>refs.some(x=>x.a)&&specs.has(stem(snapshot.files[k]||''))&&(()=>{const p=(snapshot.pdfFormats?.[k]||'').split(/\s+/).filter(Boolean);return p.length>0&&p.every(v=>v==='А4')})()
  let pdfs=[...new Set(refs.flatMap(x=>x.pdf||[]))].filter(k=>!/ — Спецификация/i.test(snapshot.files[k])&&!a4(k))
  let pdf33=pdfs.find(k=>stem(snapshot.files[k])===stem(item.file))||Object.keys(snapshot.files).find(k=>/\.pdf$/i.test(snapshot.files[k])&&stem(snapshot.files[k])===stem(item.file)&&!a4(k))||archivePdf200(item.key)||(pdfs.length===1&&refs.every(x=>x.docs.length===1)?pdfs[0]:null)
  const linked=links.size?initial.filter(x=>links.has(x.filename.toLowerCase())):owners
  if(links.size>new Set(linked.map(x=>x.filename.toLowerCase())).size)linked.push({id:-1})
  // A form without this cell gives nothing: an empty text and no text are the same.
  const fields=item.fields&&Object.keys(item.fields).length?{[drawCode200]:'',...item.fields}:item.fields
  return {...item,owners71:linked.map(x=>x.id),pdf33,previewModel:model?.file?model:sameFile?refs[0]:null,model,reason,canFill:!!(exact.length&&model),original:{...fields},draft:{...fields},error:item.error||''}
 })
}
// The drawing of an assembly (СБ): no roughness and no material, the mark may end with СБ, the name with «Сборочный чертёж».
function asmDraw33(row){return !!row?.model?.a}
function sbMark33(mark){return mark?mark+(look.sbSep33??'')+'СБ':''}
function sbName33(v){return drawCompare(v).replace(/\s*сборочный\s+черт[её]ж\s*$/,'')}
function drawTarget(row,k){
 let m=row.model
 if(!m||!['name','mat','mark'].includes(k)||k==='mat'&&m.a)return ''
 let v=String(m[k]||'').trim()
 if(['—','не определено'].includes(drawCompare(v)))return ''
 return k==='mark'&&m.a&&!/сб$/i.test(v)?sbMark33(v):v
}
function drawFlag(row,k){
 const flag=drawFlagAll200(row,k)
 return flag&&!skipOn200(row.key,drawSign200(row,k))?flag:''
}
function drawFlagAll200(row,k){
 if(k===drawCode200)return ''
 if(ignored33(row,k))return ''
 let v=drawCompare(row.draft[k]),target=drawCompare(drawTarget(row,k))
 if(!v)return k==='mat'&&row.model?.a?'':'Пусто'
 if(asmDraw33(row)&&target){
  if(k==='name'&&sbName33(v)===sbName33(target))return ''
  if(k==='mark'&&v===drawCompare(row.model.mark))return ''
 }
 return target&&v!==target?'Расхождение':''
}
// Virtual positions (wire, glue…) of the assembly of this drawing whose number is not on a leader typed by hand.
// КОМПАС cannot link a leader to them (no geometry), so the number is compared as text (docs/VIRTUAL.md).
// A drawing read before leaders130 existed has no data: nothing is said until it is read again.
function posMiss130(r){
 if(r.error||!r.leaders130||off130('dw:pos'))return []
 // Only the assembly whose document this drawing is: its views name the subassemblies too, and their positions are not here.
 const of=initial.filter(x=>x.a&&x.docs.includes(r.key)&&(isSb200(r.key)||!x.docs.some(isSb200)))
 const owners=new Set(of.map(x=>x.id)),free=new Set(r.leaders130.free.map(String))
 // Once the pair «СБ + СП» has been compared (85-pair200.js), its answer is the one that counts here too.
 const c=stateCheck200(of[0]?.spw?.[0]),loud=x=>!c?.issues||c.issues.some(i=>i.kind==='lead_none'&&i.level!=='info'&&i.pos===String(x.pos130))
 const own=initial.filter(x=>x.virtual46&&x.pos130&&owners.has(x.parent)&&!free.has(String(x.pos130))&&loud(x)&&!skipOn200(r.key,posSign200(x)))
 return [...new Map(own.map(x=>[x.pos130+'|'+x.name,x])).values()]
}
function posText130(x,free){return 'Поз. '+x.pos130+' · '+x.name+' · на чертеже нет выноски с этим номером'+(free.length?' · вписаны вручную: '+free.join(', '):'')}
function drawPatch(row){
 return Object.fromEntries(Object.entries(row.draft).filter(([k,v])=>v!==row.original[k]))
}
const drawingDrafts=new Map()
// The last view of the drawings of every project. Assemblies are kept by uid, drawings by key.
const drawingViews77=new Map()
let cdwTurn77=0
// Reads the drawings in portions, so that the progress is visible.
// onPart(items) gets every portion as it comes: the grey rows from the cache become normal one by one.
async function readDrawings77(fresh=false,progress=true,onPart=null){
 const items=new Map()
 let part=await request('/cdw',{budget:true,fresh,dims200:dimsOn200(),quiet:!progress}),order=part.order,total=(order||part.items).length
 for(;;){
  for(const x of part.items)items.set(x.key,x)
  if(onPart)onPart(part.items,total-(part.rest?.length||0),total)
  if(!part.rest?.length)break
  if(progress)busy('Читаю чертежи · '+(total-part.rest.length)+' из '+total)
  part=await request('/cdw',{budget:true,fresh,dims200:dimsOn200(),keys:part.rest,quiet:!progress})
 }
 return (order||[...items.keys()]).map(k=>items.get(k)).filter(Boolean)
}
// Red letters over a field that differs from the model. The field itself stays editable.
function paintDeltas77(fields){
 for(const t of fields){
  let layer=t.parentNode.querySelector('.delta77[data-for="'+t.dataset.k+'"]')
  const html=t.delta77
  t.classList.toggle('hasDelta77',!!html)
  if(!html){layer?.remove();continue}
  if(!layer){layer=document.createElement('div');layer.className='delta77';layer.dataset.for=t.dataset.k;layer.setAttribute('aria-hidden','true');t.parentNode.append(layer)}
  if(layer.source77!==html){layer.innerHTML=html;layer.source77=html}
  const css=getComputedStyle(t)
  for(const p of ['fontFamily','fontSize','fontWeight','fontStyle','lineHeight','textAlign','whiteSpace','paddingTop','paddingRight','paddingBottom','paddingLeft','borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth'])layer.style[p]=css[p]
  Object.assign(layer.style,{left:t.offsetLeft+'px',top:t.offsetTop+'px',width:t.offsetWidth+'px',height:t.offsetHeight+'px'})
 }
}
const dwPanel=$('drawingPanel'),dwGrid=dwPanel.querySelector('.dwGrid'),dwTable=dwGrid.querySelector('table')
// «Код проекта» on the left between the frames (CODE_CELL200, 13-stamp-tt.py): written here, but an empty one is no remark of its own.
const drawCode200='stamp:0:1500'
const drawTitles={ra:'Ra / Rz',file:'Файл',preview:'Предпросмотр',stampMass:'Масса',...drawFields,[drawCode200]:'Код проекта',idx:'Внутр. индекс',parent:'Вхождение',path:'Путь сборки',modified:'Дата изменения',state:'Замечания'}
const drawSizes={pdf:82,sheetFormat:105,ra:111,file:210,preview:159,stampMass:114,name:170,mark:160,mat:175,first:156,[drawCode200]:150,tt:355,idx:150,parent:220,path:330,modified:170,state:180}
const drawDefault=['file','preview','name','mat','stampMass','ra','first',drawCode200,'tt']
if(Array.isArray(look.dwKeys)&&look.dwKeys.includes('mark')&&!look.dwKeys.includes('file'))look.dwKeys=look.dwKeys.map(k=>k==='mark'?'file':k)
let drawKeys=[...new Set((Array.isArray(look.dwKeys)?look.dwKeys:drawDefault).map(k=>['pdf','sheetFormat'].includes(k)?'file':k).filter(k=>k!=='mark'&&Object.hasOwn(drawTitles,k)))]
if(!drawKeys.length)drawKeys=drawDefault.filter(k=>k!=='pdf')
if(!look.columns33){
 for(let [k,after] of [['ra','stampMass']])if(!drawKeys.includes(k))drawKeys.splice(drawKeys.indexOf(after)+1,0,k)

 look.columns33=true
}
// The column comes once after «Перв. примен.», with its button above the table; hidden by hand it stays hidden.
if(!look.codeCol200){
 for(const list of [drawKeys,look.dwQuick111])if(Array.isArray(list)&&!list.includes(drawCode200))list.splice(list.includes('first')?list.indexOf('first')+1:list.length,0,drawCode200)
 look.codeCol200=true
}
look.dwKeys=drawKeys
if(!look.preview26){if(!drawKeys.includes('preview'))drawKeys.splice(1,0,'preview');if(!drawKeys.includes('stampMass'))drawKeys.splice(drawKeys.includes('mat')?drawKeys.indexOf('mat')+1:drawKeys.length,0,'stampMass');look.preview26=true;look.dwKeys=drawKeys}
if(!look.autoWidth29){look.dwWidths={};look.autoWidth29=true;look.dwKeys=drawKeys.slice()}
look.dwWidths??={}
let drawFitted={}
function fitDrawings(rows,placements,valueAt){
 let measure=measureCells(dwTable)
 let limits={file:415,tt:510,mat:270,name:280,first:220,[drawCode200]:220,idx:210,parent:275,path:320,state:220}
 for(let k of drawKeys){
  let minimum=measure(drawTitles[k])+(k==='stampMass'?27:k==='parent'?110:62)
  let measured={preview:120,file:185,tt:320}[k]||0
  if(k!=='preview')for(let p of placements){
   let r=rows[p.i]
   measured=Math.max(measured,measure(valueAt(p,k))+(k==='stampMass'?22:36))
   if(k==='file')measured=Math.max(measured,look.drawFull70?measure(r.file)+115:0,measure(r.draft.mark)+117,measure(r.draft.name)+107)
  }
  drawFitted[k]=Math.max(minimum,Math.min(measured,limits[k]||280))
 }
}
function drawWidths(){
 let gutter=dwTable.classList.contains('bracketed')?Math.max(38,look.dwGap36||51):look.dwGap36||36
 dwTable.style.setProperty('--dwGutter',gutter+'px')
 let widths=[gutter,...drawKeys.map(k=>foldedColumn38('draw',k)?foldWidth38:Math.min(4000,Math.max(54,Number(look.dwWidths[k])||drawFitted[k]||drawSizes[k])))]
 let fill=drawKeys.includes('tt')&&!look.dwWidths.tt&&!foldedColumn38('draw','tt')
 dwTable.querySelectorAll('col').forEach((col,i)=>col.style.width=fill&&drawKeys[i-1]==='tt'?'auto':widths[i]+'px')
 let total=widths.reduce((a,b)=>a+b,0)+'px'
 dwTable.style.minWidth=total
 dwTable.style.width=fill?'100%':total
 scheduleTT()
}


let dwFrame
function scheduleTT(){
 cancelAnimationFrame(dwFrame)
 dwFrame=requestAnimationFrame(()=>{
  if(!drawShown200())return
  let fields=[...$('dwBody').querySelectorAll('tr:not([hidden]) textarea')]
  fields.forEach(t=>{
   t.style.height='auto'
   if(t.dataset.k==='mark')t.closest('tr').style.removeProperty('--dwAlign')
  })
  let heights=fields.map(t=>t.scrollHeight+t.offsetHeight-t.clientHeight+3)
  let align=fields.map((t,i)=>t.dataset.k==='mark'?Math.max(48,t.previousElementSibling.offsetHeight+heights[i]):0)
  fields.forEach((t,i)=>{
   if(t.dataset.k==='mark'||!CSS.supports('field-sizing','content'))t.style.height=heights[i]+'px'
   if(align[i])t.closest('tr').style.setProperty('--dwAlign',align[i]+'px')
  })
  paintDeltas77(fields)
 })
}
new ResizeObserver(()=>wait200(scheduleTT)||scheduleTT()).observe(dwGrid)
function dwChoose(commit){
 let keys=[...drawKeys,...Object.keys(drawTitles).filter(k=>k!=='mark'&&!drawKeys.includes(k))]
 modal('Столбцы чертежей','<p class="muted">Перетаскивайте заголовки таблицы для изменения порядка.</p><div id="dwChoices">'+keys.map(k=>'<label class="option"><input type="checkbox" value="'+k+'" '+(drawKeys.includes(k)?'checked':'')+'> '+drawTitles[k]+'</label>').join('')+'</div><button class="plain" id="dwOriginal" type="button">Исходный набор</button>',()=>{
  let next=[...document.querySelectorAll('#dwChoices input:checked')].map(e=>e.value)
  if(!next.length){$('error').textContent='Выберите хотя бы один столбец';return false}
  commit(next)
 })
 $('dwOriginal').onclick=()=>{$('dlg').close();commit(drawDefault.slice())}
}
function dwFilter(k,values,filters,refresh,commit,switchField){
 let old=filters[k],list=[...new Set(values)].sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}))
 let modes={all:'Все значения',empty:'Пустые',filled:'Заполненные'}
 if(['mat','name','mark'].includes(k))Object.assign(modes,{diff:'Не совпадает с моделью',same:'Совпадает с моделью'})
 if(k==='ra'){delete modes.empty;delete modes.filled}
 if(k==='ra')Object.assign(modes,{need35:'Есть местные, нет знака в скобках',local35:'Есть местные обозначения',noSign:'Нет общего знака',otherRa:'Отличается от выбранного Ra',mixedRa:'Со знаком в скобках',singleRa:'Без знака в скобках'})
 if(k==='file')modes.warn='Есть замечания'
 if(Object.hasOwn(drawFields,k)||k===drawCode200)modes.changed='Изменённые в таблице'
 modal('Фильтр · '+drawTitles[k],'<div class="line"><select id="dwCondition">'+Object.entries(modes).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select><button type="button" class="plain" id="remove">Снять фильтр</button></div><input id="find" class="edit" placeholder="Поиск значений"><div class="line"><label><input id="every" type="checkbox"> Все видимые</label><span class="grow"></span><button type="button" class="plain" id="hide">Скрыть столбец</button></div><div id="options" class="dwOptions">'+list.map((v,i)=>'<label title="'+esc(v)+'"><input type="checkbox" value="'+i+'" '+(!old?.values||old.values.has(v)?'checked':'')+'>'+esc(v||'Пусто')+'</label>').join('')+'</div>',()=>{
  let selected=new Set(visible().filter(n=>n.checked).map(n=>list[n.value]))
  if(!selected.size&&list.length){$('error').textContent='Выберите значение';return false}
  let mode=$('dwCondition').value
  if(mode==='all'&&selected.size===list.length)delete filters[k]
  else filters[k]={mode,values:selected.size===list.length?null:selected}
  refresh()
 })
 if(k==='file'||k==='mark'){
  let next=k==='file'?'mark':'file'
  $('hide').textContent='По полю «'+drawTitles[next]+'»'+(filters[next]?' •':'')
  $('hide').onclick=()=>{$('dlg').close();switchField(next)}
 }
 $('dwCondition').value=old?.mode||'all'
 let boxes=[...$('options').querySelectorAll('input')],visible=()=>boxes.filter(n=>!n.parentNode.hidden)
 let update=()=>{let b=visible(),n=b.filter(x=>x.checked).length;$('every').checked=n===b.length;$('every').indeterminate=n>0&&n<b.length}
 $('find').oninput=()=>{boxes.forEach(n=>n.parentNode.hidden=!drawCompare(list[n.value]||'Пусто').includes(drawCompare($('find').value)));update()}
 $('options').onchange=update
 $('every').onchange=()=>{visible().forEach(n=>n.checked=$('every').checked);update()}
 $('remove').onclick=()=>{delete filters[k];$('dlg').close();refresh()}
 if(!switchField||!['file','mark'].includes(k)){
  $('hide').disabled=drawKeys.length===1
  $('hide').onclick=()=>{$('dlg').close();commit(drawKeys.filter(x=>x!==k))}
 }
 update()
}


let drawingsOpen=false
function thumbCell(r,large=false,pdf=r?.pdf?.[0]){
 if(!snapshot.project||(!r?.file&&!(look.hoverPdf&&pdf)))return '—'
 let url=r?.file?previewUrl37(r.file,r.version):''
 return '<button class="plain modelThumb'+(large?' dwLarge':'')+'" type="button" data-model35="'+esc(r?.file||'')+'" data-preview-pdf="'+esc(pdf||'')+'" data-emb35="'+(r?.emb||0)+'" data-thumb="'+esc(url)+'" title="'+esc(r?.name||'PDF')+' · Нажмите для увеличения" aria-label="Предпросмотр модели">…</button>'
}
let thumbJobs=new Map()
// wait: called once when the file is busy with a writing, so that others need not stand behind it.
async function loadThumb(url,wait){
 let pause=100
 for(let attempt=0;attempt<32;attempt++){
  let result=await fetch(url)
  if(result.status===202&&result.headers.get('X-Wait')){
   wait?.();wait=null;attempt--
   await new Promise(resolve=>setTimeout(resolve,pause))
   pause=Math.min(1500,pause*1.5)
   continue
  }
  if(result.status===200){
   let blob=await result.blob()
   return new Promise(resolve=>{let reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>resolve('');reader.readAsDataURL(blob)})
  }
  if(result.status!==202)return ''
  await new Promise(resolve=>setTimeout(resolve,70+attempt*15))
 }
 return ''
}

function observeThumbs(container){
 container._thumbObserver?.disconnect()
 updateDock36(container)
 if(!local)return
 let observer=container._thumbObserver=new IntersectionObserver(entries=>{
  for(let item of entries){
   let b=item.target
   if(item.isIntersecting&&b.isConnected)previewSource37(b,b.dataset.model35,+b.dataset.emb35,b.dataset.thumb,0,b.dataset.previewPdf)
   else b.token36=null
  }
 })
 for(let b of container.querySelectorAll('[data-thumb]'))observer.observe(b)
}


function drawBadge(){
 let count=drawingDrafts.get(snapshot.project)?.dirty||0
 $('drawingTab').classList.toggle('hasDraft',!!count)
 $('drawingTab').title=count?'Несохранённых чертежей · '+count:'Открыть чертежи'
 syncHalves190()
}
function drawingMode(on){
 // The drawings live in a half of the window. A reading that ends after the half took another view opens nothing.
 if(on&&!hosted200(dwPanel))return drawBadge()
 // The drawings may finish reading after another mode was opened.
 if(on&&inFolder111())folderMode111(false)
 if(!on&&drawingsOpen)$('dwBody').keepView77?.()
 // The table stands in a half of the window (47-panels200.js): it stays there, only the keys and the toolbars change.
 const hosted=hosted200(dwPanel)
 if(on&&hosted){dwPanel.classList.remove('stale200');focus200();drawBadge();return}
drawingsOpen=on
 dwPanel.hidden=!on&&!hosted
 document.querySelector('main').classList.toggle('drawMode',on)
 $('drawingTab').classList.toggle('active',on)
 $('drawingTab').setAttribute('aria-pressed',String(on))
 if(on){
  buy='';specSwitch(false);setOutside(false);render()
 }else{setOutside(false);render()}
 drawBadge()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('#tree,#otherTab,#specTab,#fast,#pki,#other33')
 if(drawingsOpen&&button)drawingMode(false)
},true)
function zoomDraw(n){
 n=Math.min(180,Math.max(60,n))
 dwTable.style.setProperty('--dwFactor',n/100);dwTable.style.zoom=n+'%'
 $('dwScale').textContent=n+'%'
 $('dwMinus').disabled=n===60;$('dwPlus').disabled=n===180
 look.drawZoom=n;savePrefs();scheduleTT()
}

$('dwMinus').onclick=()=>zoomDraw((look.drawZoom||100)-10)
$('dwPlus').onclick=()=>zoomDraw((look.drawZoom||100)+10)
$('dwScale').onclick=()=>{look.dwWidths={};drawWidths();zoomDraw(100)}
dwGrid.addEventListener('wheel',e=>{
 if(!e.ctrlKey)return
 e.preventDefault();zoomDraw((look.drawZoom||100)+(e.deltaY<0?10:-10))
},{passive:false})
$('dwHead').ondblclick=e=>{
 if(!e.target.matches('.dwGrip'))return
 delete look.dwWidths[e.target.closest('th').dataset.col];drawWidths();savePrefs()
}
$('dwHead').onpointerdown=e=>{
 if(!e.target.matches('.dwGrip')||e.button!==0)return
 e.preventDefault()
 let grip=e.target,i=grip.parentNode.cellIndex-1,start=e.clientX
 const boundary=resizeBoundary42(grip,start)
 let factor=(look.drawZoom||100)/100
 let widths=[...$('dwHead').cells].slice(1).map(th=>Math.round(th.getBoundingClientRect().width/factor))
 grip.setPointerCapture(e.pointerId)
 grip.onpointermove=ev=>{
  if(ev.clientX===start)return
  look.dwWidths[drawKeys[i]]=Math.max(54,Math.min(4000,widths[i]+Math.round(boundary.delta(ev.clientX)/factor)))
  drawWidths();boundary.follow()
 }
 grip.onlostpointercapture=()=>{grip.onpointermove=null;savePrefs()}
}


const fileModes70=[['internal','Внутренний индекс'],['decimal','Децимальный номер'],['full','Полное имя файла']]
function reveal70(r){
 window.needTree190?.()
 flat=false;sortKey='';direction=1;admit200(r)
 clearSelection()
 for(let p=data[r.parent];p;p=data[p.parent]){foldSet.delete(p.id);closed.delete(p.id);filterClosed.delete(p.id)}
 drawingMode(false)
 const find=()=>$('rows').querySelector('tr[data-id="'+r.id+'"]')
 if(!find())$('clear').click()
 const line=find()
 if(!line)return
 selected.add(r.id);anchor=r.id;sync()
 indicateRow40(line);followRow42(line);rowToTop42(line);showDock36($('rows'),line,true)
}
// A jump to a row puts it at the top of the table, just under the heads.
function rowToTop42(row){
 const panel=row.closest('.panel,.dwGrid')
 if(!panel)return
 const head=row.closest('table').tHead?.getBoundingClientRect().height||0
 panel.scrollTop+=row.getBoundingClientRect().top-(panel.getBoundingClientRect().top+panel.clientTop+head)
}
function loadMappedSnapshot(result){
pdfRevision132++
let oldPaint=paint,oldRows=data
const view77=drawingViews77.get(snapshot.project)
if(view77)for(const k of ['folded','structure','chosen'])view77[k]=new Set([...view77[k]].map(uid=>result.mapping[uid]||uid))
for(const [uid,on] of [...manual77])if(result.mapping[uid])manual77.set(result.mapping[uid],on)
// The links of the drawings read earlier follow the renamed models.
if(view77?.items){
 const fresh95=new Map(result.snapshot.rows.map(r=>[r.uid,r.filename])),moved=new Map()
 for(const r of initial){const to=fresh95.get(result.mapping[r.uid]||r.uid);if(r.file&&to&&to!==r.filename)moved.set(r.filename.toLowerCase(),to)}
 if(moved.size)view77.items=view77.items.map(x=>({...x,links:(x.links||[]).map(l=>moved.get(l.toLowerCase())||l)}))
}
const before=initial,marked=new Set(selected),folded=new Set(closed),structure=closed.structure
const panel=table.parentNode,top=panel.scrollTop,left=panel.scrollLeft
sheetMapped200(result)
loadSnapshot(result.snapshot)
let next=new Map(data.map(r=>[r.uid,r.id]))
for(let r of oldRows){
let uid=result.mapping[r.uid]||r.uid
if(!next.has(uid))continue
const id=next.get(uid),renamed=before[r.id].filename!==initial[id].filename
// The marks stay, and the renamed files are marked too.
if(marked.has(r.id)||renamed)selected.add(id)
if(folded.has(r.id))closed.add(id)

for(let k in cols)if(oldPaint[r.id+'-'+k])paint[next.get(uid)+'-'+k]=oldPaint[r.id+'-'+k]
}

closed.structure=structure
for(const id of selected)for(let p=data[data[id].parent];p;p=data[p.parent])closed.delete(p.id)
anchor=selected.size?Math.min(...selected):null
persist();render()
panel.scrollTop=top;panel.scrollLeft=left
const first=$('rows').querySelector('tr.sel')
if(first&&panel.offsetWidth){indicateRow40(first);followRow42(first)}
}
