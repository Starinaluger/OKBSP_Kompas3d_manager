// An object chosen on the graph is shown by «Просмотр» of the other half (the user's request of 2026-12-24): a model as a model, a
// drawing or a specification by its sheet. The row is chosen in the whole program, the graph keeps its centre (webPanel200, hold200).
// strip.force200 = {uid, key, model}: what the strip shows of the row while that row is the chosen one (42-strip190.js).
// Returns what to say in the bar of the graph when there is nothing to show it with.
// The current assembly stays in the frame. Row ids identify occurrences, even for repeated filenames.
function graphVolume200(){
 if(!look.dock36||document.body.dataset.view190||apart200())return
 const views=Object.values(halfViews190())
 if(!views.includes('graph'))return
 const s=strips200[views.map(stripNo200).find(Boolean)]
 if(s?.volume200&&s.box&&!s.box.hidden&&!s.field200)return s
}
function graphAim200(s,r,exact){
 const chain=[]
 for(let p=r;p;p=data[p.parent])if(solidAssembly200(p))chain.push(p)
 if(!chain.length)return
 const frame=chain.find(p=>p.uid===s.dock?.solid200?.row?.uid)||chain.at(-1)
 const focus=exact||r.a?r:chain[0]
 return {frame:frame.id,focus:focus.id}
}
function graphDetail200(r){
 if(r&&!r.a&&graphVolume200())graphSee200(r,'',true,true)
}
function graphSee200(r,key,model,exact=false){
 const v=halfViews190(),full=!!document.body.dataset.view190
 const volume=model&&graphVolume200()
 if(model&&apart200()&&Object.values(v).includes('graph'))return ''
 const n=volume?volume.n:winDock200()&&!full?1:!look.dock36||full?0:twoStrips200()?activeStrip200:stripOf200(v.main)||stripOf200(v.other),apart=apart200(),was=once200
 if(n)strips200[n].force200={uid:r.uid,key:model?'':key,model,graph:volume?graphAim200(volume,r,exact):null}
 once200=true
 try{
  selectInTree180(r)
  if(!n)return Object.values(v).includes('sb')&&look.dock36?'Чтобы видеть выбранное рядом, выключите «СБ» в «Просмотре»':'Чтобы видеть выбранное рядом, откройте «Просмотр» в другой половине'
  return inStrip200(n,()=>{
   const s=strip190
   if(!s.box||s.box.hidden)return 'Чтобы видеть выбранное рядом, откройте «Просмотр» в другой половине'
   if(liveHold200())return 'В «Просмотре» не записана правка СП, лист оставлен на месте'
   if(apart&&s.dock)s.dock.own200={uid:r.uid,spw:''}
   s.one=r.uid
   const root=stripRoot190(r)
   if(root)stripBuild190(root)
   stripView200(r)
   if(model)return ''
   const i=s.pages.findIndex(p=>stripShows200(p,key))
   if(i<0)return 'Для этого файла в «Просмотре» нет листа'
   if(i!==s.current)stripGo190(i)
   return ''
  })
 }finally{once200=was}
}
// Whether a sheet of the strip is a print of this file or the file itself.
function stripShows200(p,key){return p.key===key||p.spw===key||(p.pdf?specPage200(p)?.spw===key||drawingOf200(p)===key:false)}
