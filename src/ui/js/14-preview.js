const views36=['Сверху','Спереди','Справа','Снизу','Сзади','Слева','Изометрия','Диметрия']
const overrides36=new Map(),cache36=new Map(),waiting36=new Map()
let pdfRevision132=0
// The PDFs written by an export: only their pictures are read again (freshPdf200, 17-export.js).
var pdfFresh200=new Map()
function pdfVersion200(key){return pdfRevision132+(pdfFresh200.has(key)?'.'+pdfFresh200.get(key):'')}
// The models of a drawing are part of what it shows: a new model asks for its sheet again.
// The table keeps the versions of its reading; what was saved in КОМПАС since then comes with the facts of 89-record200.js. The drawing of
// an assembly shows the parts below it too.
function modelsOf200(key){
 const seen=window.record200?.facts?.models||{},newer=r=>typeof seen[r.file]==='string'?seen[r.file]:''
 const own=data.filter(r=>r.docs?.includes(key)),out=own.map(r=>newer(r)||r.version||''),tops=new Set(own.filter(r=>r.a).map(r=>r.id))
 if(tops.size)for(const r of data)if(newer(r))for(let p=data[r.parent];p;p=data[p.parent])if(tops.has(p.id)){out.push(newer(r));break}
 return out.join(',')
}
function viewKey35(k){return snapshot.project+'|'+k+'|'+snapshot.stamp+'|'+pdfVersion200(k)}
function preview35(b,img,title){
 modal(title,'<div id="bigThumb"></div>')
 let box=$('bigThumb')
 box.classList.toggle('pdfView38',img.classList.contains('paper33'))
 box.dataset.model35=b.dataset.model35;box.dataset.emb35=b.dataset.emb35
 let copy=img.cloneNode()
 copy.style.cssText='max-width:100%;max-height:73vh;display:block;margin:auto'
 box.append(copy)
 if(img.classList.contains('isoThumb200')){
  const key=box.dataset.model35
  isoThumb200(key,+box.dataset.emb35,img.dataset.isoStyle||previewOptions41(key).style,true,()=>copy.isConnected,src=>copy.src=src,()=>{})
 }
}
let working36=false
async function pump36(){
 if(working36)return
 working36=true
 try{
  while(waiting36.size){
   if(document.body.classList.contains('busy')){await new Promise(r=>setTimeout(r,150));continue}
   let job=[...waiting36.values()].sort((a,b)=>b.priority-a.priority)[0]
   let {id,key,view,night,list}=job
   let active=()=>list.some(x=>x.valid())
   if(active())try{
    let res=await request('/projection',{key,view,dark:night,fallback:look.side36,pair:job.pair,secondView:job.second})
    cache36.set(id,res.src)
    if(cache36.size>90)cache36.delete(cache36.keys().next().value)
    for(let x of list)if(x.valid())x.paint(res.src,true)
   }catch(err){for(let x of list)if(x.valid())x.fail(err.message)}
   waiting36.delete(id)
   await new Promise(r=>setTimeout(r,75))
  }
 }finally{working36=false}
}
let embeddedActive36=0,embeddedQueue36=[]
// Pictures whose file is busy with a writing: {url: the places to give back}. They wait aside, the ready ones go on.
const thumbParked200=new Map()
function embedded36(url,valid,paint){
 embeddedQueue36.push({url,valid,paint})
 function next(){
  while(embeddedQueue36.length&&embeddedActive36<4){
   let x=embeddedQueue36.shift()
   if(!x.valid())continue
   embeddedActive36++
   let held=true
   const free=()=>{if(held){held=false;embeddedActive36--;next()}}
   if(!thumbJobs.has(x.url)){
    thumbParked200.set(x.url,[])
    thumbJobs.set(x.url,loadThumb(x.url,()=>{const list=thumbParked200.get(x.url);thumbParked200.set(x.url,null);for(const f of list)f()}).catch(()=>'').finally(()=>{thumbJobs.delete(x.url);thumbParked200.delete(x.url)}))
   }
   const parked=thumbParked200.get(x.url)
   parked?parked.push(free):setTimeout(free,0)
   thumbJobs.get(x.url).then(src=>{if(x.valid())x.paint(src)}).finally(free)
  }
 }
 next()
}
function previewUrl37(key,version=snapshot.stamp){
 return '/preview/'+encodeURIComponent(snapshot.project)+'/'+encodeURIComponent(key)+'?v='+encodeURIComponent(version+'|'+pdfVersion200(key))
}
function previewSource37(b,key,emb,url,priority,pdf){
 if(look.hoverPdf&&pdf){
  display36(b,pdf,0,priority===1?previewUrl37(pdf)+"&hq=1":null,priority,true,()=>{if(key)display36(b,key,emb,url,priority)})
 }else if(key)display36(b,key,emb,url,priority)
}
function display36(b,key,emb,url,priority,pdf=false,fallback,embeddedOnly=false,wireRow=null){
 let token=b.token36={},ref=viewKey35(key),night=dark,ready=false
 let cfg=previewOptions41(key)
 if(wireRow)cfg={...cfg,style:'wire'}
 let view=!embeddedOnly&&!pdf&&!emb&&cfg.lines&&cfg.view
 let valid=()=>b.token36===token&&b.isConnected&&ref===viewKey35(key)&&(b===hover33||b.offsetWidth>0)
 let id=JSON.stringify([ref,view,night,cfg.pair,cfg.second,look.side36])
 function paint(src,projection=false,iso=false){
  if(ready)return
  if(!src){
   if(fallback&&b.dataset.model35){fallback();return}
   if(b!==hover33)b.textContent=view?'Построение…':'Нет миниатюры'
   return
  }
  if(pdf)b.title='Предпросмотр PDF'
  ready=projection
  let img=b===hover33?b:new Image()
  img.className=pdf?'paper33':projection?'projection35'+(iso?' isoThumb200':''):''
  if(iso)img.dataset.isoStyle=cfg.style
  img.dataset.pdf39=pdf?key:'';img.style.transform='';img.dataset.zoom39=1
  img.style.filter=embeddedOnly||pdf||projection||cfg.style!=='edge'?'none':'contrast(1.45) saturate(1.15) url(#line33)'
  // The embedded bitmap is only a fallback. Never blow it up to the width of the dock.
  if(!projection&&!pdf&&ISO200[cfg.style]&&priority>0){
   img.style.objectFit='scale-down'
   b.title=look.autoIso200===false?'Миниатюра из файла. Для изометрии откройте «Объём»':'Миниатюра из файла. Изометрия появится после подготовки модели.'
  }else img.style.objectFit=''
  img.alt='Предпросмотр';img.decoding='async';img.src=src
  if(projection)b.title=(iso?ISO200[cfg.style]:viewTitle39(view))+' · ПКМ для настройки'
  if(b===hover33){b.hidden=!look.hover3;return}
  b.replaceChildren(img);b.classList.add('loaded')
  b.onclick=e=>{e.stopPropagation();if(pdf)openPdf39(img);else if(snapshot.files[key]?.toLowerCase().endsWith('.spw'))openFile(key);else preview35(b,img,b.label36||viewTitle39(view||'Модель'))}
 }
 if(view&&cache36.has(id)){paint(cache36.get(id),true);return}
 const embedded=()=>embedded36(url||previewUrl37(key),()=>!ready&&valid(),paint)
 // «Объём» is already fetching this mesh. It generates the thumbnail itself in isoFrom200.
 const loadingSolid=embeddedOnly&&b.closest('.dock36')?.volume200
 if(wireRow&&local){
  b.textContent='Готовлю изометрию…'
  const current=()=>!ready&&valid(),show=src=>paint(src,true,true)
  const build=()=>isoBare200(wireRow,current,show,reason=>{
   embedded36(url||previewUrl37(key),current,src=>{
    paint(src)
    b.title='Изометрия недоступна · '+reason
   })
  })
  if(!isoThumb200(key,emb,'wire',true,current,show,build,b,wireRow))build()
  return
 }
 if(!pdf&&!view&&!loadingSolid&&isoThumb200(key,emb,cfg.style,priority>0,()=>!ready&&valid(),src=>paint(src,true,true),embedded,b))return
 embedded()
 if(!embeddedOnly&&priority===1&&!pdf&&snapshot.files[key]?.toLowerCase().endsWith('.spw'))sharpSpec111(b,key,valid)
 if(!view)return
 setTimeout(()=>{
  if(!valid())return
  if(cache36.has(id)){paint(cache36.get(id),true);return}
  let job=waiting36.get(id)||{id,key,view,night,pair:cfg.pair,second:cfg.second,priority,list:[]}
  job.priority=Math.max(priority,job.priority)
  job.list.push({paint,valid,fail:reason=>{
   b.title='Проекция недоступна · '+reason
   if(b!==hover33&&!b.querySelector('img'))b.textContent='Нет проекции'
  }})
  waiting36.set(id,job);pump36()
 },priority?60:400)
}
// The embedded picture of a specification is small. KOMPAS makes a sharp sheet, it replaces the picture.
const sharp111=new Map()
function sharpSpec111(b,key,valid,options={}){
 if(!local||(!options.force&&!options.drawing&&look.sharpSpw111===false))return
 const id=viewKey35(key)+'|'+(options.pdf||'')+modelsOf200(key),known=sharp111.get(id)
 const done=known&&(known.formats||performance.now()-known.at<30000)?known:null
 clearTimeout(b.sharp111)
 b.sharp111=setTimeout(async()=>{
  while(document.body.classList.contains('busy'))await new Promise(r=>setTimeout(r,200))
  if(!valid())return
  let result=done
  if(!result){
   try{result=await request('/specPreview',{key,...options})}catch(error){result={text:error.message}}
   result.at=performance.now();sharp111.set(id,result)
   if(sharp111.size>160)sharp111.delete(sharp111.keys().next().value)
  }
  if(!valid())return
  if(result.state==='current')return
  if(!result.formats){
   const reason=result.state==='off'?'КОМПАС закрыт':result.state==='dirty'?'Документ открыт с несохранёнными правками':result.text||'нет данных'
   b.title='Свежий лист недоступен · '+reason
   if((options.force||options.drawing)&&!options.pdf&&!b.querySelector('img'))b.textContent='Лист недоступен'
   return
  }
  ;(snapshot.pdfFormats??={})[key]=result.formats
  const pane=b.closest('.dock36')
  if(pane)pages42(pane,b,key)
  display36(b,key,0,previewUrl37(key,result.version)+'&hq=1',1,true)
 },done?0:350)
}
const dockSources134={auto:'Авто',thumbnail:'Миниатюра КОМПАС',drawing:'Лист чертежа',specification:'Лист спецификации',sheet:'Лист СП · редактор',interactive:'Интерактивный чертёж',strip:'Лента чертежей'}
function dockPosition134(r){
 const identity=r?.drawKey||r?.file
 return identity?JSON.stringify([snapshot.project,identity,r?.emb||0]):''
}
const docks36=new Map()
for(let body of [$('rows'),$('dwBody'),$('specRows')]){
 const panel=body.closest('.panel,.dwGrid'),wrap=document.createElement('div'),dock=document.createElement('aside')
 wrap.className='split36';if(body.id==='rows')wrap.id='split200';panel.before(wrap);wrap.append(panel,dock)
 dock.className='dock36';dock.hidden=true
 dock.innerHTML='<div class="dockHeader134"><b>Предпросмотр</b><select class="dockSource134" title="Источник предпросмотра. Выбор из списка запоминается для этой позиции, колесо меняет его только до следующей строки" aria-label="Что показывать по умолчанию для этой позиции"></select><button class="dockSettings134" title="Настройки предпросмотра">⚙</button><button title="Скрыть панель">×</button></div><button class="plain picture36"></button><small class="muted">Выберите строку · ПКМ для настройки</small>'
 const mode=dock.querySelector('.dockSource134')
 for(const [value,label] of Object.entries(dockSources134))mode.add(new Option(label,value))
 mode.onchange=()=>{
  if(!dock.position134)return
  dock.brief200=null
  const preferences=(look.previewSource134??={})
  // «Лист СП» (33-spec-editor.js) is one choice for every assembly of the structure, not a choice per position.
  // «Интерактивный чертёж» too (36-sb-drawing.js): chosen once, it stays while the wheel goes from assembly to assembly.
  // «Лента чертежей» (42-strip190.js) too.
  if(mode.value==='sheet'){look.sheetDock150=true;look.interactiveDock190=false;look.stripDock190=false}
  else if(mode.value==='interactive'){look.interactiveDock190=true;look.sheetDock150=false;look.stripDock190=false}
  else if(mode.value==='strip'){look.stripDock190=true;look.sheetDock150=false;look.interactiveDock190=false}
  else{
   if(!mode.querySelector('option[value="strip"]').hidden)look.stripDock190=false
   if(!mode.querySelector('option[value="sheet"]').hidden)look.sheetDock150=false
   if(!mode.querySelector('option[value="interactive"]').hidden)look.interactiveDock190=false
   if(mode.value==='auto')delete preferences[dock.position134]
   else preferences[dock.position134]=mode.value
  }
  savePrefs()
  showDock36(body,dock.row45,true)
 }
 mode.addEventListener('wheel',e=>{
  if(mode.disabled||!e.deltaY||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return
  e.preventDefault()
  const options=[...mode.options].filter(option=>!option.disabled)
  const index=options.findIndex(option=>option.value===mode.value)
  const next=options[index+Math.sign(e.deltaY)]
  if(!next)return
  // A turn of the wheel is easily accidental: it lasts until another row and is not remembered for the position.
  if(['sheet','interactive','strip'].includes(next.value)){mode.value=next.value;return mode.onchange()}
  dock.brief200={position:dock.position134,value:next.value};dock.asked200=null
  showDock36(body,dock.row45,true)
 },{passive:false})
 dock.querySelector('.dockSettings134').onclick=e=>{let b=dock.querySelector('.picture36');previewMenu41(e,b.dataset.model35,+b.dataset.emb35,false)}
 dock.querySelector('div button:last-child').onclick=()=>change36({dock36:false})
 docks36.set(body,dock)
 function select(e){
  let tr=e.target.closest('tr[data-copy],tr[data-id],tr[data-owner42],tr[data-spw42]')
  if(tr&&!dock.hidden)showDock36(body,tr)
 }
 // The right button also scrolls the table (03-pan.js): its row is chosen only by a release without a movement.
 let right=null
 body.addEventListener('pointerdown',e=>{if(e.button===2){right={x:e.clientX,y:e.clientY,target:e.target};return}select(e)},true)
 // On the window: while the table scrolls, the pointer is captured by the table.
 window.addEventListener('pointerup',e=>{
  const r=right;right=null
  if(e.button===2&&r&&Math.hypot(e.clientX-r.x,e.clientY-r.y)<=4)select(r)
 },true)
 body.addEventListener('focusin',e=>{if(!right)select(e)},true)
}
function model36(tr){
 if(tr?.dataset.spw42)return {file:tr.dataset.spw42,emb:1,pdf:[snapshot.specPdf?.[tr.dataset.spw42]],name:snapshot.files[tr.dataset.spw42]?.split('\\').pop()}
 if(tr?.dataset.owner42!==undefined)return specPreview42(tr)
 if(tr?.dataset.side36!==undefined){
  const row=$('dwBody').item45?.(+tr.dataset.copy)
  return {file:tr.dataset.side36,name:tr.dataset.name36,emb:+tr.dataset.emb35,pdf:[tr.dataset.previewPdf],drawKey:row?.key,drawVersion:row?.version}
 }
 return data[tr?.dataset.id]
}
// Changes the text of an element without replacing its text node. With the many :has() rules of the page
// a replaced node makes the browser recalculate the style of the whole page (~140 ms on 13 000 elements),
// a changed text node does not (~5 ms). Use it for texts that change often: names, counters, statuses.
function text130(el,text){
 const node=el.firstChild
 if(node&&node.nodeType===3&&!node.nextSibling){if(node.data!==text)node.data=text}
 else el.textContent=text
}
function dockDocuments134(r,structure=false,explicitSheet=false){
 const pdfs=structure?structurePdfs200(r):r?.pdf||[]
 const allowSpec=!structure||structureSpw200()
 const pdf=pdfs.find(key=>snapshot.files[key])
 const specFile=/\.spw$/i.test(snapshot.files[r?.file]||'')?r.file:null
 const specKeys=specFile?[specFile]:r?.spw||[]
 const specPdfs=new Set(specKeys.map(key=>snapshot.specPdf?.[key]).filter(Boolean))
 const drawingPdf=specFile?null:pdfs.find(key=>snapshot.files[key]&&!specPdfs.has(key))
 const pdfStem=baseName77(snapshot.files[pdf]).replace(/\.pdf$/i,'').toLowerCase()
 const matches=pdf?(r?.docs||[]).filter(key=>baseName77(snapshot.files[key]).replace(/\.cdw$/i,'').toLowerCase()===pdfStem):[]
 const drawKey=r?.drawKey||(matches.length===1?matches[0]:null)
 const saved=drawKey&&r?.drawVersion&&savedDrawings.get(JSON.stringify([snapshot.project,drawKey]))===r.drawVersion
 return {
  thumbnail:r?.file,
  pdf,
  drawingPdf,
  drawKey,
  specFile,
  drawing:r?.drawKey||r?.docs?.find(key=>snapshot.files[key]),
  specification:allowSpec&&(specFile||r?.spw?.find(key=>snapshot.files[key])),
  autoSource:look.hoverPdf&&(drawKey&&(pdf||saved)?drawKey:pdf&&specFile),
  sheet:!!((allowSpec||explicitSheet)&&r?.a&&data[r.id]===r),
  interactive:!!(local&&r?.a&&data[r.id]===r&&r.docs?.some(key=>assemblyDrawing150(snapshot.files[key]))),
  strip:!!(r&&data[r.id]===r)
 }
}
function dockAvailable134(docs){
 return {
  auto:true,thumbnail:!!docs.thumbnail,sheet:docs.sheet,interactive:docs.interactive,strip:docs.strip,
  drawing:!!(docs.drawingPdf||(local&&docs.drawing)),
  specification:!!(docs.specification&&(local||snapshot.specPdf?.[docs.specification]))
 }
}
// own: the half has its own view (46-equal190.js), so the choice of the whole window is not asked.
function dockPreference134(position,available,own){
 // «Просмотр» (43-view190.js) always shows the strip.
 if(available.strip&&(!own&&look.stripDock190||document.body.dataset.view190))return 'strip'
 if(!own&&available.sheet&&look.sheetDock150)return 'sheet'
 if(!own&&available.interactive&&look.interactiveDock190)return 'interactive'
 let preference=look.previewSource134?.[position]
 if(preference==='pdf')preference=available.drawing?'drawing':'specification'
 return available[preference]===true?preference:'auto'
}
function dockMode134(dock,r,docs){
 const position=dock.position134=dockPosition134(r)
 const available=dockAvailable134(docs)
 // The strip of drawings belongs to the structure only.
 if(dock!==docks36.get($('rows'))&&!dock.pair190)available.strip=false
 const select=dock.querySelector('.dockSource134')
 for(const option of select.options)option.hidden=option.disabled=!available[option.value]||!!dock.view190&&['sheet','interactive','strip'].includes(option.value)
 select.disabled=!position
 // A half has its own view (dock.view190, 46-equal190.js); «Просмотр» (F) still takes the strip.
 const own=document.body.dataset.view190?'':dock.view190
 let mode=own&&own!=='auto'&&available[own]?own:dockPreference134(position,available,!!own)
 if(dock.brief200?.position!==position)dock.brief200=null
 else if(available[dock.brief200.value]&&!['sheet','interactive','strip'].includes(mode))mode=dock.brief200.value
 select.value=select.dataset.lastMode134=mode
 return mode
}
function dockPlan134(mode,docs){
 let pdf=look.hoverPdf&&docs.pdf,source=docs.autoSource
 if(mode==='thumbnail'){pdf=null;source=null}
 if(mode==='drawing'){
  pdf=docs.drawingPdf
  source=pdf?docs.drawKey:docs.drawing
 }
 if(mode==='specification'){source=docs.specification;pdf=snapshot.specPdf?.[source]}
 return {pdf,source}
}
function paintDock134(pane,b,r,mode,docs,{pdf,source,wire},empty){
 pages42(pane,b,pdf);solidDock200(pane,b,r,mode,pdf||source)
 b.textContent=r?.file||pdf||source?'…':empty
 b.title='ПКМ для настройки'
 if(mode==='thumbnail')display36(b,docs.thumbnail,+r?.emb,null,1,false,null,true,wire?r:null)
 else if(mode==='auto')previewSource37(b,r?.file,+r?.emb,null,1,pdf)
 else if(pdf)display36(b,pdf,0,previewUrl37(pdf)+'&hq=1',1,true)
 if(source&&local){
  const token=(b.token36??={}),ref=viewKey35(source)
  sharpSpec111(b,source,()=>b.token36===token&&b.isConnected&&ref===viewKey35(source),
   {drawing:mode==='drawing'||source===docs.drawKey,pdf,force:mode==='drawing'||mode==='specification'})
 }
}
// «Миниатюра» remembered for this position hides its drawing: the reason and the way back stand under the picture.
function sourceNote200(dock,mode,available){
 let note=dock.querySelector(':scope>.srcNote200')
 const show=mode==='thumbnail'&&!dock.brief200&&(available.drawing||available.specification)
 if(!note){
  if(!show)return
  note=document.createElement('p');note.className='srcNote200'
  note.innerHTML='<span>Для этой позиции выбрана «Миниатюра КОМПАС»</span><button type="button"></button>'
  note.querySelector('button').onclick=()=>{const select=dock.querySelector('.dockSource134');select.value='auto';select.onchange()}
  dock.querySelector('.picture36').after(note)
 }
 note.hidden=!show
 if(show)note.querySelector('button').textContent=available.drawing?'Показать чертёж':'Показать спецификацию'
}
// dock: the preview of the table, or the second visual half of a pair of views (46-equal190.js, pairOther190).
function showDock36(body,tr,force=false,dock=docks36.get(body)){
 // The second half follows the same row (a pair like «СП + СБ»).
 if(body.id==='rows'&&dock===docks36.get(body))window.pairFollow190?.(tr,force)
 // A row of the drawings in a half leads the other half (47-panels200.js).
 if(body.id==='dwBody'&&hosted200(dwPanel))return followDraw200(tr)
 // In «Просмотр» (F) it shows the sheets whatever stands in its half.
 if(dock.view190==='panel'&&!document.body.dataset.view190)return
 // A position was clicked on the sheet of this half (68-places200.js): it keeps the sheet.
 if(dock.hold200)return
 // An unlinked half keeps its own row (59-link200.js).
 if(body.id==='rows'&&window.heldRow200){const own=heldRow200(dock,tr,force);if(own===false)return;if(own)tr=own}
 let b=dock.querySelector('.picture36'),r=model36(tr)
 // While the drawings are compared with their files the preview keeps its picture: reading130 in 10-tabs-home.js.
 if(body.id==='dwBody'&&read130?.on)return
 // The search has found nothing: «Объём» keeps the assembly it shows.
 if(!tr&&dock.solid200?.groups&&dock.solid200.host.isConnected&&findText200(side200===2?'tree2':'tree').trim())return
 const docs=dockDocuments134(r,body.id==='rows'||body.id==='rows2',dock.view190==='sheet')
 let mode=dockMode134(dock,r,docs)
 // A badge of «Документы» asked for this drawing or PDF (showDoc200, 47-panels200.js): until another row is chosen.
 if(dock.asked200&&r&&dock.asked200.uid===r.uid){docs.drawingPdf=dock.asked200.pdf;docs.drawKey=docs.drawing=dock.asked200.draw;mode='drawing'}
 else if(r)dock.asked200=null
 sourceNote200(dock,mode,dockAvailable134(docs))
 dock.row45=tr;dock.drawKey132=r?.drawKey
 b.dataset.model35=r?.file||'';b.dataset.emb35=r?.emb||0
 // The strip of drawings of the branch takes the place of the picture (42-strip190.js).
 // A half given to one view by a pair keeps it while the rows of its assembly are passed (46-equal190.js).
 if(body.id==='rows'&&window.pairDock190?.(dock,tr,r,force))return
 if(body.id==='rows'&&dockStrip190(dock,tr,r,mode))return
 // The SPW sheet of the assembly takes the place of the picture (33-spec-editor.js).
 if(body.id==='rows'&&dockSheet150(dock,tr,r,mode,force))return
 const plan=dockPlan134(mode,docs)
 let id=JSON.stringify([dock.position134,viewKey35(r?.file),r?.emb||0,mode,plan.pdf,plan.source,r?.drawVersion])
 if(!force&&dock.current36===id)return
 dock.current36=id;b.token36=null;b.onclick=null
 let label=b.label36=r?.name||'Предпросмотр'
 text130(dock.querySelector('b'),label);dock.querySelector('b').title=label
 // The interface goes first: the row and the name change at once. While the rows are passed quickly
 // (the wheel, the held arrow) the picture waits for a pause, so the server draws only the row where you stop.
 const now=performance.now(),busy=now-(dock.last36||0)<350
 dock.last36=now;clearTimeout(dock.wait36)
 const load=()=>{
  if(dock.current36!==id)return
  paintDock134(dock,b,r,mode,docs,plan,tr?'Выберите строку для предпросмотра':'Нет строк для предпросмотра')
 }
 if(busy&&!force)dock.wait36=setTimeout(load,180);else load()
}
function updateDock36(body,force=false){
 let dock=docks36.get(body)
 dock.hidden=!look.dock36
 if(dock.hidden||!dock.offsetWidth)return
 let rows=[...body.querySelectorAll('tr[data-copy],tr[data-id],tr[data-owner42],tr[data-spw42]')].filter(tr=>!tr.hidden)
 let prev=dock.querySelector('.picture36').dataset.model35
 // The halves stand at the current row, whichever of them has chosen it.
 const now=body.id==='rows'&&halves190&&anchor!=null?rows.includes(cursorRow40)?cursorRow40:rows.find(tr=>+tr.dataset.id===anchor):null
 showDock36(body,now||rows.find(tr=>dock.position134&&dockPosition134(model36(tr))===dock.position134)||
  rows.find(tr=>dock.drawKey132&&model36(tr)?.drawKey===dock.drawKey132)||
  rows.find(tr=>prev&&model36(tr)?.file===prev)||rows.find(tr=>model36(tr)?.file&&!model36(tr).a)||rows[0],force)
}
function refresh36(){
 cancel33()
 for(let body of docks36.keys()){
  observeThumbs(body);updateDock36(body,true)
 }
}
function settings36(){$('settings').click();$('advTab').click()}
function change36(prefs){
 Object.assign(look,prefs)
 if('geo36' in prefs)overrides36.clear()
 style33();refresh36()
}
function previewOptions41(key){
 return (key&&overrides36.get(viewKey35(key)))||{
  lines:!!look.geo36,style:look.thumbStyle||'normal',view:sideChoice39(),pair:look.pair41!==false,second:look.second42||'auto'
 }
}
// The component a picture, a sheet or a cell of the table stands for.
function rowAt200(e){
 const target=e.target,dock=target.closest('.dock36'),page=target.closest('.strip190 [data-page190]')
 if(page)return strip190.pages[+page.dataset.page190]?.r
 if(target.closest('#sbScroll180'))return drawing180?.assembly
 if(!dock){const r=model36(target.closest('tr'));return r&&(data[r.id]===r?r:data.find(x=>x.file&&x.file===r.file))}
 if(target.closest('.sbDockDraw180')&&dock.sbDrawing180)return dock.sbDrawing180.assembly
 if(strip190.dock===dock&&strip190.box&&!strip190.box.hidden&&!strip190.model)return strip190.pages[strip190.current]?.r
 if(dock.view190==='sheet'&&dock.sheet150!=null)return data[dock.sheet150]
 const r=model36(dock.row45)
 return r&&(data[r.id]===r?r:data.find(x=>x.file&&x.file===r.file))
}
// The top of every menu of a component, its drawing, its number or its line of the specification: what repairs it. The order is
// one for all of them (the user's request 2026-12-23): repair · open · the row · the file on the disk · checks and settings.
function fixMenu200(r,fixes=(r.docs||[]).filter(k=>unlinked200(k)&&!skipOn200(k,'link')).map(linkFix200).filter(Boolean),owner=data[r.parent]){
 const line=owner?.spw?.length&&r.file&&!r.excluded&&!r.noSpec200
 return [['Исправить связи…',()=>links200(r,{owner})],...(line?[[r.a?'Подключить СП этой подсборки…':'Подключить чертёж к строке СП…',()=>links200(r,{owner,attach:true}),!local]]:[]),...fixes]
}
// The right button on a drawing: every file tied to the component opens from here, the settings of the preview are one item.
function linkedMenu200(e,r,shown='',first=[]){
 const spwPdf=(r.spw||[]).map(k=>snapshot.specPdf?.[k]),name=k=>baseName77(snapshot.files[k])
 const groups=[[r.a?'сборку':'модель',[r.file]],['чертёж',r.docs||[]],['PDF',[...(r.pdf||[]),shown&&/\.pdf$/i.test(snapshot.files[shown]||'')&&!spwPdf.includes(shown)?shown:'']],['СП',r.spw||[]],['PDF спецификации',spwPdf]],seen=new Set(),items=[]
 for(const [what,keys] of groups)for(const k of keys){
  if(!k||!snapshot.files[k]||seen.has(k)||what==='PDF'&&spwPdf.includes(k))continue
  seen.add(k);items.push(['Открыть '+what+' · '+name(k),()=>openFile(k)])
 }
 const keys=[...seen],apart=(r.docs||[]).filter(k=>unlinked200(k)&&!skipOn200(k,'link'))
 // The model was found by the name of the file: the views of the drawing lead elsewhere.
 if(apart.length&&items.length&&r.file&&snapshot.files[r.file])items[0][0]+=' · найдена по имени'
 const fixes=apart.map(k=>linkFix200(k)).filter(Boolean)
 openMenu(e,[r.mark,plain150(r.name||'')].filter(Boolean).join(' · ')||name(r.file),[
  ...fixMenu200(r,fixes),null,
  ...first.filter(Boolean),
  ...(items.length?items:[['Связанных файлов нет',()=>{},true]]),
  ...keys.filter(isDrawing200).map((k,i,all)=>['Просмотр чертежа'+(all.length>1?' · '+name(k):''),()=>drawingWindow200(k)]),
  ['Карточка объекта…',()=>card105(r)],...graphAct200(r,shown),null,
  ...(keys.length?[['Папка и путь файла  ›',()=>keys.length<2?fileMenu200(e,keys):openMenu(e,'Папка и путь файла',[['‹  Назад',()=>linkedMenu200(e,r,shown,first)],null,...keys.map(k=>[name(k)+'  ›',()=>fileMenu200(e,[k])])])]]:[]),
  null,
  ['Настройки предпросмотра  ›',()=>previewMenu41(e,r.file,+r.emb||0,false,()=>linkedMenu200(e,r,shown,first))]],'linked',{r,key:shown||r.file})
}
// «Открыть в спецификации»: the lines of the specifications the component stands in, the assembly of the drawing first.
// By the texts, not by the file: one standard screw comes to its assemblies from different files.
function specPlaces200(r,from){
 const sign=x=>text200(x.mark||'')+'|'+text200(x.name||''),own=sign(r),same=x=>x===r||own!=='|'&&sign(x)===own,seen=new Set()
 return data.filter(x=>!x.excluded&&same(x)&&data[x.parent]?.spw?.length).sort((a,b)=>(b.parent===from?.id)-(a.parent===from?.id))
  .filter(x=>{const uid=data[x.parent].uid;return !seen.has(uid)&&seen.add(uid)})
}
function specMenu200(e,r,from){
 const list=specPlaces200(r,from),main=!!halfDock190('main')?.contains(e.target),open=x=>showInSpec200(x,main,from)
 if(!list.length)return [['Открыть в спецификации · строки нет в СП',()=>{},true],null]
 if(list.length===1)return [['Открыть в спецификации',()=>open(list[0])],null]
 const title=x=>{const a=data[x.parent];return [a.mark,plain150(a.name||'')].filter(Boolean).join(' · ')+(x.pos130?' · поз. '+x.pos130:'')}
 return [['Открыть в спецификации…',()=>openMenu(e,'В какой спецификации открыть',list.map(x=>[title(x),()=>open(x)]))],null]
}
// The sheet opens in the half next to the drawing, which stays as it is.
let inSpec200=0
for(const type of ['pointerdown','keydown'])document.addEventListener(type,()=>{inSpec200++},true)
function showInSpec200(x,main,from){
 const a=data[x.parent],view=snapshot,max=document.body.dataset.max190,id=++inSpec200,own=halfDock190(main?'main':'other'),st=strip190,quiet=st.quiet
 if(max)maximize190(max)
 // A subassembly has a drawing of its own: the half with the drawing is left alone while the pair is drawn.
 if(own){clearTimeout(own.hold200);own.hold200=setTimeout(()=>{own.hold200=0},600)}
 if(x.parent===from?.id){st.quiet=true;try{pickStrip200(x,a)}finally{st.quiet=quiet}}
 if(!Object.values(halfViews190()).includes('sp'))chooseView190(main?'other':'main','sp')
 // After the pair has drawn itself by the chosen row: a subassembly would show its own specification.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(snapshot!==view)return
  const dock=halfDock190(halfViews190().main==='sp'?'main':'other')
  if(!dock)return
  hideDockDrawing180(dock)
  if(linkOff200)dock.own200={uid:a.uid,spw:''}
  dockSheet150(dock,$('rows').querySelector('tr[data-id="'+x.id+'"]')||{dataset:{id:String(x.id)}},a,'sheet',true)
  syncHalves190()
  // The rows still come from the SPW and get new ids then: the light is put back until the sheet is read or the user goes on.
  let lit=false
  const light=n=>{
   if(id!==inSpec200||snapshot!==view||session150?.assembly!==a||dockBox150.hidden)return
   const on=()=>!!root150()?.querySelector('.spLine150.spHl150'),hl=componentHl150(x)
   if(hl?.rows.length&&(!n||!on()))highlight150(hl.rows,hl.uids,'sheet')
   lit=on()||lit
   if(n<40)setTimeout(()=>light(n+1),150)
   else if(!lit)noteStatus('«'+plain150(x.name||x.mark)+'» · такой строки на листе СП нет')
  }
  light(0)
 }))
}
// A number of a leader or a line of the printed table speaks for its own component, the rest of the sheet for its owner.
function sheetMenu200(e,row){
 const page=e.target.closest('.strip190 [data-page190]'),p=page&&strip190.pages[+page.dataset.page190]
 linkedMenu200(e,row,p?.key)
 const heading=pop.firstChild,own=r=>{if(!pop.hidden&&pop.firstChild===heading)linkedMenu200(e,r,'',specMenu200(e,r,row))}
 const b=e.target.closest('.sbLead180'),lead=page?stripLead190(e):b&&{b,d:e.target.closest('.dock36')?.sbDrawing180||drawing180}
 if(lead?.d)goLeader200(lead.b,lead.d,own)
 else placeAt200(e.target,e.clientX,e.clientY)?.pick(own)
}
function previewMenu41(event,key,emb,header,back){
 const ref=viewKey35(key)
 // What the side preview shows for this position: the same choice as in the list over the picture.
 const pane=event.target?.closest?.('.dock36'),select=pane?.querySelector('.dockSource134')
 const own=!!select?.offsetWidth&&!select.disabled
 const choose=value=>{select.value=value;select.onchange()}
 function root(){
  const sources=own?[...select.options].filter(o=>!o.disabled&&!['sheet','interactive','strip'].includes(o.value))
   .map(o=>[(o.value===select.value?'✓  ':'')+(o.value==='auto'?'Авто · чертёж, если он есть':o.value==='thumbnail'?'Только модель':o.text),()=>choose(o.value)]):[]
  if(stripOf200(pane?.dataset.half190view)&&!document.body.dataset.view190)sources.push([(look.stripModel200?'✓  ':'')+'Модель вместо чертежа',()=>lookChip200('model')])
  const actions=[
   ...(back?[['‹  Назад',back],null]:[]),...sources,null,
   ['Вид модели · для всех  ›',()=>options(false)],
   ['Вид модели · только эта  ›',()=>options(true),!key],
   null,
   [(look.hover3?'✓  ':'')+'При наведении',()=>change36({hover3:!look.hover3})],
   [(look.hoverPdf?'✓  ':'')+'PDF, если есть',()=>change36({hoverPdf:!look.hoverPdf})],
   [(look.dock36?'Скрыть':'Показать')+' боковую панель',()=>change36({dock36:!look.dock36})],
   ['Все настройки…',settings36]
  ]
  if(header){const kind=drawingsOpen?'draw':specMode?'spec':'main',id=specMode&&!drawingsOpen?5:'preview';actions.push(null,[foldedColumn38(kind,id)?'Развернуть столбец':'Свернуть столбец',()=>toggleColumn38(kind,id)],['Скрыть столбец «Предпросмотр»',hidePreview42,drawingsOpen?drawKeys.length===1:!specMode&&visibleCols().length===1],['Выбор столбцов…',()=>$(drawingsOpen?'dwColumns':specMode?'specChoose':'choose').click()])}
  openMenu(event,'Предпросмотр',actions)
 }
 function options(single){
  const cfg=previewOptions41(single?key:null)
  function apply(change){
   if(ref!==viewKey35(key))return
   const next={...cfg,...change}
   if(single){
    overrides36.set(ref,next)
    refresh36()
   }else{
    change36({geo36:next.lines,thumbStyle:next.style,orientation39:next.view,pair41:next.pair,second42:next.second,
      side36:views36.includes(next.view)?next.view:look.side36})
   }
  }
  function mark(text,checked){return (checked?'✓  ':'')+text}
  function show(names){
   const actions=[['‹  Назад',root],null,
    [mark('Миниатюра',!cfg.lines&&(!cfg.style||cfg.style==='normal')),()=>apply({lines:false,style:'normal'})],
    [mark('Контрастная миниатюра',!cfg.lines&&cfg.style==='edge'),()=>apply({lines:false,style:'edge'})],
     ...Object.entries(ISO200).map(([style,name])=>[mark(name,!cfg.lines&&cfg.style===style),()=>apply({lines:false,style})]),
    [mark('Линии · эксперимент',cfg.lines),()=>apply({lines:true}),single&&!!emb],
    [mark('Вторая проекция',cfg.pair),()=>apply({lines:true,pair:!cfg.pair}),single&&!!emb]
   ]
   if(single)actions.push(['Как у всех',()=>{overrides36.delete(ref);if(own&&select.value!=='auto')choose('auto');refresh36()},!overrides36.has(ref)&&!(own&&select.value!=='auto')])
   if(!single||!emb){
    function chooseView(second){
     const current=second?cfg.second:cfg.view
     const list=[['‹  Назад',()=>show(names)],null]
     for(const side of new Set(['auto',...names,...views36,current])){
      const duplicate=side!=='auto'&&side===(second?cfg.view:cfg.second)
      const title=side==='auto'&&second?'Авто':viewTitle39(side)
      list.push([mark(title,side===current),()=>apply(second?
       {lines:true,pair:true,second:side}:{lines:true,view:side,second:duplicate?'auto':cfg.second}),second&&duplicate])
     }
     openMenu(event,second?'Вторая проекция':'Первая проекция',list)
    }
    actions.push(null,['Первая · '+viewTitle39(cfg.view)+'  ›',()=>chooseView(false)],
     ['Вторая · '+(cfg.second==='auto'?'Авто':viewTitle39(cfg.second))+'  ›',()=>chooseView(true)])
   }
   openMenu(event,single?'Вид модели · только эта':'Вид модели · для всех',actions)
  }
  show([])
  const heading=pop.firstChild
  if(key&&!emb)loadViewNames39(key).then(names=>{
   if(names.length&&ref===viewKey35(key)&&pop.firstChild===heading&&!pop.hidden)show(names)
  }).catch(err=>{heading.title=err.message})
 }
 root()
}

