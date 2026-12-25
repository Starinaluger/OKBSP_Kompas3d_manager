// The position under the mouse is lit in all the views at once: a number of a leader, a row of a printed specification, a line
// of the sheet «СП», a row of a table. Nothing is chosen; a table or a sheet «СП» whose lit row is out of sight brings it to the
// middle when the mouse stays for a moment, a row in sight moves nothing. Halves that are not linked (59-link200.js) do not light each other.
const hoverAll200={key:'',wait:0,x:0,y:0,target:null}
function hoverDrawings200(){
 return [...sheetLeaves200(),...[halves190.main,pairOther190()].map(d=>d?.sbDrawing180),drawing180].filter(d=>d?.data&&d.box?.isConnected)
}
// {row of the draft: its place on the printed sheets}
function hoverPlaces200(e){
 if(e.places?.draft!==e.s.draft)e.places={draft:e.s.draft,list:[...specPairs200(e.s.draft.rows,e.sheet.rows.filter(x=>x.title===undefined))].map(([x,row])=>({row,at:specSlot200(e.sheet,x.slot),lines:x.lines||1})).filter(x=>x.at)}
 return e.places.list
}
// The components of what is under the mouse: a list of uid, or null.
function hoverUids200(target){
 const lead=target.closest('.sbLead180')
 if(lead){const d=hoverDrawings200().find(d=>d.box.contains(lead));return d?leaderHl180(lead,d).uids:null}
 const line=target.closest('[data-sprow150]')
 if(line&&session150?.links)return [...session150.links.byRow.get(line.dataset.sprow150)||[]]
 // A line of «Состав» on a card of the graph, or a card itself: its position is lit on the drawing beside.
 const kid=target.closest('[data-kid200]'),node=target.closest('.node200')
 if(kid)return data[+kid.dataset.kid200]?[data[+kid.dataset.kid200].uid]:null
 if(node){const w=[web200,$('graphPanel200')?.web200].find(w=>w?.box?.contains(node)),x=w&&cardOf200(w,node);return x?.ids?x.ids.map(id=>data[id].uid):null}
 const tr=target.closest('tr[data-id]')
 return tr&&tr.closest('#rows,#rows2,#dwBody')&&data[+tr.dataset.id]?[data[+tr.dataset.id].uid]:null
}
function hoverPaint200(uids){
 for(const el of document.querySelectorAll('.hover200'))el.classList.remove('hover200')
 for(const el of document.querySelectorAll('.hoverRows200'))el.remove()
 if(!uids.length)return
 const set=new Set(uids),hl={rows:new Set(),uids:set}
 for(const tr of document.querySelectorAll(':is(#rows,#rows2,#dwBody) tr[data-id]'))if(set.has(data[+tr.dataset.id]?.uid)&&tr.dataset.spw42===undefined)tr.classList.add('hover200')
 for(const d of hoverDrawings200()){
  const ties=ties200(d)
  for(const b of d.box.querySelectorAll('.sbLead180'))if(litBy200(ties[+b.dataset.sblead180],hl))b.classList.add('hover200')
 }
 const s=session150,box=s&&root150()
 if(s?.links&&box)for(const uid of set)for(const row of s.links.byUid.get(uid)||[])for(const el of box.querySelectorAll('.spLine150[data-sprow150="'+row.id+'"]'))el.classList.add('hover200')
 for(const st of Object.values(strips200))for(const page of st.scroll?.querySelectorAll('[data-page190]')||[]){
  const p=page.painted190&&st.pages[+page.dataset.page190],e=p&&specEntry200(p),sheet=specReady200(e)&&normSheet200(page)
  if(!sheet)continue
  const {byRow}=links150(e.s),hits=hoverPlaces200(e).filter(x=>x.at.page===p.page&&[...byRow.get(x.row.id)||[]].some(uid=>set.has(uid)))
  if(!hits.length)continue
  const over=document.createElement('div')
  over.className='zones200 hoverRows200';over.style.setProperty('--ratio200',sheet.w/sheet.h)
  over.innerHTML=hits.map(x=>'<i style="left:'+20/sheet.w*100+'%;width:'+185/sheet.w*100+'%;top:'+x.at.y/sheet.h*100+'%;height:'+8*x.lines/sheet.h*100+'%"></i>').join('')
  page.append(over)
 }
}
function hoverScroll200(){
 const from=hoverAll200.target
 for(const id of ['rows','rows2','dwBody']){
  const body=$(id),tr=body?.querySelector('tr.hover200'),panel=tr?.closest('.panel,.dwGrid')
  if(!panel?.clientHeight||!tr.offsetWidth||panel.contains(from))continue
  const top=panel.getBoundingClientRect().top+panel.clientTop,rect=tr.getBoundingClientRect()
  if(rect.top<top+tr.closest('table').tHead.getBoundingClientRect().height-1||rect.bottom>top+panel.clientHeight+1)centerRow200(tr)
 }
 const line=document.querySelector('.spLine150.hover200')
 let box=line?.parentElement
 while(box&&!(box.scrollHeight>box.clientHeight+4&&/auto|scroll/.test(getComputedStyle(box).overflowY)))box=box.parentElement
 if(!box||box===document.documentElement||box===document.body||box.contains(from))return
 const a=box.getBoundingClientRect(),b=line.getBoundingClientRect()
 if(b.height&&(b.top<a.top||b.bottom>a.bottom))box.scrollTop+=Math.round((b.top+b.bottom-a.top-a.bottom)/2)
}
function hoverNow200(){
 hoverAll200.wait=0
 if(!snapshot?.project)return
 const {target:t,x,y}=hoverAll200,place=t?.isConnected?placeAt200(t,x,y):null
 placeShow200(place);picHover200(t?.isConnected?t:null,x,y)
 const line=t?.closest('[data-sprow150]'),s=session150,row=line&&s?.draft.rows.find(r=>r.id===line.dataset.sprow150)
 specDocHover200(place?.doc||(row?.section===5?sheetDocRef200(s,row,line):null))
 const uids=t?.isConnected&&!apart200()?place?.uids||hoverUids200(t)||[]:[],key=uids.join('|')
 // A table drawn anew has lost the light.
 const lit=()=>!!document.querySelector('.hover200,.hoverRows200')
 if(key===hoverAll200.key&&(!hoverAll200.lit||lit()))return
 hoverAll200.key=key;hoverPaint200(uids);hoverAll200.lit=lit()
 clearTimeout(hoverAll200.later)
 if(uids.length)hoverAll200.later=setTimeout(hoverScroll200,150)
}
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||e.buttons)return
 Object.assign(hoverAll200,{target:e.target.closest?e.target:null,x:e.clientX,y:e.clientY})
 hoverAll200.wait||=requestAnimationFrame(hoverNow200)
},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>{hoverAll200.target=null;hoverAll200.wait||=requestAnimationFrame(hoverNow200)})
