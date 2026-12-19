// Materials: libraries of the fastener manager, the picker and the settings section.
const known78=new Map()
let libraries78=[],source78=''
function libs78(){return Array.isArray(look.matLibs78)?look.matLibs78:[]}
function libTitle78(path){
 const parts=path.split(/[\\/]/),file=parts.pop()
 return parts.at(-1)?.toLowerCase()==='база данных'&&parts.length>1?parts.at(-2):file.replace(/\.json$/i,'')
}
function materialChanges78(item){
 const changes={mat:item.name}
 if(look.matColor78&&item.color){changes.color=item.color;if(item.finish)changes.finish=item.finish}
 return changes
}
function density78(value){
 if(!value)return '<span class="rho78">нет плотности</span>'
 // The densest metal is 22.6 g/cm³, so a larger number is a typing error.
 return '<span class="rho78'+(value>23?' odd78" title="Проверьте плотность в библиотеке':'')+'">'+value.toLocaleString('ru',{maximumSignificantDigits:5})+' г/см³</span>'
}

function pickMaterial78(targets,skipped=0){
 const current=[...new Set(targets.map(r=>r.mat).filter(Boolean))]
 const sources=[...libs78().map(path=>[path,libTitle78(path)]),['project','В проекте'],['kompas','Справочник КОМПАСа']]
 if(!sources.some(([id])=>id===source78))source78=sources[0][0]
 let folder='',turn=0,chosen=null,items=[],timer
 modal('Материал',
  '<div id="pick78"><p>'+esc(targets.length>1?'Деталей для правки — '+targets.length:targets[0].name)+(skipped?' · Сборки пропущены':'')+
  '<br><span class="muted">Сейчас · '+esc(current.length>1?'разные материалы':current[0]||'не задан')+'</span></p>'+
  '<input class="edit" type="text" id="find78" autocomplete="off" placeholder="Марка, ГОСТ или папка">'+
  '<nav class="sources78">'+sources.map(([id,title])=>'<button type="button" data-source="'+esc(id)+'">'+esc(title)+'</button>').join('')+(libs78().length?'':'<button type="button" id="connect78">+ Подключить библиотеку…</button>')+'</nav>'+
  '<div id="trail78"></div><div id="list78" role="listbox" aria-label="Материалы"></div>'+
  '<label class="color78"><input type="checkbox" id="pickColor78" '+(look.matColor78?'checked':'')+'> Взять из библиотеки и цвет с оптикой</label>'+
  '<p class="muted">Масса пересчитается после применения.</p></div>',()=>{
   if(!chosen)return false
   applyEdit60(targets,materialChanges78(chosen))
   $('msg').textContent='Материал внесён в таблицу · нажмите «Применить изменения»'
  })
 const list=$('list78'),find=$('find78')
 function choose(index,scroll=true){
  chosen=items[index]||null
  for(const row of list.querySelectorAll('[data-item]')){
   const on=+row.dataset.item===index
   row.setAttribute('aria-selected',String(on));if(on&&scroll)row.scrollIntoView({block:'nearest'})
  }
  $('ok').disabled=!chosen
 }
 function show(res,note=''){
  items=res.items
  $('trail78').innerHTML=res.trail?'<button type="button" class="plain" data-folder="">Все папки</button>'+res.trail.map(f=>'<span>/</span><button type="button" class="plain" data-folder="'+esc(f.id)+'">'+esc(f.name)+'</button>').join(''):''
  list.innerHTML=(res.folders||[]).map(f=>'<div class="folder78" data-folder="'+esc(f.id)+'">'+icon('right')+'<b>'+esc(f.name)+'</b><span class="rho78">'+(f.count?f.count.toLocaleString('ru'):'нет плотности')+'</span></div>').join('')+
   items.map((x,i)=>'<div role="option" data-item="'+i+'" class="'+(x.rho===0?'empty78':'')+'">'+(x.color?'<i class="sample33" style="background:'+esc(x.color)+'"></i>':'<i></i>')+'<span>'+esc(x.name)+(x.where&&find.value.trim()?'<small>'+esc(x.where)+'</small>':'')+'</span>'+(x.rho===undefined?'':density78(x.rho))+'</div>').join('')+
   (res.total>items.length?'<p class="muted">Показано '+items.length+' из '+res.total.toLocaleString('ru')+'. Уточните запрос.</p>':'')+
   (!items.length&&!res.folders?.length?'<p class="muted">'+esc(note||'Ничего не найдено')+'</p>':'')
  list.scrollTop=0
  choose(find.value.trim()?items.findIndex(x=>x.rho!==0):-1)
 }
 async function load(){
  const ticket=++turn,q=find.value.trim()
  for(const b of $('pick78').querySelectorAll('[data-source]'))b.classList.toggle('active',b.dataset.source===source78)
  const local78=source78==='project'||source78==='kompas'
  $('pickColor78').disabled=local78
  if(local78){
   const words=norm(q).split(' ').filter(Boolean)
   const names=source78==='project'?[...new Set(data.map(r=>r.mat).filter(Boolean))].sort(collator60.compare):snapshot.materials
   const found=names.filter(n=>words.every(w=>norm(n).includes(w)))
   show({items:found.slice(0,200).map(name=>({name})),total:found.length},q?'':source78==='project'?'В проекте материалы не заданы':'Справочник КОМПАСа не найден')
   return
  }
  try{
   const res=await request('/materials',{lib:source78,q,folder})
   if(ticket===turn&&list.isConnected)show(res)
  }catch(e){if(ticket===turn&&list.isConnected)show({items:[]},e.message)}
 }
 const go=id=>{folder=id;find.value='';find.focus();load()}
 find.oninput=()=>{clearTimeout(timer);chosen=null;$('ok').disabled=true;timer=setTimeout(load,140)}
 find.onkeydown=e=>{
  if(e.key==='Enter'&&!chosen){e.preventDefault();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault()
  const step=e.key==='ArrowDown'?1:-1
  for(let i=items.indexOf(chosen)+step;i>=0&&i<items.length;i+=step)if(items[i].rho!==0){choose(i);break}
 }
 $('pick78').onclick=e=>{
  const source=e.target.closest('[data-source]'),dir=e.target.closest('[data-folder]'),row=e.target.closest('[data-item]')
  if(source){source78=source.dataset.source;folder='';find.focus();load()}
  else if(dir)go(dir.dataset.folder)
  else if(row){
   const i=+row.dataset.item
   if(items[i].rho===0){$('error').textContent='У материала нет плотности. Заполните её в менеджере крепежа.';return}
   $('error').textContent='';choose(i,false);find.focus()
  }
 }
 list.ondblclick=e=>{if(e.target.closest('[data-item]')&&chosen)$('ok').click()}
 $('pickColor78').onchange=e=>{look.matColor78=e.target.checked;savePrefs()}
 if($('connect78'))$('connect78').onclick=()=>{$('dlg').close();setTimeout(()=>{$('settings').click();$('matTab').click()},0)}
 $('ok').disabled=true
 load()
}

// Search list under the cell edited in place: libraries first, then the project and the KOMPAS reference file.
function materialSearch78(input,cell){
 const box=document.createElement('div');box.id='hint78';box.hidden=true;document.body.append(box)
 let items=[],index=-1,timer,turn=0,waiting=false
 const known=name=>mats.includes(name)||known78.has(name)||data.some(r=>r.mat===name)
 function mark(i){
  index=i
  ;[...box.children].forEach((row,n)=>row.setAttribute('aria-selected',String(n===i)))
  box.children[i]?.scrollIntoView({block:'nearest'})
 }
 function show(list){
  items=list.slice(0,40);box.hidden=false
  box.innerHTML=items.map((x,i)=>'<div role="option" data-hint="'+i+'">'+(x.color?'<i class="sample33" style="background:'+esc(x.color)+'"></i>':'<i></i>')+'<span>'+esc(x.name)+(x.where?'<small title="'+esc(x.where)+'">'+esc(x.where.split(' / ').slice(-2).join(' / '))+'</small>':'')+'</span>'+(x.rho?density78(x.rho):'')+'</div>').join('')||'<p>Ничего не найдено</p>'
  const r=cell.getBoundingClientRect(),w=Math.min(innerWidth-12,Math.max(460,r.width))
  const below=innerHeight-r.bottom-8,above=r.top-8,up=below<200&&above>below
  Object.assign(box.style,{width:w+'px',maxHeight:Math.min(340,up?above:below)+'px',left:Math.max(6,Math.min(r.left,innerWidth-w-6))+'px',top:up?'auto':r.bottom+2+'px',bottom:up?innerHeight-r.top+2+'px':'auto'})
  box.scrollTop=0;mark(items.length?0:-1)
 }
 async function search(){
  const q=input.value.trim(),ticket=++turn
  const words=norm(q).split(' ').filter(Boolean)
  const own=(q?mats:[...new Set(data.map(r=>r.mat).filter(Boolean))].sort(collator60.compare)).filter(n=>words.every(w=>norm(n).includes(w))).map(name=>({name}))
  let found=[]
  if(q&&libs78().length){
   waiting=true
   try{found=(await request('/materials',{q})).items}catch{}
   if(ticket!==turn||!input.isConnected)return
   waiting=false
  }
  for(const x of found)known78.set(x.name,x)
  const names=new Set(found.map(x=>x.name))
  show([...found,...own.filter(x=>!names.has(x.name))])
 }
 input.addEventListener('input',()=>{
  clearTimeout(timer);turn++;index=-1;waiting=!!input.value.trim()
  if(!waiting){box.hidden=true;return}
  timer=setTimeout(async()=>{waiting=false;await search()},120)
 })
 box.onpointerdown=e=>e.preventDefault()
 box.onmousedown=e=>e.preventDefault()
 box.onclick=e=>{
  const row=e.target.closest('[data-hint]')
  if(!row)return
  mark(+row.dataset.hint);input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}))
 }
 return {
  // Returns true when the key is used up here. Throws when the text is not a known material.
  key(e){
   if(['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();e.stopPropagation()
    if(box.hidden)search()
    else if(items.length)mark(Math.max(0,Math.min(items.length-1,index+(e.key==='ArrowDown'?1:-1))))
    return true
   }
   if(!['Enter','Tab'].includes(e.key))return false
   if(!box.hidden&&index>=0&&!waiting)input.value=items[index].name
   const v=input.value.trim()
   if(v&&!known(v)){
    e.preventDefault();e.stopPropagation()
    if(!waiting){clearTimeout(timer);search()}
    return true
   }
   return false
  },
  hide(){box.hidden=true},
  remove(){clearTimeout(timer);turn++;box.remove()}
 }
}

