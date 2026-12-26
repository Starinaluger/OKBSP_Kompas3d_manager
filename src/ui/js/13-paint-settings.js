const profiles35={metal:'Металлы и крепёж',other:'Неметаллы',glass:'Оптика и кристаллы'}
function paintingTab35(){
 let section=$('painting35'),panel=section.appendChild(document.createElement('div')),dialog=$('dlg'),form=$('form'),submit=form.onsubmit,original=null,loading=false
 const pct=['Общий свет','Диффузия','Зеркальность','Блеск','Излучение','Прозрачность']
 const toRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
 const pad=v=>Number(v).toString(16).padStart(2,'0')
 function paint(p){
  let rules=p.rules.map((r,i)=>{
   let opts=Object.entries(profiles35).map(([v,n])=>'<option value="'+v+'" '+(r.profile===v?'selected':'')+'>'+n+'</option>').join('')
   return '<div class="rule35" data-num="'+i+'"><span>'+esc(r.name)+'</span><input type="color" aria-label="Цвет" value="'+esc(r.hex)+'">'+toRgb(r.hex).map((v,j)=>'<input aria-label="'+'RGB'[j]+'" type="number" step="1" min="0" max="255" required value="'+v+'">').join('')+'<input type="text" aria-label="HEX" maxlength="7" pattern="#?[a-fA-F0-9]{6}" required value="'+esc(r.hex)+'"><select aria-label="Группа свойств">'+opts+'</select></div>'
  })
  panel.innerHTML='<div class="card74"><h4>Оптические свойства, %</h4><p class="muted">Общая палитра рядом с программой. Изменения увидят все пользователи после синхронизации.</p><div class="profile35"><b>Группа</b>'+pct.map(t=>'<b>'+t+'</b>').join('')+'</div>'+
  Object.entries(profiles35).map(([v,n])=>'<div class="profile35" data-profile="'+v+'"><span>'+n+'</span>'+p.profiles[v].map((x,i)=>'<input type="number" min="0" max="100" step="1" required aria-label="'+pct[i]+'" value="'+x+'">').join('')+'</div>').join('')+
  '</div><div class="card74"><h4>Палитра материалов</h4><div class="rule35"><b>Категория</b><b>Цвет</b><b>R</b><b>G</b><b>B</b><b>HEX</b><b>Группа свойств</b></div><div class="scroll35">'+rules.join('')+'</div></div>'
  panel.oninput=e=>{
   let row=e.target.closest('[data-num]')
   if(!row||e.target.matches('select'))return
   let [color,r,g,b,hex]=row.querySelectorAll('input'),rgb=[r,g,b]
   if(e.target===color)hex.value=color.value.toUpperCase()
   else if(e.target===hex){
    if(!hex.validity.valid)return
    color.value='#'+hex.value.replace('#','')
   }else{
    if(!rgb.every(x=>x.validity.valid))return
    color.value='#'+rgb.map(x=>pad(x.value)).join('')
    hex.value=color.value.toUpperCase();return
   }
   toRgb(color.value).forEach((x,i)=>rgb[i].value=x)
  }
 }
 function collect(){
  let p=structuredClone(original)
  for(let row of panel.querySelectorAll('[data-profile]'))p.profiles[row.dataset.profile]=[...row.querySelectorAll('input')].map(t=>+t.value)
  for(let row of panel.querySelectorAll('[data-num]')){
   let r=p.rules[row.dataset.num]
   let h=row.querySelector('input[type=color]').value
   if(h!==r.hex.toLowerCase())r.hex=h.toUpperCase()
   r.profile=row.querySelector('select').value
  }
  return p
 }
 $('paintingTab').addEventListener('click',async()=>{
  if(loading||original)return
  loading=true;panel.textContent='Читаю палитру…'
  try{
   let p=await request('/palette')
   if(!panel.isConnected)return
   paint(p);original=p
  }catch(e){panel.textContent=e.message}
  finally{loading=false}
 })
 form.onsubmit=async e=>{
  e.preventDefault()
  if(original){
   let p=collect()
   if(JSON.stringify(p)!==JSON.stringify(original)){
    $('ok').disabled=true;$('cancel').disabled=true;dialog.oncancel=e=>e.preventDefault()
    panel.inert=true
    try{await request('/savePalette',{before:original,palette:p});original=p}
    catch(err){$('error').textContent=err.message;return}
    finally{panel.inert=false;$('ok').disabled=$('cancel').disabled=false;dialog.oncancel=null}
   }
  }
  submit(e)
 }
 panel.addEventListener('invalid',()=>{if(section.hidden)$('paintingTab').click()},true)
}

