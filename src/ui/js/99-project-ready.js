// «К сдаче» (the second tab of 99-project-center.js): what the program knows about the project before it is handed over.
// A group: {name, bad, missing, total, off, note, read}. «Замечаний нет» is said only for what has been checked: an unread file, a check
// that is switched off and an object without data are named apart. No per cent: the checks are not of one weight.
const readySigns200=[['110','Разраб.'],['111','Пров.'],['114','Н.контр.'],['115','Утв.']]
const readyReads200={draws:'Прочитать',dims:'Прочитать размеры',spec:'Сверить',stamps:'Прочитать штампы СП'}
// What was asked for this window, for one reading of the project: stale (the dates of the files), saved (models saved later), stamps of SPW.
let readyKept200=new WeakMap()
function readyState200(){return readyKept200.get(snapshot)||readyKept200.set(snapshot,{stale:null,saved:null,stamps:new Map()}).get(snapshot)}
// ---- the codes of the classifier. They are measured in its window; the last answer for a file is kept with the version of the file.
function classStore200(){try{return JSON.parse(localStorage.okbspClassCodes||'{}')}catch{return {}}}
function classKeep200(r,items){
 if(!r||r.outside||!Array.isArray(items))return
 const all=classStore200(),own=all[snapshot.project]??={}
 for(const x of items){
  const list=y=>y?.code?[y.code]:y?.variants?.length?y.variants.map(v=>v.code):y?.mask?[y.mask]:[]
  own[r.filename.toLowerCase()+'|'+x.index]=x.error?{v:r.version,e:x.error}:{v:r.version,c:list(x),more:Object.values(x.features?.purposes||{}).flatMap(list)}
 }
 try{localStorage.okbspClassCodes=JSON.stringify(all)}catch{}
}
function classCheck200(r,kept){
 const own=/(?:^|\.)(7[1-6]\d{4})(?:\.|$)/.exec(r.mark||'')?.[1],x=kept[r.filename.toLowerCase()+'|'+(r.emb||0)]
 if(!own)return null
 if(!x)return {miss:'Код '+own+' не сверен с моделью'}
 if(x.v!==r.version)return {miss:'Модель изменилась после измерения'}
 if(x.e)return {miss:'Не измерено · '+x.e}
 const step=c=>c.replace(/_+$/,''),fits=c=>step(c)&&own.startsWith(step(c))
 if([...x.c,...x.more||[]].some(fits))return {}
 return x.c.length?{bad:'В обозначении '+own+', по модели '+x.c.join(' или ')}:{miss:'По модели код не определён'}
}
function centerReady200(){
 const groups=[],docs=new Map(),specs=specList181(),models=new Map(),state=readyState200(),purchased=r=>purchaseKinds.includes(kind(r))
 const add=(name,bad,missing,total,more={})=>groups.push({name,bad,missing,total,off:[],...more})
 const names=(prefix,keys)=>keys.filter(k=>off130(prefix+k)).map(k=>checks130.flatMap(g=>g[1]).find(x=>x[0]===prefix+k)?.[1]||k)
 for(const r of data){
  if(r.excluded||!r.file||!inProject83(r))continue
  for(const key of r.docs||[])if(/\.cdw$/i.test(snapshot.files[key]||'')&&!docs.has(key))docs.set(key,r)
  if(/[.](m3d|a3d)$/i.test(r.filename)&&!unchecked113(r)&&!purchased(r))models.set(r.file+'|'+(r.emb||0),r)
 }
 const doc=(key,text)=>({key,r:docs.get(key)||specs.get(key),text}),own=[...models.values()],parts=own.filter(r=>/\.m3d$/i.test(r.filename))
 const waits=centerChanges200()
 add('Незаписанные правки',waits.length?[{tab:true,file:'Открыть список',text:'Правок · '+waits.length+'. Проверки ниже считают их незаписанными.'}]:[],[],1)
 add('Данные проекта',(state.saved||[]).map(name=>({file:name,go:()=>$('update').click(),text:'Файл сохранён после чтения. Нажмите «Обновить»'})),state.saved?[]:[{file:'Файлы моделей',go(){},text:'Даты файлов не сверены'}],models.size)
 // The counters of «Структура» look at the files; one file is one line.
 const once=list=>[...new Map(list.map(r=>[r.file,r])).values()],lack=k=>once(data.filter(r=>!r.excluded&&inProject83(r)&&!purchased(r)&&!unchecked113(r)&&quickMatch(r,k)))
 add('Комплект документов',[...lack(4).map(r=>({r,text:'Нет чертежа детали'})),...lack(5).map(r=>({r,text:'Нет сборочного чертежа'})),...lack(6).map(r=>({r,text:'Нет спецификации'}))],[],models.size,{off:names('',['docs','spw'])})
 add('Обозначения моделей',own.filter(r=>!String(r.mark||'').trim()).map(r=>({r,text:'Обозначение не заполнено'})),[],own.length)
 add('Материалы деталей',parts.filter(r=>!String(r.mat||'').trim()).map(r=>({r,text:'Материал не задан'})),[],parts.length)
 const reading=local&&!snapshot.settled200
 add('Структура и связи',structureRemarks181().map(({r,text})=>({r,text:text.join(' · ')})),reading?[{file:'Проект',go(){},text:'Ещё читается'}]:[],models.size,{off:names('',['name','mark','idx','src','dup','link'])})
 const rows=zones200.project===snapshot.project?zones200.rows:new Map(),wrong=[],unread=[],signs=[],unsigned=[],loose=[],unknown=[]
 for(const key of docs.keys()){
  const x=rows.get(key),bad=!x||x.unread200||x.old200||x.error
  if(bad){const text=x?.error||(x?.old200?'Чертёж новее прочитанного':'Чертёж ещё не прочитан');unread.push(doc(key,text));unsigned.push(doc(key,text))}
  else{
   const list=zoneIssues200(x),empty=readySigns200.filter(([n])=>!String(x.draft['stamp:0:'+n]||'').trim())
   if(list.length)wrong.push(doc(key,list.map(i=>i.label||i.text).join(' · ')))
   if(empty.length)signs.push(doc(key,'Пусто: '+empty.map(s=>s[1]).join(', ')))
  }
  const live=dimsGot200(key),known=dims200.known.get(key),d=live?.free?live:known?.free?known:null
  if(!dimsOn200(key))unknown.push(doc(key,'Проверка размеров выключена'))
  else if(!d||x?.version&&d.version&&d.version!==x.version)unknown.push(doc(key,'Размеры не прочитаны'))
  else if(d.missed)unknown.push(doc(key,'Размеры прочитаны не все'))
  else if(dimFree200(key,d).length)loose.push(doc(key,'Отвязаны размеры · '+dimFree200(key,d).length))
 }
 add('Штампы и требования чертежей',wrong,unread,docs.size,{off:names('dw:',['name','mark','mat','first','code','tt','ra','link','pos']),read:unread.some(x=>!rows.get(x.key)?.error)?'draws':''})
 for(const [key,r] of specs){
  if(r.excluded||!inProject83(r))continue
  const cells=state.stamps.get(key)
  if(!cells||cells.error)unsigned.push(doc(key,cells?.error||'Штамп СП не прочитан'))
  else{const empty=readySigns200.filter(([n])=>!String(cells[n]||'').trim());if(empty.length)signs.push(doc(key,'Пусто: '+empty.map(s=>s[1]).join(', ')))}
 }
 const own2=[...specs].filter(([,r])=>!r.excluded&&inProject83(r))
 add('Подписи',signs,unsigned,docs.size+own2.length,{note:'Фамилии в графах Разраб., Пров., Н.контр., Утв. Т.контр. и даты не проверяются.',read:own2.some(([k])=>!state.stamps.get(k)||state.stamps.get(k).error)?'stamps':unread.length?'draws':''})
 add('Привязка размеров',loose,unknown,docs.size,{read:dimCheckOn200()&&unknown.length?'dims':''})
 const bad=[],unsure=[]
 for(const [key,r] of own2){
  const got=specChecks181.get(key)
  if(!Array.isArray(got?.issues)||got.error){unsure.push(doc(key,got?.error||'Ещё не сверено'));continue}
  got.issues.forEach((x,i)=>{
   if(sbOff190(r,x)||!['error','warn','unchecked'].includes(x.level))return
   (x.level==='unchecked'?unsure:bad).push({key,r,text:x.text||x.message||specLevels181[x.level],go:()=>goRemark200(key,i)})
  })
 }
 add('СП ↔ СБ',bad,unsure,own2.length,{read:own2.length?'spec':''})
 const late=[],unasked=[],stale=new Map((state.stale||[]).map(x=>[x.key,x]))
 for(const key of [...docs.keys(),...own2.map(x=>x[0])]){
  const x=stale.get(key),pdf=docs.has(key)?drawingPdf200(key):snapshot.specPdf?.[key]
  if(!pdf)late.push(doc(key,'PDF не найден'))
  else if(!state.stale)unasked.push(doc(key,'Даты не сверены'))
  else if(x)late.push(doc(key,x.late?'Чертёж старше модели':'PDF старше документа'))
 }
 add('Актуальность PDF и чертежей',late,unasked,docs.size+own2.length)
 const kept=classStore200()[snapshot.project]||{},codes=parts.map(r=>[r,classCheck200(r,kept)]).filter(x=>x[1])
 add('Коды ЕСКД',codes.filter(x=>x[1].bad).map(([r,x])=>({r,text:x.bad})),codes.filter(x=>x[1].miss).map(([r,x])=>({r,text:x.miss})),codes.length,{note:'Сверяются только детали, уже измеренные в «Классификаторе». Сам он отсюда не запускается.'})
 const skipped=once(data.filter(r=>r.file&&!r.excluded&&inProject83(r)&&unchecked113(r)))
 return {groups,skipped}
}
function readySay200({groups}){
 const n=f=>groups.filter(f).length,bad=n(g=>g.bad.length),miss=n(g=>!g.bad.length&&g.missing.length)
 return [bad?'С замечаниями · '+bad:'',miss?'Не проверено · '+miss:'',n(g=>!g.bad.length&&!g.missing.length&&g.total)?'Без замечаний · '+n(g=>!g.bad.length&&!g.missing.length&&g.total):''].filter(Boolean).join(' / ')
}
function readyHtml200({groups,skipped},{link,button,open}){
 return groups.map(g=>{
  const calm=!g.bad.length&&!g.missing.length,words=[g.bad.length?'<span class="warn">Проверить · '+g.bad.length+'</span>':'',g.missing.length?'<span class="muted">Не проверено · '+g.missing.length+'</span>':'',calm?g.total?'<span class="'+(g.off.length?'muted':'okCenter')+'">Замечаний нет</span>':'<span class="muted">Нет объектов</span>':'',g.off.length?'<span class="muted">часть проверок выключена</span>':''].filter(Boolean).join('')
  const lines=(title,list)=>list.length?'<h4>'+title+'</h4>'+list.map(x=>'<div class="problemCenter">'+link(x)+'<span>'+esc(x.text)+'</span></div>').join(''):''
  const inside=(g.note?'<p class="muted">'+esc(g.note)+'</p>':'')+(g.off.length?'<p class="muted">Выключено в настройках: '+esc(g.off.join(', '))+'.</p>':'')+lines('Проверить',g.bad)+lines('Не проверено',g.missing)
  const act=g.read&&local?button(readyReads200[g.read],'read:'+g.read):''
  return '<div class="groupCenter">'+(inside?'<details data-name="'+g.name+'"'+(open.has(g.name)?' open':'')+'><summary><b>'+g.name+'</b>'+words+'</summary>'+inside+'</details>':'<div class="calmCenter"><b>'+g.name+'</b>'+words+'</div>')+act+'</div>'
 }).join('')+(skipped.length?'<p class="muted">Сняты с проверки вручную · '+skipped.length+': '+esc(skipped.map(r=>baseName77(r.filename)).join(', '))+'.</p>':'')
}
// Only the dates of the files and the answers kept from before: КОМПАС is not needed.
async function readyQuick200(mine){
 if(!local)return
 const state=readyState200()
 await zonesLoad200()
 if(!mine())return
 const [stale,saved]=await Promise.all([request('/stale200'),request('/preflight',{stale:true,changes:[],all:true})])
 state.stale=stale.items;state.saved=saved.stale
}
/** kind: draws, dims, spec, stamps — by the button of a group. mine() is false once the window is closed or another button is pressed. */
async function readyRead200(kind,mine,status){
 const state=readyState200(),view=snapshot,name=key=>baseName77(view.files[key]||''),specs=[...specList181()].filter(([,r])=>!r.excluded&&inProject83(r)).map(x=>x[0])
 const each=async(keys,fn)=>{
  let i=0
  for(const key of keys){
   if(!mine())return
   status(++i+' / '+keys.length+' · '+name(key))
   await fn(key)
  }
 }
 if(kind==='draws'){
  for(let rest=[...zones200.rows.values()].filter(r=>r.unread200||r.old200).map(r=>r.key);rest?.length&&mine();){
   status('Читаю чертежи · осталось '+rest.length)
   const part=await request('/cdw',{budget:true,keys:rest,quiet:true})
   if(snapshot!==view)return
   zoneTake200(part.items,true);rest=part.rest
  }
  zonesPaint200()
 }
 if(kind==='spec')await each(specs,key=>runSpec181([key]))
 if(kind==='stamps')await each(specs.filter(k=>!state.stamps.get(k)||state.stamps.get(k).error),async key=>{
  try{state.stamps.set(key,(await request('/spwStamp200',{spw:key})).cells)}catch(e){state.stamps.set(key,{error:e.message})}
 })
 if(kind==='dims'){
  const keys=[...new Set(data.filter(r=>!r.excluded&&inProject83(r)).flatMap(r=>r.docs||[]))].filter(k=>/\.cdw$/i.test(view.files[k]||'')&&!dimsGot200(k)?.free&&!dims200.known.get(k)?.free)
  await each(keys,async key=>{
   try{const got=await request('/dims200',{key,quiet:true});if(snapshot===view&&got.state==='ready')dims200.got.set(key,got)}
   catch(e){status(name(key)+' · '+e.message)}
  })
  scheduleCount181()
 }
}
