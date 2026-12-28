// «Перв. примен.» of an object (the user's request of 2026-12-27). The card and the stamps show one value: a drawing and the
// specification keep it, the structure offers it. An edit in the card waits in the drawing like one typed on the sheet, and back.
function firstHosts200(r){return [...new Set(places88(r).map(x=>data[x.parent]?.mark?.trim()).filter(m=>m&&drawCompare(m)!==drawCompare(r.mark)))]}
// The drawings of the object itself. One that belongs to another part is left alone.
function firstRows200(r){
 return (r.docs||[]).map(k=>zones200.rows.get(k)).filter(x=>x&&!x.unread200&&!x.error&&!x.lock&&(r.docs.length===1||carries200(x.original.mark,initial[r.id]?.mark||r.mark,true)||linkedTo88(x,initial[r.id]||r)))
}
const firstSpec200=r=>r.a&&r.spw?.[0]&&firsts200.map.has(r.spw[0])?r.spw[0]:''
// {value, places:[{title, now, row|spw}], auto}: the value is what waits, then what is written, then the assembly from the structure.
function firstState200(r,typed=null){
 const rows=firstRows200(r),spw=firstSpec200(r),hosts=firstHosts200(r)
 const places=[...rows.map(row=>({title:'Чертёж',file:row.file,now:String(row.original.first||'').trim(),row})),...(spw?[{title:'Штамп СП',file:baseName77(snapshot.files[spw]||''),now:firsts200.map.get(spw)||'',spw}]:[])]
 const waits=rows.find(x=>(x.draft.first||'')!==(x.original.first||''))?.draft.first,own=places.find(p=>p.now)?.now
 const value=typed??waits??own??hosts[0]??''
 return {value,places,hosts,auto:typed==null&&waits==null&&!own&&!!hosts.length,left:places.filter(p=>p.now!==value)}
}
function firstBox200(r){
 if(r.parent==null||r.virtual46||!(r.docs?.length||r.spw?.length))return ''
 const s=firstState200(r),can=local&&inProject83(r)
 const list='firstHosts200'+ ++firstLists200
 return '<div class="firstBox200" data-uid200="'+esc(r.uid)+'">'+(can?'<input class="value105" data-firstuse200 aria-label="Перв. примен." maxlength="250" autocomplete="off" list="'+list+'" value="'+esc(s.value)+'"><datalist id="'+list+'">'+s.hosts.map(m=>'<option value="'+esc(m)+'">'+esc(data.find(x=>x.a&&x.mark===m)?.name||'')+'</option>').join('')+'</datalist>':esc(s.value||'—'))+'<div class="line"></div></div>'
}
let firstLists200=0
const firstField200=r=>{const html=firstBox200(r);return html&&'<dt>Перв. примен.</dt><dd>'+html+'</dd>'}
// The same field stands in the card and in the graph of the object, both follow the drawing.
const firstBoxes200=(uid,root=document)=>[...root.querySelectorAll('.firstBox200')].filter(b=>b.dataset.uid200===uid)
// A text typed for a specification alone has no drawing to wait in: the field itself keeps it.
function firstPaint200(r,typed=null){for(const box of firstBoxes200(r.uid)){if(typed!=null&&!firstRows200(r).length)box.typed200=typed;firstPaintBox200(box,r,typed??box.typed200??null)}}
// The drawing was changed on its sheet or in the table.
function firstAll200(){for(const uid of new Set([...document.querySelectorAll('.firstBox200')].map(b=>b.dataset.uid200))){const r=data.find(x=>x.uid===uid);if(r)firstPaint200(r)}}
function firstPaintBox200(box,r,typed){
 const input=box.querySelector('input')
 const s=firstState200(r,typed),line=box.querySelector('.line')
 if(input&&(document.activeElement!==input||typed!=null))input.value=s.value
 input?.classList.toggle('pending105',!!s.left.length&&!!s.value)
 const where=[...new Set(s.places.map(p=>p.title==='Чертёж'?'чертёж':'СП'))].join(' и ')
 const say=!s.places.length?'Чертёж ещё не прочитан':!s.left.length?(s.value?'':'Сборка в структуре не найдена'):s.auto?'Взято из структуры'+(s.hosts.length>1?' · сборок '+s.hosts.length:''):s.left.map(p=>p.title+' · '+(p.now||'пусто')).join(', ')
 line.innerHTML='<small class="grow muted">'+esc(say)+'</small>'+(input&&s.left.length&&s.value?'<button type="button" data-first200="write">Записать в '+where+'</button>':'')
}
function firstMount200(r,root=$('dlg')){
 const box=firstBoxes200(r.uid,root)[0],input=box?.querySelector('input')
 if(!box)return
 const again=()=>{if(box.isConnected)firstPaint200(r)}
 again()
 if(!local)return
 if(r.docs?.length&&!r.docs.every(k=>zones200.rows.has(k)))zonesLoad200().then(again)
 const spw=r.a&&r.spw?.[0]
 // КОМПАС may be closed: then the value of the drawing is enough.
 if(spw&&!firsts200.map.has(spw))request('/spwStamp200',{spw}).then(x=>{firsts200.map.set(spw,x.cells[25]||'');again()}).catch(()=>{})
 if(!input)return
 const put=()=>{
  const v=oneLine200(input.value);input.value=v
  for(const row of firstRows200(r))if((row.draft.first||'')!==v)zoneSet200(row,'first',v)
  firstPaint200(r,v)
 }
 input.addEventListener('change',put)
 box.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();put()}})
 box.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('[data-first200]'))firstWrite200(r,oneLine200(input.value))})
}
// Everything that will change is shown first, as anywhere in the program. The PDFs are issued by the usual writing of the drawings.
function firstWrite200(r,value){
 const left=firstState200(r,value).left,rows=left.filter(p=>p.row).map(p=>zones200.rows.get(p.row.key)||p.row),spec=left.find(p=>p.spw)
 if(!left.length||!value)return
 const table=new Set((drawingDrafts.get(snapshot.project)?.rows||[]).filter(x=>Object.keys(drawPatch(x)).length).map(x=>x.key))
 // Other edits wait in the same drawing: its own window lists them all.
 if(!spec&&rows.some(x=>table.has(x.key)||Object.keys(drawPatch(x)).some(k=>k!=='first'))){for(const x of rows)zoneSet200(x,'first',value);return zoneSave200('',rows)}
 const mine=rows.filter(x=>!table.has(x.key)&&Object.keys(drawPatch(x)).every(k=>k==='first')),later=rows.length-mine.length
 modal('Записать «Перв. примен.»','<table class="stampDiff200"><tr><th>Где</th><th>Сейчас</th><th>Станет</th></tr>'+left.filter(p=>p.spw||mine.some(x=>x.key===p.row.key)).map(p=>'<tr><td title="'+esc(p.file)+'">'+esc(p.title+' · '+baseName77(p.file))+'</td><td>'+esc(p.now||'—')+'</td><td><b>'+esc(value)+'</b></td></tr>').join('')+'</table>'+
  (later?'<p class="muted">В чертеже ждут и другие правки: запишите его на листе или в «Чертежах».</p>':'')+'<p class="muted">Сначала сохраняются резервные копии, PDF чертежа выпустится заново.</p>',()=>{setTimeout(()=>task('Записываю «Перв. примен.»…',async()=>{
   if(spec)await writeStamp200(spec.spw,{25:{from:spec.now,to:value}})
   for(const x of mine)zoneSet200(x,'first',value)
   if(mine.length)await zoneWrite200(mine.map(x=>zones200.rows.get(x.key)||x),'')
   else noteStatus('«Перв. примен.» записано в СП')
   for(const b of firstBoxes200(r.uid))delete b.typed200
   firstAll200()
   const now=data.find(x=>x.uid===r.uid);if(now&&!$('dlg').open)card105(now)
  }),0)},'Записать')
}
