// Capture only our WebGL viewport. Sample immediately after drawing, before WebView clears the back buffer.
function solidOverlay2(g,layer){
 if(!layer.childElementCount||!layer.getClientRects().length)return
 for(const el of layer.querySelectorAll('path,rect,line,circle,text')){
  const s=getComputedStyle(el),m=el.getCTM()
  if(!m||s.visibility==='hidden'||s.display==='none')continue
  const n=k=>Number(el.getAttribute(k)),x=n('x'),y=n('y')
  g.save();g.transform(m.a,m.b,m.c,m.d,m.e,m.f)
  g.globalAlpha=+s.opacity*(el.parentNode===layer?1:+getComputedStyle(el.parentNode).opacity)
  g.fillStyle=s.fill;g.strokeStyle=s.stroke;g.lineWidth=parseFloat(s.strokeWidth)||1
  g.lineJoin=s.strokeLinejoin;g.lineCap=s.strokeLinecap
  if(s.strokeDasharray!=='none')g.setLineDash(s.strokeDasharray.split(',').map(parseFloat))
  if(el.localName==='text'){
   g.font=s.fontWeight+' '+s.fontSize+' '+s.fontFamily
   g.textAlign=s.textAnchor==='middle'?'center':s.textAnchor==='end'?'right':'left'
   if(s.stroke!=='none')g.strokeText(el.textContent,x,y)
   g.fillText(el.textContent,x,y)
  }else{
   const p=new Path2D(el.getAttribute('d')||'')
   if(el.localName==='rect')p.roundRect(x,y,n('width'),n('height'),n('rx'))
   if(el.localName==='circle')p.arc(n('cx'),n('cy'),n('r'),0,2*Math.PI)
   if(el.localName==='line'){p.moveTo(n('x1'),n('y1'));p.lineTo(n('x2'),n('y2'))}
   if(s.fill!=='none')g.fill(p)
   if(s.stroke!=='none')g.stroke(p)
  }
  g.restore()
 }
}
function solidCapture2(host,view,home,row){
 const stage=host.querySelector('.stage200'),make=(key,title,path)=>{
  const b=document.createElement('button')
  b.type='button';b.dataset[key]='';b.className='capture2'
  b.title=title;b.setAttribute('aria-label',title)
  b.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>'
  home.before(b);return b
 }
 const snap=make('shot2','Сохранить снимок · PNG','<path d="M3 7h4l2-3h6l2 3h4v13H3Z"/><circle cx="12" cy="13" r="4"/>')
 const rec=make('record2','Записать видео без звука · до 5 мин','<rect x="2" y="6" width="13" height="12" rx="2"/><path d="m15 10 7-4v12l-7-4Z"/>')
 const icon=rec.innerHTML,title=rec.title
 let movie=null,shot=null
 const fileName=()=>[row()?.mark,solidName200(row()),new Date().toLocaleTimeString('ru').replaceAll(':','-')].filter(Boolean).join(' ')
 function canvas(video){
  const src=stage.querySelector('canvas'),c=document.createElement('canvas')
  if(!src?.width||!src.height||!stage.clientWidth)throw Error('Дождитесь загрузки модели')
  const k=Math.min(1,(video?1920:3840)/Math.max(src.width,src.height),(video?1080:2160)/Math.min(src.width,src.height))
  c.width=Math.max(2,2*Math.round(src.width*k/2));c.height=Math.max(2,2*Math.round(src.height*k/2))
  return c
 }
 function frame(c){
  const src=stage.querySelector('canvas'),w=stage.clientWidth,h=stage.clientHeight
  if(!w||!h||!src)return
  const g=c.getContext('2d'),k=Math.min(c.width/w,c.height/h)
  g.save()
  try{
   g.fillStyle='#121b24';g.fillRect(0,0,c.width,c.height)
   g.translate(c.width/2,c.height/2);g.scale(k*w/2,k*h/2)
   const bg=g.createRadialGradient(0,0,0,0,0,1.103)
   bg.addColorStop(0,'#344454');bg.addColorStop(1,'#121b24');g.fillStyle=bg;g.fillRect(-1,-1,2,2)
   g.scale(2/w,2/h);g.translate(-w/2,-h/2)
   g.beginPath();g.rect(0,0,w,h);g.clip()
   g.drawImage(src,0,0,w,h)
   for(const layer of stage.querySelectorAll('svg.points200,svg.callouts200,svg.guidePins2'))solidOverlay2(g,layer)
  }finally{g.restore()}
 }
 function report(result){if(!result.cancel)noteStatus('Сохранено · '+result.file)}
 const fail=e=>noteStatus('Не удалось сохранить · '+e.message)
 snap.onclick=e=>{
  e.stopPropagation()
  try{shot={name:fileName(),c:canvas(false)};snap.disabled=true;view.refresh()}catch(err){fail(err)}
 }
 async function picture({name,c}){
  try{
   frame(c)
   const image=c.toDataURL('image/png').split(',')[1]
   report(await request('/pictureSave200',{name,image}))
  }catch(e){fail(e)}finally{snap.disabled=false}
 }
 function stop(){
  if(shot){shot=null;snap.disabled=false}
  if(!movie)return
  clearInterval(movie.timer);rec.disabled=true
  if(movie.writer.state!=='inactive')movie.writer.stop()
 }
 function idle(){
  movie=null;rec.disabled=false;rec.innerHTML=icon;rec.title=title;rec.setAttribute('aria-label',title);rec.setAttribute('aria-pressed','false')
 }
 async function finish(m){
  clearInterval(m.timer);m.stream.getTracks().forEach(t=>t.stop())
  rec.textContent='Сохраняю…';rec.disabled=true
  try{
   if(m.error)throw m.error
   const body=new Blob(m.parts,{type:m.writer.mimeType})
   if(!body.size)throw Error('Нет кадров для сохранения')
   const res=await fetch('/videoSave2',{method:'POST',body,headers:{'X-Manager':'1','X-Video-Name':encodeURIComponent(m.name)}})
   if(!res.ok)throw Error(await res.text())
   report(await res.json())
  }catch(e){fail(e)}finally{idle()}
 }
 rec.onclick=e=>{
  e.stopPropagation()
  if(movie)return stop()
  let stream
  try{
   if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)throw Error('В этой версии WebView2 видеозапись недоступна')
   const c=canvas(true),name=fileName()
   // Seed the backing store before attaching the capture track. WebView2 may
   // otherwise discard a short clip while waiting for its first painted frame.
   const ctx=c.getContext('2d',{alpha:false})
   ctx.fillStyle='#121b24';ctx.fillRect(0,0,c.width,c.height)
   stream=c.captureStream(25)
   let writer
   for(const mimeType of ['video/mp4;codecs=avc1.420028','video/mp4','video/webm;codecs=vp8','video/webm']){
    if(!MediaRecorder.isTypeSupported(mimeType))continue
    try{writer=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:5000000});break}catch{}
   }
   if(!writer)throw Error('WebView2 не поддерживает кодирование видео')
   const m=movie={c,name,stream,writer,parts:[],bytes:0,start:performance.now(),last:0}
   writer.ondataavailable=({data})=>{
    if(data.size){m.parts.push(data);m.bytes+=data.size}
    if(m.bytes>=190*1024*1024)stop()
   }
   writer.onerror=e=>{m.error=e.error||Error('Ошибка кодирования видео');stop()}
   writer.onstop=()=>finish(m)
   writer.start(1000)
   rec.setAttribute('aria-pressed','true');rec.title='Остановить и сохранить видео';rec.setAttribute('aria-label',rec.title)
   function tick(){
    const now=performance.now(),seconds=Math.floor((now-m.start)/1000)
    if(!stage.isConnected||!stage.clientWidth||seconds>=300)return stop()
    const text='■ '+String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
    if(rec.textContent!==text)rec.textContent=text
    if(!m.last)view.refresh()
    else if(now-m.last>220){
     // Keep stationary intervals in the video without drawing the 3D assembly again.
     ctx.drawImage(c,0,0,1,1,0,0,1,1)
     stream.getVideoTracks()[0]?.requestFrame?.()
    }
   }
   m.timer=setInterval(tick,250);tick();view.refresh()
  }catch(err){stream?.getTracks().forEach(t=>t.stop());idle();fail(err)}
 }
 view.framed(()=>{
  if(shot){const take=shot;shot=null;picture(take)}
  if(movie?.writer.state==='recording'){
   try{
    frame(movie.c);movie.last=performance.now()
    movie.stream.getVideoTracks()[0]?.requestFrame?.()
   }catch(err){movie.error=err;stop()}
  }
 })
 return stop
}
