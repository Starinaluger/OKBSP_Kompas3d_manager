// Automatic isometries for the current project. A single job runs at a time.
// The worker only asks for the existing read-only /solid200 operation; it has
// neither the window's selection nor a connection to the user's КОМПАС.
let isoRun200=null
function isoPaintReady200(id,made){
 for(const box of document.querySelectorAll('[data-iso-wait200]')){
  const pending=box.isoWait200
  if(!pending||pending.id!==id)continue
  delete box.dataset.isoWait200;delete box.isoWait200
  pending.give(made)
 }
}
function isoQueue200(rows,versions){
 const seen=new Set(),parts=[],assemblies=[]
 for(const r of rows){
  if(!versions[r.file])continue
  const key=r.file+'|'+(+r.emb||0)
  if(seen.has(key))continue
  seen.add(key)
  ;(r.a?assemblies:parts).push(r)
 }
 // Read the children first. The assembly uses their saved meshes.
 return parts.concat(assemblies.reverse())
}
// This function runs in a dedicated worker. Decode the response and render
// there too, so large assemblies never go through the main JS thread.
function isoWorker200(){
 let stage
 try{stage=classStage200('thumb',new OffscreenCanvas(1,1))}catch{}
 self.postMessage({ready:!!stage})
 self.onmessage=async({data:{url,params,style,colours}})=>{
  try{
   const res=await fetch(url,{method:'POST',headers:{'X-Project':params.project,'X-Manager':'1','Content-Type':'application/json'},body:JSON.stringify(params)})
   if(!res.ok)throw Error(await res.text())
   const view=await res.json()
   if(!view?.faces?.length||view.cacheInfo?.stale)throw Error(view?.skip||'Нет геометрии')
   stage.load(view)
   const made=await isoDraw200(stage,view,style,colours)
   self.postMessage({made})
  }catch(e){self.postMessage({error:e.message})}
  finally{stage.load(null);stage.mesh=null}
 }
}
async function isoRenderer200(run){
 if(!window.OffscreenCanvas||!window.Worker)return null
 const script=['const stages200=new Map(),SHADERS200='+JSON.stringify(SHADERS200)+';',classStage200.toString(),isoDraw200.toString(),'('+isoWorker200.toString()+')()'].join('\n')
 const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
 try{
  const worker=run.worker=new Worker(url)
  const receive=()=>new Promise((resolve,reject)=>{
   worker.onmessage=e=>resolve(e.data)
   worker.onerror=e=>reject(Error(e.message||'Ошибка фоновой отрисовки'))
  })
  if(!(await receive()).ready)return null
  return async(params,style,colours)=>{
   const response=receive()
   worker.postMessage({params,style,colours,url:new URL('/solid200',location.href).href})
   const result=await response
   if(result.error)throw Error(result.error)
   return result.made
  }
 }finally{URL.revokeObjectURL(url)}
}
async function isoLocal200(params,style,colours){
 const view=await request('/solid200',params)
 if(!view?.faces?.length||view.cacheInfo?.stale)throw Error(view?.skip||'Нет геометрии')
 const stage=classStage200('thumb')
 if(!stage)throw Error('Нет WebGL')
 try{stage.load(view);return await isoDraw200(stage,view,style,colours)}
 finally{stage.load(null);stage.mesh=null}
}
function isoProgress200(run){
 const tab=[...$('projects').querySelectorAll('[data-proj]')].find(b=>b.dataset.proj===run.s.project)
 if(!tab)return
 let progress=tab.querySelector('.isoCount200')
 if(!run.current&&!run.failed){progress?.remove();return}
 if(!progress){
  progress=document.createElement('small');progress.className='isoCount200'
  progress.style.cssText='margin-inline-start:5px;opacity:.85;white-space:nowrap;font-variant-numeric:tabular-nums'
  tab.append(progress)
 }
 progress.textContent=run.current?'◫ '+run.done+'/'+run.total:'◫ −'+run.failed
 progress.title=run.current?'Линейные предпросмотры · '+run.current:'Без предпросмотра · '+run.failed+'\n'+run.lastError
}
function isoSchedule200(s){
 const previous=isoRun200
 if(previous){
  clearTimeout(previous.timer)
  previous.current='';previous.failed=0;isoProgress200(previous)
 }
 isoRun200=null
 if(!local||!s?.project||small200||document.body.dataset.view190||look.autoIso200===false)return
 const run=isoRun200={s,done:0,failed:0,created:0}
 // Validate old snapshots before an already visible tile looks in IndexedDB.
 run.pending=request('/solid200',{project:s.project,thumbVersions:true}).then(({versions})=>{
  if(isoRun200===run&&snapshot===s&&versions){
   isoDisk200={snapshot:s,versions}
   isoVersions200.clear()
   run.versions=versions
  }
 }).catch(e=>{run.lastError=e.message}).finally(()=>{run.pending=null})
 run.timer=setTimeout(()=>isoPrepare200(run),1100)
}
let isoActive200=false
async function isoPrepare200(run){
 const {s}=run,project=s.project
 const alive=()=>isoRun200===run&&snapshot===s&&tabs.has(project)&&look.autoIso200!==false
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const idle=async()=>{
  while(alive()&&(homeVisible56||blankTab||free111||solidGoing200||isoGoing200||update200||watchOn200||document.body.classList.contains('busy')))await delay(250)
  return alive()
 }
 while(alive()&&isoActive200)await delay(250)
 if(!alive())return
 isoActive200=true
 let db,render
 try{
  if(!await idle())return
  await run.pending
  if(!alive())return
  const {versions}=run
  if(!versions)throw Error(run.lastError||'Не удалось проверить даты файлов')
  const list=isoQueue200(data,versions),style='wire',colours=isoColours200(style)
  run.total=list.length
  try{db=await isoStore200()}catch{}
  for(const r of list){
   if(!await idle())return
   const id=isoKey200(r,style,colours)
   run.current=r.name||r.filename||r.file
   try{
    if(isoReady200.has(id))continue
    if(db&&await clashAsk200(db.transaction('drawn').objectStore('drawn').getKey(id)))continue
    isoProgress200(run)
    if(!render)render=await isoRenderer200(run).catch(()=>null)||isoLocal200
    if(!await idle())return
    if(isoReady200.has(id))continue
    const params={project,file:r.file,emb:+r.emb||0,uid:r.uid,read:true,meta:true}
    const made=await render(params,style,colours)
    await isoKeep200(id,made)
    run.created++
   }catch(e){run.failed++;run.lastError=run.current+' · '+e.message}
   finally{run.done++}
   await delay(120)
  }
 }catch(e){run.failed++;run.lastError=e.message}
 finally{
  run.worker?.terminate();db?.close();isoActive200=false;run.current=''
  if(isoRun200===run)isoProgress200(run)
 }
}