function advanced33(){
 let opt=(list,chosen)=>Object.entries(list).map(([v,n])=>'<option value="'+esc(v)+'" '+(chosen===v?'selected':'')+'>'+esc(n)+'</option>').join('')
 const select=(id,html)=>'<select id="'+id+'">'+html+'</select>'
 const files=Object.fromEntries(fileModes70),fileMode=look.drawFull70?'full':look.drawDecimal69?'decimal':'internal'
 return '<section hidden id="advanced33">'+
 card74('Обозначения и файлы',
  setting74('Столбец «Файл» в чертежах',select('file70',opt(files,fileMode)))+
  setting74('Обозначение сборочного чертежа',select('sbSep33',opt({'':'АШСД.09.00.00СБ',' ':'АШСД.09.00.00 СБ','-':'АШСД.09.00.00-СБ','.':'АШСД.09.00.00.СБ'},look.sbSep33??'')),'Разделитель перед «СБ». Обозначение без «СБ» тоже не ошибка')+
  switch74('fullIndex60','Полное имя файла вместо внутреннего индекса',fullFile)+
  switch74('internalName63','Наименование второй строкой',look.internalName63,'В режиме внутреннего индекса')+
  switch74('decimalName63','Наименование второй строкой',look.decimalName63,'В режиме децимального номера')+
  switch74('pdfSheets','Форматы листов в столбце «Чертёж»',look.pdfSheets!==false))+
 card74('Шероховатость',
  setting74('Сравнивать Ra с','<input type="text" id="ra33" list="raValues" placeholder="Например 3,2" value="'+esc(look.ra??'3,2')+'"><datalist id="raValues">'+['0,4','0,8','1,6','3,2','6,3','12,5'].map(x=>'<option>'+x+'</option>').join('')+'</datalist>')+
  switch74('diffRa','Показывать ≠ при отличии от этого значения',look.diffRa===true))+
 card74('Расположение',
  setting74('Таблицы',select('align38',opt({left:'Слева',right:'Справа'},look.align38||'left')))+
  setting74('Высота строки, px','<input type="number" min="22" max="140" id="rowH" value="'+(look.rowH||32)+'">')+
  setting74('Развёрнутая строка в мини-режиме, px','<input type="number" min="22" max="200" id="openH111" value="'+(look.openH111||look.rowH||32)+'">','Сборки и строки, развёрнутые вручную')+
  switch74('asmOpen111','Не сжимать сборки в мини-режиме',look.asmOpen111!==false)+
  switch74('dwMini111','Открывать чертежи в мини-режиме',look.dwOpen111!==true)+
  switch74('dwQuickOn111','Кнопки столбцов над чертежами',look.dwQuickOff111!==true,'Набор кнопок меняется шестерёнкой справа от них')+
 switch74('brackets111','Скобки у галочек в структуре',look.brackets111!==false,'Показывают, где начинается и заканчивается подсборка')+
  switch74('centerSearch65','Поле поиска по центру')+
  switch74('hidePki38','Скрыть кнопку «ПКИ»',look.hidePki38)+
  switch74('hideOther38','Скрыть кнопку «Прочие»',look.hideOther38))+
 card74('Уведомления и советы',
  switch74('toast200','Уведомление Windows, когда запись закончится',!look.toastOff200,'Появляется, если окно менеджера не впереди. Щелчок по нему открывает программу')+
  switch74('sound200','Звук, когда запись закончится',!look.soundOff200,'Разный для «Записано» и «Не записано». Если окно впереди, звучит только после записи дольше 10 секунд')+
  switch74('feed200','Во время записи показывать, что делается',!look.feedOff200,'Список внизу окна: файл, действие, секунды. Его можно перетащить за заголовок, двойной щелчок по заголовку вернёт на место. Щелчок по строке хода вверху тоже показывает и скрывает его')+
  switch74('homeTips200','Советы на «Домой»',!look.homeTipsOff200))+
 card74('Предпросмотр моделей',
  switch74('dock36','Панель предпросмотра',look.dock36)+
  setting74('Источник',select('geo36',opt({thumb:'Миниатюра',draw:'Отрисовка линиями'},look.geo36?'draw':'thumb')))+
  setting74('Вид по умолчанию',select('side36',opt(Object.fromEntries(['auto',sideChoice39(),...views36].map(v=>[v,viewTitle39(v)])),sideChoice39())),'Авто берёт первый пользовательский вид модели')+
  setting74('Стиль миниатюр',select('thumbStyle',opt({normal:'Исходный',edge:'Контрастные линии'},look.thumbStyle||'normal')))+
  switch74('pair41','Вторая проекция в режиме линий',look.pair41!==false)+
  switch74('hoverPdf','Показывать PDF, если он есть',look.hoverPdf)+
  switch74('sharpSpw111','Чёткие листы спецификаций',look.sharpSpw111!==false,'Нужен запущенный КОМПАС')+
  '<p class="muted">Shift + колесо меняет масштаб изображения. ПКМ по панели или столбцу меняет вид. Для других исполнений остаётся встроенная миниатюра.</p>')+
 darkCard200()+
 card74('Предпросмотр при наведении',
  switch74('hover3','Включить во всех режимах',look.hover3)+
  setting74('Столбец',select('hoverCol',opt(Object.fromEntries(Object.entries(cols).map(([k,v])=>[k,v[0]])),look.hoverCol||'idx')),'Если столбца нет, наведите на файл или наименование'))+
 formatPanel46()+'</section><section id="rules33" hidden><div class="card74"><h4>Пропуск проверок по имени файла</h4><p class="muted">Если в имени файла есть указанный текст, выбранные проверки пропускаются. Регистр не учитывается.</p><div id="ruleList"></div><div class="actions74"><button type="button" id="addRule">+ Правило</button></div></div></section>'
}
const ruleTitles={idx:'Индекс',name:'Имя',mark:'Обозначение',mat:'Материал',first:'Перв. примен.',tt:'ТТ',ra:'Ra',dup:'Дубли'}
const checks71={...ruleTitles,docs:'Нет чертежа',spw:'Нет спецификации'}
function addRule33(rule={}){
 $('ruleList').insertAdjacentHTML('beforeend','<div class="rule33"><div class="tools33"><input class="edit" placeholder="[Категория]" value="'+esc(rule.text||'')+'"><button type="button" title="Удалить правило">×</button></div><div class="checks74">'+Object.entries(ruleTitles).map(([k,n])=>'<label><input type="checkbox" value="'+k+'" '+(rule[k]?'checked':'')+'> '+n+'</label>').join('')+'</div></div>')
 let row=$('ruleList').lastElementChild
 row.querySelector('button').onclick=()=>row.remove()
}
function rules33(){return look.rules33??[{text:'[ПРОЧИЕ]',idx:true}]}
function ignored33(r,k){
 if(excluded71(r,k))return true
 if(asmDraw33(r)&&(k==='ra'||k==='mat'))return true
 let file=String(r?.filename||r?.file||'').split(/[\\/]/).pop().toLowerCase()
 return rules33().some(rule=>rule[k]&&file.includes(rule.text.toLowerCase()))
}
function read33(){
 look.layerRules71=Object.fromEntries(Object.keys(checks71).map(k=>[k,parseLayers71($('layer71_'+k).value)]))
 look.layerRules71.fileNames=parseLayers71($('names72').value)
 queueMicrotask(()=>loadLayers71(snapshot))
 darkRead200()
 look.sbSep33=$('sbSep33').value
 look.drawFull70=$('file70').value==='full'
 look.drawDecimal69=$('file70').value==='decimal'
 if(drawShown200())requestAnimationFrame(()=>$('dwHead').refreshFile70?.())
 look.format46={}
 for(let el of document.querySelectorAll('[data-format46]')){
 let a=+el.querySelector('[data-cell60]').value,h=+el.querySelector('[data-head60]').value,wrap=el.querySelector('input').checked
  if(a||h||wrap)look.format46[el.dataset.format46]={a,h,wrap}
 }
 look.internalName63=$('internalName63').checked
 look.decimalName63=$('decimalName63').checked
 setFileMode($('fullIndex60').checked)
 formats46()
 let previous36=look.geo36
 look.rules33=[...$('ruleList').children].map(row=>({text:row.querySelector('.edit').value.trim(),...Object.fromEntries([...row.querySelectorAll('input:checked')].map(e=>[e.value,true]))})).filter(x=>x.text)
 for(let id of ['pdfSheets','diffRa','hoverPdf','hover3','dock36','hidePki38','hideOther38'])look[id]=$(id).checked
 let moveTable=look.align38!==$('align38').value
 look.align38=$('align38').value
 cancel33()
 if((look.hidePki38&&buy==='ПКИ')||(look.hideOther38&&buy==='Прочие'))buy=''
 gridSide38()
 if(moveTable)setTimeout(()=>gridSide38(true),0)
 look.geo36=$('geo36').value==='draw'
 if(sideChoice39()!==$('side36').value||look.geo36!==previous36||$('pair41').checked!==(look.pair41!==false)||$('thumbStyle').value!==look.thumbStyle&&!!look.thumbStyle)overrides36.clear()
 look.pair41=$('pair41').checked
 for(const [id,key] of [['toast200','toastOff200'],['sound200','soundOff200'],['homeTips200','homeTipsOff200'],['feed200','feedOff200']])if($(id).checked)delete look[key];else look[key]=true
 if(homeVisible56)homeTip200(0)
 look.orientation39=$('side36').value
 if(views36.includes(look.orientation39))look.side36=look.orientation39
 for(let id of ['hoverCol','thumbStyle'])look[id]=$(id).value
 setTimeout(refresh36,0)
 look.ra=$('ra33').value.trim();delete look.glass;look.rowH=Number($('rowH').value||32)
 look.openH111=Math.min(200,Math.max(22,Number($('openH111').value||look.rowH)));look.asmOpen111=$('asmOpen111').checked;look.dwOpen111=!$('dwMini111').checked;look.brackets111=$('brackets111').checked;look.dwQuickOff111=!$('dwQuickOn111').checked;drawQuick111();look.sharpSpw111=$('sharpSpw111').checked
 pdf33Settings();height33();setTimeout(()=>{if(drawShown200())rebuild33?.()},0)
}
let rebuild33=null,wheelSave33
function height33(){
 document.body.style.setProperty('--row33',(look.rowH||32)+'px')
 document.body.style.setProperty('--open111',(look.openH111||look.rowH||32)+'px')
 document.body.style.setProperty('--dw-row38',(look.dwRow38||48)+'px')
 document.body.style.setProperty('--dw-thumb38',(look.dwRow38||92)+'px')
 document.body.toggleAttribute('data-dw-height38',!!look.dwRow38)
 document.body.style.setProperty('--dw-editMax38',Math.max(28,(look.dwRow38||92)-18)+'px')
 document.body.dataset.thumb=look.thumbStyle||'normal'
}
height33()
window.addEventListener('wheel',e=>{
 if(e.target.closest('.picture36,#bigThumb,#hover33,.modelThumb'))return
 if(!e.shiftKey||!e.target.closest('.panel,.dwGrid')||$('dlg').open)return
 e.preventDefault();e.stopImmediatePropagation()
 let k=e.target.closest('.dwGrid')?'dwRow38':look.rowsOpen80||specMode||buy?'rowH':'openH111'
 let delta=Math.sign(e.deltaY||e.deltaX)
 look[k]=Math.min(200,Math.max(22,(look[k]||(k==='dwRow38'?92:look.rowH||32))-delta*6))
 height33()
 if(k==='dwRow38'){scheduleTT();$('dwStatus').textContent='Высота строк · '+look[k]+' px'}
 else $('msg').textContent='Высота строк · '+look[k]+' px'
 clearTimeout(wheelSave33);wheelSave33=setTimeout(savePrefs,260)
},{passive:false,capture:true})
function currentRa35(r){
 if(r.draft?.ra){
  let [text,sign,extra,created]=JSON.parse(r.draft.ra)
  return {text,sign,extra,created}
 }
 return r.rough
}
function rough33(r){
 let a=currentRa35(r),m=r.locals35
 if(!a||a.error)return {text:'?',tip:'Не удалось прочитать общий знак шероховатости'}
 let missing=!!m?.count&&!a.extra
 let detail=m?.count?'Местных обозначений · '+m.count+' ('+m.views.join(', ')+')':''
 let tip=missing?'Есть местные обозначения · '+m.count+' · '+(a.created?'нет знака в скобках':'нет общего знака'):!a.created?'Нет общего знака шероховатости':!a.text?'Знак без значения':!m?.complete?'Не все виды проверены':''
 let v=a.text.trim(),num=x=>x.toLowerCase().replace(/^ra\s*/,'').replace(',','.').trim()
 let diff=!tip&&look.diffRa===true&&/^Ra\s*/i.test(v)&&(look.ra??'3,2')&&num(v)!==num(look.ra??'3,2')
 return {missing,detail,text:(v||(a.created?'Знак':'—')),extra:a.extra,tip:tip||(diff?'В чертеже '+v+' · Выбрано Ra '+(look.ra??'3,2'):''),diff}
}
// Roughness right in the window of problems: the values and the signs are buttons.
const roughValues93={Ra:['0,8','1,6','3,2','6,3','12,5','25'],Rz:['10','20','40','80','160','320']}
const roughSigns93=[['Без указания обработки',''],['С удалением материала','<path d="M3.5 11h10"/>'],['Без удаления материала','<circle cx="8.6" cy="12.6" r="3.1"/>']]
function signIcon93(i){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l5.5 9L18 3h4"/>'+roughSigns93[i][1]+'</svg>'}
function roughBlock93(){
 return '<section class="fix87" id="rough93"><h4>Шероховатость<small></small></h4><div class="rough93"><span class="pick93" role="group" aria-label="Параметр">'+Object.keys(roughValues93).map(u=>'<button type="button" data-unit93="'+u+'">'+u+'</button>').join('')+'</span>'+
  '<span class="pick93" data-values93 role="group" aria-label="Значение"></span><input type="text" inputmode="decimal" aria-label="Своё значение" placeholder="Своё"></div>'+
  '<div class="rough93"><span class="pick93" role="group" aria-label="Тип знака">'+roughSigns93.map(([name],i)=>'<button type="button" data-sign93="'+i+'" title="'+name+'" aria-label="'+name+'">'+signIcon93(i)+'</button>').join('')+'</span>'+
  '<button type="button" data-extra93 title="Знак в скобках: на остальных поверхностях по местным обозначениям">'+roughSymbol38+'</button><b class="result93"></b></div></section>'
}
// value() gives the new roughness, the old one when nothing is chosen, or null for a wrong number.
// For another drawing it changes only what has been chosen here.
function bindRough93(box,r){
 const a=currentRa35(r),found=/^(Ra|Rz)\s*(\d[\d.,]*)$/i.exec(a.text.trim())
 let unit=found&&/^rz$/i.test(found[1])?'Rz':'Ra',num=found?found[2].replace('.',','):'',text=a.text,sign=a.sign,extra=a.extra,bad=false
 const touched=new Set(),input=box.querySelector('input')
 const value=(row=r)=>{
  if(bad)return null
  const old=currentRa35(row),next=[touched.has('text')?text:old.text,touched.has('sign')?sign:old.sign,touched.has('extra')?extra:old.extra,true]
  return old.created||next[0]?JSON.stringify(next):row.draft.ra
 }
 const draw=()=>{
  const press=(el,on)=>el.setAttribute('aria-pressed',String(on))
  box.querySelector('[data-values93]').innerHTML=roughValues93[unit].map(v=>'<button type="button" data-value93="'+v+'">'+v+'</button>').join('')
  box.querySelectorAll('[data-value93]').forEach(b=>press(b,b.dataset.value93===num))
  box.querySelectorAll('[data-unit93]').forEach(b=>press(b,b.dataset.unit93===unit))
  box.querySelectorAll('[data-sign93]').forEach(b=>press(b,+b.dataset.sign93===sign))
  const next={...r,draft:{...r.draft,ra:value()||r.draft.ra}},state=rough33(next),toggle=box.querySelector('[data-extra93]'),note=box.querySelector('small')
  press(toggle,!!extra);toggle.classList.toggle('need93',state.missing&&!extra)
  note.textContent=bad?'Проверьте число':state.tip||(value()===r.original.ra?'Без замечаний':'Исправлено');note.classList.toggle('bad',bad||!!state.tip)
  box.querySelector('.result93').innerHTML=text?esc(text)+' '+signIcon93(sign in roughSigns93?sign:0)+(extra?' '+roughSymbol38:''):a.created?'':'Выберите значение'
 }
 const choose=v=>{num=v;bad=!!v&&!(/^\d{1,4}(,\d{1,5})?$/.test(v)&&Number(v.replace(',','.'))>0);if(v)touched.add('text');else touched.delete('text');text=v?unit+' '+v:a.text;$('error').textContent='';draw()}
 box.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.unit93){unit=b.dataset.unit93;choose(num)}
  else if(b.dataset.value93){input.value='';choose(b.dataset.value93)}
  else if(b.dataset.sign93){sign=+b.dataset.sign93;touched.add('sign');draw()}
  else{extra=!extra;touched.add('extra');draw()}
 }
 input.oninput=()=>choose(input.value.trim().replace('.',','))
 if(num&&!roughValues93[unit].includes(num))input.value=num
 draw()
 return {value}
}
function raCell35(r){
 let a=rough33(r),why=roughTip200(r)
 let t=[excluded71(r,'ra')?'Не проверялось':why||a.text,a.detail,r.lock,'Щелчок · Изменить','ПКМ · Подробное окно'].filter(Boolean).join('\n')
 return '<button type="button" class="plain ra35 '+(why?'raWarn ':'')+(r.draft.ra!==r.original.ra?'changed35':'')+'" title="'+esc(t)+'">'+(why?(a.diff?'≠ ':'⚠ '):'')+esc(a.text)+(a.extra?' '+roughSymbol38:'')+'</button>'
}

