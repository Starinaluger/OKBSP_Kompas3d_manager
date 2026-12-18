const profiles35={metal:'Металлы и крепёж',other:'Неметаллы',glass:'Оптика и кристаллы'}
function paintingTab35(){
 let panel=$('painting35'),dialog=$('dlg'),form=$('form'),submit=form.onsubmit,original=null,loading=false
 const pct=['Общий свет','Диффузия','Зеркальность','Блеск','Излучение','Прозрачность']
 const toRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
 const pad=v=>Number(v).toString(16).padStart(2,'0')
 function paint(p){
  let rules=p.rules.map((r,i)=>{
   let opts=Object.entries(profiles35).map(([v,n])=>'<option value="'+v+'" '+(r.profile===v?'selected':'')+'>'+n+'</option>').join('')
   return '<div class="rule35" data-num="'+i+'"><span>'+esc(r.name)+'</span><input type="color" aria-label="Цвет" value="'+esc(r.hex)+'">'+toRgb(r.hex).map((v,j)=>'<input aria-label="'+'RGB'[j]+'" type="number" step="1" min="0" max="255" required value="'+v+'">').join('')+'<input type="text" aria-label="HEX" maxlength="7" pattern="#?[a-fA-F0-9]{6}" required value="'+esc(r.hex)+'"><select aria-label="Группа свойств">'+opts+'</select></div>'
  })
  panel.innerHTML='<p class="muted">Общая палитра рядом с программой. Изменения увидят все пользователи после синхронизации.</p><h3>Оптические свойства, %</h3><div class="profile35"><b>Группа</b>'+pct.map(t=>'<b>'+t+'</b>').join('')+'</div>'+
  Object.entries(profiles35).map(([v,n])=>'<div class="profile35" data-profile="'+v+'"><span>'+n+'</span>'+p.profiles[v].map((x,i)=>'<input type="number" min="0" max="100" step="1" required aria-label="'+pct[i]+'" value="'+x+'">').join('')+'</div>').join('')+
  '<h3>Палитра материалов</h3><div class="rule35"><b>Категория</b><b>Цвет</b><b>R</b><b>G</b><b>B</b><b>HEX</b><b>Группа свойств</b></div><div class="scroll35">'+rules.join('')+'</div>'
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
 panel.addEventListener('invalid',()=>{if(panel.hidden)$('paintingTab').click()},true)
}

function advanced33(){
 let opt=(list,chosen)=>Object.entries(list).map(([v,n])=>'<option value="'+esc(v)+'" '+(chosen===v?'selected':'')+'>'+esc(n)+'</option>').join('')
 return '<section hidden id="advanced33"><label>Чертежи · Файл <select id="file70">'+fileModes70.map(([k,label])=>'<option value="'+k+'" '+(k===(look.drawFull70?'full':look.drawDecimal69?'decimal':'internal')?'selected':'')+'>'+label+'</option>').join('')+'</select></label>'+formatPanel46()+'<div class="tools33"><label>Сравнивать Ra с <input type="text" id="ra33" list="raValues" placeholder="Например 3,2" value="'+esc(look.ra??'3,2')+'"></label><datalist id="raValues">'+['0,4','0,8','1,6','3,2','6,3','12,5'].map(x=>'<option>'+x+'</option>').join('')+'</datalist></div><label class="option"><input type="checkbox" id="diffRa" '+(look.diffRa===true?'checked':'')+'> Значок ≠ при отличии Ra от выбранного значения</label><label class="option"><input id="pdfSheets" type="checkbox" '+(look.pdfSheets===false?'':'checked')+'> Писать форматы в PDF · столбец «Чертёж»</label><div class="tools33"><label>Расположение <select id="align38">'+opt({left:'Всё слева',right:'Всё справа'},look.align38||'left')+'</select></label><label><input id="hidePki38" type="checkbox" '+(look.hidePki38?'checked':'')+'> Скрыть «ПКИ»</label><label><input id="hideOther38" type="checkbox" '+(look.hideOther38?'checked':'')+'> Скрыть «Прочие»</label></div><h3>Предпросмотр моделей</h3><div class="tools33"><label>Источник <select id="geo36">'+opt({thumb:'Миниатюра',draw:'Отрисовка линиями'},look.geo36?'draw':'thumb')+'</select></label><label>По умолчанию <select id="side36">'+opt(Object.fromEntries(['auto',sideChoice39(),...views36].map(v=>[v,viewTitle39(v)])),sideChoice39())+'</select></label></div><label class="option"><input id="pair41" type="checkbox" '+(look.pair41===false?'':'checked')+'> Вторая проекция в режиме линий</label><label class="option"><input id="dock36" type="checkbox" '+(look.dock36?'checked':'')+'> Панель предпросмотра</label><label>Сторона панели <select id="panelSide42">'+opt({left:'Слева',right:'Справа'},panelSide42())+'</select></label><label class="option"><input type="checkbox" id="hoverPdf" '+(look.hoverPdf?'checked':'')+'> PDF, если есть</label><p class="muted">При наличии PDF он показывается первым. Авто использует первый пользовательский вид модели. Shift + колесо меняет масштаб изображения. Для других исполнений остаётся встроенная миниатюра. ПКМ по панели или столбцу меняет вид.</p><h3>Предпросмотр при наведении</h3><div class="tools33"><label><input id="hover3" type="checkbox" '+(look.hover3?'checked':'')+'> Включить во всех режимах</label><select id="hoverCol">'+opt(Object.fromEntries(Object.entries(cols).map(([k,v])=>[k,v[0]])),look.hoverCol||'idx')+'</select></div><p class="muted">Общие правила для всех режимов. Если столбца нет, наведите на файл или наименование. ПКМ по миниатюре переключает вид.</p><div class="tools33"><label>Вид <select id="thumbStyle">'+opt({normal:'Исходный',edge:'Контрастные линии'},look.thumbStyle||'normal')+'</select></label><label>Высота строки <input type="number" min="22" max="140" id="rowH" value="'+(look.rowH||32)+'"></label></div></section><section id="rules33" hidden><p>Если в имени файла встречается указанный текст, пропускать выбранные проверки. Регистр не учитывается.</p><div id="ruleList"></div><button type="button" id="addRule">+ Правило</button></section>'
}
const ruleTitles={idx:'Индекс',name:'Имя',mark:'Обозначение',mat:'Материал',first:'Перв. примен.',tt:'ТТ',ra:'Ra',dup:'Дубли'}
const checks71={...ruleTitles,docs:'Нет чертежа',spw:'Нет спецификации'}
function addRule33(rule={}){
 $('ruleList').insertAdjacentHTML('beforeend','<div class="rule33"><div class="tools33"><input class="edit" placeholder="[Категория]" value="'+esc(rule.text||'')+'"><button type="button" title="Удалить правило">×</button></div><div class="tools33">'+Object.entries(ruleTitles).map(([k,n])=>'<label><input type="checkbox" value="'+k+'" '+(rule[k]?'checked':'')+'> '+n+'</label>').join('')+'</div></div>')
 let row=$('ruleList').lastElementChild
 row.querySelector('button').onclick=()=>row.remove()
}
function rules33(){return look.rules33??[{text:'[ПРОЧИЕ]',idx:true}]}
function ignored33(r,k){
 if(excluded71(r,k))return true
 let file=String(r?.filename||r?.file||'').split(/[\\/]/).pop().toLowerCase()
 return rules33().some(rule=>rule[k]&&file.includes(rule.text.toLowerCase()))
}
function read33(){
 look.layerRules71=Object.fromEntries(Object.keys(checks71).map(k=>[k,parseLayers71($('layer71_'+k).value)]))
 look.layerRules71.fileNames=parseLayers71($('names72').value)
 queueMicrotask(()=>loadLayers71(snapshot))
 look.drawFull70=$('file70').value==='full'
 look.drawDecimal69=$('file70').value==='decimal'
 if(drawingsOpen)requestAnimationFrame(()=>$('dwHead').refreshFile70?.())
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
 look.panelSide42=$('panelSide42').value;cancel33()
 if((look.hidePki38&&buy==='ПКИ')||(look.hideOther38&&buy==='Прочие'))buy=''
 gridSide38()
 if(moveTable)setTimeout(()=>gridSide38(true),0)
 look.geo36=$('geo36').value==='draw'
 if(sideChoice39()!==$('side36').value||look.geo36!==previous36||$('pair41').checked!==(look.pair41!==false)||$('thumbStyle').value!==look.thumbStyle&&!!look.thumbStyle)overrides36.clear()
 look.pair41=$('pair41').checked
 look.orientation39=$('side36').value
 if(views36.includes(look.orientation39))look.side36=look.orientation39
 for(let id of ['hoverCol','thumbStyle'])look[id]=$(id).value
 setTimeout(refresh36,0)
 look.ra=$('ra33').value.trim();delete look.glass;look.rowH=Number($('rowH').value||32)
 pdf33Settings();height33();setTimeout(()=>{if(drawingsOpen)rebuild33?.()},0)
}
let rebuild33=null,wheelSave33
function height33(){
 document.body.style.setProperty('--row33',(look.rowH||32)+'px')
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
 let k=e.target.closest('.dwGrid')?'dwRow38':'rowH'
 let delta=Math.sign(e.deltaY||e.deltaX)
 look[k]=Math.min(200,Math.max(22,(look[k]||(k==='dwRow38'?92:32))-delta*6))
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
function raCell35(r){
 let a=rough33(r),why=ignored33(r,'ra')?'':a.tip
 let t=[excluded71(r,'ra')?'Не проверялось':why||a.text,a.detail,r.lock,'ПКМ · Выбрать Ra, Rz или знак'].filter(Boolean).join('\n')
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
  render();$('msg').textContent='Подготовлено моделей · '+edits.length+' · Нажмите «Применить изменения»'
 },'Внести в таблицу')
 $('scope33').value=scope
 function partKey(r){return (r.file||r.uid)+'/'+(r.emb||0)}
 function tally(){
  let n=plans.filter(x=>!x.reason&&!skip.has(x.key)).length
  $('stat33').textContent='К изменению · '+n+' из '+plans.length+'  ·  Сохранение через «Применить изменения»'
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
let dragTab33,dragSpec33
$('projects').ondragstart=e=>{let b=e.target.closest('.project')?.querySelector('[data-proj]');if(!b)return;dragTab33=b.dataset.proj;e.dataTransfer.setData('text/plain',dragTab33)}
$('projects').ondragover=e=>{if(dragTab33)e.preventDefault()}
$('projects').ondragend=()=>dragTab33=null
$('projects').ondrop=e=>{
 let id=e.target.closest('.project')?.querySelector('[data-proj]')?.dataset.proj
 if(!id||!dragTab33)return
 e.preventDefault()
 let ids=[...tabs.keys()],to=ids.indexOf(id)
 ids.splice(ids.indexOf(dragTab33),1);ids.splice(to,0,dragTab33)
 for(let k of ids){let s=tabs.get(k);tabs.delete(k);tabs.set(k,s)}
 look.tabOrder=ids;dragTab33=null;savePrefs();paintTabs()
}
const specTitles33=['Документ','Тип','Обозначение сборки','Вхождение','PDF','Предпросмотр']
function specCols33(){
 const ids=look.specCols||[0,1,2,3,4]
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
  for(const row of liveRows){
   const cell=row.cells[index+1]
   if(!cell)continue
   const padding=key===0?44+14*Number(row.dataset.depth||0):key===4?36:20
   measured=Math.max(measured,measure(cell.textContent.trim())+padding)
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
 return key?'<button class="plain pdf" data-pdf33="'+esc(key)+'" title="'+esc(snapshot.files[key])+'">'+icon('doc')+esc(formats?pdf33Title(key):'PDF')+'</button>':'—'
}
document.addEventListener('click',e=>{
 let link=e.target.closest('[data-pdf33]')
 if(link){e.stopPropagation();openFile(link.dataset.pdf33)}
},true)
function style33(){
 height33();savePrefs()
}
