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
function format150(r,key=r?.pdf?.[0]){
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
  const uids=row.src?.length?row.src:direct.filter(r=>match150(r.mark,r.name)===match150(row.mark,row.name)).map(r=>r.uid)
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
  rows.push(row(5,assembly,{format:format150(assembly,pdf),mark:assembly.mark?plain150(assembly.mark)+'СБ':'',name:'Сборочный чертёж'}))
 }
 const number=sectionNo150
 // Equal items (same section, position, designation and name) are one line of the SPW, as in КОМПАС.
 const lines=new Map()
 for(const r of data){
  if(r.parent!==assembly.id||r.excluded)continue
  const item=row(number(section130(r)),r,{position:String(r.pos130||''),quantity:String(r.qty||1),src:[r.uid]})
  const key=item.section+'|'+item.position+'|'+match150(item.mark,item.name)
  const same=lines.get(key)
  if(same){same.quantity=String(+same.quantity+(+item.quantity));same.src.push(r.uid)}
  else lines.set(key,item)
 }
 const parts=[...lines.values()],pos=r=>+r.position||1e9
 parts.sort((a,b)=>a.section-b.section||pos(a)-pos(b)||a.mark.localeCompare(b.mark,'ru')||a.name.localeCompare(b.name,'ru'))
 return rows.concat(parts)
}
function draft150(assembly){
 const base='specEditor150:'+snapshot.project
 const key=assembly.parent==null?base:base+':'+JSON.stringify([assembly.file||assembly.uid,assembly.emb||0])
 let state=projects150.get(key)
 if(!state){
  let draft={rows:fill150(assembly),stamp:{name:assembly.name||'',mark:assembly.mark||''},template:''}
  try{
   const saved=JSON.parse(localStorage.getItem(key))
   if(Array.isArray(saved?.rows)&&saved.stamp)draft=saved
  }catch{}
  state={key,draft,undo:[],closed:new Set(),query:'',section:20,result:'',busy:false}
  projects150.set(key,state)
 }
 state.assembly=assembly
 state.sources=branchIds60(assembly.id)
 return state
}
function persist150(s){
 try{localStorage.setItem(s.key,JSON.stringify(s.draft))}catch{}
}
function mutate150(fn,redraw=true){
 const s=session150
 s.undo.push(structuredClone(s.draft))
 if(s.undo.length>50)s.undo.shift()
 fn(s.draft);s.result='';persist150(s)
 if(redraw)drawSheet150()
 else if($('spResult150'))$('spResult150').textContent=''
 if($('spUndo150'))$('spUndo150').disabled=!s.undo.length
}
// The sheet lives either in the «Редактор СП» mode or in the preview of «Структура» (s.dock).
const root150=()=>session150?.root||editor150
const remount150=()=>session150?.dock?mountDock150(session150.assembly,session150.root):mountEditor150()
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
function commands150(s){
 $('spUndo150').disabled=!s.undo.length
 $('spUndo150').onclick=()=>{
  if(!s.undo.length)return
  // A move that has changed the section in the table is one step for both.
  if(historyList.at(-1)?.sheet200?.draft===s.undo.at(-1))return $('undo').click()
  const before=s.draft
  s.draft=s.undo.pop();s.result='';persist150(s);remount150();sectionToTree200(s,before.rows)
 }
 $('spNumber150').onclick=()=>mutate150(d=>{
  let pos=0
  for(const [section] of sections150)for(const r of d.rows)if(r.section===section)r.position=section===5?'':String(++pos)
 })
 $('spFill150').onclick=()=>mutate150(d=>{d.rows=fill150(s.assembly)})
}
// Components of the assembly that have no line on the sheet go to their own section, as КОМПАС would place them.
function addMissing150(){
 const s=session150,{byUid}=links150(s)
 mutate150(d=>{for(const row of fill150(s.assembly))if(row.src?.length&&row.src.every(uid=>!byUid.has(uid)))d.rows.push(row)})
}
function mountEditor150(){
 const s=session150
 editor150.innerHTML='<div class="spCommands150">'+
  '<button id="spUndo150" type="button">Отменить</button><button id="spNumber150" type="button">Перенумеровать</button>'+
  '<button id="spFill150" type="button" title="Заменить строки составом сборки: разделы и позиции как в КОМПАСе. Отменяется кнопкой «Отменить».">Заполнить из сборки</button>'+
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
 const box=$('spSheets150')
 if(!box)return
 const mm=Math.max(session150?.dock?1.6:2.9,Math.min(4.6,(box.clientWidth-(session150?.dock?18:30))/212))
 box.style.setProperty('--mm',mm.toFixed(3)+'px')
}
const resize150=new ResizeObserver(()=>{if(session150&&!wait200(fit150))fit150()})
resize150.observe(editor150)
// The layout of КОМПАС (read from its PDF sheets): an empty line, the heading, an empty line, the rows,
// an empty line. A row takes as many lines as its longest wrapped text; position and quantity stay on the first.
// Edits of the table not yet written to КОМПАС (pending150) show where a line is going: a dashed line in its new section.
function lines150(s){
 const out=[],pend=s.pend=pending150(s)
 const push=(row,section,extra)=>{const parts=parts150(row);for(let part=0;part<parts;part++)out.push({row,section,part,...extra})}
 for(const [n] of sections150){
  const rows=s.draft.rows.filter(row=>row.section===n)
  const ghosts=[...pend.values()].filter(p=>p.to===n)
  if(!rows.length&&!ghosts.length&&n!==s.section)continue
  out.push({gap:n},{head:n,empty:!rows.length},{gap:n})
  let prev=null
  for(const row of rows){push(row,n,{prev,pend:pend.get(row.id)});prev=row}
  for(const p of ghosts)push(p.ghost,n,{ghost:p})
  out.push({gap:n})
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
  for(const k in now)if(now[k]!==before[k]&&String(row[k]||'')!==now[k])p.fields[k]={from:String(row[k]||''),to:now[k]}
  if(p.to==null&&!p.excluded&&!Object.keys(p.fields).length)continue
  p.ghost={...row,...Object.fromEntries(Object.entries(p.fields).map(([k,v])=>[k,v.to])),section:p.to??row.section}
  out.set(row.id,p);break
 }
 return out
}
// A line moved on the sheet to another section: its components take the section in the table, as an ordinary edit that
// waits for «Применить изменения». The table and the sheet are taken back together.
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
function undoSheet200(step){
 const s=step?.sheet200&&projects150.get(step.sheet200.key)
 if(!s||s.undo.at(-1)!==step.sheet200.draft)return
 s.draft=s.undo.pop();s.result='';persist150(s)
 if(session150===s)remount150()
}
function acceptPending150(ids){
 const s=session150,pend=s.pend||pending150(s)
 mutate150(d=>{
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
 })
}
function grid150(first){
 const end=first?252:277,v=[],h=[]
 const line=(x,y,u,w,bold)=>(bold?v:h).push('<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+w+'"/>')
 for(const x of [26,32,40,110,173,183])line(x,5,x,end,true)
 line(20,20,205,20,true)
 for(let y=28;y<end;y+=8)line(20,y,205,y,false)
 // Additional fields at the binding edge
 line(8,147,8,292,true);line(13,147,13,292,false)
 for(const y of [147,182,207,232,267])line(8,y,20,y,true)
 if(first){line(8,5,8,125,true);line(13,5,13,125,false);line(8,5,20,5,true);line(8,65,20,65,true);line(8,125,20,125,true)}
 line(20,end,205,end,true)
 if(first){
  line(27,252,27,267,true)
  for(const x of [37,60,75])line(x,252,x,292,true)
  line(85,252,85,292,true);line(155,267,155,292,true);line(170,267,170,277,true);line(185,267,185,277,true)
  line(160,272,160,277,false);line(165,272,165,277,false)
  for(const y of [257,272,277,282,287])line(20,y,85,y,false)
  line(20,262,85,262,true);line(20,267,205,267,true)
  line(155,272,205,272,false);line(155,277,205,277,true)
 }else{
  for(const x of [27,37,60,75,85,195])line(x,277,x,292,true)
  line(20,282,85,282,false);line(20,287,85,287,true);line(195,284,205,284,false)
 }
 return '<svg class="spGrid150" viewBox="0 0 210 297" aria-hidden="true"><rect class="spFrame150" x="20" y="5" width="185" height="287"/>'+
  '<g class="spBold150">'+v.join('')+'</g><g class="spThin150">'+h.join('')+'</g></svg>'
}
function text150(x,y,w,h,value,cls=''){
 return '<span class="spAt150 spText150 '+cls+'"'+at150(x,y,w,h)+'>'+value+'</span>'
}
function frame150(first,page,pages){
 const s=session150,stamp=s.draft.stamp,side=[[147,35,'Подп. и дата'],[182,25,'Инв. № дубл.'],[207,25,'Взам. инв. №'],[232,35,'Подп. и дата'],[267,25,'Инв. № подл.']]
 if(first)side.push([5,60,'Перв. примен.'],[65,60,'Справ. №'])
 let html=side.map(([y,h,t])=>text150(8,y,5,h,t,'spSide150')).join('')
 html+=[['Формат',0,6],['Зона',6,6],['Поз.',12,8],['Кол.',153,10]].map(([t,x,w])=>text150(20+x,5,w,15,t,'spUp150')).join('')
 html+=text150(40,5,70,15,'Обозначение','spHead150')+text150(110,5,63,15,'Наименование','spHead150')+text150(183,5,22,15,'Приме-<br>чание','spHead150 spSmall150')
 const heads=['Изм.','Лист','№ докум.','Подп.','Дата'],xs=[[20,7],[27,10],[37,23],[60,15],[75,10]]
 const markInput='<input class="spAt150 spStampField150" data-spstamp150="mark" maxlength="150" aria-label="Обозначение документа" value="'+esc(stamp.mark||'')+'"'
 if(first){
  html+=xs.map(([x,w],i)=>text150(x,262,w,5,heads[i],'spTiny150')).join('')
  html+=['Разраб.','Пров.','Т. контр.','Н. контр.','Утв.'].map((t,i)=>text150(20.6,267+i*5,17,5,t,'spTiny150 spLeft150')).join('')
  html+=markInput+at150(85,252,120,15)+'>'
  html+='<input class="spAt150 spStampField150 spStampName150" data-spstamp150="name" maxlength="150" aria-label="Наименование изделия" value="'+esc(stamp.name||'')+'"'+at150(85,267,70,25)+'>'
  html+=text150(155,267,15,5,'Лит.','spTiny150')+text150(170,267,15,5,'Лист','spTiny150')+text150(185,267,20,5,'Листов','spTiny150')
  html+=text150(170,272,15,5,pages>1?'1':'','spTiny150')+text150(185,272,20,5,String(pages),'spTiny150')
 }else{
  html+=xs.map(([x,w],i)=>text150(x,287,w,5,heads[i],'spTiny150')).join('')
  html+=text150(85,277,110,15,esc(stamp.mark||''),'spStampMark150')+text150(195,277,10,7,'Лист','spTiny150')+text150(195,284,10,8,String(page),'spSmall150')
 }
 return grid150(first)+html
}
function line150(item,index){
 const y=20+index*8,s=session150
 if(item.head){
  const label=sections150.find(([n])=>n===item.head)[1]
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
   const value=multi150.has(k)?String(row[k]||'').split('\n')[part]||'':row[k]||'',will=!part&&p?.fields[k]
   return '<input class="spAt150 spFit150 spCell150-'+k+(will?' spWill150':'')+(k==='mark'&&abbr?' spAbbr150':'')+'" maxlength="250" data-spfield150="'+k+'"'+
    (multi150.has(k)?' data-spline150="'+part+'"':'')+(k==='mark'&&abbr?' data-spbase150="'+esc(suffix[1])+'"':'')+
    ' aria-label="'+fields150.find(f=>f[0]===k)[1]+'"'+(will?' title="Станет: '+esc(will.to.replace(/\n/g,' ')||'—')+'"':'')+' value="'+esc(value)+'"'+at150(x,0,w,8)+'>'+
    (k==='mark'&&abbr?'<span class="spAt150 spText150 spAbbrText150"'+at150(x,0,w,8)+'>'+esc(suffix[2])+'</span>':'')
  }).join('')
  return '<div class="spAt150 spLine150 spRow150'+(part?' spMore150':'')+(leaving?' spLeaving150':'')+(s.moved200?.has(row.id)?' spMoved200':'')+'"'+(s.moved200?.has(row.id)?' title="Раздел изменён: был «'+esc(s.moved200.get(row.id))+'» · ждёт «Применить изменения»"':'')+' data-sprow150="'+row.id+'" data-spgroup150="'+item.section+'"'+
   (p?' title="'+esc(pendingTitle150(p))+'"':'')+at150(20,y,185,8)+'>'+
   (part?'':'<span class="spGrip150" draggable="true" data-spdrag150="'+row.id+'" title="Перетащить строку" aria-label="Перетащить строку">⠿</span>')+cells+
   (part?'':p&&p.to==null?'<button class="spAccept150" type="button" data-spaccept150="'+row.id+'" title="Перенести правки таблицы в эту строку" aria-label="Принять правки">✓</button>':
    '<button class="spRemove150" type="button" data-spremove150="'+row.id+'" title="Удалить строку" aria-label="Удалить строку">×</button>')+'</div>'
 }
 return '<div class="spAt150 spLine150" data-spgroup150="'+(item.gap||s.section)+'"'+at150(20,y,185,8)+'></div>'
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
function fitCell150(el,mm,font){
 el.style.transform='';el.style.width=''
 const text=el.matches('input')?el.value:el.textContent
 if(!text)return
 // The width the browser really lays out (scrollWidth); the canvas only gives the share of a part of the text.
 const pad=el.matches('.spCell150-format,.spCell150-zone,.spCell150-position,.spCell150-quantity')?.4*mm:1*mm
 const room=el.clientWidth-pad,width=el.scrollWidth-pad+(el.matches('input')?0:0)
 let k=1
 if(width>room+.5&&room>0){
  k=room/width
  el.style.transformOrigin='left center';el.style.transform='scaleX('+k.toFixed(4)+')';el.style.width=(el.offsetWidth/k)+'px'
 }
 if(el.dataset.spbase150){
  const tag=el.nextElementSibling
  measure150.font=font
  const share=measure150.measureText(el.dataset.spbase150).width/(measure150.measureText(text).width||1)
  if(tag)tag.style.paddingLeft=(.5*mm+share*Math.min(width,el.scrollWidth)*k)+'px'
 }
}
function fitSheet150(){
 const box=$('spSheets150')
 if(!box)return
 const mm=parseFloat(getComputedStyle(box).getPropertyValue('--mm'))||3.6
 const font='italic '+(5.08*mm)+'px "GOST Sheet150"'
 const run=()=>{for(const el of box.querySelectorAll('.spFit150'))fitCell150(el,mm,font)}
 run();document.fonts.load(font).then(run,()=>{})
}
function drawSheet150(){
 const s=session150,lines=lines150(s),pages=[[]]
 // As КОМПАС: a row that takes several lines is never split between sheets, it goes to the next one whole.
 for(let i=0;i<lines.length;){
  const item=lines[i],page=pages[pages.length-1],size=pages.length>1?32:29
  let parts=1
  while(item.row&&!item.part&&lines[i+parts]?.row===item.row&&lines[i+parts].part)parts++
  if(page.length+parts>size&&page.length){pages.push([]);continue}
  page.push(...lines.slice(i,i+parts));i+=parts
 }
 $('spSheets150').innerHTML=pages.map((list,p)=>{
  const size=p?32:29
  while(list.length<size)list.push({})
  return '<article class="spPaper150" aria-label="Лист '+(p+1)+'">'+frame150(!p,p+1,pages.length)+list.map(line150).join('')+'</article>'
 }).join('')
 status150()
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
 if(s.dock&&window.find200&&(find200.text.sp||find200.chips.sp.size))paintFind200('sp')
}
function drawSources150(){
 const s=session150,q=s.query.trim().toLocaleLowerCase('ru'),visible=new Set(),hasKids=new Set()
 const sources=[...s.sources].map(id=>data[id]),baseDepth=modelDepth64(s.assembly)
 for(const r of sources)if(r.id!==s.assembly.id)hasKids.add(r.parent)
 if(q)for(const r of sources)if([r.mark,r.idx,r.name].join(' ').toLocaleLowerCase('ru').includes(q)){
  for(let current=r;current&&s.sources.has(current.id)&&!visible.has(current.id);current=data[current.parent])visible.add(current.id)
 }
 const blocked=new Set(),{byUid}=s.links=links150(s)
 const direct=sources.filter(r=>r.parent===s.assembly.id&&!r.excluded),missing=direct.filter(r=>!byUid.has(r.uid))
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
function onSheet150(type,fn){editor150.addEventListener(type,fn);dockBox150.addEventListener(type,fn)}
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
 highlight150(hl?.rows||[],hl?.uids||[],hl?'sheet':'')
 return true
}
// The lines of a component of the shown assembly: for a part of a subassembly, the line of that subassembly.
function componentHl150(r){
 const s=session150
 if(!s?.links)return null
 let item=r
 while(item&&item.parent!==s.assembly.id&&item!==s.assembly)item=data[item.parent]
 if(!item||item===s.assembly)return null
 const rows=s.links.byUid.get(item.uid)||[]
 return {rows:rows.map(x=>x.id),uids:[item.uid,...rows.flatMap(x=>[...(s.links.byRow.get(x.id)||[])])]}
}
// The button «Лист» on a specification row of the table: shows the sheet of its assembly, a second press goes back to the PDF.
function sheetButton150(tr){
 const host=()=>halfDock190(halfViews190().other==='sp'?'other':'main'),on=!(!dockBox150.hidden&&host()?.sheet150===+tr.dataset.owner42)
 // The sheet opens in the half that has «СП» already, or takes the place of the preview (46-equal190.js).
 const v=halfViews190(),which=v.other==='sp'?'other':'main'
 if(!on)chooseView190(which,'auto')
 else if(!look.dock36||v[which]!=='sp')chooseView190(which,'sp')
 halves190.main.row45=tr
 showDock36($('rows'),tr,true)
 const dock=host()||halves190.main
 for(const b of $('rows').querySelectorAll('[data-sheet150]'))b.setAttribute('aria-pressed',String(on&&+b.closest('tr').dataset.owner42===dock.sheet150))
}
// dock given: only when the sheet stands in that half (a pair of views may hold it in the other one).
function closeDock150(only){
 const dock=dockBox150.closest('.dock36')||docks36.get($('rows'))
 if(only&&dock!==only)return
 if(session150?.dock&&!session150.drawing)session150=null
 if(dock.sheet150==null&&dockBox150.hidden)return
 dock.sheet150=null;dock.current36=null
 dockBox150.hidden=true;dockBox150.innerHTML=''
 dock.querySelector('.picture36').hidden=false;dock.querySelector('small').hidden=false
 clearTree150()
}
// box: the preview panel of «Структура», or the left side of «Интерактивный чертёж» (36-sb-drawing.js).
function mountDock150(assembly,box=dockBox150){
 const s=session150=draft150(assembly)
 s.root=box;s.dock=true;s.drawing=box!==dockBox150
 box.innerHTML='<div class="spDockBar150"><button type="button" id="spUndo150" title="Отменить последнюю правку листа">Отменить</button>'+
  '<button type="button" id="spNumber150" title="Номера позиций по порядку строк">Перенумеровать</button>'+
  '<button type="button" id="spFill150" title="Заменить строки составом сборки: разделы и позиции как в КОМПАСе">Из сборки</button>'+
  '<button type="button" id="spMissingAdd150" class="bad" hidden></button><button type="button" id="spPend150" class="spPendButton150" hidden></button><span class="grow"></span>'+
  ''+(box===dockBox150?'<button type="button" id="spExpand150" class="primary" title="Открыть лист рядом со сборочным чертежом: «Интерактивный чертёж»">Развернуть</button>':'')+'</div>'+
  '<div class="spPaperScroll150 spDockScroll150" id="spSheets150" aria-label="Лист спецификации"></div>'
 commands150(s)
 $('spMissingAdd150').onclick=addMissing150
 if($('spExpand150'))$('spExpand150').onclick=()=>showDrawing180(true,s.assembly)
 resize150.disconnect();resize150.observe(box);resize150.observe($('spSheets150'))
 fit150();drawSheet150()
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
  if(r.parent===s.assembly.id&&!r.excluded)tr.classList.add(byUid.has(r.uid)?'spOnSheet150':'spOffSheet150')
  if(!trees.has(r.uid))trees.set(r.uid,[])
  trees.get(r.uid).push(tr)
 }
 const missing=data.filter(r=>r.parent===s.assembly.id&&!r.excluded&&!byUid.has(r.uid)).length,button=$('spMissingAdd150')
 if(button){button.hidden=!missing;button.textContent='Добавить недостающие · '+missing;button.title='Компонентов сборки нет на листе: '+missing+'. Добавить в их разделы.'}
}
// Cross highlight: a sheet row ↔ the components it comes from.
function highlight150(rows,uids,scroll){
 const s=session150
 s.hl=s.pin={rows:new Set(rows),uids:new Set(uids)}
 paintHl150()
 if(scroll==='sources'){
  if(s.dock)centerRow200($('rows').querySelector('tr.spHl150'))
  else root150().querySelector('.spSource150.spHl150')?.scrollIntoView({block:'nearest'})
 }
 if(scroll==='sheet')root150().querySelector('.spLine150.spHl150')?.scrollIntoView({block:'center'})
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
 if(hook!=='tree'||!session150||!row)return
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
 if(!line||!s?.dock||!s.links||e.target.closest('button')||String(getSelection()))return
 const row=componentOf200({assembly:s.assembly},[...(s.links.byRow.get(line.dataset.sprow150)||[])])
 if(row&&anchor!==row.id)showPart200(row)
})
// A double click on a line opens the card of its component. A cell with unfinished typing keeps the double click for its text.
onSheet150('dblclick',e=>{
 const line=e.target.closest('[data-sprow150]'),s=session150
 if(!line||!s?.links||e.target.closest('button')||e.target.matches('input')&&e.target.value!==e.target.defaultValue)return
 const row=componentOf200({assembly:s.assembly},[...(s.links.byRow.get(line.dataset.sprow150)||[])])
 if(!row)return noteStatus('Строка СП не связана с деталью: карточки нет')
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
function insert150(source,section,before=''){
 if(source&&(!session150.sources.has(source.id)||source.id===session150.assembly.id))return
 const row={id:crypto.randomUUID(),section,format:source?format150(source):'',zone:'',position:String(source?.pos130||''),mark:wrap150(source?.mark),name:wrap150(source?.name),quantity:String(source?.qty||1),note:'',src:source?[source.uid]:[]}
 mutate150(d=>{
  const index=d.rows.findIndex(item=>item.id===before)
  d.rows.splice(index<0?d.rows.length:index,0,row)
 })
 const field=$('spSheets150').querySelector('[data-sprow150="'+row.id+'"] [data-spfield150="name"]')
 field?.scrollIntoView({block:'nearest'})
 if(!source)field?.focus()
}
// The tab opens «Интерактивный чертёж» (36-sb-drawing.js). The full-width editor is given up (user's decision 2026-12-21):
// showSpecEditor150(true) is no longer called from the page, only showSpecEditor150(false) to close the mode.
document.addEventListener('click',e=>{
 if(!editor150.hidden&&e.target.closest('#projects button,#homeTab56,#pickFile,#folder111,#tree,#flat,#specTab,#drawingTab,#fast,#pki,#other33,#otherTab'))showSpecEditor150(false)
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
 const {spfold150,spadd150,spremove150,spselect150,spaccept150}=button.dataset,s=session150
 if(spaccept150)acceptPending150([spaccept150])
 if(button.id==='spPend150')acceptPending150()
 if(spfold150!==undefined){const id=+spfold150;s.closed.has(id)?s.closed.delete(id):s.closed.add(id);drawSources150()}
 if(spadd150!==undefined)insert150(data[+spadd150],s.section)
 if(spremove150)mutate150(d=>{d.rows=d.rows.filter(r=>r.id!==spremove150)})
 if(spselect150){s.section=+spselect150;if($('spTarget150'))$('spTarget150').value=s.section;drawSheet150()}
})
onSheet150('change',e=>{
 const {spfield150,spstamp150}=e.target.dataset
 if(spstamp150)mutate150(d=>{d.stamp[spstamp150]=e.target.value},false)
 if(spfield150){
  const id=e.target.closest('[data-sprow150]').dataset.sprow150,line=e.target.dataset.spline150
  if(line===undefined){mutate150(d=>{d.rows.find(row=>row.id===id)[spfield150]=e.target.value},false);return}
  // One line of a wrapped text: empty lines go away, the sheet is drawn again when the row changes its height.
  const row=session150.draft.rows.find(x=>x.id===id),lines=String(row[spfield150]||'').split('\n')
  while(lines.length<=+line)lines.push('')
  lines[+line]=e.target.value.trim()
  const value=lines.filter(Boolean).join('\n'),redraw=value.split('\n').length!==String(row[spfield150]||'').split('\n').length
  mutate150(d=>{d.rows.find(x=>x.id===id)[spfield150]=value},redraw)
 }
})
// Enter starts the next line of the text, Backspace at the start of a line joins it to the line above.
onSheet150('keydown',e=>{
 const el=e.target,line=el.dataset?.spline150
 if(line===undefined||e.ctrlKey||e.altKey)return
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
 fitCell150(e.target,mm,'italic '+(5.08*mm)+'px "GOST Sheet150"')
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
 const section=+target.dataset.spgroup150,before=target.dataset.sprow150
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
