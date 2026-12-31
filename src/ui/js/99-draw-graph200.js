// The graph of a drawing (the user's request of 2026-12-24): at the left the CDW with its stamp, signatures, requirements and PDF, at the
// right its model, the specifications with its row and the models on its views. Built as the graph of a specification (91-spec-graph200.js).
// The texts are those of the sheet: a click opens the same field (zoneEdit200), the edit waits in the same draft (zones200.rows) and is
// written by the same «Записать» (zoneSave200), so a new name goes to the model first, whatever place it was typed in.
const drawObject200=key=>({draw200:key,paper200:true,uid:'cdw|'+key,name:baseName77(snapshot.files[key]||'')})
// What stands in the centre of a graph and is no row of the table, by its uid; null — an ordinary object or a file that has gone.
function paperOf200(uid){
 const m=/^(spw|cdw)\|(.+)$/.exec(uid||'')
 return !m||!snapshot.files[m[2]]?null:m[1]==='spw'?specObject200(m[2]):drawObject200(m[2])
}
const isPaper200=uid=>/^(spw|cdw)\|/.test(uid||'')
const paperHas200=x=>d=>!!(x.spec200?d.spw?.includes(x.spec200):d.docs?.includes(x.draw200))
// The answer of /graph200 for its model tells whether the PDF is older than the drawing.
async function drawRead200(x){
 const key=x.draw200,owner=data.find(d=>d.docs?.includes(key)&&!d.excluded)||data.find(d=>d.docs?.includes(key))
 const [net]=await Promise.all([owner?request('/graph200',{uid:owner.uid}):null,zones200.rows.has(key)?null:zonesLoad200()])
 return net
}
async function drawWinLoad200(x,back,error,turn){
 const el=graphWin200,body=el.lastChild
 if(web200?.uid!==x.uid){web200=null;body.innerHTML='<p class="muted">Собираю связи чертежа…</p>'}
 try{
  const net=await drawRead200(x)
  if(el.turn200!==turn)return
  const old=body.querySelector('#web200 .webBox200'),at=old?[old.scrollLeft,old.scrollTop]:null,open=web200?.open,box=document.createElement('div')
  box.id='web200';box.className='web200';body.append(box)
  web200=drawMount200(box,x,net,{back,error,open,id:'web200-',show:webWinLoad200,hold:to=>{graphWin200.pick200=to.uid},alive:w=>graphWin200.on200&&web200===w})
  for(const n of [...body.children])if(n!==box)n.remove()
  if(at)box.querySelector('.webBox200').scrollTo(...at)
 }catch(e){if(el.turn200===turn){web200=null;lostGraph200(body,x,back,e.message,webWinLoad200)}}
}
// An edit made on the sheet is seen on the graph at once, and the other way round. On the graph of a model it is the card of the drawing.
function drawGraphs200(){for(const w of [web200,$('graphPanel200')?.web200])if(w?.draw200)w.refresh();else w?.papers?.()}
// host as in specMount200: show, hold; alive(w) — this graph is still the one on the screen.
function drawMount200(box,x,net,{back,error,open,show,hold,alive}){
 const key=x.draw200,path=snapshot.files[key]||'',w={box,uid:x.uid,draw200:key,busy:'',typed:null,error,open:open instanceof Map?open:new Map(),stale:zones200.stale.has(key)}
 const people=Object.keys(typoNames130).filter(k=>k.startsWith('stamp:'))
 const byPath=new Map(data.filter(d=>d.file).map(d=>[d.filename.toLowerCase(),d]))
 const owners=[...new Map(data.filter(d=>d.docs?.includes(key)).map(d=>[d.file+'|'+(d.emb||0),d])).values()]
 const row=()=>zones200.rows.get(key),known=y=>!!y&&zoneRead200(y),text=(y,k)=>zoneText200(k,y.draft[k]).trim()
 // The PDF of the drawing, with its age when the graph of the model knows it.
 const print=()=>{
  const y=row(),n=net?.nodes.find(n=>n.file===path),ids=n?net.edges.filter(e=>e[0]===n.id).map(e=>net.nodes[e[1]]).filter(p=>p.kind==='pdf'):[]
  const p=ids[0],k=y?.pdf33||(p&&Object.keys(snapshot.files).find(k=>snapshot.files[k]===p.file))||''
  return k?{key:k,name:baseName77(snapshot.files[k]||''),late:zones200.stale.has(key)||!!ids.find(q=>q.file===snapshot.files[k])?.late}:null
 }
 const line=(title,now,state='',tip='',attr='')=>'<'+(attr?'button type="button" '+attr:'span')+' class="fact200" data-state200="'+(['bad','warn'].includes(state)?state:'')+'" title="'+esc(title+' · '+now+(tip?'\n'+tip:''))+'"><i>'+esc(title)+'</i><u>'+esc(now)+'</u><em>'+(state?signSvg200(state):'')+'</em></'+(attr?'button':'span')+'>'
 const part=(k,title,state,gist,html)=>{
  const id='cdw-'+k,on=w.open.get(id)??(look.drawParts200?.[k]??state==='bad')
  w.open.set(id,on)
  return '<details class="specPart200" data-sect200="'+id+'"'+(on?' open':'')+'><summary title="'+esc(title+' · '+gist)+'"><b>'+esc(title)+'</b>'+(state?signSvg200(state):'')+' '+esc(gist)+'</summary><div>'+html+'</div></details>'
 }
 // One text of the stamp: what it was and will be, its trouble, or the tick of КОМПАС.
 const field=(y,k,issues,facts)=>{
  const title=k===zoneCode200?'Код проекта':k==='ra'?'Шероховат.':zoneNames200[k],was=zoneText200(k,y.original[k]).trim(),now=text(y,k),edited=Object.hasOwn(drawPatch(y),k)
  const own=issues.filter(i=>i.k===k),state=own.some(i=>i.level==='bad')?'bad':own.length?'warn':'',f=facts.find(f=>f.k===k)
  const sign=edited?icon('edit'):state?signSvg200(state):tickHtml200(y.src200?.[k],'в чертеже')||(f?.state==='ok'?signSvg200('ok'):'')
  const say=title+' · '+(now||'пусто')+(edited?'\nБыло · '+(was||'пусто'):'')+own.map(i=>'\n'+i.text).join('')+(y.lock?'\n'+y.lock:'\nЩёлкните, чтобы изменить')
  return '<button type="button" class="fact200'+(edited?' new200':'')+'" data-edit200="'+webHue200(k)+'" data-state200="'+(edited?'':state)+'" data-cdw200="'+esc(k)+'" title="'+esc(say)+'"><i>'+esc(title)+'</i><u>'+(edited?'<s>'+esc(was||'пусто')+'</s><b>'+esc(now||'пусто')+'</b>':esc(now)||'<span class="muted">вписать…</span>')+'</u><em>'+sign+'</em></button>'
 }
 const meHtml=()=>{
  const y=row(),sb=isSb200(key)||owners[0]?.a,place=filePlace200(path)
  let html='<section class="node200 me200" data-act200="'+(y&&Object.keys(drawPatch(y)).length?'write':'calm')+'"><div class="head200">'+graphBadge200('draw')+'<b>'+esc(x.name)+'</b>'+(place.inside?'':outerHtml200)+renewHtml200(net?.nodes.find(n=>n.file===path)?.views,!place.inside)+'<button type="button" class="open200" data-web200="open" title="Открыть в КОМПАСе" aria-label="Открыть в КОМПАСе · '+esc(x.name)+'">'+icon('box')+'</button></div><span class="say200">'+esc((sb?'сборочный чертёж':'чертёж детали')+' · '+place.text)+(net?.nodes.find(n=>n.file===path)?.views?viewsHtml200:'')+'</span>'
  if(!known(y))return html+(y?.error?'<p class="bad">Не прочитан · '+esc(y.error)+'</p>':'<p class="muted">Чертёж ещё не прочитан, штампа и проверок пока нет.</p>')+(local?'<div class="acts200"><button type="button" data-web200="read">Прочитать</button></div>':'')+'</section>'
  const issues=zoneIssues200(y),facts=owners[0]?drawFacts200(owners[0],key)||[]:[],get=k=>facts.find(f=>f.k===k),mass=get('mass'),p=print()
  const lines=['mark','name',...asmDraw33(y)?[]:['mat'],'first',zoneCode200],signed=people.filter(k=>text(y,k)),tt=text(y,'tt').split('\n').filter(s=>s.trim())
  const levels=ks=>{const own=issues.filter(i=>ks.includes(i.k));return own.some(i=>i.level==='bad')?'bad':own.length?'warn':''}
  // A trouble that belongs to no text of the stamp stands above, in words.
  const wide=issues.filter(i=>!i.k)
  if(wide.length)html+='<div class="wrong200">'+wide.map(i=>'<div title="'+esc(i.tip||i.text)+'">'+esc(i.text)+'</div>').join('')+(linkFix200(key)?'<button type="button" class="link200" data-web200="relink">Перепривязать виды…</button>':'')+'</div>'
  html+='<div class="sums200">'+lines.map(k=>field(y,k,issues,facts)).join('')+
   line('Масса',y.stampMass||'нет',mass&&mass.state!=='info'?mass.state:'',mass?.say||'')+(asmDraw33(y)||!y.draft.ra?'':field(y,'ra',issues,facts))+line('Форматы',y.sheetFormat||'—')+'</div>'
  html+=part('people','Подписи',levels(people),signed.length+' из '+people.length,people.map(k=>field(y,k,issues,facts)).join(''))+
   part('tt','Техтребования',levels(['tt']),tt.length?'строк '+tt.length:'нет',(tt.length?'<p class="drawTt200">'+esc(tt.join('\n'))+'</p>':'')+'<button type="button" class="link200" data-cdw200="tt">'+(tt.length?'Изменить…':'Вписать…')+'</button>')
  if(p)html+=printLine200(p.key,snapshot.files[p.key],p.late,local)
  return html+'<div class="acts200"><button type="button" data-web200="look">Просмотр…</button><button type="button" data-web200="file">Файл…</button>'+(local&&!p?'<button type="button" data-web200="pdf">Выпустить PDF</button>':'')+'</div></section>'
 }
 const node=(state,badge,name,say,html,go='')=>'<section class="node200" data-act200="'+state+'"'+(go?' data-go200="'+esc(go)+'"':'')+'><div class="head200">'+badge+(go?'<button type="button" data-web200="see" title="Щелчок — показать в «Просмотре», двойной — граф этого объекта">'+esc(name)+'</button>':'<b>'+esc(name)+'</b>')+'</div><span class="say200">'+esc(say)+'</span>'+html+'</section>'
 const worst=list=>['bad','warn'].find(s=>list.some(f=>f.state===s))||'calm'
 const modelHtml=r=>{
  const facts=drawFacts200(r,key)||[],now=f=>f.k==='mass'?massText200(r.mass)+' г':fracShow200(String(r[f.k]||'')).trim()||'пусто',mine=facts.filter(f=>['link','mark','name','mat','mass'].includes(f.k))
  return node(worst(mine),graphBadge200('',r),baseName77(r.filename),(r.a?'сборка':'модель')+' этого чертежа · '+filePlace200(r.filename).text,
   mine.map(f=>line(f.k==='link'?'Виды':f.title,f.k==='link'?f.state==='ok'?'построены из этой модели':f.now:now(f),f.state==='info'?'':f.state,f.k==='link'||f.state==='ok'?f.say:'в чертеже «'+f.now+'»')).join(''),'row|'+r.id)
 }
 const specs=[...new Map(owners.flatMap(r=>(r.a?r.spw||[]:data.filter(d=>d.file===r.file&&d.parent!=null).flatMap(d=>data[d.parent].spw?.slice(0,1)||[])).map(k=>[k,r]))).entries()].filter(([k])=>snapshot.files[k])
 const specHtml=([k,r])=>{
  const b=bondOf200(r,{kind:'spec',key:k,file:snapshot.files[k],col:1})
  return node(worst(b.facts),graphBadge200('spec'),baseName77(snapshot.files[k]),b.say+(b.note?' · '+b.note:''),b.facts.map(f=>line(f.title,f.now,f.state,f.tip)).join(''),'spw|'+k)
 }
 // The models the views are built from, without its own one; library parts are only counted.
 const othersHtml=()=>{
  const mine=new Set(owners.map(r=>r.filename.toLowerCase())),links=(row()?.links||[]).filter(l=>!mine.has(l.toLowerCase())),lib=links.filter(l=>/\\(PolynomLib|PLib_)/i.test(l)),rest=links.filter(l=>!lib.includes(l))
  if(!links.length)return ''
  const list=rest.map(l=>({l,r:byPath.get(l.toLowerCase())})).sort((a,b)=>baseName77(a.l).localeCompare(baseName77(b.l),'ru',{numeric:true}))
  return node('calm','','Другие модели на видах','всего '+links.length+(lib.length?' · из библиотеки '+lib.length:''),rest.length?part('views','Файлы проекта','',String(rest.length),graphLegend200(list.map(y=>y.r).filter(Boolean))+'<div class="kids200">'+list.map(({l,r})=>r?'<button type="button" data-kid200="'+r.id+'" title="'+esc(l)+'\n\nЩелчок — граф этого объекта">'+graphBadge200('',r)+'<span>'+esc(webName200(r))+'</span></button>':'<button type="button" disabled title="'+esc(l)+'\nВ составе открытой сборки нет"><span>'+esc(baseName77(l))+'</span><i>нет в составе</i></button>').join('')+'</div>'):'')
 }
 const ghost=()=>'<section class="node200 ghost200" data-act200="bad"><div class="head200"><b class="bad">модели в составе нет</b></div><span class="say200">модель этого чертежа</span><div class="acts200"><button type="button" data-web200="model" title="Указать файл модели для видов этого чертежа">Указать…</button></div></section>'
 box.innerHTML=trail200(back,x)+'<div class="webBox200"><div class="stage200"><svg aria-hidden="true"></svg></div></div><div class="webBar200"><p role="status"></p><button type="button" data-web200="undo">Отменить правки</button><button type="button" class="primary" data-web200="write">Записать · 1 файл</button></div>'
 const pad=box.querySelector('.webBox200'),stage=box.querySelector('.stage200'),grip=()=>pad.classList.toggle('grab200',pad.scrollWidth>pad.clientWidth+1||pad.scrollHeight>pad.clientHeight+1)
 pad.addEventListener('pointerenter',grip)
 w.place=()=>{
  const [first,...list]=stage.querySelectorAll('.node200'),left=368,right=368,gap=44,svg=stage.querySelector('svg')
  if(!first)return
  let y=0,d=''
  first.style.width=left+'px'
  for(const n of list){
   n.style.width=right+'px';n.style.left=left+gap+'px';n.style.top=y+'px'
   d+='<path class="'+n.dataset.act200+'" d="M'+left+' 20C'+(left+gap/2)+' 20 '+(left+gap/2)+' '+(y+20)+' '+(left+gap)+' '+(y+20)+'"/>';y+=n.offsetHeight+12
  }
  const wide=left+gap+right,high=Math.max(first.offsetHeight,y-12)
  stage.style.width=wide+'px';stage.style.height=high+'px';svg.setAttribute('width',wide);svg.setAttribute('height',high);svg.innerHTML=d;grip()
 }
 const bar=()=>{
  const y=row(),n=known(y)?Object.keys(drawPatch(y)).length:0,say=box.querySelector('.webBar200 p')
  for(const k of ['write','undo']){const b=box.querySelector('.webBar200 [data-web200='+k+']');b.classList.toggle('off200',!n);if(k==='write')b.textContent='Записать · '+writeText200(n,1);b.disabled=!!w.busy||k==='write'&&!!y?.lock}
  say.className=w.error?'bad':''
  say.textContent=w.busy||w.error||(n?y.lock||'Перед записью программа покажет, какие файлы изменятся':w.see||(y?.lock?y.lock:'Щёлкните текст штампа, чтобы изменить его'))
  say.title=say.textContent
 }
 // Only what has changed is drawn anew: the choice, the scroll and an open field stay.
 const draw=()=>{
  const html=meHtml()+(owners.length?owners.map(modelHtml).join(''):ghost())+specs.map(specHtml).join('')+graphIzvs200([key]).map(n=>graphIzvHtml200(n,[key])).join('')+othersHtml()
  if(html!==w.html){
   const mark=stage.querySelector('.node200[aria-current]')?.dataset.go200
   w.html=html
   for(const n of stage.querySelectorAll('.node200'))n.remove()
   stage.insertAdjacentHTML('beforeend',html)
   if(mark)stage.querySelector('[data-go200="'+CSS.escape(mark)+'"]')?.setAttribute('aria-current','true')
   w.place()
  }
  bar()
 }
 const again=(error='')=>{if(alive(w))show(x,undefined,back,error)}
 const run=async(say,fn)=>{
  w.busy=say;w.error='';box.inert=true;bar();busy(say)
  let error=''
  try{await fn()}catch(e){error=e.message}finally{busy('')}
  w.busy='';box.inert=false;again(error)
 }
 w.cardFile200=n=>n.matches('.me200')?snapshot.files[key]:n.dataset.go200?.startsWith('row')?data[+n.dataset.go200.slice(4)]?.filename:snapshot.files[n.dataset.go200?.slice(4)]
 const goOf=n=>{const [t,k]=[n.dataset.go200?.slice(0,3),n.dataset.go200?.slice(4)];return t==='row'?data[+k]:t==='spw'?specObject200(k):null}
 const see=n=>{
  const me=n.matches('.me200'),to=me?null:goOf(n),r=me?owners[0]:to?.spec200?data.find(d=>d.spw?.includes(to.spec200)):to
  for(const y of box.querySelectorAll('[aria-current]'))y.removeAttribute('aria-current')
  n.setAttribute('aria-current','true')
  if(r){hold(r,x);w.see=graphSee200(r,me?key:to.spec200||'',!me&&!to.spec200)}
  else w.see='Этого файла нет в составе сборки, «Просмотр» его не покажет'
  bar()
 }
 box.addEventListener('toggle',e=>{const k=e.target.dataset?.sect200;if(!k)return;const own=w.open.get(k)!==e.target.open;w.open.set(k,e.target.open);w.place();if(own){look.drawParts200={...look.drawParts200,[k.slice(4)]:e.target.open};savePrefs();w.html=''}},true)
 box.addEventListener('dblclick',e=>{
  if(w.busy||e.target.closest('summary,input,button:not([data-web200=see])'))return
  const n=e.target.closest('.node200'),to=n&&!n.matches('.me200')&&goOf(n)
  if(to){if(!to.paper200)graphDetail200(to);show(to,undefined,[...back,x])}
 })
 box.addEventListener('contextmenu',e=>{
  const n=e.target.closest('.node200')
  if(!n||e.target.closest('[data-kid200]'))return
  const k=n.matches('.me200')?key:n.dataset.go200?.startsWith('row')?data[+n.dataset.go200.slice(4)].file:n.dataset.go200?.slice(4)
  if(k)fileMenu200(e,[k],null)
 })
 box.addEventListener('click',e=>{
  if(w.busy)return
  const b=e.target.closest('button'),n=e.target.closest('.node200'),act=b?.dataset.web200,y=row()
  if(b?.dataset.kid200)return show(data[+b.dataset.kid200],undefined,[...back,x])
  if(b&&'cdw200' in b.dataset){w.error='';return zoneEdit200(y,b.dataset.cdw200,b)}
  if(n&&!n.matches('.ghost200')&&(act==='see'||!b&&!e.target.closest('summary,.specPart200')))return n.dataset.go200||n.matches('.me200')?see(n):undefined
  if(act==='back'){const to=webBack200(back);if(to)show(to,undefined,back.slice(0,-1))}
  else if(['ahead','crumb','mid'].includes(act))trailGo200(e,b,back,(to,way)=>show(to,undefined,way))
  else if(act==='open')openFile(key)
  else if(act==='renew')renewDraw200(key,()=>again())
  else if(act==='look')drawingWindow200(key)
  else if(act==='file')fileMenu200(e,[key],null)
  else if(act==='seepdf')openFile(b.dataset.print200)
  else if(act==='relink'){const f=linkFix200(key);if(f?.[2])modal('Перепривязать виды','<p>'+esc(f[0])+'</p>');else f?.[1]()}
  else if(act==='model')relink88(key)
  else if(act==='read')run('Читаю чертёж…',async()=>{zoneTake200((await request('/cdw',{keys:[key],quiet:true})).items,true);zonesPaint200()})
  else if(act==='pdf'||act==='redopdf'){
   if(known(y)&&Object.keys(drawPatch(y)).length){w.error='Сначала запишите или отмените правки, иначе их не будет в PDF';return bar()}
   run('Делаю PDF…',async()=>{const {made,bad}=await zoneExport200([key]);if(bad.length||!made)throw Error(bad.join(' · ')||'PDF не сделан');noteStatus('PDF обновлён')})
  }
  else if(act==='undo'){y.draft={...y.original};y.failed='';zones200.issues=null;w.error='';zonesPaint200()}
  else if(act==='write'){w.error='';zoneSave200('',[y])}
 })
 w.esc=()=>{if(!zones200.pop)return false;zoneClose200();return true}
 w.refresh=()=>{
  if(w.busy)return
  // The PDF of this drawing has been made since: its age is asked again.
  const stale=zones200.stale.has(key)
  if(w.stale&&!stale)return again()
  w.stale=stale;w.izvSign=graphIzvSign200([key]);draw()
 }
 w.izvGo=to=>show(to,undefined,[...back,x])
 draw();graphIzvWatch200(w,[key])
 return w
}
// The sign of the graph in a row of «Чертежи».
$('dwBody').addEventListener('click',e=>{
 const b=e.target.closest('[data-drawgraph200]')
 if(!b)return
 e.stopImmediatePropagation()
 if(local)openGraph200(drawObject200(b.dataset.drawgraph200))
},true)
