// The graph of a specification in the window of the graph (90-graph200.js): everything its card (35-spec-card.js) shows, from the same
// answer of /specCard170. At the left the SPW with its stamp, form, sheets and PDF; at the right the assembly, the documents attached to
// the whole SPW and the rows by sections with their files. The stamp is written by «Записать в СП», a drawing by its own button.
const specObject200=key=>({spec200:key,uid:'spw|'+key,name:baseName77(snapshot.files[key]||'')})
function showSpecGraph200(key,back=[]){showGraph200(specObject200(key),undefined,back)}
async function specWinLoad200(x,back,error,turn){
 const el=graphWin200,body=el.lastChild
 if(web200?.uid!==x.uid){web200=null;body.innerHTML='<p class="muted">Читаю спецификацию…</p>'}
 try{
  const info=await request('/specCard170',{spw:x.spec200,action:'info',cdw:'',stamp:snapshot.stamp})
  if(el.turn200!==turn)return
  const old=body.querySelector('#web200 .webBox200'),at=old?[old.scrollLeft,old.scrollTop]:null,open=web200?.open,box=document.createElement('div')
  box.id='web200';box.className='web200';body.append(box)
  web200=specMount200(box,x,info,{back,error,open})
  for(const n of [...body.children])if(n!==box)n.remove()
  if(at)box.querySelector('.webBox200').scrollTo(...at)
 }catch(e){if(el.turn200===turn){web200=null;body.innerHTML='<p class="bad">'+esc(e.message)+'</p>'}}
}
function specMount200(box,x,r,{back,error,open}){
 const key=x.spec200,owner=data.find(d=>d.spw?.includes(key)),byPath=new Map(data.filter(d=>d.file).map(d=>[d.filename.toLowerCase(),d]))
 const w={box,uid:x.uid,busy:'',typed:null,error,open:open||new Map()}
 const own=r.links.find(l=>l.kind==='a3d'),same=own&&own.path.toLowerCase()===(r.assembly.file||'').toLowerCase()
 const line=(title,text,state='',tip='')=>'<span class="fact200" title="'+esc(title+' · '+text+(tip?'\n'+tip:''))+'"><i>'+esc(title)+'</i><u>'+esc(text)+'</u><em>'+(state?signSvg200(state):'')+'</em></span>'
 const file=f=>f.inner?'<span class="muted">'+esc(f.name)+' · внутри сборки</span>':'<button type="button" class="file200" data-file200="'+esc(f.path)+'" title="'+esc(f.path)+'">'+esc(f.name)+'</button>'+(f.exists===false?' <b class="bad">файла нет</b>':'')
 const nodes=[],node=(state,name,say,html,go='',path='')=>nodes.push('<section class="node200"'+(path?' data-path200="'+esc(path)+'"':'')+' data-act200="'+state+'"><div class="head200">'+(/\.(a3d|cdw)$/i.test(name)?graphBadge200(/\.cdw$/i.test(name)?'draw':'asm',go===''?null:data[go]):'')+(go!==''?'<button type="button" data-web200="go" data-go200="'+go+'" title="Щелчок — показать в «Просмотре», двойной — граф этого объекта">'+esc(name)+'</button>':'<b>'+esc(name)+'</b>')+'</div><span class="say200">'+esc(say)+'</span>'+html+'</section>')
 // The assembly and its link.
 node(same?'calm':'bad',r.assembly.file?r.assembly.file.split('\\').pop():r.assembly.name||'Сборка','сборка этой спецификации',
  line('Обозначение',r.assembly.mark||'пусто')+line('Наименование',plain150(r.assembly.name)||'пусто')+
  line('Связь с СП',same?'подключена':own?'другая: '+own.name:'не подключена',same?'ok':'bad',own&&!same?own.path:''),owner?owner.id:'')
 // The assembly drawings: those attached and those that lie beside the model.
 const cdw=new Map(r.links.filter(l=>l.kind==='cdw').map(l=>[l.path.toLowerCase(),{...l,linked:true}]))
 for(const c of r.candidates)if(!cdw.has(c.path.toLowerCase()))cdw.set(c.path.toLowerCase(),{...c,sb:true,exists:true})
 const inRow=new Set(r.rows.flatMap(y=>y.docs.map(f=>f.path.toLowerCase())))
 for(const l of cdw.values())node(l.exists?'calm':'bad',l.name,l.sb?'сборочный чертёж':'чертёж',
  line('Связь с СП',!l.exists?'файла нет':l.linked?'подключён ко всей СП':inRow.has(l.path.toLowerCase())?'подключён к строке':'не подключён',!l.exists?'bad':l.linked||inRow.has(l.path.toLowerCase())?'ok':'info',l.path)+
  '<div class="acts200">'+file(l).replace(esc(l.name)+'</button>','Файл…</button>')+'<button type="button" data-'+(l.linked?'detach':'attach')+'200="'+esc(l.path)+'">'+(l.linked?'Отвязать':'Привязать')+'</button></div>','',l.path)
 if(!r.candidates.length)node('calm','Сборочный чертёж','не найден','<p class="muted">Рядом с моделью сборки нет CDW с «СБ» в имени.</p>')
 for(const l of r.links)if(!['a3d','cdw'].includes(l.kind))node(l.exists?'calm':'bad',l.name,'документ, подключён ко всей СП','<div class="acts200">'+file(l).replace(esc(l.name)+'</button>','Файл…</button>')+'</div>')
 // The rows by sections, as in the SPW.
 for(const [n,title] of sections150){
  const rows=r.rows.filter(y=>y.section===n)
  if(!rows.length)continue
  const files=rows.reduce((k,y)=>k+y.docs.filter(f=>!f.inner).length,0),lost=rows.reduce((k,y)=>k+y.docs.filter(f=>!f.exists).length,0)
  node(lost?'bad':'calm',title,'строк '+rows.length+' · файлов '+files+(lost?' · нет на месте '+lost:''),
   '<details data-sect200="'+n+'"'+(w.open.get(String(n))??(!!lost||n===5)?' open':'')+'><summary>Строки</summary><div class="specRows200">'+rows.map(y=>{
    const part=y.docs.map(f=>byPath.get(f.path.toLowerCase())).find(Boolean),badge=part?graphBadge200('',part):'',text=esc(factText200([y.mark,plain150(y.name)].filter(Boolean).join(' ')))
    return '<div><i>'+esc(y.pos)+'</i><div>'+badge+(part?'<button type="button" class="row200" data-web200="go" data-go200="'+part.id+'" title="Щелчок — граф этого объекта">'+text+'</button>':'<span>'+text+'</span>')+
     '<small>'+(y.docs.length?y.docs.map(file).join('<br>'):'файлов нет')+'</small></div></div>'
   }).join('')+'</div></details>')
 }
 const f=r.form,runs=[]
 r.sheets.forEach((s,i)=>{const last=runs.at(-1),t=[s.format.replace('A','А'),sheetKinds200[s.kind]].filter(Boolean).join(' · ');if(last?.t===t)last.to=i+1;else runs.push({t,from:i+1,to:i+1})})
 const field=(k,label)=>'<label for="web200-spec'+k+'">'+label+'</label><span class="in200"><input type="text" id="web200-spec'+k+'" data-cell200="'+k+'" maxlength="250" autocomplete="off" spellcheck="false" value="'+esc(r.cells[k]||'')+'"'+(local?'':' readonly')+'></span>'
 const me='<section class="node200 me200" data-act200="calm"><div class="head200">'+graphBadge200('spec')+'<b>'+esc(r.name)+'</b><button type="button" class="open200" data-web200="open" title="Открыть в КОМПАСе" aria-label="Открыть в КОМПАСе · '+esc(r.name)+'">'+icon('box')+'</button></div><span class="say200">'+esc('спецификация · листов '+r.sheets.length+' · строк '+r.rows.length)+'</span>'+
  (r.live?'<p class="warn200">СП открыта в КОМПАСе с несохранёнными правками, показано то, что в ней сейчас.</p>':'')+
  (r.cells?'<div class="fields200">'+field(25,'Перв. примен.')+(r.parent&&r.parent!==r.cells[25]?'<span></span><button type="button" class="link200" data-web200="parent" title="Обозначение сборки, в которую входит эта">Подставить '+esc(r.parent)+'</button>':'')+field(1500,'Код проекта')+'</div>':'')+
  '<div class="specLines200">'+line('Бланк',f.path?f.path.split('\\').pop():'стандартный КОМПАСа',f.own&&!f.found?'bad':'ok',f.own?f.found?'свой бланк, файл на месте\n'+f.path:'файла нет: КОМПАС откроет СП в стандартном бланке, код проекта не напечатается\n'+f.path:'в стандартном бланке нет графы для кода проекта')+
  runs.map(s=>line(s.to>s.from?'Листы '+s.from+'–'+s.to:'Лист '+s.from,s.t)).join('')+
  line('PDF',r.pdf?r.pdf.path.split('\\').pop():'ещё не выпущен',r.pdf?r.pdf.exists?'ok':'bad':'info',r.pdf?.path||'')+'</div>'+
  '<div class="acts200"><button type="button" data-web200="form">'+(f.own&&!f.found?'Указать бланк…':'Сменить бланк…')+'</button>'+(owner?'<button type="button" data-web200="links">Исправить связи…</button>':'')+(r.pdf?.exists?'<button type="button" data-file200="'+esc(r.pdf.path)+'">PDF…</button>':'')+'</div></section>'
 box.innerHTML='<div class="webBox200"><div class="stage200"><svg aria-hidden="true"></svg>'+me+nodes.join('')+'</div></div><div class="webBar200"><button type="button" data-web200="back" class="'+(back.length?'':'off200')+'" title="Назад · '+esc(webName200(back.at(-1)))+'" aria-label="Назад">'+icon('back105')+'</button><p role="status"></p><button type="button" data-web200="undo">Отменить правки</button><button type="button" class="primary" data-web200="write">Записать в СП</button></div>'
 const pad=box.querySelector('.webBox200'),stage=box.querySelector('.stage200'),cells=[...box.querySelectorAll('[data-cell200]')]
 const grip=()=>pad.classList.toggle('grab200',pad.scrollWidth>pad.clientWidth+1||pad.scrollHeight>pad.clientHeight+1)
 pad.addEventListener('pointerenter',grip)
 w.place=()=>{
  const list=[...stage.querySelectorAll('.node200')],first=list.shift(),left=330,right=400,gap=44,svg=stage.querySelector('svg')
  first.style.width=left+'px'
  let y=0,path=''
  for(const n of list){
   n.style.width=right+'px';n.style.left=left+gap+'px';n.style.top=y+'px'
   path+='<path class="'+n.dataset.act200+'" d="M'+left+' 18C'+(left+gap/2)+' 18 '+(left+gap/2)+' '+(y+18)+' '+(left+gap)+' '+(y+18)+'"/>';y+=n.offsetHeight+10
  }
  const wide=left+gap+right,high=Math.max(first.offsetHeight,y-10)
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
 const again=(error='')=>{if(graphWin200.on200&&web200===w)webWinLoad200(x,undefined,back,error)}
 const run=async(text,fn)=>{
  w.busy=text;w.error='';box.inert=true;paint();busy(text)
  let error=''
  try{await fn()}catch(e){error=e.message}finally{busy('')}
  w.busy='';box.inert=false
  // A refusal keeps what has been typed.
  if(error){w.error=error;return paint()}
  w.typed=null;again()
 }
 const link=(action,cdw)=>run(action==='attach'?'Привязываю чертёж…':'Отвязываю чертёж…',async()=>{await request('/specCard170',{spw:key,action,cdw,stamp:snapshot.stamp});staleSpec200(key);noteStatus(action==='attach'?'Чертёж привязан':'Чертёж отвязан')})
 box.addEventListener('input',()=>{w.error='';paint()})
 box.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-cell200]')){e.preventDefault();e.target.blur()}})
 box.addEventListener('toggle',e=>{const k=e.target.dataset?.sect200;if(k){w.open.set(k,e.target.open);w.place()}},true)
 // As on the graph of an object: a click shows it in «Просмотр», the second one goes to its graph.
 const see=(el,to,cdw,model)=>{
  for(const y of box.querySelectorAll('[aria-current]'))y.removeAttribute('aria-current')
  el.setAttribute('aria-current','true')
  if(to){graphWin200.pick200=to.uid;w.see=graphSee200(to,cdw,model)}
  else w.see='Этого файла нет в составе сборки, «Просмотр» его не покажет'
  paint()
 }
 box.addEventListener('dblclick',e=>{
  const b=e.target.closest('.head200 [data-web200=go]'),to=b&&data[+b.dataset.go200]
  if(to&&!w.busy)webWinLoad200(to,undefined,[...back,x])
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
  if(b.dataset.file200){
   const path=b.dataset.file200,low=path.toLowerCase(),k=Object.keys(snapshot.files).find(k=>snapshot.files[k].toLowerCase()===low)
   return k?fileMenu200(e,[k]):openMenu(e,path.split('\\').pop(),[['Копировать путь',()=>copyPaths90([path])]])
  }
  if(b.dataset.attach200)return link('attach',b.dataset.attach200)
  if(b.dataset.detach200)return link('detach',b.dataset.detach200)
  const act=b.dataset.web200
  if(act==='go'){const to=data[+b.dataset.go200];if(to&&b.matches('.row200'))webWinLoad200(to,undefined,[...back,x]);else see(b.closest('.node200'),to,'',true)}
  else if(act==='back'){const to=webBack200(back);if(to)webWinLoad200(to,undefined,back.slice(0,-1))}
  else if(act==='open')openFile(key)
  else if(act==='form'){fixFrom200(()=>again());askForm200([key])}
  else if(act==='links'){fixFrom200(()=>again());links200(owner)}
  else if(act==='parent'){box.querySelector('[data-cell200="25"]').value=r.parent;w.error='';paint()}
  else if(act==='undo'){for(const c of cells)c.value=r.cells[c.dataset.cell200]||'';w.error='';paint()}
  else if(act==='write'){
   const what=patch()
   run('Записываю штамп в СП…',async()=>{const got=await writeStamp200(key,what);if(session150?.assembly.spw?.[0]===key)print200(session150);noteStatus('Штамп записан'+(got.hint?' · '+got.hint:''))})
  }
 })
 w.esc=()=>{
  const c=document.activeElement
  if(!cells.includes(c)||c.value.trim()===(r.cells[c.dataset.cell200]||''))return false
  c.value=r.cells[c.dataset.cell200]||'';w.error='';paint();return true
 }
 w.refresh=()=>{}
 paint();w.place()
 return w
}
