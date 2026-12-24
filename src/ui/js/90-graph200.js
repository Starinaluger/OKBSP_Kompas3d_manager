// What a writing will touch, from the graph of the assembly (18-graph.py), in the windows before the writing. The answer comes a
// moment after the window: it is not waited for, and nothing is shown when the server did not give it.
const graphTitle200={asm:'Сборки',part:'Детали',spec:'СП',draw:'Чертежи',pdf:'PDF'}
// chosen: a Set with the numbers of the changes that are on, null — all of them.
function graphHtml200(plan,chosen=null){
 const on=by=>!chosen||by.some(i=>chosen.has(i))
 const files=plan.files.filter(x=>on(x.by)).map(x=>({...x,say:Object.entries(x.why).filter(([,by])=>on(by)).map(([w])=>w).join(', ')}))
 const line=(title,list,state)=>{
  if(!list.length)return ''
  const names=[...new Set(list.map(x=>x.name))],short=names.slice(0,4).join(', ')+(names.length>4?' и ещё '+(names.length-4):'')
  return '<div title="'+esc(list.map(x=>x.name+' · '+x.say).join('\n'))+'"><span>'+title+'</span><b>'+esc(short)+'</b><em class="'+state[0]+'">'+state[1]+'</em></div>'
 }
 const part=(act,state)=>Object.entries(graphTitle200).map(([kind,title])=>line(title,files.filter(x=>x.act===act&&x.kind===kind),state)).join('')
 const html=part('write',['','запишется'])+part('old',['muted','останется прежним'])+part('outside',['warn','проверьте сами'])
 return (html?'<div class="places200">'+html+'</div>':'')+(plan.unread?'<p class="muted">Ссылки прочитаны не у всех файлов папки: '+plan.unread+'. Перед записью программа проверит и их.</p>':'')
}
// Fills #graph200 of the open window. Returns a function that draws it anew for the chosen changes.
// keep: which of the files are worth a line in this window.
function graphInto200(changes,chosen=null,keep=null){
 const box=$('graph200')
 let plan=null
 const draw=()=>{if(plan&&box?.isConnected)box.innerHTML=graphHtml200(plan,chosen)}
 if(box&&local&&changes.length)request('/graph200',{changes:changes.map(({uid,k})=>({uid,k}))}).then(x=>{plan=keep?{...x,files:x.files.filter(keep)}:x;draw()}).catch(e=>console.warn('graph200',e))
 return next=>{chosen=next;draw()}
}

// The graph of one object is the place where it is edited (the user's decision of 2026-12-24: it is to replace the card and «Связи»).
// At the left the object with its fields, at the right the files bound to it with the properties they carry.
// - A field in focus lights the files that a new text will reach and dims the others; the new text stands in them at once.
// - A cross is pressed: a small menu says what differs and which side to take. The choice waits as an edit does.
// - Nothing is written before «Записать». The edits of the fields are those of the table (applyEdit60), so they wait when the
//   window is closed; a model goes through applyModels200, a stamp alone through zoneWrite200.
const graphActs200={write:['запишется','write'],old:['останется прежним','old'],outside:['проверьте сами','out']}
const webFields200=['mark','name','idx','mat']
// Every edited property has a colour of its own: the field, the word at each file it reaches, the new text there and the line to it.
const webTags200={mark:'обозначение',name:'наименование',idx:'имя файла',mat:'материал',color:'цвет',finish:'цвет',section130:'раздел СП',layer:'слой',virtualMass46:'масса'}
const webHue200=k=>k==='link'?'idx':webFields200.includes(k)?k:'other'
let web200=null
// The choices that are not edits of the table: heal — a name that is right in the model and is written once more to the files that
// have fallen behind; stamps — texts of a stamp; keep — stamps that must not follow the new material. They belong to an object and
// stay while the user walks along the graph: «Записать» takes them all, with the edits of the table.
var webWait200=new Map()
const webKey200=r=>r.file?r.file+'|'+(r.emb||0):r.uid
function webWaitOf200(r){
 if(webWait200.project!==snapshot.project){webWait200.clear();webWait200.project=snapshot.project}
 const k=webKey200(r)
 return webWait200.get(k)||webWait200.set(k,{heal:new Set(),stamps:new Map(),keep:new Set()}).get(k)
}
function webStamps200(r,mat=r.mat){
 const wait=webWaitOf200(r),out=new Map([...wait.stamps].map(([k,v])=>[k,{...v}]))
 // The new material of a part goes on to the stamps of its own drawings.
 if(r.file&&!r.a&&mat!==initial[r.id].mat)for(const k of r.docs||[])if(!wait.keep.has(k)&&!zones200.rows.get(k)?.lock&&(drawFacts200(r,k)||[]).some(f=>f.k==='mat'))(out.get(k)||out.set(k,{}).get(k)).mat=mat
 return out
}
// What waits for «Записать»: [{r, changes, stamps}], one for each object.
function webJobs200(){
 const jobs=new Map(),seen=new Set(),job=r=>jobs.get(webKey200(r))||jobs.set(webKey200(r),{r,changes:[]}).get(webKey200(r))
 for(const {r,k,old} of diffs()){
  const p=data[r.parent],id=k==='note200'?[k,p?.file,p?.emb,r.filename,r.emb,r.name,r.mark].join('|'):r.file&&k==='idx'?r.file+'|idx':r.file&&['name','mark','mat','color','finish'].includes(k)?webKey200(r)+'|'+k:r.uid+'|'+k
  if(!seen.has(id)){seen.add(id);job(r).changes.push({uid:r.uid,k,value:r[k]??'',old:k==='note200'?notes200.map.get(r.uid)||'':old??''})}
 }
 for(const r of data){
  const x=webWait200.get(webKey200(r))
  if(!x||!x.heal.size&&!x.stamps.size)continue
  for(const k of x.heal)if(!job(r).changes.some(c=>c.k===k))job(r).changes.push({uid:r.uid,k,value:r[k]??'',old:initial[r.id][k]??''})
  job(r)
 }
 for(const j of jobs.values())j.stamps=webStamps200(j.r)
 return [...jobs.values()]
}
function graphAct200(r,key){if(local&&/\.spw$/i.test(snapshot.files[key]||''))return [['Показать граф…',()=>showSpecGraph200(key)]];return local&&r&&(r.file||r.parent!=null)?[['Показать граф…',()=>showGraph200(r,key)]]:[]}

