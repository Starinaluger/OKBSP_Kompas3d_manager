// The graph of a specification in the window of the graph (90-graph200.js): everything its card (35-spec-card.js) shows, from the same
// answer of /specCard170. At the left the SPW with its stamp, form, sheets and PDF; at the right the assembly, the documents attached to
// the whole SPW and the rows by sections with their files. The stamp is written by «Записать в СП», a drawing by its own button.
const specObject200=key=>({spec200:key,paper200:true,uid:'spw|'+key,name:baseName77(snapshot.files[key]||'')})
function showSpecGraph200(key){openGraph200(specObject200(key))}
async function specWinLoad200(x,back,error,turn){
 const el=graphWin200,body=el.lastChild
 if(web200?.uid!==x.uid){web200=null;body.innerHTML='<p class="muted">Читаю спецификацию…</p>'}
 try{
  const info=await request('/specCard170',{spw:x.spec200,action:'info',cdw:'',stamp:snapshot.stamp})
  if(el.turn200!==turn)return
  const old=body.querySelector('#web200 .webBox200'),at=old?[old.scrollLeft,old.scrollTop]:null,open=web200?.open,box=document.createElement('div')
  box.id='web200';box.className='web200';body.append(box)
  web200=specMount200(box,x,info,{back,error,open,id:'web200-',show:webWinLoad200,hold:to=>{graphWin200.pick200=to.uid},alive:w=>graphWin200.on200&&web200===w})
  for(const n of [...body.children])if(n!==box)n.remove()
  if(at)box.querySelector('.webBox200').scrollTo(...at)
 }catch(e){if(el.turn200===turn){web200=null;lostGraph200(body,x,back,e.message,webWinLoad200)}}
}
// host as in webMount200: show, hold, id; alive(w) — this graph is still the one on the screen.
function specMount200(box,x,r,{back,error,open,id,show,hold,alive}){
 const key=x.spec200,owner=data.find(d=>d.spw?.includes(key)),byPath=new Map(data.filter(d=>d.file).map(d=>[d.filename.toLowerCase(),d]))
 const w={box,uid:x.uid,busy:'',typed:null,error,open:open||new Map(),cardFile200:el=>el.matches('.me200')?r.path:el.dataset.path200||data[+el.querySelector('.head200 [data-web200=go]')?.dataset.go200]?.filename||''}
 const own=r.links.find(l=>l.kind==='a3d'),same=own&&own.path.toLowerCase()===(r.assembly.file||'').toLowerCase()
 const line=(title,text,state='',tip='')=>'<span class="fact200"'+(state==='bad'?' data-state200="bad"':'')+' title="'+esc(title+' · '+text+(tip?'\n'+tip:''))+'"><i>'+esc(title)+'</i><u>'+esc(text)+'</u><em>'+(state?signSvg200(state):'')+'</em></span>'
 const file=f=>f.inner?'<span class="muted">'+esc(f.name)+' · внутри сборки</span>':'<button type="button" class="file200" data-file200="'+esc(f.path)+'" title="'+esc(f.path)+'">'+esc(f.name)+'</button>'+(f.exists===false?' <b class="bad">файла нет</b>':'')
 // The folder stands with the kind of the file; in a row it is written only for a file outside of the project.
 const where=(say,path)=>path?say+' · '+filePlace200(path).text:say
 const nodes=[],node=(state,name,say,html,go='',path='',at='')=>nodes.push('<section class="node200"'+(at?' data-at200="'+at+'"':'')+(path?' data-path200="'+esc(path)+'"':'')+' data-act200="'+state+'"><div class="head200">'+(/\.(a3d|cdw)$/i.test(name)?graphBadge200(/\.cdw$/i.test(name)?'draw':'asm',go===''?null:data[go]):'')+(go!==''?'<button type="button" data-web200="go" data-go200="'+go+'" title="Щелчок — показать в «Просмотре», двойной — граф этого объекта">'+esc(name)+'</button>':'<b>'+esc(name)+'</b>')+(path&&!filePlace200(path).inside?outerHtml200:'')+'</div><span class="say200">'+esc(say)+'</span>'+html+'</section>')
 // The ties are at the right, each once. At the left the file itself and a short sum of the ties: what one looks for first.
 // The heading of a fold says the main thing and
 // its state, so a closed one hides no trouble; one with trouble opens by itself. What has been opened by hand is remembered.
 const part=(k,title,state,gist,html,none)=>{
  if(none)return ''
  const id='me-'+k,on=w.open.get(id)??(state==='bad'||look.specParts200?.[k]===true)
  w.open.set(id,on)
  return '<details class="specPart200" data-sect200="'+id+'"'+(on?' open':'')+'><summary title="'+esc(title+' · '+gist)+'"><b>'+esc(title)+'</b>'+(state?signSvg200(state):'')+' '+esc(gist)+'</summary><div>'+html+'</div></details>'
 }
 const tie=(l,act)=>' <button type="button" data-'+act+'200="'+esc(l.path)+'">'+(act==='detach'?'Отвязать':'Привязать')+'</button>'
 // The drawing of another assembly has no node here until it is attached.
 const ownSb=r.candidates.filter(c=>!c.other),others=r.candidates.filter(c=>c.other&&!c.linked)
 // The state of a tie is counted once: the node and the line of the sum say the same.
 const asm=same?['подключена','ok']:own?['другая: '+own.name+(own.exists?'':' · файла нет'),'bad']:['не подключена','bad']
 // The assembly and its link.
 node(same?'calm':'bad',r.assembly.file?r.assembly.file.split('\\').pop():r.assembly.name||'Сборка',where('сборка этой спецификации',r.assembly.file),
  line('Обозначение',r.assembly.mark||'пусто')+line('Наименование',plain150(r.assembly.name)||'пусто')+
  line('Связь с СП',...asm,own&&!same?own.path:'')+
  (r.assembly.file?'<div class="acts200"><button type="button" data-file200="'+esc(r.assembly.file)+'">Файл…</button></div>':'')+
  part('others','Чертежи других сборок','',String(others.length),others.map(c=>cardFile200({...c,exists:true},tie(c,'attach'))).join(''),!others.length),owner?owner.id:'','','asm')
 // The assembly drawings: those attached and those that lie beside the model.
 const cdw=new Map(r.links.filter(l=>l.kind==='cdw').map(l=>[l.path.toLowerCase(),{...l,linked:true}]))
 for(const c of ownSb)if(!cdw.has(c.path.toLowerCase()))cdw.set(c.path.toLowerCase(),{...c,sb:true,exists:true})
 const inRow=new Set(r.rows.flatMap(y=>y.docs.map(f=>f.path.toLowerCase())))
 const tieOf=l=>{const row=inRow.has(l.path.toLowerCase());return [!l.exists?'файла нет':l.linked?'подключён ко всей СП':row?'подключён к строке':'не подключён',!l.exists?'bad':l.other?'warn':l.linked||row?'ok':'info']}
 const sbs=[...cdw.values()].filter(l=>l.sb||l.other),sbMain=sbs.find(l=>l.other)||['bad','ok','info'].map(s=>sbs.find(l=>tieOf(l)[1]===s)).find(Boolean)
 for(const l of cdw.values())node(!l.exists?'bad':l.other?'warn':'calm',l.name,where(l.other?'чертёж другой сборки · '+l.other:l.sb?'сборочный чертёж':'чертёж',l.path),
  line('Связь с СП',...tieOf(l),l.path)+
  '<div class="acts200">'+file(l).replace(esc(l.name)+'</button>','Файл…</button>')+'<button type="button" data-'+(l.linked?'detach':'attach')+'200="'+esc(l.path)+'">'+(l.linked?'Отвязать':'Привязать')+'</button></div>','',l.path,l===sbMain?'sb':'')
 if(!ownSb.length)nodes.push('<section class="node200 ghost200"'+(sbMain?'':' data-at200="sb"')+' data-act200="bad"><div class="head200">'+graphBadge200('draw')+'<b class="bad">файла нет</b>'+'</div><span class="say200">сборочный чертёж</span><p>Рядом с моделью сборки нет CDW с «СБ» в имени</p>'+(owner?'<div class="acts200">'+(canDraw200(owner)?'<button type="button" data-web200="newdraw" title="Создать сборочный чертёж">Создать…</button>':'')+'<button type="button" data-web200="links" title="Выбрать файл сборочного чертежа">Подключить…</button></div>':'')+'</section>')
 for(const l of r.links)if(!['a3d','cdw'].includes(l.kind))node(l.exists?'calm':'bad',l.name,where('документ, подключён ко всей СП',l.path),'<div class="acts200">'+file(l).replace(esc(l.name)+'</button>','Файл…</button>')+'</div>')
 // The rows by sections, as in the SPW, in one node: a section is not a file and needs no line of its own.
 const rowHtml=y=>{
  const at=y.docs.map(f=>byPath.get(f.path.toLowerCase())).find(Boolean),text=esc(factText200([y.mark,plain150(y.name)].filter(Boolean).join(' ')))
  return '<div><i>'+esc(y.pos)+'</i><div>'+(at?'<button type="button" class="row200" data-web200="go" data-go200="'+at.id+'" title="Щелчок — граф этого объекта">'+text+'</button>':'<span>'+text+'</span>')+
   '<small>'+(y.docs.length?y.docs.map(f=>file(f)+(f.path&&!filePlace200(f.path).inside?' · вне проекта: '+esc(filePlace200(f.path).text):'')).join('<br>'):'файлов нет')+'</small></div></div>'
 }
 const lostIn=rows=>rows.reduce((k,y)=>k+y.docs.filter(f=>!f.exists).length,0),filesIn=rows=>rows.reduce((k,y)=>k+y.docs.filter(f=>!f.inner).length,0),lost=lostIn(r.rows)
 node(lost?'bad':'calm','Строки','всего '+r.rows.length+' · файлов '+filesIn(r.rows)+(lost?' · нет на месте '+lost:''),
  sections150.map(([n,title])=>{
   const rows=r.rows.filter(y=>y.section===n),gone=lostIn(rows),files=filesIn(rows)
   return part('row'+n,title,gone?'bad':'',rows.length+(files?' · файлов '+files:'')+(gone?' · нет на месте '+gone:''),'<div class="specRows200">'+rows.map(rowHtml).join('')+'</div>',!rows.length)
  }).join('')+(owner?'<div class="acts200"><button type="button" data-web200="links">Исправить связи…</button></div>':''),'','','rows')
 const f=r.form
 const field=(k,label)=>'<label for="'+id+'spec'+k+'">'+label+'</label><span class="in200"><input type="text" id="'+id+'spec'+k+'" data-cell200="'+k+'" maxlength="250" autocomplete="off" spellcheck="false" value="'+esc(r.cells[k]||'')+'"'+(local?' placeholder="вписать…"':' readonly')+'></span>'
 // A line of the sum leads to its place at the right.
 const sum=(k,title,text,state)=>'<button type="button" class="fact200" data-sum200="'+k+'" data-state200="'+state+'" title="'+esc(title+' · '+text)+' · показать справа"><i>'+esc(title)+'</i><u>'+esc(text)+'</u><em>'+(state?signSvg200(state):'')+'</em></button>'
 const sums='<div class="sums200">'+sum('asm','Сборка',...asm)+sum('sb','Чертёж СБ',...sbMain?sbMain.other?['подключён от другой сборки','warn']:tieOf(sbMain):['файла нет','bad'])+
  sum('rows','Строки',r.rows.length?r.rows.length+(lost?' · нет на месте файлов: '+lost:filesIn(r.rows)?' · файлы на месте':''):'пока нет',lost?'bad':r.rows.length?'ok':'info')+'</div>'
 const parts=part('form','Бланк',f.own&&!f.found?'bad':'ok',f.path?f.path.split('\\').pop():'стандартный КОМПАСа',cardForm200(r))+
  part('sheets','Листы','',String(r.sheets.length),cardSheets200(r,true))+(r.pdf?.exists?printLine200(Object.keys(snapshot.files).find(k=>snapshot.files[k].toLowerCase()===r.pdf.path.toLowerCase())||'',r.pdf.path,r.pdf.old,local):'')+
  '<div class="acts200"><button type="button" data-file200="'+esc(r.path)+'" title="'+esc(r.path)+'">Файл…</button>'+(local&&!r.pdf?.exists?'<button type="button" data-web200="pdf">Выпустить PDF</button>':'')+'</div>'
 const me='<section class="node200 me200" data-act200="calm"><div class="head200">'+graphBadge200('spec')+'<b>'+esc(r.name)+'</b><button type="button" class="open200" data-web200="open" title="Открыть в КОМПАСе" aria-label="Открыть в КОМПАСе · '+esc(r.name)+'">'+icon('box')+'</button></div><span class="say200">'+esc(where('спецификация',r.path))+'</span>'+
  (r.live?'<p class="warn200">СП открыта в КОМПАСе с несохранёнными правками, показано то, что в ней сейчас.</p>':'')+
  (r.cells?'<div class="fields200">'+field(25,'Перв. примен.')+(r.parent&&r.parent!==r.cells[25]?'<span></span><button type="button" class="link200" data-web200="parent" title="Обозначение сборки, в которую входит эта">Подставить '+esc(r.parent)+'</button>':'')+field(1500,'Код проекта')+'</div>':'')+
  sums+parts+'</section>'
 box.innerHTML=trail200(back,x)+'<div class="webBox200"><div class="stage200"><svg aria-hidden="true"></svg>'+me+nodes.join('')+graphIzvs200([key]).map(n=>graphIzvHtml200(n,[key])).join('')+'</div></div><div class="webBar200"><p role="status"></p><button type="button" data-web200="undo">Отменить правки</button><button type="button" class="primary" data-web200="write">Записать в СП</button></div>'
 const pad=box.querySelector('.webBox200'),stage=box.querySelector('.stage200'),cells=[...box.querySelectorAll('[data-cell200]')]
 const grip=()=>pad.classList.toggle('grab200',pad.scrollWidth>pad.clientWidth+1||pad.scrollHeight>pad.clientHeight+1)
 pad.addEventListener('pointerenter',grip)
 w.place=()=>{
  const list=[...stage.querySelectorAll('.node200')],first=list.shift(),left=338,right=408,gap=44,svg=stage.querySelector('svg')
  first.style.width=left+'px'
  let y=0,path=''
  for(const n of list){
   n.style.width=right+'px';n.style.left=left+gap+'px';n.style.top=y+'px'
   path+='<path class="'+n.dataset.act200+'" d="M'+left+' 20C'+(left+gap/2)+' 20 '+(left+gap/2)+' '+(y+20)+' '+(left+gap)+' '+(y+20)+'"/>';y+=n.offsetHeight+12
  }
  const wide=left+gap+right,high=Math.max(first.offsetHeight,y-12)
  stage.style.width=wide+'px';stage.style.height=high+'px';svg.setAttribute('width',wide);svg.setAttribute('height',high);svg.innerHTML=path;grip()
 }
 const patch=()=>Object.fromEntries(cells.filter(c=>c.value.trim()!==(r.cells[c.dataset.cell200]||'')).map(c=>[c.dataset.cell200,{from:r.cells[c.dataset.cell200]||'',to:c.value.trim()}]))
 const paint=()=>{
  const n=Object.keys(patch()).length,say=box.querySelector('.webBar200 p')
  // A typed text keeps the window at this specification (webWinSync200).
  w.typed=n?{}:null
  for(const c of cells)c.closest('.in200').classList.toggle('new200',c.value.trim()!==(r.cells[c.dataset.cell200]||''))
  for(const k of ['write','undo']){const b=box.querySelector('[data-web200='+k+']');b.classList.toggle('off200',!n);b.disabled=!!w.busy}
  say.className=w.error?'bad':''
  say.textContent=w.busy||w.error||(n?'':w.see)||(n?'Запишется в штамп СП, перед записью делается копия файла':'Щелчок по строке — граф детали, по файлу — меню')
  say.title=say.textContent
 }
 const again=(error='')=>{if(alive(w))show(x,undefined,back,error)}
 const run=async(text,fn)=>{
  w.busy=text;w.error='';box.inert=true;paint();busy(text)
  let error=''
  try{await fn()}catch(e){error=e.message}finally{busy('')}
  w.busy='';box.inert=false
  // A refusal keeps what has been typed.
  if(error){w.error=error;return paint()}
  w.typed=null;again()
 }
 const link=(action,cdw)=>run(action==='attach'?'Привязываю чертёж…':'Отвязываю чертёж…',async()=>{const got=await request('/specCard170',{spw:key,action,cdw,stamp:snapshot.stamp});staleSpec200(key);noteStatus((action==='attach'?'Чертёж привязан':'Чертёж отвязан')+(got.backup?' · резервная копия '+got.backup:''))})
 // The release of the sheet of the SPW (76-spec-live200.js) with the same questions: the remarks, the stamp typed on the sheet.
 const pdf=()=>{
  if(Object.keys(patch()).length){w.error='Сначала запишите или отмените правки штампа, иначе их не будет в PDF';return paint()}
  const go=()=>run('Делаю PDF СП…',async()=>{const bad=await livePdf200(key);if(bad.length)throw Error('PDF не сделан · '+bad.join(' · '));noteStatus('PDF СП выпущен'+(r.live?' · без несохранённых правок из КОМПАСа':''))})
  const typed=stampDrafts200().filter(y=>y.spw===key)
  releaseAsk200([],[key],()=>typed.length?askStamps200(typed,go):go())
 }
 box.addEventListener('input',()=>{w.error='';paint()})
 box.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-cell200]')){e.preventDefault();e.target.blur()}})
 box.addEventListener('toggle',e=>{const k=e.target.dataset?.sect200;if(k){
   const own=w.open.get(k)!==e.target.open
   w.open.set(k,e.target.open);w.place()
   if(own){look.specParts200={...look.specParts200,[k.slice(3)]:e.target.open};savePrefs()}
  }},true)
 // As on the graph of an object: a click shows it in «Просмотр», the second one goes to its graph.
 const see=(el,to,cdw,model)=>{
  for(const y of box.querySelectorAll('[aria-current]'))y.removeAttribute('aria-current')
  el.setAttribute('aria-current','true')
  if(to){hold(to,x);w.see=graphSee200(to,cdw,model)}
  else w.see='Этого файла нет в составе сборки, «Просмотр» его не покажет'
  paint()
 }
 box.addEventListener('dblclick',e=>{
  const b=e.target.closest('.head200 [data-web200=go],.row200[data-web200=go]'),node=e.target.closest('.node200'),path=!b&&!e.target.closest('button:not(.head200 *),summary,input')&&node?.dataset.path200?.toLowerCase()
  const cdw=path&&Object.keys(snapshot.files).find(k=>/\.cdw$/i.test(snapshot.files[k])&&snapshot.files[k].toLowerCase()===path),name=!e.target.closest('button:not(.head200 *),.open200,summary,input,label')&&node?.querySelector('.head200 [data-web200=go]'),to=b?data[+b.dataset.go200]:cdw?drawObject200(cdw):name&&data[+name.dataset.go200]
  if(to&&!w.busy){if(!to.paper200)graphDetail200(to);show(to,undefined,[...back,x])}
 })
 box.addEventListener('click',e=>{
  const b=e.target.closest('button'),node=e.target.closest('.node200')
  if(w.busy)return
  if(!b&&node&&!e.target.closest('input,summary,label')){
   if(node.matches('.me200'))return owner&&see(node,owner,key,false)
   const path=node.dataset.path200?.toLowerCase(),k=path&&Object.keys(snapshot.files).find(k=>snapshot.files[k].toLowerCase()===path)
   if(path)return see(node,k&&data.find(d=>d.docs?.includes(k)),k,false)
  }
  if(!b)return
  if(b.dataset.file200||b.dataset.cardfile200){
   const path=b.dataset.file200||b.dataset.cardfile200,low=path.toLowerCase(),k=Object.keys(snapshot.files).find(k=>snapshot.files[k].toLowerCase()===low)
   return k?fileMenu200(e,[k]):openMenu(e,path.split('\\').pop(),[['Копировать путь',()=>copyPaths90([path])]])
  }
 if(b.dataset.sum200){
   for(const y of box.querySelectorAll('[aria-current]'))y.removeAttribute('aria-current')
   const to=box.querySelector('[data-at200='+b.dataset.sum200+']')
   to.setAttribute('aria-current','true');to.scrollIntoView({block:'nearest'})
   return
  }
  if(b.dataset.attach200)return link('attach',b.dataset.attach200)
  if(b.dataset.detach200)return link('detach',b.dataset.detach200)
  const act=b.dataset.web200
  if(act==='go'){const to=data[+b.dataset.go200];if(to&&b.matches('.row200')&&!graphVolume200())show(to,undefined,[...back,x]);else see(b.closest('.node200'),to,'',true)}
  else if(act==='back'){const to=webBack200(back);if(to)show(to,undefined,back.slice(0,-1))}
  else if(['ahead','crumb','mid'].includes(act))trailGo200(e,b,back,(to,way)=>show(to,undefined,way))
  else if(act==='open')openFile(key)
  else if(act==='pdf'||act==='redopdf')pdf()
  else if(act==='seepdf')openFile(b.dataset.print200)
  else if('cardform200' in b.dataset){fixFrom200(()=>again());askForm200([key])}
  else if(act==='newdraw'){fixFrom200(()=>again());newDraw200(owner)}
  else if(act==='links'){fixFrom200(()=>again());links200(owner)}
  else if(act==='parent'){box.querySelector('[data-cell200="25"]').value=r.parent;w.error='';paint()}
  else if(act==='undo'){for(const c of cells)c.value=r.cells[c.dataset.cell200]||'';w.error='';paint()}
  else if(act==='write'){
   const what=patch()
   run('Записываю штамп в СП…',async()=>{const got=await writeStamp200(key,what);if(session150?.assembly.spw?.[0]===key)print200(session150);noteStatus('Штамп записан'+(got.backup?' · резервная копия '+got.backup:'')+(got.hint?' · '+got.hint:''))})
  }
 })
 w.esc=()=>{
  const c=document.activeElement
  if(!cells.includes(c)||c.value.trim()===(r.cells[c.dataset.cell200]||''))return false
  c.value=r.cells[c.dataset.cell200]||'';w.error='';paint();return true
 }
 w.refresh=()=>{};w.again=()=>again();w.izvGo=to=>show(to,undefined,[...back,x])
 paint();w.place();graphIzvWatch200(w,[key])
 return w
}
