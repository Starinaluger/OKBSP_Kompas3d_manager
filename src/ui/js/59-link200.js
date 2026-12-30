// 🔗 between the halves (docs/MAP-PANELS.md, section 7: 6). Linked, one choice leads both halves. Unlinked, each half with
// a picture, a sheet, a drawing or the strip keeps its own row (dock.own200) and its own assembly in the header, the table
// goes by itself. Ctrl+click on a line of the sheet or on a leader leads the other half once.
// Not kept after a restart: a half that stands still for no visible reason would look broken.
let linkOff200=false,once200=false,ctrl200=false
document.addEventListener('click',e=>{ctrl200=e.ctrlKey},true)
// The walk over the remarks (58-place200.js) and «Просмотр» (F) lead the halves themselves.
function apart200(){return linkOff200&&!once200&&!place200&&!!look.dock36&&!document.body.dataset.view190&&!twoStrips200()}
function ownKey200(tr){
 const r=data[+(tr?.dataset.owner42??tr?.dataset.id)]
 return r?{uid:r.uid,spw:tr.dataset.spw42||''}:null
}
function ownRow200(key){
 const r=key&&data.find(x=>x.uid===key.uid)
 if(!r)return null
 return key.spw&&$('rows').querySelector('tr[data-spw42="'+key.spw+'"]')||$('rows').querySelector('tr[data-id="'+r.id+'"]')||{dataset:{id:String(r.id)}}
}
// showDock36 asks which row a half shows: null is the row it was given, false is «stands as it is».
function heldRow200(dock,tr,force){
 if(!apart200()||!halves190||dock!==halves190.main&&dock!==halves190.dock2)return null
 const turn=halves190.turn200,sign=dock.view190+'|'+snapshot.stamp,own=turn===true||turn===dock?null:ownRow200(dock.own200)
 if(!own){dock.own200=ownKey200(tr);dock.ownShown200=sign;return null}
 if(!force&&dock.ownShown200===sign)return false
 dock.ownShown200=sign
 return own
}
function turn200(dock,r){
 const tr=$('rows').querySelector('tr[data-id="'+r.id+'"]')||{dataset:{id:String(r.id)}}
 halves190.turn200=dock;halves190.still200=true
 try{showDock36($('rows'),tr,true,dock)}finally{halves190.turn200=null;halves190.still200=false}
 syncHalves190()
}
function takeOwn200(r){if(linkOff200)for(const d of [halves190.main,halves190.dock2])d.own200={uid:r.uid,spw:''}}
// The assembly chosen in the header of one half. True when it is done here.
function chooseOwn200(which,view,id){
 if(!apart200())return false
 const r=id===''?null:data[+id]
 if(view==='dw'){setDraw200(r);syncHalves190();return true}
 if(!halfModes190[view])return false
 const dock=halfDock190(which)
 if(view==='strip'){strip190.all200=!r;strip190.lastStrip=null;strip190.sign=''}
 if(dock)turn200(dock,r||data[root.id])
 return true
}
// The wheel over the picture or the drawing of an unlinked half goes over the rows without the table.
function ownWheel200(dock,steps,fits=()=>true){
 if(!apart200()||dock!==halves190.main&&dock!==halves190.dock2)return false
 const list=data.filter(r=>r.parent!=null&&!r.excluded&&fits(r)||r.parent==null&&fits(r)),at=list.findIndex(r=>r.uid===dock.own200?.uid)
 const next=list[Math.max(0,Math.min(list.length-1,(at<0?0:at)+steps))]
 if(next&&next.uid!==dock.own200?.uid)turn200(dock,next)
 return true
}
// A component chosen on the sheet or on the drawing of an unlinked half: it lights up there and nowhere else.
function lightOwn200(row){
 const dock=halfDock190(halves190.active),d=dock?.sbDrawing180
 if(dock?.view190==='sheet'){const hl=componentHl150(row);if(hl)highlight150(hl.rows,hl.uids)}
 else if(d){
  let item=row
  while(item&&item.parent!==d.assembly.id)item=data[item.parent]
  d.hl=d.selected=item?{rows:new Set(),uids:new Set([item.uid])}:null
  paintLeaders180(d)
 }
 noteStatus([code190(row,look.decimal60),row.name].filter(Boolean).join(' · ')+' · половины не связаны, Ctrl+щелчок покажет в соседней')
}
function leadOnce200(row){
 const from=halfDock190(halves190.active),quiet=strip190.quiet
 once200=true
 if(strip190.dock===from)strip190.quiet=true
 try{selectInTree180(row)}finally{once200=false;strip190.quiet=quiet}
 for(const dock of [halves190.main,pairOther190()])if(dock&&dock!==from&&dock.view190!=='panel')turn200(dock,row)
}
function paintLink200(){
 const b=halves190.mid.querySelector('.link190'),v=halfViews190(),strips=twoStrips200(),two=!!look.dock36&&v.main==='tree2'||strips
 b.disabled=two;b.setAttribute('aria-pressed',String(!linkOff200))
 b.title=strips?'У двух «Просмотров» лист, сборка и поиск и так свои':two?'У двух «Структур» сборка, поиск и чипсы и так свои':linkOff200?'Половины не связаны: соседняя стоит на месте. Нажмите, чтобы связать · Ctrl+щелчок по строке СП или выноске переводит соседнюю один раз':'Половины связаны: выбор в одной виден в другой. Нажмите, чтобы соседняя стояла на месте'
 b.setAttribute('aria-label',linkOff200?'Связать половины':'Отвязать половины')
}
halves190.mid.querySelector('.link190').disabled=false
halves190.mid.querySelector('.link190').onclick=()=>setLink200(!linkOff200)
function setLink200(off){
 linkOff200=off
 for(const dock of [halves190.main,halves190.dock2]){
  dock.own200=linkOff200?ownKey200(dock.row45):null
  dock.ownShown200=dock.view190+'|'+snapshot?.stamp
 }
 paintLink200()
 syncFinds200()
 if(linkOff200)noteStatus('Половины не связаны: соседняя стоит на месте')
 else{
  noteStatus('Половины связаны')
  const r=anchor!=null?data[anchor]:null
  if(r&&look.dock36){selectInTree180(r);showDock36($('rows'),$('rows').querySelector('tr[data-id="'+r.id+'"]')||{dataset:{id:String(r.id)}},true)}
 }
}
paintLink200()
