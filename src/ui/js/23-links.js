// Marks of a row of «Структура»: what has to be checked and what the component is linked with.
// The drawings that have been read in this session, by key.
function drawings88(){
 const view=drawingViews77.get(snapshot.project)
 return new Map((view?.stamp===snapshot.stamp?view.items||[]:[]).map(x=>[x.key,x]))
}
function linkedTo88(item,r){return (item.links||[]).some(x=>x.toLowerCase()===r.filename.toLowerCase())}
function lostDocs88(r,drawn=drawings88()){return r.file&&!unchecked113(r)&&!off130('link')&&!ruleOff190(r,'link')?r.docs.filter(k=>{const item=drawn.get(k);return item&&!item.error&&!skipOn200(k,'link')&&!linkedTo88(item,r)}):[]}
// All the rows of one model, one for each assembly that contains it.
function places88(r){
 const rows=r.file?data.filter(x=>x.file===r.file):[r]
 return [...new Map(rows.filter(x=>x.parent!=null).map(x=>[data[x.parent].file||x.parent,x])).values()]
}
function linkCount88(r){return r.docs.length+(r.spw?.length||0)+r.pdf.length+places88(r).length}
// The problems that a row had before the edits that are not applied yet.
const firstNotes95=new Map()
function fixed95(r){
 const old=initial[r.id],changed=old&&['idx','name','mark'].some(k=>propertyChanged(r,old,k)),note=notes88.get(r.id)
 if(!changed){if(note)firstNotes95.set(r.uid,note);else firstNotes95.delete(r.uid);return null}
 const issue=compareNames(old),was=firstNotes95.get(r.uid)
 return {issue,note:was||''}
}
function marks88(r,drawn){
 const issue=issues80.get(r.id),note=notes88.get(r.id),lost=lostDocs88(r,drawn).length,bad=(issue?.fields.length||0)+Number(!!note)+lost,links=linkCount88(r),fixed=fixed95(r)&&!bad
 // An object out of the checks keeps a grey mark: through it the checks are turned on again.
 const off=unchecked113(r)?'<button type="button" class="plain count85 off113" data-problems88 title="Не проверяется · исключён вручную&#10;Щелчок — включить проверку">⊘</button>':''
 const red=off||(bad||fixed?'<button type="button" class="plain count85" data-problems88 title="'+esc([fixed?'Изменено, но ещё не применено':'',issue?.tip,note,lost?'Нарушена связь чертежа с моделью':'','Щелчок — посмотреть и исправить'].filter(Boolean).join('\n'))+'">'+(bad||'✓')+'</button>':'')
 return '<span class="marks88">'+red+(links?'<button type="button" class="plain count85 good88" data-links88 title="Связей · '+links+'&#10;Щелчок — показать список"><span>'+links+'</span>'+icon('link')+'</button>':'')+'</span>'
}
// The file name is an index and a title. Only the title is compared with the name.
function splitTitle88(stem){
 const code=shortIndex({idx:stem}),title=code?stem.slice(code.length).replace(sepStrip77(),''):stem.replace(/^\[ПРОЧИЕ\]\s*/iu,'')
 return [stem.slice(0,stem.length-title.length),title]
}
// The differences are drawn behind the text of a field, so it can be edited as usual.
function backText97(field,html){field.previousElementSibling.innerHTML=html||''}
// «Было» under a field and the green marks of the new text in it.
function showEdit103(field,was,old){
 const layer=field.parentNode.querySelector('.new97'),pair=edited103(old,field.value)
 was.hidden=field.value===old
 was.innerHTML='Было · '+(pair[0]||'—')
 layer.innerHTML=was.hidden?'':pair[1]
 // The marks stand behind the letters, so a text with other spaces or lines cannot be marked.
 if(layer.textContent!==field.value.trimEnd())layer.innerHTML=''
}
// The tick that takes the object out of all the checks: in the window of the red button and in the card.
function skipBox113(r){return '<label class="option skip113" title="Замечания по этому объекту не показываются: имена, индекс, дубли, чертежи, шероховатость. Действует на этом компьютере"><input type="checkbox" data-skip113 '+(unchecked113(r)?'checked':'')+'> Не проверять этот объект</label>'+ruleBox190(r)}
function bindSkip113(box,r,after){
 const tick=box.querySelector('[data-skip113]')
 if(tick)tick.onchange=()=>{setUnchecked113(r,tick.checked);after?.()}
 // Single checks of the object (44-rules190.js).
 bindRules190(box,r,after)
}
function problems88(r){
 const issue=compareNames(r),note=notes88.get(r.id),lost=lostDocs88(r),own=inProject83(r)
 const fields=!r.file?[]:['name','idx','mark']
 const field=(k,label,sign,tip)=>'<div class="pair80">'+label86(label,sign?k:'',sign,tip)+'<div class="field97"><div class="back97 new97" aria-hidden="true"></div><div class="back97" aria-hidden="true"></div><textarea rows="1" data-field88="'+k+'" aria-label="'+label+'" '+(k==='idx'&&!own?'readonly':'')+'>'+esc(r[k])+'</textarea></div></div><div class="was96" data-was96="'+k+'" hidden></div>'
 const names=fields.length?'<section class="fix87"><h4>Наименование и имя файла<small></small></h4>'+field('mark','Обозн.')+
  field('name','Наим.',own?'↓':'','Назвать файл по этому наименованию')+field('idx','Файл','↑','Взять наименование из имени файла')+'</section>':''
 // «Возможный дубль»: the extra file goes to Trash right here (dupActions33, 12-row-menu.js); a file used in the tree only gets a line.
 const dups=dupActions33(r)
 const info=note?'<section class="fix87"><h4>Проверить</h4><div>'+esc(note)+'</div>'+dups.map(([label,go],i)=>go?'<div class="line"><span class="grow">'+esc(label.replace(/^Дубль в Trash · |…$/g,''))+'</span><button type="button" class="danger" data-dup130="'+i+'" title="Проверить, что ссылок на файл нет, и перенести его в Trash проекта">Удалить дубль…</button></div>':'<div class="muted">'+esc(label.replace(/^Дубль в сборке · /,''))+' · используется в сборке, удалить нельзя</div>').join('')+'</section>':''
 const broken=lost.map(k=>'<section class="fix87"><h4>Связь чертежа<small class="bad">Нарушена</small></h4><div class="line"><span class="grow">'+esc(baseName77(snapshot.files[k]))+'</span><button type="button" data-relink88="'+k+'">Исправить связь…</button></div></section>').join('')
 const off=unchecked113(r)
 modal('Проверка · '+(shortIndex(r)||r.name),'<div id="problems87">'+(off?'<p class="muted">Объект исключён из проверок. Снимите галочку, чтобы снова видеть замечания.</p>':names+info+broken||'<p>Замечаний нет.</p>')+skipBox113(r)+'</div>',fields.length&&!off?()=>{
  try{
   const changes={}
   for(const k of fields){const v=value(k);if(v!==r[k])changes[k]=validateEdit60(r,k,v,false)}
   if(Object.keys(changes).length){applyEdit60([r],changes);$('msg').textContent='Исправлено · нажмите «Применить изменения»'}
  }catch(error){$('error').textContent=error.message;return false}
 }:null,'Внести в таблицу')
 const panel=$('problems87'),input=k=>panel.querySelector('[data-field88="'+k+'"]'),value=k=>input(k).value
 // The window is drawn again: with the checks or without them.
 bindSkip113(panel,r,()=>{const now=data.find(x=>x.uid===r.uid);if(now)problems88(now)})
 panel.querySelectorAll('[data-dup130]').forEach(b=>b.onclick=()=>dups[+b.dataset.dup130][1]())
 if(off)return
 // Both texts are remembered, so it is possible to go from one to the other any number of times.
 const first=!issue&&fixed95(r)?.issue?initial[r.id]:r,source={name:first.name,idx:first.idx}
 const draw=()=>{
  if(!fields.length)return
  const left=compareNames({...r,...Object.fromEntries(fields.map(k=>[k,value(k)]))}),small=panel.querySelector('small')
  // The label says what differs, so a missing dot in the designation is not a riddle.
  const what=left?[...new Set(left.fields)].map(k=>({mark:'обозначение',name:'наименование',idx:'имя файла'})[k]).filter(Boolean):[]
  small.textContent=left?'Расхождение'+(what.length?' · '+what.join(', '):''):'Совпадают';small.classList.toggle('bad',!!left);$('error').textContent=''
  const [code,current]=splitTitle88(value('idx')),pair=left?.fields.includes('name')?pairText80(value('name'),current):null
  // The designation is right when it is a decimal number (АШСД.468242.001) or the same as the title of the file (compareNames).
  const marks=left?.fields.includes('mark')?pairText80(value('mark'),current):null
  backText97(input('name'),pair?.[0]);backText97(input('idx'),pair&&esc(code)+pair[1])
  backText97(input('mark'),marks?.[0])
  if(marks)small.textContent+=' · нужен децимальный номер или «'+current.trim()+'»'
  input('mark').closest('.field97').classList.toggle('bad97',!!marks)
  input('name').closest('.field97').classList.toggle('bad97',!!pair)
  const title=splitTitle88(source.idx)[1],differ=source.name.trim()!==title
  for(const [k,text] of [['name',source.name.trim()],['idx',title]]){
   const on=differ&&value('name').trim()===text&&splitTitle88(value('idx'))[1]===text
   const own=panel.querySelector('[data-field88="'+k+'"]').closest('.pair80').querySelector('[data-take83]')
   if(own){own.setAttribute('aria-pressed',String(on));own.querySelector('b').textContent=on?'✓':k==='name'?'↓':'↑'}
  }
  for(const k of fields)showEdit103(input(k),panel.querySelector('[data-was96="'+k+'"]'),initial[r.id][k]||'')
 }
 panel.oninput=e=>{const k=e.target.dataset.field88;if(k in source)source[k]=e.target.value;draw()}
 panel.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('textarea')){e.preventDefault();$('form').requestSubmit()}}
 panel.onclick=e=>{
  const link=e.target.closest('[data-relink88]')
  if(link){$('dlg').close();relink88(link.dataset.relink88,r);return}
  const take=e.target.closest('[data-take83]')?.dataset.take83
  if(take==='name'){input('name').value=source.name;input('idx').value=splitTitle88(source.idx)[0]+source.name.trim()}
  if(take==='idx'){input('idx').value=source.idx;input('name').value=splitTitle88(source.idx)[1]}
  draw()
 }
 draw()
}
// The links of a component by kind. The window of the links and the card of the component show the same lists.
function linkGroups88(r,where=true){
 const drawn=drawings88()
 const line=(text,state,buttons,path='')=>'<div class="link88"><span '+(path?'data-path98="'+path+'" role="button" tabindex="0" title="Открыть папку · '+esc(snapshot.files[path]||'')+'"':'')+'>'+text+(state||'')+'</span>'+buttons+'</div>'
 const file=(k,more='',state='')=>line(esc(baseName77(snapshot.files[k])||'—'),state,'<button type="button" data-show88="'+k+'">Открыть</button>'+more,snapshot.files[k]?k:'')
 const state=k=>{const item=drawn.get(k);return !item||item.error?'':linkedTo88(item,r)?'<small>Связан с моделью</small>':'<small class="bad">Связь с моделью нарушена</small>'}
 const group=(title,rows)=>rows.length?'<section class="fix87"><h4>'+title+'<small>'+rows.length+'</small></h4>'+rows.join('')+'</section>':''
 return group('Чертежи',r.docs.map(k=>file(k,r.file?'<button type="button" data-relink88="'+k+'">Связь…</button>':'',state(k))))+
  group('Спецификации',(r.spw||[]).map(k=>file(k)))+group('PDF',r.pdf.map(k=>file(k)))+
  (where?group('Входит в сборки',places88(r).map(x=>line(esc([shortIndex(data[x.parent]),data[x.parent].name].filter(Boolean).join(' ')),'','<button type="button" data-go88="'+x.id+'">Показать</button>',data[x.parent].file))):'')
}
function bindLinks88(box,r){
 box.onkeydown=e=>{if(e.target.dataset.path98&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}}
 box.onclick=e=>{
  const path=e.target.closest('[data-path98]')
  if(path){$('dlg').close();folder43(path.dataset.path98);return}
  const b=e.target.closest('button')
  if(!b)return
  $('dlg').close()
  if(b.dataset.show88)openFile(b.dataset.show88)
  else if(b.dataset.relink88)relink88(b.dataset.relink88,r)
  else if(b.dataset.go88)reveal70(data[+b.dataset.go88])
 }
}
function links88(r){
 modal('Связи · '+(shortIndex(r)||r.name),'<div id="links88">'+linkGroups88(r)+'</div>')
 bindLinks88($('links88'),r)
}
// Paths go to the clipboard, one a line.
async function copyPaths90(paths){
 const text=[...new Set(paths.filter(Boolean))].join('\n')
 if(!text)return
 try{await navigator.clipboard.writeText(text)}
 catch{
  const box=document.createElement('textarea');box.value=text;box.style.cssText='position:fixed;opacity:0'
  document.body.append(box);box.select();const ok=document.execCommand('copy');box.remove()
  if(!ok){modal('Путь','<textarea rows="4" style="width:100%" readonly>'+esc(text)+'</textarea><p>Скопируйте текст вручную.</p>');return}
 }
 noteStatus('Путь скопирован · '+text.split('\n').join(' · '))
}
// The path of the model is typed or pasted, so a drawing can be linked to any model.
function relink88(key,r=data.find(x=>x.file&&x.docs.includes(key))){
 const now=drawings88().get(key)?.links||[],lost=r&&now.length&&!linkedTo88({links:now},r)
 modal('Связь чертежа с моделью','<div id="relinkBox88"><p><b>'+esc(baseName77(snapshot.files[key]))+'</b></p>'+(now.length?'<p class="muted">Сейчас ссылается на '+now.map(x=>esc(x)).join('<br>')+'</p>':'')+
  '<label>Путь к модели <input type="text" id="model88" spellcheck="false" autocomplete="off" placeholder="C:\\Проект\\Деталь.m3d" value="'+esc(lost?r.filename:now[0]||r?.filename||'')+'"></label><p class="muted">Путь можно взять из меню строки: ПКМ → «Копировать путь». Запись — после подтверждения и с резервной копией.</p></div>',()=>{
   const model=$('model88').value.replace(/^["'\s]+|["'\s]+$/g,'')
   if(!/^([a-z]:|\\\\)[\\/]?.*[.](m3d|a3d)$/i.test(model)){$('error').textContent='Нужен полный путь к файлу .m3d или .a3d';return false}
   setTimeout(()=>repairLinks88({key,model}),0)
  },'Проверить')
}
// Without arguments all the drawings are checked against the models with the same names.
function repairLinks88(args={}){
 const single=!!args.key
 task('Проверяю связи CDW и моделей…',async()=>{
  if(diffs().length||drawingDrafts.get(snapshot.project)?.dirty)return modal('Восстановить связи','Сначала завершите редактирование проекта.')
  const res=await request('/repair45',args)
  const issues=r=>r.issues.map(x=>'<p class="err">'+esc(x)+'</p>').join('')
  const about=single?'':'<p>Чертежей в проекте · '+res.count+'　 Совпадающих связей · '+res.verified+'</p><p>Проверяются одноимённые модели в дереве. Восстанавливаются только оборванные ссылки. Перед записью создаётся резервная копия.</p>'
  const html=about+'<div class="review">'+res.candidates.map(c=>'<label class="option"><input type="checkbox" class="link45" value="'+c.id+'" checked><span><b>'+esc(c.file)+'</b><br><small>'+esc(c.old)+(c.exists?' · этот файл существует':'')+'</small><br>→ '+esc(c.model)+(c.outside?'<br><small class="err">Модель не входит в текущий проект. Чертёж останется в списке с пометкой о связи.</small>':'')+'</span></label>').join('')+issues(res)+'</div>'
  if(single&&res.verified&&lostDocs88({file:'+',filename:args.model,docs:[args.key]}).length){
   // The link was repaired after the drawing had been read, so the saved reading is dropped.
   drawingViews77.get(snapshot.project).items=null
   if(!drawingsOpen)render()
  }
  if(!res.candidates.length)return modal(single&&res.verified?'Связь в порядке':'Нет однозначных замен',single&&res.verified?'<p>Чертёж уже связан с этой моделью.</p>':html)
  modal('Восстановить связи',html,()=>{
   let apply=[...document.querySelectorAll('.link45:checked')].map(x=>x.value)
   if(!apply.length)return false
   setTimeout(()=>task('Восстанавливаю и проверяю связи…',async()=>{
    const result=await request('/repair45',{...args,apply}),open=drawingsOpen
    if(result.done.length){
     drawingDrafts.delete(snapshot.project)
     const view=drawingViews77.get(snapshot.project)
     if(view)view.items=null
     loadSnapshot(await request('/state'))
     if(open){drawingMode(false);await showDrawings(await readDrawings77())}
    }
    modal('Восстановлено · '+result.done.length,'<div class="review">'+result.done.map(f=>'<p>'+esc(f)+'</p>').join('')+issues(result)+'</div>')
   }),0)
  },'Восстановить')
 })
}
$('repair45').onclick=()=>repairLinks88()
// «Слои»: what the rows show. Each view keeps its own set (the user's request 2026-12-23): «Структура» in the fields of always
// (look.marks98, look.block200…), the second «Структура» and «Чертежи» in look.layers200[view]. A view that was never set by
// itself follows «Структура», until the two stand side by side and one of them is changed.
const layerBase200={check:true,links:true,count:true,specs:true,pos:false,rows42:false,block200:true,bracket200:true,sections200:true}
const layerField200={rows42:'showSpecs42',block200:'block200',bracket200:'bracket200',sections200:'sections200'}
function layer200(key,view=side200===2?'tree2':'tree'){
 const own=view==='tree'?undefined:look.layers200?.[view]?.[key]
 return own??(layerField200[key]?look[layerField200[key]]:look.marks98?.[key])??layerBase200[key]
}
function putLayer200(view,key,on){
 if(view!=='tree')((look.layers200??={})[view]??={})[key]=on
 else if(layerField200[key])look[layerField200[key]]=on
 else(look.marks98??={})[key]=on
}
function setLayer200(view,key,on){
 // The views on the screen that followed «Структура» until now keep what they show.
 if(view==='tree')for(const v of look.dock36?Object.values(halfViews190()):[])if(v==='tree2'||v==='dw')putLayer200(v,key,layer200(key,v))
 putLayer200(view,key,on)
 savePrefs();syncLayers98()
 if(key==='block200'||key==='bracket200')paintBlocks200()
 else if(view!=='dw'&&['specs','pos','rows42','sections200'].includes(key))inSide200(view==='tree2'?2:1,renderOwn200)
}
// The second table left alone takes the place of the first one with its layers.
function swapLayers200(){for(const key of Object.keys(layerBase200)){const a=layer200(key,'tree'),b=layer200(key,'tree2');putLayer200('tree',key,b);putLayer200('tree2',key,a)}syncLayers98()}
// The classes stand on the tables, not on the page: each table is styled by its own.
function syncLayers98(){
 for(const [view,box] of [['tree',$('rows').closest('.panel')],['tree2',document.getElementById('tree2Panel200')],['dw',$('drawingPanel')]]){
  if(!box)continue
  for(const [key,name] of [['check','noCheck98'],['links','noLinks98'],['count','noCount98']])box.classList.toggle(name,!layer200(key,view))
  box.classList.toggle('sections200',view!=='dw'&&layer200('sections200',view))
 }
}
const layerItems200=[['check','Проверка','Красный значок с замечаниями'],['links','Связи','Зелёный значок со связями'],['count','Показывать количество связей','Без галочки вместо числа стоит значок'],['block200','Рамка вокруг сборки','Обводит выбранную сборку со всем составом'],['bracket200','Скобка у выбранной сборки','Рядом с галочками, от строки сборки до последней детали, как в «Чертежах»'],['rows42','Показывать спецификации в структуре','Строки СП под своими сборками'],['specs','Ярлычок СП в «Документах»','Кнопка СП у сборок в столбце «Документы»'],['pos','Номер позиции','«Поз. N» у деталей и сборок: номер из КОМПАСа, чтобы сверить со спецификацией.'],['sections200','Сборки разделами','Сборки — заголовки с числом строк, без синей заливки; крепёж серый; цветом только текущая строка и замечания. Без галочки — прежний вид']]
function openLayers200(view,button){
 const panel=$('layersMenu98')
 if(panel.matches(':popover-open')||panel.from200===button&&performance.now()-(panel.closed200||0)<250)return panel.hidePopover()
 panel.view200=view;panel.from200=button
 const title={tree:'Слои · Структура',tree2:'Слои · вторая Структура',dw:'Слои · Чертежи'}[view]
 panel.innerHTML='<b>'+title+'</b>'+layerItems200.filter(([k])=>view!=='dw'||k==='check'||k==='block200').map(([k,name,hint])=>'<label title="'+hint+'"><input type="checkbox" data-layer98="'+k+'"> '+name+'</label>').join('')+'<hr><label title="Подсветка замечаний на листах чертежей и СП, точки у строк и выносок. Общее для всех окон"><input type="checkbox" data-layer98="errors200"> Контроль ошибок на листах</label>'
 drawLayers200()
 panel.showPopover()
 const r=button.getBoundingClientRect()
 panel.style.top=Math.max(6,Math.min(r.bottom+4,innerHeight-panel.offsetHeight-6))+'px'
 panel.style.left=Math.max(5,Math.min(r.left,innerWidth-panel.offsetWidth-6))+'px'
}
function drawLayers200(){
 const panel=$('layersMenu98'),view=panel.view200
 for(const x of panel.querySelectorAll('input')){const k=x.dataset.layer98;x.checked=k==='errors200'?zonesOn200():layer200(k,view);if(k==='count')x.disabled=!layer200('links',view)}
}
function mountLayers98(){
 const button=$('layers98'),panel=document.createElement('div')
 button.type='button';button.innerHTML=icon('layers')+'Слои';button.title='Показать или скрыть значки в строках и контроль ошибок на листах'
 panel.id='layersMenu98';panel.popover='auto'
 document.body.append(panel)
 button.onclick=()=>openLayers200(drawingsOpen?'dw':toolSide200()===2?'tree2':'tree',button)
 panel.onchange=e=>{
  const k=e.target.dataset.layer98
  if(k==='errors200')return zoneSwitch200(e.target.checked)
  setLayer200(panel.view200,k,e.target.checked);drawLayers200()
 }
 panel.addEventListener('toggle',e=>{if(e.newState==='closed')panel.closed200=performance.now()})
}
syncLayers98()
