const sections150=[[5,'Документация'],[10,'Комплексы'],[15,'Сборочные единицы'],[20,'Детали'],
 [25,'Стандартные изделия'],[30,'Прочие изделия'],[35,'Материалы'],[40,'Комплекты']]
const fields150=[['format','Формат'],['zone','Зона'],['position','Поз.'],['mark','Обозначение'],
 ['name','Наименование'],['quantity','Кол.'],['note','Примечание']]
const editor150=$('specEditor150')
let session150=null,drag150=null
const projects150=new Map()
function selectedAssembly150(){
 const row=$('rows').contains(cursorRow40)?data[+cursorRow40.dataset.id]:null
 if(row?.a)return row
 const marked=[...selected].map(id=>data[id]).filter(item=>item?.a)
 if(marked.length===1)return marked[0]
 for(let parent=data[row?.parent];parent;parent=data[parent.parent]){
  if(parent.a)return parent
 }
 return root
}
// Sheet format of a model's drawing, from its PDF (first sheet).
// A subassembly has the format of its specification, always A4, not the one of its assembly drawing.
function format150(r,key){
 if(key===undefined&&r?.a&&r.spw?.length)return 'А4'
 key??=r?.pdf?.[0]
 return (snapshot.pdfFormats?.[key]||'').trim().split(/\s+/).filter(v=>v&&v!=='—')[0]||''
}
const assemblyDrawing150=name=>/СБ(\s|$)/i.test(baseName77(name||'').replace(/\.(cdw|pdf)$/i,''))
// «@/» is a line break in КОМПАС texts.
const plain150=v=>String(v||'').replace(/@\//g,' ').replace(/\s+/g,' ').trim()
// The same text for a cell of the sheet: «@/» starts the next line of the SPW, as КОМПАС prints it.
const wrap150=v=>String(v||'').split(/@\/|\n/).map(t=>t.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n')
const sectionNo150=label=>sections150.find(([,t])=>t===label)?.[0]||20
// Lines of the sheet a row takes: the longest of its texts that can wrap.
const multi150=new Set(['mark','name','note'])
const parts150=row=>Math.max(1,...[...multi150].map(k=>String(row[k]||'').split('\n').length))
const match150=(mark,name)=>plain150(mark)+'|'+plain150(name).replace(/\s/g,'').toLocaleLowerCase('ru')
// Which sheet rows come from which components: row.src (uids) or, for older drafts, the same designation and name.
function links150(s){
 const byRow=new Map(),byUid=new Map(),direct=[...s.sources].map(id=>data[id]).filter(r=>r.parent===s.assembly.id)
 for(const row of s.draft.rows){
  const uids=row.src?.length?row.src:direct.filter(r=>match150(r.mark,r.noName200?'':r.name)===match150(row.mark,row.name)).map(r=>r.uid)
  byRow.set(row.id,new Set(uids))
  for(const uid of uids){if(!byUid.has(uid))byUid.set(uid,[]);byUid.get(uid).push(row)}
 }
 return {byRow,byUid}
}
// The tag follows the SPW section КОМПАС gives the component: standard items are fasteners, other items are ПКИ.
function kind150(r){
 const kinds={'Сборочные единицы':['asm','Сборка'],'Детали':['part','Деталь'],'Стандартные изделия':['fast','Крепёж'],
  'Прочие изделия':['pki','ПКИ'],'Материалы':['mat','Материал'],'Комплекты':['asm','Комплект'],'Комплексы':['asm','Комплекс']}
 const kind=kinds[section130(r)]||['part','Деталь']
 return r.virtual46?['virt',kind[1]+' · вирт.']:kind
}
// Rows of a new draft: the assembly drawing, then the direct components with the section and
// position that КОМПАС gave them (section130 / pos130 from 02-scan.py).
function fill150(assembly){
 const rows=[],row=(section,r,extra)=>({id:crypto.randomUUID(),section,format:format150(r),zone:'',position:'',mark:wrap150(r.mark),name:wrap150(r.name),quantity:'',note:'',...extra})
 if((assembly.docs||[]).some(key=>assemblyDrawing150(snapshot.files[key]))){
  const pdf=(assembly.pdf||[]).find(key=>assemblyDrawing150(snapshot.files[key]))
  // КОМПАС writes the code right after the designation: «АШСД.468242.001СБ».
  rows.push(row(5,assembly,{format:format150(assembly,pdf||''),mark:assembly.mark?plain150(assembly.mark)+'СБ':'',name:'Сборочный чертёж'}))
 }
 const number=sectionNo150
 // Equal items (same section, position, designation and name) are one line of the SPW, as in КОМПАС.
 const lines=new Map(),most=new Map()
 for(const r of data){
  if(r.parent!==assembly.id||r.excluded||r.noSpec200)continue
  const item=row(number(section130(r)),r,{position:String(r.pos130||''),quantity:String(r.qty||1),src:[r.uid]})
  const key=item.section+'|'+item.position+'|'+match150(item.mark,item.name)
  const same=lines.get(key)
  // The same screw may have a line break in the name of one of its copies: the row takes the text of the most of them.
  if(same){
   if(+item.quantity>most.get(key)){same.name=item.name;same.mark=item.mark;most.set(key,+item.quantity)}
   same.quantity=String(+same.quantity+(+item.quantity));same.src.push(r.uid)
  }else{lines.set(key,item);most.set(key,+item.quantity)}
 }
 const parts=[...lines.values()],pos=r=>+r.position||1e9
 parts.sort((a,b)=>a.section-b.section||pos(a)-pos(b)||a.mark.localeCompare(b.mark,'ru')||a.name.localeCompare(b.name,'ru'))
 return rows.concat(parts)
}
// What the assembly cannot say about a row stays as it is on the sheet: the note, the zone, the line breaks of the same text, the
// maker under the name, a format typed by hand, the mark «*)» of several formats. A material is counted in the SPW («390 мм»): the assembly knows only that it is there.
function keepOwn200(row,was){
 for(const k of ['mark','name','format'])if(was[k]&&(!row[k]||cell200(k,row[k])===cell200(k,was[k])))row[k]=was[k]
 if(String(was.name||'').includes('\n')&&cell200('name',was.name.split('\n')[0])===cell200('name',row.name))row.name=was.name
 if(String(was.format||'').includes('*'))row.format=was.format
 for(const k of ['zone','note'])row[k]=was[k]||row[k]
 if(row.section===35&&was.section===35){row.quantity=was.quantity||row.quantity;row.position=was.position||''}
 if(was.gap!=null&&was.section===row.section)row.gap=was.gap
}
// «Взять из сборки»: the rows of the components are replaced, the rows typed by hand stay after the row above them.
function fillKeep200(d,s){
 const byRow=links150(s).byRow,next=fill150(s.assembly),byUid=new Map()
 for(const r of next)for(const uid of r.src||[])byUid.set(uid,r)
 // The comparison with the assembly (54-spec-issues200.js) knows better than the texts: a row that came from it is replaced.
 const own=d.rows.filter(r=>{
  const x=s.originRows?.get(r.id)
  return x?x.state==='own'||x.kind==='asm_manual':!byRow.get(r.id)?.size
 })
 // The assembly drawing is a row of the SPW already.
 const out=own.some(r=>r.section===5)?next.filter(r=>r.section!==5):next
 const kept=new Set()
 for(const r of d.rows)if(!own.includes(r))for(const uid of byRow.get(r.id)||[]){
  const row=byUid.get(uid)
  if(row&&!kept.has(row)){kept.add(row);keepOwn200(row,r)}
 }
 let prev=null
 for(const r of d.rows){
  if(own.includes(r)){
   let at=prev&&prev.section===r.section?out.indexOf(prev)+1:out.findIndex(x=>x.section>=r.section)
   out.splice(at<0?out.length:at,0,r);prev=r
  }else prev=[...(byRow.get(r.id)||[])].map(uid=>byUid.get(uid)).find(Boolean)||prev
 }
 d.rows=out
 return own.length
}
function draft150(assembly){
 const base='specEditor150:v2:'+snapshot.project
 const key=assembly.parent==null?base:base+':'+JSON.stringify([assembly.file||assembly.uid,assembly.emb||0])
 let state=projects150.get(key)
 if(!state){
  let draft={rows:fill150(assembly),stamp:{name:assembly.name||'',mark:assembly.mark||''},template:''},fresh=rowsKey200(draft.rows),legacy=false
  draft.base=base200(draft)
  try{
   const saved=JSON.parse(localStorage.getItem(key))
   if(Array.isArray(saved?.rows)&&saved.stamp&&!draftState2()?.waiting.some(x=>x.id==='sheet|'+key)){draft=saved;fresh=null;legacy=!saved.base}
  }catch{}
  state={key,draft,fresh,legacy,undo:[],closed:new Set(),query:'',section:0,result:'',busy:false}
  projects150.set(key,state)
 }
 state.assembly=assembly
 state.sources=branchIds60(assembly.id)
 return state
}
function persist150(s){
 centerBadge200()
 try{localStorage.setItem(s.key,JSON.stringify(s.draft))}catch{}
}
function mutate150(fn,redraw=true){
 const s=session150
 s.undo.push(structuredClone(s.draft))
 if(s.undo.length>50)s.undo.shift()
 fn(s.draft);s.result='';persist150(s)
 if(redraw)drawSheet150()
 else{if($('spResult150'))$('spResult150').textContent='';noteSheet200(s)}
 if($('spUndo150'))$('spUndo150').disabled=!s.undo.length
}
// The sheet lives either in the «Редактор СП» mode or in the preview of «Структура» (s.dock).
const root150=()=>session150?.root||editor150
const remount150=()=>session150?.strip?(drawSheet150(),zoneBar200()):session150?.dock?mountDock150(session150.assembly,session150.root):mountEditor150()
function showSpecEditor150(on,assembly){
 if(on&&(!snapshot.project||!root||$('workspace').hidden))return
 drawing180=null
 assembly=on?assembly||selectedAssembly150():null
 if(on&&inFolder111())folderMode111(false)
 if(on&&drawingsOpen)drawingMode(false)
 editor150.hidden=!on
 $('workspace').classList.toggle('specEditing150',on)
 $('specEditorTab150').classList.toggle('active',on)
 $('specEditorTab150').setAttribute('aria-pressed',String(on))
 drag150=null
 closeDock150()
 if(!on){
  session150=null;editor150.innerHTML=''
  setTimeout(()=>{const dock=docks36.get($('rows'));dock.current36=null;updateDock36($('rows'),true)})
  return
 }
 session150=draft150(assembly);session150.root=editor150;session150.dock=false;mountEditor150()
}
function undoStep200(s){
 if(!s.undo.length)return
 // A move that has changed the section in the table is one step for both.
 if(historyList.at(-1)?.sheet200?.draft===s.undo.at(-1))return $('undo').click()
 const before=s.draft
 s.draft=s.undo.pop();s.result='';persist150(s);remount150();sectionToTree200(s,before.rows);treeFollow200(s,before.rows)
}
function renumber200(){
 mutate150(d=>{
  let pos=0
  for(const [section] of sections150)for(const r of d.rows)if(r.section===section)r.position=section===5?'':String(++pos)
 })
}
function fillSheet200(s){let kept=0;mutate150(d=>{kept=fillKeep200(d,s)});if(kept)noteStatus('Строки взяты из сборки. Вписанные вручную сохранены · '+kept)}
function commands150(s){
 $('spUndo150').disabled=!s.undo.length
 $('spUndo150').onclick=()=>undoStep200(s)
 $('spNumber150').onclick=renumber200
 $('spFill150').onclick=()=>fillSheet200(s)
}
// The row of this component is in the SPW and has been deleted on the sheet: it is not missing.
const dropped200=(s,uid)=>!!s.layout?.printed.some(r=>r.src?.includes(uid))
// A component that has to have a line on the sheet: «Создавать объекты спецификации» is on.
const needsRow200=(s,r)=>r.parent===s.assembly.id&&!r.excluded&&!r.noSpec200
// Components of the assembly that have no line on the sheet go to their own section, as КОМПАС would place them.
function addMissing150(){
 const s=session150,{byUid}=links150(s)
 mutate150(d=>{for(const row of fill150(s.assembly))if(row.src?.length&&row.src.every(uid=>!byUid.has(uid)&&!dropped200(s,uid)))d.rows.push(row)})
}
function mountEditor150(){
 const s=session150
 editor150.innerHTML='<div class="spCommands150">'+
  '<button id="spUndo150" type="button">Отменить</button><button id="spNumber150" type="button">Перенумеровать</button>'+
  '<button id="spFill150" type="button" title="Обновить строки, которые пришли из сборки. Строки, вписанные вручную, остаются. Отменяется кнопкой «Отменить».">Заполнить из сборки</button>'+
  '<label class="spTarget150">Добавлять в <select id="spTarget150">'+sections150.map(([n,t])=>'<option value="'+n+'">'+t+'</option>').join('')+'</select></label>'+
  '<button id="spNew150" type="button">Добавить строку</button><button type="button" id="spPend150" class="spPendButton150" hidden></button><span class="grow"></span>'+
  '<button id="spTemplate150" type="button">Шаблон SPW…</button><button class="primary" id="spIssue150" type="button">Выпустить тестовый SPW</button>'+
  '</div><div class="spStatus150 muted"><span id="spTemplateName150"></span><output id="spResult150" role="status"></output></div>'+
  '<div class="spPanels150"><div class="spPaperScroll150" id="spSheets150" aria-label="Листы спецификации"></div>'+
  '<aside class="spParts150"><div class="spPartsHead150"><b>Объекты сборки</b>'+
  '<span class="spBranch150" title="'+esc([s.assembly.mark,s.assembly.name].filter(Boolean).join(' · '))+'">'+esc([s.assembly.mark||shortIndex(s.assembly),s.assembly.name].filter(Boolean).join(' · '))+'</span>'+
  '<input id="spQuery150" type="search" placeholder="Поиск по обозначению и наименованию" aria-label="Поиск по объектам">'+
  '<div class="spPartsBar150"><span id="spSummary150" class="muted"></span><label><input id="spMissing150" type="checkbox"'+(s.missing?' checked':'')+'> Только не на листе</label></div></div>'+
  '<div class="spSourceHeader150"><span>Обозначение</span><span>Наименование</span><span>Шт.</span><span title="На листе">Лист</span></div><div id="spSources150"></div></aside></div>'
 $('spMissing150').onchange=e=>{s.missing=e.target.checked;drawSources150()}
 $('spTarget150').value=s.section
 $('spTarget150').onchange=e=>{s.section=+e.target.value;drawSheet150()}
 resize150.disconnect();resize150.observe(editor150);resize150.observe($('spSheets150'));fit150()
 $('spQuery150').value=s.query
 $('spQuery150').oninput=e=>{s.query=e.target.value;drawSources150()}
 commands150(s)
 $('spNew150').onclick=()=>insert150(null,s.section)
 $('spTemplate150').onclick=async()=>{
  try{
   const {template}=await request('/specEditor',{action:'pick'})
   if(template){s.draft.template=template;persist150(s);if(session150===s)status150()}
  }catch(error){if(session150===s)$('spResult150').textContent=error.message}
 }
 $('spIssue150').onclick=async()=>{
  if(s.busy)return
  s.busy=true;$('spIssue150').disabled=true;$('spResult150').textContent='Выпускаю копию и проверяю после открытия…'
  try{
   const r=await request('/specEditor',{action:'save',...s.draft})
   s.result='Проверено · '+r.rows+' строк · '+r.path
  }catch(error){s.result=error.message}
  finally{s.busy=false;if(session150===s)status150()}
 }
 drawSheet150();drawSources150();status150()
}
function status150(){
 const s=session150
 if(!$('spIssue150')||s.dock)return
 $('spTemplateName150').textContent=s.draft.template?'Шаблон · '+baseName77(s.draft.template):'Выберите отдельный шаблон SPW'
 $('spTemplateName150').title=s.draft.template
 $('spResult150').textContent=s.result
 $('spIssue150').disabled=s.busy||!s.draft.template||!s.draft.rows.length
}
// Sheet geometry in millimetres: form 1 / 1a of GOST R 2.106-2019, stamp of GOST R 2.104 form 2 / 2a.
const cols150=[['format',0,6],['zone',6,6],['position',12,8],['mark',20,70],['name',90,63],['quantity',153,10],['note',163,22]]
const at150=(x,y,w,h)=>' style="--x:'+x+';--y:'+y+';--w:'+w+';--h:'+h+'"'
function fit150(){
 if(session150?.strip)return livePlace200()
 const box=$('spSheets150')
 if(!box)return
 // The buttons of a row (80-sheet-state200.js) stand in a field at the left of the paper; a narrow pane goes without them.
 const acts=box.clientWidth>=600
 box.classList.toggle('acts200',acts)
 const mm=Math.max(session150?.dock?1.6:2.9,Math.min(4.6,(box.clientWidth-(session150?.dock?18:30)-(acts?54:0))/212))
 box.style.setProperty('--mm',mm.toFixed(3)+'px')
}
const resize150=new ResizeObserver(()=>{if(session150&&!wait200(fit150))fit150()})
resize150.observe(editor150)
// The layout of КОМПАС (read from its PDF sheets): an empty line, the heading, an empty line, the rows,
// an empty line. A row takes as many lines as its longest wrapped text; position and quantity stay on the first.
// Edits of the table not yet written to КОМПАС (pending150) show where a line is going: a dashed line in its new section.
function lines150(s){
 const out=[],pend=s.pend=pending150(s),printed=printedLines200(s,pend)
 if(printed)return printed
 const push=(row,section,extra)=>{const parts=parts150(row);for(let part=0;part<parts;part++)out.push({row,section,part,...extra})}
 const kept=keptGaps200(s),own=s.layout?.sections,gap=(n,count)=>{for(let i=0;i<count;i++)out.push({gap:n})}
 for(const [n] of sections150){
  const rows=s.draft.rows.filter(row=>row.section===n)
  const ghosts=[...pend.values()].filter(p=>p.to===n)
  if(!rows.length&&!ghosts.length&&n!==s.section&&!(kept&&own.get(n)?.empty))continue
  const sec=kept&&own.get(n),start=kept?own.get(s.layout.first):null
  gap(n,!kept?1:!out.length?start?.top??1:sec&&sec!==start?sec.top:2)
  out.push({head:n,empty:!rows.length,label:sec?.label});gap(n,sec?sec.after:1)
  let prev=null
  for(const row of rows){
   if(row.gap!=null&&row!==rows[0]&&!kept?.get(row.id)?.some(g=>g.label))gap(n,row.gap)
   else for(const g of kept?.get(row.id)||[]){gap(n,g.n);if(g.label){out.push({head:n,label:g.label});gap(n,g.after)}}
   push(row,n,{prev,pend:pend.get(row.id)});prev=row}
  for(const p of ghosts)push(p.ghost,n,{ghost:p})
  if(!kept)out.push({gap:n})
 }
 return out
}
// Edits made in the table (data) against what КОМПАС has (initial): section, designation, name, position, exclusion.
function pending150(s){
 const out=new Map(),byUid=new Map()
 s.moved200=new Map()
 for(const id of s.sources){const r=data[id];if(r)byUid.set(r.uid,r)}
 for(const row of s.draft.rows)for(const uid of row.src||[]){
  const r=byUid.get(uid),was=r&&initial?.[r.id]
  if(!was)continue
  const p={row,fields:{},to:null,excluded:!!r.excluded&&!was.excluded,from:r}
  const section=sectionNo150(section130(r))
  if(section130(r)!==section130(was)){if(row.section!==section)p.to=section;else s.moved200.set(row.id,section130(was))}
  const now={mark:wrap150(r.mark),name:wrap150(r.name),position:String(r.pos130||'')}
  const before={mark:wrap150(was.mark),name:wrap150(was.name),position:String(was.pos130||'')}
  for(const k in now)if(now[k]!==before[k]&&flat200(row[k])!==flat200(now[k]))p.fields[k]={from:String(row[k]||''),to:now[k]}
  // «Прим.» typed in the table is seen on the sheet at once, before it is written.
  if(r.note200!==undefined&&String(row.note||'').replace(/\n/g,' ')!==r.note200)p.fields.note={from:String(row.note||''),to:r.note200}
  if(p.to==null&&!p.excluded&&!Object.keys(p.fields).length)continue
  p.ghost={...row,...Object.fromEntries(Object.entries(p.fields).map(([k,v])=>[k,v.to])),section:p.to??row.section}
  out.set(row.id,p);break
 }
 return out
}
// A line moved on the sheet to another section: its components take the section in the table, as an ordinary edit that
// waits for «Записать». The table and the sheet are taken back together.
function sectionToTree200(s,before){
 const was=new Map(before.map(row=>[row.id,row.section])),byUid=new Map([...s.sources].map(id=>[data[id]?.uid,data[id]]))
 const steps=new Map();let shut=0
 for(const row of s.draft.rows){
  if(was.get(row.id)===row.section)continue
  const name=sections150.find(([n])=>n===row.section)?.[1]
  if(!SECTIONS130.includes(name))continue
  for(const uid of row.src||[]){
   const r=byUid.get(uid)
   if(!r||section130(r)===name)continue
   if(!canSection130(r)){shut++;continue}
   if(!steps.has(name))steps.set(name,[])
   steps.get(name).push(r)
  }
 }
 for(const [name,rows] of steps)applyEdit60(rows,{section130:name})
 if(steps.size)noteStatus('Раздел в «Структуре»: '+[...steps].map(([name,rows])=>rows.map(r=>r.name||r.mark).join(', ')+' → '+name).join(' · '))
 else if(shut)noteStatus('Строка перенесена только на листе: сборка вне папки проекта, её раздел не меняется')
 return steps.size
}
function moveSection200(fn){
 const s=session150,before=s.draft.rows.slice()
 mutate150(fn)
 const from=s.undo.at(-1)
 if(sectionToTree200(s,before)===1)historyList.at(-1).sheet200={key:s.key,draft:from}
 if(session150===s)drawSheet150()
}
// A cell of a component typed on the sheet is an edit of its model (the designation, the name) or of the assembly (the note):
// it goes to «Структура» and waits for «Записать». The sheet and the table are taken back together.
function cellToTree200(s,id,k){
 const row=s.draft.rows.find(x=>x.id===id)
 if(!row||!s.layout||handRow200(s,row))return
 const title=factText200(row.name||row.mark)
 if(!data.some(r=>r.parent===s.assembly.id&&row.src?.includes(r.uid)))return
 if(!['name','mark','note'].includes(k))return k!=='position'&&noteStatus('Останется только на листе: '+fields150.find(f=>f[0]===k)[1].toLowerCase()+' строки «'+title+'» КОМПАС берёт из сборки')
 const x=treeValue200(s,row,k)
 if(x.error)return noteStatus(x.error)
 if(x.same)return
 const {own,key,value}=x,steps=historyList.length,from=s.undo.at(-1)
 applyEdit60(own,{[key]:value})
 if(historyList.length>steps)historyList.at(-1).sheet200={key:s.key,draft:from}
 noteStatus('Правка детали «'+title+'» · запишет её кнопка «Записать» над листом')
 if(session150===s)noteSheet200(s)
}
// What a cell of the sheet means for its components: {own, key, value}; error: it cannot go there; same: it is there already.
function treeValue200(s,row,k){
 const own=data.filter(r=>r.parent===s.assembly.id&&row.src?.includes(r.uid)),title=factText200(row.name||row.mark)
 if(!own.length)return {error:'Останется только на листе: «'+title+'» нет в сборке'}
 const id=row.id,r=own[0],key=k==='note'?'note200':k,lines=String(row[k]||'').split('\n'),was=String(s.draft.base?.rows.find(x=>x.id===id)?.[k]||'').split('\n').length
 if(k==='note'?!canSection130(r):!own.every(x=>x.virtual46||inProject83(x)))return {error:'Останется только на листе: «'+title+'» — '+(k==='note'?'сборка вне папки проекта':'изделие из библиотеки, его название не меняется')}
 let value=lines.join(k==='mark'?'':k==='note'?' ':/@\//.test(r[k])||lines.length>was?'@/':' ')
 try{value=validateEdit60(r,key,value,false)}catch(error){return {error:error.message}}
 if(k==='note')value=noteEdit200(r,value)
 return {own,key,value,same:k==='note'?r.note200===value:flat200(plain150(value))===flat200(plain150(r[k]))}
}
// A component gets another uid with a new name. The rows of all the sheets, open or only kept, go on with it, and a text that has
// just been written into the model, from the card or from the table, replaces what was typed on the sheet before.
function sheetMapped200(result){
 const to=uid=>result.mapping?.[uid]||uid,fresh=new Map(result.snapshot.rows.map(r=>[r.uid,r])),wrote=new Map()
 // Only read again (99-reread200.js): what is typed on the sheets waits on.
 if(!result.reread200)for(const r of initial){const now=fresh.get(to(r.uid)),keys=now?['name','mark'].filter(k=>now[k]!==r[k]):[];if(keys.length)wrote.set(r.uid,keys)}
 const follow=d=>{
  const was=new Map((d.base?.rows||[]).map(r=>[r.id,r]))
  for(const row of d.rows)for(const uid of row.src||[])for(const k of wrote.get(uid)||[])if(was.has(row.id))row[k]=was.get(row.id)[k]
  for(const row of [...d.rows,...d.base?.rows||[]])if(row.src?.length)row.src=row.src.map(to)
 }
 const own='specEditor150:v2:'+snapshot.project
 for(const key of Object.keys(localStorage))if((key===own||key.startsWith(own+':'))&&!projects150.has(key))try{
  const d=JSON.parse(localStorage.getItem(key))
  if(Array.isArray(d?.rows)){follow(d);localStorage.setItem(key,JSON.stringify(d))}
 }catch{}
 for(const [key,s] of projects150)if(key===own||key.startsWith(own+':')){for(const d of [s.draft,...s.undo])follow(d);if(localStorage.getItem(key))persist150(s)}
}
// Renamed past this program (in КОМПАС, or before the sheets followed): the row finds its component by the designation, else by
// the name. A row that is not in the SPW and whose component has its line already is a leftover, it goes. true: the draft changed.
function healRows200(s){
 const live=new Set(data.map(r=>r.uid)),parts=data.filter(r=>r.parent===s.assembly.id&&!r.excluded)
 const heal=d=>{
  const base=d.base?.rows||[],was=new Map(base.map(r=>[r.id,r]));let n=0
  for(const list of [base,d.rows]){
   const used=new Set(list.flatMap(r=>r.src||[]).filter(uid=>live.has(uid))),gone=new Set()
   for(const row of list){
    if(!row.src?.length||row.src.some(uid=>live.has(uid)))continue
    const all=[row,was.get(row.id)].filter(Boolean).map(x=>parts.filter(r=>bare200(x.mark)?bare200(r.mark)===bare200(x.mark):!bare200(r.mark)&&bare200(r.name)===bare200(x.name))).find(x=>x.length)||[]
    const free=all.filter(r=>!used.has(r.uid))
    if(free.length){row.src=free.map(r=>r.uid);for(const r of free)used.add(r.uid);n++}
    else if(all.length&&list===d.rows&&!was.has(row.id)){gone.add(row);n++}
   }
   if(gone.size)d.rows=d.rows.filter(r=>!gone.has(r))
  }
  return n
 }
 for(const d of s.undo)heal(d)
 return heal(s.draft)>0
}
// The sheet keeps what is typed on it over a new reading of the project and a restart, «Структура» does not: its rows are read
// anew. What still waits on the sheet is an edit of the component again, else it is seen there and nothing can write it.
function sheetBack200(s){
 if(!s.form||!s.layout||s.back200===initial)return
 s.back200=initial
 const c=changes200(s),byId=new Map(s.draft.rows.map(r=>[r.id,r]));let n=0
 for(const key of c.cells.keys()){
  const [id,k]=key.split('|'),row=byId.get(id),x=row&&['name','mark','note'].includes(k)&&!handRow200(s,row)&&treeValue200(s,row,k)
  // An edit made in the table meanwhile is the later one.
  if(!x||x.error||x.same||x.own.some(r=>r[x.key]!==initial[r.id][x.key]))continue
  putTree200(x.own,x.key,x.value);n++
 }
 for(const [id,from] of c.fresh){
  const row=from&&byId.get(id),name=row&&sections150.find(([x])=>x===row.section)?.[1]
  if(!SECTIONS130.includes(name))continue
  const own=data.filter(r=>r.parent===s.assembly.id&&row.src?.includes(r.uid)&&canSection130(r)&&section130(r)!==name&&r.section130===initial[r.id].section130)
  if(own.length){putTree200(own,'section130',name);n++}
 }
 if(n){render();noteStatus('С листа СП вернулись правки, ещё не записанные в КОМПАС · '+n)}
}
// The value goes to the same places as in applyEdit60, but it is no step of the table; the kept steps take it too.
function putTree200(own,k,value){
 const same=new Set()
 for(const r of own)for(const x of data)if(k==='note200'?x.id===r.id||sameNote200(x,r):x.id===r.id||r.file&&x.file===r.file&&x.emb===r.emb&&k!=='section130')same.add(x.id)
 for(const list of [data,...historyList.map(h=>h.data)])for(const id of same)list[id][k]=value===undefined?initial[id][k]:value
}
// The sheet went back without a step of the table: the texts of its components go back in the table as well.
function treeFollow200(s,before){
 const now=new Map(s.draft.rows.flatMap(row=>(row.src||[]).map(uid=>[uid,row]))),was=new Map((s.draft.base?.rows||[]).map(r=>[r.id,r]));let n=0
 for(const old of before)for(const k of ['name','mark','note']){
  const row=now.get(old.src?.[0])
  if(!row||flat200(row[k])===flat200(old[k])||handRow200(s,row))continue
  const x=treeValue200(s,row,k),key=k==='note'?'note200':k
  if(x.error)continue
  // The cell is as in the SPW: no edit of the component, even when the SPW is behind the model.
  const first=initial[x.own[0].id],back=was.has(row.id)&&flat200(row[k])===flat200(was.get(row.id)[k])||k==='note'?x.value===undefined:flat200(plain150(first[k]))===flat200(plain150(x.value))
  putTree200(x.own,key,back?undefined:x.value)
  n++
 }
 if(n){render();if(session150===s)noteSheet200(s)}
}
function undoSheet200(step){
 const s=step?.sheet200&&projects150.get(step.sheet200.key)
 if(!s||s.undo.at(-1)!==step.sheet200.draft)return
 s.draft=s.undo.pop();s.result='';persist150(s)
 if(session150===s)remount150()
}
function acceptPending150(ids){
 const s=session150,pend=s.pend||pending150(s)
 mutate150(d=>settle150(d,pend,ids))
}
function settle150(d,pend,ids){
 for(const [id,p] of pend){
  if(ids&&!ids.includes(id))continue
  const index=d.rows.findIndex(row=>row.id===id)
  if(index<0)continue
  if(p.excluded){d.rows.splice(index,1);continue}
  const row=d.rows[index]
  for(const [k,v] of Object.entries(p.fields))row[k]=v.to
  if(p.to!=null){
   d.rows.splice(index,1);row.section=p.to
   // Into its new section by the position number, as КОМПАС sorts it.
   const pos=+row.position||1e9,at=d.rows.findIndex(x=>x.section>p.to||x.section===p.to&&(+x.position||1e9)>pos)
   d.rows.splice(at<0?d.rows.length:at,0,row)
  }
 }
}
function line150(item,index){
 const y=20+index*8,s=session150
 if(item.head){
  const label=item.label||sections150.find(([n])=>n===item.head)[1]
  return '<div class="spAt150 spLine150 spGroup150'+(item.empty?' spEmpty150':'')+'" data-spgroup150="'+item.head+'"'+at150(20,y,185,8)+'>'+
   '<button type="button" class="spAt150" data-spselect150="'+item.head+'" title="Добавлять в раздел «'+label+'»"'+at150(90,0,63,8)+'><u>'+label+'</u></button></div>'
 }
 if(item.ghost){
  // Where the line goes when the edits of the table are written: read only, with a button to move it now.
  const row=item.row,part=item.part,p=item.ghost
  const cells=cols150.map(([k,x,w])=>{
   if(part&&!multi150.has(k))return ''
   const value=multi150.has(k)?String(row[k]||'').split('\n')[part]||'':row[k]||''
   return '<span class="spAt150 spText150 spFit150 spCell150-'+k+(p.fields[k]?' spWill150':'')+'"'+at150(x,0,w,8)+'>'+esc(value)+'</span>'
  }).join('')
  return '<div class="spAt150 spLine150 spGhost150" data-spgroup150="'+item.section+'" data-spghost150="'+p.row.id+'" title="'+esc(pendingTitle150(p))+'"'+at150(20,y,185,8)+'>'+cells+
   (part?'':'<button class="spAccept150" type="button" data-spaccept150="'+p.row.id+'" title="Перенести строку сюда сейчас" aria-label="Перенести строку">✓</button>')+'</div>'
 }
 if(item.row){
  const row=item.row,part=item.part||0,p=item.pend,leaving=p&&(p.to!=null||p.excluded)
  const prev=item.prev,suffix=!part&&!row.mark.includes('\n')&&row.mark.match(/^(.+?)(-\d{2,3})$/)
  // An execution after its base designation shows only «-01», as КОМПАС prints it.
  const abbr=suffix&&prev&&prev.section===row.section&&String(prev.mark||'').replace(/-\d{2,3}$/,'')===suffix[1]
  const cells=cols150.map(([k,x,w])=>{
   if(part&&!multi150.has(k))return ''
   const will=!part&&p?.fields[k],note=k==='note'&&p?.fields.note
   const value=note?part?'':note.to:multi150.has(k)?String(row[k]||'').split('\n')[part]||'':row[k]||''
   return '<input class="spAt150 spFit150 spCell150-'+k+(will?' spWill150':'')+(k==='mark'&&abbr?' spAbbr150':'')+'" maxlength="250" data-spfield150="'+k+'"'+
    (multi150.has(k)?' data-spline150="'+part+'"':'')+(k==='mark'&&abbr?' data-spbase150="'+esc(suffix[1])+'"':'')+
    ' aria-label="'+fields150.find(f=>f[0]===k)[1]+'"'+(will?' title="Правка в «Структуре»: '+esc(will.to.replace(/\n/g,' ')||'пусто')+'\nНа листе: '+esc(String(row[k]||'').replace(/\n/g,' ')||'пусто')+'\nВ КОМПАС ещё не записана"':'')+' value="'+esc(value)+'"'+at150(x,0,w,8)+'>'+
    (k==='mark'&&abbr?'<span class="spAt150 spText150 spAbbrText150"'+at150(x,0,w,8)+'>'+esc(suffix[2])+'</span>':'')
  }).join('')
  return '<div class="spAt150 spLine150 spRow150'+(part?' spMore150':'')+(leaving?' spLeaving150':'')+(s.moved200?.has(row.id)?' spMoved200':'')+'"'+(s.moved200?.has(row.id)?' title="Раздел изменён: был «'+esc(s.moved200.get(row.id))+'» · ждёт «Записать»"':'')+' data-sprow150="'+row.id+'" data-spgroup150="'+item.section+'"'+
   (p?' title="'+esc(pendingTitle150(p))+'"':'')+at150(20,y,185,8)+'>'+
   (part?'':'<span class="spGrip150" draggable="true" data-spdrag150="'+row.id+'" title="'+(s.strip?'Перетащить строку. Щелчок — меню':'Перетащить строку')+'" aria-label="Перетащить строку">⠿</span>'+
    (s.strip?'<button type="button" class="liveAdd200" tabindex="-1" data-liveadd200 title="Добавить строку ниже" aria-label="Добавить строку ниже">+</button>':''))+cells+(part?'':rowActs200(s,row))+
   (!part&&p&&p.to==null?'<button class="spAccept150" type="button" data-spaccept150="'+row.id+'" title="Перенести правки таблицы в эту строку" aria-label="Принять правки">✓</button>':'')+'</div>'
 }
 return '<div class="spAt150 spLine150" data-spgroup150="'+(item.gap||s.section||20)+'"'+at150(20,y,185,8)+'></div>'
}
function pendingTitle150(p){
 const name=x=>sections150.find(([n])=>n===x)?.[1]
 const out=['Правка таблицы, ещё не записанная в КОМПАС:']
 if(p.excluded)out.push('компонент исключён из расчёта — строка уйдёт с листа')
 if(p.to!=null)out.push('раздел: '+name(p.row.section)+' → '+name(p.to))
 for(const [k,v] of Object.entries(p.fields))out.push(fields150.find(f=>f[0]===k)[1]+': '+(v.from.replace(/\n/g,' ')||'—')+' → '+(v.to.replace(/\n/g,' ')||'—'))
 return out.join('\n')
}
// КОМПАС narrows a text that does not fit its column; the sheet does the same, so the lines look as printed.
const measure150=document.createElement('canvas').getContext('2d')
function fitCell150(el,mm){
 el.style.transform='';el.style.width=''
 const text=el.matches('input')?el.value:el.textContent
 if(!text)return
 // КОМПАС keeps .5 mm at the sides and the slant of the letters (.246 of the height) at the end of the column.
 const h=session150?.height||7.31,full=+el.style.getPropertyValue('--w')||el.offsetWidth/mm,room=full-1-.246*h,width=natural200(text,h)
 const k=Math.min(1,room/width)
 if(k<1){
  // Only a centred text moves with the scale, a left one stays .5 mm from the line.
  const left=el.matches('.spCell150-mark,.spCell150-name,.spCell150-note')?.5*(1-k):0
  el.style.transformOrigin='left center';el.style.transform='translateX(calc('+left.toFixed(3)+'*var(--mm))) scaleX('+k.toFixed(4)+')';el.style.width='calc('+(full/k).toFixed(3)+'*var(--mm))'
 }
 if(el.dataset.spbase150){
  const tag=el.nextElementSibling
  if(tag)tag.style.paddingLeft='calc('+(.5+natural200(el.dataset.spbase150,h)*k).toFixed(3)+'*var(--mm))'
 }
}
function fitSheet150(){
 const box=$('spSheets150')
 if(!box)return
 const mm=parseFloat(getComputedStyle(box).getPropertyValue('--mm'))||3.6
 const font='italic '+((session150.height||7.31)*mm)+'px "GOST Sheet150"'
 sheetText200(box,session150,mm)
 const run=()=>{for(const el of box.querySelectorAll('.spFit150'))fitCell150(el,mm)}
 run();document.fonts.load(font).then(run,()=>{})
}
// The sheets of a session as pages of HTML; frame150 and line150 read session150.
function sheets150(s){
 const lines=lines150(s),pages=[[]]
 // As КОМПАС: a row that takes several lines is never split between sheets, it goes to the next one whole.
 for(let i=0;i<lines.length;){
  const item=lines[i],page=pages[pages.length-1],size=pages.length>1?32:29
  let parts=1
  while(item.row&&!item.part&&lines[i+parts]?.row===item.row&&lines[i+parts].part)parts++
  if(page.length+parts>size&&page.length){pages.push([]);continue}
  page.push(...lines.slice(i,i+parts));i+=parts
 }
 const others=(s.form?.pages||[]).filter(p=>!p.spec)
 return pages.map((list,p)=>{
  const size=p?32:29
  while(list.length<size)list.push({})
  return '<article class="spPaper150" aria-label="Лист '+(p+1)+'">'+frame150(!p,p+1,pages.length+others.length)+list.map(line150).join('')+'</article>'
 }).concat(others.map(form=>'<article class="spPaper150"'+(form.change?' data-reg200':'')+'>'+svgForm200(form)+(form.change?regFields200(s):'')+'</article>'))
}
function drawSheet150(){
 const s=session150
 s.links=links150(s)
 const pages=sheets150(s)
 if(s.strip)liveCount200(pages.length)
 $('spSheets150').innerHTML=pages.join('')
 status150();noteSheet200(s)
 fitSheet150()
 const pendButton=$('spPend150')
 if(pendButton){
  pendButton.hidden=!s.pend.size
  pendButton.textContent='Правки таблицы на лист · '+s.pend.size
  pendButton.title='Строки, по которым в таблице есть правки, ещё не записанные в КОМПАС. Нажмите, чтобы сразу перенести их на лист.'
 }
 s.pendSig=JSON.stringify([...s.pend].map(([id,p])=>[id,p.to,p.excluded,p.fields]))
 s.links=links150(s)
 if($('spSources150'))drawSources150()
 else{treeMarks150();paintHl150()}
 if(s.dock)paintIssues200()
 if(s.dock&&window.find200&&(find200.text.sp||find200.chips.sp.size))paintFind200('sp')
 window.showOnSheet200?.()
 if(s.strip)liveDrawn200()
}
function drawSources150(){
 const s=session150,q=s.query.trim().toLocaleLowerCase('ru'),visible=new Set(),hasKids=new Set()
 const sources=[...s.sources].map(id=>data[id]),baseDepth=modelDepth64(s.assembly)
 for(const r of sources)if(r.id!==s.assembly.id)hasKids.add(r.parent)
 if(q)for(const r of sources)if([r.mark,r.idx,r.name].join(' ').toLocaleLowerCase('ru').includes(q)){
  for(let current=r;current&&s.sources.has(current.id)&&!visible.has(current.id);current=data[current.parent])visible.add(current.id)
 }
 const blocked=new Set(),{byUid}=s.links=links150(s)
 const direct=sources.filter(r=>needsRow200(s,r)),missing=direct.filter(r=>!byUid.has(r.uid))
 $('spSummary150').textContent='На листе '+(direct.length-missing.length)+' из '+direct.length+(missing.length?' · не на листе '+missing.length:'')
 $('spSummary150').classList.toggle('bad',!!missing.length)
 $('spSources150').innerHTML=sources.map(r=>{
  if(q&&!visible.has(r.id))return ''
  const own=r.id===s.assembly.id,top=r.parent===s.assembly.id&&!r.excluded,rows=byUid.get(r.uid)
  if(s.missing&&(!top||rows))return ''
  if(!q&&!s.missing&&(blocked.has(r.parent)||s.closed.has(r.parent))){blocked.add(r.id);return ''}
  const indent=s.missing?1:Math.min(12,modelDepth64(r)-baseDepth),[kind,label]=kind150(r)
  const toggle=hasKids.has(r.id)&&!s.missing?'<button type="button" class="plain" data-spfold150="'+r.id+'" aria-label="Свернуть или раскрыть">'+(s.closed.has(r.id)&&!q?'▸':'▾')+'</button>':'<span class="spIndent150"></span>'
  const attrs=(own?'':' draggable="true" data-spsource150="'+r.id+'"')+' data-spuid150="'+esc(r.uid)+'"'
  const cls=own?'':top?(rows?' spPlaced150':' spMissing150'):' spDeep150'
  const state=own?'<span></span>':rows?'<span class="spOn150" title="На листе'+esc(rows.map(x=>x.position?' · поз. '+x.position:'').join(''))+'">✓</span>':
   '<button type="button" data-spadd150="'+r.id+'" title="'+(top?'Нет на листе · добавить в выбранный раздел':'Из подсборки · добавить в выбранный раздел')+'" aria-label="Добавить строку">+</button>'
  return '<div class="spSource150'+cls+'"'+attrs+'><div class="spSourceCode150" style="--level:'+indent+'">'+toggle+esc(plain150(r.mark)||shortIndex(r)||'—')+'</div>'+
   '<span class="spName150" title="'+esc(label+' · '+plain150(r.name))+'">'+(own?'':'<i class="spKind150 k150-'+kind+'">'+label+'</i>')+esc(plain150(r.name))+'</span><span>'+esc(r.qty||1)+'</span>'+state+'</div>'
 }).join('')||'<p class="muted">'+(s.missing?'Все объекты сборки на листе':'Объекты не найдены')+'</p>'
 paintHl150()
}
// The sheet in the preview of «Структура»: source «Лист СП» (14-preview.js) for any assembly row.
// A click on a component of the shown assembly keeps the sheet and highlights its line.
const dockBox150=document.createElement('div')
dockBox150.className='dockSheet150';dockBox150.hidden=true
docks36.get($('rows')).querySelector('.picture36').after(dockBox150)
// The strip takes the same handlers when it shows its first live sheet (76-spec-live200.js).
const sheetOn150=[]
function onSheet150(type,fn){sheetOn150.push([type,fn]);editor150.addEventListener(type,fn);dockBox150.addEventListener(type,fn)}
function inBranch150(r,assembly){for(let x=r;x;x=data[x.parent])if(x===assembly)return true;return false}
function dockSheet150(dock,tr,r,mode,force){
 let assembly=null
 const owner=tr?.dataset.spw42?data[+tr.dataset.owner42]:null
 // A half of a pair of views (46-equal190.js) keeps its sheet by its own view, not by the choice of the whole window.
 const on=dock.view190?dock.view190==='sheet':look.sheetDock150
 if(editor150.hidden){
  if(mode==='sheet')assembly=r
  else if(owner&&on)assembly=owner
  else if(on&&dock.sheet150!=null&&inBranch150(r,data[dock.sheet150]))assembly=data[dock.sheet150]
 }
 if(!assembly){closeDock150(dock);return false}
 // The sheet is one for the window: it moves to the half that shows it.
 if(dockBox150.parentElement!==dock){closeDock150();dock.querySelector('.picture36').after(dockBox150)}
 dock.row45=tr;dock.current36='sheet150'
 if(mode!=='sheet')dockMode134(dock,assembly,dockDocuments134(assembly))
 const label=dock.querySelector('b');label.textContent=label.title='Лист СП · '+[plain150(assembly.mark),plain150(assembly.name)].filter(Boolean).join(' · ')
 const picture=dock.querySelector('.picture36')
 picture.hidden=true;dock.querySelector('small').hidden=true;pages42(dock,picture,null)
 dockBox150.hidden=false
 if(dock.sheet150!==assembly.id||!session150?.dock||session150.assembly!==assembly)mountDock150(assembly)
 dock.sheet150=assembly.id
 // The table may have been drawn again after an edit: the sheet shows the new pending edits, the marks come back.
 const s=session150,sig=JSON.stringify([...pending150(s)].map(([id,p])=>[id,p.to,p.excluded,p.fields]))
 if(sig!==s.pendSig)drawSheet150()
 treeMarks150()
 const hl=componentHl150(r)
 highlight150(hl?.rows||[],hl?.uids||[],hl&&!window.apart200?.()?'sheet':'')
 return true
}
// The lines of a component of the shown assembly: for a part of a subassembly, the line of that subassembly.
function componentHl150(r){
 const s=session150
 if(!s?.links)return null
 let item=r
 while(item&&item.parent!==s.assembly.id&&item!==s.assembly)item=data[item.parent]
 // The assembly itself: its drawing chosen in «Чертежи» is a line of «Документация» (52-sheet200.js).
 if(item===s.assembly)return documentHl200(s)
 if(!item)return null
 const rows=s.links.byUid.get(item.uid)||[]
 return {rows:rows.map(x=>x.id),uids:[item.uid,...rows.flatMap(x=>[...(s.links.byRow.get(x.id)||[])])]}
}
// The sheet icon on a specification row of the table: shows the sheet of its assembly, a second press goes back to the PDF.
function sheetButton150(tr){
 const host=()=>halfDock190(halfViews190().other==='sp'?'other':'main'),on=!(!dockBox150.hidden&&host()?.sheet150===+tr.dataset.owner42)
 // The sheet opens in the half that has «СП» already, or takes the place of the preview (46-equal190.js).
 const v=halfViews190(),which=v.other==='sp'?'other':'main'
 if(!on)chooseView190(which,'strip')
 else if(!look.dock36||v[which]!=='sp')chooseView190(which,'sp')
 halves190.main.row45=tr
 halves190.turn200=true
 try{showDock36($('rows'),tr,true)}finally{halves190.turn200=null}
 const dock=host()||halves190.main
 for(const b of $('rows').querySelectorAll('[data-sheet150]'))b.setAttribute('aria-pressed',String(on&&+b.closest('tr').dataset.owner42===dock.sheet150))
}
// dock given: only when the sheet stands in that half (a pair of views may hold it in the other one).
function closeDock150(only){
 const dock=dockBox150.closest('.dock36')||docks36.get($('rows'))
 if(only&&dock!==only)return
 if(session150?.dock&&!session150.drawing&&!session150.strip)session150=null
 if(dock.sheet150==null&&dockBox150.hidden)return
 dock.sheet150=null;dock.current36=null
 dockBox150.hidden=true;dockBox150.innerHTML=''
 dock.querySelector('.picture36').hidden=false;dock.querySelector('small').hidden=false
 clearTree150()
 setTimeout(specLive200,0)
}
// box: the preview panel of «Структура», or the left side of «Интерактивный чертёж» (36-sb-drawing.js).
function mountDock150(assembly,box=dockBox150){
 liveClose200()
 const s=session150=draft150(assembly)
 s.root=box;s.dock=true;s.drawing=box!==dockBox150
 box.innerHTML='<div class="spDockBar150">'+(box===dockBox150?'<span class="docSide200"><span class="docSwitch200" role="group" aria-label="Документы сборки"><button type="button" class="openSp200" data-doc200="sb" aria-pressed="false">СБ</button><button type="button" class="openSp200" data-doc200="sp" aria-pressed="true">СП</button></span><button type="button" class="openSp200 spSide200" data-side200="sp" aria-pressed="false">СП<svg viewBox="0 0 14 12" width="14" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 6h11M8.5 2l4 4-4 4"/></svg></button><button type="button" class="openSp200 spSide200 sbSide200" data-side200="sb" aria-pressed="false" aria-label="Чертёж"><span>Чертёж</span><i>Черт.</i><svg viewBox="0 0 14 12" width="14" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 6h11M8.5 2l4 4-4 4"/></svg></button></span>':'')+'<span class="spActs200"><button type="button" id="spUndo150" class="undo200" title="Отменить последнюю правку листа · Ctrl+Z" aria-label="Отменить последнюю правку листа">'+icon('undo')+'</button>'+
  '<button type="button" id="spRefresh200" class="undo200" title="Обновить лист: прочитать СП заново. Наши правки останутся" aria-label="Обновить лист">'+icon('refresh')+'</button>'+
  '<button type="button" id="spNumber150" title="Номера позиций по порядку строк, только на листе">Перенумеровать</button>'+
  '<button type="button" id="spApplyNumber200" title="Показать список правок листа, записать строки и штамп в СП и выпустить PDF" disabled>Записать</button>'+
  '<button type="button" id="spMore200" title="PDF без связи, взять из сборки, взять из СП">Ещё<svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 5.5 7 9l3.5-3.5"/></svg></button>'+
  '<button type="button" hidden id="spPdf200" title="Напечатать лист как он есть, с незаписанными правками. СП и сборка не меняются">PDF без связи</button>'+
  '<button type="button" hidden id="spFill150" title="Обновить на листе строки, которые пришли из сборки: разделы, позиции, количество. Строки, вписанные вручную (документация, материалы), остаются. Вернуть прежнее можно стрелкой отмены">Взять из сборки</button>'+
  '<button type="button" hidden id="spKompas200" title="Вернуть строки, места и штамп, какие они в СП. Наши правки уйдут, вернуть их можно стрелкой отмены" disabled>Взять из СП</button></span>'+
  '</div>'+
  // What comes and goes has a line of its own, so the buttons above keep their places.
  '<div class="spDockState200"><span id="spNote200" class="muted"></span>'+
  '<button type="button" id="spMissingAdd150" class="bad" hidden></button><button type="button" id="spPend150" class="spPendButton150" hidden></button></div>'+
  '<div id="spIssues200" class="spIssues200" hidden></div>'+
  '<div class="spPaperScroll150 spDockScroll150" id="spSheets150" aria-label="Лист спецификации"></div>'+
  '<div class="dotKey200" id="spDotKey200" aria-label="Что значат цвета точек">'+dotHtml200('rows')+'</div>'+
  '<div class="fileLine200" id="spFileLine200" aria-label="Какой файл показан"></div>'
 commands150(s)
 $('spMissingAdd150').onclick=addMissing150
 $('spKompas200').onclick=takePrint200
 $('spRefresh200').onclick=refreshSheet200
 $('spMore200').onclick=e=>openMenu(e,'Лист СП',[...($('spNumber150').offsetWidth?[]:[['Перенумеровать',renumber200],null]),['Взять из сборки',()=>fillSheet200(session150)],['Взять из СП',takePrint200,$('spKompas200').disabled],null,['PDF без связи',sheetPdf200]])
 resize150.disconnect();resize150.observe(box);resize150.observe($('spSheets150'))
 fit150();drawSheet150();print200(s)
}
// Rows of the table: a bar for the components of the shown assembly (on the sheet or missing), a fill for the highlighted.
function clearTree150(){
 for(const b of $('rows').querySelectorAll('[data-sheet150][aria-pressed="true"]'))b.setAttribute('aria-pressed','false')
 for(const tr of $('rows').querySelectorAll('tr.spOnSheet150,tr.spOffSheet150,tr.spHl150'))tr.classList.remove('spOnSheet150','spOffSheet150','spHl150')
}
function treeMarks150(){
 const s=session150
 if(!s?.dock||!s.links)return
 clearTree150()
 for(const b of $('rows').querySelectorAll('tr[data-owner42="'+s.assembly.id+'"] [data-sheet150]'))b.setAttribute('aria-pressed','true')
 const {byUid}=s.links,trees=s.trees=new Map()
 for(const tr of $('rows').querySelectorAll('tr[data-id]')){
  const r=data[+tr.dataset.id]
  if(!r)continue
  if(needsRow200(s,r))tr.classList.add(byUid.has(r.uid)?'spOnSheet150':'spOffSheet150')
  if(!trees.has(r.uid))trees.set(r.uid,[])
  trees.get(r.uid).push(tr)
 }
 const missing=data.filter(r=>needsRow200(s,r)&&!byUid.has(r.uid)&&!dropped200(s,r.uid)).length,button=$('spMissingAdd150')
 if(button){button.hidden=!missing;button.textContent='Добавить недостающие · '+missing;button.title='Компонентов сборки нет на листе: '+missing+'. Добавить в их разделы.'}
}
// A line pressed on the sheet is in sight already, so the choice that comes back from «Структура» must not move the sheet.
// Any other action (a press elsewhere, a key, the wheel over another view) lets the sheet follow the choice again.
let handOnSheet200=false
// A cell of the sheet where a piece of text is chosen or typing is not finished.
const sheetText150=el=>el.matches?.('[data-spfield150]')&&document.activeElement===el&&(el.selectionStart!==el.selectionEnd||el.value!==el.defaultValue)
document.addEventListener('pointerdown',e=>{handOnSheet200=!!(e.target.closest('[data-sprow150]')&&root150()?.contains(e.target))},true)
document.addEventListener('keydown',()=>{handOnSheet200=false},true)
document.addEventListener('wheel',e=>{if(!root150()?.contains(e.target))handOnSheet200=false},{capture:true,passive:true})
// Cross highlight: a sheet row ↔ the components it comes from.
function highlight150(rows,uids,scroll){
 const s=session150
 s.hl=s.pin={rows:new Set(rows),uids:new Set(uids)}
 paintHl150()
 if(scroll==='sources'){
  if(s.dock)centerRow200($('rows').querySelector('tr.spHl150'))
  else root150().querySelector('.spSource150.spHl150')?.scrollIntoView({block:'nearest'})
 }
 if(scroll==='sheet'&&!handOnSheet200)sheetSee200(root150().querySelector('.spLine150.spHl150'))
}
// Only the highlight classes change here: it runs on every move of the mouse to another line.
function paintHl150(){
 const s=session150,hl=s?.hl,box=root150()
 for(const el of box.querySelectorAll('.spHl150'))el.classList.remove('spHl150')
 for(const tr of $('rows').querySelectorAll('tr.spHl150'))tr.classList.remove('spHl150')
 if(!hl){if(s?.drawing)paintLeaders180();return}
 for(const id of hl.rows)for(const el of box.querySelectorAll('[data-sprow150="'+id+'"]'))el.classList.add('spHl150')
 if(s.dock){for(const uid of hl.uids)for(const tr of s.trees?.get(uid)||[])if(tr.isConnected)tr.classList.add('spHl150')}
 else for(const el of box.querySelectorAll('[data-spuid150]'))if(hl.uids.has(el.dataset.spuid150))el.classList.add('spHl150')
 if(s.drawing)paintLeaders180()
}
// Hover: the line under the mouse and its components light up; leaving shows the clicked one again (s.pin).
// The tree selection lights up the sheet of the assembly it belongs to (one selection for all views, point 4).
onSelect180((hook,row)=>{
 if(hook!=='tree'||!session150||!row||window.apart200?.())return
 const hl=componentHl150(row)
 if(hl)highlight150(hl.rows,hl.uids,'sheet')
})
let hoverKey150=''
function hover150(key,hl){
 const s=session150
 if(!s||key===hoverKey150)return
 hoverKey150=key
 s.hl=hl?{rows:new Set(hl.rows),uids:new Set(hl.uids)}:s.pin
 paintHl150()
}
onSheet150('mouseover',e=>{
 const s=session150
 if(!s?.links)return
 const line=e.target.closest('[data-sprow150]'),source=e.target.closest('.spSource150[data-spuid150]')
 if(line){const id=line.dataset.sprow150;hover150('r'+id,{rows:[id],uids:[...(s.links.byRow.get(id)||[])]})}
 else if(source){
  const uid=source.dataset.spuid150,rows=s.links.byUid.get(uid)||[]
  hover150('u'+uid,{rows:rows.map(r=>r.id),uids:[uid,...rows.flatMap(r=>[...(s.links.byRow.get(r.id)||[])])]})
 }
})
onSheet150('mouseleave',()=>hover150('',null))
$('rows').addEventListener('mouseover',e=>{
 if(!session150?.dock||!editor150.hidden)return
 const tr=e.target.closest('tr[data-id]')
 if(tr)hover150('t'+tr.dataset.id,componentHl150(data[+tr.dataset.id])||{rows:[],uids:[]})
})
$('rows').addEventListener('mouseleave',()=>{if(session150?.dock)hover150('',null)})
onSheet150('focusin',e=>{
 const line=e.target.closest('[data-sprow150]'),s=session150
 if(!line||!s?.links)return
 const id=line.dataset.sprow150
 highlight150([id],[...(s.links.byRow.get(id)||[])],'sources')
})
// A click on a line of the sheet in a half chooses its component, as a click on a leader does (36-sb-drawing.js).
onSheet150('click',e=>{
 const line=e.target.closest('[data-sprow150]'),s=session150
 if(!line||!s?.links||e.target.closest('button')||String(getSelection()))return
 const id=line.dataset.sprow150,own=s.draft.rows.find(r=>r.id===id)
 if(own?.section===5){
  if(!sheetText150(e.target)&&e.detail<=1){highlight150([id],[]);specDocActions200(e,sheetDocRef200(s,own,line),'preview')}
  return
 }
 if(!s.dock)return
 const row=componentOf200({assembly:s.assembly},[...(s.links.byRow.get(id)||[])])
 if(row&&(apart200()||anchor!==row.id))sheetPick200(row)
 if(!apart200()){const own=new Set(s.links.byRow.get(id)||[]);window.dispatchEvent(new CustomEvent('sheetLit200',{detail:data.filter(r=>r.parent===s.assembly.id&&own.has(r.uid)).map(r=>r.id)}))}
})
// A double click on a line opens the card of its component. A cell with unfinished typing keeps the double click for its text.
onSheet150('dblclick',e=>{
 const line=e.target.closest('[data-sprow150]'),s=session150
 if(!line||!s?.links||e.target.closest('button')||e.target.matches('input')&&e.target.value!==e.target.defaultValue)return
 const own=s.draft.rows.find(x=>x.id===line.dataset.sprow150)
 if(own?.section===5){
  e.preventDefault()
  getSelection()?.removeAllRanges()
  return specDocActions200(e,sheetDocRef200(s,own,line),'open')
 }
 // On the strip a double click in a text chooses its word, the position opens the card.
 if(s.strip&&!e.target.closest('[data-spfield150=position]'))return
 const row=componentOf200({assembly:s.assembly},[...(s.links.byRow.get(line.dataset.sprow150)||[])])
 if(!row)return noteStatus('У этой строки СП нет детали в сборке, карточку показать не для чего')
 e.preventDefault();getSelection()?.removeAllRanges()
 card105(row)
})
onSheet150('click',e=>{
 const item=e.target.closest('.spSource150[data-spuid150]'),s=session150
 if(!item||e.target.closest('button')||!s?.links)return
 const rows=s.links.byUid.get(item.dataset.spuid150)||[]
 highlight150(rows.map(r=>r.id),[item.dataset.spuid150,...rows.flatMap(r=>[...(s.links.byRow.get(r.id)||[])])],'sheet')
 const uid=item.dataset.spuid150,row=uid&&data.find(x=>x.uid===uid)
 if(row)selectInTree180(row)
})
function insert150(source,section,before='',place=null){
 if(source&&(!session150.sources.has(source.id)||source.id===session150.assembly.id))return
 const row={id:crypto.randomUUID(),section,format:source?format150(source):'',zone:'',position:String(source?.pos130||''),mark:wrap150(source?.mark),name:wrap150(source?.name),quantity:String(source?.qty||1),note:'',src:source?[source.uid]:[]}
 const s=session150
 mutate150(d=>{
  if(place)return placeRow200(d,s,row,place)
  const index=d.rows.findIndex(item=>item.id===before)
  d.rows.splice(index<0?d.rows.length:index,0,row)
 })
 const field=$('spSheets150').querySelector('[data-sprow150="'+row.id+'"] [data-spfield150="name"]')
 sheetSee200(field,'nearest')
 if(!source)field?.focus()
}
// The tab opens «Интерактивный чертёж» (36-sb-drawing.js). The full-width editor is given up (user's decision 2026-12-21):
// showSpecEditor150(true) is no longer called from the page, only showSpecEditor150(false) to close the mode.
document.addEventListener('click',e=>{
 if(!editor150.hidden&&e.target.closest('#projects button,#homeTab56,#pickFile,#folder111,#tree,#flat,#specTab,#drawingTab,#fast,#pki,#other33,#otherTab'))showSpecEditor150(false)
},true)
// Ctrl+Z on the sheet in a half. It goes to the sheet when the last click was on it or the table has nothing to take back;
// a field with unfinished typing keeps the key for its text.
let onSheet200=false
document.addEventListener('pointerdown',e=>{if(!e.target.closest('dialog,#rowMenu'))onSheet200=!!(session150?.dock&&session150.root?.contains(e.target))},true)
document.addEventListener('keydown',e=>{
 const s=session150,el=e.target
 if(!e.ctrlKey||e.altKey||e.shiftKey||e.code!=='KeyZ'||!s?.dock||!s.root?.offsetWidth||!s.undo.length||document.querySelector('dialog[open]'))return
 const own=s.root.contains(el),typing=el.closest('input:not([type=checkbox]),textarea,select,[contenteditable]')
 if(typing&&(!own||el.value!==el.defaultValue)||!own&&!onSheet200&&historyList.length)return
 e.preventDefault();e.stopImmediatePropagation();$('spUndo150').click()
},true)
document.addEventListener('keydown',e=>{
 if(editor150.hidden||document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]'))return
 if(e.ctrlKey&&!e.altKey&&!e.shiftKey&&e.code==='KeyZ'){
  e.preventDefault();e.stopImmediatePropagation();$('spUndo150').click()
 }
},true)
onSheet150('click',e=>{
 const button=e.target.closest('button')
 if(!button)return
 const {spfold150,spadd150,spselect150,spaccept150}=button.dataset,s=session150
 if(spaccept150)acceptPending150([spaccept150])
 if(button.id==='spPend150')acceptPending150()
 if(spfold150!==undefined){const id=+spfold150;s.closed.has(id)?s.closed.delete(id):s.closed.add(id);drawSources150()}
 if(spadd150!==undefined)insert150(data[+spadd150],s.section||20)
 if(spselect150){s.section=+spselect150;if($('spTarget150'))$('spTarget150').value=s.section;drawSheet150()}
})
onSheet150('change',e=>{
 const {spfield150,spstamp150}=e.target.dataset
 // Taken into the draft: from now on Ctrl+Z in this field belongs to the sheet (undoKey200).
 e.target.defaultValue=e.target.value
 if(spstamp150)mutate150(d=>{d.stamp[spstamp150]=e.target.value})
 if(spfield150){
  const id=e.target.closest('[data-sprow150]').dataset.sprow150,line=e.target.dataset.spline150
  if(line===undefined){mutate150(d=>{d.rows.find(row=>row.id===id)[spfield150]=e.target.value},false);return cellToTree200(session150,id,spfield150)}
  // One line of a wrapped text. A line that has been emptied goes away, unless another column has a text beside it: then the
  // lines below would leave their places. The sheet is drawn again when the row changes its height.
  const row=session150.draft.rows.find(x=>x.id===id),lines=String(row[spfield150]||'').split('\n')
  while(lines.length<=+line)lines.push('')
  lines[+line]=e.target.value.trim()
  const beside=[...multi150].some(k=>k!==spfield150&&String(row[k]||'').split('\n')[+line])
  if(!lines[+line]&&!beside)lines.splice(+line,1)
  while(lines.length&&!lines.at(-1))lines.pop()
  const value=lines.join('\n'),redraw=value.split('\n').length!==String(row[spfield150]||'').split('\n').length
  mutate150(d=>{d.rows.find(x=>x.id===id)[spfield150]=value},redraw)
  cellToTree200(session150,id,spfield150)
 }
})
// Enter starts the next line of the text, Backspace at the start of a line joins it to the line above.
onSheet150('keydown',e=>{
 const el=e.target,line=el.dataset?.spline150
 if(line===undefined||e.ctrlKey||e.altKey)return
 // On the strip Enter goes to the next cell, Shift+Enter starts the next line.
 if(session150?.strip&&e.key==='Enter'&&!e.shiftKey)return
 const at=el.selectionStart,join=e.key==='Backspace'&&+line>0&&at===0&&el.selectionEnd===0
 if(e.key!=='Enter'&&!join)return
 e.preventDefault()
 const id=el.closest('[data-sprow150]').dataset.sprow150,k=el.dataset.spfield150
 let focus=+line+1,caret=0
 mutate150(d=>{
  const row=d.rows.find(x=>x.id===id),lines=String(row[k]||'').split('\n')
  while(lines.length<=+line)lines.push('')
  if(join){focus=+line-1;caret=lines[focus].length;lines[focus]+=el.value;lines.splice(+line,1)}
  else{lines[+line]=el.value.slice(0,at);lines.splice(+line+1,0,el.value.slice(at))}
  row[k]=lines.join('\n')
 })
 const next=root150().querySelector('[data-sprow150="'+id+'"] [data-spfield150="'+k+'"][data-spline150="'+focus+'"]')
 next?.focus();next?.setSelectionRange(caret,caret)
})
onSheet150('input',e=>{
 if(!e.target.matches?.('.spFit150'))return
 const mm=parseFloat(getComputedStyle($('spSheets150')).getPropertyValue('--mm'))||3.6
 fitCell150(e.target,mm)
})
onSheet150('dragstart',e=>{
 const node=e.target.closest('[data-spdrag150],[data-spsource150]')
 if(!node)return
 drag150=node.dataset.spdrag150?{row:node.dataset.spdrag150}:{source:+node.dataset.spsource150}
 e.dataTransfer.setData('text/plain',node.id||'Строка спецификации')
 e.dataTransfer.effectAllowed=drag150.row?'move':'copy'
})
function clearDrop150(){
 root150().querySelectorAll('.spDrop150').forEach(row=>row.classList.remove('spDrop150'))
}
// The empty line under the mouse as a place for a row: what stands above and below it in the section and how many empty lines
// are between. A line under the last row belongs to its section too. The row that is moved leaves its line empty.
function emptyPlace200(target,section,moved){
 if(target.matches('.spGroup150,.spGhost150'))return null
 const lines=[...root150().querySelectorAll('.spLine150')],at=lines.indexOf(target),s=session150
 const real=el=>el.matches('.spGroup150,.spGhost150')||el.dataset.sprow150&&el.dataset.sprow150!==moved
 let up=at-1,down=at+1
 while(up>=0&&!real(lines[up]))up--
 while(down<lines.length&&!real(lines[down]))down++
 const row=el=>el?.dataset.sprow150&&s.draft.rows.find(r=>r.id===el.dataset.sprow150),above=row(lines[up]),below=row(lines[down])
 const own=above?above.section:lines[up]?.dataset.spgroup150?+lines[up].dataset.spgroup150:section
 const next=below?.section===own?below.id:''
 return {section:own,after:above?.id||'',count:above?at-up-1:0,next,left:next&&down-at-1}
}
onSheet150('dragend',()=>{drag150=null;clearDrop150()})
onSheet150('dragover',e=>{
 const target=e.target.closest('[data-spgroup150]')
 if(!target||!drag150)return
 e.preventDefault();clearDrop150();target.classList.add('spDrop150')
 e.dataTransfer.dropEffect=drag150.row?'move':'copy'
})
onSheet150('drop',e=>{
 const target=e.target.closest('[data-spgroup150]')
 if(!target||!drag150)return
 e.preventDefault();clearDrop150()
 const section=+target.dataset.spgroup150,before=target.dataset.sprow150,place=before?null:emptyPlace200(target,section,drag150.row)
 if(place){
  const s=session150
  if(drag150.row)moveSection200(d=>{const index=d.rows.findIndex(row=>row.id===drag150.row);if(index>=0)placeRow200(d,s,d.rows.splice(index,1)[0],place)})
  else if(drag150.source!==undefined)insert150(data[drag150.source],section,'',place)
  drag150=null;return
 }
 if(drag150.row&&drag150.row!==before)moveSection200(d=>{
  const index=d.rows.findIndex(row=>row.id===drag150.row)
  if(index<0)return
  const [row]=d.rows.splice(index,1)
  const at=d.rows.findIndex(item=>item.id===before)
  d.rows.splice(at<0?d.rows.length:at,0,{...row,section})
 })
 else if(drag150.source!==undefined)insert150(data[drag150.source],section,before)
 drag150=null
})
