// The preview of a notice («просмотр извещений», the user, 2026-12-27): its sheets stand in the other half, in the place of the documents
// of a specification (specDocPreview200, 71-spec-documents200.js). A second call for the same notice closes it. The file is found by the
// number (18-notices.py, 'find' and 'preview'); when there is none, the window of the number opens, there a file can be attached.
let noticeLookTask200=0
// The half that takes the preview: the one beside own. With one half on the screen there is no other, the preview takes that one.
const noticeOwn200=el=>['main','other'].find(w=>shownViews200().get(halfView200(w))?.el.contains(el))||halves190.active
function noticeHalf200(own){
 if(!look.dock36){chooseView190('other','strip');return ['main','other'].find(w=>stripOf200(halfViews190()[w]))}
 const rest=own==='main'?'other':'main'
 return shownViews200().has(halfView200(rest))?rest:own
}
function noticeShown200(sign){return !!specDocPane200&&specDocPane200.sign===sign&&specDocPane200.project===snapshot.project}
function noticeFile200(file,pdf,o={}){
 const view=snapshot,sign=o.sign||'notice:'+file.key
 if(noticeShown200(sign))return
 return specDocPreview200({key:file.key,name:file.name,path:(file.folder?file.folder+'\\':'')+file.name,note:file.folder||'папка проекта',
  ask:()=>request('/notices200',{action:'preview',key:file.key,pdf:pdf?.key}),
  open:()=>request('/notices200',{action:'open',key:file.key}).then(x=>noteStatus(x.message),error=>noteStatus(error.message))},{el:o.el||document.body,half:noticeHalf200(o.own||noticeOwn200(o.el||null)),sign},view)
}
async function noticeLook200(number,o={}){
 // The table may be drawn anew while the file is looked for: its half is remembered, not the row.
 const own=noticeOwn200(o.el||null)
 number=noticeText200(number)
 if(!number)return noteStatus('У извещения нет номера, файл не найти. Впишите номер')
 const sign='notice:'+number,project=snapshot.project,turn=++noticeLookTask200
 if(noticeShown200(sign))return backSpecDoc200()
 noteStatus('Ищу извещение '+number+'…')
 let got
 try{got=await request('/notices200',{action:'find',number,doc:o.doc})}
 catch(error){if(turn===noticeLookTask200)noteStatus(error.message);return}
 if(turn!==noticeLookTask200||snapshot.project!==project)return
 noteStatus('')
 if(!got.main)return openNotice200(number,{x:o.x,y:o.y,open:false,doc:o.doc})
 return noticeFile200(got.main,got.pdf,{own,sign})
}
// A DOCX is shown as text, there are no sheets in it.
function docText200(paper,res){
 paper.classList.add('peekBox111','docText200')
 paper.innerHTML='<div class="peek111 doc111">'+res.blocks.map(([k,v])=>k==='t'?peekTable111(v):k==='h'?'<h4>'+esc(v)+'</h4>':'<p>'+(esc(v)||'&nbsp;')+'</p>').join('')+'</div>'+(res.more?'<small class="muted">Показано начало</small>':'')
}
// Ctrl+wheel magnifies the sheet under the pointer. Returns zoom(k,e); 0 is the whole sheet, no argument asks for the scale.
function docZoom200(paper,img){
 let scale=1
 const zoom=(k,e)=>{
  if(k===undefined)return scale
  const next=k?Math.max(1,Math.min(8,scale*k)):1
  if(next===scale||!img.naturalWidth)return
  const a=img.getBoundingClientRect(),ratio=img.naturalWidth/img.naturalHeight,had=scale>1
  // The picture is fitted into its place: its own size is smaller than that of the element.
  const w=had?a.width:Math.min(a.width,a.height*ratio),h=w/ratio,left=a.left+(a.width-w)/2,top=a.top+(a.height-h)/2
  const fx=Math.max(0,Math.min(1,(e.clientX-left)/w)),fy=Math.max(0,Math.min(1,(e.clientY-top)/h))
  scale=next
  paper.classList.toggle('docZoom200',scale>1)
  img.style.width='';img.style.height=''
  if(scale===1)return
  const box=paper.getBoundingClientRect(),fit=Math.min(paper.clientWidth,paper.clientHeight*ratio)
  img.style.width=Math.round(fit*scale)+'px';img.style.height=Math.round(fit*scale/ratio)+'px'
  const b=img.getBoundingClientRect()
  paper.scrollLeft+=b.left+fx*b.width-e.clientX;paper.scrollTop+=b.top+fy*b.height-e.clientY
 }
 paper.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();e.stopPropagation();zoom(e.deltaY<0?1.25:.8,e)},{passive:false})
 return zoom
}
