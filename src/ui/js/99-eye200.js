// The eye on the row of a subassembly (the user's request of 2026-12-25): the assembly is put out. Its row stays, low and grey, its
// branch is folded and so are the assemblies inside of it, the wheel of «Просмотр» passes its sheets by, its block in «Чертежи» is folded. Only the look: the masses, the
// specification, the export and the remarks count it as before. The search still finds what is inside.
// «Объём» does not draw it either (99-solid-preview.js).
// look.eye200 = {project:{uid:1}}, 2 when its branch was folded before. A branch opened by hand stays open until the project is opened again, and choosing a row inside of it
// brings its sheets back. How many remarks and unwritten edits lie inside is said beside the eye (eyeInside200).
var eyeDone200
const eyeOff200=r=>!!r?.a&&r.parent!=null&&!!look.eye200?.[snapshot?.project]?.[r.uid]
// The eye of a part only takes it out of «Объём»: its row is dimmed, its sheets and remarks stay as they were.
const eyeLone200=r=>!!r&&!r.a&&r.parent!=null&&!!look.eye200?.[snapshot?.project]?.[r.uid]
// The assembly put out that this row belongs to.
function eyeBranch200(r){
 if(look.eye200?.[snapshot?.project])for(let p=r;p;p=data[p.parent])if(eyeOff200(p))return p
 return null
}
// The chosen row lies deeper in this assembly.
function eyeHolds200(a){
 for(let p=data[data[anchor]?.parent];p;p=data[p.parent])if(p===a)return true
 return false
}
// The wheel passes this row by: it belongs to an assembly put out, and the chosen row does not.
function eyePass200(tr){
 const a=eyeBranch200(data[+(tr.dataset.id??tr.dataset.owner42)])
 return !!a&&a!==eyeBranch200(data[anchor])
}
// Folds in this set what is out, once: opened by hand it stays open. Lit again it is as it was. deep: the assemblies inside too.
function eyeFold200(set,deep=false){
 const all=eyeDone200??=new WeakMap()
 let was=all.get(set)
 if(was?.data!==data)all.set(set,was={data,ids:new Map()})
 const off=new Set(look.eye200?.[snapshot?.project]?data.filter(r=>r.a&&(deep?eyeBranch200(r):eyeOff200(r))).map(r=>r.id):[])
 // After a new reading the set comes folded already: how the branch was before the eye is kept with the eye itself.
 const kept=look.eye200?.[snapshot?.project]
 for(const id of off)if(!was.ids.has(id)){const k=kept[data[id].uid];was.ids.set(id,set.structure||!k||set!==foldSet?set.has(id):k===2);set.add(id)}
 for(const [id,had] of was.ids)if(!off.has(id)){was.ids.delete(id);if(!had)set.delete(id)}
}
// What a folded branch hides: a number, so that a remark or an edit is not lost in it.
function eyeInside200(a){
 if(!eyeOff200(a))return ''
 const ids=new Set([a.id]);let bad=0,edits=0
 for(const r of data)if(ids.has(r.parent)){
  ids.add(r.id)
  if(issues80.has(r.id))bad++
  if(Object.keys(labels).some(k=>propertyChanged(r,initial[r.id],k)))edits++
 }
 if(!bad&&!edits)return ''
 const tip='Внутри погашенной сборки: '+[bad&&'строк с замечаниями · '+bad,edits&&'строк с незаписанными правками · '+edits].filter(Boolean).join(', ')
 return '<span class="eyeIn200'+(edits?' edits200':'')+'" title="'+tip+'">'+(edits||bad)+'</span>'
}
function eyeBadge200(r){
 if(r.parent==null||specMode||outside||buy||flat)return ''
 if(!r.a){
  // Under an assembly put out the part is not seen anyway.
  if(eyeBranch200(r))return ''
  const off=eyeLone200(r),tip=off?'Вернуть в «Объём»':'Скрыть в «Объёме»'
  return '<button type="button" class="plain iso200 eye200 eyePart200" data-eye200="'+r.id+'" aria-pressed="'+off+'" title="'+tip+'" aria-label="'+tip+'">'+icon(off?'mHide200':'mEye200')+'</button>'
 }
 // Inside of an assembly put out the eye is crossed too and brings back that assembly.
 const by=eyeBranch200(r),off=!!by,tip=!off?'Погасить сборку: свернуть, сделать серой и не листать':by===r?'Вернуть сборку':esc('Погашена вместе с '+[shortIndex(by),by.name].filter(Boolean).join(' ')+' · вернуть')
 return eyeInside200(r)+'<button type="button" class="plain iso200 eye200" data-eye200="'+(by||r).id+'" aria-pressed="'+off+'" title="'+tip+'" aria-label="'+tip+'">'+icon(off?'mHide200':'mEye200')+'</button>'
}
// The eye of one of the several chosen parts works for all of them.
function eyeParts200(r){
 const all=selected.size>1&&selected.has(r.id)?[...selected].map(id=>data[id]).filter(x=>x&&!x.a&&x.parent!=null):[r]
 return [r,...all.filter(x=>x!==r)]
}
function eyeTurn200(list,off=!eyeOff200(list[0])&&!eyeLone200(list[0])){
 const all=look.eye200??={},mine=all[snapshot.project]??={}
 for(const r of list)if(off)mine[r.uid]=foldSet.has(r.id)?2:1;else delete mine[r.uid]
 if(!Object.keys(mine).length)delete all[snapshot.project]
 savePrefs();render()
 window.dispatchEvent(new Event('eye200'))
 $('dwBody').eye200?.()
 // The strip loses or gets the sheets, the one on the screen stays.
 const s=strip190,p=s.pages[s.current]
 if(!s.box||s.box.hidden||!s.root||data[s.root.id]!==s.root)return
 stripBuild190(s.root)
 if(p&&s.current<0)stripGo190(Math.max(0,s.pages.findIndex(x=>x.key===p.key&&x.page===p.page)))
}
// The assemblies of other projects, each without those inside of it.
const eyeOuter200=()=>data.filter(r=>r.a&&outer200(r)&&!outer200(data[r.parent]))
function eyeMenu200(r){
 if(!r.a){
  if(r.parent==null||eyeBranch200(r))return []
  const list=eyeParts200(r),many=list.length>1?' · '+list.length:'',out=data.filter(eyeLone200)
  return [[(eyeLone200(r)?'Вернуть в «Объём»':'Скрыть в «Объёме»')+many,()=>eyeTurn200(list)],...(out.length>1?[['Вернуть все детали в «Объём» · '+out.length,()=>eyeTurn200(out,false)]]:[])]
 }
 const outer=eyeOuter200(),lit=outer.filter(x=>!eyeOff200(x))
 return [...(r.parent!=null?[[eyeBranch200(r)?'Вернуть сборку':'Погасить сборку',()=>eyeTurn200([eyeBranch200(r)||r])]]:[]),
  ...(outer.length?[[(lit.length?'Погасить':'Вернуть')+' внешние сборки · '+(lit.length||outer.length),()=>eyeTurn200(lit.length?lit:outer,!!lit.length)]]:[])]
}