// How a file is bound to the object and which of its properties it carries. {say, own, facts: [{k, title, now, raw, state, tip, fix}]}.
// The judges are those of the card: places200 (89-record200.js) for the names, drawFacts200 (23-links.js) for the drawing.
function bondOf200(r,n){
 const was=initial[r.id]||r,key=n.key,own=n.kind==='draw'&&r.docs?.includes(key),facts=[]
 const place=places200(r).find(p=>p.file===n.file&&p.kind!=='file')
 const add=(k,title,now,state,tip='',raw=now)=>{if(now||state!=='ok')facts.push({k,title,now:now||'пусто',raw:raw||'',state,tip})}
 const names=now=>{for(const k of ['mark','name']){const bad=place.bad.find(b=>b.k===k);if(bad||was[k]||now?.[k])add(k,drawFields[k],oneLine200(now?.[k]),bad?'bad':place.state==='ok'?'ok':'wait',bad?'в модели «'+plain150(was[k])+'»':place.state==='ok'?'':'файл новее, сверьте с КОМПАСом',now?.[k])}}
 if(own){
  const row=zones200.rows.get(key)
  for(const x of drawFacts200(r,key)||[]){add(x.k,x.title,x.now,x.state,x.say,row.original[x.k]);if(facts.length)facts[facts.length-1].fix=x.fix}
  return {say:r.a?'сборочный чертёж':'чертёж детали',own:true,facts,note:facts.length?'':'ещё не прочитан'}
 }
 if(place&&['spec','sheet'].includes(place.kind)){
  const say=place.kind==='sheet'?'своя спецификация':'строка в спецификации'
  if(place.state==='unread'||place.state==='gone')return {say,own:true,facts,note:place.state==='gone'?'файла нет':'ещё не прочитана'}
  if(place.state==='none')add('row','Строка','в СП её нет','bad')
  else{if(place.now?.pos)add('pos','Позиция',String(place.now.pos),!r.pos130||String(r.pos130)===String(place.now.pos)?'ok':'warn','в сборке '+r.pos130);names(place.now)}
  return {say,own:place.kind==='sheet',facts}
 }
 if(n.kind==='asm'&&place){
  const count=data.filter(x=>x.filename===r.filename&&(r.file||x.uid===r.uid)&&(x.emb||0)===(r.emb||0)&&data[x.parent]?.filename===n.file)
  const one=count.length?count.filter(x=>x.parent===count[0].parent).reduce((s,x)=>s+(x.qty||0),0):0
  if(one)add('qty','Количество',one+' шт.','')
  names(place.now)
  return {say:'стоит в сборке',facts}
 }
 return {say:{draw:'этот объект есть на видах',asm:n.col>1?'сборка выше':'ссылается на файл',spec:'спецификация'}[n.kind]||'ссылается на файл',facts}
}
// What a file is: a dot of the colour of its type, square for an assembly (the user's choice of 2026-12-24 over badges with words).
// The list of the composition has the legend, the nodes say the type in words under the name.
const graphTypes200={root:'сборка',sub:'сборка',part:'деталь',fastener:'крепёж',bought:'покупное',other:'прочее',virtual:'виртуальная',spec:'спецификация',draw:'чертёж'}
const graphType200=(kind,row)=>{const k=row?typeKey64(row):{spec:'spec',draw:'draw',asm:'sub'}[kind]||'part';return k==='root'?'sub':k}
function graphBadge200(kind,row){
 const k=graphType200(kind,row)
 return '<span class="dot200" data-type200="'+k+'" role="img" aria-label="'+graphTypes200[k]+'" title="'+graphTypes200[k]+'"></span>'
}
function graphLegend200(rows){
 const have=new Set(rows.map(x=>graphType200('',x)))
 return '<div class="legend200">'+Object.keys(graphTypes200).filter(k=>k!=='root'&&have.has(k)).map(k=>'<span><span class="dot200" data-type200="'+k+'"></span>'+graphTypes200[k]+'</span>').join('')+'</div>'
}
// The window of the graph stands over the page and blocks nothing (the user's request of 2026-12-24). It is dragged by its head, folded
// to it, resized by its corner; × or Esc inside closes it. Without the pin it follows the row chosen in the table, with the pin it keeps
// its object. Its place, the fold and the pin are look.graphWin200. Another project hides it, coming back shows it again.
Object.assign(paths,{winFold200:'M5 18h14',winOpen200:'M5 5h14v14H5z',winClose200:'M6 6l12 12M18 6L6 18'})
const graphWin200=document.createElement('section')
graphWin200.id='graphWin200';graphWin200.hidden=true;graphWin200.tabIndex=-1;graphWin200.setAttribute('role','dialog')
graphWin200.innerHTML='<header><b></b><button type="button" data-win200="pin">'+icon('mPin200')+'</button><button type="button" data-win200="fold"></button><button type="button" data-win200="close" title="Закрыть · Esc" aria-label="Закрыть">'+icon('winClose200')+'</button></header><div class="graphBody200"></div>'
document.body.append(graphWin200)
const graphAt200=()=>look.graphWin200??={}
function placeGraph200(){
 const at=graphAt200(),el=graphWin200,fold=!!at.fold,w=Math.max(360,Math.min(at.w||830,innerWidth-12)),h=Math.max(200,Math.min(at.h||Math.min(640,Math.round(innerHeight*.62)),innerHeight-12))
 el.classList.toggle('fold200',fold)
 el.style.width=(fold?Math.min(w,400):w)+'px';el.style.height=fold?'':h+'px'
 el.style.left=Math.max(4,Math.min(at.x??14,innerWidth-(fold?Math.min(w,400):w)-4))+'px'
 el.style.top=Math.max(4,Math.min(at.y??innerHeight-h-44,innerHeight-(fold?42:h)-4))+'px'
 const say=(k,title,on)=>{const b=el.querySelector('[data-win200='+k+']');b.title=title;b.setAttribute('aria-label',title);if(on!==undefined)b.setAttribute('aria-pressed',String(on));return b}
 say('pin',at.pin?'Закреплено на этом объекте · щёлкните, чтобы окно следило за выбранной строкой':'Закрепить на этом объекте · сейчас окно следит за выбранной строкой',!!at.pin)
 say('fold',fold?'Развернуть':'Свернуть до заголовка').innerHTML=icon(fold?'winOpen200':'winFold200')
}
function foldGraph200(on){graphAt200().fold=on;savePrefs();placeGraph200();if(!on)web200?.place()}
function closeGraph200(){graphWin200.hidden=true;graphWin200.on200='';graphWin200.sign200='';graphWin200.turn200=(graphWin200.turn200||0)+1;web200=null;graphWin200.lastChild.replaceChildren()}
{
 const el=graphWin200,head=el.querySelector('header')
 head.addEventListener('pointerdown',e=>{
  if(e.button||e.target.closest('button'))return
  const r=el.getBoundingClientRect(),x=e.clientX,y=e.clientY
  let moved=false
  head.setPointerCapture(e.pointerId)
  head.onpointermove=v=>{
   if(!moved&&Math.hypot(v.clientX-x,v.clientY-y)<4)return
   moved=true;Object.assign(graphAt200(),{x:Math.round(r.left+v.clientX-x),y:Math.round(r.top+v.clientY-y)});placeGraph200()
  }
  head.onlostpointercapture=()=>{
   head.onpointermove=head.onlostpointercapture=null
   if(!moved)return
   const now=el.getBoundingClientRect();Object.assign(graphAt200(),{x:Math.round(now.left),y:Math.round(now.top)});savePrefs()
  }
 })
 head.addEventListener('dblclick',e=>{if(!e.target.closest('button'))foldGraph200(!graphAt200().fold)})
 head.addEventListener('click',e=>{
  const k=e.target.closest('[data-win200]')?.dataset.win200
  if(k==='close')closeGraph200()
  else if(k==='fold')foldGraph200(!graphAt200().fold)
  else if(k==='pin'){graphAt200().pin=!graphAt200().pin;savePrefs();placeGraph200();webWinSync200()}
 })
 // The one touched last lies above: this window or «Замечания».
 el.addEventListener('pointerdown',()=>{el.size200=[el.offsetWidth,el.offsetHeight];el.style.zIndex=56},true)
 remarksWin200.addEventListener('pointerdown',()=>{el.style.zIndex=54},true)
 el.addEventListener('pointerup',()=>{
  const w=el.offsetWidth,h=el.offsetHeight,old=el.size200
  if(!graphAt200().fold&&old&&(old[0]!==w||old[1]!==h)){Object.assign(graphAt200(),{w,h});savePrefs()}
 })
 el.addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented)return;e.preventDefault();e.stopPropagation();if(!web200?.esc())closeGraph200()})
 addEventListener('resize',()=>{if(!el.hidden)placeGraph200()})
 new ResizeObserver(()=>{if(!el.hidden&&!graphAt200().fold)web200?.place()}).observe(el)
}
// back: the objects gone through before, for the arrow.
function showGraph200(r,key,back=[],error=''){
 if($('dlg').open)$('dlg').close()
 graphAt200().fold=false;graphWin200.hidden=false;graphWin200.on200=snapshot.project;graphWin200.style.zIndex=56
 placeGraph200();webWinLoad200(r,key,back,error);graphWin200.focus({preventScroll:true})
}
// A name for the arrow back; what stands there now: a row of the table or a specification (91-spec-graph200.js).
const webName200=x=>!x?'':x.spec200?x.name:[shortIndex(x),plain150(x.name||'')].filter(Boolean).join(' ')
const webBack200=back=>{const b=back.at(-1);return b?.spec200?b:data.find(y=>y.uid===b?.uid)}
const graphPick200=()=>{const r=anchor!=null&&data[anchor];return r&&(r.file||r.parent!=null)&&!r.out182?r:null}
async function webWinLoad200(r,key,back=[],error=''){
 const el=graphWin200,body=el.lastChild,turn=el.turn200=(el.turn200||0)+1,title=r.spec200?r.name:r.file?baseName77(r.filename):plain150(r.name||'Без имени')
 el.sign200=[snapshot.project,snapshot.stamp,r.uid].join('|');el.pick200=graphPick200()?.uid
 el.querySelector('header b').textContent=title;el.querySelector('header').title=title+'\nПеретащите за заголовок · двойной щелчок — свернуть';el.setAttribute('aria-label','Граф · '+title)
 if(r.spec200)return specWinLoad200(r,back,error,turn)
 if(!body.firstChild||!body.querySelector('.webBox200'))body.innerHTML='<p class="muted">Собираю связи…</p>'
 try{
  const net=await request('/graph200',{uid:r.uid})
  if(r.docs?.some(k=>!zones200.rows.has(k)))await zonesLoad200()
  const row=data.find(x=>x.uid===r.uid)
  if(el.turn200!==turn||!row)return
  const old=body.querySelector('#web200'),same=web200?.uid===row.uid&&old?.querySelector('.webBox200'),at=same?[same.scrollLeft,same.scrollTop]:null,box=document.createElement('div')
  box.id='web200';box.className='web200'
  body.append(box)
  web200=webMount200(box,row,net,{key,back,error,id:'web200-',show:webWinLoad200,hold:x=>{el.pick200=x.uid}})
  for(const x of [...body.children])if(x!==box)x.remove()
  if(at)box.querySelector('.webBox200').scrollTo(...at)
 }catch(e){if(el.turn200===turn){web200=null;body.innerHTML='<p class="muted">'+esc(e.message)+'</p>'}}
}
// After every change of the table and of the chosen row.
function webWinSync200(){
 const el=graphWin200
 if(!el.on200)return
 el.hidden=el.on200!==snapshot?.project
 if(el.hidden){el.sign200='';return}
 if(web200?.busy||web200?.typed)return
 const pick=graphPick200(),uid=el.sign200.split('|').slice(2).join('|')||web200?.uid
 if(!graphAt200().pin&&pick&&pick.uid!==el.pick200){
  // The arrows run over the rows: only the row they stop at is drawn.
  clearTimeout(el.timer200)
  el.timer200=setTimeout(()=>{const now=graphPick200();if(now&&el.on200===snapshot?.project&&!graphAt200().pin&&!web200?.busy&&!web200?.typed&&now.uid!==el.pick200)webWinLoad200(now)},120)
  return
 }
 const r=uid.startsWith('spw|')?snapshot.files[uid.slice(4)]&&specObject200(uid.slice(4)):data.find(x=>x.uid===uid)
 if(!r){web200=null;el.lastChild.innerHTML='<p class="muted">Этого объекта больше нет в сборке. Выберите строку в «Структуре».</p>';return}
 if(el.sign200!==[snapshot.project,snapshot.stamp,r.uid].join('|'))webWinLoad200(r)
 else web200?.refresh()
}
// host: where the graph stands. {id — the beginning of the ids, show(r,key,back,error), fold — the healthy lines are folded}.
function webMount200(box,r,net,host){
 const {key,back,error}=host
 const keyOf=new Map(Object.entries(snapshot.files).map(([k,f])=>[f,k]))
 for(const n of net.nodes)n.key=keyOf.get(n.file)
 // A PDF is a line of its document, not a file apart.
 for(const [a,b] of net.edges)if(net.nodes[b].kind==='pdf')(net.nodes[a].prints??=[]).push(net.nodes[b])
 const nodes=net.nodes.filter(n=>n.kind!=='pdf'),me=nodes.find(n=>!n.col),rest=nodes.filter(n=>n.col),edges=net.edges.filter(e=>net.nodes[e[1]].kind!=='pdf')
 const w={box,uid:r.uid,error,at:'',typed:null,...webWaitOf200(r),busy:'',more:look.webMore200===true,parts:!!host.fold,open:host.open||new Set()}
 const was=()=>initial[r.id],own=!!r.file,ID=host.id,writable=local&&(own?inProject83(r):canSection130(r)),up=data[r.parent]
 const fields=own?webFields200.filter(k=>k!=='mat'||!r.a):['mark','name','virtualMass46'],now=k=>w.typed?.k===k?w.typed.v:r[k]??''
 for(const n of rest){
  n.bond=bondOf200(r,n)
  for(const p of n.prints||[])n.bond.facts.push({k:'pdf',title:'PDF',now:p.name,raw:'',print:p,state:p.late?(n.bond.own?'warn':'info'):'ok',tip:p.late?'документ сохранён позже':''})
 }
 // Many files that say only «ссылается на файл» are one node with their number; a click opens it.
 const groups=[]
 {
  const plain=new Map()
  for(const n of rest)if(!n.bond.facts.length&&!n.bond.note&&!n.bond.own&&n.file!==snapshot.files[key]&&!edges.some(e=>e[0]===n.id)){const k=n.col+n.bond.say;plain.get(k)?.push(n)||plain.set(k,[n])}
  for(const list of plain.values())if(list.length>3){const g={id:'g'+groups.length,col:list[0].col,list,kind:list[0].kind,name:filesText200(list.length),bond:{say:list[0].bond.say,facts:[]},from:edges.find(e=>e[1]===list[0].id)?.[0]??me.id};for(const n of list)n.group=g;groups.push(g)}
 }
 // ---- what the edits reach
 const edited=()=>diffs().filter(d=>d.r===r).map(d=>d.k),group=k=>k==='mark'?'name':['color','finish'].includes(k)?'mat':k
 const stampsOf=()=>{
  return webStamps200(r,now('mat'))
 }
 const touchedKeys=()=>[...new Set([...w.at?[w.at]:[],...w.typed?[w.typed.k]:[],...edited(),...w.heal])],touched=()=>new Set(touchedKeys().map(group))
 const act=(n,keys,stamps)=>{
  if(stamps.has(n.key))return ['write','штамп']
  const list=[...keys].map(k=>n.does[k]).filter(Boolean)
  return list.find(x=>x[0]==='write')||list[0]
 }
 // The text a line of a file will have, or null when it stays.
 const next=(n,f,stamps)=>{
  const mine=stamps.get(n.key)
  if(mine&&f.k in mine)return mine[f.k]
  if(['name','mark'].includes(f.k)&&(now(f.k)!==was()[f.k]||w.heal.has(f.k))&&(f.state==='bad'||now(f.k)!==was()[f.k])){
   const to=oneLine200(['draw','spec'].includes(n.kind)&&n.bond.own?stampWith200(f.raw,now(f.k),f.k,n.kind==='draw'?n.key:''):now(f.k))
   return to===oneLine200(f.raw)?null:to
  }
  return f.k==='link'&&f.state==='ok'&&now('idx')!==was().idx?now('idx')+r.filename.slice(-4):null
 }
 // The properties that change in a file. One that is only rebuilt after another file has none.
 const tagsOf=(n,keys,stamps)=>{
  const out=new Set(Object.keys(stamps.get(n.key)||{}))
  for(const k of keys){
   const does=n.does[group(k)],f=n.bond.facts.find(f=>f.k===k),changed=String(now(k))!==String(was()[k]??'')||w.heal.has(k)
   if(f&&['name','mark'].includes(k)&&changed){if(next(n,f,stamps)!=null)out.add(k)}
   else if(does?.[0]==='write'&&does[1]!=='перестроение')out.add(k)
  }
  const order=Object.keys(webTags200)
  return [...out].sort((a,b)=>(order.indexOf(a)+1||99)-(order.indexOf(b)+1||99))
 }
 const huesOf=tags=>[...new Set(tags.map(webHue200))],tagHtml=tags=>[...new Map(tags.map(k=>[webTags200[k]||'штамп',k]))].map(([t,k])=>'<b class="tag200" data-edit200="'+webHue200(k)+'">'+t+'</b>').join(' ')
 const hueNode=(node,hues)=>{if(hues.length)node.dataset.edit200=hues.length>1?'many':hues[0];else delete node.dataset.edit200}
 // A line to a file is as many strands as there are properties going along it.
 const wire=(id,cls,hues=[])=>{
  for(const g of box.querySelectorAll('[data-to200="'+id+'"]')){
   const list=hues.length?hues:[''],sign=cls+list.join()
   if(g.sign200===sign)continue
   g.sign200=sign
   g.innerHTML=list.map((k,i)=>{const s=(i-(list.length-1)/2)*3;return '<path class="'+cls+'"'+(k?' data-edit200="'+k+'"':'')+(s?' transform="translate('+s+' '+-s+')"':'')+' d="'+g.dataset.d+'"/>'}).join('')
  }
 }
 // ---- the picture
 const rowOf=n=>data.find(x=>x.file&&x.filename===n.file),open=n=>n.key?'<button type="button" class="open200" data-web200="open" title="Открыть в КОМПАСе" aria-label="Открыть в КОМПАСе · '+esc(n.name)+'">'+icon('box')+'</button>':''
 const fieldHtml=k=>{
  const ro=!writable||k==='idx'&&!own,id=ID+k
  return '<label for="'+id+'">'+(k==='idx'?'Имя файла':esc(labels[k]))+'</label><span class="in200"><input type="text" id="'+id+'" data-in200="'+k+'" value="'+esc(r[k]??'')+'" spellcheck="false" autocomplete="off" maxlength="250"'+(ro?' readonly':'')+(k==='mat'?' list="'+ID+'mats"':'')+'>'+
   (k==='idx'?'<i>'+esc(r.filename.slice(-4))+'</i>':k==='mat'&&writable?'<button type="button" data-web200="mat" title="Справочник материалов" aria-label="Справочник материалов">'+icon('list')+'</button>':'')+'</span>'
 }
 const moreHtml=()=>{
  const layered=own&&up&&inProject83(up),note=noteSession?.items.get(r.noteKey),line=(id,name,html)=>'<label for="'+id+'">'+name+'</label><span class="in200">'+html+'</span>'
  return '<div class="fields200">'+(up?'<label>Раздел СП</label><span class="in200">'+sectionSelect130(r)+'</span>':'')+
   (layered?line(ID+'layer','Слой','<select id="'+ID+'layer" data-in200="layer"><option value="'+esc(r.layer)+'">'+esc(r.layerName71?r.layer+' · '+r.layerName71:r.layer||'—')+'</option></select>'):'')+
   (own&&writable?line(ID+'color','Цвет','<input type="color" id="'+ID+'color" data-in200="color" value="'+esc(r.color||'#808080')+'">'+(r.finish?'<i>оптика '+esc(r.finish)+' %</i>':'')):'')+
   '<label for="'+ID+'note">Комментарий</label><span class="in200"><textarea id="'+ID+'note" data-note200 rows="2" maxlength="8000" placeholder="Общий для всех" '+(note&&!note.conflict?'':'readonly')+'>'+esc(notes[r.uid]||'')+'</textarea></span>'+
   (own?'<span>Изменён</span><span>'+esc(modifiedLabel(r))+'</span><span>Файл</span><span class="path200">'+esc(r.filename)+'</span>':'')+'</div>'+(own?'<button type="button" class="link200" data-web200="attach">Подключить документ…</button>':'')+(skipped71(r)?'<p class="muted">'+esc(skipped71(r))+'</p>':'')+skipBox113(r)
 }
 const inside=data.filter(x=>x.parent===r.id)
 // The sign of a line of the composition: a difference of its own, or somewhere below it.
 const signs=()=>{
  const drawn=drawings88(),out=new Map(),called=webName200
  const whys=x=>[...new Set([...plain150(remarkText200(x,drawn).replace(/\n/g,' · ')).split(/ · |\n/).map(s=>s.replace(/^⚠\s*/,'').trim()).filter(Boolean),
   ...places200(x).filter(p=>p.state==='bad').flatMap(p=>p.bad.map(b=>baseName77(p.file)+': '+drawFields[b.k]+' «'+b.now+'», в модели «'+plain150(initial[x.id]?.[b.k]||'')+'»'))])]
  for(const x of data){
   const why=whys(x)
   if(!why.length)continue
   let p=x,first=true
   while(p&&p!==r){
    if(p.parent===r.id){
     const s=out.get(p.id)||out.set(p.id,{state:'warn',own:[],below:[]}).get(p.id)
     if(first){s.state='bad';s.own.push(...why)}else s.below.push(called(x)+' · '+why[0]+(why.length>1?' и ещё '+(why.length-1):''))
    }
    p=data[p.parent];first=false
   }
  }
  for(const s of out.values()){
   const below=[...new Set(s.below)]
   s.why=[...s.own,...(below.length?['Расхождения внутри · '+below.length,...below.slice(0,8),...(below.length>8?['и ещё '+(below.length-8)]:[])]:[])].join('\n')
  }
  return out
 }
 const meHtml=()=>{
  const signed=inside.length?signs():null,wrong=[...new Set(plain150(remarkText200(r).replace(/\n/g,' · ')).split(' · ').map(s=>s.replace(/^⚠\s*/,'').trim()).filter(Boolean))]
  const same=(own?data.filter(x=>x.file===r.file&&(x.emb||0)===(r.emb||0)):[r]).filter(x=>!x.excluded),count=same.reduce((n,x)=>n+x.total,0)
  const say=[r.a?'сборка':own?types64[typeKey64(r)][0].toLowerCase():'виртуальная позиция',up?(r.qty+(count!==r.qty?' / '+count:''))+' шт.':'',r.mass!=null?massText200(r.mass)+(count>1?' / '+massText200(r.mass*count):'')+' г':'',r.pos130?'поз. '+r.pos130:'',own&&!inProject83(r)?'внешний файл, только чтение':'',r.excluded?'исключён из расчётов':''].filter(Boolean).join(' · ')
  return '<section class="node200 me200'+(!key||me.file===snapshot.files[key]?' mark200':'')+'" data-node200="'+me.id+'"><div class="head200">'+graphBadge200('',r)+'<b>'+esc(own?baseName77(r.filename):plain150(r.name||'Без имени'))+'</b>'+open(me)+'</div><span class="say200">'+esc(say)+'</span>'+
   (wrong.length?'<div class="wrong200"><ul>'+wrong.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><button type="button" class="link200" data-web200="names">Исправить…</button></div>':'')+
   '<div class="fields200">'+fields.map(fieldHtml).join('')+'</div>'+(own&&!r.a&&writable?'<datalist id="'+ID+'mats">'+mats.map(x=>'<option value="'+esc(x)+'"></option>').join('')+'</datalist>':'')+
   (inside.length?'<details data-fold200="parts"'+(w.parts?' open':'')+'><summary>Состав · '+inside.length+(signed.size?' · расходятся '+signed.size:'')+'</summary>'+graphLegend200(inside)+'<div class="kids200">'+branchOrder(inside).map(x=>'<button type="button" data-kid200="'+x.id+'" title="'+esc((signed.get(x.id)?.why||'Расхождений нет')+'\n\nЩелчок — граф этого объекта')+'">'+graphBadge200('',x)+'<span>'+esc(webName200(x))+'</span><i>'+x.qty+' шт.</i>'+signSvg200(signed.get(x.id)?.state||'ok')+'</button>').join('')+'</div></details>':'')+
   '<details data-fold200="more"'+(w.more?' open':'')+'><summary>'+(own?'Раздел, слой, цвет, комментарий, файл':'Раздел, комментарий')+(notes[r.uid]?' · есть комментарий':'')+'</summary>'+moreHtml()+'</details></section>'
 }
 const nodeHtml=n=>{
  if(n.list)return '<section class="node200 group200" data-node200="'+n.id+'"><button type="button" data-web200="group" aria-expanded="'+w.open.has(n.kind+n.bond.say)+'">'+esc(n.name)+icon('down')+'</button><span class="say200"></span></section>'
  const row=rowOf(n),name=esc(n.name),hot=n.bond.facts.some(f=>['bad','warn','wait'].includes(f.state))
  // In the half of the window only what differs is seen at once.
  const fold=host.fold&&n.bond.facts.length>1,line=(f,i)=>{const on=['bad','warn','wait'].includes(f.state)||f.k==='mat'&&n.bond.own,tag=on?'button':'span';return '<'+tag+(on?' type="button"':'')+' class="fact200" data-fact200="'+i+'"><i>'+esc(f.title)+'</i><u></u><em></em></'+tag+'>'}
  const lines=n.bond.facts.map((f,i)=>({html:line(f,i),calm:!['bad','warn','wait'].includes(f.state)})),calm=lines.filter(x=>x.calm)
  return '<section class="node200'+(key&&n.file===snapshot.files[key]?' mark200':'')+'" data-node200="'+n.id+'" title="'+esc(n.file+'\n\nЩелчок — показать в «Просмотре»'+(row&&row!==r||n.kind==='spec'&&n.key?', двойной — граф этого объекта':''))+'"><div class="head200">'+graphBadge200(n.kind,n.kind==='draw'||n.kind==='spec'?null:row)+'<button type="button" data-web200="see">'+name+'</button>'+open(n)+'</div><span class="say200"></span>'+
   (n.bond.note?'<button type="button" class="read200" data-web200="read">Прочитать</button>':'')+
   (fold&&calm.length>1?lines.filter(x=>!x.calm).map(x=>x.html).join('')+'<details data-fold200="'+esc(n.file)+'"'+(w.open.has(n.file)?' open':'')+'><summary>'+(hot?'Остальное сходится':'Сходится')+' · '+calm.length+'</summary>'+calm.map(x=>x.html).join('')+'</details>':lines.map(x=>x.html).join(''))+'</section>'
 }
 box.innerHTML='<div class="webBox200"><div class="stage200"><svg aria-hidden="true"></svg>'+meHtml()+[...groups,...rest].map(nodeHtml).join('')+'</div></div><div class="webBar200"><button type="button" data-web200="back" class="'+(back.length?'':'off200')+'" title="Назад · '+esc(webName200(back.at(-1)))+'" aria-label="Назад">'+icon('back105')+'</button><p role="status"></p><button type="button" data-web200="undo">Отменить правки</button><button type="button" class="primary" data-web200="write"></button>'+'</div>'
 const el=n=>box.querySelector('[data-node200="'+n.id+'"]'),tight=host.fold&&box.clientWidth<790,wide=tight?[330,300,220]:[390,330,240],gapX=tight?36:58,gapY=10
 const seen=()=>[...groups.flatMap(g=>[g,...w.open.has(g.kind+g.bond.say)?g.list:[]]),...rest.filter(n=>!n.group)]
 // The hand is shown when there is something to move (03-pan.js moves it).
 const pad=box.querySelector('.webBox200'),grip=()=>pad.classList.toggle('grab200',pad.scrollWidth>pad.clientWidth+1||pad.scrollHeight>pad.clientHeight+1)
 pad.addEventListener('pointerenter',grip)
 // The heights are those of the drawn nodes; the lines are drawn after them.
 const place=()=>{
  const list=seen(),stage=box.querySelector('.stage200'),x=c=>c?wide[0]+gapX+(c>1?wide[1]+gapX+(c-2)*(wide[2]+gapX):0):0,foot=[]
  let right=wide[0]
  const order=['spec','draw','asm','part'],y=new Map([[me.id,0]]),size=n=>el(n).offsetHeight
  for(const n of rest)el(n).hidden=!list.includes(n)
  for(const n of [me,...list]){el(n).style.width=(wide[n.col]||wide[2])+'px'}
  foot[0]=size(me)
  const late=n=>n.group||n.list?1:0,lines=[...edges.filter(e=>list.some(n=>n.id===e[1])),...groups.map(g=>[g.from,g.id])]
  for(const n of list.sort((a,b)=>a.col-b.col||late(a)-late(b)||late(a)*(groups.indexOf(a.group||a)-groups.indexOf(b.group||b))||(b.list?1:0)-(a.list?1:0)||(b.bond.own?1:0)-(a.bond.own?1:0)||order.indexOf(a.kind)-order.indexOf(b.kind)||a.name.localeCompare(b.name,'ru'))){
   const e=lines.find(e=>e[1]===n.id),top=n.col>1&&e?y.get(e[0])||0:0,at=Math.max(foot[n.col]?foot[n.col]+gapY:0,top)
   y.set(n.id,at);foot[n.col]=at+size(n);el(n).style.left=x(n.col)+'px';el(n).style.top=at+'px';right=Math.max(right,x(n.col)+(wide[n.col]||wide[2]))
  }
  const high=Math.max(...foot.filter(Boolean)),svg=stage.querySelector('svg')
  stage.style.width=right+'px';stage.style.height=high+'px';grip();svg.setAttribute('width',right);svg.setAttribute('height',high)
  svg.innerHTML=lines.map(([a,b])=>{const A=net.nodes[a],B=net.nodes[b]||groups.find(g=>g.id===b),x1=x(A.col)+(wide[A.col]||wide[2]),y1=y.get(a)+18,x2=x(B.col),y2=y.get(b)+18,m=Math.max(22,(x2-x1)/2);return '<g data-to200="'+b+'" data-d="M'+(x1-5)+' '+y1+'H'+x1+'C'+(x1+m)+' '+y1+' '+(x2-m)+' '+y2+' '+x2+' '+y2+'H'+(x2+5)+'"></g>'}).join('')
  paint()
 }
 const paint=()=>{
  const raw=touchedKeys(),keys=touched(),stamps=stampsOf(),drawn=[],live=keys.size>0||stamps.size>0,list=edited(),changes=list.length||w.heal.size||stamps.size,count={write:0,old:0,outside:0}
  if(keys.size&&writable)count.write+=1
  const all=webJobs200(),others=all.filter(j=>webKey200(j.r)!==webKey200(r)),any=changes||others.length
  for(const g of groups){
   const does=g.list.map(n=>act(n,keys,stamps)),n=does.filter(x=>x?.[0]==='write').length
   const tags=n?[...new Set(g.list.flatMap(n=>tagsOf(n,raw,stamps)))]:[],hues=huesOf(tags),state=!live?'calm':n?(tags.length?'write':'again'):does.some(Boolean)?'old':'none',other=does.find(Boolean)
   el(g).dataset.act200=state;hueNode(el(g),hues)
   el(g).querySelector('.say200').innerHTML=esc(g.bond.say)+(n?' · '+(tagHtml(tags)||'перестроится')+(n<g.list.length?' · файлов '+n:''):live?' · '+(other?graphActs200[other[0]][0]:'не меняется'):'')
   drawn.push(tags.join());wire(g.id,state,hues)
  }
  for(const n of rest){
   const node=el(n),does=act(n,keys,stamps),worst=['bad','warn'].find(s=>n.bond.facts.some(f=>f.state===s))
   if(does)count[does[0]]++
   if(live)for(const p of n.prints||[])if(does?.[0]==='write'&&!stamps.has(n.key))count.old++
   const writes=does?.[0]==='write',tags=writes?tagsOf(n,raw,stamps):[],hues=huesOf(tags),state=!live?worst||'calm':!does?'none':writes?(tags.length?'write':'again'):graphActs200[does[0]][1]
   node.dataset.act200=state;hueNode(node,hues)
   node.querySelector('.say200').innerHTML=esc(n.bond.say)+(live?' · '+(tagHtml(tags)||(writes?'перестроится':does?graphActs200[does[0]][0]:'не меняется')):n.bond.note?' · '+esc(n.bond.note):'')
   wire(n.id,state==='out'?'old':state,hues)
   const fold=node.querySelector(':scope>details'),calm=f=>!['bad','warn','wait'].includes(f.state)
   n.bond.facts.forEach((f,i)=>{
    const line=node.querySelector('[data-fact200="'+i+'"]'),to=next(n,f,stamps),same=to!=null&&to===f.now
    line.classList.toggle('new200',to!=null&&!same);line.dataset.edit200=webHue200(f.k)
    // A line that changes comes out of the fold and goes back to its place there.
    if(fold){
     const out=!calm(f)||to!=null&&!same,inFold=line.parentNode===fold
     if(out&&inFold)fold.before(line)
     else if(!out&&!inFold)fold.insertBefore(line,[...fold.querySelectorAll('[data-fact200]')].find(x=>+x.dataset.fact200>i)||null)
    }
    line.children[1].innerHTML=to!=null&&!same?'<s>'+esc(f.now)+'</s><b>'+esc(to||'пусто')+'</b>':esc(f.now)
    line.children[2].innerHTML=to!=null&&!same?icon('edit'):f.state==='wait'?icon('refresh'):f.state?signSvg200(f.state):''
    line.title=f.title+' · '+f.now+(to!=null&&!same?'\nСтанет · '+(to||'пусто'):f.tip?'\n'+f.tip:'')+(line.tagName==='BUTTON'?'\nЩёлкните, чтобы '+(to!=null&&!same?'отменить или изменить':f.state==='ok'?'изменить':'исправить'):'')
   })
   const left=fold?fold.querySelectorAll('[data-fact200]').length:0
   if(fold){fold.hidden=!left;fold.firstChild.textContent=(left<n.bond.facts.length?'Остальное сходится':'Сходится')+' · '+left}
   drawn.push(tags.join()+left)
  }
  el(me).dataset.act200=live&&keys.size?'write':'calm';hueNode(el(me),huesOf(raw))
  for(const f of box.querySelectorAll('[data-in200]')){const k=f.dataset.in200;f.closest('.in200').classList.toggle('new200',String(now(k))!==String(was()[k]??''));f.closest('.in200').dataset.edit200=webHue200(k);f.title=String(now(k))!==String(was()[k]??'')?'Было · '+(was()[k]||'—'):f.type==='text'?f.value:''}
  const bar=box.querySelector('.webBar200'),say=bar.querySelector('p'),go=bar.querySelector('[data-web200=write]'),undo=bar.querySelector('[data-web200=undo]')
  go.classList.toggle('off200',!any);undo.classList.toggle('off200',!changes)
  go.textContent=others.length?'Записать · '+all.length+' '+(all.length%10===1&&all.length%100!==11?'объект':all.length%10>1&&all.length%10<5&&(all.length%100<12||all.length%100>14)?'объекта':'объектов'):'Записать · '+filesText200(count.write);go.title=others.length?'Ждут записи: '+all.map(j=>[shortIndex(j.r),j.r.name].filter(Boolean).join(' ')).join(', '):'';go.disabled=undo.disabled=!!w.busy||!!w.typed?.bad
  say.className=w.error?'bad':''
  say.textContent=w.busy||w.error||w.see||(changes||w.at||w.typed?[(changes?'':'Затронет: ')+filesText200(count.write),count.old?'прежними останутся PDF и штампы · '+count.old:'',count.outside?'проверьте сами · '+count.outside:'',keys.has('idx')?'новое имя файла: несколько минут, чертежи перестраиваются':'',others.length?'ещё ждут объектов · '+others.length:''].filter(Boolean).join(' · '):
   others.length?'Ждут записи: '+others.map(j=>[shortIndex(j.r),j.r.name].filter(Boolean).join(' ')).join(', '):net.unread?'Ссылки прочитаны не у всех файлов папки: '+net.unread+'. Перед записью программа проверит и их':'Щёлкните поле, чтобы увидеть, что затронет правка')
  say.title=say.textContent
  // Other words and lines make other heights: the nodes are put anew, once.
  const look200=drawn.join('|')
  if(w.drawn!==look200){w.drawn=look200;place()}
 }
 // ---- editing
 const commit=(k,text)=>{
  const value=validateEdit60(r,k,text,false)
  if(k==='mat'&&!mats.includes(value)&&!known78.has(value)&&!data.some(x=>x.mat===value))throw Error('Выберите материал из списка или из справочника')
  if(value!==(r[k]??''))applyEdit60([r],k==='mat'?materialChanges78(known78.get(value)||{name:value}):{[k]:value})
 }
 const refill=()=>{for(const f of box.querySelectorAll('[data-in200]')){f.value=f.type==='color'?r.color||'#808080':r[f.dataset.in200]??'';f.removeAttribute('aria-invalid')}}
 box.addEventListener('focusin',e=>{const k=e.target.dataset.in200;if(k&&!e.target.readOnly){w.at=k;w.error='';w.see='';paint()}})
 box.addEventListener('focusout',e=>{if(e.target.dataset.in200&&!w.typed?.bad){w.at='';w.typed=null;paint()}})
 box.addEventListener('input',e=>{const k=e.target.dataset.in200;if(k&&e.target.type!=='color'){w.typed={k,v:e.target.value.trim()};w.error='';e.target.removeAttribute('aria-invalid');paint()}else if(e.target.matches('[data-note200]'))typeNote105(r,e.target.value)})
 box.addEventListener('change',e=>{
  const k=e.target.dataset.in200||(e.target.matches('[data-section130]')?'section130':'')
  if(!k)return
  try{commit(k,e.target.value);w.typed=null;w.error='';if(k!=='section130')refill()}
  catch(error){w.error=error.message;w.typed={k,v:e.target.value.trim(),bad:true};e.target.setAttribute('aria-invalid','true')}
  paint()
 })
 box.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input[data-in200]')){e.preventDefault();e.target.blur()}})
 // Esc takes back the field that is being typed; the window goes with the next one.
 w.esc=()=>{
  const f=document.activeElement
  if(!box.contains(f)||!f.dataset.in200||!w.typed&&!w.error)return false
  f.value=r[f.dataset.in200]??'';f.removeAttribute('aria-invalid');w.typed=null;w.error='';paint();return true
 }
 const again=(error='')=>{const x=data.find(y=>y.uid===r.uid);if(x)host.show(x,key,back,error)}
 const away=fn=>{fixFrom200(()=>again());fn()}
 // The menu of a line that differs: which side is right.
 const fix=(e,n,f)=>{
  const stamps=stampsOf(),mine=w.stamps.get(n.key)||w.stamps.set(n.key,{}).get(n.key),wait=next(n,f,stamps)!=null,row=zones200.rows.get(n.key),items=[]
  const put=(k,v)=>{mine[k]=v;w.keep.delete(n.key);paint()},drop=()=>{delete mine[f.k];if(!Object.keys(mine).length)w.stamps.delete(n.key);w.heal.delete(f.k);if(f.k==='mat')w.keep.add(n.key);paint()}
  if(!Object.keys(mine).length)w.stamps.delete(n.key)
  const model=(v)=>{w.stamps.set(n.key,mine);put(f.k,v)}
  const take=(k,v)=>{try{commit(k,v);w.error='';refill()}catch(error){w.error=error.message}paint()}
  if(f.state==='wait')items.push(['Сверить с КОМПАСом',read,false,'','прочитать файлы этого объекта'])
  else if(f.k==='mat'){
   items.push(['Взять из модели',()=>model(r.mat),!!row?.lock||!r.mat||drawCompare(f.raw)===drawCompare(r.mat),'',r.mat||'в модели не задан'])
   const have=f.raw&&(mats.includes(f.raw.trim())||known78.has(f.raw.trim()))
   if(f.state==='bad'&&f.raw)items.push(['Взять из чертежа',()=>take('mat',f.raw.trim()),!writable||!have,'',have?f.raw:f.raw+' · нет в списке материалов'])
  }
  else if(['name','mark'].includes(f.k)){
   const core=stampCore200(f.raw,'',r[f.k],f.k)
   items.push(['Взять из модели',()=>{w.heal.add(f.k);paint()},!writable,'',was()[f.k]])
   if(core)items.push([n.kind==='asm'?'Взять из сборки':n.kind==='spec'?'Взять из СП':'Взять из чертежа',()=>take(f.k,core),!writable,'',core])
  }
  else if(f.fix)items.push([f.fix[0],()=>model(f.fix[1])])
  if(f.k==='link'){const x=linkFix200(n.key);if(x)items.push([x[0],()=>away(x[1]),x[2]]);items.push(['Указать модель вручную…',()=>away(()=>relink88(n.key,r))])}
  if(f.k==='pdf')items.push(['Выпустить PDF заново',()=>pdf(n),n.kind!=='draw','',n.kind==='draw'?'':'PDF спецификации выпускается кнопкой «PDF»'])
  if(f.k==='row')items.push(['Подключить к строке СП…',()=>away(()=>links200(r,{owner:up,attach:true})),!up?.spw?.length])
  if(f.k==='mass')items.push(['В штампе · '+f.now,()=>{},true,'',(f.tip||'совпадает')+'. Массу КОМПАС обновит, когда перестроите чертёж'])
  if(wait)items.push(null,['Оставить как было',drop,false,'',f.now])
  if(n.kind==='draw')items.push(null,['Просмотр чертежа',()=>drawingWindow200(n.key)])
  if(n.key)items.push(['Открыть в КОМПАСе',()=>openFile(n.key)])
  openMenu(e,f.title+(f.state==='ok'?'':' · '+(f.tip||'не совпадает')),items)
 }
 const run=async(text,fn)=>{
  w.busy=text;w.error='';box.inert=true;paint()
  let error='',shown=true
  await task(text,async()=>{try{shown=await fn()}catch(e){error=e.message}})
  w.busy='';box.inert=false
  if(shown===false)return paint()
  again(error)
 }
 // The files of this object that are newer than what the program knows of them.
 const read=()=>run('Читаю из КОМПАСа…',async()=>{
  const late=new Set(recordStale200().map(x=>x[0])),asked=[...new Set(places200(r).filter(p=>p.key&&(late.has(p.key)||p.state==='unread')).map(p=>p.key))]
  const res=await request('/record200',asked.length?{read:asked}:{})
  recordTake200(res)
  const own=(r.docs||[]).filter(k=>asked.includes(k)||!zones200.rows.get(k)||zones200.rows.get(k).old200||zones200.rows.get(k).unread200)
  if(own.length){zoneTake200((await request('/cdw',{keys:own,quiet:true})).items,true);zonesPaint200()}
  if(res.errors?.length)throw Error('Не прочитано: '+res.errors.join(' · '))
 })
 const pdf=n=>run('Делаю PDF…',async()=>{const x=await zoneExport200([n.key]);if(x.bad.length)throw Error(x.bad.join(' · '));noteStatus('PDF обновлён')})
 const write=(partial=false,all=null)=>{
  const jobs=all||webJobs200(),typed={},stamps=new Map(),changes=jobs.flatMap(j=>j.changes)
  for(const j of jobs){
   for(const p of places200(j.r))if(p.state==='bad'&&['stamp','sheet'].includes(p.kind))for(const b of p.bad)if(j.changes.some(c=>c.k===b.k))(typed[p.key]??={})[b.k==='name'?1:2]=stampWith200(p.now[b.k],j.r[b.k],b.k,p.kind==='stamp'?p.key:'')
   for(const [k,v] of j.stamps)stamps.set(k,{...stamps.get(k),...v})
  }
  run('Записываю и проверяю файлы…',async()=>{
   let result=null
   if(changes.length){
    const stop=Object.values(await request('/preflight',{changes})).filter(Boolean)
    if(stop.length)throw Error([...new Set(stop)].join(' · '))
    try{result=await applyModels200({changes,typed,partial})}
    catch(e){if(paperStop200(e,x=>write(x,jobs)))return false;throw e}
    for(const k of new Set([...(r.spw||[]),...Object.keys(typed)]))if(/\.spw$/i.test(snapshot.files[k]||''))staleSpec200(k)
    r=data.find(x=>x.uid===(result.mapping?.[r.uid]||r.uid))||r
   }
   const rows=[]
   if(stamps.size){
    zoneTake200((await request('/cdw',{keys:[...stamps.keys()],quiet:true})).items,true)
    for(const [k,patch] of stamps){const row=zones200.rows.get(k);if(row&&!row.error&&!row.lock){Object.assign(row.draft,patch);if(Object.keys(drawPatch(row)).length)rows.push(row)}else throw Error((row?.file||'Чертёж')+' · '+(row?.lock||row?.error||'не прочитан'))}
    if(rows.length)await zoneWrite200(rows,'')
   }
   webWait200.clear()
   // A stamp that was refused waits here on, not on its sheet; the window of the writer says the same and is not needed.
   const refused=rows.filter(x=>x.failed)
   if(refused.length){
    for(const x of refused){
     const patch=stamps.get(x.key),owner=data.find(y=>y.docs?.includes(x.key))
     for(const k of Object.keys(patch))x.draft[k]=x.original[k]
     if(owner)webWaitOf200(owner).stamps.set(x.key,patch)
    }
    zonesPaint200()
    if($('dlg').open)$('dlg').close()
    throw Error('Не записано: '+refused.map(x=>x.file+' · '+x.failed).join('; '))
   }
   if(result?.noteWarning)throw Error('Записано, проверьте документы: '+result.noteWarning)
   noteStatus('Записано и проверено · файлов '+((result?.count||0)+rows.length))
  })
 }
 // A click chooses an object and shows it in «Просмотр» (92-graph-pick200.js), the second one goes to its graph.
 const see=(el,x,key,model,text)=>{
  for(const y of box.querySelectorAll('[aria-current]'))y.removeAttribute('aria-current')
  el.setAttribute('aria-current','true')
  w.see=text||''
  if(x){host.hold?.(x,r);w.see=graphSee200(x,key,model)}
  paint()
 }
 const seeNode=(node,n)=>{
  if(['draw','spec'].includes(n.kind)){
   const has=x=>(n.kind==='draw'?x.docs:x.spw)?.includes(n.key),x=n.key&&(has(r)?r:data.find(x=>has(x)&&!x.excluded)||data.find(has))
   return see(node,x,n.key,false,'Этого файла нет в составе сборки. Правая кнопка — просмотр и другие действия')
  }
  see(node,n===me?r:rowOf(n),'',true,'Этой модели нет в составе сборки, «Просмотр» её не покажет')
 }
 box.addEventListener('dblclick',e=>{
  if(w.busy||e.target.closest('input,select,textarea,summary,button[data-fact200],[data-web200]:not([data-web200=see])'))return
  if(e.target.closest('[data-kid200]'))return
  const node=e.target.closest('[data-node200]'),n=node&&net.nodes[+node.dataset.node200],x=n&&rowOf(n)
  if(n?.kind==='spec'&&n.key)return showSpecGraph200(n.key,[...back,r])
  if(x&&x!==r)host.show(x,undefined,[...back,r])
 })
 box.addEventListener('click',e=>{
  const b=e.target.closest('[data-web200]'),line=e.target.closest('button[data-fact200]'),kid=e.target.closest('[data-kid200]'),node=e.target.closest('[data-node200]'),n=node&&net.nodes[+node.dataset.node200]
  if(w.busy)return
  const to=x=>{if(x)host.show(x,undefined,[...back,r])}
  if(line)return fix(e,n,n.bond.facts[+line.dataset.fact200])
  // The list leads into the graph of the object; the nodes are looked at in «Просмотр» first.
  if(kid)return to(data[+kid.dataset.kid200])
  if(node&&(b?.dataset.web200==='see'||!b&&!e.target.closest('button,input,select,textarea,summary,label,a')))return n&&seeNode(node,n)
  if(!b)return
  const act=b.dataset.web200
  if(act==='back'){const x=webBack200(back);if(x)host.show(x,undefined,back.slice(0,-1))}
  else if(act==='group'){const g=groups.find(g=>g.id===node.dataset.node200),k=g.kind+g.bond.say;w.open.has(k)?w.open.delete(k):w.open.add(k);b.setAttribute('aria-expanded',String(w.open.has(k)));place()}
  else if(act==='open')openFile(n.key)
  else if(act==='mat')away(()=>pickMaterial78([r]))
  else if(act==='read')read()
  else if(act==='names')away(()=>problems88(r))
  else if(act==='attach')away(()=>links200(r))
  else if(act==='undo'){const back200=Object.fromEntries(edited().map(k=>[k,was()[k]]));if(Object.keys(back200).length)applyEdit60([r],back200);w.heal.clear();w.stamps.clear();w.keep.clear();w.typed=null;w.error='';refill();paint()}
  else if(act==='write')write()
 })
 box.addEventListener('contextmenu',e=>{
  const node=e.target.closest('[data-node200]'),n=node&&net.nodes[+node.dataset.node200]
  if(!n||e.target.matches('input,textarea'))return
  if(n===me)return openMenu(e,own?baseName77(r.filename):plain150(r.name||''),[['Открыть в КОМПАСе',()=>openFile(r.file),!own],null,['Сверить с КОМПАСом',read],['Карточка объекта…',()=>card105(r)],['Исправить связи…',()=>links200(r)],null,['Показать в проводнике Windows',()=>folder43(r.file),!own],['Копировать путь',()=>copyPaths90([r.filename]),!own]])
  if(n.key)fileMenu200(e,[n.key],null)
 })
 box.addEventListener('toggle',e=>{const k=e.target.dataset?.fold200;if(!k)return;if(k in w)w[k]=e.target.open;else e.target.open?w.open.add(k):w.open.delete(k);if(k==='more'&&look.webMore200!==w.more){look.webMore200=w.more;savePrefs()}place()},true)
 bindSkip113(box,r,()=>again())
 if(box.querySelector('[data-in200=layer]'))request('/layers',{parents:[up.uid]}).then(list=>{const s=box.querySelector('[data-in200=layer]');if(s)for(const name of new Set(list))if(name&&name!==r.layer)s.add(new Option(name,name))}).catch(()=>{})
 // The words under the names are a line each: they have to stand before the heights are taken.
 paint();place()
 // The table has been changed outside the graph: the fields and the lines follow it.
 w.refresh=()=>{const x=data.find(y=>y.uid===w.uid);if(!x||w.busy||w.typed||box.contains(document.activeElement)&&document.activeElement.dataset.in200)return;r=x;refill();paint()}
 w.place=place
 return w
}
// The view «Граф» of a half (46-equal190.js, 47-panels200.js): the graph of the chosen row. A row chosen anywhere brings its graph,
// an object pressed in the graph becomes the chosen row, so the other half follows it.
function webPanel200(force){
 webWinSync200()
 const el=$('graphPanel200')
 if(!halves190||!snapshot?.project||!root||!el||!hosted200(el)||side200!==1&&!force)return
 const pick=anchor!=null&&data[anchor],hold=el.hold200
 // An object only looked at does not take the centre.
 if(hold&&hold.pick!==pick?.uid)el.hold200=null
 const r=el.hold200&&data.find(x=>x.uid===hold.center)||(pick&&(pick.file||pick.parent!=null)&&!pick.out182?pick:root),sign=[snapshot.project,snapshot.stamp,r.uid].join('|')
 if(el.sign200===sign&&!force)return el.web200?.refresh()
 if(el.web200?.busy)return
 el.sign200=sign
 const next=el.next200?.uid===r.uid?el.next200:null,project=snapshot.project
 if(el.project200!==project){el.project200=project;el.open200=new Set()}
 clearTimeout(el.timer200)
 // The arrows run over the rows: only the row they stop at is drawn.
 el.timer200=setTimeout(async()=>{
  try{
   const net=await request('/graph200',{uid:r.uid})
   if(r.docs?.some(k=>!zones200.rows.has(k)))await zonesLoad200()
   if(el.sign200!==sign||!hosted200(el))return
   const row=data.find(x=>x.uid===r.uid),old=el.firstElementChild,box=document.createElement('div')
   if(!row)return
   el.next200=null;box.className='web200';box.style.visibility='hidden';el.append(box)
   el.web200=webMount200(box,row,net,{id:'webHalf200-',fold:true,open:el.open200,back:next?.back||[],error:next?.error||'',show:webCenter200,hold:(x,center)=>{el.hold200={pick:x.uid,center:center.uid}}})
   old?.remove();box.style.visibility=''
  }catch(e){if(el.sign200===sign){el.sign200='';el.web200=null;el.innerHTML='<p class="muted">'+esc(e.message)+'</p>'}}
 },force?0:120)
}
function webCenter200(r,key,back=[],error=''){
 $('graphPanel200').next200={uid:r.uid,back,error}
 if($('graphPanel200').hold200?.center!==r.uid)$('graphPanel200').hold200=null
 if(anchor!==r.id)selectInTree180(r)
 webPanel200(true)
}
onSelect180(()=>webPanel200())
new ResizeObserver(()=>{const w=$('graphPanel200').web200;if(w&&$('graphPanel200').offsetWidth)w.place()}).observe($('graphPanel200'))
$('graphPanel200').addEventListener('keydown',e=>{if(e.key==='Escape'&&$('graphPanel200').web200?.esc()){e.preventDefault();e.stopPropagation()}})
const filesText200=n=>n+' '+(n%10===1&&n%100!==11?'файл':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'файла':'файлов')
