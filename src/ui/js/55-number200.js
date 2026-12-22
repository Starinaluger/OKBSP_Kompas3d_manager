// «Перенумеровать и применить»: the order of the rows of the sheet goes into the SPW, КОМПАС sets the numbers and the leaders
// of the assembly drawing take them (POST /specNumber200, 18-spec-number.py).
// The sections as КОМПАС printed them and the new order of their rows. A row that is new, deleted or moved to another section
// is no order: extra counts them.
function numberJobs200(s){
 const at=draftPlace200(s),gaps=gaps200(s),jobs=[],seen=new Set(),fresh=[]
 let extra=0
 for(const [section] of sections150){
  const rows=s.layout.printed.filter(r=>r.section===section),places=rows.map(at)
  for(const p of places)if(p<0||seen.has(p))extra++;else seen.add(p)
  // A row without a place in the draft keeps the place it had.
  const known=places.map((p,i)=>({p,i})).filter(x=>x.p>=0).sort((a,b)=>a.p-b.p).map(x=>x.i)
  const order=places.map((p,i)=>p<0?i:known.shift())
  // The rows typed on the sheet stand after the row above them. A row of a component comes from the assembly, not from here.
  const typed=s.draft.rows.map((r,p)=>({r,p})).filter(({r,p})=>r.section===section&&!r.src?.length&&!places.includes(p)),list=rows.map(r=>({mark:r.mark,name:r.name}))
  const placeOf=new Map(places.map((p,i)=>[i,p])),added=[]
  for(const {r,p} of typed){
   const i=list.push(Object.fromEntries(['format','zone','mark','name','quantity','note'].map(k=>[k,String(r[k]||'')])))-1
   placeOf.set(i,p);added.push(i);fresh.push(r)
   let after=-1
   order.forEach((x,at)=>{const q=placeOf.get(x);if(q>=0&&q<p&&(after<0||q>placeOf.get(order[after])))after=at})
   order.splice(after+1,0,i)
  }
  const gap=i=>placeOf.get(i)>=0?gaps.get(s.draft.rows[placeOf.get(i)].id):null
  if(list.length)jobs.push({section,rows:list,order,added,blanks:order.map(i=>gap(i)?.now??null),spaced:order.filter(i=>gap(i)&&gap(i).now!==gap(i).spw)})
 }
 return {jobs,fresh,extra:extra+s.draft.rows.length-seen.size-fresh.length}
}
// Only the order and the numbers differ from the print: the sheet can be taken from КОМПАС again without losing edits.
function onlyOrder200(s){
 const typed=new Set(numberJobs200(s).fresh),bare=rows=>rows.filter(r=>!typed.has(r)).map(r=>rowsKey200([{...r,position:'',gap:null}])).sort().join()
 return bare(s.draft.rows)===bare(s.layout.printed)
}
async function askNumber200(){
 const s=session150,spw=s?.assembly.spw?.[0]
 if(!spw||!s.layout)return
 const {jobs,extra,fresh}=numberJobs200(s),empty=fresh.find(r=>!flat200(r.mark)&&!flat200(r.name))
 if(empty){
  noteStatus('Впишите обозначение или наименование добавленной строки')
  const el=root150().querySelector('[data-sprow150="'+empty.id+'"] [data-spfield150="name"]');el?.scrollIntoView({block:'center'});el?.focus();return
 }
 const name=esc(baseName77(snapshot.files[spw]))
 let r
 busy('Проверяю порядок строк…')
 try{r=await request('/specNumber200',{spw,jobs})}
 catch(e){return modal('Не удалось проверить порядок','<p class="bad">'+esc(e.message)+'</p>')}
 finally{busy('')}
 modal('Перенумеровать и применить','<p>'+name+'</p><p>'+(fresh.length?'Добавятся строки: <b>'+esc(fresh.map(x=>factText200(x.name||x.mark)).join('; '))+'</b>. ':'')+(r.moved.length?'Порядок строк изменится в разделах: <b>'+esc(r.moved.join(', '))+'</b>.':'Порядок строк тот же.')+(r.spaced.length?' Пустые строки изменятся в разделах: <b>'+esc(r.spaced.join(', '))+'</b>.':'')+'</p>'+
  (r.sorted.length?'<p>В разделах с сортировкой программа её выключит: <b>'+esc(r.sorted.join(', '))+'</b>. Иначе КОМПАС вернёт строки на место. Новые детали в этих разделах больше не встанут по порядку сами.</p>':'')+
  '<p>Номера ставит КОМПАС по порядку, с запасом между разделами, поэтому они могут отличаться от номеров на листе.</p>'+
  '<p>'+(r.drawings.length?'Выноски обновятся в чертеже: '+esc(r.drawings.join(', ')):'Сборочный чертёж к СП не подключён, выноски не обновятся.')+'</p>'+
  (extra?'<p class="bad">Удалённые, перенесённые в другой раздел и взятые из сборки строки этой кнопкой не записываются · '+extra+'</p>':'')+
  '<p class="muted">Сначала сохраняются резервные копии. КОМПАС откроет СП и чертёж на несколько секунд, не переключайте в нём окна.</p>',()=>{setTimeout(()=>applyNumber200(s,spw,jobs),0)},'Применить')
}
async function applyNumber200(s,spw,jobs){
 const plain=onlyOrder200(s)
 let r
 busy('Расставляю позиции в КОМПАСе…')
 try{r=await request('/specNumber200',{spw,jobs,action:'write',stamp:snapshot.stamp})}
 catch(e){return unsaved200('Позиции не записаны',e,()=>applyNumber200(s,spw,jobs))}
 finally{busy('')}
 staleSpec200(spw);s.issueKey=''
 if(plain){s.undo.push(structuredClone(s.draft));s.fresh=rowsKey200(s.draft.rows)}
 await print200(s)
 if(plain)persist150(s)
 if(session150===s&&$('spUndo150'))$('spUndo150').disabled=!s.undo.length
 const list=items=>'<ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'
 modal('Позиции записаны','<p>'+esc(baseName77(snapshot.files[spw]))+'</p>'+(r.changed.length?'<table class="stampDiff200"><tr><th>Наименование</th><th>Было</th><th>Стало</th></tr>'+r.changed.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.before||'—')+'</td><td><b>'+esc(x.after||'—')+'</b></td></tr>').join('')+'</table>':'<p>Номера не изменились.</p>')+
  (r.notices.length?'<div class="bad">'+list(r.notices)+'</div>':'')+
  (r.drawings.length?r.issues.length?'<p>Проверка «СП ↔ СБ», замечаний '+r.issues.length+'</p>'+list(r.issues):'<p>Проверка «СП ↔ СБ»: замечаний нет.</p>':'')+
  '<p class="muted">Номера в «Структуре» взяты из сборки и могут остаться прежними.</p><p class="muted">Резервная копия · '+esc(r.backup)+'</p>')
}
onSheet150('click',e=>{if(e.target.closest('#spApplyNumber200'))askNumber200()})