let hover33=document.createElement('img'),timer33,hoverCell33,away36
hover33.id='hover33';hover33.hidden=true;document.body.append(hover33)
function cancel33(){clearTimeout(timer33);clearTimeout(away36);hoverCell33=null;hover33.token36=null;hover33.hidden=true}
document.addEventListener('contextmenu',e=>{
 // «Объём» and its lists have menus of their own (99-solid-preview.js), the empty place sends the click on here.
 if(e.target.closest?.('.solid200 :is(.stage200,.clash200)'))return
 let target=e.target.closest('.modelThumb,#bigThumb,.dock36,#sbScroll180,#hover33,#specHeaders th[data-spec-col="5"],th[data-col=preview],:is(#rows,#rows2) td[data-key$="-preview"]')
 if(!target)target=e.target.closest('#specRows td[data-font-col38=preview]')
 if(!target&&e.target.closest('#dwBody td')&&$('dwHead').cells[e.target.closest('td').cellIndex]?.dataset.col==='preview')target=e.target.closest('td')
 if(!target)return
 e.preventDefault();e.stopImmediatePropagation()
 let b=target.querySelector('.picture36,.modelThumb')||target,key=b.dataset.model35,emb=+b.dataset.emb35
 if(target.id==='bigThumb')$('dlg').close()
 cancel33()
 const row=target.matches('th,#bigThumb,#hover33')?null:rowAt200(e)
 if(row)return sheetMenu200(e,row)
 previewMenu41(e,key||currentKey39(),emb,target.matches('th')||!!target.closest('td[data-font-col38=preview]'))
},true)
function enter36(td,x,y){
 if(!td||$('dlg').open||!look.hover3)return
 let tr=td.closest('tr'),i=td.cellIndex,col=look.hoverCol||'idx',body=tr.parentNode
 let r=model36(tr),fields
 if(body===$('dwBody'))fields=[null,...drawKeys].map(k=>({stampMass:'mass',parent:'parentName',file:'docs'}[k]||k))
 else if(body===$('specRows'))fields=[null,...specCols33().map(k=>['docs','type','mark','parentName','pdf','preview','docs'][k])]
 else if(body===$('buyRows')){fields=['name','mark','mat','parentName','total'];r=body.groups42?.[tr.dataset.buyRow]}
 else if(body===$('candidates')){if(tr.style.opacity)return;fields=[null,'docs','type','size','parentName'];r={file:tr.querySelector('input')?.value,emb:1}}
 else fields=[null,...visibleCols()]
 if(body===$('dwBody')&&col==='mark')col='docs'
 if(!fields.includes(col))col=fields.includes('docs')?'docs':fields.includes('name')?'name':fields.find(Boolean)
 let modelCell=fields[i]===col
 let key=look.hover3&&modelCell&&r?.file
 let pdf=look.hoverPdf&&(td.querySelector('[data-pdf33]')?.dataset.pdf33||
  ((td.querySelector('[data-pdf]')||modelCell)&&r?.pdf?.[0]))
 if(!key&&!pdf)return
 hoverCell33=td
 timer33=setTimeout(()=>{
  if(!look.hover3||!td.isConnected||td!==hoverCell33)return
  hover33.dataset.model35=key||'';hover33.dataset.emb35=r?.emb||0
  hover33.title=pdf?'PDF':'ПКМ для настройки'
  let w=Math.min(330,innerWidth*.44),h=Math.min(330,innerHeight*.65)
  hover33.style.left=Math.max(4,x+w+20>innerWidth?x-w-8:x+8)+'px'
  hover33.style.top=Math.max(4,Math.min(y-45,innerHeight-h-8))+'px'
  previewSource37(hover33,key,+r?.emb,null,2,pdf)
 },340)
}
document.addEventListener('mouseover',e=>{
 let td=e.target.closest(':is(#rows,#rows2) td,#dwBody td,#specRows td,#buyRows td,#candidates td')
 clearTimeout(away36)
 if(e.target===hover33||td&&td===hoverCell33)return
 let next=()=>{cancel33();enter36(td,e.clientX,e.clientY)}
 if(hover33.hidden)next();else away36=setTimeout(next,220)
})
for(let event of ['scroll','pointerdown','blur'])window.addEventListener(event,e=>{if(e.target!==hover33)cancel33()},true)
document.addEventListener('mouseleave',cancel33)
new MutationObserver(records=>{if(records.some(x=>x.attributeName==='data-palette'))refresh36()}).observe(document.body,{attributes:true,attributeFilter:['data-palette']})

