// The position under the mouse is lit in all the views at once: a number of a leader, a row of a printed specification, a line
// of the sheet «СП», a row of a table. Only the light: nothing is chosen, scrolled or read from КОМПАС, and it goes with the
// mouse. Halves that are not linked (59-link200.js) do not light each other.
const hoverAll200={key:'',wait:0,x:0,y:0,target:null}
function hoverDrawings200(){
 return [...strip190.leaves?.values()||[],...[halves190.main,pairOther190()].map(d=>d?.sbDrawing180),drawing180].filter(d=>d?.data&&d.box?.isConnected)
}
// {row of the draft: its place on the printed sheets}
function hoverPlaces200(e){
 if(e.places?.draft!==e.s.draft)e.places={draft:e.s.draft,list:[...specPairs200(e.s.draft.rows,e.sheet.rows.filter(x=>x.title===undefined))].map(([x,row])=>({row,at:specSlot200(e.sheet,x.slot),lines:x.lines||1})).filter(x=>x.at)}
 return e.places.list
}
// The components of what is under the mouse: a list of uid, or null.
function hoverUids200(target,y){
 const lead=target.closest('.sbLead180')
 if(lead){const d=hoverDrawings200().find(d=>d.box.contains(lead));return d?leaderHl180(lead,d).uids:null}
 const page=target.closest('[data-page190]')
 if(page){
  const p=strip190.pages[+page.dataset.page190],e=specEntry200(p),sheet=e&&normSheet200(page)
  if(!sheet)return null
  if(!e.state)specLoad200(e)
  if(e.state!=='ready')return null
  // The sheet is fitted into its page, so its height is found from the proportions.
  const box=page.querySelector('.sheet190').getBoundingClientRect(),high=Math.min(box.height,box.width*sheet.h/sheet.w),mm=(y-box.top-(box.height-high)/2)/high*sheet.h
  const hit=hoverPlaces200(e).find(x=>x.at.page===p.page&&mm>=x.at.y&&mm<x.at.y+8*x.lines)
  return hit?[...links150(e.s).byRow.get(hit.row.id)||[]]:null
 }
 const line=target.closest('[data-sprow150]')
 if(line&&session150?.links)return [...session150.links.byRow.get(line.dataset.sprow150)||[]]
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
 for(const page of strip190.scroll?.querySelectorAll('[data-page190]')||[]){
  const p=page.painted190&&strip190.pages[+page.dataset.page190],e=p&&specEntry200(p),sheet=e?.state==='ready'&&normSheet200(page)
  if(!sheet)continue
  const {byRow}=links150(e.s),hits=hoverPlaces200(e).filter(x=>x.at.page===p.page&&[...byRow.get(x.row.id)||[]].some(uid=>set.has(uid)))
  if(!hits.length)continue
  const over=document.createElement('div')
  over.className='zones200 hoverRows200';over.style.setProperty('--ratio200',sheet.w/sheet.h)
  over.innerHTML=hits.map(x=>'<i style="left:'+20/sheet.w*100+'%;width:'+185/sheet.w*100+'%;top:'+x.at.y/sheet.h*100+'%;height:'+8*x.lines/sheet.h*100+'%"></i>').join('')
  page.append(over)
 }
}
function hoverNow200(){
 hoverAll200.wait=0
 if(!snapshot?.project)return
 const t=hoverAll200.target,uids=t?.isConnected&&!apart200()?hoverUids200(t,hoverAll200.y)||[]:[],key=uids.join('|')
 if(key===hoverAll200.key)return
 hoverAll200.key=key;hoverPaint200(uids)
}
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||e.buttons)return
 Object.assign(hoverAll200,{target:e.target.closest?e.target:null,y:e.clientY})
 hoverAll200.wait||=requestAnimationFrame(hoverNow200)
},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>{hoverAll200.target=null;hoverAll200.wait||=requestAnimationFrame(hoverNow200)})
