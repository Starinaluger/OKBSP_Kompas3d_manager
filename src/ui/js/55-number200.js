// «Записать в СП…»: the order of the rows of the sheet goes into the SPW, КОМПАС sets the numbers and the leaders
// of the assembly drawing take them (POST /specNumber200, 18-spec-number.py).
// A row typed by hand lives in the SPW, the others come from the assembly (54-spec-issues200.js compares them).
function handRow200(s,row){
 const x=s.originRows?.get(row.id)
 return x?x.state==='own'||x.kind==='asm_manual'||x.kind==='asm_gone':!row.src?.length
}
// «Примечания» under the rows: КОМПАС keeps every line of them as an auxiliary line, not as one row. They are not written.
const auxRow200=r=>!r.position&&!r.quantity&&!r.src?.length&&String(r.mark||'').includes('\n')
const cells200=['format','zone','mark','name','quantity','note']
// The sections as КОМПАС printed them, the new order of their rows and what else is written: added, moved, edited and deleted
// rows. The server knows for sure which rows come from the assembly (18-spec-rows.py). Not written here: table — edits of
// components that wait in «Структура», kept — cells that КОМПАС fills itself, wait — components it will add itself.
function numberJobs200(s){
 const at=draftPlace200(s),gaps=gaps200(s),jobs=[],seen=new Set(),fresh=[],moves=new Map(),table=[],kept=[],aux=[],written=[]
 const byId=new Map(s.draft.rows.map(r=>[r.id,r])),bySrc=new Map(s.draft.rows.flatMap(r=>(r.src||[]).map(uid=>[uid,r])))
 const place=r=>{const p=at(r);return p<0||seen.has(p)?-1:(seen.add(p),p)}
 const parts=sections150.map(([section])=>{
  const rows=s.layout.printed.filter(r=>r.section===section),places=rows.map(place),job={gone:[],away:[],edits:[]}
  rows.forEach((r,i)=>{
   const p=places[i],row=p>=0?s.draft.rows[p]:byId.get(r.id)||(r.src||[]).map(uid=>bySrc.get(uid)).find(Boolean)
   if(auxRow200(r)){if(!row||p<0||cells200.some(k=>String(row[k]||'')!==String(r[k]||'')))aux.push(row||r);return}
   if(!row){job.gone.push(i);written.push({id:r.id,gone:true});return}
   if(p<0){
    if(!handRow200(s,row)){table.push(row);return}
    job.away.push(i);moves.set(row,{section,from:i});written.push({id:r.id,to:row.section});return
   }
   const changed=cells200.filter(k=>cell200(k,row[k])!==cell200(k,r[k]))
   if(!changed.length)return
   if(handRow200(s,row)){const patch=Object.fromEntries(changed.map(k=>[k,String(row[k]||'')]));job.edits.push({i,patch});written.push({id:r.id,patch})}
   else for(const k of changed)(waits200(s,row,k)?table:kept).push(row)
  })
  return {section,rows,places,job}
 })
 for(const {section,rows,places,job} of parts){
  // A row without a place in the draft keeps the place it had.
  const known=places.map((p,i)=>({p,i})).filter(x=>x.p>=0).sort((a,b)=>a.p-b.p).map(x=>x.i)
  const order=places.map((p,i)=>p<0?i:known.shift())
  // The rows typed on the sheet or moved here stand after the row above them. A row of a component comes from the assembly.
  const typed=s.draft.rows.map((r,p)=>({r,p})).filter(({r,p})=>r.section===section&&!places.includes(p)&&!aux.includes(r)&&(moves.has(r)||!r.src?.length)),list=rows.map(r=>({mark:r.mark,name:r.name}))
  const placeOf=new Map(places.map((p,i)=>[i,p])),added=[],moved=[]
  for(const {r,p} of typed){
   const i=list.push(Object.fromEntries(cells200.map(k=>[k,String(r[k]||'')])))-1
   placeOf.set(i,p);added.push(i)
   if(moves.has(r))moved.push({i,...moves.get(r)});else fresh.push(r)
   let after=-1
   order.forEach((x,at)=>{const q=placeOf.get(x);if(q>=0&&q<p&&(after<0||q>placeOf.get(order[after])))after=at})
   order.splice(after+1,0,i)
  }
  const gap=i=>placeOf.get(i)>=0?gaps.get(s.draft.rows[placeOf.get(i)].id):null
  if(list.length)jobs.push({section,rows:list,order,added,moved,...job,blanks:order.map(i=>gap(i)?.now??null),spaced:order.filter(i=>gap(i)&&gap(i).now!==gap(i).spw)})
 }
 // The rows of components that are not in the SPW: switched on again, or added by КОМПАС itself at the next comparison.
 const printed=new Set(s.layout.printed.flatMap(r=>[r.id,...(r.src||[])])),show=[],wait=[]
 for(const row of s.draft.rows)if(row.src?.length&&!moves.has(row)&&!printed.has(row.id)&&!row.src.some(uid=>printed.has(uid))){
  const off=row.src.filter(uid=>data.find(r=>r.uid===uid)?.noSpec200)
  if(off.length)show.push(...off);else wait.push(row)
 }
 return {jobs,fresh,show,table,kept,aux,wait,written}
}
// The cell of a component is an edit of «Структура» that is not written yet.
function waits200(s,row,k){
 return ['name','mark','note'].includes(k)&&(row.src||[]).some(uid=>{const r=data.find(x=>x.uid===uid);return r&&(k==='note'?r.note200!==undefined:initial?.[r.id]&&initial[r.id][k]!==r[k])})
}
// What has been written is no edit any more, neither in the draft nor in the steps back.
function settleWritten200(s,written){
 for(const d of [s.draft,...s.undo])for(const w of written){
  const i=d.base?.rows.findIndex(r=>r.id===w.id)??-1
  if(i<0)continue
  if(w.gone)d.base.rows.splice(i,1)
  else if(w.to)d.base.rows[i].section=w.to
  else Object.assign(d.base.rows[i],w.patch)
 }
}
// null: a row that was added has no text yet, the cursor goes to it.
function numberPlan200(s){
 const plan=numberJobs200(s),empty=plan.fresh.find(r=>!flat200(r.mark)&&!flat200(r.name))
 if(!empty)return plan
 noteStatus('Впишите обозначение или наименование добавленной строки')
 const el=root150().querySelector('[data-sprow150="'+empty.id+'"] [data-spfield150="name"]')
 sheetSee200(el);el?.focus()
 return null
}
async function askNumber200(){
 const s=session150,spw=s?.assembly.spw?.[0]
 if(s?.strip)return liveWrite200()
 if(!spw||!s.layout)return
 const plan=numberPlan200(s)
 if(!plan)return
 const {jobs,show}=plan
 const name=esc(baseName77(snapshot.files[spw]))
 let r
 busy('Проверяю строки…')
 try{r=await request('/specNumber200',{spw,jobs,show})}
 catch(e){return modal('Не удалось проверить строки','<p class="bad">'+esc(e.message)+'</p>')}
 finally{busy('')}
 modal('Записать в СП','<p>'+name+'</p>'+numberText200(r,plan)+
  '<p class="muted">Сначала сохраняются резервные копии. КОМПАС откроет СП и чертёж на несколько секунд, не переключайте в нём окна.</p>',()=>{setTimeout(()=>applyNumber200(s,spw,plan),0)},'Записать')
}
// What the answer of the check means for the user, before the writing.
function numberText200(r,{fresh,table,kept,aux,wait}){
 const list=items=>'<ul>'+[...new Set(items)].map(x=>'<li>'+esc(factText200(x))+'</li>').join('')+'</ul>',part=(title,items,text='')=>items.length?'<p><b>'+title+'</b></p>'+list(items)+(text?'<p class="muted">'+text+'</p>':''):''
 const names=rows=>rows.map(x=>x.name||x.mark||'без названия')
 return part('Добавятся строки',names(fresh))+part('Изменятся строки',r.edited)+part('Перейдут в другой раздел',r.sections)+part('Удалятся строки',r.gone)+
  part('Уйдут из СП, в сборке останутся',r.hidden,'У этих деталей в сборке выключится «Создавать объекты спецификации». Вернуть: ПКМ на листе → «Вернуть в СП».')+
  part('Вернутся в СП',r.back)+
  '<p>'+(r.moved.length?'Порядок строк изменится в разделах: <b>'+esc(r.moved.join(', '))+'</b>.':'Порядок остальных строк тот же.')+(r.spaced.length?' Пустые строки изменятся в разделах: <b>'+esc(r.spaced.join(', '))+'</b>.':'')+'</p>'+
  (r.sorted.length?'<p>В разделах с сортировкой программа её выключит: <b>'+esc(r.sorted.join(', '))+'</b>. Иначе КОМПАС вернёт строки на место. Новые детали в этих разделах больше не встанут по порядку сами.</p>':'')+
  '<p>Номера ставит КОМПАС по порядку, с запасом между разделами, поэтому они могут отличаться от номеров на листе.</p>'+
  '<p>'+(r.drawings.length?'Выноски обновятся в чертеже: '+esc(r.drawings.join(', ')):'Сборочный чертёж к СП не подключён, выноски не обновятся.')+'</p>'+
  part('Запишутся другой кнопкой',names(table),'Это правки деталей. Они ждут в «Структуре», записывает их кнопка «Применить изменения».')+
  part('Останутся только на листе',[...names(kept),...r.skipped],'Эти графы КОМПАС берёт из сборки: количество — по числу деталей, формат — из чертежа.')+
  part('Примечания правьте в КОМПАСе',aux.map(x=>String(x.mark).split('\n')[0]),'Это вспомогательные строки СП, программа их не пишет. Правка останется только на листе.')+
  part('Не найдены в СП',r.missed)+
  part('КОМПАС добавит сам',names(wait),'Эти детали есть в сборке, при сверке он внесёт их в СП.')
}
// then: what goes on after the writing instead of the window with the result (76-spec-live200.js).
async function applyNumber200(s,spw,plan,then){
 const {jobs,show}=plan,plain=!plan.table.length&&!plan.kept.length&&!plan.aux.length&&!plan.wait.length
 let r
 busy('Записываю в СП…')
 try{r=await request('/specNumber200',{spw,jobs,show,action:'write',stamp:snapshot.stamp})}
 catch(e){return unsaved200('СП не записана',e,()=>applyNumber200(s,spw,plan,then))}
 finally{busy('')}
 staleSpec200(spw);s.issueKey=''
 for(const list of [data,initial])for(const x of Object.values(list||{}))if(x.uid in (r.off||{})){if(r.off[x.uid])x.noSpec200=true;else delete x.noSpec200}
 settleWritten200(s,plan.written)
 if(plain){s.undo.push(structuredClone(s.draft));s.fresh=rowsKey200(s.draft.rows)}
 await print200(s)
 if(plain)persist150(s)
 if(session150===s&&$('spUndo150'))$('spUndo150').disabled=!s.undo.length
 then?then(r):numberDone200(spw,r)
}
function numberDone200(spw,r,extra=''){
 const list=items=>'<ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'
 modal('Записано в СП','<p>'+esc(baseName77(snapshot.files[spw]))+'</p>'+extra+(r.changed.length?'<table class="stampDiff200"><tr><th>Наименование</th><th>Было</th><th>Стало</th></tr>'+r.changed.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.before||'—')+'</td><td><b>'+esc(x.after||'—')+'</b></td></tr>').join('')+'</table>':'<p>Номера не изменились.</p>')+
  (r.notices.length?'<div class="bad">'+list(r.notices)+'</div>':'')+
  (r.drawings.length?r.issues.length?'<p>Проверка «СП ↔ СБ», замечаний '+r.issues.length+'</p>'+list(r.issues):'<p>Проверка «СП ↔ СБ»: замечаний нет.</p>':'')+
  '<p class="muted">Номера в «Структуре» взяты из сборки и могут остаться прежними.</p><p class="muted">Резервная копия · '+esc(r.backup)+'</p>')
}
onSheet150('click',e=>{if(e.target.closest('#spApplyNumber200'))askNumber200()})
