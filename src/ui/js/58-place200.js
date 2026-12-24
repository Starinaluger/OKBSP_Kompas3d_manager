// From a remark «СП ↔ СБ» to its place: the line of the sheet and the leader of the assembly drawing. The answer of the check
// names them in evidence: {lines:[{section,pos,mark,name}], leads:[id of the leader], shown} (18-sb-check.py, 18-spec-origin.py).
// A bar over the halves walks through the remarks; «×» gives the halves back as they were.
let place200=null
const placeBar200=document.createElement('div')
placeBar200.id='placeBar200';placeBar200.hidden=true
// Under the halves: the buttons above them keep their places when it comes and goes.
halves190.split.after(placeBar200)
const onDrawing200=new Set(['sheet_extra','sheet','lead_orphan','lead_unknown','lead_pos','lead_mixed','lead_manual','lead_twice','ghost','free','twice','partial'])

function openPlace200(owner,list,at,drawings=[],back=null){
 if(!owner||data[owner.id]!==owner||!halves190)return
 const was=place200?.view===snapshot?place200.was:{views:structuredClone(halfViews190()),swap:!!look.swap190,dock:!!look.dock36}
 leaveSpot200()
 place200={owner,list,at,drawings,back,was,view:snapshot}
 stepPlace200(0)
}
function stepPlace200(step){
 const p=place200
 if(!p)return
 if(p.view!==snapshot||data[p.owner.id]!==p.owner)return closePlace200(false)
 p.at=(p.at+step+p.list.length)%p.list.length
 const x=p.list[p.at],e=x.evidence||{}
 p.lines=e.lines||[];p.leads=e.leads||[]
 p.sb=onDrawing200.has(x.kind)&&dockDocuments134(p.owner).interactive
 p.sheet=p.draw=true;p.note='';p.drawNote=''
 if(drawingsOpen)drawingMode(false)
 if(inFolder111())folderMode111(false)
 if(document.body.dataset.max190)maximize190(document.body.dataset.max190)
 // A remark about a leader needs both: what is on the drawing and what the specification says.
 const shown=()=>look.dock36?Object.values(halfViews190()):[]
 // Both halves are laid out once for the whole walk: if any of its remarks needs the drawing, it stands there from the first one.
 if(p.sb||dockDocuments134(p.owner).interactive&&p.list.some(v=>onDrawing200.has(v.kind))){
  if(!shown().includes('sb'))chooseView190(halfViews190().main==='sp'&&look.dock36?'other':'main','sb')
  if(!shown().includes('sp'))chooseView190(halfViews190().main==='sb'?'other':'main','sp')
 }else if(!shown().includes('sp'))chooseView190('main','sp')
 p.set=JSON.stringify([halfViews190(),!!look.swap190])
 handOnSheet200=false
 const part=placePart200(p)
 selectInTree180(part||p.owner)
 pairShowPlace200(part||p.owner)
 paintPlace200();showOnSheet200();showOnDrawing200()
}
// Both halves stand on the assembly of the remark, whatever row was chosen before.
function pairShowPlace200(row){
 const tr=$('rows').querySelector('tr[data-id="'+row.id+'"]')||{dataset:{id:String(row.id)}},a=place200.owner
 const own=row===a?tr:$('rows').querySelector('tr[data-id="'+a.id+'"]')||{dataset:{id:String(a.id)}}
 halves190.still200=true
 try{
  for(const dock of [halves190.main,pairOther190()])if(dock&&['sheet','interactive'].includes(dock.view190)){
   showDock36($('rows'),own,true,dock)
   if(row!==a)showDock36($('rows'),row.a?own:tr,true,dock)
  }
 }finally{halves190.still200=false}
 syncHalves190()
}
const sameText200=(a,b)=>!!bare200(a)&&bare200(a)===bare200(b)
// The line of the check → the component of the assembly. The position alone is no proof: it may be the very thing that is wrong.
function placePart200(p){
 const kids=data.filter(r=>r.parent===p.owner.id&&!r.excluded),first=s=>plain150(s||'').split('\n')[0]
 for(const x of p.lines){
  const hit=kids.find(r=>sameText200(r.mark,x.mark)&&(sameText200(r.name,x.name)||sameText200(first(r.name),x.name)))||
   kids.find(r=>!bare200(r.mark)&&!bare200(x.mark)&&(sameText200(r.name,x.name)||x.pos&&String(r.pos130||'')===x.pos))||(x.mark?kids.find(r=>sameText200(r.mark,x.mark)):null)
  if(hit)return hit
 }
 return null
}
// The rows of the sheet an issue stands for. The name may be its first line only (spec_columns190).
function placeRows200(p,s){
 const out=[],first=r=>String(r.name||'').split('\n')[0]
 for(const x of p.lines){
  const near=s.draft.rows.filter(r=>!x.section||r.section===x.section),named=r=>sameText200(r.name,x.name)||sameText200(first(r),x.name)
  const hit=near.find(r=>x.pos&&r.position===x.pos&&named(r))||near.find(r=>bare200(r.mark)===bare200(x.mark)&&named(r))||near.find(r=>sameText200(r.mark,x.mark))
  if(hit&&!out.includes(hit.id))out.push(hit.id)
 }
 // A check that gives the number alone («Проверить СП ↔ СБ» in the menu of the row).
 const pos=p.list[p.at].pos
 if(!p.lines.length&&pos&&!p.leads.length)for(const r of s.draft.rows)if(r.position===pos)out.push(r.id)
 return out
}
// Called again when the sheet is drawn anew: at first it is built from the assembly, a moment later comes the print of the SPW.
function showOnSheet200(){
 const p=place200,s=session150
 if(!p?.sheet||!s?.links||s.assembly!==p.owner||!$('spSheets150'))return
 const ids=placeRows200(p,s),ready=s.printState&&s.printState!=='wait'
 for(const el of root150().querySelectorAll('.placeRow200'))el.classList.remove('placeRow200')
 for(const id of ids)for(const el of root150().querySelectorAll('[data-sprow150="'+id+'"]'))el.classList.add('placeRow200')
 if(ids.length)sheetSee200(root150().querySelector('.spLine150.placeRow200,.placeRow200'))
 const x=p.list[p.at]
 p.note=!ready?'':ids.length?'':p.lines.length?x.kind==='asm_missing'?'На листе этой строки нет: её можно добавить кнопкой «Добавить недостающие»':'На нашем листе этой строки нет':''
 paintPlace200()
}
function placeDock200(){return [halves190.main,pairOther190()].map(d=>d?.sbDrawing180).find(d=>d&&d.assembly===place200?.owner)}
function leaveSpot200(){
 for(const el of document.querySelectorAll('.spot200'))el.remove()
 for(const el of document.querySelectorAll('.placeRow200'))el.classList.remove('placeRow200')
}
// The mark over the leader. It is a thing of its own, so a number that was not found on the PDF still has its place
// by the start of the shelf (x, top in millimetres).
function showOnDrawing200(){
 const p=place200
 for(const el of document.querySelectorAll('.spot200'))el.remove()
 if(!p?.sb||!p.draw)return
 const d=placeDock200(),x=p.list[p.at]
 if(!d?.data)return
 const mine=p.drawings.find(f=>f.file===d.data.name),list=d.data.leaders
 p.drawNote=x.doc&&/\.cdw$/i.test(x.doc)&&x.doc!==d.data.name?'Замечание к другому чертежу: '+x.doc:mine?.version&&mine.version!==d.data.version?'Чертёж изменился после проверки: проверьте СП ещё раз':''
 // The ids of the leaders are true for the version that was checked only.
 let hits=p.drawNote?[]:list.filter(l=>p.leads.includes(l.lead)&&(!x.evidence?.shown||p.leads.length>1||l.pos===x.evidence.shown))
 if(!hits.length&&!p.drawNote)hits=list.filter(l=>p.leads.includes(l.lead))
 if(!p.leads.length&&!p.drawNote&&x.pos&&['ghost','free','twice'].includes(x.kind))hits=list.filter(l=>l.pos===x.pos&&(x.kind!=='free'||!l.linked))
 // Another sheet of the drawing: it comes in place, and the mark is set when its numbers are there (placeDrawn200).
 const far=d.page&&hits.length&&!hits.some(l=>d.data.sheets[l.page||0]===d.sheet)?hits[0].page||0:-1
 if(far>=0&&inStrip200(2,()=>{const i=strip190.pages.findIndex(q=>q.r===d.assembly&&q.page===far);if(i<0||i===strip190.current)return false;stripGo190(i);return true}))return paintPlace200()
 let near=null
 for(const l of hits){
  const n=l.page||0,sheet=d.data.sheets[n],page=d.box.querySelector('[data-sheet200="'+n+'"]')
  if(!page||!l.box&&l.top==null)continue
  const cx=l.box?(l.box[0]+l.box[2])/2:l.x,cy=l.box?(l.box[1]+l.box[3])/2:l.top
  const el=document.createElement('i')
  el.className='spot200 '+(x.level==='error'?'bad':'');el.style.left=cx/sheet.width*100+'%';el.style.top=cy/sheet.height*100+'%'
  page.append(el);near??={el,l}
 }
 if(near){
  // On the whole sheet of A1 a number is a few points high: the drawing comes nearer once, ⇔ over it shows the sheet again.
  if(strips200[2].zoom===1&&near.l.box&&d.box.clientWidth>24){
   const high=(near.l.box[3]-near.l.box[1])/d.sheet.height*d.box.querySelector('.leaf190').clientHeight
   if(high<13){p.near200=true;inStrip200(2,()=>stripZoom190(Math.min(4,13/Math.max(1,high))))}
  }
  near.el.scrollIntoView({block:'center',inline:'center'})
 }else if(!p.drawNote&&(p.leads.length||['ghost','free','twice'].includes(x.kind)))p.drawNote='На листе это место не найдено'
 paintPlace200()
}
function placeDrawn200(d){if(place200&&d===placeDock200())showOnDrawing200()}
function paintPlace200(){
 const p=place200
 placeBar200.hidden=!p;halves190.split.classList.toggle('placing200',!!p)
 if(!p)return
 const x=p.list[p.at],level=x.level||'warn'
 if(!placeBar200.firstChild)placeBar200.innerHTML='<button type="button" data-place200="-1" title="Предыдущее замечание" aria-label="Предыдущее замечание">‹</button><button type="button" data-place200="1" title="Следующее замечание" aria-label="Следующее замечание">›</button><b></b>'+
  '<span class="placeText200"><span></span><small class="muted"></small></span><button type="button" data-place200="list">К списку</button><button type="button" data-place200="close" title="Закрыть и вернуть прежние половины" aria-label="Закрыть">×</button>'
 text130(placeBar200.querySelector('b'),(p.at+1)+' из '+p.list.length)
 const text=placeBar200.querySelector('.placeText200>span')
 text.className='lv181-'+level;text130(text,(specLevels181[level]||'Проверить')+' · '+x.text);text.title=x.text
 text130(placeBar200.querySelector('small'),[p.note,p.drawNote].filter(Boolean).join(' · '))
 for(const b of placeBar200.querySelectorAll('[data-place200="1"],[data-place200="-1"]'))b.disabled=p.list.length<2
 placeBar200.querySelector('[data-place200=list]').hidden=!p.back
}
function closePlace200(restore=true){
 const p=place200
 if(!p)return
 place200=null;placeBar200.hidden=true;halves190.split.classList.remove('placing200');leaveSpot200()
 if(p.near200&&strips200[2].sb&&strips200[2].zoom>1)inStrip200(2,()=>{stripZoom190(1/strip190.zoom);stripGo190(strip190.current)})
 // The halves the person has changed meanwhile stay as they are.
 if(!restore||p.view!==snapshot||p.set!==JSON.stringify([halfViews190(),!!look.swap190]))return
 const old=shownViews200()
 if(p.was.swap!==!!look.swap190)mirrorShare200()
 look.halfViews190=p.was.views;look.dock36=p.was.dock
 if(p.was.swap)look.swap190=true;else delete look.swap190
 savePrefs();gridSide38();syncToolbars55?.()
 halves190.main.hidden=!p.was.dock
 layoutHalves190();moveViews200(old)
 if(p.was.views.main==='tree2')render()
 requestAnimationFrame(()=>{pairShow190();scheduleTT?.()})
}
placeBar200.onclick=e=>{
 const k=e.target.closest('[data-place200]')?.dataset.place200
 if(k==='close')closePlace200()
 else if(k==='list')place200.back()
 else if(k)stepPlace200(+k)
}
// The remarks of one specification that are walked through: errors and warnings, or all of them when a quiet one is pressed.
function goRemark200(key,i){
 const x=specChecks181.get(key),owner=specList181().get(key),hit=x?.issues?.[i]
 if(!hit||!owner)return
 const loud=v=>v.level==='error'||v.level==='warn',list=x.issues.filter(v=>v===hit||!sbOff190(owner,v)&&(!loud(hit)||loud(v)))
 $('dlg').close()
 openPlace200(owner,list,list.indexOf(hit),x.drawings,showRemarks181)
}