function drawFill33(rows,checked,refresh){
 let keys=[...checked].map(i=>rows[i].key)
 if(!keys.length)return
 modal('Заливка чертежей · '+keys.length,'<div class="tools33"><input type="color" id="dfColor" value="#f3c554"><button type="button" id="dfReset">Убрать заливку</button></div>',()=>apply($('dfColor').value))
 function apply(c){
  let map=look.drawingPaint??={}
  for(let k of keys)if(c)map[k]=c;else delete map[k]
  savePrefs();refresh()
 }
 $('dfReset').onclick=()=>{apply('');$('dlg').close()}
}

for(let grid of document.querySelectorAll('.panel,.dwGrid')){
 let t=grid.querySelector('table')
 if(!t)continue
 let strip=document.createElement('div'),handle=document.createElement('i'),space=document.createElement('div')
 strip.className='strip36';strip.append(handle);grid.prepend(strip);grid.append(space)
 handle.title='Потяните для сдвига таблицы · Двойной щелчок в начало'
 function shift(x){
  let limit=Math.max(0,t.offsetWidth-grid.clientWidth)
  x=x<10?0:x>limit-10?limit:x
  grid.classList.toggle('shift36',x>0)
  space.style.width=x?Math.ceil(x+grid.clientWidth)+'px':'0'
  grid.scrollLeft=x
 }
 handle.onpointerdown=e=>{
  if(e.button)return
  e.preventDefault()
  let x=e.clientX,start=grid.scrollLeft,scale=grid.getBoundingClientRect().width/grid.offsetWidth||1
  const canOffset=grid===dwGrid&&look.align38!=='right'
  if(canOffset)start-=parseFloat(grid.style.getPropertyValue('--offset39'))||0
  handle.setPointerCapture(e.pointerId)
  handle.onpointermove=v=>{
   const dx=start+(x-v.clientX)/scale
   if(canOffset)grid.style.setProperty('--offset39',Math.min(Math.max(0,grid.clientWidth-t.offsetWidth),Math.max(0,-dx<10?0:-dx))+'px')
   shift(dx)
  }
  handle.onlostpointercapture=()=>handle.onpointermove=null
 }
 handle.ondblclick=()=>{grid.style.removeProperty('--offset39');shift(0)}
 grid.addEventListener('scroll',()=>{if(!grid.scrollLeft&&grid.classList.contains('shift36'))shift(0)})
}
for(let [head,key,resize] of [[heads,'mainGap36',size],[$('heads2'),'mainGap36',size],[$('dwHead'),'dwGap36',drawWidths],[$('specHeaders'),'specGap42',specWidths36]]){
 function addGrip(){
  let th=head.cells[0]
  if(!th||th.querySelector('.gap36'))return
  let grip=document.createElement('i')
  grip.className='gap36';grip.title='Ширина столбца выбора · Двойной щелчок для сброса'
  th.append(grip)
  grip.onpointerdown=e=>{
   if(e.button)return
   e.preventDefault();e.stopPropagation()
   let x=e.clientX,w=th.offsetWidth,scale=th.getBoundingClientRect().width/w
   const boundary=resizeBoundary42(grip,x)
   grip.setPointerCapture(e.pointerId)
   grip.onpointermove=v=>{
    const limit=head===$('dwHead')&&dwTable.classList.contains('bracketed')?38:24
    look[key]=Math.max(limit,Math.min(480,Math.round(w+boundary.delta(v.clientX)/scale)))
    resize();boundary.follow()
   }
   grip.onlostpointercapture=()=>{grip.onpointermove=null;savePrefs()}
  }
  grip.ondblclick=()=>{delete look[key];resize();savePrefs()}
 }
 new MutationObserver(addGrip).observe(head,{childList:true});addGrip()
}

const foldWidth38=20
