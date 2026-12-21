// All the checks of the program in one list: they are switched on and off in «Настройки → Проверки».
// look.checks130 = {key:false} keeps only the switched off ones. The full description: docs/CHECKS.md.
// The keys without «dw:» are the checks of the rows of the models (Структура, Вне сборки),
// the keys with «dw:» are the checks of the drawings: excluded71 adds «dw:» for a row of a drawing (it has owners71).
const checks130=[
 ['Структура',[
  ['name','Наименование и имя файла','Текст имени файла после индекса совпадает с наименованием модели'],
  ['mark','Обозначение и имя файла','Обозначение, которое не децимальный номер, совпадает с текстом имени файла'],
  ['idx','Внутренний индекс в имени файла','Индекс есть, он по образцу из «Чтение и выдача» и не повторяется у другого файла'],
  ['dup','Возможные дубли моделей','В одной папке нет «Деталь.m3d» и «Деталь (1).m3d»'],
  ['docs','Нет чертежа','Детали и сборки без чертежа КОМПАС: счётчики внизу таблицы'],
  ['spw','Нет спецификации','Сборки без спецификации: счётчик внизу и режим «Спецификация»'],
  ['link','Связь чертежа с моделью','Прочитанный в «Чертежах» чертёж ссылается на свою модель'],
  ['subasm','Подсборки без компонентов','Окно после открытия проекта со списком пустых подсборок']]],
 ['Чертежи',[
  ['dw:name','Наименование','Совпадает с моделью; пустое поле — замечание'],
  ['dw:mark','Обозначение','Совпадает с моделью (у сборочного чертежа — с «СБ»); пустое поле — замечание'],
  ['dw:mat','Материал','Совпадает с моделью; у сборочного чертежа не проверяется'],
  ['dw:first','Перв. примен.','Поле заполнено'],
  ['dw:tt','Технические требования','Поле заполнено'],
  ['dw:ra','Шероховатость','Есть общий знак, значение и знак в скобках при местных обозначениях; сравнение с «Ra» из настроек'],
  ['dw:link','Связь с моделью','Чертёж однозначно привязан к модели по ссылкам'],
  ['dw:file','Подсветка имени файла','Имя CDW совпадает с именем модели (без «СБ» и «Сборочный чертёж»)']]],
 ['Крепёж и ПКИ',[
  ['matAll','Материал во всех вхождениях','Знак △, если у части вхождений материал не указан']]]
]
const decimalDefault130='^[A-ZА-ЯЁ]{4}\\.\\d{6}\\.\\d{3}(?:-\\d{2})?(?:\\s*СБ)?$'
function off130(key){return look.checks130?.[key]===false}
// The decimal number: an «Обозначение» like this is not compared with the name of the file.
let decimalCache130=null
function decimal130(){
 const source=look.decimal130||decimalDefault130
 if(decimalCache130?.source!==source){
  let re;try{re=new RegExp(source,'iu')}catch{re=new RegExp(decimalDefault130,'iu')}
  decimalCache130={source,re}
 }
 return decimalCache130.re
}
function checksFields130(){
 const group=([title,list])=>'<div class="checks130"><b>'+esc(title)+'</b>'+list.map(([k,name,rule])=>
  '<label class="check130" title="'+esc(rule)+'"><input type="checkbox" data-check130="'+k+'"'+(off130(k)?'':' checked')+'> <span>'+esc(name)+'<small class="muted"> · '+esc(rule)+'</small></span></label>').join('')+'</div>'
 return '<div class="card74"><h4>Какие проверки включены</h4><p class="muted">Выключенная проверка не красит строки и не входит в красные счётчики во всех проектах. Отдельный объект можно убрать из проверок в окне красной кнопки, группу файлов — правилом в «Правила имён» или слоем ниже. Подробно о каждой проверке — docs/CHECKS.md в папке программы и на GitHub.</p>'+
  checks130.map(group).join('')+
  '<label class="set74" title="Регулярное выражение без учёта регистра. Обозначение по этому образцу не сравнивается с именем файла.">Децимальный номер <input id="decimal130" class="edit" style="width:min(420px,100%);font-family:Consolas,monospace" value="'+esc(look.decimal130||decimalDefault130)+'"> <button type="button" id="decimalReset130" title="Вернуть образец по умолчанию">↺</button></label>'+
  '<p class="muted" id="decimalTest130"></p></div>'
}
function bindChecks130(){
 const input=$('decimal130'),note=$('decimalTest130')
 if(!input)return
 const test=()=>{
  try{new RegExp(input.value,'iu');input.setCustomValidity('');note.textContent='АШСД.301234.001 — '+(new RegExp(input.value,'iu').test('АШСД.301234.001')?'децимальный':'не децимальный')}
  catch{input.setCustomValidity('Неверное регулярное выражение');note.textContent='Неверное регулярное выражение — останется прежний образец'}
 }
 input.oninput=test;$('decimalReset130').onclick=()=>{input.value=decimalDefault130;test()};test()
}
function readChecks130(){
 if(!document.querySelector('[data-check130]'))return
 const offs={}
 for(const box of document.querySelectorAll('[data-check130]'))if(!box.checked)offs[box.dataset.check130]=false
 look.checks130=offs
 const v=$('decimal130').value.trim()
 try{new RegExp(v,'iu');look.decimal130=v===decimalDefault130?undefined:v}catch{}
}
