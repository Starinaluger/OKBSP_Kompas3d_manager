let busySince122=0,busyLabel122='',busyClock122=0
function paintProgress122(){
 const progress=$('progress')
 const seconds=Math.floor((performance.now()-busySince122)/1000)
 // The seconds must stay in sight, so the long label of the writing is short here and whole in the hint.
 const time=seconds>0?' · '+seconds+' с':''
 // The step of the writing (step200, 03-debug-log.py) has the name of a file at its end: the time stands before it.
 const label=watchOn200?busyLabel122.replace(/^Проверяю связи и записываю.*|^Записываю.*/,'Записываю…'):busyLabel122,cut=watchOn200&&/^(Пишу|Проверяю записанное)/.test(label)?label.indexOf(' · '):-1
 progress.textContent=cut<0?(seconds&&!watchOn200?seconds+' с · '+label:label+time):label.slice(0,cut)+time+label.slice(cut)
 for(const node of document.querySelectorAll('.solid200 [data-project-progress]'))node.textContent=seconds+' с · '+label
 progress.title=busyLabel122+time+(watchOn200?'\nСерые файлы записываются. Остальное можно смотреть и править, правки уйдут со следующей записью':'')+(watchOn200?'\nЩелчок — развернуть или свернуть ход операции':'')
}
window.showScanProgress122=label=>{
 if(!busyClock122)return
 busyLabel122=label
 paintProgress122()
}
// watchOn200: КОМПАС writes, the window is open for looking. locked200: the window waits altogether.
var watchOn200=false
const WATCH_WORK200=/^(Перестраиваю черт|Проверяю связи и записываю|Записываю|Вписываю новые графы|Делаю PDF|Выпускаю PDF|Экспорт|Создаю Excel|Возвращаю связь|Подключаю к строкам|Применяю шаблон|Привязываю|Отвязываю)/
const locked200=()=>document.body.classList.contains('busy')&&!watchOn200
function busy(text){
 // The first label of a work decides; its later ones (the PDFs after a writing) keep the way it has begun.
 const was=watchOn200
 if(!text)watchOn200=false
 else if(!busyClock122)watchOn200=local&&WATCH_WORK200.test(text)
 clearInterval(busyClock122)
 busyClock122=0
 if(!text||text.startsWith('Обновляю данные сборки')){
  for(const host of document.querySelectorAll('.solid200:not([hidden])')){
   const node=host.querySelector('[data-project-progress]')
   if(!text){node?.remove();continue}
   if(!node){
    const progress=document.createElement('span');progress.dataset.projectProgress='';progress.setAttribute('role','status')
    host.querySelector('p').prepend(progress)
   }
  }
 }
 busyLabel122=text
 busySince122=performance.now()
 if(text){
  paintProgress122()
  busyClock122=setInterval(paintProgress122,1000)
 }else{
  $('progress').textContent=''
  $('progress').title=''
 }
document.querySelector('main').inert=!!text&&!watchOn200;$('tabs').inert=!!text&&window.update200?.sid!==snapshot.project;$('welcome').inert=!!text
// The window of the graph stays in reach, its contents wait (90-graph200.js).
const graph=document.querySelector('.graphBody200');if(graph)graph.inert=!!text&&!watchOn200
document.body.classList.toggle('busy',!!text)
if(was!==watchOn200)watchTurn200(watchOn200)
}
async function request(path,obj={}){
if(!local)throw Error('Для работы с КОМПАСом запустите «Менеджер проекта.exe».')
if(path==='/cdw'&&!obj.quiet)cdwTurn77++
if(watchOn200&&WATCH_LATER200.has(path))await new Promise(go=>watch200.ends.push(go))
watchWrites200(path,obj)
let res
// The browser lets no more than 64 KB of keepalive bodies on the way at once: two quick saves of the settings did not fit, so such a
// request goes again as a plain one.
const keep=path==='/prefs'||(path==='/solidNotes2'&&obj.action==='save')||(path==='/notes'&&!!obj.key)
const send=keepalive=>fetch(path,{method:'POST',keepalive,headers:{'X-Project':(path==='/update'&&obj.project)||snapshot.project||'','X-Manager':'1','Content-Type':'application/json'},body:JSON.stringify(obj)})
try{res=await send(keep).catch(e=>{if(keep)return send(false);throw e})}
catch(e){throw Object.assign(Error('Программа не отвечает. Закройте это окно и запустите менеджер снова.'),{detail200:path+' · '+e.message})}
if(!res.ok)throw Error(await res.text())
try{return await res.json()}
catch(e){throw Object.assign(Error('Ответ программы пришёл не полностью. Повторите действие.'),{detail200:path+' · '+e.message})}
}
// An error of the script itself says nothing to the user: it becomes a plain sentence, its own text goes under «Подробности».
function fault200(e,plain='Сбой в самой программе. Повторите действие; если не поможет, перезапустите менеджер.'){
 const own=e instanceof TypeError||e instanceof ReferenceError||e instanceof RangeError||e instanceof SyntaxError
 return {text:own?plain:e.message,detail:own?e.message:e.detail200||''}
}
function faultHtml200(e,plain){
 const {text,detail}=fault200(e,plain)
 return '<p>'+esc(text)+'</p>'+(detail?'<details class="fault200"><summary>Подробности</summary><small>'+esc(detail)+'</small></details>':'')
}
// «Библиотека»: the fastener manager (library130 in 28-clipboard.py). Its exe is chosen with the right button
// or at the first click, when none is known yet.
async function chooseLibrary130(){
 try{
  const res=await request('/library130',{action:'choose'})
  if(res.ok)$('msg').textContent='Менеджер крепежа · '+res.path
  return res.ok
 }catch(error){modal('Библиотека','<p>'+esc(error.message)+'</p>');return false}
}
$('library130').onclick=async()=>{
 try{
  let res=await request('/library130',{action:'run'})
  if(res.need&&await chooseLibrary130())res=await request('/library130',{action:'run'})
 }catch(error){modal('Библиотека','<p style="white-space:pre-line">'+esc(error.message)+'</p>')}
}
$('library130').oncontextmenu=async e=>{
 e.preventDefault()
 let info={}
 try{info=await request('/library130',{action:'info'})}catch{}
 openMenu(e,'Библиотека',[['Указать путь к менеджеру крепежа…',chooseLibrary130],['Сейчас · '+(info.path?info.path.split('\\').pop():'не указан'),()=>{},true]])
}
$('clipboard131').onclick=async()=>{
 try{await request('/clipboardHistory',{action:'show'})}
 catch(error){modal('Буфер обмена','<p>'+esc(error.message)+'</p>')}
}

