// One strength for every filled cell. The text colour follows the resulting shade.
function fillAlpha76(){const n=look.fillAlpha76;return Number.isInteger(n)&&n>=10&&n<=100?n:40}
function tintCells76(){
 // Pastels on a dark background turn muddy grey, so dark themes get a weaker fill.
 const style=document.body.style,a=fillAlpha76()/100*(dark?.55:1)
 style.setProperty('--fill76',a*100+'%')
 if(fillReady200)fillNodes200()
 for(const td of $('rows').querySelectorAll('td.painted')){
  const base=style.getPropertyValue('--ui-'+(td.parentNode.dataset.assemblyLevel64||'surface')).trim(),color=td.style.getPropertyValue('--paint').trim()
  const part=(c,i)=>parseInt(c.slice(i,i+2),16)
  td.style.setProperty('--ink',ink('#'+[1,3,5].map(i=>Math.round(part(color,i)*a+part(base,i)*(1-a)).toString(16).padStart(2,'0')).join('')))
 }
}
// sync(): 51-two200.js.
// A table keeps its own index until the next render.
const selectionCells200=new WeakMap()
// SPW files have keys, not model row ids. Share their choices between the two halves.
const specChoice200=new WeakMap()
function markSpec200(key,on){
 if(!specChoice200.has(selected))specChoice200.set(selected,new Map())
 specChoice200.get(selected).set(key,on)
}
function syncSpecs200(specs){
 const manual=specChoice200.get(selected)
 let count=0
 for(const {tr,box,owner} of specs){
  const on=manual?.get(box.value)??selected.has(owner)
  if(box.checked!==on)box.checked=on
  tr.classList.toggle('sel',on)
  if(on)count++
 }
 return count
}
function syncPicked200(body){
 let state=selectionCells200.get(body)
 if(!state){
  const cells=new Map(),previous=new Set()
  for(const cell of body.querySelectorAll('td[data-key]')){
   cells.set(cell.dataset.key,cell)
   if(cell.classList.contains('picked'))previous.add(cell.dataset.key)
  }
  const branches=[],byId=new Map(),specs=[]
  for(const tr of body.rows){
   if(tr.dataset.spw42){
    const box=tr.querySelector('[data-sp42]')
    if(box)specs.push({tr,box,owner:+tr.dataset.owner42})
   }
   if(!tr.hasAttribute('data-id'))continue
   const id=+tr.dataset.id
   if(!tr.classList.contains('context'))byId.set(id,{tr,id,tick:tr.querySelector('input')})
   const toggle=tr.querySelector('[data-branch60]')
   if(toggle)branches.push({toggle,id})
  }
  state={cells,previous,branches,byId,specs,sel:new Set(),n:0}
  selectionCells200.set(body,state)
 }
 for(const key of state.previous)if(!picked.has(key))state.cells.get(key)?.classList.remove('picked')
 for(const key of picked)if(!state.previous.has(key))state.cells.get(key)?.classList.add('picked')
 state.previous=new Set(picked)
 return state
}
function syncSide200(){
$('fill').disabled=!selected.size;$('open').disabled=selected.size!==1
const st=syncPicked200($('rows')),{branches,byId,sel}=st
// Rows marked one by one or several at once: 40-tc-row200.css.
$('rows').classList.toggle('many200',selected.size>1||marks190&&selected.size>0)
const totals=new Map(),checks=new Map()
for(let i=data.length-1;i>=0;i--){
 const row=data[i],total=(totals.get(row.id)||0)+1,count=(checks.get(row.id)||0)+Number(selected.has(row.id))
 totals.set(row.id,total);checks.set(row.id,count)
 if(row.parent!=null){
  totals.set(row.parent,(totals.get(row.parent)||0)+total)
  checks.set(row.parent,(checks.get(row.parent)||0)+count)
 }
}
let n=st.n
for(const id of sel)if(!selected.has(id)){const e=byId.get(id);if(e){e.tr.classList.remove('sel');if(e.tick&&e.tick.checked)e.tick.checked=false};n--}
for(const id of selected)if(!sel.has(id)){const e=byId.get(id);if(e){e.tr.classList.add('sel');if(e.tick&&!e.tick.checked)e.tick.checked=true};n++}
st.sel=new Set(selected);st.n=n
for(const {toggle,id} of branches){
 const count=checks.get(id)
 const pressed=count===totals.get(id)?'true':count?'mixed':'false'
 if(toggle.getAttribute('aria-pressed')!==pressed)toggle.setAttribute('aria-pressed',pressed)
}
const ticked=syncSpecs200(st.specs),total=byId.size+st.specs.length
const visibleN=ticked+[...selected].filter(id=>byId.has(id)).length
$('all').checked=total>0&&visibleN===total;$('all').indeterminate=visibleN>0&&visibleN<total
$('export').textContent=visibleN?'Экспорт · '+visibleN:'Экспорт'
$('status').textContent=picked.size?'Ячеек '+picked.size:'Строк '+visibleN
$('batch').disabled=![...selected].some(i=>!data[i].a)
$('more').disabled=!selected.size
 selectObject180('tree',anchor!=null?data[anchor]||null:null)
}
// One selection for all the views (tree, sheet, drawing, card) — docs/PROMPT-UI-NEXT.md, point 4.
const viewHooks180=new Set()
function selectObject180(hook,arg){if(!mute200)for(const fn of viewHooks180)try{fn(hook,arg)}catch(error){}}
function onSelect180(fn){viewHooks180.add(fn)}
// The tree row for a click in another view: selected, highlighted and brought into view.
function selectInTree180(r,{findRow,scroll=centerRow200}={}){
 if(!r||!data[r.id])return
 aimTree200(r)
 const line=()=>$('rows').querySelector('tr[data-id="'+r.id+'"]')
 // A row inside a folded branch: the branches above it are opened. The filters stay.
 if(!line()&&!flat){
  let open=false
  for(let p=data[r.parent];p;p=data[p.parent])if(foldSet.delete(p.id))open=true
  if(open)renderOwn200()
 }
 // One tick goes with the choice; several ticks are a set for the export and the printer, they stay.
 if(selected.size<2){clearSelection();selected.add(r.id)}
 anchor=r.id
 sync()
 const tr=findRow?.()||line()
 if(tr)scroll(tr)
 // The arrows go on from the row chosen in another view.
 if(tr)indicateRow40(tr)
 else if(look.dock36===false||!pairOther190?.())noteStatus('«'+(r.name||r.mark||'')+'» · строка скрыта отбором или поиском')
 return tr
}
$('legend').onclick=()=>{
 const line=(example,text,css='',style='')=>'<div class="ex '+css+'" style="'+style+'">'+example+'</div><div>'+text+'</div>'
 const tone=(mode,name)=>'<span style="color:var(--mode-'+mode+');display:flex">'+icon(name)+'</span>'
 modal('Легенда','<div id="keyGuide"><h3>Иерархия и типы</h3>'+
 line(icon('tree')+badge64('root'),'Главная сборка. Линии слева показывают, куда входит каждый компонент.','','background:var(--asmRoot200,var(--ui-root));color:var(--asmRootInk200,var(--assembly-root-ink64))')+
 line(icon('tree')+badge64('sub'),'Подсборка. Стрелка раскрывает или сворачивает ветку.','','background:var(--asmSub200,var(--ui-sub));color:var(--asmSubInk200,var(--assembly-sub-ink64))')+
 line('└─ '+icon('tree')+badge64('sub'),'Другой фон отмечает вложенность на втором уровне и глубже.','','background:var(--asmDeep200,var(--ui-deep));color:var(--asmDeepInk200,var(--assembly-deep-ink64))')+
 line(typeIcon200('sub'),'Значок перед обозначением показывает тип объекта и открывает его граф: свойства, связи и состав. <span class="typeIcons200">'+['sub','part','fastener','bought','other','virtual','spec','izv','draw'].map(k=>'<span class="typeIcon200" data-type200="'+k+'">'+typeIcon200(k)+graphTypes200[k]+'</span>').join('')+'</span>Карточка объекта: правая кнопка мыши. Файл открывается из столбца «Документы».')+
 line(badge64('part')+badge64('bought'),'Деталь и покупное комплектующее изделие (ПКИ).')+
 line(badge64('fastener')+badge64('spec')+badge64('izv'),'Крепёж, спецификация и извещение. Подписи и цвета меняются в настройках.')+
 '<h3>Обозначение и имя файла</h3>'+
 line('<span>'+pairText80('Крышка верхняя','Крышка нижняя')[0]+'</span>','Наименование не совпадает с именем файла. Отличие подсвечено в «Чертежах» и в окне замечаний, в «Структуре» у строки стоит точка.')+
 line('<span>'+pairText80('Крышка','Крышкаа')[0]+'</span>','Черта отмечает место, где в другой строке есть лишние буквы.')+
 line('<span>'+modes80(ownerModes80.slice(0,2),'idx')+'</span>','Режим столбца под его заголовком. Подсвечен текущий. В узком столбце виден только он, щелчок включает следующий.')+
 line('Заголовок',(foldButtons107[foldButton107()][1]?foldButtons107[foldButton107()][1]+' сворачивает столбец или строку. ':'')+'Щелчок по узкой полоске раскрывает столбец. '+(foldButton107()==='right'?'Ctrl + ':'')+'ПКМ открывает меню столбца: режим, сортировка, фильтр, ширина и выбор столбцов.')+
 line('<span class="dot200"></span>','У строки «Структуры» есть замечания. Точки стоят в одну линию слева в «Обозначении». Наведите, чтобы увидеть причину, щёлкните, чтобы исправить. «Замечания» → «Показать в таблице» оставит только такие строки.')+
 line('<span class="dot200 ring200"></span><span class="dot200 off200"></span>','Красное кольцо — исправлено, но ещё не записано. Серое — объект исключён из проверок.')+
 line('<span class="dot200 loose200"></span>','Фиолетовая точка — на чертеже есть отвязанные размеры. Щелчок показывает их на листе. Видна, когда включён «Вид» → «Проверка размеров».')+
 line('Имя файла','Столбец без расширения. Щелчок по заголовку скрывает или возвращает индекс.')+
 '<h3>Состояние и выбор</h3>'+
 line('⊘ '+badge64('part'),'Компонент исключён в КОМПАСе. Его ветка пропускается в закупке и Excel.','dim')+
 line('↳　Родитель','Строка вне отбора показывает путь к совпадению. Её можно править, но в общий выбор она не входит.')+
 line('☑　Строка','Отмеченная строка. Стрелки переходят по строкам, пробел ставит отметку.','','background:var(--ui-sel)')+
 line('Рамка ячейки','Ячейка выделена для работы с её содержимым или заливкой.','keySelect')+
 line('Правка','Свойство изменено в таблице. Для записи в модель нажмите «Записать».','keyChange')+
 line('Заливка','Цвет, заданный вручную, виден только вам. Цифры 2…0 красят выделенное, 1 снимает заливку. Цвет модели задаётся отдельно.','','background:#c9d7ff;color:#162f46')+
 line('<span class="freshKey200">Изменена</span>','Модель сохранена за последние 24 часа. В стиле «Total Commander» такая строка написана голубым, в остальных у неё светло-зелёный фон. Дата — в подсказке строки. Отключить: ПКМ по строке → «Подсвечивать изменённые за сутки».')+
 line('Дата изменения','Время последнего сохранения файла модели. Чтобы получить свежие даты, нажмите «Обновить».')+
 '<h3>Документы</h3>'+
 line('<span style="color:var(--doc-model);display:flex">'+icon('box')+'</span><span style="color:var(--doc-drawing);display:flex">'+icon('doc')+'</span><span style="color:var(--doc-pdf)">А3 (2)</span>','Модель, чертёж и PDF. Рядом с PDF указаны формат и число листов. Щелчок открывает файл, бледный значок означает, что файла нет.')+
 line('—','Нет значения или связанного документа.')+
 '<h3>Чертежи</h3>'+
 line('Жёлтая строка','Есть несохранённые правки чертежа.','','background:linear-gradient(#ecac2833,#ecac2833),var(--ui-surface);box-shadow:inset 4px 0 #e9aa31')+
 line('Зелёная строка','Чертёж записан в этом сеансе.','','background:linear-gradient(#35ae7629,#35ae7629),var(--ui-surface);box-shadow:inset 4px 0 #35ae76')+
 line('<span>'+pairText80('Крышка верхняя','Крышка нижняя')[1]+'</span>','Подсвеченное в поле чертежа отличается от модели. Значение модели стоит под ним, ровно строка под строкой. Подпись или значение со стрелкой ставит этот вариант в чертёж.')+
 line('<span class="count85">2</span>','Число замечаний к чертежу. Галочка — исправлено, но ещё не применено. Щелчок открывает окно, где их можно исправить.')+
 line('<span class="count85 good88">3</span>','Число связей: чертежи, спецификации, PDF и сборки, куда входит компонент. Щелчок открывает список.')+
 line('Ra ⚠','Нет общего знака шероховатости, значения или знака в скобках.')+
 '<h3>Мышь и клавиши</h3>'+
 line('Колесо · нажать','Сжимает строку в одну линию или возвращает её. Для всех строк сразу — значок со встречными стрелками на кнопке «Свернуть всё».')+
 line('Shift + колесо','Высота строк.')+
 line('Двойной щелчок','Правка обозначения, наименования, имени файла и материала. Enter — принять, Esc — отменить, Tab — следующая ячейка.')+
 line('Shift + пробел','Отмечает диапазон в просмотре.')+
 '<h3>Режимы и закупка</h3>'+
 line(tone('tree','tree')+tone('spec','doc')+tone('draw','doc'),'Структура, спецификации и чертежи. Вид чертежей сохраняется при переключении.')+
 line('<span style="color:#d69028;font-size:18px">△</span> Материал','В закупке материал указан не для всех вхождений. Раскройте строку для проверки.')+'</div>')
}
