// One record of an object (the user's request of 2026-12-24, docs/RIPPLE.md): the card shows where its name and designation are
// written — the model, the assemblies, the rows of the specifications, the stamps — and whether the text is the same there.
// - The file of the model is the truth, the table is what was read from it last. Nothing is stored here as a copy of its own.
// - The server looks at the dates of the files every few seconds without КОМПАС (18-record.py). A file that was saved in КОМПАС is
//   read anew while the user does not touch the program, and a difference gets the red number of the row at once.
// - places200 is the only judge: the card, the window of the red number and the rows use it.
// - Every name typed anywhere goes one way: applyModels200 → /apply, all the files or none.
var record200={facts:null,project:'',stamp:'',actual:new Map(),clash:new Map(),seen:new Set(),asked:new Set(),going:false,off:'',touched:0,index:null}
const PAPERS200='Документы не обновлены: '
// «@/» starts a new line in the text of a model, the specification has a space there: the same text.
const plainText200=v=>String(v||'').replace(/@\/|\s+/g,'').toLowerCase()
const oneLine200=v=>String(v||'').replace(/\s+/g,' ').trim()
const kindName200=/^(?:сборочный|схема|габаритн|монтажн|электромонтажн|упаковочн|теоретическ|таблица|ведомость|спецификация|перечень|чертеж|чертёж|плата)/
// The text of a cell with the name: after it stands the kind of the document, after the designation its code (СБ, Э4).
function carries200(now,want,mark){
 const a=plainText200(now),b=plainText200(want)
 if(a===b)return true
 if(!b||!a.startsWith(b))return false
 const tail=a.slice(b.length)
 return mark?/^[а-яёa-z]{1,3}\d{0,2}$/.test(tail):kindName200.test(tail)
}
function recordIndex200(){
 const z=record200
 if(z.index?.rows===initial)return z.index
 const file=new Map(),docs=new Map(),add=(map,k,r)=>{const list=map.get(k);if(list)list.push(r);else map.set(k,[r])}
 for(const r of initial){if(r.file)add(file,r.file+'|'+(r.emb||0),r);for(const k of r.docs||[])add(docs,k,r)}
 return z.index={rows:initial,file,docs}
}
// Where the name and the designation of an object are written: [{kind, title, file, key, state, bad:[{k, now}]}].
// state: ok, bad, old (the file is newer than what is known), unread, none (no row), shared (a drawing of another part), gone.
function places200(r){
 const f=record200.facts,was=initial[r.id],out=[]
 if(!f||!was||r.out182||r.outHead182)return out
 const index=recordIndex200(),same=(k,v)=>oneLine200(v)===oneLine200(was[k])
 const put=(kind,title,file,key,state,now,rule)=>{
  const bad=state==='ok'&&now?['name','mark'].filter(k=>!rule(k,now[k])).map(k=>({k,now:oneLine200(now[k])})):[]
  out.push({kind,title,file,key,state:bad.length?'bad':state,bad,now})
 }
 if(was.file){
  const v=f.models[was.file],real=record200.actual.get(was.file)
  const known=real&&real.v===v?real.texts[was.emb||0]:null
  put('model',was.a?'Сборка':'Модель',was.filename,was.file,v===null?'gone':v===true||known?'ok':'old',known,same)
  if(known&&out[0].state==='ok')out[0].later=true
 }
 const seen=new Set()
 for(const x of was.file?index.file.get(was.file+'|'+(was.emb||0))||[]:[was]){
  const p=x.parent==null?null:initial[x.parent]
  if(!p||seen.has(p.file||p.uid))continue
  seen.add(p.file||p.uid)
  const v=p.file?f.models[p.file]:true
  put('asm','Стоит в',p.filename,p.file,v===null?'gone':v===true||record200.actual.get(p.file)?.v===v?'ok':'old',{name:x.name,mark:x.mark},same)
  const key=p.spw?.[0],spec=f.specs[key]
  if(!spec||x.excluded||x.noSpec200)continue
  const row=spec.rows?.[x.uid]
  put('spec','СП'+(row?.pos?' · поз. '+row.pos:''),snapshot.files[key],key,spec.now===null?'gone':!spec.rows?'unread':row?'ok':'none',row,
   (k,t)=>carries200(t,was[k],k==='mark')||(k==='mark'?/^-\d{2,3}$/.test(t.trim())&&String(was.mark).trim().endsWith(t.trim()):!oneLine200(was.mark)&&plainText200(t).startsWith(plainText200(was.name))))
 }
 for(const key of was.docs||[]){
  const s=f.stamps[key]
  if(!s)continue
  const owners=index.docs.get(key)||[],files=new Set(owners.map(o=>o.file)),mine=owners.filter(o=>o.file===was.file)
  // A drawing with the views of several models belongs to the one whose designation it bears.
  const shared=files.size>1&&s.mark!=null&&!mine.some(o=>o.mark&&carries200(s.mark,o.mark,true))
  // The rules of «Чертежи» hold here too, with everything the user has switched off there.
  const row={key,owners71:mine.map(o=>o.id),file:baseName77(snapshot.files[key]||''),draft:{name:s.name,mark:s.mark},original:{},model:was}
  put('stamp','Чертёж',snapshot.files[key],key,s.now===null?'gone':s.name==null?'unread':s.now===false?'old':shared?'shared':'ok',s,
   (k,t)=>mine.some(o=>carries200(t,o[k],k==='mark'))||!drawFlag(row,k))
 }
 const own=was.a&&was.spw?.[0],sheet=own&&f.specs[own]
 if(sheet)put('sheet','Штамп СП',snapshot.files[own],own,sheet.now===null?'gone':sheet.name==null?'unread':'ok',sheet,
  (k,t)=>carries200(t,was[k],k==='mark')||!!look.skips200?.[own]?.some(x=>String(x.s).startsWith('stamp|'+(k==='name'?1:2)+'|')))
 return out
}
function clashes200(r){return record200.clash.get(r.uid)||[]}
const recordWhere200=p=>p.title+' '+baseName77(p.file||'')
function clashTip200(list){return list.map(p=>recordWhere200(p)+' · '+(p.bad.length?p.bad.map(b=>'«'+(b.now||'пусто')+'»').join(', '):'сохранён в КОМПАСе позже таблицы')).join('\n')}
function recordJudge200(){
 const z=record200;z.clash=new Map()
 for(const r of initial){
  if(unchecked113(r))continue
  const bad=places200(r).filter(p=>p.state==='bad')
  if(bad.length)z.clash.set(r.uid,bad)
 }
 recordPaint200()
}
// The marks of the rows are changed in place: the table is not drawn again and does not move.
function dotsPaint200(){
 const drawn=drawings88()
 for(const tr of document.querySelectorAll('#rows tr[data-id],#rows2 tr[data-id]')){
  const r=data[tr.dataset.id],box=tr.querySelector('.marks88'),tip=r?clashTip200(clashes200(r)):''
  if(!box||(box.dataset.clash200||'')===tip&&(box.dataset.dims200||'')===dimRowTip200(dimRow200(r,drawn)))continue
  box.outerHTML=marks88(r,drawn)
 }
}
function recordPaint200(){
 dotsPaint200()
 const card=$('dlg').open&&$('record200'),r=card&&data.find(x=>x.uid===card.dataset.uid200)
 if(r)card.innerHTML=recordHtml200(r,card.dataset.only200==='1')
 recordNews200()
}
// ---- the questions to the server
async function recordAsk200(){
 const z=record200
 if(!local||!snapshot?.project||document.hidden||z.going||document.body.classList.contains('busy'))return
 z.going=true
 const project=snapshot.project,stamp=snapshot.stamp,fresh=z.project!==project||z.stamp!==stamp
 try{
  const res=await request('/record200',fresh||!z.facts?{}:{sig:z.facts.sig})
  if(snapshot.project!==project||snapshot.stamp!==stamp)return
  if(z.project!==project){z.seen=new Set();z.asked=new Set();z.off='';unfinished200()}
  if(fresh){z.actual=new Map();z.project=project;z.stamp=stamp}
  if(!res.same)recordTake200(res)
  sheetNews200()
  // A graph that was drawn before these facts came has bare lines: no quantity, no position, no names.
  if(fresh)for(const w of new Set([web200,$('graphPanel200')?.web200]))if(w&&!w.busy&&!w.typed)w.again?.()
  await recordCatchUp200()
 }catch(error){if(error instanceof TypeError||error instanceof ReferenceError)console.error(error)}
 finally{z.going=false}
}
function recordTake200(res){
 const z=record200
 z.facts=res
 for(const [key,s] of Object.entries(res.specs))if(s.rows)z.seen.add(key)
 for(const [file,texts] of Object.entries(res.actual||{}))z.actual.set(file,{v:res.models[file],texts})
 recordJudge200()
 drawGraphs200()
}
// What is known about a file is older than the file: [key, the version it has now, saved during this session].
function recordStale200(){
 const f=record200.facts,out=[]
 for(const [file,v] of Object.entries(f.models))if(typeof v==='string'&&record200.actual.get(file)?.v!==v)out.push([file,v,true])
 for(const [key,s] of Object.entries(f.stamps))if(s.now===false)out.push([key,s.v,s.name!=null])
 for(const [key,s] of Object.entries(f.specs))if(s.now===false)out.push([key,s.v,record200.seen.has(key)])
 return out
}
// What КОМПАС reads in a second or two. An assembly and the big drawing of one (5 MB, 9 s) wait for «Сверить с КОМПАСом».
function recordQuick200([key,v]){
 const f=record200.facts
 return key in f.models?!initial.find(r=>r.file===key)?.a:!(key in f.stamps)||Number(String(v).split(':')[1])<2e6
}
// One file at a time, only while the window of the program is in front and nobody touches it: the user who works in КОМПАС is not
// disturbed there, and КОМПАС answers one question after another.
async function recordCatchUp200(){
 if(small200||detachedF200||class200)return
 const z=record200,idle=performance.now()-z.touched
 if(z.off===z.facts?.sig||!z.facts||!document.hasFocus()||$('dlg').open)return
 const next=recordStale200().filter(x=>!z.asked.has(x[0]+x[1])&&recordQuick200(x)).sort((a,b)=>b[2]-a[2])[0]
 if(!next||idle<(next[0] in z.facts.models?700:next[2]?2500:9000))return
 z.asked.add(next[0]+next[1])
 const project=snapshot.project,stamp=snapshot.stamp
 try{
  const res=await request('/record200',{read:[next[0]]})
  if(snapshot.project===project&&snapshot.stamp===stamp)recordTake200(res)
 }catch{z.off=z.facts.sig}   // КОМПАС is not running: the next change of a file asks again
}
for(const name of ['pointerdown','keydown','wheel','pointermove'])addEventListener(name,()=>{record200.touched=performance.now()},{capture:true,passive:true})
setInterval(recordAsk200,3000)
// Back from КОМПАС: what was saved there is seen at once.
addEventListener('focus',()=>setTimeout(recordAsk200,50))
// The files saved in КОМПАС after the table was read: the button «Обновить» says so.
function recordNews200(){
 const f=record200.facts,b=$('update')
 if(!f||!b)return
 const files=Object.values(f.models).filter(v=>typeof v==='string').length
 b.classList.toggle('news200',files>0)
 b.dataset.title200??=b.title
 b.title=files?'В КОМПАСе сохранено после чтения таблицы · файлов '+files+'. Нажмите, чтобы перечитать':b.dataset.title200
}
// ---- the card
function recordEdits200(r){return diffs().filter(d=>d.r===r||r.file&&d.r.file===r.file&&d.r.emb===r.emb&&['name','mark','mat','color','finish','idx'].includes(d.k)).filter((d,i,all)=>all.findIndex(x=>x.k===d.k)===i).map(({k})=>k)}
// All the places of an object with the name of its file, and what they come to in a few words: the card and the graph say the same.
function recordPlaces200(r){
 const all=places200(r),issue=compareNames(r),bad=!!issue&&!(issue.markFix&&!issue.fields.includes('name'))
 if(r.file)all.splice(1,0,{kind:'file',title:'Имя файла',file:r.filename,state:bad?'bad':'ok',bad:bad?[{k:'idx',now:issue.fileTitle}]:[]})
 return all
}
function recordSay200(all){
 const bad=all.filter(p=>p.state==='bad').length,open=all.filter(p=>['old','unread'].includes(p.state)).length
 return {bad,open,text:bad?'Расходится · '+bad:open?'Не сверено · '+open:'Везде одинаково'}
}
function recordHtml200(r,only=false){
 const all=only?places200(r):recordPlaces200(r),{bad,text}=recordSay200(all)
 if(!record200.facts)return only?'':'<h4>Где записано</h4><p class="muted">Смотрю файлы…</p>'
 const list=only?all.filter(p=>p.state==='bad'):all
 if(only&&!list.length)return ''
 const words={ok:'совпадает',old:'файл новее, сверьте',unread:'не прочитано',none:'строки нет',shared:'чертёж другой детали',gone:'файла нет'}
 const state=p=>p.state==='bad'?p.bad.map(b=>'<span class="bad">'+esc(b.now?'«'+b.now+'»':'пусто')+'</span>').join('<br>'):'<span class="'+(p.state==='ok'?'ok200':p.state==='old'||p.state==='gone'?'warn':'muted')+'">'+(p.later?'имя то же, файл новее':words[p.state])+'</span>'
 const edits=recordEdits200(r),fix=all.some(p=>p.state==='bad'&&['asm','spec','stamp','sheet'].includes(p.kind)),other=all.some(p=>p.kind==='model'&&p.state==='bad')
 return '<h4>Где записано<small class="'+(bad?'bad':'')+'">'+text+'</small><button type="button" class="plain" data-rec200="read" title="Прочитать из КОМПАСа только файлы этого объекта">Сверить с КОМПАСом</button></h4>'+
  '<div class="places200">'+list.map(p=>'<div title="'+esc(p.file||'')+'"><span>'+esc(p.title)+'</span><b>'+esc(baseName77(p.file||''))+'</b><em>'+state(p)+'</em></div>').join('')+'</div>'+
  (other?'<div class="line"><span class="grow">В КОМПАСе у этой модели другое имя, таблица прочитана раньше.</span><button type="button" data-rec200="update">Обновить таблицу</button></div>':
   edits.length||fix?'<div class="line"><button type="button" class="primary" data-rec200="write">'+(edits.length?'Записать · '+edits.length:'Исправить везде…')+'</button></div>':'')
}
function recordBox200(r,only=false){const html=recordHtml200(r,only);return html?'<section class="fix87" id="record200" data-uid200="'+esc(r.uid)+'" data-only200="'+(only?1:0)+'">'+html+'</section>':''}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('#record200 [data-rec200]')
 if(!b)return
 const r=data.find(x=>x.uid===b.closest('#record200').dataset.uid200),act=b.dataset.rec200
 if(!r)return
 if(act==='read')recordCheck200(r,b)
 else if(act==='write')recordWrite200(r)
 else if(act==='update'){$('dlg').close();$('update').click()}
})
async function recordCheck200(r,b){
 const f=record200.facts,was=initial[r.id],asked=new Set(),stale=new Set(recordStale200().map(x=>x[0]))
 for(const p of places200(r))if(p.key&&(stale.has(p.key)||p.state==='unread'))asked.add(p.key)
 b.disabled=true;b.textContent=asked.size?'Читаю · '+asked.size+'…':'Смотрю файлы…'
 try{
  const res=await request('/record200',asked.size?{read:[...asked]}:{})
  recordTake200(res)
  // The drawings were read anew as well: the comparison under them shows it.
  if([...asked].some(k=>zones200.rows.has(k))){zoneTake200((await request('/cdw',{cached:true,quiet:true})).items,false);zonesPaint200();drawFactsPaint200(r)}
  const box=$('record200'),say=res.errors?.length?res.errors.join(' · '):''
  if(box){
   if(!say&&!places200(r).some(p=>['old','unread','bad'].includes(p.state)))box.querySelector('h4 small').textContent='Сверено, везде одинаково'
   if(say)box.insertAdjacentHTML('beforeend','<p class="bad">'+esc('Не прочитано: '+say)+'</p>')
  }
 }catch(error){
  const box=$('record200')
  if(box){box.innerHTML=recordHtml200(r,box.dataset.only200==='1');box.insertAdjacentHTML('beforeend','<p class="bad">'+esc(error.message)+'</p>')}
 }
}
// ---- writing
// The new text of a stamp: the kind of the document after the name and its code after the designation stay.
function stampWith200(now,want,k,key){
 const text=String(now||'').replace(/\r\n/g,'\n').trim()
 if(k==='mark')return want+(/\d([А-ЯЁ]{1,3}\d?)$/i.exec(text)?.[1]||(isSb200(key)?'СБ':''))
 const kind=/\n\s*(\S[\s\S]*)$/.exec(text)?.[1]
 return want+(kind&&kindName200.test(kind.toLowerCase())?'\n'+kind:'')
}
// What stops the writing: {uid:property: why}. The answer of /preflight is {errors, replaceable}; a busy name can be replaced only in the
// window of the upper «Записать» (10-apply.js), here it is a refusal with its reason. The only reader of the answer besides that window.
async function stops200(changes){
 const {errors={},replaceable={}}=await request('/preflight',{changes}),out={...errors}
 for(const [k,name] of Object.entries(replaceable))out[k]='Имя занято: «'+name+'» уже лежит в папке. Впишите другое или замените файл кнопкой «Записать» над таблицей'
 return out
}
function recordWrite200(r){
 const edits=recordEdits200(r),bad=places200(r).filter(p=>p.state==='bad'&&p.kind!=='model'),keys=new Set(edits)
 for(const p of bad)for(const b of p.bad)keys.add(b.k)
 const changes=[...keys].map(k=>({uid:r.uid,k,value:r[k]??'',old:initial[r.id][k]??''})),typed={}
 for(const p of bad)if(['stamp','sheet'].includes(p.kind))for(const b of p.bad)(typed[p.key]??={})[b.k==='name'?1:2]=stampWith200(p.now[b.k],r[b.k],b.k,p.kind==='stamp'?p.key:'')
 // One line for an edit of the card and one for a place that has fallen behind.
 const lines=[...changes.filter(x=>x.old!==x.value).map(x=>[labels[x.k],'',x.old,x.value]),
  ...bad.flatMap(p=>p.bad.map(b=>[p.title,p.file,b.now,typed[p.key]?.[b.k==='name'?1:2]??r[b.k]]))]
 // The file may take the name as well: that is a long work, all the links are renewed, so it is asked apart.
 const issue=r.file&&inProject83(r)&&!keys.has('idx')&&compareNames(r)
 const stem=issue?(splitTitle88(r.idx)[0]+r.name.trim()).replace(/[<>:"\/\\|?*]+/g,' ').replace(/\s+/g,' ').replace(/[. ]+$/,''):''
 const file=stem&&stem!==r.idx?{uid:r.uid,k:'idx',value:stem,old:r.idx}:null
 task('Проверяю доступ к файлам…',async()=>{
  const errors=await stops200(changes),stop=changes.map(x=>errors[x.uid+':'+x.k]).filter(Boolean)
  modal(edits.length?'Записать в КОМПАС':'Исправить везде','<p><b>'+esc([r.mark,r.name].filter(Boolean).join(' · '))+'</b></p><table class="stampDiff200"><tr><th>Где</th><th>Сейчас</th><th>Станет</th></tr>'+lines.map(([where,file,now,to])=>'<tr><td'+(file?' title="'+esc(file)+'"':'')+'>'+esc(where)+'</td><td>'+esc(now||'—')+'</td><td><b>'+esc(to||'—')+'</b></td></tr>').join('')+'</table>'+
   (stop.length?'<p class="bad">'+[...new Set(stop)].map(esc).join('<br>')+'</p>':'<div id="graph200"></div>'+(file?'<label class="option"><input type="checkbox" id="file200"> Переименовать и файл: '+esc(file.value+r.filename.slice(-4))+'. Дольше: обновятся все ссылки на него</label>':'')+modelPdfOption200()+'<p class="muted">Сначала сохраняются копии. Если хоть один документ не обновится, все файлы вернутся как были.</p>'),
   stop.length?null:()=>{const all=$('file200')?.checked?[...changes,file]:changes,pdf=!!$('modelPdf200')?.checked;setTimeout(()=>recordGo200(r,all,typed,false,pdf),0)},'Записать')
  // The new name of the file is the last of the changes and counts only while it is ticked.
  const all=file?[...changes,file]:changes,chosen=()=>new Set(all.map((_,i)=>i).filter(i=>i<changes.length||$('file200')?.checked)),draw=graphInto200(all,chosen())
  if($('file200'))$('file200').onchange=()=>draw(chosen())
 })
}
function recordGo200(r,changes,typed,partial=false,pdf=false){
 task('Записываю и проверяю файлы…',async()=>{
  let result
  try{result=await applyModels200({changes,typed,partial})}
  catch(e){if(paperStop200(e,again=>recordGo200(r,changes,typed,again,pdf)))return;throw e}
  const uid=result.mapping?.[r.uid]||r.uid,now=data.find(x=>x.uid===uid)
  for(const k of new Set([...(r.spw||[]),...Object.keys(typed)]))if(/\.spw$/i.test(snapshot.files[k]||''))staleSpec200(k)
  const report=pdf?await modelPdfWrite200(result):'PDF прежние'
  if(result.noteWarning)modal('Записано, проверьте документы','<p>'+esc(report)+'</p><ul>'+result.noteWarning.split(' · ').map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><p class="muted">Резервная копия · '+esc(result.backup)+'</p>')
  else{noteStatus('Записано и проверено · файлов '+result.count+' · '+report);if(now)card105(now)}
 })
}
// The only way the page writes the properties of models. changes: [{uid, k, value, old}]; typed: {key: {1: the name, 2: the
// designation}}, the texts of the stamps the user has typed there. The other edits of the table wait on.
async function applyModels200({changes,typed={},partial=false,before=null,soft=false}){
 const shared=['name','mark','mat','color','finish'],id=(r,k)=>k==='idx'?r.file+'|idx':shared.includes(k)&&r.file?r.file+'|'+(r.emb||0)+'|'+k:r.uid+'|'+k
 const byUid=new Map(data.map(r=>[r.uid,r])),own=new Set(changes.map(x=>byUid.has(x.uid)?id(byUid.get(x.uid),x.k):''))
 const rest=diffs().filter(({r,k})=>!own.has(id(r,k))).map(({r,k})=>({uid:r.uid,k,value:r[k]}))
 const pack=({uid,k,value,old})=>k==='note200'?{uid,k,value,old}:{uid,k,value}
 const result=await request('/apply',{stamp:snapshot.stamp,root:root.filename,changes:changes.map(pack),...Object.keys(typed).length?{typed200:typed}:{},...partial?{partial200:true}:{},...soft?{tieSoft200:true}:{}})
 const to=uid=>result.mapping?.[uid]||uid
 for(const x of changes)if(x.k==='note200')notes200.map.set(to(x.uid),x.value)
 before?.(result,to)
 loadMappedSnapshot({...result,rest200:rest})
 setTimeout(recordAsk200,0)
 return result
}
// A document of the object could not be written, so nothing was. again(true) writes without such documents.
function paperStop200(e,again){
 const text=String(e.message||'')
 // Some file could not be brought back: the whole text of the error has to be seen.
 if(!text.startsWith(PAPERS200)||text.includes('Ошибка восстановления'))return false
 const why=text.slice(PAPERS200.length).replace(/ · Операция отменена[\s\S]*$/,'').replace(/\s*Ничего не записано\.$/,'')
 modal('Ничего не записано','<p>'+esc(why)+'</p><p>Файлы остались прежними. Освободите документ и повторите. Можно записать и без него: в нём останется старое имя, и программа отметит это расхождение.</p><button type="button" id="partial200">Записать без этих документов</button>',()=>{setTimeout(()=>again(false),0)},'Повторить')
 $('partial200').onclick=()=>{$('dlg').close();setTimeout(()=>again(true),0)}
 return true
}
// What of a text typed in a stamp belongs to the model. was: the text of the file, old: what the model has now.
function stampCore200(text,was,old,k){
 const t=String(text||'').trim(),a=String(was||'').trim(),n=plainText200(a).length-plainText200(old).length
 if(k==='mark'){
  const tail=n>0&&plainText200(a).startsWith(plainText200(old))?a.replace(/\s+/g,'').slice(-n):''
  if(tail&&t.toLowerCase().endsWith(tail.toLowerCase()))return t.slice(0,-tail.length).trim()
  return /^(.*\d)\s*(?:СБ|П?Э\d|МЧ|ГЧ|ТЧ|УЧ|МЭ|ПЗ|ТУ)$/i.exec(t)?.[1]||t
 }
 const kind=/^([\s\S]*?\S)\s+(?:(?:сборочный|габаритный|монтажный|электромонтажный|упаковочный|теоретический)\s+черт[её]ж|схема\s|перечень\s+элементов)[\s\S]*$/i.exec(t)
 return oneLine200(kind?kind[1]:t)
}
// {name, mark} of the edits of a drawing that are a new name of its model, not a correction of the stamp alone.
function stampOwn200(row){
 const m=row.model,out={}
 if(!m?.uid||!m.file||!row.canFill||!inProject83(m))return out
 for(const k of ['name','mark']){
  if((row.draft[k]||'')===(row.original[k]||'')||!oneLine200(row.draft[k]))continue
  const core=stampCore200(row.draft[k],row.original[k],m[k],k)
  if(core&&plainText200(core)!==plainText200(m[k]))out[k]=core
 }
 // The material of a part: the model takes only a known one, КОМПАС needs its density.
 const mat=!m.a&&(row.draft.mat||'')!==(row.original.mat||'')&&plainText200(row.draft.mat),known=mat&&mats.find(x=>plainText200(x)===mat)
 if(known&&mat!==plainText200(m.mat))out.mat=known
 return out
}
// A material typed in the stamp that no library knows: the model cannot take it, the user is told before the writing.
function stampLone200(row){
 const v=oneLine200(row.draft.mat),m=row.model
 if(!v||!m?.uid||!m.file||m.a||(row.draft.mat||'')===(row.original.mat||'')||plainText200(v)===plainText200(m.mat)||stampOwn200(row).mat)return ''
 return '<br><span class="muted">Материал останется только в штампе: в библиотеке его нет, модель его не примет, связь с ней порвётся.</span>'
}
function stampOwnHtml200(row,own){
 return Object.entries(own).map(([k,v])=>'<br><span class="own200">'+(row.model.a?'Сборка':'Деталь')+' · '+esc(labels[k])+': '+esc(row.model[k]||'—')+' → <b>'+esc(v)+'</b></span>').join('')
}
// rows: drawings with edits, own: Map(key → stampOwn200). The models, their assemblies, specifications and stamps in one writing.
async function stampModels200(rows,own,partial=false){
 const changes=[],typed={}
 for(const row of rows){
  const mine=own.get(row.key)
  if(!mine)continue
  for(const [k,value] of Object.entries(mine)){
   changes.push({uid:row.model.uid,k,value,old:row.model[k]||''})
   ;(typed[row.key]??={})[k==='name'?1:k==='mat'?3:2]=row.draft[k]
  }
 }
 return applyModels200({changes,typed,partial,before:()=>{for(const row of rows)for(const k of Object.keys(own.get(row.key)||{}))row.original[k]=row.draft[k]}})
}
// ---- a writing that was cut off: the program was closed or the power went off
async function unfinished200(){
 let items=[]
 try{items=(await request('/history',{unfinished:true})).items}catch{return}
 const x=items[0]
 if(!x||$('dlg').open)return
 modal('Прошлая запись не закончена','<p>'+esc(x.date)+' программа меняла файлы и была прервана. Часть файлов могла остаться новой, часть прежней:</p><div class="review">'+x.files.map(f=>'<p>'+esc(f)+'</p>').join('')+'</div><p>Вернуть их, какими они были до этой записи? То, что лежит сейчас, сохранится в папке «Перед восстановлением».</p><button type="button" id="leave200">Оставить как есть</button>',()=>{
  setTimeout(()=>task('Возвращаю файлы…',async()=>{await request('/history',{back:x.id});loadSnapshot(await request('/update'));noteStatus('Файлы возвращены · '+x.files.length)}),0)
 },'Вернуть файлы')
 $('leave200').onclick=()=>{$('dlg').close();request('/history',{leave:x.id}).catch(()=>{})}
}
