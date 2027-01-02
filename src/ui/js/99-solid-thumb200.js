// The small pictures of parts and assemblies drawn in isometry from what «Объём» keeps (19-solid.py), КОМПАС is not needed: 'tone' — a shaded body with
// an outline, 'wire' — lines only. Chosen in the settings, «Стиль миниатюр». Without a kept model the picture from the file stays (display36, 14-preview.js).
const ISO200={tone:'Изометрия с тоном',wire:'Изометрия линиями'}
// The first one: the way of drawing. Another one makes the kept pictures anew.
const isoWay200='3',isoReady200=new Map(),isoJobs200=new Map(),isoNone200=new Map(),isoLine200=[]
function isoColours200(style){
 const probe=document.createElement('canvas').getContext('2d'),plain=dark?['#e6eae9','#4c5a5b']:['#22302f','#e4ebea']
 if(style!=='wire')return plain
 probe.fillStyle=dark?'#79cbbd':'#1c7a6c';probe.fillStyle=getComputedStyle(document.body).getPropertyValue('--ui-accent').trim()
 return [/^#[0-9a-f]{6}$/i.test(probe.fillStyle)?probe.fillStyle:plain[0],plain[1]]
}
/** The versions of the file and, of an assembly, of everything below it. */
let isoStamp200='',isoVersions200=new Map(),isoDisk200=null
function isoVersion200(r){
 const now=snapshot.project+'|'+snapshot.stamp
 if(isoStamp200!==now){isoStamp200=now;isoVersions200=new Map();isoNone200.clear()}
 if(!isoVersions200.has(r.id)){
  const version=x=>(isoDisk200?.snapshot===snapshot?isoDisk200.versions[x.file]:null)??x.version??''
  const all=r.a?['assembly2',version(r)]:[version(r)]
  const childVersion=x=>x.filename?.startsWith('>')?'embedded:'+x.filename:version(x)
  if(r.a)for(const x of data){for(let p=data[x.parent];p;p=data[p.parent])if(p===r){all.push([x.file,childVersion(x),x.emb||0,!!x.excluded,x.qty,JSON.stringify(x.poses200)].join(':'));break}}
  let a=5381,b=52711;for(const c of all.join('|')){const n=c.charCodeAt(0);a=(a*33^n)>>>0;b=(b*31+n)>>>0}
  isoVersions200.set(r.id,all.length+'.'+a.toString(36)+b.toString(36))
 }
 return isoVersions200.get(r.id)
}
const isoKey200=(r,style,colours=isoColours200(style))=>JSON.stringify([isoWay200,snapshot.files[r.file]||r.file,+r.emb||0,isoVersion200(r),style,...colours])
const isoStore200=()=>new Promise((done,fail)=>{
 const ask=indexedDB.open('okbspThumbs200',1)
 ask.onupgradeneeded=()=>ask.result.createObjectStore('drawn').createIndex('at','at')
 ask.onsuccess=()=>done(ask.result);ask.onerror=()=>fail(ask.error);ask.onblocked=()=>fail(Error('занято'))
})
async function isoKept200(id){
 try{const db=await isoStore200();try{return await clashAsk200(db.transaction('drawn').objectStore('drawn').get(id))}finally{db.close()}}catch{}
}
function isoRemember200(id,value){
 isoNone200.delete(id);isoReady200.set(id,value)
 if(isoReady200.size>100)isoReady200.delete(isoReady200.keys().next().value)
}
async function isoKeep200(id,value){
 isoRemember200(id,value)
 isoPaintReady200(id,value)
 try{
  const db=await isoStore200()
  try{
   const all=db.transaction('drawn','readwrite').objectStore('drawn');all.put({...value,at:Date.now()},id)
   if(await clashAsk200(all.count())>1500)for(const k of (await clashAsk200(all.index('at').getAllKeys())).slice(0,300))all.delete(k)
  }finally{db.close()}
 }catch{}
}
/** Two pictures, {s: for a table, l: for a panel}, of the view that is loaded in the stage. The drawing is over before the first await, only the packing
 * goes on aside: it takes ten times longer. The next drawing of the stage gives it its own size back. */
async function isoDraw200(stage,view,style,colours=isoColours200(style)){
 const cz=Math.SQRT1_2,ct=Math.sqrt(2/3),st=Math.sqrt(1/3),pose=new Float32Array([cz,-cz*st,cz*ct,cz,cz*st,-cz*ct,0,ct,st])
 let p=stage.mesh?.vertices
 if(!p){
  const raw=atob(view.pos),bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  p=new Int16Array(bytes.buffer)
 }
 const box=[Infinity,Infinity,-Infinity,-Infinity]
 for(let i=0;i<p.length;i+=3)for(const j of [0,1]){const v=(pose[j]*p[i]+pose[3+j]*p[i+1]+pose[6+j]*p[i+2])/30000;if(v<box[j])box[j]=v;if(v>box[2+j])box[2+j]=v}
 const eye=[(box[0]+box[2])/2,(box[1]+box[3])/2,Math.max(box[2]-box[0],box[3]-box[1],1e-4)/2*1.06]
 const [ink,tone]=colours,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)
 const sheet=size=>{if(typeof document==='undefined')return new OffscreenCanvas(size,size);const c=document.createElement('canvas');c.width=c.height=size;return c}
 const draw=(size,ratio,body,lines)=>{
  const look=new Float32Array(64);for(let i=0;i<16;i++)look.set([...rgb(body),0],i*4)
  stage.size=[size,size,ratio];stage.draw(pose,eye,look,rgb(ink),false,lines)
  const c=sheet(size);c.getContext('2d').drawImage(stage.canvas,0,0);return c
 }
 const make=(size,ratio)=>{
  const n=size*2,wide=ratio*2,body=draw(n,wide,tone,false),mask=sheet(n),m=mask.getContext('2d'),c=sheet(n),g=c.getContext('2d')
  m.drawImage(body,0,0);m.drawImage(body,0,0);m.globalCompositeOperation='source-in';m.fillStyle=ink;m.fillRect(0,0,n,n)
  for(let k=0;k<16;k++)g.drawImage(mask,Math.cos(k*Math.PI/8)*wide*1.5,Math.sin(k*Math.PI/8)*wide*1.5)
  g.globalCompositeOperation='destination-out';g.drawImage(mask,0,0);g.globalCompositeOperation='source-over'
  g.drawImage(style==='wire'?draw(n,wide,ink,true):body,0,0)
  const out=sheet(size),o=out.getContext('2d');o.imageSmoothingQuality='high';o.drawImage(c,0,0,size,size)
  return out
 }
 let small,large
 stage.thumbnail=true
 try{small=make(128,1.15);large=make(1024,1.05)}finally{stage.size=null;stage.thumbnail=false}
 const pack=async c=>{
  const type=style==='wire'?'image/png':'image/webp'
  const b=c.convertToBlob?await c.convertToBlob({type,quality:.94}):await new Promise(done=>c.toBlob(done,type,.94))
  if(!b)throw Error('Нет картинки')
  return new Promise((done,fail)=>{
   const f=new FileReader();f.onload=()=>done(f.result);f.onerror=()=>fail(f.error);f.readAsDataURL(b)
  })
 }
 const [s,l]=await Promise.all([pack(small),pack(large)])
 return {s,l}
}
/** «Объём» has just loaded this row: its picture is made at once, the whole assembly need not be read again for it. */
async function isoFrom200(r,view,stage){
 const style=previewOptions41(r?.file).style
 if(!ISO200[style]||!stage||!view?.faces?.length||view.cacheInfo?.stale)return
 const id=isoKey200(r,style)
 if(isoReady200.has(id)&&view.cacheInfo?.cached!==false)return
 let made;try{made=await isoDraw200(stage,view,style)}catch{return}
 isoKeep200(id,made)
 if(r.a)isoNone200.clear()
 // The parts of an assembly are kept now as well: the places that had nothing ask once more.
 setTimeout(()=>{
  for(const b of document.querySelectorAll('[data-thumb]'))if(b.token36&&(r.a||b.dataset.model35===r.file)&&!b.querySelector('.isoThumb200,.paper33'))previewSource37(b,b.dataset.model35,+b.dataset.emb35,b.dataset.thumb,0,b.dataset.previewPdf)
 },0)
}
let isoGoing200=false
async function isoPump200(){
 if(isoGoing200)return
 isoGoing200=true
 try{
  while(isoLine200.length){
   if(document.body.classList.contains('busy')){await new Promise(r=>setTimeout(r,200));continue}
   // The latest asked for is what is on the screen now.
   const job=isoLine200.pop();let made=null
   try{
    if(job.wanted.some(f=>f())){
     made=isoReady200.get(job.id)||await isoKept200(job.id)
     if(!made&&job.project===snapshot.project&&job.stamp===snapshot.stamp&&job.wanted.some(f=>f())){
      const got=await request('/solid200',{file:job.r.file,emb:+job.r.emb||0,uid:job.r.uid,project:job.project,meta:true,small:true}),stage=got?.faces?.length&&!got.cacheInfo?.stale&&classStage200('thumb')
      if(stage)try{stage.load(got);made=await isoDraw200(stage,got,job.style);await isoKeep200(job.id,made)}finally{stage.load(null);stage.mesh=null}
      else isoNone200.set(job.id,performance.now())
     }
     if(made)isoRemember200(job.id,made)
    }
   }catch{isoNone200.set(job.id,performance.now())}
   isoJobs200.delete(job.id);job.done(made)
   await new Promise(r=>setTimeout(r,15))
  }
 }finally{isoGoing200=false}
}
/** paint(src) gets the picture of this file, at once when it is ready; nothing comes when «Объём» has not read the model yet. */
function isoThumb200(key,emb,style,large,valid,paint,fallback,target,row){
 if(!local||!ISO200[style]||!/[.](m3d|a3d)$/i.test(snapshot.files[key]||''))return
 const run=typeof isoRun200!=='undefined'&&isoRun200
 if(run?.pending&&run.s===snapshot){
  run.pending.then(()=>{
   if(valid()&&snapshot===run.s&&!isoThumb200(key,emb,style,large,valid,paint,fallback,target,row))fallback()
  })
  return true
 }
 const r=row||data.find(x=>x.file===key&&(+x.emb||0)===(+emb||0))
 if(!r)return
 const id=isoKey200(r,style),give=made=>{if(valid()){if(made)paint(large?made.l:made.s);else fallback()}}
 if(target){
  target.dataset.isoWait200=''
  target.isoWait200={id,give}
 }
 if(isoReady200.has(id)){give(isoReady200.get(id));return true}
 if(performance.now()-(isoNone200.get(id)??-1e9)<60000)return
 let job=isoJobs200.get(id)
 if(!job){
  job={id,r,style,project:snapshot.project,stamp:snapshot.stamp,wanted:[]};job.ready=new Promise(done=>job.done=done)
  isoJobs200.set(id,job);isoLine200.push(job)
 }
 job.wanted.push(valid);job.ready.then(give);isoPump200();return true
}

