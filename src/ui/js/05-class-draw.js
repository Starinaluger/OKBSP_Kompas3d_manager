// The drawing of the chosen part beside the signs of «Классификатор ЕСКД». The PDF when it is not older than the CDW, else the sheet
// made from the CDW (POST /specPreview, as in «Просмотр»). Only a picture: nothing is opened for editing.
// Esc folds the sheet first, the window stays.
window.addEventListener('keydown',e=>{
 const open=e.key==='Escape'&&document.querySelector('#class71 .big74')
 if(open){e.preventDefault();e.stopImmediatePropagation();open.fold74()}
},true)
function classDrawing(host){
 host.innerHTML='<div class="drawHead74"><span class="muted">Чертёж</span><label title="Тёмный фон и светлые линии только на экране. Цвета: «Настройки» → «Чёрный лист»"><input type="checkbox">Чёрный лист</label></div><button type="button" class="sheet74" title="Щелчок — на весь экран, ещё раз — обратно. Колесо меняет масштаб" hidden><img alt="Чертёж детали"></button><p class="muted" role="status"></p>'+
  '<span class="line" hidden><button type="button" data-step="-1" aria-label="Предыдущий лист">‹</button><span></span><button type="button" data-step="1" aria-label="Следующий лист">›</button></span><small class="muted"></small>'
 const sheet=host.querySelector('.sheet74'),img=sheet.firstChild,say=host.querySelector('p'),bar=host.querySelector('.line'),note=host.querySelector('small')
 let turn=0,shown=null,url='',page=0,count=1,zoom=1
 // «Чёрный лист» as in «Просмотр», with the colours of the PDF (99-dark200.js). The window of the classifier does not write the settings, so the tick is kept in the browser part.
 const tick=host.querySelector('.drawHead74 input'),dark=()=>{host.classList.toggle('dark74',tick.checked);darkPaint200(host,false)}
 try{tick.checked=localStorage.okbspClassDark==='1'}catch{}
 tick.onchange=()=>{dark();try{localStorage.okbspClassDark=tick.checked?'1':'0'}catch{}}
 // A popover: the window is shifted by «translate», a fixed box would stay inside it.
 const big=on=>{
  host.classList.toggle('big74',on);zoom=1;img.style.height=''
  if(on){host.popover='manual';host.showPopover()}else host.removeAttribute('popover')
 }
 host.fold74=()=>big(false)
 const pages=key=>(snapshot.pdfFormats?.[key]||'').trim().split(/\s+/).filter(Boolean).length||1
 async function picture(){
  const at=++turn
  bar.hidden=count<2;bar.children[1].textContent='лист '+(page+1)+' из '+count
  bar.children[0].disabled=!page;bar.children[2].disabled=page>=count-1
  const src=await loadThumb(url+'&page='+page).catch(()=>'')
  if(at!==turn||!host.isConnected)return
  sheet.hidden=!src;say.textContent=src?'':'Лист чертежа не прочитан'
  if(src)img.src=src
 }
 async function load(r){
  // A model from outside the project has no drawing, only the picture it keeps in itself.
  const picture74=r?.outside&&r.picture||''
  if(shown===r&&r&&host.dataset.model===(r?.outside?picture74||'0':undefined))return
  host.classList.toggle('empty74',!r)
  shown=r;if(r?.outside)host.dataset.model=picture74||'0';else delete host.dataset.model
  host.querySelector('.drawHead74 span').textContent=r?.outside?'Модель':'Чертёж';big(false);dark()
  const at=++turn,rows=r?data.filter(x=>x.file===r.file):[],stem=k=>baseName77(snapshot.files[k]||'').replace(/\.[^.]+$/,'').toLowerCase()
  const docs=[...new Set(rows.flatMap(x=>x.docs||[]))].filter(k=>/\.cdw$/i.test(snapshot.files[k]||''))
  const key=docs.find(k=>stem(k)===stem(r.file))||docs[0],pdf=key?drawingPdf200(key)||archivePdf200(key):rows.flatMap(x=>x.pdf||[]).find(k=>snapshot.files[k])
  sheet.hidden=true;img.removeAttribute('src');bar.hidden=true;note.textContent='';page=0
  if(r?.outside){say.textContent=picture74?'':r.filename;if(picture74){img.src=picture74;sheet.hidden=false;note.textContent=r.filename}return}
  if(!key&&!pdf){say.textContent=r?'Чертежа нет':'Перетащите сюда модель .m3d или .step из любой папки';return}
  say.textContent='Открываю чертёж…'
  let got={state:'current'}
  if(key)got=await request('/specPreview',{key,drawing:true,pdf:pdf||''}).catch(e=>({text:e.message}))
  if(at!==turn||!host.isConnected)return
  if(got.formats){url=previewUrl37(key,got.version)+'&hq=1';count=got.formats.trim().split(/\s+/).length;note.textContent=baseName77(snapshot.files[key])}
  else if(pdf){url=previewUrl37(pdf)+'&hq=1';count=pages(pdf);note.textContent=baseName77(snapshot.files[pdf])+(got.state==='current'?'':' · PDF старее чертежа')}
  else{say.textContent=got.state==='off'?'Нет PDF. Чтобы увидеть лист, откройте КОМПАС':got.state==='dirty'?'Чертёж открыт в КОМПАСе с несохранёнными правками':'Лист чертежа не построен';shown=null;return}
  if(docs.length>1)note.textContent+=' · чертежей: '+docs.length
  picture()
 }
 sheet.onclick=()=>big(!host.classList.contains('big74'))
 bar.onclick=e=>{const b=e.target.closest('[data-step]');if(b){page+=+b.dataset.step;picture()}}
 host.addEventListener('wheel',e=>{
  if(!host.classList.contains('big74'))return
  e.preventDefault()
  const was=zoom,box=sheet.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top
  zoom=Math.min(5,Math.max(1,zoom*(e.deltaY<0?1.25:.8)));img.style.height=zoom*100+'%'
  sheet.scrollLeft=(sheet.scrollLeft+x)*zoom/was-x;sheet.scrollTop=(sheet.scrollTop+y)*zoom/was-y
 },{passive:false})
 return load
}