function suppressed(r){for(let x=r;x;x=data[x.parent])if(x.excluded)return true;return false}
function other33(r){return /\[прочие\]/iu.test((r.filename||'').split(/[\\/]/).pop())}
function duplicates33(){
 let names=new Map(),out=new Map()
 for(let r of data)if(r.file){
  let base=r.filename.toLowerCase().replace(/\s*\(\d+\)(?=\.(?:m3d|a3d)$)/i,'')
  if(!names.has(base))names.set(base,new Set())
  names.get(base).add(r.filename)
 }
 for(let s of names.values())if(s.size>1)for(let f of s)out.set(f,'Возможный дубль · '+[...s].map(x=>x.split('\\').pop()).join(' / '))
 return out
}
function ownerFilter33(){
 let prev=filters.parentName,levels=new Map(),list=data.filter(r=>r.a)
 let text=list.map(r=>{
  let level=(levels.get(r.parent)??-1)+1;levels.set(r.id,level)
  return '<div class="group33"><span title="'+esc(parentLabel(r,true))+'" style="padding-left:'+level*16+'px">'+(level?'└ ':'')+esc([shortIndex(r),r.name].filter(Boolean).join(' · '))+'</span>'+['d','a'].map(k=>'<label><input type="checkbox" value="'+r.id+k+'" '+(!prev||prev.has(r.id+k)?'checked':'')+'></label>').join('')+'</div>'
 }).join('')
 modal('Вхождение','<input class="edit" id="ofind33" placeholder="Поиск сборки"><div class="group33"><button type="button" id="oreset33">Все сборки</button><b>Детали</b><b>Подсборки</b></div><div id="owners33">'+text+'</div><p class="muted">«Детали» включает ПКИ и крепёж непосредственно в этой сборке. Отключение подсборок скрывает их ветви.</p>',()=>{
  let all=[...$('owners33').querySelectorAll('input')],v=new Set(all.filter(t=>t.checked).map(t=>t.value))
  if(v.size===all.length)delete filters.parentName;else filters.parentName=v
  clearSelection();render()
 })
 $('ofind33').oninput=e=>{for(let row of $('owners33').children)row.hidden=!norm(row.textContent).includes(norm(e.target.value))}
 $('oreset33').onclick=()=>{for(let t of $('owners33').querySelectorAll('input'))t.checked=true}
}
function matchOwner33(r,set){
 for(let x=r;x?.parent!=null;x=data[x.parent])if(!set.has(x.parent+(x.a?'a':'d')))return false
 return true
}
function paletteMatch(r,p){
 let material=norm(r.mat),word=s=>s.replace(/[^\p{L}\d]+/gu,' ').trim()
 let by=id=>p.rules.find(a=>a.id===id)
 if(kind(r)==='Крепёж')return by('fast')
 let hits=p.rules.flatMap(a=>a.aliases.filter(x=>word(x)&&(' '+word(material)+' ').includes(' '+word(norm(x))+' ')).map(x=>[a,x.length])).sort((a,b)=>b[1]-a[1])
 if(hits.length&&hits[0][0].id!=='unknownGlass'&&hits[0][0].profile==='glass')return hits[0][0]
 if(kind(r)==='ПКИ')return by('catalog')
 return hits[0]?.[0]
}
function swatch33(hex){
 return /^#[a-f0-9]{6}$/i.test(hex)?'<span class="sample33" style="background:'+hex+'" title="'+hex+'"></span>':'—'
}
function paintDialog(p){
 if(!p.rules.length||p.rules.some(a=>!/^#[a-f0-9]{6}$/i.test(a.hex)||!Array.isArray(a.aliases)||!Array.isArray(p.profiles[a.profile])||p.profiles[a.profile].length!==6||!p.profiles[a.profile].every(n=>Number.isInteger(n)&&n>=0&&n<=100)))throw Error('Проверьте файл Палитра.json')
 let scope=selected.size?'selected':'all',plans=[],skip=new Set(),over=new Map()
 modal('Покрасить по материалу','<div id="paint33"><div class="tools33"><select id="scope33"><option value="all">Вся сборка</option><option value="selected" '+(!selected.size?'disabled':'')+'>Выделенные · '+selected.size+'</option></select>'+['Деталь','ПКИ','Крепёж'].map(k=>'<label><input checked type="checkbox" data-pt="'+k+'"> '+(k==='Деталь'?'Детали':k)+'</label>').join('')+'</div><div class="tools33"><label><input id="repaint33" checked type="checkbox"> Перекрашивать модели</label><label><input id="finish33" checked type="checkbox"> Оптические свойства</label><span>Прозрачность оптики · '+p.profiles.glass[5]+'%</span></div><p class="muted">ПКИ по умолчанию считаются каталожными. Выберите другую категорию вручную при необходимости. Одна строка на файл и исполнение. Погашенные позиции пропускаются.</p><div id="list33"></div><p id="stat33"></p></div>',()=>{
  let edits=plans.filter(x=>!x.reason&&!skip.has(x.key))
  if(!edits.length){$('error').textContent='Нет выбранных изменений';return false}
  saveStep()
  for(let a of edits)for(let r of data)if(a.key===partKey(r)){
   if($('repaint33').checked)r.color=a.rule.hex.toLowerCase()
   if($('finish33').checked)r.finish=a.values
  }
  render();$('msg').textContent='Подготовлено моделей · '+edits.length+' · Нажмите «Записать»'
 },'Внести в таблицу')
 $('scope33').value=scope
 function partKey(r){return (r.file||r.uid)+'/'+(r.emb||0)}
 function tally(){
  let n=plans.filter(x=>!x.reason&&!skip.has(x.key)).length
  $('stat33').textContent='К изменению · '+n+' из '+plans.length+'  ·  Сохранение через «Записать»'
  $('ok').disabled=!n
 }
 function refreshPaint(){
  let types=[...$('paint33').querySelectorAll('[data-pt]:checked')].map(e=>e.dataset.pt)
  let unique=new Map()
  for(let r of data)if(!r.a&&types.includes(kind(r))&&($('scope33').value==='all'||selected.has(r.id))&&!suppressed(r))unique.set(partKey(r),r)
  let dir=root.filename.slice(0,root.filename.lastIndexOf('\\')+1).toLowerCase()
  plans=[...unique].map(([key,r])=>{
   let rule=over.has(key)?p.rules.find(a=>a.id===over.get(key)):paletteMatch(r,p)
   let v=rule?p.profiles[rule.profile].slice():[]
   
   let values=v.join(',')
   let reason=!r.file?'Нет файла':!r.filename.toLowerCase().startsWith(dir)?'Внешний файл':!rule?'Не распознано':(!$('repaint33').checked||rule.hex.toLowerCase()===r.color?.toLowerCase())&&(!$('finish33').checked||r.finish===values)?'Без изменений':''
   return {key,r,rule,reason,values}
  })
  let y=$('list33').scrollTop
  $('list33').innerHTML='<div><b>Модель</b><b>Материал</b><b>Было → станет</b><b>Категория</b></div>'+plans.map(({key,r,rule,reason,values},i)=>'<div><label><input type="checkbox" data-inc="'+i+'" '+(reason?'disabled':skip.has(key)?'':'checked')+'> '+esc(r.name)+'<small>'+esc(shortIndex(r)||r.idx)+'</small></label><span>'+esc(r.mat||'—')+'</span><span title="'+esc($('finish33').checked?'Общий свет, диффузия, зеркальность, блеск, излучение, прозрачность (%) · '+values:'Только цвет')+'">'+swatch33(r.color)+' → '+swatch33($('repaint33').checked?rule?.hex:r.color)+'<small>'+esc(reason)+'</small></span><select data-cat="'+i+'"><option value="">Пропустить</option>'+p.rules.map(a=>'<option value="'+esc(a.id)+'" '+(a===rule?'selected':'')+'>'+esc(a.name)+'</option>').join('')+'</select></div>').join('')
  $('list33').scrollTop=y;tally()
 }
 $('paint33').onchange=e=>{
  let t=e.target,d=t.dataset
  if(d.inc!=null){let k=plans[d.inc].key;t.checked?skip.delete(k):skip.add(k);tally();return}
  if(d.cat!=null)over.set(plans[d.cat].key,t.value)
  refreshPaint()
 }
 refreshPaint()
}

$('paintModels').onclick=()=>task('Читаю палитру…',async()=>paintDialog(await request('/palette')))
// The tabs of the projects move with the mouse: bindTabMove111 in 10-projects.js.
let dragSpec33
const specTitles33=['Документ','Тип','Обозначение сборки','Вхождение','PDF','Предпросмотр','Документы']
function specCols33(){
 if(!look.specDocs77){
  look.specDocs77=true
  if(look.specCols&&!look.specCols.includes(6))look.specCols=look.specCols.flatMap(k=>k===4?[6,4]:[k]),look.specCols.includes(6)||look.specCols.push(6)
 }
 const ids=look.specCols||[0,1,2,3,6,4]
 return !ids.includes(5)&&look.specPreview42!==false&&visibleCols().includes('preview')?[...ids,5]:ids
}
function specWidths36(){
 const cols=specCols33(),panel=$('specPanel'),t=panel.querySelector('table')
 const measure=measureCells(t)
 const liveRows=[...$('specRows').rows]
 const widths=cols.map((key,index)=>{
  if(foldedColumn38('spec',key))return foldWidth38
  if(look.specWidths36?.[key])return look.specWidths36[key]
  let measured=measure(specTitles33[key])+28
  if(key===5)return Math.max(108,measured)
  if(key===6)return Math.max(144,measured)
  if(key===3)measured+=70
  for(const row of liveRows){
   const cell=row.cells[index+1]
   if(!cell)continue
   const padding=key===0?44+14*Number(row.dataset.depth||0):key===4?36:20
   measured=Math.max(measured,measure(cell.querySelector('.ownerCopy70')?.value??cell.textContent.trim())+padding)
  }
  return Math.min([330,130,220,280,230][key],measured)
 })
 widths.unshift(look.specGap42||38);t.style.width=widths.reduce((n,w)=>n+w,0)+'px'
 Array.from(t.querySelector('colgroup').children).forEach((col,i)=>col.style.width=widths[i]+'px')
}
new ResizeObserver(()=>{if($('specPanel').clientWidth)specWidths36()}).observe($('specPanel'))
$('specHeaders').onpointerdown=e=>{
 if(e.button||!e.target.matches('.resize'))return
 e.preventDefault();e.stopPropagation()
 let el=e.target,th=el.parentNode,k=th.dataset.specCol,x=e.clientX,w=th.getBoundingClientRect().width
 let original=Object.fromEntries([...$('specHeaders').cells].map(c=>[c.dataset.specCol,Math.round(c.getBoundingClientRect().width)]))
 const boundary=resizeBoundary42(el,x)
 th.draggable=false
 el.setPointerCapture(e.pointerId)
 el.onpointermove=v=>{
  if(v.clientX===x&&!el.moved36)return
  el.moved36=true
  look.specWidths36={...look.specWidths36,...original,[k]:Math.max(58,Math.round(w+boundary.delta(v.clientX)))}
  specWidths36();boundary.follow()
 }
 el.onlostpointercapture=()=>{
  th.draggable=true;el.onpointermove=null;el.moved36=false;savePrefs()
 }
}
$('specHeaders').ondblclick=e=>{
 if(!e.target.matches('.resize'))return
 if(look.specWidths36)delete look.specWidths36[e.target.parentNode.dataset.specCol]
 specWidths36();savePrefs()
}

function specChoose33(){
 modal('Столбцы спецификаций',specTitles33.map((t,i)=>'<label class="option"><input type="checkbox" class="spCheck" value="'+i+'" '+(specCols33().includes(i)?'checked':'')+(i===0?' disabled':'')+'> '+t+'</label>').join(''),()=>{
  let ids=[...document.querySelectorAll('.spCheck:checked')].map(t=>+t.value)
  look.specPreview42=ids.includes(5)
  look.specCols=[...new Set([...specCols33(),...ids])].filter(i=>ids.includes(i))
  savePrefs();renderSpecs()
 })
}
$('specHeaders').oncontextmenu=e=>{e.preventDefault();specChoose33()}
$('specHeaders').ondragstart=e=>{dragSpec33=+e.target.closest('th').dataset.specCol;e.dataTransfer.setData('text/plain',String(dragSpec33))}
$('specHeaders').ondragover=e=>{if(dragSpec33!=null)e.preventDefault()}
$('specHeaders').ondragend=()=>dragSpec33=null
$('specHeaders').ondrop=e=>{
 if(dragSpec33==null)return
 e.preventDefault();let ids=specCols33().slice(),to=ids.indexOf(+e.target.closest('th').dataset.specCol)
 ids.splice(ids.indexOf(dragSpec33),1);ids.splice(to,0,dragSpec33);dragSpec33=null;look.specCols=ids;savePrefs();renderSpecs()
}
function pdf33Title(key){return look.pdfSheets!==false&&snapshot.pdfFormats?.[key]||'PDF'}
function pdf33Settings(){
 let on=look.pdfSheets!==false
 cols.pdf[0]=on?'Чертёж':'PDF'
 drawTitles.file='Файл'
}
pdf33Settings()
function pdfLink33(key,formats=false){
 return key?'<button class="plain pdf" data-pdf33="'+esc(key)+'" title="'+esc(baseName77(snapshot.files[key]))+'">'+icon('doc')+esc(formats?pdf33Title(key):'PDF')+'</button>':'—'
}
document.addEventListener('click',e=>{
 let link=e.target.closest('[data-pdf33]')
 if(link){e.stopPropagation();openFile(link.dataset.pdf33)}
},true)
function style33(){
 height33();savePrefs()
}
