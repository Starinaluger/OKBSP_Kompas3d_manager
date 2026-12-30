// The menus of an object under the right button are built alike (the user's request 2026-12-24). Every one of them goes through
// openMenu(e,title,actions,kind): an item is known by its words, stands in its group, and what deletes is always last. The order is
// one for all of them, the ticks are of each menu: Настройки → «Контекстное меню» (look.menus200={order:[[id…]…],
// groups:[№…],off:{kind:[id…]},add:{kind:[id…]}}): groups — the order of the groups, add — items the user has added to a menu.
// An item that is not in the list below stays after the one it was written after. All the right clicks: docs/CONTEXT-MENUS.md.
const menuGroups200=[
 ['Исправить',[['fix','Исправить связи…',/^Исправить связи/],['attach','Подключить к строке СП…',/^Подключить (СП|чертёж)/]]],
 ['Объект',[['card','Карточка объекта…',/^Карточка объекта/],['graph','Показать граф',/^Показать граф/],['graphwin','Граф в окне…',/^Граф в окне/],['compass','Открыть в КОМПАСе',/^Открыть в КОМПАСе/],['model','Перейти к модели',/^Перейти к модели/],
  ['preview','Предпросмотр…',/^Предпросмотр…/],['inspec','Открыть в спецификации',/^Открыть в спецификации/],['sheet','Привязать даташит…',/^Привязать даташит/],['read','Сверить с КОМПАСом',/^Сверить с КОМПАСом/],
  ['speccard','Карточка спецификации…',/^Карточка спецификации/],['speccheck','Проверить СП ↔ СБ…',/^Проверить СП/]]],
 ['Документы',[['look','Просмотр чертежа',/^Просмотр чертежа/],['open','Открыть файл',/^Открыть( ·|$)/],['openmodel','Открыть модель или сборку',/^Открыть (сборку|модель)/],['draw','Открыть чертёж',/^Открыть чертёж/],
  ['pdf','Открыть PDF',/^Открыть PDF/],['spec','Открыть спецификацию',/^Открыть (спецификацию|СП)/],['newspec','Создать спецификацию…',/^Создать спецификацию/],['newdraw','Создать чертёж…',/^Создать чертёж/],['exppdf','Экспорт PDF из чертежей',/^Экспорт PDF/],
  ['expstep','Экспорт STEP',/^Экспорт STEP/],['pdfobj','PDF на объект',/^PDF на объект/],['pdfall','PDF на сборку с входящими',/^PDF на сборку/],['izv','Создать извещение…',/^Создать извещени/],
  ['form','Применить шаблон СП…',/^Применить шаблон СП/],['links','Прочитать ссылки чертежа…',/^Прочитать ссылки/]]],
 ['Штамп и текст',[['stamp','Штамп и ТТ…',/^Штамп и ТТ/],['tt','Добавить пункт ТТ…',/^Добавить пункт ТТ/],['first','Перв. примен.…',/^Перв\. примен/],['code','Код проекта…',/^Код проекта/],['text','Заменить текст…',/^Заменить текст/]]],
 ['Файл',[['inproject','Показать в папке проекта',/^Показать в папке проекта/],['explorer','Показать в проводнике Windows',/^Показать в проводнике/],['path','Копировать путь',/^Копировать (путь|пути)$/],
  ['pathdraw','Копировать путь чертежа',/^Копировать путь чертежа/],['pathmodel','Копировать путь модели',/^Копировать путь модели/],['files','Папка и путь файла ›',/^Папка и путь файла/],
  ['rename','Переименовать…',/^Переименовать (файл|чертёж)…/],['namefrom','Дать чертежу имя модели…',/^Дать чертежу/],['nameto','Дать модели имя чертежа…',/^Дать модели/],['take','Забрать в проект…',/^Забрать в проект/]]],
 ['Таблица',[['row','Свернуть или развернуть строку',/^(Развернуть|Сжать|Свернуть) строку/],['all','Свернуть или развернуть всё',/^(Развернуть|Свернуть) всё/],['branch','Выбрать видимую ветку',/^Выбрать видимую ветку/],
  ['eye','Погасить сборку',/^(Погасить|Вернуть) сборку/],['eyepart','Скрыть в «Объёме»',/^(Скрыть|Вернуть) в «Объём/],['eyeparts','Вернуть все детали в «Объём»',/^Вернуть все детали в «Объём/],['cut3d','Сечение в «Объёме»',/^Сечение в «Объём/],['only3d','Изолировать в «Объёме»',/^Изолировать в «Объём/],['eyeouter','Погасить внешние сборки',/^(Погасить|Вернуть) внешние/],['owner','Отобрать по сборке…',/^Отобрать по сборке/],['fresh','Подсвечивать изменённые за сутки',/^(✓ )?Подсвечивать изменённые/],['clear','Снять фильтры',/^Снять фильтры/],['rowmenu','Меню строки…',/^Меню строки/],['several','Отметить несколько…',/^Отметить несколько/]]],
 ['Цвет и слой',[['asmcolor','Цвет сборки…',/^Цвет сборки/],['paint','Заливка ячеек…',/^Заливка/],['paintbranch','Залить ячейки ветки…',/^Залить ячейки ветки/],['layer','Цвет и слой модели…',/^Цвет и слой модели/],
  ['layers','Перенести на слой…',/^Перенести на слой/],['look3d','Настройки предпросмотра ›',/^Настройки предпросмотра/]]],
 ['Состав',[['virtual','Добавить виртуальную позицию…',/^Добавить виртуальную/],['topart','Преобразовать в деталь…',/^Преобразовать в деталь/],['untrash','Вернуть последнее из Trash…',/^Вернуть последнее/]]]
]
const menuKinds200={
 row:['Строка таблицы','fix attach card graph graphwin sheet compass preview look draw pdf spec newspec newdraw exppdf expstep izv form inproject explorer path pathdraw rename take row all branch eye eyepart eyeparts cut3d only3d eyeouter owner fresh clear asmcolor paint paintbranch layer layers virtual topart'],
 file:['Значок файла','fix attach look open graph graphwin sheet pdfobj pdfall inproject explorer path rowmenu'],
 linked:['Лист и картинка в «Просмотре»','fix attach inspec openmodel draw pdf spec look card graph graphwin sheet files look3d'],
 drawing:['Строка «Чертежей»','fix attach model graph graphwin sheet links row stamp tt first code text rename namefrom nameto pathdraw pathmodel paint'],
 graph:['Карточка графа','fix card compass read pdfobj pdfall explorer path'],
 spw:['Строка спецификации','fix speccheck form spec speccard graph graphwin explorer path'],
 out:['Файл «Вне сборки»','compass open inproject explorer path several untrash']
}
// What the user has crossed out in the menu of a row; the ticks bring it back. The graph beside is on the sign of the row itself.
const menuOff200={row:['graph','pathdraw','owner','paintbranch','asmcolor']}
const menuItem200=name=>{for(const [,list] of menuGroups200)for(const x of list)if(x[2].test(name))return x[0];return ''}
const menuHidden200=kind=>new Set(look.menus200?.off?.[kind]||menuOff200[kind]||[])
// The order of the groups.
const menuGroupOrder200=(saved=look.menus200?.groups)=>{const all=menuGroups200.map((_,i)=>i),own=(saved||[]).filter((g,i,a)=>all.includes(g)&&a.indexOf(g)===i);return [...own,...all.filter(g=>!own.includes(g))]}
// What can be added to any menu: its action by the row and the file the menu is about. Nothing: this object has no such thing.
const menuBase200={
 fix:({r})=>r?.file&&['Исправить связи…',()=>links200(r)],
 card:({r})=>r&&['Карточка объекта…',()=>card105(r)],
 graph:({r,key})=>r&&graphAct200(r,key)[0],
 graphwin:({r,key})=>r&&graphAct200(r,key)[1],
 compass:({key})=>key&&['Открыть в КОМПАСе',()=>openFile(key)],
 openmodel:({r})=>r?.file&&['Открыть '+(r.a?'сборку':'модель'),()=>openFile(r.file)],
 look:({r})=>r?.docs?.length&&['Просмотр чертежа',()=>drawingWindow200(r.docs[0])],
 draw:({r})=>r?.docs?.length&&['Открыть чертёж',()=>showLinked(r,'docs')],
 pdf:({r})=>r?.pdf?.length&&['Открыть PDF',()=>showLinked(r,'pdf')],
 spec:({r})=>r?.spw?.length&&['Открыть спецификацию',()=>showLinked(r,'spw')],
 speccard:({r})=>r?.spw?.length&&['Карточка спецификации…',()=>specCard170(r.spw[0])],
 newspec:({r})=>local&&r?.a&&r.file&&!r.spw?.length&&inProject83(r)&&['Создать спецификацию…',()=>newSpec130(r)],
 newdraw:({r})=>r&&canDraw200(r)&&['Создать чертёж…',()=>newDraw200(r)],
 pdfobj:({r})=>pdfMenu200(r)[0],
 pdfall:({r})=>pdfMenu200(r)[1],
 inproject:({key})=>key&&snapshot.files[key]&&['Показать в папке проекта',()=>task('Ищу файл в папке проекта…',()=>revealFile111(snapshot.files[key])),!inProject83({file:key,filename:snapshot.files[key]})],
 explorer:({key})=>key&&['Показать в проводнике Windows',()=>showFile200(key)],
 path:({key})=>key&&snapshot.files[key]&&['Копировать путь',()=>copyPaths90([snapshot.files[key]])],
 pathdraw:({r})=>r?.docs?.length&&['Копировать путь чертежа',()=>copyPaths90(r.docs.map(k=>snapshot.files[k]))],
 pathmodel:({r})=>r?.file&&['Копировать путь модели',()=>copyPaths90([r.filename])]
}
const menuOwn200=kind=>menuKinds200[kind][1].split(' ')
const menuAdded200=(kind,add=look.menus200?.add)=>(add?.[kind]||[]).filter(id=>menuBase200[id]&&!menuOwn200(kind).includes(id))
const menuMine200=(kind,add)=>new Set([...menuOwn200(kind),...menuAdded200(kind,add)])
// A line of the user's own is '-1', '-2'… in the order, so it is common to all the menus as the order is.
const menuLine200=id=>/^-\d+$/.test(id)
// What of a group this menu has; lines alone are no group.
const menuShown200=(ids,mine)=>ids.some(x=>mine.has(x))?ids.filter(x=>mine.has(x)||menuLine200(x)):[]
// The saved order with the items that have come since: each after its neighbour in the list above, else at the end of its own group.
function menuOrder200(saved=look.menus200?.order){
 const known=new Set(menuGroups200.flatMap(([,list])=>list.map(x=>x[0]))),seen=new Set()
 const order=menuGroups200.map((g,i)=>(saved?.[i]||[]).filter(id=>(known.has(id)||menuLine200(id))&&!seen.has(id)&&seen.add(id)))
 menuGroups200.forEach(([,list],i)=>list.forEach(([id],n)=>{
  if(seen.has(id))return
  const at=n?order[i].indexOf(list[n-1][0]):-1
  at<0?order[i].push(id):order[i].splice(at+1,0,id)
 }))
 return order
}
function menuKind200(e){return e.target?.closest?.('[data-node200]')?'graph':''}
function menuTidy200(kind,actions,who){
 if(who&&menuKinds200[kind]){
  const there=new Set(actions.filter(Boolean).map(a=>menuItem200(a[0])))
  actions=[...actions,...menuAdded200(kind).filter(id=>!there.has(id)).map(id=>menuBase200[id](who)).filter(Boolean)]
 }
 const order=menuOrder200(),turn=menuGroupOrder200(),place=new Map(order.flatMap((ids,g)=>ids.map((id,i)=>[id,[g,i]]))),hide=menuHidden200(kind),rows=[],last=[]
 let at=[-1,0]
 for(const a of actions){
  if(!a)continue
  if(/\bdanger\b/.test(a[3]||'')||/^В Trash/.test(a[0])){last.push(a);continue}
  const id=menuItem200(a[0])
  if(id)at=place.get(id)
  if(!id||!hide.has(id))rows.push({a,g:at[0],i:at[1],n:rows.length})
 }
 rows.sort((x,y)=>turn.indexOf(x.g)-turn.indexOf(y.g)||x.i-y.i||x.n-y.n)
 const out=[]
 rows.forEach((x,i)=>{if(i&&(x.g!==rows[i-1].g||order[x.g]?.slice(rows[i-1].i+1,x.i).some(menuLine200)))out.push(null);out.push(x.a)})
 return [...out,null,...last]
}
// The gear in the head of a menu: its own page of the settings.
function menuGear200(kind){
 const b=document.createElement('button')
 b.type='button';b.className='plain menuGear200';b.title='Настроить это меню';b.setAttribute('aria-label',b.title);b.innerHTML=icon('sliders')
 b.onclick=()=>{dismiss();$('settings').click();menuDraft200.kind=kind;$('menusTab200').click()}
 return b
}
// ---- Настройки → «Контекстное меню». A draft until «Сохранить».
const menuDraft200={kind:'row',order:null,groups:null,off:null,add:null,last:''}
const menuNames200=new Map(menuGroups200.flatMap(([,list])=>list.map(x=>[x[0],x[1]])))
function menusPanel200(){
 menuDraft200.kind='row'
 return '<section id="menus200" hidden><div class="card74"><h4>Что показывать по правой кнопке</h4><label class="set74"><span>Меню</span><select id="menuKind200">'+Object.entries(menuKinds200).map(([k,[name]])=>'<option value="'+k+'">'+name+'</option>').join('')+'</select></label>'+
  '<p class="muted">Галочки и добавленные пункты действуют только в этом меню. Порядок и разделители одни для всех меню: перетащите строку за любое место, а блок целиком — за его название. Удаление всегда стоит последним.</p>'+
  '<div class="actions74"><select id="menuAdd200" aria-label="Добавить пункт в это меню"></select><button type="button" id="menuLine200">Добавить разделитель</button><button type="button" id="menuReset200">По умолчанию</button></div><div id="menuList200"></div></div></section>'
}
// The groups this menu has, in their order: [[№,[id…]]…].
function menuBlocks200(){
 const d=menuDraft200,mine=menuMine200(d.kind,d.add)
 return d.groups.map(g=>[g,menuShown200(d.order[g],mine)]).filter(([,ids])=>ids.length)
}
function drawMenus200(){
 const d=menuDraft200,off=d.off[d.kind],blocks=menuBlocks200(),all=blocks.flatMap(b=>b[1]),added=new Set(menuAdded200(d.kind,d.add)),mine=menuMine200(d.kind,d.add)
 $('menuKind200').value=d.kind
 const move=(what,id,way,can,name)=>{const tip=way==='up'?'Выше':'Ниже';return '<button type="button" class="plain" data-'+what+way+'200="'+id+'"'+(can?'':' disabled')+' title="'+tip+'" aria-label="'+tip+': '+esc(name)+'">'+icon(way==='up'?'mUp200':'mDown200')+'</button>'}
 const drop=(id,tip)=>'<button type="button" class="plain" data-menudrop200="'+id+'" title="'+tip+'" aria-label="'+tip+'">'+icon('mTrash200')+'</button>'
 $('menuList200').innerHTML=blocks.map(([g,ids],n)=>'<div class="menuGroup200" data-menugroup200="'+g+'"><div class="menuHead200" draggable="true" title="Потяните, чтобы переставить весь блок"><h5>'+menuGroups200[g][0]+'</h5>'+
  move('group',g,'up',n>0,'блок '+menuGroups200[g][0])+move('group',g,'down',n<blocks.length-1,'блок '+menuGroups200[g][0])+'</div>'+ids.map(id=>'<div class="menuRow200" draggable="true" data-menuid200="'+id+'">'+
  (menuLine200(id)?'<span class="menuLine200">разделитель</span>'+drop(id,'Убрать разделитель')
   :'<label><input type="checkbox" data-menushow200="'+id+'"'+(off.has(id)?'':' checked')+'><span>'+esc(menuNames200.get(id))+'</span></label>'+(added.has(id)?drop(id,'Убрать добавленный пункт'):''))+
  move('menu',id,'up',id!==all[0],menuNames200.get(id)||'Разделитель')+move('menu',id,'down',id!==all.at(-1),menuNames200.get(id)||'Разделитель')+'</div>').join('')+'</div>').join('')
 const more=d.groups.flatMap(g=>d.order[g]).filter(id=>menuBase200[id]&&!mine.has(id))
 $('menuAdd200').innerHTML='<option value="">Добавить пункт…</option>'+more.map(id=>'<option value="'+id+'">'+esc(menuNames200.get(id))+'</option>').join('')
 // A file outside the assembly has no row: its menu is what it is.
 $('menuAdd200').disabled=d.kind==='out'||!more.length
}
function moveMenu200(id,step){
 const d=menuDraft200,blocks=menuBlocks200(),at=blocks.findIndex(b=>b[1].includes(id)),list=blocks[at][1],near=list[list.indexOf(id)+step],from=d.order[blocks[at][0]]
 // Past the edge of its group: the nearest group this menu has.
 const next=near===undefined&&blocks[at+step]
 if(near===undefined&&!next)return
 from.splice(from.indexOf(id),1)
 if(!next)from.splice(from.indexOf(near)+(step>0),0,id)
 else{const to=d.order[next[0]],edge=step>0?next[1][0]:next[1].at(-1);to.splice(to.indexOf(edge)+(step<0),0,id)}
}
// The whole group next to another one.
function moveGroup200(g,near,after){
 const list=menuDraft200.groups
 if(g===near)return
 list.splice(list.indexOf(g),1);list.splice(list.indexOf(near)+(after?1:0),0,g)
}
function bindMenus200(){
 const d=menuDraft200,box=$('menuList200')
 d.order=menuOrder200();d.groups=menuGroupOrder200();d.last=''
 d.off=Object.fromEntries(Object.keys(menuKinds200).map(k=>[k,menuHidden200(k)]));d.add=Object.fromEntries(Object.keys(menuKinds200).map(k=>[k,menuAdded200(k)]))
 // held: {id} of an item or {g} of a group; spot: [what it is over, after it].
 let held=null,spot=null
 const clear=()=>{box.querySelectorAll('.before200,.after200').forEach(x=>x.classList.remove('before200','after200'));spot=null}
 const see=el=>el?.scrollIntoView({block:'nearest'})
 box.ondragstart=e=>{
  const row=e.target.closest?.('.menuRow200'),head=e.target.closest?.('.menuHead200')
  if(!row&&!head)return
  held=row?{id:row.dataset.menuid200}:{g:+head.parentNode.dataset.menugroup200}
  e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',row?held.id:menuGroups200[held.g][0]);e.stopPropagation()
 }
 box.ondragover=e=>{
  if(!held)return
  e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='move'
  const el=e.target.closest(held.id?'.menuRow200':'.menuGroup200');if(!el)return
  const r=el.getBoundingClientRect(),after=e.clientY>r.top+r.height/2,over=held.id?el.dataset.menuid200:+el.dataset.menugroup200
  clear();if(over===(held.id??held.g))return
  spot=[over,after];el.classList.add(after?'after200':'before200')
 }
 box.ondrop=e=>{
  if(!held)return
  e.preventDefault();e.stopPropagation()
  if(spot&&held.id){
   const [near,after]=spot
   for(const ids of d.order)if(ids.includes(held.id))ids.splice(ids.indexOf(held.id),1)
   const to=d.order.find(ids=>ids.includes(near));to.splice(to.indexOf(near)+(after?1:0),0,held.id);d.last=held.id
  }else if(spot)moveGroup200(held.g,...spot)
  held=null;drawMenus200()
 }
 box.ondragend=()=>{held=null;clear()}
 // A new line comes under the row touched last.
 $('menuLine200').onclick=()=>{
  const shown=menuBlocks200().flatMap(b=>b[1]),id='-'+(1+Math.max(0,...d.order.flat().filter(menuLine200).map(x=>-x)))
  const near=shown.includes(d.last)?d.last:shown[0],to=d.order.find(ids=>ids.includes(near))
  to.splice(to.indexOf(near)+1,0,id);d.last=id;drawMenus200();see(box.querySelector('[data-menuid200="'+id+'"]'))
 }
 $('menuAdd200').onchange=e=>{
  const id=e.target.value
  if(!id)return
  d.add[d.kind].push(id);d.off[d.kind].delete(id);d.last=id;drawMenus200();see(box.querySelector('[data-menuid200="'+id+'"]'))
 }
 $('menuKind200').onchange=e=>{d.kind=e.target.value;drawMenus200()}
 $('menuReset200').onclick=()=>{d.order=menuOrder200([]);d.groups=menuGroupOrder200([]);d.off[d.kind]=new Set(menuOff200[d.kind]);d.add[d.kind]=[];drawMenus200()}
 box.onchange=e=>{const id=e.target.dataset.menushow200;if(id)d.last=id,d.off[d.kind][e.target.checked?'delete':'add'](id)}
 box.onclick=e=>{
  const b=e.target.closest('button'),x=b?.dataset
  if(!x)return
  if(x.menudrop200){
   const id=x.menudrop200
   if(menuLine200(id))d.order=d.order.map(ids=>ids.filter(y=>y!==id));else{d.add[d.kind]=d.add[d.kind].filter(y=>y!==id);d.off[d.kind].delete(id)}
   return drawMenus200()
  }
  const what=x.menuup200||x.menudown200?'menu':'group',id=x[what+'up200']||x[what+'down200'],up=!!x[what+'up200']
  if(!id)return
  if(what==='menu'){d.last=id;moveMenu200(id,up?-1:1)}
  else{const list=menuBlocks200().map(y=>y[0]),near=list[list.indexOf(+id)+(up?-1:1)];if(near!==undefined)moveGroup200(+id,near,!up)}
  drawMenus200()
  // The same arrow under the finger again; at the edge the other one.
  const find=way=>box.querySelector('[data-'+what+way+'200="'+id+'"]:not(:disabled)')
  const next=find(up?'up':'down')||find(up?'down':'up')
  next?.focus();see(next)
 }
}
function saveMenus200(){
 const d=menuDraft200,same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),out={}
 if(!same(d.order,menuOrder200([])))out.order=d.order
 if(!same(d.groups,menuGroupOrder200([])))out.groups=d.groups
 const off=Object.fromEntries(Object.entries(d.off).filter(([k,set])=>!same([...set].sort(),[...(menuOff200[k]||[])].sort())).map(([k,set])=>[k,[...set]]))
 if(Object.keys(off).length)out.off=off
 const add=Object.fromEntries(Object.entries(d.add).filter(([,ids])=>ids.length))
 if(Object.keys(add).length)out.add=add
 if(Object.keys(out).length)look.menus200=out;else delete look.menus200
}
