// «Обновить» beside the CDW (the user's request of 2026-12-25): КОМПАС builds the views of the drawing from its models as they are saved
// and saves the drawing (renew_drawings200, 18-spec-preview.py). The dates of the files may mislead: a drawing saved in КОМПАС without a
// rebuilding is newer than its model though its views are old. So the button is always there and is only amber when the CDW is older.
const viewsHtml200=' · <b class="warn">CDW старше модели</b>'
const renewTip200=late=>(late?'CDW старше модели · обновить':'Обновить CDW по модели')+'\nКОМПАС перестроит виды, сохранит чертёж и выпустит PDF заново. Копия прежнего файла останется.\nУ сборочного чертежа это минуты.'
function renewHtml200(late,outer){
 return local&&!outer?'<button type="button" class="open200 renew200'+(late?' late200':'')+'" data-web200="renew" title="'+esc(renewTip200(late))+'" aria-label="Обновить CDW по модели">'+icon('refresh')+'</button>':''
}
// What is known of the drawings of the strips: the key of the CDW → its views are older than the models.
var renewOld200=new Map()
function renewLate200(key,late){
 if(!key||renewOld200.get(key)===!!late)return
 renewOld200.set(key,!!late)
 for(const s of Object.values(strips200))renewPaint200(s)
}
// The button over the sheet stays in its place; for a specification it does nothing.
function renewPaint200(s){
 const b=s.box?.querySelector('[data-renew200]'),p=s.pages[s.current]
 if(!b)return
 const key=p&&!p.spec?(p.pdf?drawingOf200(p):p.key):'',file=key&&snapshot.files[key]||'',on=local&&/\.cdw$/i.test(file)&&filePlace200(file).inside,late=on&&!!renewOld200.get(key)
 b.dataset.renew200=on?key:'';b.disabled=!on;b.classList.toggle('late200',late)
 b.title=on?renewTip200(late):p?.spec?'У спецификации нет видов':'Для этого листа нет чертежа в папке проекта'
 b.setAttribute('aria-label',late?'CDW старше модели, обновить':'Обновить CDW по модели')
}
function renewDraw200(key,after){
 if(!key)return
 const name=baseName77(snapshot.files[key]||'')
 if(drawTyped200(key))return modal('Сначала запишите правки','<p>'+esc(name)+'</p><p>У чертежа есть незаписанные правки. Запишите или отмените их, потом обновите чертёж.</p>')
 const go=()=>task('Перестраиваю чертёж по модели · '+name,()=>renewRun200(key,name,after))
 if(!isSb200(key)&&!data.some(r=>r.a&&r.docs?.includes(key)))return go()
 modal('Обновить сборочный чертёж?','<p>'+esc(name)+'</p><p>КОМПАС перестроит все виды. У большой сборки это минуты, и всё это время он занят.</p>',()=>{setTimeout(go,0)},'Обновить')
}
async function renewRun200(key,name,after){
 const res=await request('/cdw',{renew:[key],skips:dimsSkips200([key])}),x=res.items[0]
 if(x.error)throw Error(x.error)
 if(x.note){after?.();return modal('Чертёж перестроен, но не сохранён','<p>'+esc(name)+'</p><p>'+esc(x.note)+'</p>'+(x.dims&&dimFree200(key,x.dims).length?'<p>Подсвечены отвязанные размеры · '+dimFree200(key,x.dims).length+'</p>':''))}
 const z=zones200
 if(res.step)z.step=res.step
 await renewSeen200([key])
 let say='CDW обновлён · '+name
 if(z.rows.get(key)?.pdf33){
  busy('Делаю PDF…')
  const {made,bad}=await zoneExport200([key],res.step||'')
  if(bad.length)modal('CDW обновлён, PDF не сделан','<div class="review">'+bad.map(v=>'<p>'+esc(v)+'</p>').join('')+'</div>')
  say+=made?' · PDF обновлён':' · PDF прежний'
 }
 renewSheets200(key)
 noteStatus(say+dimsRenewed200([x])+(res.warning?' · '+res.warning:''));after?.()
 if(drawShown200())refreshDrawings77()
}
// These drawings have just been rebuilt: what was known of them is read again.
async function renewSeen200(keys){
 if(!keys.length)return
 const view=drawingViews77.get(snapshot.project)
 for(const key of keys)renewOld200.set(key,false)
 sharp111.clear();drawings180.clear()
 const {items}=await request('/cdw',{keys,quiet:true})
 for(const x of items){const known=view?.items?.find(y=>y.key===x.key);if(known&&x.fields)Object.assign(known,x)}
 zoneTake200(items,true);zonesPaint200()
}
// The sheets of this drawing are drawn anew in both strips; the place and the scale stay.
function renewSheets200(key,rest=false){
 dimsForget200([key])
 for(const n of [1,2])inStrip200(n,()=>{
  const s=strip190
  if(!s.box||s.box.hidden)return
  s.pages.forEach((p,i)=>{
   const el=!p.spec&&(p.key===key||p.pdf&&drawingOf200(p)===key)&&s.scroll.querySelector('[data-page190="'+i+'"]')
   if(!el)return
   // Another drawing in place keeps its old sheet until the new one has come.
   if(rest&&i===s.current&&!stripSb190(p))return
   s.leaves?.delete(i);el.file200=null;el.fresh200='';el.painted190=false;s.seen.unobserve(el);s.seen.observe(el)
  })
  if(s.pages[s.current])stripFresh200(s.current)
  renewPaint200(s)
 })
}
// A model or a drawing saved in КОМПАС while its sheet is on the screen (the user's report of 2026-12-25: the sheet stayed old until the
// project was read again). Asked with every look at the files, each 3 s (recordAsk200). The new sheet is built only while the window of
// the program is in front: КОМПАС is busy for these seconds, and the user may be working there. Until then the sheet says that it is old.
var sheetSeen200={project:'',sig:'',at:new Map()}
function sheetNews200(){
 const f=record200.facts,z=sheetSeen200
 if(!f?.models||z.sig===f.sig&&z.project===snapshot.project)return
 const now=new Map()
 for(const r of data)for(const k of r.docs||[])if(!now.has(k))now.set(k,[modelsOf200(k),f.stamps?.[k]?.v||''])
 const take=()=>Object.assign(z,{project:snapshot.project,sig:f.sig,at:now})
 if(z.project!==snapshot.project)return take()
 // A drawing written by the program itself has been drawn anew already.
 const models=[],news=[]
 for(const [k,[m,v]] of now){
  const was=z.at.get(k)
  if(!was)continue
  if(was[1]!==v)dimsFile200(k,v)
  if(was[0]!==m)models.push(k)
  if(was[0]!==m||was[1]!==v&&zones200.rows.get(k)?.version!==v)news.push(k)
 }
 if(!news.length)return take()
 for(const k of models)renewLate200(k,true)
 if(!document.hasFocus()||$('dlg').open||zones200.pop||document.activeElement?.closest('.strip190 :is(input,textarea)')){
  for(const n of [1,2])inStrip200(n,()=>{
   const s=strip190,p=s.pages[s.current],k=p&&!p.spec&&(p.pdf?drawingOf200(p):p.key),x=k&&models.includes(k)&&s.scroll?.querySelector('.current190 .label190')
   if(x){text130(x,stripTitle200(p)+' · CDW старше модели, новый вид будет, когда вы вернётесь в это окно');x.classList.add('old200')}
  })
  return
 }
 take()
 const owners=new Set(data.filter(r=>r.a&&r.docs?.some(k=>news.includes(k))).map(r=>r.uid))
 for(const id of [...drawings180.keys()])if(owners.has(JSON.parse(id)[2]))drawings180.delete(id)
 for(const k of news)renewSheets200(k,true)
 for(const w of new Set([web200,$('graphPanel200')?.web200]))if(w&&!w.busy&&!w.typed)w.again?.()
}
