// The menus of an object under the right button are built alike (the user's request 2026-12-24). Every one of them goes through
// openMenu(e,title,actions,kind): an item is known by its words, stands in its group, and what deletes is always last. The order is
// one for all of them, the ticks are of each menu: Настройки → «Контекстное меню» (look.menus200={order:[[id…]…],off:{kind:[id…]}}).
// An item that is not in the list below stays after the one it was written after. All the right clicks: docs/CONTEXT-MENUS.md.
const menuGroups200=[
 ['Исправить',[['fix','Исправить связи…',/^Исправить связи/],['attach','Подключить к строке СП…',/^Подключить (СП|чертёж)/]]],
 ['Объект',[['card','Карточка объекта…',/^Карточка объекта/],['graph','Показать граф…',/^Показать граф/],['compass','Открыть в КОМПАСе',/^Открыть в КОМПАСе/],['model','Перейти к модели',/^Перейти к модели/],
  ['preview','Предпросмотр…',/^Предпросмотр…/],['inspec','Открыть в спецификации',/^Открыть в спецификации/],['sheet','Привязать даташит…',/^Привязать даташит/],['read','Сверить с КОМПАСом',/^Сверить с КОМПАСом/],
  ['speccard','Карточка спецификации…',/^Карточка спецификации/],['speccheck','Проверить СП ↔ СБ…',/^Проверить СП/]]],
 ['Документы',[['look','Просмотр чертежа',/^Просмотр чертежа/],['open','Открыть файл',/^Открыть( ·|$)/],['openmodel','Открыть модель или сборку',/^Открыть (сборку|модель)/],['draw','Открыть чертёж',/^Открыть чертёж/],
  ['pdf','Открыть PDF',/^Открыть PDF/],['spec','Открыть спецификацию',/^Открыть (спецификацию|СП)/],['newspec','Создать спецификацию…',/^Создать спецификацию/],['exppdf','Экспорт PDF из чертежей',/^Экспорт PDF/],
  ['expstep','Экспорт STEP',/^Экспорт STEP/],['pdfobj','PDF на объект',/^PDF на объект/],['pdfall','PDF на сборку с входящими',/^PDF на сборку/],['izv','Создать извещение…',/^Создать извещени/],
  ['form','Применить шаблон СП…',/^Применить шаблон СП/],['links','Прочитать ссылки чертежа…',/^Прочитать ссылки/]]],
 ['Штамп и текст',[['stamp','Штамп и ТТ…',/^Штамп и ТТ/],['tt','Добавить пункт ТТ…',/^Добавить пункт ТТ/],['first','Перв. примен.…',/^Перв\. примен/],['text','Заменить текст…',/^Заменить текст/]]],
 ['Файл',[['inproject','Показать в папке проекта',/^Показать в папке проекта/],['explorer','Показать в проводнике Windows',/^Показать в проводнике/],['path','Копировать путь',/^Копировать (путь|пути)$/],
  ['pathdraw','Копировать путь чертежа',/^Копировать путь чертежа/],['pathmodel','Копировать путь модели',/^Копировать путь модели/],['files','Папка и путь файла ›',/^Папка и путь файла/],
  ['rename','Переименовать…',/^Переименовать (файл|чертёж)…/],['namefrom','Дать чертежу имя модели…',/^Дать чертежу/],['nameto','Дать модели имя чертежа…',/^Дать модели/],['take','Забрать в проект…',/^Забрать в проект/]]],
 ['Таблица',[['row','Свернуть или развернуть строку',/^(Развернуть|Сжать|Свернуть) строку/],['all','Свернуть или развернуть всё',/^(Развернуть|Свернуть) всё/],['branch','Выбрать видимую ветку',/^Выбрать видимую ветку/],
  ['owner','Отобрать по сборке…',/^Отобрать по сборке/],['clear','Снять фильтры',/^Снять фильтры/],['rowmenu','Меню строки…',/^Меню строки/],['several','Отметить несколько…',/^Отметить несколько/]]],
 ['Цвет и слой',[['asmcolor','Цвет сборки…',/^Цвет сборки/],['paint','Заливка ячеек…',/^Заливка/],['paintbranch','Залить ячейки ветки…',/^Залить ячейки ветки/],['layer','Цвет и слой модели…',/^Цвет и слой модели/],
  ['layers','Перенести на слой…',/^Перенести на слой/],['look3d','Настройки предпросмотра ›',/^Настройки предпросмотра/]]],
 ['Состав',[['virtual','Добавить виртуальную позицию…',/^Добавить виртуальную/],['topart','Преобразовать в деталь…',/^Преобразовать в деталь/],['untrash','Вернуть последнее из Trash…',/^Вернуть последнее/]]]
]
const menuKinds200={
 row:['Строка таблицы','fix attach card graph sheet compass preview look draw pdf spec newspec exppdf expstep izv form inproject explorer path pathdraw rename take row all branch owner clear asmcolor paint paintbranch layer layers virtual topart'],
 file:['Значок файла','fix attach look open graph sheet pdfobj pdfall inproject explorer path rowmenu'],
 linked:['Лист и картинка в «Просмотре»','fix attach inspec openmodel draw pdf spec look card graph sheet files look3d'],
 drawing:['Строка «Чертежей»','fix attach model graph sheet links row stamp tt first text rename namefrom nameto pathdraw pathmodel paint'],
 graph:['Карточка графа','fix card compass read pdfobj pdfall explorer path'],
 spw:['Строка спецификации','fix speccheck form spec speccard graph explorer path'],
 out:['Файл «Вне сборки»','compass open inproject explorer path several untrash']
}
// What the user has crossed out in the menu of a row; the ticks bring it back.
const menuOff200={row:['pathdraw','owner','paintbranch','asmcolor']}
const menuItem200=name=>{for(const [,list] of menuGroups200)for(const x of list)if(x[2].test(name))return x[0];return ''}
const menuHidden200=kind=>new Set(look.menus200?.off?.[kind]||menuOff200[kind]||[])
// A line of the user's own is '-1', '-2'… in the order, so it is common to all the menus as the order is.
const menuLine200=id=>/^-\d+$/.test(id)
// What of a group this menu has; lines alone are no group.
const menuShown200=(ids,mine)=>ids.some(x=>mine.has(x))?ids.filter(x=>mine.has(x)||menuLine200(x)):[]
// The saved order with the items that have come since: each at the end of its own group.
function menuOrder200(saved=look.menus200?.order){
 const known=new Set(menuGroups200.flatMap(([,list])=>list.map(x=>x[0]))),seen=new Set()
 const order=menuGroups200.map((g,i)=>(saved?.[i]||[]).filter(id=>(known.has(id)||menuLine200(id))&&!seen.has(id)&&seen.add(id)))
 menuGroups200.forEach(([,list],i)=>{for(const [id] of list)if(!seen.has(id))order[i].push(id)})
 return order
}
function menuKind200(e){return e.target?.closest?.('[data-node200]')?'graph':''}
function menuTidy200(kind,actions){
 const order=menuOrder200(),place=new Map(order.flatMap((ids,g)=>ids.map((id,i)=>[id,[g,i]]))),hide=menuHidden200(kind),rows=[],last=[]
 let at=[-1,0]
 for(const a of actions){
  if(!a)continue
  if(/\bdanger\b/.test(a[3]||'')||/^В Trash/.test(a[0])){last.push(a);continue}
  const id=menuItem200(a[0])
  if(id)at=place.get(id)
  if(!id||!hide.has(id))rows.push({a,g:at[0],i:at[1],n:rows.length})
 }
 rows.sort((x,y)=>x.g-y.g||x.i-y.i||x.n-y.n)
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
const menuDraft200={kind:'row',order:null,off:null}
function menusPanel200(){
 menuDraft200.kind='row'
 return '<section id="menus200" hidden><div class="card74"><h4>Что показывать по правой кнопке</h4><label class="set74"><span>Меню</span><select id="menuKind200">'+Object.entries(menuKinds200).map(([k,[name]])=>'<option value="'+k+'">'+name+'</option>').join('')+'</select></label>'+
  '<p class="muted">Галочка действует только в этом меню. Порядок и разделители одни для всех меню: перетащите строку за любое место. Удаление всегда стоит последним.</p><div id="menuList200"></div><div class="actions74"><button type="button" id="menuLine200">Добавить разделитель</button><button type="button" id="menuReset200">По умолчанию</button></div></div></section>'
}
function drawMenus200(){
 const d=menuDraft200,mine=new Set(menuKinds200[d.kind][1].split(' ')),off=d.off[d.kind],names=new Map(menuGroups200.flatMap(([,list])=>list.map(x=>[x[0],x[1]])))
 const shown=d.order.map(ids=>menuShown200(ids,mine)),all=shown.flat()
 $('menuKind200').value=d.kind
 const move=(id,way,can,tip)=>'<button type="button" class="plain" data-menu'+way+'200="'+id+'"'+(can?'':' disabled')+' title="'+tip+'" aria-label="'+tip+': '+esc(names.get(id)||'Разделитель')+'">'+icon(way==='up'?'mUp200':'mDown200')+'</button>'
 $('menuList200').innerHTML=shown.map((ids,g)=>ids.length?'<h5>'+menuGroups200[g][0]+'</h5>'+ids.map(id=>'<div class="menuRow200" draggable="true" data-menuid200="'+id+'">'+(menuLine200(id)?'<span class="menuLine200">разделитель</span><button type="button" class="plain" data-menudrop200="'+id+'" title="Убрать разделитель" aria-label="Убрать разделитель">'+icon('mTrash200')+'</button>':'<label><input type="checkbox" data-menushow200="'+id+'"'+(off.has(id)?'':' checked')+'><span>'+esc(names.get(id))+'</span></label>')+
  move(id,'up',id!==all[0],'Выше')+move(id,'down',id!==all.at(-1),'Ниже')+'</div>').join(''):'').join('')
}
function moveMenu200(id,step){
 const d=menuDraft200,mine=new Set(menuKinds200[d.kind][1].split(' ')),shown=ids=>menuShown200(ids,mine)
 let g=d.order.findIndex(ids=>ids.includes(id))
 const list=shown(d.order[g]),near=list[list.indexOf(id)+step]
 d.order[g].splice(d.order[g].indexOf(id),1)
 if(near)d.order[g].splice(d.order[g].indexOf(near)+(step>0),0,id)
 else{
  // Past the edge of its group: the nearest group this menu has.
  do g+=step;while(d.order[g]&&!shown(d.order[g]).length)
  if(step>0)d.order[g].splice(d.order[g].indexOf(shown(d.order[g])[0]),0,id)
  else d.order[g].splice(d.order[g].indexOf(shown(d.order[g]).at(-1))+1,0,id)
 }
}
function bindMenus200(){
 const d=menuDraft200,box=$('menuList200')
 let held='',spot=null
 const clear=()=>{box.querySelectorAll('.before200,.after200').forEach(x=>x.classList.remove('before200','after200'));spot=null}
 box.ondragstart=e=>{const row=e.target.closest?.('.menuRow200');if(!row)return;held=row.dataset.menuid200;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',held);e.stopPropagation()}
 box.ondragover=e=>{
  if(!held)return
  e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='move'
  const row=e.target.closest('.menuRow200');if(!row)return
  const r=row.getBoundingClientRect(),after=e.clientY>r.top+r.height/2
  clear();if(row.dataset.menuid200===held)return
  spot=[row.dataset.menuid200,after];row.classList.add(after?'after200':'before200')
 }
 box.ondrop=e=>{
  if(!held)return
  e.preventDefault();e.stopPropagation()
  if(spot){
   const [near,after]=spot
   for(const ids of d.order)if(ids.includes(held))ids.splice(ids.indexOf(held),1)
   const to=d.order.find(ids=>ids.includes(near));to.splice(to.indexOf(near)+after,0,held);d.last=held
  }
  held='';drawMenus200()
 }
 box.ondragend=()=>{held='';clear()}
 // A new line comes under the row touched last.
 $('menuLine200').onclick=()=>{
  const mine=new Set(menuKinds200[d.kind][1].split(' ')),all=d.order.flat(),id='-'+(1+Math.max(0,...all.filter(menuLine200).map(x=>-x)))
  const near=d.last&&d.order.flatMap(ids=>menuShown200(ids,mine)).includes(d.last)?d.last:all.find(x=>mine.has(x)),to=d.order.find(ids=>ids.includes(near))
  to.splice(to.indexOf(near)+1,0,id);d.last=id;drawMenus200()
  box.querySelector('[data-menuid200="'+id+'"]').scrollIntoView({block:'nearest'})
 }
 d.last=''
 d.order=menuOrder200();d.off=Object.fromEntries(Object.keys(menuKinds200).map(k=>[k,menuHidden200(k)]))
 $('menuKind200').onchange=e=>{d.kind=e.target.value;drawMenus200()}
 $('menuReset200').onclick=()=>{d.order=menuOrder200([]);d.off[d.kind]=new Set(menuOff200[d.kind]);drawMenus200()}
 $('menuList200').onchange=e=>{const id=e.target.dataset.menushow200;if(id)d.last=id,d.off[d.kind][e.target.checked?'delete':'add'](id)}
 $('menuList200').onclick=e=>{
  const b=e.target.closest('button'),up=b?.dataset.menuup200,id=up||b?.dataset.menudown200
  if(b?.dataset.menudrop200){d.order=d.order.map(ids=>ids.filter(x=>x!==b.dataset.menudrop200));return drawMenus200()}
  if(!id)return
  d.last=id;moveMenu200(id,up?-1:1);drawMenus200()
  // The same arrow under the finger again; at the edge the other one.
  const find=way=>$('menuList200').querySelector('[data-menu'+way+'200="'+id+'"]:not(:disabled)')
  const next=find(up?'up':'down')||find(up?'down':'up')
  next?.focus();next?.scrollIntoView({block:'nearest'})
 }
}
function saveMenus200(){
 const d=menuDraft200,same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),out={}
 if(!same(d.order,menuOrder200([])))out.order=d.order
 const off=Object.fromEntries(Object.entries(d.off).filter(([k,set])=>!same([...set].sort(),[...(menuOff200[k]||[])].sort())).map(([k,set])=>[k,[...set]]))
 if(Object.keys(off).length)out.off=off
 if(Object.keys(out).length)look.menus200=out;else delete look.menus200
}