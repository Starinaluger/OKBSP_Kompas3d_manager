// Before a PDF or a print the remarks of the chosen documents are shown (the user's decision 2026-12-23). It is a warning,
// not a ban: «Всё равно выпустить» goes on. Without remarks nothing is asked.
const stemOf200=key=>baseName77(snapshot.files[key]||'').replace(/\.[^.]+$/,'').toLowerCase()
// The components a drawing belongs to. The docs of a component also hold the drawings of the assemblies above it, so the
// ones whose file begins with the same designation go first.
function drawOwners200(key){
 const all=data.filter(r=>r.parent!=null&&r.docs?.includes(key)),stem=stemOf200(key),word=r=>baseName77(r.filename||'').replace(/\.[^.]+$/,'').toLowerCase().split(/\s+/)[0]
 const own=all.filter(r=>{const w=word(r);return w&&(stem.startsWith(w)||w.startsWith(stem.split(/\s+/)[0]))})
 return own.length?own:all.length===1?all:[]
}
function pdfSource200(pdf){
 const spw=Object.keys(snapshot.specPdf||{}).find(k=>snapshot.specPdf[k]===pdf)
 if(spw)return {spw}
 const stem=stemOf200(pdf),r=data.find(r=>r.pdf?.includes(pdf)&&r.docs?.some(k=>stemOf200(k)===stem))
 return {draw:r?.docs.find(k=>/\.cdw$/i.test(snapshot.files[k]||'')&&stemOf200(k)===stem)||data.map(r=>r.pdf?.includes(pdf)?drawingRenamed200({r,key:pdf}):'').find(Boolean)}
}
// The sheet with the coloured places in «Просмотр».
function releaseGo200(test){
 const v=halfViews190()
 look.zones200=true;look.dock36=true
 if(v.main!=='strip'&&v.other!=='strip')look.halfViews190={main:'strip',other:'tree'}
 delete look.stripOne200;delete look.stripModel200
 savePrefs();layoutHalves190();pairShow190()
 setTimeout(()=>{
  const st=strip190
  if(!st.box)return
  st.all200=true;stripBuild190(data[root.id])
  const i=st.pages.findIndex(test)
  if(i<0)return noteStatus('У этого документа нет листа в «Просмотре»')
  stripView200(st.pages[i].r);stripGo190(i);stripTree190(st.pages[i]);window.zoneBar200?.()
 },60)
}
function releaseRemarks200(drawKeys,specs){
 const list=[],read=drawings88(),keys=[...new Set(drawKeys)],spws=[...new Set(specs)],owners=new Map()
 let unread=0
 for(const key of keys){
  if(!read.has(key))unread++
  for(const r of drawOwners200(key))if(!owners.has(r.file||r.uid))owners.set(r.file||r.uid,r.id)
 }
 const ids=new Set(owners.values())
 for(const {item,text} of drawingRemarks181())if(keys.includes(item.key))list.push({name:baseName77(snapshot.files[item.key]||item.file||''),text,go:()=>releaseGo200(p=>!p.spec&&(p.key===item.key||drawingOf200(p)===item.key))})
 for(const {r,text} of structureRemarks181())if(ids.has(r.id))list.push({name:[shortIndex(r),r.name].filter(Boolean).join(' · '),text,go:()=>{reveal70(r);problems88(r)}})
 const all=specList181()
 for(const key of spws){
  const owner=all.get(key),x=specChecks181.get(key),e=[...zones200.specs?.values()||[]].find(e=>e.spw===key&&e.state==='ready'),name=baseName77(snapshot.files[key]||'')
  if(!x?.issues&&!e)unread++
  const loud=(x?.issues||[]).map((v,i)=>[v,i]).filter(([v])=>(v.level==='error'||v.level==='warn')&&!sbOff190(owner,v))
  if(loud.length)list.push({name,text:loud.map(([v])=>v.text),go:()=>goRemark200(key,loud[0][1])})
  const places=e?specIssuesOf200(e):[]
  if(places.length)list.push({name:name+' · лист',text:places.map(v=>v.title),go:()=>releaseGo200(p=>livePage200(p)?.spw===key&&p.page===(places[0].page||0))})
 }
 return {list,unread,count:list.reduce((n,x)=>n+x.text.length,0)}
}
const remarkWord200=n=>n%10===1&&n%100!==11?'замечание':n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?'замечания':'замечаний'
// drawKeys and specs are the documents that go out; next is the release itself.
function releaseAsk200(drawKeys,specs,next){
 const {list,unread,count}=drawKeys.length||specs.length?releaseRemarks200(drawKeys,specs):{count:0}
 if(!count)return next()
 const say=view190.aside?.querySelector('.lookSay200'),was=say?.textContent
 if(say)say.textContent=''
 // The window that called may still be closing.
 setTimeout(()=>{
  modal(count+' '+remarkWord200(count)+' — проверьте перед выпуском','<div id="release200" tabindex="-1">'+list.map((x,i)=>'<div class="remark181"><span class="grow">'+esc(x.name)+'<small>'+x.text.map(esc).join('<br>')+'</small></span><button type="button" data-release200="'+i+'">Исправить…</button></div>').join('')+'</div>'+
   (unread?'<p class="muted">Ещё не проверено документов · '+unread+'</p>':''),()=>{if(say)say.textContent=was;setTimeout(next,0)},'Всё равно выпустить')
  // The held Shift+Enter that opened the window must not press a button in it.
  const box=$('release200');box.focus({preventScroll:true})
  box.onclick=e=>{
   const i=e.target.closest('[data-release200]')?.dataset.release200
   if(i==null)return
   $('dlg').close();setTimeout(list[+i].go,0)
  }
 },0)
}
// PDFs given by their keys or by the paths of «Папка проекта».
function releasePdfs200(list,next){
 if(!snapshot.project||free111)return next()
 const draws=[],specs=[],byName=new Map(Object.entries(snapshot.files).filter(([,f])=>/\.pdf$/i.test(f)).map(([k,f])=>[String(f).toLowerCase(),k]))
 for(const x of list){
  let key=x.key
  if(!key&&x.path){const end='\\'+String(x.path).replace(/\//g,'\\').toLowerCase();for(const [f,k] of byName)if(('\\'+f).endsWith(end)){key=k;break}}
  const from=key&&pdfSource200(key)
  if(from?.spw)specs.push(from.spw);else if(from?.draw)draws.push(from.draw)
 }
 releaseAsk200(draws,specs,next)
}
