// All the checks of the program in one list: they are switched on and off in «Настройки → Проверки».
// look.checks130 = {key:false} keeps only the switched off ones. The full description: docs/CHECKS.md.
// The keys without «dw:» are the checks of the rows of the models (Структура, Вне сборки),
// the keys with «dw:» are the checks of the drawings: excluded71 adds «dw:» for a row of a drawing (it has owners71).
const checks130=[
 ['Структура',[
  ['name','Наименование и имя файла','Текст имени файла после индекса совпадает с наименованием модели'],
  ['mark','Обозначение и имя файла','Обозначение, которое не децимальный номер, совпадает с текстом имени файла'],
  ['idx','Внутренний индекс в имени файла','Индекс есть, он по образцу из «Чтение и выдача» и не повторяется у другого файла'],
  ['src','Вписанное в сборке вместо модели','Наименование и обозначение компонента берутся из файла модели. Замечание, если текст другой или пустой; на листе СП в красной рамке все ячейки без связи, как в КОМПАСе'],
  ['dup','Возможные дубли моделей','В одной папке нет «Деталь.m3d» и «Деталь (1).m3d»'],
  ['docs','Нет чертежа','Детали и сборки без чертежа КОМПАС: счётчики между половинами'],
  ['spw','Нет спецификации','Сборки без спецификации: счётчик «Без спецификации» и режим «Спецификация»'],
  ['link','Связь чертежа с моделью','Прочитанный в «Чертежах» чертёж ссылается на свою модель'],
  ['subasm','Подсборки без компонентов','Окно после открытия проекта со списком пустых подсборок']]],
 ['Чертежи',[
  ['dw:name','Наименование','Совпадает с моделью; пустое поле — замечание'],
  ['dw:mark','Обозначение','Совпадает с моделью (у сборочного чертежа — с «СБ»); пустое поле — замечание'],
  ['dw:mat','Материал','Совпадает с моделью; у сборочного чертежа не проверяется'],
  ['dw:first','Перв. примен.','Поле заполнено'],
  ['dw:code','Код проекта','Вписан, если он есть у большинства чертежей проекта, и написан так же. Видно на листах «Просмотра»'],
  ['dw:tt','Технические требования','Поле заполнено'],
  ['dw:ra','Шероховатость','Есть общий знак, значение и знак в скобках при местных обозначениях; сравнение с «Ra» из настроек'],
  ['dw:link','Связь с моделью','Чертёж однозначно привязан к модели по ссылкам'],
  ['dw:pos','Номера виртуальных позиций','Номер виртуальной позиции сборки (провод, клей…) есть на выноске, вписанной вручную'],
  ['dw:file','Подсветка имени файла','Имя CDW совпадает с именем модели (без «СБ» и «Сборочный чертёж»)']]],
 ['Крепёж и ПКИ',[
  ['matAll','Материал во всех вхождениях','Знак △, если у части вхождений материал не указан']]]
]
function off130(key){return look.checks130?.[key]===false}
// The decimal number is set by examples, as the internal indexes are: «АШСД.301234.001» means
// 4 letters, a dot, 6 digits, a dot, 3 digits. An «Обозначение» like this is not compared with the name of the file.
// look.decimal130 = {examples, anyLetters, exec, sb}.
const decimalDefault130={examples:'АШСД.301234.001',anyLetters:true,exec:true,sb:true}
function decimalLook130(){const v=look.decimal130;return {...decimalDefault130,...(v&&typeof v==='object'?v:{})}}
// One example as runs: letters, digits and the signs between them. The tail «-01» and «СБ» are options, not the shape.
function decimalRuns130(line){
 const value=line.trim().replace(/\.(?:a3d|m3d|cdw|spw)$/iu,'').replace(/\s*СБ$/iu,'').replace(/-\d{2}$/u,'')
 return value?value.match(/\p{L}+|\d+|[^\p{L}\d]/gu):null
}
function decimalWords130(runs){
 const n=(k,one,few,many)=>k%10===1&&k%100!==11?one:k%10>=2&&k%10<=4&&(k%100<10||k%100>=20)?few:many
 return runs.map(r=>/^\p{L}/u.test(r)?r.length+' '+n(r.length,'буква','буквы','букв'):/^\d/.test(r)?r.length+' '+n(r.length,'цифра','цифры','цифр'):r==='.'?'точка':r==='-'?'дефис':r===' '?'пробел':'«'+r+'»').join(' · ')
}
let decimalCache130=null
function decimalRules130(set=decimalLook130()){
 const key=JSON.stringify(set)
 if(decimalCache130?.key===key)return decimalCache130.rules
 const rules=[]
 for(const line of String(set.examples||'').split(/\r?\n/)){
  const runs=decimalRuns130(line)
  if(!runs)continue
  const body=runs.map(r=>/^\p{L}/u.test(r)?(set.anyLetters?'\\p{L}{'+r.length+'}':r.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')):/^\d/.test(r)?'[0-9]{'+r.length+'}':r===' '?'\\s+':r.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&')).join('')
  // A sign that the RegExp does not take leaves out only its own example.
  try{rules.push({re:new RegExp('^'+body+(set.exec?'(?:-[0-9]{2})?':'')+(set.sb?'(?:\\s*СБ)?':'')+'$','iu'),words:decimalWords130(runs)})}catch{}
 }
 decimalCache130={key,rules}
 return rules
}
// «АШСД.741314.011 граф»: the number is right, the rest is a text typed after it. {code, rest}, or null when there is nothing after it.
function decimalRest130(mark){
 const text=String(mark||'').trim()
 for(const m of [...text.matchAll(/[\s_,;]+/gu)].reverse()){
  const code=text.slice(0,m.index),rest=text.slice(m.index+m[0].length)
  if(rest&&decimal130().test(code)&&!decimal130().test(text))return {code,rest}
 }
 return null
}
// Has the same face as a RegExp for compareNames: decimal130().test(mark).
function decimal130(){return {test:mark=>decimalRules130().some(r=>r.re.test(String(mark||'').trim()))}}
function checksFields130(){
 const row=(k,name,rule)=>'<label class="set74"><span>'+esc(name)+'<small>'+esc(rule)+'</small></span><input type="checkbox" data-check130="'+k+'"'+(off130(k)?'':' checked')+'></label>'
 const group=([title,list])=>'<div class="group130">'+esc(title)+'</div>'+list.map(x=>row(...x)).join('')
 const d=decimalLook130(),box=(id,on,name,hint)=>'<label class="set74"><span>'+name+'<small>'+hint+'</small></span><input type="checkbox" id="'+id+'"'+(on?' checked':'')+'></label>'
 return '<div class="card74"><h4>Какие проверки включены</h4><p class="muted">Выключенная проверка не красит строки и не входит в красные счётчики во всех проектах. Один объект можно убрать из проверок в окне красной кнопки, группу файлов — в «Правилах имён» или слоем ниже. Подробно о каждой проверке — docs/CHECKS.md.</p>'+
  checks130.map(group).join('')+'<div class="actions74">'+offButton200()+'</div></div>'+
  '<div class="card74"><h4>Децимальный номер</h4><p class="muted">Обозначение, похожее на децимальный номер, не сравнивается с именем файла. Впишите один или несколько своих номеров — программа сама поймёт, сколько в них букв и цифр и какие знаки между ними.</p>'+
  '<label for="decimalExamples130">Примеры номеров, по одному в строке</label><textarea id="decimalExamples130" class="edit" rows="3" spellcheck="false" placeholder="АШСД.301234.001">'+esc(d.examples)+'</textarea>'+
  '<div class="demo77" id="decimalShape130"></div>'+
  box('decimalAny130',d.anyLetters,'Буквы в начале любые','Иначе — только такие, как в примерах')+
  box('decimalExec130',d.exec,'Может кончаться исполнением','-01, -02…')+
  box('decimalSb130',d.sb,'Может кончаться на «СБ»','АШСД.301234.001 СБ')+
  '<label class="set74"><span>Проверить обозначение<small id="decimalVerdict130"></small></span><input id="decimalTry130" class="edit" placeholder="Впишите обозначение" value="АШСД.301234.001-01"></label></div>'
}function decimalForm130(){return {examples:$('decimalExamples130').value.trim(),anyLetters:$('decimalAny130').checked,exec:$('decimalExec130').checked,sb:$('decimalSb130').checked}}
function bindChecks130(){
 if(!$('decimalExamples130'))return
 const show=()=>{
  const rules=decimalRules130(decimalForm130()),v=$('decimalTry130').value.trim()
  $('decimalShape130').innerHTML=rules.length?rules.map(r=>'<div>→ '+esc(r.words)+'</div>').join(''):'<div>→ впишите хотя бы один пример</div>'
  const ok=!!v&&rules.some(r=>r.re.test(v))
  $('decimalVerdict130').className=v?(ok?'good130':'bad130'):'muted'
  $('decimalVerdict130').textContent=v?(ok?'✓ децимальный номер':'✗ не децимальный — сравнивается с именем файла'):''
 }
 for(const id of ['decimalExamples130','decimalTry130'])$(id).oninput=show
 for(const id of ['decimalAny130','decimalExec130','decimalSb130'])$(id).onchange=show
 show()
}
function readChecks130(){
 if(!document.querySelector('[data-check130]'))return
 const offs={}
 for(const box of document.querySelectorAll('[data-check130]'))if(!box.checked)offs[box.dataset.check130]=false
 look.checks130=offs
 const d=decimalForm130()
 // Without examples the default stays: the check must not take every «Обозначение» for a number.
 if(!decimalRules130(d).length)d.examples=decimalDefault130.examples
 look.decimal130=JSON.stringify(d)===JSON.stringify(decimalDefault130)?undefined:d
}