// Snapshots of the button layout: built-in ones and those saved in look.barShots75.
function builtinBars75(){
 const base={heights:[56,40,40],hidden:[],extra:[false,false,false],left73:[],right73:[]}
 const modes=['tree','specTab','drawingTab','fast','pki','other33']
 const at=(id,side,alt)=>({snap74:{id,side,...(alt?{alt}:{})}})
 // Blocks that replace each other between the modes have one length, so nothing moves on switching.
 return [{name:'Моя расстановка',hint:'Режимы по центру, поиск справа, экспорт слева внизу',bars:{...base,rows:[
  [{ids:modes,x:.48081,...at('dwOnly','right','nameCheck')},
   {ids:['dwGrouping','dwReplace49'],w:112,x:.8746,...at('search73','before')},
   {ids:['excel'],w:112,x:.8746,...at('search73','before')},
   {ids:['search73'],x:1}],
  [{ids:['otherTab'],x:.32672,...at('tree','left')},
   {ids:['read','update'],x:.4,...at('otherTab','after')},
   {ids:['dwRevert72','dwFill33'],x:1},
   {ids:['dwCloseDocs','dwRead','dwFill','dwSave'],x:1},
   {ids:['status','fill','more'],x:1},
   {ids:['reset','historyBtn','undo','review'],x:1}],
  [{ids:['quick42','water42','formats42'],x:0},
   {ids:['clear','dwClear'],x:.12059,...at('quick42','after')},
   {ids:['flat','owner44','dwOwners','fold','dwFoldAll'],w:389,x:.45496},
   {ids:['dwOnly','dwEditedOnly'],w:323,x:.61637,...at('flat','after')},
   {ids:['nameCheck','repair45'],w:323,x:.61637,...at('flat','after')},
   {ids:['preview55','place72'],x:1}],
  [],[],[]]}},
 {name:'Вариант Claude',hint:'Режимы, чтение и отбор слева, запись и экспорт справа',bars:{...base,rows:[
  [{ids:[...modes,'otherTab'],x:0},
   {ids:['search73'],x:.95,...at('preview55','before')},
   {ids:['preview55','place72'],x:1}],
  [{ids:['read','update','repair45'],x:0},
   {ids:['status','fill','more'],x:.3,...at('read','after')},
   {ids:['dwRead','dwFill','dwCloseDocs'],x:0},
   {ids:['dwGrouping','dwReplace49','dwFill33'],x:.3,...at('dwRead','after')},
   {ids:['reset','historyBtn','undo','review'],x:1},
   {ids:['dwRevert72','dwSave'],x:1}],
  [{ids:['flat','owner44','dwOwners','fold','dwFoldAll','clear','dwClear'],x:0},
   {ids:['nameCheck'],x:.4,...at('flat','after')},
   {ids:['dwOnly','dwEditedOnly'],x:.4,...at('flat','after')},
   {ids:['excel','quick42','water42','formats42'],x:1}],
  [],[],[]]}}]
}
function barsPanel75(){
 return '<section id="bars75" hidden>'+card74('Снимки расстановки','<p class="muted">Снимок хранит места, длину и порядок кнопок, скрытые кнопки, разделители и высоту полос. Применяется сразу, во всех вкладках.</p><div id="shots75"></div>')+
  card74('Сохранить текущую расстановку','<div class="saveShot75"><input type="text" id="shotName75" maxlength="40" placeholder="Название снимка" aria-label="Название снимка"><button type="button" id="saveShot75">Сохранить снимок</button></div><p class="muted" id="shotNote75" role="status">Снимок с тем же названием будет перезаписан.</p>')+
  card74('Как двигать кнопки','<p class="muted">Блок переносится за точки слева, кнопка — за саму кнопку. Потяните за левый или правый край блока, чтобы изменить его длину: кнопки растянутся или сожмутся. Двойной щелчок по краю возвращает обычную длину. С клавишей Alt привязка отключена.</p>')+'</section>'
}
function bindBars75(){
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
