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
function syncSide200(){
$('export').textContent=selected.size?'Экспорт · '+selected.size:'Экспорт'
$('fill').disabled=!selected.size;$('open').disabled=selected.size!==1
$('rows').querySelectorAll('[data-key]').forEach(x=>x.classList.toggle('picked',picked.has(x.dataset.key)))
let n=0
const totals=new Map(),checks=new Map()
for(let i=data.length-1;i>=0;i--){
 const row=data[i],total=(totals.get(row.id)||0)+1,count=(checks.get(row.id)||0)+Number(selected.has(row.id))
 totals.set(row.id,total);checks.set(row.id,count)
 if(row.parent!=null){
  totals.set(row.parent,(totals.get(row.parent)||0)+total)
  checks.set(row.parent,(checks.get(row.parent)||0)+count)
 }
}
for(const tr of $('rows').children){
if(!tr.hasAttribute('data-id'))continue
const id=+tr.dataset.id,on=selected.has(id)
if(!tr.classList.contains('context')){
 n+=on;tr.classList.toggle('sel',on);tr.querySelector('input').checked=on
}
const toggle=tr.querySelector('[data-branch60]'),count=checks.get(id)
if(toggle)toggle.setAttribute('aria-pressed',count===totals.get(id)?'true':count?'mixed':'false')
}
$('all').checked=n>0&&n===shown.length;$('all').indeterminate=n>0&&n<shown.length
$('status').textContent=picked.size?'Ячеек '+picked.size:'Строк '+selected.size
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
 line(icon('tree')+badge64('root'),'Главная сборка. Линии слева показывают, куда входит каждый компонент.','','background:var(--ui-root);color:var(--assembly-root-ink64)')+
 line(icon('tree')+badge64('sub'),'Подсборка. Стрелка раскрывает или сворачивает ветку.','','background:var(--ui-sub);color:var(--assembly-sub-ink64)')+
 line('└─ '+icon('tree')+badge64('sub'),'Другой фон отмечает вложенность на втором уровне и глубже.','','background:var(--ui-deep);color:var(--assembly-deep-ink64)')+
 line(typeIcon200('sub'),'Значок перед обозначением показывает тип объекта и открывает его граф: свойства, связи и состав. <span class="typeIcons200">'+['sub','part','fastener','bought','other','virtual','spec','draw'].map(k=>'<span class="typeIcon200" data-type200="'+k+'">'+typeIcon200(k)+graphTypes200[k]+'</span>').join('')+'</span>Карточка объекта: правая кнопка мыши. Файл открывается из столбца «Документы».')+
 line(badge64('part')+badge64('bought'),'Деталь и покупное комплектующее изделие (ПКИ).')+
 line(badge64('fastener')+badge64('spec'),'Крепёж и спецификация. Подписи и цвета меняются в настройках.')+
 '<h3>Обозначение и имя файла</h3>'+
 line('<span>'+pairText80('Крышка верхняя','Крышка нижняя')[0]+'</span>','Наименование не совпадает с именем файла, отличие подсвечено. Исправить можно в окне красной кнопки. Двойной щелчок по тексту открывает правку.')+
 line('<span>'+pairText80('Крышка','Крышкаа')[0]+'</span>','Черта отмечает место, где в другой строке есть лишние буквы.')+
 line('<span>'+modes80(ownerModes80.slice(0,2),'idx')+'</span>','Режим столбца под его заголовком. Подсвечен текущий. В узком столбце виден только он, щелчок включает следующий.')+
 line('Заголовок',(foldButtons107[foldButton107()][1]?foldButtons107[foldButton107()][1]+' сворачивает столбец или строку. ':'')+'Щелчок по узкой полоске раскрывает столбец. '+(foldButton107()==='right'?'Ctrl + ':'')+'ПКМ открывает меню столбца: режим, сортировка, фильтр, ширина и выбор столбцов.')+
 line('Расхождение','Красная полоса отмечает ячейки с расхождением. «Замечания» → «Показать в таблице» оставит только такие строки. ПКМ переносит названия из файлов или из КОМПАСа.','nameMismatch')+
 line('Имя файла','Столбец без расширения. Щелчок по заголовку скрывает или возвращает индекс.')+
 '<h3>Состояние и выбор</h3>'+
 line('⊘ '+badge64('part'),'Компонент исключён в КОМПАСе. Его ветка пропускается в закупке и Excel.','dim')+
 line('↳　Родитель','Строка вне отбора показывает путь к совпадению. Её можно править, но в общий выбор она не входит.')+
 line('☑　Строка','Отмеченная строка. Стрелки переходят по строкам, пробел ставит отметку.','','background:var(--ui-sel)')+
 line('Рамка ячейки','Ячейка выделена для работы с её содержимым или заливкой.','keySelect')+
 line('Правка','Свойство изменено в таблице. Для записи в модель нажмите «Записать».','keyChange')+
 line('Заливка','Цвет, заданный вручную, виден только вам. Цифры 2…0 красят выделенное, 1 снимает заливку. Цвет модели задаётся отдельно.','','background:#c9d7ff;color:#162f46')+
 line('Дата изменения','Время последнего сохранения файла модели. Чтобы получить свежие даты, нажмите «Обновить».')+
 '<h3>Документы</h3>'+
 line('<span style="color:var(--doc-model);display:flex">'+icon('box')+'</span><span style="color:var(--doc-drawing);display:flex">'+icon('doc')+'</span><span style="color:var(--doc-pdf)">А3 (2)</span>','Модель, чертёж и PDF. Рядом с PDF указаны формат и число листов. Щелчок открывает файл, бледный значок означает, что файла нет.')+
 line('—','Нет значения или связанного документа.')+
 '<h3>Чертежи</h3>'+
 line('Жёлтая строка','Есть несохранённые правки чертежа.','','background:linear-gradient(#ecac2833,#ecac2833),var(--ui-surface);box-shadow:inset 4px 0 #e9aa31')+
 line('Зелёная строка','Чертёж записан в этом сеансе.','','background:linear-gradient(#35ae7629,#35ae7629),var(--ui-surface);box-shadow:inset 4px 0 #35ae76')+
 line('<span>'+pairText80('Крышка верхняя','Крышка нижняя')[1]+'</span>','Подсвеченное в поле чертежа отличается от модели. Значение модели стоит под ним, ровно строка под строкой. Подпись или значение со стрелкой ставит этот вариант в чертёж.')+
 line('<span class="count85">2</span>','Число замечаний к детали или чертежу. Галочка — исправлено, но ещё не применено. Щелчок открывает окно, где их можно исправить.')+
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
