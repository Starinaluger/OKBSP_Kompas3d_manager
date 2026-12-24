// The printed sheets of the specifications in the strip: the same remarks as on the sheet «СП» (54-spec-issues200.js), laid over
// the PDF. The places come from the text of that very PDF (POST /spwSheet200 with pdf), so an old print is marked where it says it.
// The title block is compared with the assembly here: КОМПАС does not write it from the model.
const specCols200={format:[20,6],zone:[26,6],position:[32,8],mark:[40,70],name:[110,63],quantity:[173,10],note:[183,22]}
const specStamp200={2:['Обозначение',85,252,120,15],1:['Наименование',85,267,70,25],25:['Перв. примен.',5,5,15,60],1500:['Код проекта',5,125,15,22]}
// The specification of a page: its own page, or a PDF of a specification that stands among the drawings of the assembly.
function specPage200(p){
 // The picture came from the SPW itself: its rows are read there too.
 if(p?.file200&&p.spec)return {key:p.spw,spw:p.spw,r:p.r}
 const spw=p?.pdf&&(p.spw||p.r?.spw?.[0]&&normSpec200(p)&&p.r.spw[0])
 return spw?{key:p.key,spw,r:p.r}:null
}
function specEntry200(p){
 const q=specPage200(p)
 if(!q)return null
 const z=zones200,sign=snapshot.stamp+'|'+(p.file200||pdfVersion200(q.key))
 z.specs??=new Map()
 let e=z.specs.get(q.key)
 if(e?.sign!==sign||data[e.r.id]!==e.r){e={...q,sign,state:'',error:''};z.specs.set(q.key,e)}
 return e
}
// quiet: КОМПАС opens only the SPW, for reading; a closed assembly stays closed, then the comparison with it is offered by the sheet «СП».
async function specLoad200(e){
 if(!e||e.state||!local)return
 e.state='wait';zoneBar200()
 try{
  const sheet=await request('/spwSheet200',e.key===e.spw?{key:e.spw}:{key:e.spw,pdf:e.key})
  if(sheet.state!=='ready')throw Error('PDF не прочитан')
  e.sheet=sheet
  const s=e.s=draft150(e.r)
  if(!s.form)await print200(s)
  s.links=links150(s)
  await loadIssues200(s,0,true)
  e.state='ready'
 }catch(error){e.state='error';e.error=error.message}
 if(zones200.specs.get(e.key)===e)zonesPaint200()
}
// {printed row: row of the draft}, by the position and the name, then by either text alone.
function specPairs200(rows,list){
 const out=new Map(),free=new Set(rows),eq=(a,b)=>!!bare200(a)&&bare200(a)===bare200(b),pos=(x,r)=>!!x.position&&x.position===r.position
 for(const fits of [(x,r)=>pos(x,r)&&eq(x.name,r.name),(x,r)=>eq(x.mark,r.mark)&&eq(x.name,r.name),(x,r)=>eq(x.mark,r.mark),(x,r)=>eq(x.name,r.name)&&!bare200(x.mark)&&!bare200(r.mark)])for(const x of list){
  if(out.has(x))continue
  const r=[...free].find(r=>r.section===x.section&&fits(x,r))
  if(r){out.set(x,r);free.delete(r)}
 }
 return out
}
// Every table page holds the rows from its first slot: 29 on the first sheet, 32 on the next ones.
function specSlot200(sheet,slot){
 let from=0
 for(const [page,x] of sheet.pages.entries()){
  if(!x.spec)continue
  const n=page?32:29
  if(slot<from+n)return {page,y:20+(slot-from)*8}
  from+=n
 }
 return null
}
function specIssues200(p){return specIssuesOf200(specEntry200(p))}
function specIssuesOf200(e){
 if(!e||!e.sheet||!e.s)return []
 const {s,sheet,r}=e,out=[],list=listIssues200(s),printed=new Map([...specPairs200(s.draft.rows,sheet.rows.filter(x=>x.title===undefined))].map(([x,row])=>[row.id,x]))
 const add=(k,level,title,text,place,more={})=>out.push({k,level,title,text,...place,...more})
 list.forEach((x,i)=>{
  const title='Поз. '+(x.pos||'—')+' · '+(x.title||(x.format?x.found.length?'старая ссылка на чертёж':'чертёж потерян':'нет формата')),field=specCols200[x.field]?x.field:'format',rows=x.rows.map(row=>printed.get(row.id)).filter(Boolean)
  const places=rows.map(row=>{const at=specSlot200(sheet,row.slot),[left,width]=specCols200[field];return at&&{page:at.page,box:[left,at.y,width,8*Math.min(row.lines||1,Math.max(1,Math.floor((277-at.y)/8)))]}}).filter(Boolean)
  add('row:'+i,x.level==='bad'?'bad':'warn',title,x.text,places[0]||{page:null},{uid:x.uid,rows:x.rows,again:places.slice(1),sign:x.sign,label:x.label,link:!!x.kind&&x.kind!=='src',tie:x.tie,found:x.found})
 })
 if(!unchecked113(r)){
  const st=e.live?{mark:stampValue200(s,'2'),name:stampValue200(s,'1')}:sheet.stamp,cell=k=>String(e.live?stampValue200(s,String(k)):st.fields[k]?.text||'').trim(),own=(k,level,text)=>{const [name,...box]=specStamp200[k],sign='stamp|'+k+'|'+(k<3?text:cell(k));if(!skipOn200(e.spw,sign))add('stamp:'+k,level,name,text,{page:0,box},{sign,label:name+' · '+text})}
  for(const [k,field,now] of [[2,'mark',st.mark],[1,'name',st.name]]){
   if(off130('dw:'+field))continue
   if(!bare200(now))own(k,'bad','не заполнено')
   else if(bare200(r[field])&&bare200(now)!==bare200(r[field]))own(k,'bad','в СП «'+now+'», в сборке «'+r[field]+'»')
  }
  if(!off130('dw:first')&&!cell(25))own(25,'warn','не заполнено')
  if(!off130('dw:code')){
   const codes=zoneCodes200(),code=cell(1500),read=[...zones200.rows.values()].filter(zoneRead200).length,sum=codes.reduce((n,x)=>n+x[1],0)
   if(!code){if(sum&&sum*2>=read)own(1500,'warn','не вписан, в чертежах чаще «'+codes[0][0]+'»')}
   else{const like=codes.find(x=>x[0]!==code&&bare200(x[0])===bare200(code));if(like&&!codes.some(x=>x[0]===code))own(1500,'warn','в чертежах пишут «'+like[0]+'»')}
  }
 }
 return out
}
// What the printed table says is not what the SPW says now.
function specOld200(e){
 if(!e?.sheet||!e.s?.form)return false
 const face=x=>JSON.stringify(x.rows.map(r=>[r.title,r.position,r.mark,r.name,r.quantity,r.format,r.note].map(v=>bare200(v||''))))
 return face(e.sheet)!==face(e.s.form)
}
function specZones200(p,h){
 return specIssues200(p).flatMap(x=>[x,...(x.again||[]).map(a=>({...x,...a}))]).filter(x=>x.box&&x.page===p.page).map(x=>[x,...x.box])
}
// The row in «Структура», and a small window. A lost drawing is put right in «Связи» (75-links200.js), the rest on the sheet «СП».
function specOpen200(p,k,from){
 const e=specEntry200(p),x=specIssues200(p).find(x=>x.k===k)
 zoneClose200()
 if(!x)return
 const row=data.find(r=>r.uid===x.uid)
 if(row&&!window.apart200?.()){
  // The strip stays on its sheet, whatever row is chosen.
  const st=strip190,at=st.current
  st.quiet=true;st.lastStrip=row.id
  try{selectInTree180(row)}finally{st.quiet=false}
  if(st.current!==at)stripGo190(at)
 }
 const pop=zones200.pop=document.createElement('div')
 pop.className='zonePop200';pop.setAttribute('role','dialog');pop.setAttribute('aria-label',x.title)
 pop.innerHTML='<b>'+esc(x.title)+'</b><small class="'+x.level+'">'+esc(x.text)+'</small><div class="line"><button type="button" class="primary">'+(x.tie?'Брать из модели…':x.link&&row?specFix200(x):'Исправить на листе СП')+'</button></div>'
 document.body.append(pop);zonePlace200(pop,from)
 pop.querySelector('button').onclick=()=>{zoneClose200();x.tie?tieAsk200(x.tie.uids,x.tie.k):x.link&&row?links200(row,{owner:e.r,attach:true}):specGo200(e,x)}
 pop.onkeydown=ev=>{ev.stopPropagation();if(ev.key==='Escape'){ev.preventDefault();zoneClose200()}}
 pop.querySelector('button').focus()
}
function specFix200(x){return x.found.length?/\.spw$/i.test(x.found[0].name)?'Подключить СП…':'Подключить чертёж…':'Выбрать файл…'}
async function specGo200(e,x){
 // The sheet is edited in place, on «SPW» of the same strip (76-spec-live200.js).
 if(strip190.box&&!strip190.box.hidden&&!strip190.model){
  const st=strip190,at=st.pages.findIndex(p=>livePage200(p)?.spw===e.spw)
  if(at>=0){
   if(livePage200(st.pages[st.current])?.spw!==e.spw)stripGo190(at)
   return liveOpen200(()=>liveIssue200(x))
  }
 }
 if(document.body.dataset.view190)view190Toggle(false)
 // The strip stays, the sheet opens in the other half.
 if(halfViews190().main==='strip'){
  selectInTree180(e.r)
  if(halfViews190().other!=='sp')chooseView190('other','sp')
 }else showDoc200(e.r,'spw')
 for(let i=0;i<50&&!(session150?.assembly===e.r&&session150.shownIssues&&$('spSheets150'));i++)await new Promise(r=>setTimeout(r,100))
 const s=session150
 if(s?.assembly!==e.r||!x.rows)return
 const at=(s.shownIssues||[]).findIndex(y=>y.title===x.title.split(' · ').slice(1).join(' · ')&&y.uid===x.uid||y.rows.some(r=>x.rows.some(q=>q.id===r.id))&&y.text===x.text)
 if(at>=0){s.issueAt=at;paintIssues200()}
 highlight150(x.rows.map(r=>r.id),[x.uid],'sheet')
}