// The selected model can be ahead of the background queue. Share work between the two panes.
const isoBareJobs200=new Map()
async function isoBare200(r,valid,paint,failed){
 if(!valid())return
 if(data[r.id]!==r)return failed('Модель не найдена в текущем проекте')
 const project=snapshot.project,colours=isoColours200('wire'),id=isoKey200(r,'wire',colours)
 // Do not start a CAD read for each row passed while scrolling.
 await new Promise(done=>setTimeout(done,180))
 while(valid()&&document.body.classList.contains('busy'))await new Promise(done=>setTimeout(done,200))
 if(!valid())return
 try{
  let made=isoReady200.get(id)
  if(!made){
   let job=isoBareJobs200.get(id)
   if(!job){
    const params={project,file:r.file,emb:+r.emb||0,uid:r.uid,read:true,meta:true}
    const run={}
    job=(async()=>{
     const render=r.a&&await isoRenderer200(run).catch(()=>null)||isoLocal200
     const value=await render(params,'wire',colours)
     await isoKeep200(id,value)
     return value
    })().finally(()=>{run.worker?.terminate();isoBareJobs200.delete(id)})
    isoBareJobs200.set(id,job)
   }
   made=await job
  }
  if(valid())paint(made.l)
 }catch(e){if(valid())failed(e.message)}
}