function materialsPanel78(){
 return '<section id="materials78" hidden>'+
 card74('Библиотеки материалов','<p class="muted">Файл «Материалы.json» из менеджера крепежа. Менеджер проекта только читает его, поэтому новые материалы появятся здесь сразу после сохранения там.</p><div id="libs78"></div><div class="actions74"><button type="button" id="addLib78">Выбрать файл…</button></div>')+
 card74('Назначение материала',switch74('matColor78','Вместе с материалом брать цвет и оптику',look.matColor78,'Не нужно, если вы красите детали по своей палитре кнопкой «Покрасить»'))+'</section>'
}
function bindMaterials78(){
 libraries78=libs78().slice()
 $('addLib78').onclick=async()=>{
  $('error').textContent=''
  try{
   const item=await request('/materials',{pick:true})
   if(item.path&&!libraries78.some(p=>p.toLowerCase()===item.path.toLowerCase()))libraries78.push(item.path)
   drawLibraries78()
  }catch(e){$('error').textContent=e.message}
 }
 $('libs78').onclick=e=>{
  const add=e.target.closest('[data-connect78]'),drop=e.target.closest('[data-drop78]')
  if(add)libraries78.push(add.dataset.connect78)
  else if(drop)libraries78.splice(+drop.dataset.drop78,1)
  else return
  drawLibraries78()
 }
}
async function drawLibraries78(){
 const box=$('libs78'),paths=libraries78.slice()
 if(!box.children.length)box.innerHTML='<p class="muted">Читаю библиотеки…</p>'
 let res
 try{res=await request('/materials',{paths})}
 catch(e){if(box.isConnected)box.innerHTML='<p class="err">'+esc(e.message)+'</p>';return}
 if(!box.isConnected||paths.join('\n')!==libraries78.join('\n'))return
 const about=x=>x.error?'<small class="err">'+esc(x.error)+'</small>':'<small>'+x.count.toLocaleString('ru')+' материалов, с плотностью — '+x.ready.toLocaleString('ru')+'</small>'
 const row=(x,button)=>'<div class="lib78"><span><b>'+esc(x.title)+'</b>'+about(x)+'<small title="'+esc(x.path)+'">'+esc(x.path)+'</small></span>'+button+'</div>'
 const found=res.found&&!paths.some(p=>p.toLowerCase()===res.found.path.toLowerCase())?res.found:null
 box.innerHTML=res.items.map((x,i)=>row(x,'<button type="button" data-drop78="'+i+'">Отключить</button>')).join('')+
  (found?'<p class="muted">Найдена на этом компьютере</p>'+row(found,'<button type="button" class="primary" data-connect78="'+esc(found.path)+'">Подключить</button>'):'')+
  (!paths.length&&!found?'<p class="muted">Библиотеки не подключены.</p>':'')
}
function saveMaterials78(){
 look.matLibs78=libraries78.slice();look.matColor78=$('matColor78').checked
 known78.clear()
}
