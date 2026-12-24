// An object chosen on the graph is shown by «Просмотр» of the other half (the user's request of 2026-12-24): a model as a model, a
// drawing or a specification by its sheet. The row is chosen in the whole program, the graph keeps its centre (webPanel200, hold200).
// strip.force200 = {uid, key, model}: what the strip shows of the row while that row is the chosen one (42-strip190.js).
// Returns what to say in the bar of the graph when there is nothing to show it with.
function graphSee200(r,key,model){
 const v=halfViews190(),full=!!document.body.dataset.view190
 const n=winDock200()&&!full?1:!look.dock36||full?0:twoStrips200()?activeStrip200:stripOf200(v.main)||stripOf200(v.other),apart=apart200(),was=once200
 if(n)strips200[n].force200={uid:r.uid,key:model?'':key,model}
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