async function task(text,fun){
// Something asked by looking (a list to be read) during a writing: it must not take the lock of the writing off.
if(watchOn200){if(WATCH_WORK200.test(text))return watchSay200();try{await fun()}catch(e){noteStatus(fault200(e).text)}return}
busy(text)
try{await flushNotes();await fun()}catch(e){modal('Не удалось выполнить операцию',faultHtml200(e))}finally{busy('')}
}
function setOutside(on){
if(on)buy=''
if(on)specSwitch(false)
outside=on
if(on)$('outQuery65').value=''
$('outside').hidden=!on
table.parentNode.hidden=on
$('otherTab').classList.toggle('active',on)
for(let el of document.querySelectorAll('.bar:not(.rail72) > :not(nav), #choose,#review,#undo,#reset,#export'))el.hidden=on||(el.id==='clear'&&!($('query').value||Object.keys(filters).length))
document.querySelector('footer').hidden=on;adjustView()
}
function drawReport(){
let rows=report.rows
$('location').textContent=report.folder
$('stats').textContent='Проверено документов — '+report.checked+' · Моделей вне дерева — '+rows.filter(r=>!r.extra43).length+' · Для обзора — '+rows.filter(r=>r.extra43).length+' · Доступно для переноса — '+rows.filter(r=>!r.status).length
$('issue').textContent=report.errors.length?'Не проверено документов — '+report.errors.length+'. Перенос заблокирован. '+report.errors[0]:''
outFilters65();$('candidates').innerHTML=outRows65().map(r=>'<tr data-font="outside" '+(r.extra43?'style="opacity:.56"':'')+' ><td class="center"><input type="checkbox" value="'+r.id+'" '+(r.status?'disabled':'')+'></td><td class="outname '+(r.duplicate&&!ignored33(r,'dup')?'pos33':'')+'" title="'+esc(r.duplicate&&!ignored33(r,'dup')?'Возможный дубль · '+r.duplicate:r.file)+'">'+esc(r.file)+'</td><td>'+esc(r.file.includes('.')?r.file.split('.').pop().toUpperCase():'—')+'</td><td>'+Math.ceil(r.size/1024).toLocaleString('ru')+'</td><td class="'+(r.status?'':'safe')+'">'+esc(r.status||'Ссылок в проекте не найдено')+'</td></tr>').join('')||'<tr><td colspan="5" class="center">Все модели входят в сборку.</td></tr>'
filterOutside65()
}
function eligible(){return [...$('candidates').querySelectorAll('tr:not([hidden]) input:not(:disabled)')]}
function outCount(){
let items=eligible(),n=items.filter(x=>x.checked).length
$('allOut').checked=!!n&&n===items.length;$('allOut').indeterminate=n>0&&n<items.length
$('move').disabled=!n;$('move').textContent='В Trash · '+n;$('allOut').disabled=!items.length
}
$('allOut').onchange=()=>{eligible().forEach(x=>x.checked=$('allOut').checked);outCount()}
$('candidates').onchange=outCount
async function auditNow(){
report=await request('/audit')
drawReport();setOutside(true)
}
$('outBack200').onclick=()=>$('tree').click()
$('otherTab').onclick=()=>task('Проверяю связи A3D, M3D, CDW и SPW…',auditNow)
$('move').onclick=()=>{
let items=eligible().filter(x=>x.checked).map(x=>x.value)
let names=report.rows.filter(r=>items.includes(r.id)).map(r=>'<p>'+esc(r.file)+'</p>').join('')
modal('Перенести в Trash · '+items.length,'<div class="review">'+names+'</div><p>'+esc(report.folder)+'\\Trash</p><p>Перед переносом связи будут проверены повторно. Ссылки из других проектов за пределами папки не проверяются.</p>',()=>{setTimeout(()=>task('Повторная проверка и перенос…',async()=>{
let res=await request('/trash',{ids:items});await auditNow()
modal('Перемещено · '+res.count,'<p>'+esc(res.folder)+'</p>')
}),0)},'Перенести')
}
$('restore').onclick=()=>modal('Вернуть последнее перемещение?','<p>Файлы из последней партии вернутся на свои места без перезаписи существующих файлов.</p>',()=>{setTimeout(()=>task('Возвращаю модели…',async()=>{
let res=await request('/restore');await auditNow();modal('Восстановлено · '+res.count,'<p>'+esc(res.folder)+'</p>')
}),0)},'Вернуть')
function quickMatch(r,k){
 if(k===7)return !!r.spw?.length
 return k===0?!!(r.a&&r.file):k===1?!!(r.type==='Деталь'&&r.file):k===2?!!r.docs.length:k===3?!!r.pdf.length:k===4?r.type==='Деталь'&&!!r.file&&!r.docs.length&&!excluded71(r,'docs'):k===5?r.a&&!!r.file&&!r.docs.length&&!excluded71(r,'docs'):r.a&&!!r.file&&!r.spw?.length&&!excluded71(r,'spw')
}
$('count').addEventListener('click',e=>{
 let btn=e.target.closest('button[data-quick]');if(!btn)return
 let n=+btn.dataset.quick
 if(filters.quick?.has(n))delete filters.quick
 else filters.quick=new Set([n])
 clearSelection();render()
})
function tallyFiles(){
let arr=data.filter(matchForCount)
let unique=items=>new Set(items.filter(Boolean)).size
let entries=[['Сборок',unique(arr.filter(r=>r.a).map(r=>r.file))],['Деталей',unique(arr.filter(r=>r.type==='Деталь').map(r=>r.file))],['Чертежей',unique(arr.flatMap(r=>r.docs))],['PDF',unique(arr.flatMap(r=>r.pdf))]]
;['Детали без чертежей','Сборки без чертежей','Без спецификации'].forEach((t,i)=>entries.push([t,unique(arr.filter(r=>quickMatch(r,4+i)).map(r=>r.file))]))
entries.push(['СП',unique(arr.flatMap(r=>r.spw||[]))])
const counter=$('count')
const focused=counter.contains(document.activeElement)?document.activeElement.dataset.quick:null
const scroll=counter.scrollTop
counter.innerHTML=[0,1,2,3,7,4,5,6].map(i=>{
 const [key,n]=entries[i]
 const label=esc(countSigns200[i][0]+' · '+n)
 return '<button type="button" class="quick plain" data-quick="'+i+'" aria-label="'+label+'" title="'+esc(countTip200(i,n))+
  '" aria-pressed="'+!!filters.quick?.has(i)+'">'+countSign200(i,n)+key+' <strong>'+n+'</strong></button>'
}).join('')
counter.scrollTop=scroll
if(focused!=null)counter.querySelector('[data-quick="'+focused+'"]')?.focus({preventScroll:true})
$('count').title='Уникальные файлы по фильтрам, включая свёрнутые ветки. ПКИ и крепёж не входят в число деталей.'
}
let matchForCount=()=>true
function selectBranch(r){
const ids=[...branchIds60(r.id)]
let remove=ids.every(i=>selected.has(i))
for(let id of ids){
 for(const key of data[id].spw||[])specChoice200.get(selected)?.delete(key)
 remove?selected.delete(id):selected.add(id)
}
picked=new Set([...selected].flatMap(id=>visibleCols().map(k=>id+'-'+k)))
anchor=r.id;originCell=null;sync()
}
const savedDrawings=new Map()
const drawFields={name:'Наименование',mark:'Обозначение',mat:'Материал',first:'Перв. примен.',tt:'Технические требования'}
// A fraction in a text of КОМПАС is «$dверх;низ$». In the fields it is typed and shown as «{верх / низ}»; drafts and files keep the code.
// What does not come back exactly the same stays as the code. «was» is the text of the file: braces of its own are left alone.
const fracTyped200=/\{([^{}$;\r\n]+)\}/g
function fracCode200(v){
 return String(v??'').replace(fracTyped200,(all,t)=>{
  let p=t.split(' / ')
  if(p.length!==2)p=t.split('/')
  p=p.map(x=>x.trim())
  return p.length===2&&p[0]&&p[1]?'$d'+p.join(';')+'$':all
 })
}
function fracRead200(v,was=''){const own=String(was??'');return fracCode200(own)===own?fracCode200(v):String(v??'')}
function fracShow200(v){
 const text=String(v??'')
 if(fracCode200(text)!==text)return text
 return text.replace(/\$d([^{}$;\r\n]+);([^{}$;\r\n]+)\$/g,(all,a,b)=>{const t='{'+a+' / '+b+'}';return fracCode200(t)===all?t:all})
}
function drawCompare(v){return String(v||'').trim().replace(/\s+/g,' ').toLowerCase()}
function parseLayers71(text){
 return [...new Set(String(text||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean))]
}
// An object taken out of the checks by hand (card and red button). Kept by the file of the model on this computer.
function key113(r){return r?(r.file?r.filename:'uid:'+r.uid).toLowerCase():''}
function unchecked113(r){
 const list=look.unchecked113
 if(!list?.length||!r)return false
 const off=x=>!!x&&list.includes(key113(x))
 if(r.owners71)return r.owners71.length>0&&r.owners71.every(id=>off(initial[id]))
 return off(r)
}
function setUnchecked113(r,on){
 const key=key113(r),list=(look.unchecked113||[]).filter(x=>x!==key)
 if(on)list.push(key)
 look.unchecked113=list;savePrefs();render()
 if(drawShown200())rebuild33?.()
}
function fileExcluded72(r){
 return unchecked113(r)||!!r?.layerName71&&!!look.layerRules71?.fileNames?.includes(r.layerName71.trim().toLowerCase())
}
function drawingCheckOff133(row,key){
 return !!row?.owners71&&!!look.drawingChecksOff133?.[row.key]?.includes(key)
}
function setDrawingChecks133(rows,key,off){
 const settings=look.drawingChecksOff133??={}
 for(const row of rows){
  const checks=new Set(settings[row.key]||[])
  if(off)checks.add(key);else checks.delete(key)
  if(checks.size)settings[row.key]=[...checks];else delete settings[row.key]
 }
 savePrefs()
}
function excluded71(row,key){
 // ruleOff190: one check switched off for this object only (44-rules190.js).
 if(unchecked113(row)||drawingCheckOff133(row,key)||ruleOff190(row,key))return true
 // A check switched off in «Настройки → Проверки» (32-checks130.js); a row of a drawing has owners71.
 if(off130((row?.owners71?'dw:':'')+key))return true
 const layers=look.layerRules71?.[key]
 if(!layers?.length)return false
 const skip=r=>!!r?.layerName71&&layers.includes(r.layerName71.trim().toLowerCase())
 if(!row.owners71)return skip(row)
 return row.owners71.length>0&&row.owners71.every(id=>skip(initial[id]))
}
function skipped71(row){
 if(unchecked113(row))return 'Не проверяется · исключён вручную'
 // The checks switched off for all are not listed for each row.
 const keys=Object.keys(checks71).filter(k=>!off130((row.owners71?'dw:':'')+k)&&excluded71(row,k))
 if(fileExcluded72(row))keys.unshift('fileNames')
 return keys.length?'Не проверялось · '+keys.map(k=>k==='fileNames'?'Имена файлов':checks71[k]).join(', '):''
}
// The project is shown at once. The links of new drawings and the names of the layers arrive in small portions.
const rest112=ms=>new Promise(r=>setTimeout(r,ms))
async function idle112(s){
 await rest112(120)
 while(snapshot===s&&(document.body.classList.contains('busy')||document.querySelector('dialog[open]')||document.activeElement?.matches(':is(#rows,#rows2) :is(input:not([type=checkbox]),textarea)')))await rest112(250)
 return snapshot===s
}
async function settle112(s){
 try{await settleRead200(s)}
 finally{if(snapshot===s){s.settled200=true;count181()}}
}
async function settleRead200(s){
 if(local&&s?.pending43){
  const all=s.pending43
  try{
   let result
   do{
    if(!await idle112(s))return
    noteStatus('Читаю связи чертежей · '+(all-(result?.left??all))+' из '+all)
    result=await request('/links112',{project:s.project,stamp:s.stamp})
    if(snapshot!==s)return
    if(result.off){noteStatus('Связи новых чертежей не прочитаны · запустите КОМПАС и нажмите «Обновить»');break}
   }while(result.left)
   if(!result.off){
    if(!await idle112(s))return
    for(const k of ['files','specPdf','pdfFormats','unchecked43','archive200','linked200'])s[k]=result[k]
    s.pending43=0
    for(const list of [initial,data])for(const r of list)[r.docs,r.pdf]=result.rows[r.id].map(x=>x.slice())
    if(!inFolder111())render()
    noteStatus('Связи чертежей прочитаны')
   }
  }catch(e){if(snapshot===s)noteStatus('Связи чертежей не прочитаны · '+e.message)}
 }
 if(snapshot===s)await loadLayers71(s)
}
async function loadLayers71(s){
 if(!local||!s?.project||!Object.values(look.layerRules71||{}).some(v=>v.length))return
 try{
  let result
  do{
   if(!await idle112(s))return
   result=await request('/layers',{checks71:true,project:s.project,stamp:s.stamp})
   if(snapshot!==s)return
  }while(result.left)
  for(const r of data)r.layerName71=initial[r.id].layerName71=result.names[r.uid]||''
  render()
  if(drawShown200())$('dwHead').refreshFile70?.()
  if(result.unread)noteStatus('Слои недоступны для сборок · '+result.unread+'. Проверки для них оставлены включёнными.')
 }catch(e){if(snapshot===s)noteStatus('Не удалось прочитать слои · '+e.message)}
}
const compact71=new Set(),recorded71=new Map(),seen111=new Set()
function track71(key,row,version,patch){
 const before=recorded71.get(key)
 // A grey row from the cache may have no version yet: undefined===undefined must not count as the same file.
 const fields=before&&before.version===row.version?before.fields:{}
 for(const [k,to] of Object.entries(patch))fields[k]=[row.original[k],to]
 recorded71.set(key,{fields,version})
}
function compactLine71(tr,row,key){
 const on=compact71.has(key)
 tr.classList.toggle('compact71',on)
 if(!on)return
 const patch=drawPatch(row),saved=recorded71.get(key)
 const history=saved&&saved.version===row.version?saved.fields:{}

 for(let j=0;j<drawKeys.length;j++){
  const k=drawKeys[j],td=tr.cells[j+1]
  let el=td.querySelector('.summary71')
  if(!el){el=document.createElement('div');el.className='summary71';td.append(el)}
  el.replaceChildren()
  const fields=k==='file'?['mark',...(!drawKeys.includes('name')?['name']:[]),...Object.keys({...history,...patch}).filter(v=>!Object.hasOwn(drawTitles,v))]:[k]
  const changes=fields.filter(v=>Object.hasOwn(patch,v)||Object.hasOwn(history,v))
  if(!changes.length)continue
  const dot=document.createElement('i')
  if(!changes.some(v=>Object.hasOwn(patch,v)))dot.className='saved71'
  dot.title=changes.map(v=>{
   const [old,next]=Object.hasOwn(patch,v)?[row.original[v],patch[v]]:history[v]
   return (drawTitles[v]||v)+' · '+(old||'—')+' → '+(next||'—')
  }).join('\n')
  el.append(dot)
 }
}


