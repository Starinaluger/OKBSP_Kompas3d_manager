// Встроенный проводник для выбора сборки A3D вместо окна Windows.
// Открывается в домашней папке (по умолчанию YandexDisk\Alexander_SPb\PROJECTS), её можно сменить кнопкой внизу.
// pickAssembly113(start) возвращает полный путь к выбранной сборке или '' при отмене.
const browse113={path:'',parent:'',home:'',drives:[],items:[],sel:'',turn:0}
function browseDialog113(){
 if($('browse113'))return $('browse113')
 const d=document.createElement('dialog');d.id='browse113'
 d.innerHTML='<form id="browseForm113"><h2>Выбор сборки</h2>'+
  '<div class="bar113"><button type="button" id="browseUp113" title="На уровень вверх · Backspace" aria-label="На уровень вверх"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'+
  '<button type="button" id="browseHome113" title="Домашняя папка">Домой</button>'+
  '<input class="edit" id="browsePath113" spellcheck="false" autocomplete="off" aria-label="Папка или путь к сборке" title="Вставьте путь к папке или сборке и нажмите Enter">'+
  '<select id="browseDrive113" aria-label="Диск" title="Диск"></select></div>'+
  '<div class="list113" id="browseList113" role="listbox" tabindex="0" aria-label="Папки и сборки"></div>'+
  '<div class="home113"><span id="browseHomeText113"></span><button type="button" id="browseSetHome113">Сделать эту папку домашней</button></div>'+
  '<div class="err" id="browseError113"></div>'+
  '<div class="line">'+(nativeClient?'<button type="button" id="browseSystem113" title="Выбрать файл в обычном окне Windows">Окно Windows…</button>':'')+
  '<span class="grow"></span><button type="button" id="browseCancel113">Отмена</button><button class="primary" id="browseOk113">Открыть</button></div></form>'
 document.body.append(d)
 // Escape is handled by the shared handler in 12-row-menu.js: it closes this dialog before #dlg underneath.
 return d
}
function pickAssembly113(start=''){
 const d=browseDialog113()
 return new Promise(resolve=>{
  let done=false
  const finish=value=>{if(done)return;done=true;browse113.turn++;browse113.finish=null;if(d.open)d.close();resolve(value||'')}
  browse113.finish=finish
  const error=text=>{$('browseError113').textContent=text||''}
  const current=()=>browse113.items.find(x=>x.path===browse113.sel)
  const draw=()=>{
   const list=$('browseList113'),low=browse113.path.toLowerCase()
   $('browsePath113').value=browse113.path
   $('browseUp113').disabled=!browse113.parent
   $('browseDrive113').innerHTML=browse113.drives.map(x=>'<option value="'+esc(x)+'"'+(low.startsWith(x.toLowerCase())?' selected':'')+'>'+esc(x.slice(0,2))+'</option>').join('')
   $('browseHomeText113').textContent='Домашняя папка · '+browse113.home
   $('browseSetHome113').disabled=low===browse113.home.toLowerCase()
   list.innerHTML=browse113.items.length?browse113.items.map(x=>'<div class="item113'+(x.dir?' dir113':'')+(x.path===browse113.sel?' sel113':'')+'" role="option" aria-selected="'+(x.path===browse113.sel)+'" data-path="'+esc(x.path)+'">'+
    fileIcon111(x)+'<span class="name113">'+esc(x.name)+'</span><span class="meta113">'+(x.dir?'Папка':fileSize111(x.size))+' · '+fileTime111(x.time)+'</span></div>').join('')
    :'<p class="muted empty113">Здесь нет вложенных папок и сборок A3D</p>'
   mark()
  }
  // Selection only restyles the rows: rebuilding them between two clicks would lose the double click.
  const mark=()=>{
   for(const row of $('browseList113').querySelectorAll('.item113')){
    const on=row.dataset.path===browse113.sel
    row.classList.toggle('sel113',on);row.setAttribute('aria-selected',String(on))
   }
   const item=current()
   $('browseOk113').disabled=!item
   $('browseOk113').textContent=item?.dir?'Открыть папку':'Открыть'
   $('browseList113').querySelector('.sel113')?.scrollIntoView({block:'nearest'})
  }
  const load=async(path,near=false)=>{
   const turn=++browse113.turn;error('')
   try{
    const r=await request('/home56',{action:'browse',path,near})
    if(turn!==browse113.turn)return
    Object.assign(browse113,r,{sel:r.select||''})
    draw();if(!near)$('browseList113').focus()
   }catch(e){if(turn===browse113.turn){error(e.message);$('browsePath113').focus()}}
  }
  const choose=item=>{
   if(!item)return
   if(item.dir)load(item.path)
   else finish(item.path)
  }
  const pick=path=>{browse113.sel=path;mark()}
  const list=$('browseList113')
  list.onclick=e=>{const row=e.target.closest('.item113');if(row)pick(row.dataset.path)}
  list.ondblclick=e=>{const row=e.target.closest('.item113');if(row)choose(browse113.items.find(x=>x.path===row.dataset.path))}
  list.onkeydown=e=>{
   const items=browse113.items,at=items.findIndex(x=>x.path===browse113.sel)
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault()
    const next=items[Math.max(0,Math.min(items.length-1,at<0?0:at+(e.key==='ArrowDown'?1:-1)))]
    if(next)pick(next.path)
   }else if(e.key==='Home'||e.key==='End'){
    e.preventDefault();const next=e.key==='Home'?items[0]:items[items.length-1];if(next)pick(next.path)
   }else if(e.key==='Enter'){e.preventDefault();if(!e.repeat)choose(current())
   }else if(e.key==='Backspace'&&browse113.parent){e.preventDefault();load(browse113.parent)}
  }
  $('browseForm113').onsubmit=e=>{
   e.preventDefault()
   if(document.activeElement===$('browsePath113'))return load($('browsePath113').value)
   choose(current())
  }
  $('browseUp113').onclick=()=>browse113.parent&&load(browse113.parent)
  $('browseHome113').onclick=()=>load('')
  $('browseDrive113').onchange=e=>load(e.target.value)
  $('browseSetHome113').onclick=async()=>{
   try{const r=await request('/home56',{action:'browseHome',path:browse113.path});browse113.home=r.home;draw()}
   catch(e){error(e.message)}
  }
  $('browseCancel113').onclick=()=>finish('')
  if($('browseSystem113'))$('browseSystem113').onclick=async()=>{
   try{const {path}=await request('/home56',{action:'pick'});if(path)finish(path)}
   catch(e){error(e.message)}
  }
  // Other keys stay inside too, so the shortcuts of the page underneath do not fire.
  d.onkeydown=e=>e.stopPropagation()
  d.oncancel=e=>{e.preventDefault();finish('')}
  d.onclose=()=>finish('')
  error('');browse113.items=[];browse113.sel='';draw()
  d.showModal();list.focus()
  load(start,true)
 })
}
