// «Просмотр» in «Папка проекта»: a big sheet as in the viewer, the explorer beside it.
// The ordinary explorer is untouched; this mode only redraws the list and the stage.
// Prototype: prototypes/explorer-viewer.html.
files111.ticks=new Map()       // the marked files: path -> item, for «Печать отмеченных»
files111.ticksView=''
const lookFilters111=[['all','Все'],['pdf','PDF',e=>e==='.pdf'],['draw','Чертежи',e=>['.cdw','.spw','.frw'].includes(e)],['izv','ИЗВ',(ext,x)=>!!x&&noticeFileKind200(x)],['model','Модели',e=>['.m3d','.a3d','.step','.stp'].includes(e)],['other','Прочее',e=>!['.pdf','.cdw','.spw','.frw','.m3d','.a3d','.step','.stp'].includes(e)]]
const look111={page:0,count:1,url:null,zoom:false,wide:false,key:'',turn:0,last:0,wait:0}
function looking111(){return !!files111Look().look111&&inFolder111()}
function lookFilter111(){return lookFilters111.find(f=>f[0]===(files111Look().lookFilter||'all'))||lookFilters111[0]}
// The rows of the list in the mode: the folders only with «Все».
function lookItems111(){
 const f=lookFilter111()
 return sorted111().filter(x=>x.dir?f[0]==='all':!f[2]||f[2](x.ext,x))
}
function lookCurrent111(){
 const list=lookItems111()
 return list.find(x=>x.path===files111.cursor)||list.find(x=>files111.sel.has(x.path))||null
}
function lookBar111(){
 const on=!!files111Look().look111,box=$('folderView111')
 box.classList.toggle('look111',on)
 box.classList.toggle('lookRight111',on&&!files111Look().infoLeft)
 box.classList.toggle('wide111',on&&look111.wide)
 // The mode takes the whole window (19-folder-look.css): the tabs of the projects and the bar of the folder stay.
 const b=$('fLook111')
 b.setAttribute('aria-pressed',String(on))
 b.textContent=on?'✕ Выйти из просмотра':'Просмотр'
 b.title=on?'Вернуться к обычному проводнику · Esc или Ctrl+Пробел':'Просмотр на всё окно: крупный лист и список рядом · Ctrl+Пробел'
 box.style.setProperty('--rail111',Math.max(260,Math.min(900,files111Look().lookRail||380))+'px')
}
function setLook111(on){
 const prefs=files111Look()
 prefs.look111=on;savePrefs()
 look111.key='';look111.zoom=false;look111.wide=false
 // The mode shows one file: the cursor stays on the first chosen one.
 if(on&&!files111.cursor&&files111.sel.size)files111.cursor=[...files111.sel][0]
 drawFolder111()
 $('fileList111').focus()
}
async function openFavorite111(path){
 const name=path.split('\\').pop(),ext=name.match(/\.[^.]+$/)?.[0].toLowerCase()||''
 if(!pictured111.has(ext)&&!peeked111.has(ext))return openFile111({path,name})
 const navigation=goFolder111(upper111(path),path)
 const turn=files111.turn,project=ctx111()
 await navigation
 if(files111.turn!==turn||ctx111()!==project||!inFolder111())return
 if(!files111.items.some(item=>!item.dir&&item.path===path)){
  folderNote111('Файл не найден · '+name,true)
  return
 }
 if(!lookItems111().some(item=>item.path===path))files111Look().lookFilter='all'
 files111.cursor=files111.anchor=path
 files111.sel=new Set([path])
 setLook111(true)
}
function drawLook111(){
 if(files111.ticksView!==files111.view){files111.ticks.clear();files111.ticksView=files111.view}
 const list=lookItems111(),box=$('fileList111'),top=box.scrollTop
 box.className='scroll111 view-look'
 if(list.length&&!list.some(x=>x.path===files111.cursor)){
  const x=list.find(x=>files111.sel.has(x.path))||list.find(x=>!x.dir)||list[0]
  files111.cursor=files111.anchor=x.path;files111.sel=new Set([x.path])
 }
 const meta=x=>x.dir?'Папка':fileSize111(x.size)
 box.innerHTML=list.map(x=>'<div data-file="'+esc(x.path)+'" class="fItem111 lrow111" title="'+esc(x.name+(upper111(x.path)&&$('query111').value.trim()?'\n'+upper111(x.path):''))+'"><span class="tick111">'+(x.dir?'':'<input type="checkbox" tabindex="-1" data-tick111 '+(files111.ticks.has(x.path)?'checked':'')+' title="Отметить · Пробел">')+'</span>'+fileIcon111(x)+'<span class="fName111">'+esc(x.name)+'</span><small>'+(starred111(x.path)?'<b class="lstar111">★</b> ':'')+meta(x)+'</small></div>').join('')||'<div class="fEmpty111">'+folderIcon76+'<p>Здесь пусто</p></div>'
 box.scrollTop=top
 chips111()
 markLook111()
}
function markLook111(){
 const box=$('fileList111')
 for(const el of box.querySelectorAll('[data-file]')){el.classList.toggle('sel',files111.sel.has(el.dataset.file));el.classList.toggle('on111',el.dataset.file===files111.cursor)}
 const files=files111.items.filter(x=>!x.dir).length
 $('fCount111').textContent='Папок · '+(files111.items.length-files)+' · Файлов · '+files+(files111.more?' · показаны не все':'')
 $('fTicks111').innerHTML='<b>Отмечено · '+files111.ticks.size+'</b><button data-ticks111="print" title="Печать отмеченных · Ctrl+P">Печать</button><button data-ticks111="water" title="PDF с водяным знаком · ПКМ — текст и прозрачность">PDF + знак</button><button data-ticks111="clear" title="Снять все отметки">Снять</button>'
 $('fTicks111').querySelectorAll('button').forEach(b=>b.disabled=!files111.ticks.size)
 box.querySelector('.on111')?.scrollIntoView({block:'nearest'})
 drawStage111()
}
// The pages of a document: {count, url(n, large)}.
const lookPages111=new Map()
async function pagesOf111(x){
 if(x.ext==='.pdf'){
  const mark=files111.view+'|'+x.path+'|'+x.version
  if(!lookPages111.has(mark))lookPages111.set(mark,ask111('pages',{path:x.path}).then(r=>r.count).catch(()=>1))
  return {count:await lookPages111.get(mark),url:(n,large)=>fileUrl111(x,large)+'&page='+n}
 }
 const pdf=['.cdw','.spw'].includes(x.ext)?printable111(x).key:null
 // A drawing that is newer than its PDF, or has none, is shown from the CDW itself.
 const own=x.ext==='.cdw'&&drawingKey200(x.path)
 if(own){
  const got=await request('/specPreview',{key:own,drawing:true,pdf:pdf||''}).catch(()=>({}))
  if(got.formats)return {count:got.formats.trim().split(/\s+/).length,url:n=>previewUrl37(own,got.version)+'&hq=1&page='+n}
 }
 if(pdf&&snapshot.files?.[pdf]){
  const count=(snapshot.pdfFormats?.[pdf]||'').trim().split(/\s+/).filter(Boolean).length||1
  return {count,url:n=>previewUrl37(pdf)+'&hq=1&page='+n}
 }
 return {count:1,url:pictured111.has(x.ext)?(n,large)=>fileUrl111(x,large):null}
}
function drawStage111(){
 const stage=$('fStage111'),x=lookCurrent111()
 const key=x?[files111.view,x.path,x.version,starred111(x.path)].join('|'):''
 if(key===look111.key&&stage.firstChild)return
 look111.key=key;look111.page=0;look111.zoom=false
 const turn=++look111.turn
 if(!x){stage.innerHTML='<div class="sEmpty111">'+folderIcon76+'<p>Выберите файл</p></div>';return}
 const paper=['.pdf','.cdw','.spw'].includes(x.ext)
 const facts=x.dir?'Папка':[fileKind111(x)[2],fileSize111(x.size),fileTime111(x.time),x.used].filter(Boolean).join(' · ')
 stage.innerHTML='<div class="sBar111"><div class="sTitle111"><b>'+esc(x.name)+'</b><small>'+esc(facts)+'</small></div><div class="pages111 line" hidden><button data-s111="prev" title="Предыдущая страница · ←">←</button><span></span><button data-s111="next" title="Следующая страница · →">→</button></div><button data-s111="zoom" hidden title="Увеличить или вписать · двойной щелчок по листу">Увеличить</button><button class="primary" data-s111="open" title="Открыть · Enter">'+(x.dir?'Открыть папку':'Открыть')+'</button><button data-s111="star">'+(starred111(x.path)?'Убрать из избранного':'В избранное')+'</button>'+(paper?'<button data-s111="print" title="Печать · Ctrl+P">Печать</button><button data-s111="water" title="PDF с водяным знаком · ПКМ — текст и прозрачность">PDF + знак</button>':'')+'</div><div class="sPic111"></div><div class="sStrip111" hidden></div>'
 const pic=stage.querySelector('.sPic111')
 pic.innerHTML='<div class="sEmpty111">'+fileIcon111(x)+'<p>'+(x.dir||peeked111.has(x.ext)||pictured111.has(x.ext)?'Загружаю…':'Нет предпросмотра · Enter — открыть')+'</p></div>'
 // While the files are scrolled the sheet waits: the name and the buttons come at once,
 // the picture only after a short pause, so the server is not busy with the files passed by.
 const now=performance.now(),busy=now-look111.last<350
 look111.last=now
 clearTimeout(look111.wait)
 look111.wait=setTimeout(()=>{if(turn===look111.turn)loadStage111(stage,pic,x,turn)},busy?180:0)
}
function loadStage111(stage,pic,x,turn){
 if(x.dir)return folderTiles111(pic,x,turn)
 if(peeked111.has(x.ext))return showPeek111(pic,x,()=>turn===look111.turn)
 pagesOf111(x).then(info=>{
  if(turn!==look111.turn)return
  look111.count=info.count;look111.url=info.url
  if(!info.url)return
  stage.querySelector('[data-s111=zoom]').hidden=false
  const strip=stage.querySelector('.sStrip111')
  if(info.count>1){
   strip.hidden=false
   strip.innerHTML=Array.from({length:Math.min(info.count,40)},(_,i)=>'<button data-page111="'+i+'"><span class="sThumb111">'+(i+1)+'</span>Лист '+(i+1)+'</button>').join('')
  }
  // The thumbnails of the sheets (the first 12, each one drawn by the server) come after the big sheet.
  showPage111(()=>{
   if(turn!==look111.turn||info.count<2)return
   strip.querySelectorAll('.sThumb111').forEach((el,i)=>{if(i<12)showPicture111(el,info.url(i,x.ext!=='.pdf'))})
  })
 })
}
function showPage111(done){
 const stage=$('fStage111'),pic=stage.querySelector('.sPic111')
 if(!pic||!look111.url)return
 const n=look111.page,count=look111.count,bar=stage.querySelector('.pages111')
 bar.hidden=count<2;bar.children[1].textContent=(n+1)+' / '+count
 bar.firstChild.disabled=n===0;bar.lastChild.disabled=n===count-1
 stage.querySelector('[data-s111=zoom]').textContent=look111.zoom?'Вписать':'Увеличить'
 pic.classList.toggle('zoom111',look111.zoom)
 stage.querySelectorAll('[data-page111]').forEach(b=>b.classList.toggle('on111',+b.dataset.page111===n))
 stage.querySelector('[data-page111="'+n+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'})
 showPicture111(pic,look111.url(n,true),done,lookCurrent111())
}
function turnLook111(d,wrap=false){
 const count=look111.count
 if(count<2||!wrap&&(look111.page+d<0||look111.page+d>=count))return
 look111.page=(look111.page+d+count)%count;showPage111()
}
// A folder shows the pictures of what is inside it.
async function folderTiles111(pic,x,turn){
 pic.innerHTML='<div class="sEmpty111"><p>Открываю папку…</p></div>'
 let items
 try{items=(await ask111('list',{path:x.path})).items}catch(e){if(turn===look111.turn)pic.innerHTML='<div class="sEmpty111"><p>'+esc(e.message)+'</p></div>';return}
 if(turn!==look111.turn)return
 const coll=new Intl.Collator('ru',{numeric:true}).compare
 items.sort((a,b)=>b.dir-a.dir||coll(a.name,b.name))
 pic.innerHTML=items.length?'<div class="sTiles111">'+items.slice(0,300).map(v=>'<div class="sTile111" data-tile111="'+esc(v.path)+'"'+(v.dir?' data-dir111':'')+' title="'+esc(v.name)+'"><div class="pic111">'+fileIcon111(v)+'</div><span>'+esc(v.name)+'</span></div>').join('')+'</div>':'<div class="sEmpty111">'+folderIcon76+'<p>Папка пуста</p></div>'
 pic.querySelectorAll('[data-tile111]').forEach((el,i)=>{const v=items[i];if(!v.dir&&pictured111.has(v.ext))showPicture111(el.firstChild,fileUrl111(v),null,v)})
}
function stepLook111(d){
 const list=lookItems111()
 if(!list.length)return
 const at=list.findIndex(x=>x.path===files111.cursor)
 const next=Math.max(0,Math.min(list.length-1,at<0?0:at+d))
 files111.cursor=files111.anchor=list[next].path;files111.sel=new Set([list[next].path])
 markLook111()
}
function tickLook111(path){
 const x=files111.items.find(x=>x.path===path)
 if(!x||x.dir)return
 files111.ticks.has(path)?files111.ticks.delete(path):files111.ticks.set(path,x)
 const box=$('fileList111').querySelector('[data-file="'+CSS.escape(path)+'"] [data-tick111]')
 if(box)box.checked=files111.ticks.has(path)
 markLook111()
}
// The keys of the mode; true when the key is taken.
function lookKey111(e){
 if(e.ctrlKey||e.altKey||e.metaKey)return false
 const act={ArrowDown:()=>stepLook111(1),ArrowUp:()=>stepLook111(-1),PageDown:()=>stepLook111(10),PageUp:()=>stepLook111(-10),Home:()=>stepLook111(-1e6),End:()=>stepLook111(1e6),
  ArrowRight:()=>turnLook111(1),ArrowLeft:()=>turnLook111(-1),' ':()=>files111.cursor&&tickLook111(files111.cursor),
  f:()=>wideLook111(),'а':()=>wideLook111(),F:()=>wideLook111(),'А':()=>wideLook111(),
  Escape:()=>{if(look111.zoom){look111.zoom=false;showPage111()}else if(look111.wide)wideLook111();else setLook111(false)}}[e.key]
 if(!act||e.shiftKey&&e.key.startsWith('Arrow'))return false
 e.preventDefault();act();return true
}
function wideLook111(){look111.wide=!look111.wide;lookBar111()}
function ticksLook111(){return [...files111.ticks.values()]}
function bindLook111(box){
 $('fLook111').onclick=()=>setLook111(!files111Look().look111)
 const stage=$('fStage111'),list=$('fileList111')
 stage.onclick=e=>{
  const b=e.target.closest('[data-s111]'),x=lookCurrent111()
  if(b&&x){
   const act={prev:()=>turnLook111(-1),next:()=>turnLook111(1),zoom:()=>{look111.zoom=!look111.zoom;showPage111()},open:()=>openFile111(x),star:()=>star111(x.path),print:print112,water:()=>water111([x])}[b.dataset.s111]
   return act?.()
  }
  const page=e.target.closest('[data-page111]')
  if(page){look111.page=+page.dataset.page111;return showPage111()}
  const tile=e.target.closest('[data-tile111]')
  if(tile&&x){const path=tile.dataset.tile111;return goFolder111(x.path,'').then(()=>{files111.cursor=files111.anchor=path;files111.sel=new Set([path]);markLook111()})}
  if(e.target.closest('.sPic111 img')&&!look111.zoom)turnLook111(1,true)
 }
 stage.oncontextmenu=e=>{if(e.target.closest('[data-s111=water]'))watermark43(e)}
 stage.ondblclick=e=>{
  if(e.target.closest('.sPic111 img')){look111.zoom=!look111.zoom;showPage111()}
  // A double click on a tile opens it: a folder here, a file in its program.
  const tile=e.target.closest('[data-tile111]')
  if(tile){const name=tile.title;openFile111({path:tile.dataset.tile111,name,dir:tile.hasAttribute('data-dir111'),ext:(name.match(/\.[^.]+$/)||[''])[0].toLowerCase()})}
 }
 // The wheel over the whole stage (the sheet, its buttons, the pages) goes to the next file, as in the viewer.
 let wheel=0
 stage.addEventListener('wheel',e=>{
  if(!looking111()||look111.zoom&&e.target.closest('.sPic111')||e.ctrlKey||e.shiftKey||!e.deltaY||e.target.closest('.sTiles111,.peek111'))return
  e.preventDefault()
  if(e.timeStamp-wheel<120)return
  wheel=e.timeStamp;stepLook111(Math.sign(e.deltaY))
 },{passive:false})
 // A tick does not move the cursor.
 list.addEventListener('mousedown',e=>{if(e.target.closest('[data-tick111]'))e.preventDefault()},true)
 list.addEventListener('click',e=>{
  if(!looking111())return
  const tick=e.target.closest('[data-tick111]')
  if(tick){e.stopImmediatePropagation();e.preventDefault();tickLook111(tick.closest('[data-file]').dataset.file);return}
  const row=e.target.closest('[data-file]')
  if(row&&!e.ctrlKey&&!e.shiftKey){files111.cursor=row.dataset.file}
 },true)
 $('fChips111').onclick=e=>{const b=e.target.closest('[data-filter111]');if(b){files111Look().lookFilter=b.dataset.filter111;savePrefs();drawFiles111()}}
 $('fTicks111').onclick=e=>{
  const k=e.target.closest('[data-ticks111]')?.dataset.ticks111
  if(k==='print')print112()
  else if(k==='water')water111(ticksLook111())
  else if(k==='clear'){files111.ticks.clear();drawLook111()}
 }
 $('fTicks111').oncontextmenu=e=>{if(e.target.closest('[data-ticks111=water]'))watermark43(e)}
 // The border between the sheet and the list.
 const split=$('fRailSplit111')
 split.onpointerdown=e=>{
  if(e.button)return
  e.preventDefault();split.setPointerCapture(e.pointerId);split.classList.add('drag111')
  const prefs=files111Look(),start=e.clientX,width=$('fileList111').getBoundingClientRect().width
  split.onpointermove=ev=>{prefs.lookRail=Math.round(Math.max(260,Math.min(900,width+(prefs.infoLeft?start-ev.clientX:ev.clientX-start))));lookBar111()}
  split.onpointerup=split.onpointercancel=()=>{split.onpointermove=split.onpointerup=split.onpointercancel=null;split.classList.remove('drag111');savePrefs()}
 }
 split.ondblclick=()=>{files111Look().lookRail=380;savePrefs();lookBar111()}
}
// Ctrl+Пробел switches the mode.
document.addEventListener('keydown',e=>{
 if(!inFolder111()||e.code!=='Space'||!e.ctrlKey||e.altKey||document.querySelector('dialog[open]')||e.target.closest?.('input:not([type=checkbox]),textarea,select'))return
 e.preventDefault();if(!e.repeat)setLook111(!files111Look().look111)
})
