// Snapshots of the button layout: built-in ones and those saved in look.barShots75.
function builtinBars75(){
 const base={heights:[56,40,40],hidden:[],extra:[false,false,false],left73:[],right73:[],outside75:true}
 const modes=['folder111','tree','specTab','specEditorTab150','drawingTab','fast','pki','otherTab','other33']
 const at=(id,side,alt)=>({snap74:{id,side,...(alt?{alt}:{})}})
 const table=(side='left')=>({x:.4,...at('@table',side)})
 const after=(id,alt)=>({x:.5,...at(id,'after',alt)})
 // Shared by the layouts placed over the table. The lengths add up to equal rows.
 const view={ids:['flat','owner44','dwOwners','fold','dwFoldAll','layers98'],w:465}
 const checks=[{ids:['nameCheck','excel'],w:323,...after('flat')},{ids:['dwOnly','dwEditedOnly'],w:323,...after('flat')}]
 const changes=[{ids:['status','fill','more'],w:290,...after('nameCheck','dwOnly')},{ids:['dwGrouping','dwReplace49','dwFill33'],w:290,...after('nameCheck','dwOnly')}]
 const sources=place=>[{ids:['read','update'],w:330,...place},{ids:['dwRead','dwFill'],w:330,...place}]
 const apply=place=>[{ids:['reset','undo','review'],w:450,...place},{ids:['dwRevert72','dwSave'],w:450,...place}]
 const rare=(place,w=222)=>[{ids:['repair45','historyBtn'],w,...place},{ids:['dwCloseDocs'],w,...place}]
 const find={ids:['search73']},clear={ids:['clear','dwClear']},preview={ids:['preview55'],x:0}
 const exports=['quick42','water42','step130','formats42','print112']
 // Blocks that replace each other between the modes have one length, so nothing moves on switching.
 return [{name:'Над таблицей',hint:'Поиск, отбор и правка над таблицей, редкие кнопки над предпросмотром',bars:{...base,rows:[
  [preview,{ids:exports,...after('preview55')},{ids:modes,...table()}],
  [...sources({x:0}),{...find,w:420,...table()},{...clear,...after('search73')},...apply(after('clear'))],
  [...rare({x:0}),{...view,...table()},...checks,...changes],
  [],[],[]]}},
 {name:'Поиск сбоку',hint:'Всё для таблицы в одной линии, поиск слева от неё',bars:{...base,rows:[
  [preview,{ids:modes,...table()}],
  [...sources({x:0}),...rare(after('read','dwRead')),...apply(table()),{ids:exports,x:1}],
  [{...find,w:400,x:.1,...at('clear','before')},{...clear,...table('before')},{...view,...table()},...checks,...changes],
  [],[],[]]}},
 {name:'Вкладки у таблицы',hint:'Режимы как вкладки таблицы, над ними отбор и правка',bars:{...base,heights:[40,40,52],rows:[
  [...sources({x:0}),{ids:exports,...table()},...apply({x:1})],
  [{...find,w:400,x:.1,...at('clear','before')},{...clear,...table('before')},{...view,...table()},...checks,...changes],
  [preview,...rare(after('preview55'),250),{ids:modes,...table()}],
  [],[],[]]}},
 {name:'Моя расстановка',hint:'Режимы по центру, поиск справа, экспорт слева внизу',bars:{...base,rows:[
  [{ids:modes,x:.48081,...at('dwOnly','right','nameCheck')},
   {ids:['dwGrouping','dwReplace49'],w:112,x:.8746,...at('search73','before')},
   {ids:['excel'],w:112,x:.8746,...at('search73','before')},
   {ids:['search73'],x:1}],
  [{ids:['read','update'],x:.32672,...at('tree','left')},
   {ids:['dwRevert72','dwFill33'],x:1},
   {ids:['dwCloseDocs','dwRead','dwFill','dwSave'],x:1},
   {ids:['status','fill','more'],x:1},
   {ids:['reset','historyBtn','undo','review'],x:1}],
  [{ids:['quick42','water42','step130','formats42','print112'],x:0},
   {ids:['clear','dwClear'],x:.12059,...at('quick42','after')},
   {ids:['flat','owner44','dwOwners','fold','dwFoldAll','layers98'],w:473,x:.45496},
   {ids:['dwOnly','dwEditedOnly'],w:323,x:.61637,...at('flat','after')},
   {ids:['nameCheck','repair45'],w:323,x:.61637,...at('flat','after')},
   {ids:['preview55'],x:1}],
  [],[],[]]}},
 {name:'Вариант Claude',hint:'Режимы, чтение и отбор слева, запись и экспорт справа',bars:{...base,rows:[
  [{ids:modes,x:0},
   {ids:['search73'],x:.95,...at('preview55','before')},
   {ids:['preview55'],x:1}],
  [{ids:['read','update','repair45'],x:0},
   {ids:['status','fill','more'],x:.3,...at('read','after')},
   {ids:['dwRead','dwFill','dwCloseDocs'],x:0},
   {ids:['dwGrouping','dwReplace49','dwFill33'],x:.3,...at('dwRead','after')},
   {ids:['reset','historyBtn','undo','review'],x:1},
   {ids:['dwRevert72','dwSave'],x:1}],
  [{ids:['flat','owner44','dwOwners','fold','dwFoldAll','layers98','clear','dwClear'],x:0},
   {ids:['nameCheck'],x:.4,...at('flat','after')},
   {ids:['dwOnly','dwEditedOnly'],x:.4,...at('flat','after')},
   {ids:['excel','quick42','water42','step130','formats42','print112'],x:1}],
  [],[],[]]}}]
}
function barsPanel75(){
 return '<section id="bars75" hidden>'+card74('Кнопки таблиц','<label><input type="checkbox" id="split200"> Свои кнопки у каждой половины</label><p class="muted">«Дерево», «Слои», «Расхождения» и команды чертежей стоят в шапке своей таблицы, общие команды — в одной полосе.</p><label><input type="checkbox" id="topOn200"> Одна полоса над половинами</label><p class="muted">Главные команды на виду, редкие под «Ещё». Работает, когда у половин нет своих кнопок. Без галочки возвращаются прежние три полосы, их расстановка сохранена.</p>')+card74('Пространства','<label><input type="checkbox" id="spacesOn200"> Ряд пространств</label><p class="muted">Кнопки с готовыми парами окон над рабочей областью. Без галочки ряда нет, окна и столбцы остаются как на экране, ваши пространства сохраняются.</p>')+card74('Снимки расстановки','<p class="muted">Снимок хранит места, длину и порядок кнопок, скрытые кнопки, разделители и высоту полос. Применяется сразу, во всех вкладках.</p><div id="shots75"></div>')+
  card74('Сохранить текущую расстановку','<div class="saveShot75"><input type="text" id="shotName75" maxlength="40" placeholder="Название снимка" aria-label="Название снимка"><button type="button" id="saveShot75">Сохранить снимок</button></div><p class="muted" id="shotNote75" role="status">Снимок с тем же названием будет перезаписан.</p>')+
  card74('Значки в столбце «Документы»','<p class="muted">Перетащите значки или сдвиньте их стрелками. Меняется сразу. Кнопка СП есть у сборок в «Структуре», выключается в «Слоях».</p><div id="docOrder110"></div>')+
  card74('Как двигать кнопки','<p class="muted">Блок переносится за точки слева, кнопка — за саму кнопку. Потяните за левый или правый край блока, чтобы изменить его длину: кнопки растянутся или сожмутся. Двойной щелчок по краю возвращает обычную длину. Разделитель добавляется по ПКМ на кнопке, его можно перетащить между другими кнопками блока. Блок, привязанный к краю таблицы, следует за ней при изменении ширины предпросмотра. С клавишей Alt привязка отключена.</p>')+'</section>'
}
function bindDocOrder110(){
 const box=$('docOrder110')
 let drag=null
 const signs={model:icon('box'),doc:icon('doc'),spec:'СП',pdf:'PDF'}
 function draw(){
  const order=docOrder110()
  box.innerHTML=order.map((k,i)=>'<div class="chip110" draggable="true" data-doc110="'+k+'"><button type="button" data-step110="-1" aria-label="'+docIcons110[k]+' левее" '+(i?'':'disabled')+'>‹</button><span><b>'+signs[k]+'</b><small>'+docIcons110[k]+'</small></span><button type="button" data-step110="1" aria-label="'+docIcons110[k]+' правее" '+(i<order.length-1?'':'disabled')+'>›</button></div>').join('')
 }
 function move(k,to){
  const order=docOrder110().filter(x=>x!==k)
  order.splice(to,0,k);look.docOrder110=order
  savePrefs();draw();render()
 }
 box.onclick=e=>{
  const step=+e.target.closest('[data-step110]')?.dataset.step110
  if(!step)return
  const k=e.target.closest('[data-doc110]').dataset.doc110
  move(k,docOrder110().indexOf(k)+step)
  box.querySelector('[data-doc110="'+k+'"] [data-step110="'+step+'"]:not(:disabled)')?.focus()
 }
 box.ondragstart=e=>{drag=e.target.closest('[data-doc110]')?.dataset.doc110;e.dataTransfer.setData('text/plain',drag||'')}
 box.ondragover=e=>{if(drag)e.preventDefault()}
 box.ondragend=()=>{drag=null}
 box.ondrop=e=>{
  const over=e.target.closest('[data-doc110]')?.dataset.doc110
  if(!drag||!over)return
  e.preventDefault();const k=drag;drag=null
  if(k!==over)move(k,docOrder110().indexOf(over))
 }
 draw()
}
function bindBars75(){
 bindDocOrder110()
 $('split200').checked=look.split200!==false
 const topOn=()=>{$('topOn200').checked=!look.topOff200;$('topOn200').disabled=look.split200!==false}
 topOn()
 $('split200').onchange=e=>{splitBars200(e.target.checked);topOn()}
 $('topOn200').onchange=e=>topBars200(e.target.checked)
 $('spacesOn200').checked=spacesOn200()
 $('spacesOn200').onchange=e=>switchSpaces200(e.target.checked)
 const api=$('toolbar').layouts75,own=()=>look.barShots75??=[],note=text=>{$('shotNote75').textContent=text}
 let builtin
 function draw(){
  builtin=api.builtin()
  const row=(shot,kind,i)=>'<div class="shot75"><span>'+esc(shot.name)+'<small>'+esc(shot.hint||'Сохранён '+(shot.date||''))+'</small></span>'+(kind==='own'?'<button type="button" data-drop75="'+i+'">Удалить</button>':'')+'<button type="button" data-'+kind+'75="'+i+'">Применить</button></div>'
  $('shots75').innerHTML=builtin.map((s,i)=>row(s,'ready',i)).join('')+own().map((s,i)=>row(s,'own',i)).join('')
 }
 $('shots75').onclick=e=>{
  const d=e.target.closest('button')?.dataset
  if(!d)return
  if(d.drop75!=null){
   const [gone]=own().splice(+d.drop75,1)
   savePrefs();draw();note('Снимок «'+gone.name+'» удалён.')
   return
  }
  const shot=d.ready75!=null?builtin[+d.ready75]:own()[+d.own75]
  api.apply(shot.bars);note('Применён снимок «'+shot.name+'».')
 }
 const save=()=>{
  const name=$('shotName75').value.trim()
  if(!name){note('Введите название снимка.');$('shotName75').focus();return}
  if(builtin.some(s=>s.name.toLowerCase()===name.toLowerCase())){note('Это название занято готовым снимком.');return}
  const shot={name,date:new Date().toLocaleDateString('ru-RU'),bars:api.take()}
  const i=own().findIndex(s=>s.name.toLowerCase()===name.toLowerCase())
  if(i<0)own().push(shot);else own()[i]=shot
  savePrefs();draw();$('shotName75').value='';note('Снимок «'+name+'» сохранён.')
 }
 $('saveShot75').onclick=save
 $('shotName75').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();save()}}
 draw()
}
