// «Замечания» of the sheet «СП»: the rows with something wrong are coloured, a strip above the sheet walks through them and
// offers the repair. The first check is the column «Формат» (POST /specFormats200, 18-spec-format.py).
// The sheet against the assembly (POST /specOrigin200, 18-spec-origin.py): what is wrong with the rows that come from it and which
// rows are typed in the specification only. An assembly that is closed in КОМПАС is opened by the button or by «Обновить лист».
async function loadOrigin200(s,quick=true){
 const spw=s.assembly.spw?.[0],stamp=s.issueKey
 if(!spw||!local)return
 let r
 try{r=await request('/specOrigin200',{spw,quick})}catch(error){r={error:error.message}}
 if(s.issueKey!==stamp)return
 s.origin=r
 if(session150===s&&$('spSheets150'))paintIssues200()
 else window.zonesPaint200?.()
}
// {row id: its row of the comparison}. The rows are known by their texts in the SPW, not by what has been typed over them.
function originRows200(s){
 const out=new Map(),list=[...(s.origin?.rows||[])],free=new Set(s.draft.rows.map(r=>r.id)),rows=(s.draft.base?.rows||[]).filter(r=>free.has(r.id))
 const eq=(a,b)=>!!bare200(a)&&bare200(a)===bare200(b),pos=(r,x)=>!!x.pos&&r.position===x.pos
 for(const fits of [(r,x)=>pos(r,x)&&eq(r.name,x.name),(r,x)=>eq(r.mark,x.mark)&&eq(r.name,x.name),(r,x)=>eq(r.mark,x.mark),(r,x)=>pos(r,x)||!bare200(r.mark)&&!bare200(x.mark)&&eq(r.name,x.name)])for(const r of rows){
  if(out.has(r.id))continue
  const i=list.findIndex(x=>x.section===r.section&&fits(r,x))
  if(i>=0)out.set(r.id,list.splice(i,1)[0])
 }
 return out
}
const originTitles200={asm_data:'данные не как в сборке',asm_qty:'количество не как в сборке',asm_gone:'нет в сборке',asm_manual:'вписана вручную',asm_missing:'нет в СП'}
function originIssues200(s){
 const byId=new Map(s.draft.rows.map(r=>[r.id,r])),issue=(x,rows,uid)=>({uid:uid||'',level:x.kind==='asm_manual'||x.kind==='asm_gone'?'warn':'bad',field:x.kind==='asm_qty'?'quantity':'name',title:originTitles200[x.kind],pos:x.pos,name:x.name,text:x.text,found:[],rows})
 const out=[]
 for(const [id,x] of s.originRows)if(x.kind)out.push(issue(x,[byId.get(id)],byId.get(id).src?.[0]))
 for(const x of s.origin?.missing||[]){
  const part=data.find(r=>r.parent===s.assembly.id&&bare200(r.mark)===bare200(x.mark)&&bare200(r.name)===bare200(x.name))
  // A row added on the sheet for it already is an answer.
  if(!part||!s.links?.byUid.has(part.uid))out.push({...issue(x,[],part?.uid),whole:true,text:(x.mark+' '+x.name).trim()+'. '+x.text})
 }
 return out
}
// apart: for a printed sheet of the strip (64-spec-zones200.js), whatever sheet «СП» is open; it waits for the comparison too.
async function loadIssues200(s,again=0,apart=false){
 const spw=s.assembly.spw?.[0],key=spw&&snapshot.stamp+'|'+spw+'|'+(s.form?.version||'')
 if(!spw||!local||s.issueKey===key&&!again)return
 s.issueKey=key
 while(document.body.classList.contains('busy'))await new Promise(r=>setTimeout(r,200))
 if(session150!==s&&!apart||s.issueKey!==key){if(s.issueKey===key)s.issueKey='';return}
 let r
 try{r=await request('/specFormats200',{spw})}
 catch(error){if(s.issueKey===key){s.issueKey='';s.issueError=error.message;if(session150===s)paintIssues200()}return}
 if(s.issueKey!==key)return
 if(r.wait){s.issueKey='';if(again<20){if(apart){await new Promise(r=>setTimeout(r,3000));return loadIssues200(s,again+1,true)}setTimeout(()=>{if(session150===s)loadIssues200(s,again+1)},3000)}return}
 s.issueError='';s.issues=r.issues
 const compared=loadOrigin200(s,!s.readAsm200);s.readAsm200=false
 if(apart)await compared
 if(session150===s&&$('spSheets150'))paintIssues200()
}
// The rows of the sheet an issue stands for. A format typed on the draft by hand answers it only on this sheet.
function issueRows200(s,x){return x.rows||(s.links?.byUid.get(x.uid)||[]).filter(row=>x.format||!String(row.format||'').trim())}
// Checks that need no КОМПАС: a designation without its last number.
function ownIssues200(s){
 return s.draft.rows.filter(r=>[15,20].includes(r.section)&&/[.\-]$/.test(plain150(r.mark))).map(r=>({uid:r.src?.[0]||'',level:'warn',field:'mark',title:'обозначение не закончено',pos:r.position,name:plain150(r.name),text:'В конце обозначения нет номера.',found:[],rows:[r]}))
}
// The state of each checked row: bad, warn or ok. Assemblies and parts are checked by the format and the designation, the rows of
// all sections by the comparison with the assembly: until it is done, fasteners and bought items have no state.
function rowStates200(s){
 const out=new Map()
 if(!s?.issues||!s.assembly.spw?.length)return out
 for(const r of s.draft.rows)if([15,20].includes(r.section)&&r.position)out.set(r.id,'ok')
 const placed=new Set(s.draft.rows.filter(r=>r.position).map(r=>r.id))
 for(const [id,x] of s.originRows||[])if(x.state==='own')out.set(id,'own');else if(x.state==='linked'&&placed.has(id))out.set(id,'ok')
 for(const x of s.shownIssues||[])for(const r of x.rows)if(out.get(r.id)!=='bad')out.set(r.id,x.level==='bad'?'bad':'warn')
 return out
}
const stateNames200={bad:'неверно',warn:'проверить',ok:'замечаний нет',own:'только в СП: строка вписана вручную, в сборке её нет. Это нормально'}
function paintDots200(s){
 const states=rowStates200(s)
 for(const line of root150().querySelectorAll('.spRow150:not(.spMore150)')){
  const state=states.get(line.dataset.sprow150)
  line.classList.toggle('spOwn200',state==='own')
  let dot=line.querySelector('.spDot200')
  if(!state||!zonesOn200()){dot?.remove();continue}
  if(!dot){dot=document.createElement('i');line.append(dot)}
  dot.className='spDot200 '+state+'200';dot.title=stateNames200[state]
 }
 // The leaders of the drawing beside the sheet take the colours of their rows.
 for(const h of [halves190?.main,halves190?.dock2])if(h?.sbDrawing180?.data)paintLeaders180(h.sbDrawing180)
 if(s.drawing)paintLeaders180()
 return states
}
function listIssues200(s){
 s.originRows=originRows200(s)
 const spw=s.assembly.spw?.[0]
 s.skipped200=[]
 return s.shownIssues=[...(s.issues||[]),...ownIssues200(s),...originIssues200(s)].map(x=>({...x,rows:issueRows200(s,x)})).filter(x=>x.rows.length||x.whole).filter(x=>{
  x.sign=specSign200(x);x.label=[x.pos&&'Поз. '+x.pos,plain150(x.name||''),x.text].filter(Boolean).join(' · ')
  return !skipOn200(spw,x.sign)||!s.skipped200.push(x)
 })
}
function paintIssues200(){
 const s=session150,bar=$('spIssues200')
 if(!s||!$('spSheets150'))return
 for(const el of root150().querySelectorAll('.spBad200,.spWarn200')){el.classList.remove('spBad200','spWarn200');el.removeAttribute('title')}
 const list=listIssues200(s),on=zonesOn200()
 if(on)for(const x of list)for(const row of x.rows){
  const cell=root150().querySelector('[data-sprow150="'+row.id+'"] [data-spfield150="'+(x.field||'format')+'"]')
  if(cell){cell.classList.add(x.level==='bad'?'spBad200':'spWarn200');cell.title=x.text}
 }
 const all=[...paintDots200(s).values()],states=all.filter(x=>x!=='own'),mine=s.draft.rows.filter(r=>s.originRows.get(r.id)?.state==='own')
 const o=s.origin,apart=!o?'':(mine.length?'<span class="muted" title="'+esc('Вписаны в СП вручную, в сборке их нет. Это нормально:\n'+mine.map(r=>factText200([r.mark,r.name].filter(Boolean).join(' '))).join('\n'))+'">Только в СП · '+mine.length+'</span>':'')+
  (o.wait?'<button type="button" id="originRead200" title="КОМПАС откроет сборку только для чтения">Сравнить со сборкой</button>':o.error?'<span class="muted">Со сборкой не сравнено: '+esc(o.error)+'</span>':o.apart?'<span class="muted">Со сборкой не сравнено: СП к ней не подключена</span>':'')
 if(strip190.box&&!strip190.box.hidden)zonesPaint200()
 if(!bar)return
 bar.hidden=!on||!list.length&&!s.issueError&&!apart
 if(!list.length){bar.innerHTML=s.issueError?'<span class="muted">Формат не проверен: '+esc(s.issueError)+'</span>':s.origin?.rows&&!s.origin.apart?'<span class="muted">Замечаний нет</span>':'';bar.innerHTML+=apart;return}
 const i=s.issueAt=Math.min(s.issueAt||0,list.length-1),x=list[i]
 bar.innerHTML='<b>Замечаний '+list.length+'</b><button type="button" data-issue200="-1" aria-label="Предыдущее замечание">‹</button><span>'+(i+1)+' из '+list.length+'</span><button type="button" data-issue200="1" aria-label="Следующее замечание">›</button>'+
  (states.length?'<span class="muted">без замечаний '+states.filter(x=>x==='ok').length+' из '+states.length+'</span>':'')+apart+
  '<span class="issueText200 '+(x.level==='bad'?'bad':'')+'"><b>Поз. '+esc(x.pos||'—')+' · '+(x.title||(x.format?x.found.length?'старая ссылка на чертёж':'чертёж потерян':'нет формата'))+'</b> '+esc(x.text)+'</span>'+
  (x.found.length?'<button type="button" class="primary" id="issueFix200">'+(/\.spw$/i.test(x.found[0].name)?'Подключить СП…':'Подключить чертёж…')+'</button>':'')
}
function goIssue200(i){
 const s=session150,list=s?.shownIssues||[]
 if(!list.length)return
 s.issueAt=(i+list.length)%list.length
 paintIssues200()
 const x=list[s.issueAt],row=data.find(r=>r.uid===x.uid)
 if(row)sheetPick200(row)
 highlight150(x.rows.map(r=>r.id),[x.uid],'sheet')
}
// Several rows go in one write: КОМПАС opens the assembly and the specification once.
function askAttach200(){
 const s=session150,list=(s.shownIssues||[]).filter(x=>x.found.length),now=s.shownIssues[s.issueAt]
 modal('Подключить документы к строкам СП','<p>'+esc(baseName77(snapshot.files[s.assembly.spw[0]]))+'</p><table class="stampDiff200"><tr><th></th><th>Поз.</th><th>Наименование</th><th>Подключить</th></tr>'+list.map((x,i)=>
  '<tr><td><input type="checkbox" data-attach200="'+i+'"'+(x===now?' checked':'')+' aria-label="Поз. '+esc(x.pos)+'"></td><td>'+esc(x.pos||'—')+'</td><td>'+esc(x.name)+'</td><td>'+
  (x.found.length>1?'<select data-attachfile200="'+i+'" aria-label="Документ для поз. '+esc(x.pos)+'">'+x.found.map(f=>'<option value="'+esc(f.key)+'">'+esc(f.name)+'</option>').join('')+'</select>':esc(x.found[0].name))+'</td></tr>').join('')+'</table>'+
  '<p>Формат запишется из документа. Связь хранится в сборке, поэтому изменятся сборка «'+esc(baseName77(s.assembly.filename))+'» и её СП.</p><p class="muted">Сначала сохраняются резервные копии. КОМПАС откроет СП на несколько секунд и сверит её со сборкой: если СП отставала, могут обновиться позиции и другие строки.</p>',()=>{
   const jobs=[...document.querySelectorAll('[data-attach200]:checked')].map(e=>{const x=list[+e.dataset.attach200];return {uid:x.uid,key:document.querySelector('[data-attachfile200="'+e.dataset.attach200+'"]')?.value||x.found[0].key}})
   if(!jobs.length){$('error').textContent='Отметьте строки';return false}
   setTimeout(()=>attachDrawings200(s,jobs),0)
  },'Подключить')
}
// A file with unsaved edits stops a write. The button closes it in КОМПАС, which asks «Сохранить?» itself, then the write goes on.
function unsaved200(title,error,again){
 const name=error.message.match(/Сохраните в КОМПАСе (.+?\.(?:a3d|m3d|spw|cdw))/i)?.[1],text='<p class="bad">'+esc(error.message)+'</p>'
 if(!name)return modal(title,text)
 modal(title,text+'<p>Программа закроет файл, КОМПАС выйдет вперёд и спросит о сохранении. После ответа запись продолжится.</p>',()=>{setTimeout(()=>closeDoc200(title,name,again),0)},'Закрыть в КОМПАСе')
}
async function closeDoc200(title,name,again){
 let r
 busy('Ответьте на вопрос в КОМПАСе…')
 try{r=await request('/closeDoc200',{name})}
 catch(e){return modal(title,'<p class="bad">'+esc(e.message)+'</p>')}
 finally{busy('')}
 if(!r.closed)return noteStatus('Файл остался открытым в КОМПАСе, ничего не записано · '+name)
 again()
}
// then: what the window «Связи» does after the writing (75-links200.js), also when it has gone on after a question of КОМПАС.
async function attachDrawings200(s,jobs,then){
 const spw=s.assembly.spw[0]
 busy('Подключаю к строкам СП…')
 let r
 try{r=await request('/specFormats200',{spw,action:'attach',jobs,stamp:snapshot.stamp})}
 catch(e){return unsaved200('Документ не подключён',e,()=>attachDrawings200(s,jobs,then))}
 finally{busy('')}
 staleSpec200(spw);s.issueKey=''
 noteStatus('Подключено к строкам СП · '+r.count+(r.moved?' · СП обновилась по сборке, строк: '+r.moved:'')+(r.note?' · '+r.note:'')+'. Резервная копия · '+r.backup)
 if(session150===s){await print200(s);loadIssues200(s)}
 then?.()
}
onSheet150('click',e=>{
 const step=e.target.closest('[data-issue200]')
 if(step)goIssue200(session150.issueAt+Number(step.dataset.issue200))
 else if(e.target.closest('#issueFix200'))askAttach200()
 else if(e.target.closest('#originRead200')){e.target.closest('button').disabled=true;noteStatus('Читаю сборку в КОМПАСе…');loadOrigin200(session150,false).then(()=>noteStatus('СП сверена со сборкой'))}
})
