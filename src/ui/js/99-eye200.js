// The eye on the row of a subassembly (the user's request of 2026-12-25): the assembly is put out. Its row stays, low and grey, its
// branch is folded, the wheel of «Просмотр» passes its sheets by, its block in «Чертежи» is folded. Only the look: the masses, the
// specification, the export and the remarks count it as before. The search still finds what is inside.
// look.eye200 = {project:{uid:1}}. A branch opened by hand stays open, and choosing a row inside of it brings its sheets back.
var eyeDone200
const eyeOff200=r=>!!r?.a&&r.parent!=null&&!!look.eye200?.[snapshot?.project]?.[r.uid]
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
 for(const id of off)if(!was.ids.has(id)){was.ids.set(id,set.has(id));set.add(id)}
 for(const [id,had] of was.ids)if(!off.has(id)){was.ids.delete(id);if(!had)set.delete(id)}
}
function eyeBadge200(r){
 if(!r.a||r.parent==null||specMode||outside||buy||flat)return ''
 // Inside of an assembly put out the eye is crossed too and brings back that assembly.
 const by=eyeBranch200(r),off=!!by,tip=!off?'Погасить сборку: свернуть, сделать серой и не листать':by===r?'Вернуть сборку':esc('Погашена вместе с '+[shortIndex(by),by.name].filter(Boolean).join(' ')+' · вернуть')
 return '<button type="button" class="plain iso200 eye200" data-eye200="'+(by||r).id+'" aria-pressed="'+off+'" title="'+tip+'" aria-label="'+tip+'">'+icon(off?'mHide200':'mEye200')+'</button>'
}
function eyeTurn200(list,off=!eyeOff200(list[0])){
 const all=look.eye200??={},mine=all[snapshot.project]??={}
 for(const r of list)if(off)mine[r.uid]=1;else delete mine[r.uid]
 if(!Object.keys(mine).length)delete all[snapshot.project]
 savePrefs();render()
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
 const outer=eyeOuter200(),lit=outer.filter(x=>!eyeOff200(x))
 return [...(r.parent!=null?[[eyeBranch200(r)?'Вернуть сборку':'Погасить сборку',()=>eyeTurn200([eyeBranch200(r)||r])]]:[]),
  ...(outer.length?[[(lit.length?'Погасить':'Вернуть')+' внешние сборки · '+(lit.length||outer.length),()=>eyeTurn200(lit.length?lit:outer,!!lit.length)]]:[])]
}
