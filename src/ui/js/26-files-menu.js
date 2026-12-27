function fileMenu111(e,x){
 const list=chosen111(),one=list.length===1?x:null,clip=files111.clip?.project===ctx111()
 if(!x)return openMenu(e,files111.path||files111.name,[['Вставить',()=>paste111(),!clip],['Новая папка…',makeFolder111],null,...Object.entries(fileViews111).map(([k,[name]])=>[(files111Look().view===k?'✓  ':'')+name,()=>view111(k)]),null,['Папка проекта…',chooseBase111],['Обновить',()=>refreshFolder111(true)]])
 openMenu(e,one?x.name:'Выбрано · '+list.length,[
  ...(one?[['Открыть',()=>openFile111(x)],...(rowOfFile111(x)?[['Показать в структуре',()=>toStructure111(rowOfFile111(x))]]:[]),['Показать в Проводнике',()=>doFolder111('',()=>ask111('show',{paths:[x.path]}))],[starred111(x.path)?'Убрать из избранного':'В избранное',()=>star111(x.path)],null]:[]),
  ...(list.every(isStep111)?[[one?'Преобразовать в деталь…':'Преобразовать в детали…',stepToPart111],null]:[]),...(list.some(v=>['.pdf','.cdw','.spw'].includes(v.ext))?[['Печать…',print112],['PDF с водяным знаком',()=>water111(list)],null]:[]),['Упаковать в ZIP',()=>pack111(list)],...(one?.ext==='.zip'?[['Распаковать сюда',()=>unpack111(one)]]:[]),null,['Вырезать',()=>clip111(true)],['Копировать',()=>clip111(false)],...(one?.dir?[['Вставить в папку',()=>paste111(x.path),!clip]]:[]),
  [one?'Копировать путь':'Копировать пути',()=>copyPaths90(list.map(v=>files111.folder+'\\'+v.path))],null,
  ...(one?[['Переименовать…',()=>renameFile111(x)]]:[]),['Удалить в корзину…',deleteFiles111,false,'danger']])
}
// A view chosen in «Просмотр» returns to the ordinary explorer with that view.
function view111(k){const p=files111Look();p.view=k;if(p.look111)return setLook111(false);savePrefs();drawFolder111()}
function bindFolder111(box){
 const list=$('fileList111'),item=e=>files111.items.find(x=>x.path===e.target.closest('[data-file]')?.dataset.file)
 box.querySelector('.segments111').onclick=e=>{const k=e.target.closest('[data-view111]')?.dataset.view111;if(k)view111(k)}
 const sortBy=k=>{const p=files111Look();p.dir=p.sort===k?-p.dir:k==='time'||k==='size'?-1:1;p.sort=k;savePrefs();drawFolder111()}
 $('fSort111').onchange=e=>sortBy(e.target.value)
 $('fBack111').onclick=()=>back111(-1)
 $('fAhead111').onclick=()=>back111(1)
 // The side buttons of the mouse, as in Explorer.
 box.addEventListener('mouseup',e=>{if(e.button===3||e.button===4){e.preventDefault();back111(e.button===3?-1:1)}})
 $('fUp111').onclick=up111
 $('fHome111').onclick=home111
 $('fHome111').oncontextmenu=homeMenu111
 // In «Просмотр» the same button moves the big sheet to the other side (lookRight111 in lookBar111).
 $('fSide111').onclick=()=>{const p=files111Look();p.infoLeft=!p.infoLeft;savePrefs();placeInfo111();lookBar111()}
 $('fWater111').onclick=()=>water111(chosen111())
 $('fWater111').oncontextmenu=watermark43
 bindInfoSplit111($('fSplit111'))
 bindBand111(list)
 bindLook111(box)
 bindColumns111(list)
 $('fNew111').onclick=makeFolder111
 $('fBase111').onclick=chooseBase111
 $('fPrint111').onclick=print112
 $('fFresh111').onclick=()=>refreshFolder111(true)
 $('fShow111').onclick=()=>files111.path?doFolder111('',()=>ask111('open',{paths:[files111.path]})):doFolder111('',()=>ask111('folder'))
 $('fCrumbs111').onclick=e=>{const b=e.target.closest('[data-go111]');if(b)goFolder111(b.dataset.go111)}
 $('fTree111').onclick=e=>{
  const fold=e.target.closest('[data-open111]')?.dataset.open111
  if(fold!=null){files111.open.has(fold)?files111.open.delete(fold):files111.open.add(fold);drawTree111();return}
  const star=e.target.closest('[data-star111]')
  if(star){
   const path=star.dataset.star111,x=files111.stars.find(x=>x.path===path)
   if(e.target.closest('[data-unstar111]'))star111(path)
   else if(x.dir)goFolder111(path)
   else openFavorite111(path)
   return
  }
  const dir=e.target.closest('[data-go111]')
  if(dir){files111.open.add(dir.dataset.go111);goFolder111(dir.dataset.go111)}
 }
 $('fTree111').oncontextmenu=e=>{
  const star=e.target.closest('[data-star111]')?.dataset.star111,dir=e.target.closest('[data-go111]')?.dataset.go111
  if(star!=null)openMenu(e,star.split('\\').pop(),[['Показать в папке',()=>goFolder111(upper111(star),star)],['Убрать из избранного',()=>star111(star)]])
  else if(dir!=null){
   // A folder of the tree as an item of the list: copy, cut, rename.
   const x=dir?{path:dir,name:dir.split('\\').pop(),dir:true,ext:''}:null
   openMenu(e,dir||files111.name,[
    ...(x?[['Открыть',()=>goFolder111(dir)],null,['Копировать',()=>clip111(false,[x])],['Вырезать',()=>clip111(true,[x])]]:[]),
    ['Вставить в папку',()=>paste111(dir),files111.clip?.project!==ctx111()],
    ['Новая папка…',()=>makeFolder111(dir)],
    homeItem111(dir),
    ...(x?[null,['Упаковать в ZIP',()=>pack111([x])],['Переименовать…',()=>renameFile111(x)],[starred111(dir)?'Убрать из избранного':'В избранное',()=>star111(dir)],['Копировать путь',()=>copyPaths90([files111.folder+'\\'+dir])]]:[])])
  }
 }
 list.onclick=e=>{
  if(e.target.closest('.grip111'))return
  const sort=e.target.closest('[data-sort111]')
  if(sort)return sortBy(sort.dataset.sort111)
  const x=item(e)
  if(x&&e.target.closest('[data-mark111]'))return star111(x.path)
  if(x)pick111(x.path,e);else if(!e.target.closest('thead'))files111.sel.clear()
  markFiles111()
 }
 list.ondblclick=e=>{const x=item(e);if(x&&!e.target.closest('button'))openFile111(x)}
 list.oncontextmenu=e=>{
  if(e.target.closest('thead'))return columnsMenu111(e)
  const x=item(e)
  if(x&&!files111.sel.has(x.path)){files111.sel=new Set([x.path]);files111.anchor=files111.cursor=x.path}
  if(!x)files111.sel.clear()
  markFiles111();fileMenu111(e,x)
 }
 let wait
 $('query111').oninput=()=>{clearTimeout(wait);wait=setTimeout(()=>refreshFolder111(),250)}
}
// The right button on the search of the folder: the folders it skips. Before the menu of the text (25-structure.js).
window.addEventListener('contextmenu',e=>{
 if(e.target.id!=='query111'||!inFolder111()||pop.contains(e.target))return
 e.stopImmediatePropagation();skipMenu111(e)
},true)
// The frame of the left button, as in Explorer: the files under it are chosen, in «Просмотр» they are ticked.
// Ctrl or Shift adds to what is chosen. Near the edge the list scrolls by itself.
function bindBand111(list){
 // A chosen file or folder pulled with the left button: onto a folder of the list or of the tree it moves there
 // (the folder lights up, a chip with the count follows the mouse, Esc cancels, Ctrl+Z brings it back);
 // out over the edge of the window it goes on as from the Explorer of Windows, into another program
 // (drag_out130 in 28-clipboard.py, copy only). The frame of choice starts on the rows that are not chosen.
 list.addEventListener('pointerdown',e=>{
  const row=e.target.closest('[data-file]')
  if(e.button||e.pointerType==='touch'||!row?.classList.contains('sel')||e.ctrlKey||e.shiftKey||looking111()||e.target.closest('thead,.grip111,button,input,select,[data-mark111]'))return
  e.stopPropagation()
  const x0=e.clientX,y0=e.clientY,items=chosen111(),paths=items.map(x=>x.path)
  if(!items.length)return
  let chip=null,target=null,lit=null
  const allowed=path=>!paths.some(p=>path===p||path.startsWith(p+'\\'))&&!paths.every(p=>upper111(p)===path)
  const light=el=>{if(lit!==el){lit?.classList.remove('drop130');lit=el;lit?.classList.add('drop130')}}
  const finish=()=>{
   list.removeEventListener('pointermove',move);list.removeEventListener('pointerup',up);list.removeEventListener('pointercancel',finish)
   removeEventListener('keydown',esc130,true);light(null);chip?.remove();document.body.classList.remove('dragging130')
   try{list.releasePointerCapture(e.pointerId)}catch{}
  }
  const esc130=ev=>{if(ev.key==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();finish()}}
  const move=ev=>{
   if(!chip){
    if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<6)return
    chip=document.createElement('div');chip.className='dragChip130'
    chip.innerHTML=(items.length===1?fileIcon111(items[0]):folderIcon76)+'<span>'+esc(items.length===1?items[0].name:items.length+' '+plural130(items.length))+'</span>'
    document.body.append(chip);document.body.classList.add('dragging130')
    try{list.setPointerCapture(e.pointerId)}catch{}
    addEventListener('keydown',esc130,true)
   }
   // Over the edge of the window: on into another program.
   if(ev.clientX<=0||ev.clientY<=0||ev.clientX>=innerWidth-1||ev.clientY>=innerHeight-1){
    finish()
    window.dragOut130=true
    request('/dragOut130',{paths:items.map(fullPath111)}).catch(err=>folderNote111(String(err.message||err),true)).finally(()=>{window.dragOut130=false})
    return
   }
   chip.style.transform='translate('+(ev.clientX+14)+'px,'+(ev.clientY+12)+'px)'
   const under=document.elementFromPoint(ev.clientX,ev.clientY)
   const node=under?.closest('#fileList111 [data-file],#fTree111 [data-go111]')
   const path=node?.dataset.go111??(files111.items.find(v=>v.path===node?.dataset.file)?.dir?node.dataset.file:null)
   target=path!=null&&allowed(path)?path:null
   light(target!=null?node:null)
   chip.classList.toggle('to130',target!=null)
   chip.querySelector('span').textContent=(items.length===1?items[0].name:items.length+' '+plural130(items.length))+(target!=null?' → '+(target?target.split('\\').pop():files111.name||'Проект'):'')
  }
  const up=()=>{
   const to=chip?target:null
   finish()
   if(to!=null)moveTo130(paths,to)
  }
  list.addEventListener('pointermove',move);list.addEventListener('pointerup',up);list.addEventListener('pointercancel',finish)
 },true)
 list.addEventListener('pointerdown',e=>{
  if(e.button||e.pointerType==='touch'||e.target.closest('thead,.grip111,button,input,select,[data-mark111]'))return
  const r0=list.getBoundingClientRect()
  if(e.clientX-r0.left>=list.clientLeft+list.clientWidth||e.clientY-r0.top>=list.clientTop+list.clientHeight)return // the scroll bar
  const at=ev=>{const r=list.getBoundingClientRect();return [ev.clientX-r.left-list.clientLeft+list.scrollLeft,ev.clientY-r.top-list.clientTop+list.scrollTop]}
  const [x0,y0]=at(e),add=e.ctrlKey||e.shiftKey,look=looking111()
  const base=look?new Map(add?files111.ticks:[]):new Set(add?files111.sel:[])
  let band=null,last=e,hits=[]
  const update=()=>{
   const [x1,y1]=at(last),L=Math.min(x0,x1),T=Math.min(y0,y1),W=Math.abs(x1-x0),H=Math.abs(y1-y0)
   if(!band){
    if(W<5&&H<5)return
    band=document.createElement('div');band.className='band111';list.append(band);list.classList.add('banding111')
    try{list.setPointerCapture(e.pointerId)}catch{}
    getSelection().removeAllRanges()
   }
   Object.assign(band.style,{left:L+'px',top:T+'px',width:W+'px',height:H+'px'})
   const r=list.getBoundingClientRect()
   hits=[]
   for(const node of list.querySelectorAll('[data-file]')){
    const q=node.getBoundingClientRect(),nl=q.left-r.left-list.clientLeft+list.scrollLeft,nt=q.top-r.top-list.clientTop+list.scrollTop
    const on=nl<L+W&&nl+q.width>L&&nt<T+H&&nt+q.height>T
    if(on)hits.push(node.dataset.file)
    if(look){
     const x=files111.items.find(v=>v.path===node.dataset.file),box=node.querySelector('[data-tick111]')
     if(box)box.checked=base.has(x.path)||on
    }else node.classList.toggle('sel',base.has(node.dataset.file)||on)
   }
  }
  const move=ev=>{last=ev;update()}
  const timer=setInterval(()=>{
   if(!band)return
   const r=list.getBoundingClientRect(),d=last.clientY<r.top+28?-18:last.clientY>r.bottom-28?18:0
   if(d){list.scrollTop+=d;update()}
  },30)
  const up=()=>{
   clearInterval(timer)
   list.removeEventListener('pointermove',move);list.removeEventListener('pointerup',up);list.removeEventListener('pointercancel',up)
   if(!band)return
   band.remove();list.classList.remove('banding111');list.band111=performance.now()
   if(look){
    files111.ticks=base
    for(const path of hits){const x=files111.items.find(v=>v.path===path);if(x&&!x.dir)files111.ticks.set(path,x)}
    markLook111()
   }else{
    files111.sel=new Set([...base,...hits])
    if(hits.length){files111.cursor=hits[hits.length-1];if(!add)files111.anchor=hits[0]}
    markFiles111()
   }
   list.focus({preventScroll:true})
  }
  list.addEventListener('pointermove',move);list.addEventListener('pointerup',up);list.addEventListener('pointercancel',up)
 })
 // A released frame is not a click.
 list.addEventListener('click',e=>{if(performance.now()-(list.band111||0)<300){e.stopImmediatePropagation();e.preventDefault()}},true)
}
// The border between the files and the preview: drag to resize, double click for the width by default.
function bindInfoSplit111(split){
 split.onpointerdown=e=>{
  if(e.button)return
  e.preventDefault();split.setPointerCapture(e.pointerId);split.classList.add('drag111')
  const prefs=files111Look(),start=e.clientX,width=$('fInfo111').getBoundingClientRect().width
  split.onpointermove=ev=>{prefs.info=Math.round(width+(prefs.infoLeft?ev.clientX-start:start-ev.clientX));placeInfo111()}
  split.onpointerup=split.onpointercancel=()=>{
   split.onpointermove=split.onpointerup=split.onpointercancel=null;split.classList.remove('drag111')
   prefs.info=Math.round($('fInfo111').getBoundingClientRect().width);savePrefs()
  }
 }
 split.ondblclick=()=>{files111Look().info=320;savePrefs();placeInfo111()}
}
// «Таблица»: drag the edge of a header to resize. The edge of «Имя» resizes the column after it.
function bindColumns111(list){
 list.addEventListener('pointerdown',e=>{
  const grip=e.target.closest('[data-grip111]')
  if(!grip||e.button)return
  e.preventDefault();e.stopPropagation()
  const shown=shownCols111().map(c=>c[0]),own=grip.dataset.grip111
  const k=own==='name'?shown[1]:own,sign=own==='name'?-1:1
  if(!k)return
  const prefs=files111Look(),col=list.querySelector('col[data-col111="'+k+'"]'),table=list.querySelector('table'),start=e.clientX,width=colWidth111(k)
  const others=shown.filter(c=>c!=='name'&&c!==k).reduce((n,c)=>n+colWidth111(c),0)
  grip.setPointerCapture(e.pointerId);grip.classList.add('drag111')
  let w=width
  grip.onpointermove=ev=>{
   w=Math.max(50,Math.min(800,Math.round(width+sign*(ev.clientX-start))))
   col.style.width=w+'px';table.style.minWidth=(220+others+w)+'px';need130(list)
  }
  grip.onpointerup=grip.onpointercancel=()=>{
   grip.onpointermove=grip.onpointerup=grip.onpointercancel=null;grip.classList.remove('drag111')
   if(w!==width){prefs.widths[k]=w;savePrefs()}
  }
 })
 list.addEventListener('dblclick',e=>{
  const grip=e.target.closest('[data-grip111]')
  if(!grip)return
  e.stopPropagation()
  const shown=shownCols111().map(c=>c[0]),k=grip.dataset.grip111==='name'?shown[1]:grip.dataset.grip111
  if(k){delete files111Look().widths[k];savePrefs();drawFiles111()}
 },true)
}
// The right button on the header: which columns «Таблица» shows.
function columnsMenu111(e){
 const prefs=files111Look()
 const th=e.target.closest('th[data-col111]')
 openMenu(e,'Столбцы',[...(th?[...directionActions200('folder',th.dataset.col111),null]:[]),...fileCols111.filter(([k])=>k!=='name').map(([k,title])=>[(prefs.hide.includes(k)?'':'✓  ')+title,()=>{
  prefs.hide=prefs.hide.includes(k)?prefs.hide.filter(x=>x!==k):[...prefs.hide,k];savePrefs();drawFiles111()
 }]),null,['Ширина столбцов по умолчанию',()=>{prefs.widths={};savePrefs();drawFiles111()},!Object.keys(prefs.widths).length],['Все столбцы',()=>{prefs.hide=[];savePrefs();drawFiles111()},!prefs.hide.length]])
}
function pick111(path,e){
 const order=sorted111().map(x=>x.path),from=order.indexOf(files111.anchor),to=order.indexOf(path)
 if(e.shiftKey&&from>=0)files111.sel=new Set(order.slice(Math.min(from,to),Math.max(from,to)+1))
 else if(e.ctrlKey)files111.sel.has(path)?files111.sel.delete(path):files111.sel.add(path)
 else files111.sel=new Set([path])
 if(!e.shiftKey||from<0)files111.anchor=path
 files111.cursor=path
}
$('preview55').addEventListener('click',()=>setTimeout(()=>{if(inFolder111()){infoKey111='';markFiles111()}},0))
document.addEventListener('keydown',e=>{
 if(!inFolder111()||homeVisible56||$('workspace').hidden||e.defaultPrevented||document.querySelector('dialog[open]')||!pop.hidden||e.target.closest('input,textarea,select')||document.body.classList.contains('busy'))return
 // Text chosen in the preview (TXT, DOCX, XLSX) is copied as text: Ctrl+C and Ctrl+A belong to it then.
 if(e.ctrlKey&&['KeyC','KeyA','Insert'].includes(e.code)&&peekText111(e.code==='KeyA')){if(e.code==='KeyA')e.preventDefault();return}
 const list=sorted111(),chosen=chosen111(),ctrl=e.ctrlKey&&!e.altKey
 if(e.altKey&&!e.ctrlKey&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(!e.repeat)back111(e.key==='ArrowLeft'?-1:1);return}
 if(e.altKey&&!e.ctrlKey&&e.key==='Home'){e.preventDefault();if(!e.repeat&&(files111.view||files111.path))home111();return}
 if(looking111()&&lookKey111(e))return
 // ← → turn the pages of the preview where they do not move the cursor.
 const pane=$('fInfo111')
 if(['ArrowLeft','ArrowRight'].includes(e.key)&&!e.ctrlKey&&!e.altKey&&!e.shiftKey&&files111Look().view==='details'&&pane.turn111&&!pane.hidden){e.preventDefault();pane.turn111(e.key==='ArrowRight'?1:-1);return}
 const act={F5:()=>refreshFolder111(true),Backspace:up111,Delete:deleteFiles111,F2:()=>chosen.length===1&&renameFile111(chosen[0]),Enter:()=>chosen.length===1&&openFile111(chosen[0])}[e.key]||
  (ctrl&&{KeyA:()=>{files111.sel=new Set(list.map(x=>x.path));markFiles111()},KeyC:()=>clip111(false),KeyX:()=>clip111(true),KeyV:()=>paste111(),KeyZ:undoMove130}[e.code])
 if(act&&!(e.key==='Enter'&&e.target.closest('button'))){e.preventDefault();if(!e.repeat)act();return}
 if(!e.key.startsWith('Arrow')||!list.length)return
 e.preventDefault()
 const nodes=[...$('fileList111').querySelectorAll('[data-file]')],wide=files111Look().view!=='details'
 const across=wide?Math.max(1,nodes.filter(n=>n.offsetTop===nodes[0].offsetTop).length):1
 const at=list.findIndex(x=>x.path===(files111.cursor||files111.anchor)),step={ArrowDown:across,ArrowUp:-across,ArrowRight:wide?1:0,ArrowLeft:wide?-1:0}[e.key]
 const next=at<0?0:at+step
 if(next<0||next>=list.length)return
 pick111(list[next].path,{shiftKey:e.shiftKey});markFiles111()
 nodes[next].scrollIntoView({block:'nearest'})
})
