// «Просмотр чертежа»: a large window with the CDW itself, printed by КОМПАС from the file as it stands (POST /specPreview,
// 18-spec-preview.py), not with the PDF that may be old. It also shows what lies beyond the sheet: such things are not on
// the paper, but they stay in the file. Nothing is opened for editing and nothing is written.
const drawingWin200={el:null,key:'',page:0,turn:0,zoom:1,wide:null,count:1,beyond:[],version:'',pdf:'',big:''}
function isDrawing200(key){return /\.cdw$/i.test(snapshot.files[key]||'')&&data.some(r=>r.docs?.includes(key))}
function drawingKey200(path){
 const low=String(path).toLowerCase()
 return data.flatMap(r=>r.docs||[]).find(k=>String(snapshot.files[k]).toLowerCase()===low)||''
}
// The drawing of a page of the strip. The pages of the specifications have none.
function drawingOf200(p){return p.spec||specPage200(p)?'':(p.r.docs||[]).includes(snapshot.archive200?.[p.key])?snapshot.archive200[p.key]:(p.r.docs||[]).find(k=>baseName77(snapshot.files[k]||'').replace(/\.cdw$/i,'').toLowerCase()===baseName77(snapshot.files[p.key]||'').replace(/\.pdf$/i,'').toLowerCase())||drawingRenamed200(p)}
// The drawing was renamed and its PDF was not: the only drawing and the only PDF of an object. A PDF has no link of its own, so the pair goes
// through the part: the views of the drawing are built from its model in КОМПАС, or both names have one number at their head.
function drawingRenamed200(p){
 const docs=(p.r.docs||[]).filter(k=>/\.cdw$/i.test(snapshot.files[k]||'')),code=k=>shortIndex({idx:baseName77(snapshot.files[k]||'').replace(/\.[^.]+$/,'')}).toLowerCase()
 return docs.length===1&&p.r.pdf?.length===1&&p.r.pdf[0]===p.key&&(code(p.key)&&code(p.key)===code(docs[0])||!p.r.a&&!!p.r.file&&(snapshot.linked200?.includes(docs[0])||linkedTo88(drawings88().get(docs[0])||{},p.r)))?docs[0]:''
}
function drawingPdf200(key){
 const stem=baseName77(snapshot.files[key]||'').replace(/\.cdw$/i,'').toLowerCase()
 return data.flatMap(r=>r.docs?.includes(key)?r.pdf||[]:[]).find(k=>baseName77(snapshot.files[k]||'').replace(/\.pdf$/i,'').toLowerCase()===stem)||data.filter(r=>r.docs?.includes(key)&&r.pdf?.length).map(r=>r.pdf[0]).find((k,i,all)=>drawingRenamed200({r:data.find(r=>r.docs?.includes(key)&&r.pdf?.[0]===k),key:k})===key)||archivePdf200(key)
}
// The PDF of «PDF_archive» that stands for a drawing without a PDF of its own (archive_find200, 05-export-find.py).
function archivePdf200(key){return Object.entries(snapshot.archive200||{}).find(([pdf,doc])=>doc===key&&snapshot.files[pdf])?.[0]||''}
function drawingWindow200(key,page=0){
 if(!key||!snapshot.files[key])return
 const w=drawingWin200
 if(!w.el){
  const el=w.el=document.createElement('div')
  el.id='drawingWin200';el.popover='manual';el.setAttribute('role','dialog');el.setAttribute('aria-label','Просмотр чертежа')
  el.innerHTML='<header><div class="dwTitle200"><b></b><small></small></div><span class="grow"></span>'+
   '<span class="line dwPages200"><button type="button" data-dw200="up" title="Предыдущий лист · Page Up">‹</button><span></span><button type="button" data-dw200="down" title="Следующий лист · Page Down">›</button></span>'+
   '<button type="button" data-dw200="wide" title="Показать всё, что есть в файле, вместе с тем, что лежит за листом. Синяя рамка — край листа"></button>'+
   '<span class="line"><button type="button" data-dw200="minus" title="Мельче">−</button><button type="button" data-dw200="fit" title="Лист целиком · двойной щелчок">Целиком</button><button type="button" data-dw200="plus" title="Крупнее · колесо мыши">+</button></span>'+
   '<span class="line"><button type="button" data-dw200="prev" title="Предыдущий чертёж · ←">←</button><button type="button" data-dw200="next" title="Следующий чертёж · →">→</button></span>'+
   '<button type="button" data-dw200="open">Открыть в КОМПАСе</button><button type="button" data-dw200="close" title="Закрыть · Esc" aria-label="Закрыть">×</button></header>'+
   '<div class="dwStage200"><p class="muted"></p><img alt="" draggable="false" hidden></div>'
  document.body.append(el)
  el.addEventListener('click',e=>{const b=e.target.closest('[data-dw200]');if(b)drawingAct200(b.dataset.dw200)})
  const stage=el.querySelector('.dwStage200')
  stage.addEventListener('wheel',e=>{e.preventDefault();drawingZoom200(e.deltaY<0?1.25:.8,e)},{passive:false})
  stage.addEventListener('dblclick',e=>w.zoom>1?drawingFit200():drawingZoom200(3,e))
  stage.addEventListener('pointerdown',e=>{
   if(e.button||w.zoom<=1)return
   const x=e.clientX,y=e.clientY,left=stage.scrollLeft,top=stage.scrollTop
   stage.setPointerCapture(e.pointerId);stage.classList.add('drag200')
   stage.onpointermove=m=>{stage.scrollLeft=left-m.clientX+x;stage.scrollTop=top-m.clientY+y}
   stage.onpointerup=stage.onpointercancel=()=>{stage.onpointermove=stage.onpointerup=stage.onpointercancel=null;stage.classList.remove('drag200')}
  })
  new ResizeObserver(()=>drawingSize200()).observe(stage)
  // The keys of the tables below must not work while the window is open. Escape is left to the common handler.
  window.addEventListener('keydown',e=>{
   if(!el.matches(':popover-open')||$('dlg').open||e.ctrlKey||e.altKey||e.metaKey)return
   const act={ArrowLeft:'prev',ArrowRight:'next',PageUp:'up',PageDown:'down','+':'plus','=':'plus','-':'minus','0':'fit'}[e.key]
   if(e.key==='Escape'||e.key==='Tab'||(e.key===' '||e.key==='Enter')&&e.target.closest?.('#drawingWin200 button'))return
   e.stopImmediatePropagation()
   if(act){e.preventDefault();drawingAct200(act)}
  },true)
 }
 Object.assign(w,{key,page,zoom:1,wide:null,count:1,beyond:[],version:'',big:'',src:'',pdf:drawingPdf200(key)})
 if(!w.el.matches(':popover-open')){cancel33();w.el.showPopover()}
 drawingLoad200()
}
function drawingList200(){return [...new Set(data.flatMap(r=>r.docs||[]))].filter(isDrawing200)}
function drawingAct200(act){
 const w=drawingWin200
 if(act==='close')w.el.hidePopover()
 else if(act==='open'){w.el.hidePopover();openFile(w.key)}
 else if(act==='plus')drawingZoom200(1.25)
 else if(act==='minus')drawingZoom200(.8)
 else if(act==='fit')drawingFit200()
 else if(act==='wide'){w.wide=!drawingWide200();w.zoom=1;drawingPicture200()}
 else if(act==='up'||act==='down'){const n=w.page+(act==='up'?-1:1);if(n>=0&&n<w.count){w.page=n;w.zoom=1;drawingPicture200()}}
 else{const list=drawingList200(),i=list.indexOf(w.key);if(list.length>1)drawingWindow200(list[(i+(act==='prev'?-1:1)+list.length)%list.length])}
}
async function drawingLoad200(){
 const w=drawingWin200,turn=++w.turn,el=w.el,r=data.find(r=>r.docs?.includes(w.key)),img=el.querySelector('img')
 el.querySelector('.dwTitle200 b').textContent=[r&&code190(r,decimal200('strip')),r?.name].filter(Boolean).join(' · ')||baseName77(snapshot.files[w.key])
 img.hidden=true;img.removeAttribute('src');drawingSay200('Строю лист из чертежа…');drawingBar200('')
 let got
 try{got=await request('/specPreview',{key:w.key,drawing:true,beyond:true,live:true})}catch(e){got={text:e.message}}
 if(turn!==w.turn)return
 let source
 if(got.formats){
  w.url=previewUrl37(w.key,got.version)+'&hq=1';w.count=got.formats.trim().split(/\s+/).length;w.beyond=got.beyond||[]
  source=got.late==='fresh'?'CDW старше модели, вид построен по новой':got.late?'CDW старше модели, вид старый'+(got.why?': '+got.why:''):'Из файла CDW, как он сохранён'
 }else{
  const why=got.state==='off'?'КОМПАС закрыт':got.state==='dirty'?'в КОМПАСе есть несохранённые правки':got.text||'КОМПАС не подготовил лист'
  if(!w.pdf){drawingBar200('');return drawingSay200('Лист не построен: '+why+'. PDF у чертежа тоже нет.')}
  w.url=previewUrl37(w.pdf)+'&hq=1';w.count=(snapshot.pdfFormats?.[w.pdf]||'').trim().split(/\s+/).filter(Boolean).length||1
  source='Показан PDF, он может быть старее чертежа: '+why
 }
 w.page=Math.min(w.page,w.count-1);w.source=source
 drawingPicture200()
}
function drawingWide200(){const w=drawingWin200;return !!w.beyond[w.page]&&w.wide!==false}
function drawingSay200(text){const p=drawingWin200.el.querySelector('.dwStage200 p');p.textContent=text;p.hidden=!text}
function drawingBar200(source){
 const w=drawingWin200,el=w.el,pages=el.querySelector('.dwPages200'),wide=el.querySelector('[data-dw200=wide]'),n=w.beyond[w.page]
 const small=el.querySelector('small');small.textContent=(source||baseName77(snapshot.files[w.key]))+(n?' · за листом есть элементы: '+n:'');small.classList.toggle('bad',!!n)
 pages.hidden=w.count<2;pages.children[1].textContent='лист '+(w.page+1)+' из '+w.count
 pages.children[0].disabled=!w.page;pages.children[2].disabled=w.page>=w.count-1
 wide.hidden=!n;wide.textContent=drawingWide200()?'Только лист':'Всё, что за листом'
}
async function drawingPicture200(){
 const w=drawingWin200,turn=++w.turn,img=w.el.querySelector('img')
 drawingBar200(w.source);w.big=''
 const url=w.src=w.url+'&page='+w.page+(drawingWide200()?'&wide=1':''),src=await loadThumb(url)
 if(turn!==w.turn)return
 if(!src){img.hidden=true;return drawingSay200('Картинка листа не построена')}
 img.onload=()=>{if(turn===w.turn){drawingSay200('');img.hidden=false;drawingSize200()}}
 img.src=src
}
// A large sheet is drawn finer when it is magnified.
async function drawingFine200(){
 const w=drawingWin200,url=w.src
 if(!url||w.big===url)return
 w.big=url
 const src=await loadThumb(url+'&big=1')
 if(src&&w.src===url&&w.big===url){const img=w.el.querySelector('img');img.onload=null;img.src=src}
}
function drawingSize200(){
 const w=drawingWin200,stage=w.el.querySelector('.dwStage200'),img=stage.querySelector('img')
 if(img.hidden||!img.naturalWidth)return
 const box=stage.getBoundingClientRect(),k=Math.min((box.width-24)/img.naturalWidth,(box.height-24)/img.naturalHeight)*w.zoom
 img.style.width=Math.max(1,Math.round(img.naturalWidth*k))+'px';img.style.height=Math.max(1,Math.round(img.naturalHeight*k))+'px'
 stage.classList.toggle('zoomed200',w.zoom>1)
}
function drawingFit200(){drawingWin200.zoom=1;drawingSize200()}
function drawingZoom200(factor,e){
 const w=drawingWin200,stage=w.el.querySelector('.dwStage200'),img=stage.querySelector('img'),zoom=Math.max(1,Math.min(12,w.zoom*factor))
 if(img.hidden||zoom===w.zoom)return
 const box=stage.getBoundingClientRect(),x=e?e.clientX:box.left+box.width/2,y=e?e.clientY:box.top+box.height/2,a=img.getBoundingClientRect()
 const fx=(x-a.left)/a.width,fy=(y-a.top)/a.height
 w.zoom=zoom;drawingSize200()
 const b=img.getBoundingClientRect()
 stage.scrollLeft+=b.left+fx*b.width-x;stage.scrollTop+=b.top+fy*b.height-y
 if(zoom>1.4)drawingFine200()
}
// «CDW» over the strip held down: the window stays while the button is held and goes with it. A short click is the chip itself (lookChip200, 42-strip190.js).
const drawingHold200={wait:0,on:false}
window.addEventListener('pointerdown',e=>{
 const h=drawingHold200
 if(e.button||!e.target.closest?.('[data-look200=cdw]'))return
 const p=strip190.pages[strip190.current],key=p&&drawingOf200(p)
 clearTimeout(h.wait);h.on=false
 if(key)h.wait=setTimeout(()=>{h.on=true;drawingWindow200(key,p.page)},250)
},true)
function drawingRelease200(){
 const h=drawingHold200,w=drawingWin200
 clearTimeout(h.wait)
 if(!h.on)return
 w.turn++
 if(w.el.matches(':popover-open'))w.el.hidePopover()
 // The click that ends the hold must not open it again.
 setTimeout(()=>{h.on=false},0)
}
for(const type of ['pointerup','pointercancel','blur'])window.addEventListener(type,drawingRelease200,true)
window.addEventListener('click',e=>{if(drawingHold200.on){e.preventDefault();e.stopImmediatePropagation()}},true)
