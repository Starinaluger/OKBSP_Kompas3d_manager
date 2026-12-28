// «Обновить» brings everything up to date (the user's request of 2026-12-26): the project is read again (10-apply.js), then the drawings
// older than their models and the PDFs older than their documents are shown in one list, all ticked (POST /stale200, 18-stale.py).
// Nothing is written before the button in that window is pressed. The specifications are not rebuilt from the assemblies here.
const staleKinds200=[['part','Чертежи деталей',x=>x.kind==='cdw'&&x.late&&!x.asm],['sb','Сборочные чертежи · по несколько минут',x=>x.kind==='cdw'&&x.late&&x.asm],['pdf','Только PDF, документ новее',x=>!x.late]]
// true: something is typed for this drawing and not written. It would be missing in the new file, so the drawing waits.
function drawTyped200(key){
 return [zones200.rows.get(key),...(drawingDrafts.get(snapshot.project)?.rows||[]).filter(r=>r.key===key)].some(r=>r&&!r.error&&Object.keys(drawPatch(r)).length)
}
async function staleAsk200(){
 if(!local||small200||!snapshot?.project)return
 const view=snapshot
 let res
 try{res=await request('/stale200')}catch(e){return noteStatus('Обновлено. Устаревшие файлы не проверены: '+e.message)}
 // A window with something to be read (the edits that met with КОМПАС) stays; the list comes with the next «Обновить».
 if(snapshot!==view||$('dlg').open)return
 // A drawing found by its link just now is not in the table yet.
 for(const x of res.items)snapshot.files[x.key]??=x.file
 const specs=new Set(stampDrafts200().map(x=>x.spw)),typed=x=>x.kind==='spw'?specs.has(x.key):drawTyped200(x.key)
 const wait=res.items.filter(typed),list=res.items.filter(x=>!typed(x)),name=x=>baseName77(snapshot.files[x.key]||'')
 const notes=[...(wait.length?['Сначала запишите правки: '+wait.map(name).join(', ')+'.']:[]),...(res.outside?['Файлов вне папки проекта: '+res.outside+'. Их программа не меняет.']:[])]
 if(!list.length){
  if(notes.length)noteStatus('Обновлено. '+notes.join(' '));else noteStatus('Обновлено. Чертежи и PDF свежие')
  return
 }
 const line=x=>'<label class="option" title="'+esc(snapshot.files[x.key])+'"><input type="checkbox" value="'+esc(x.key)+'" checked><span>'+esc(name(x))+(x.late?' <small class="muted">'+(x.pdf?'чертёж и PDF':'чертёж, PDF у него нет')+'</small>':'')+'</span></label>'
 const groups=staleKinds200.map(([id,title,of])=>({id,title,items:list.filter(of)})).filter(g=>g.items.length)
 modal('Обновить чертежи и PDF','<div id="pdfAsk200"><p>Проект перечитан. Эти файлы старше моделей или документов, из которых сделаны.</p><label class="option"><input type="checkbox" data-all200 checked><b>Все файлы</b></label><div class="list200">'+
  groups.map(g=>'<fieldset><label class="option"><input type="checkbox" data-group200 checked><b>'+g.title+'</b><small class="muted"></small></label>'+g.items.map(line).join('')+'</fieldset>').join('')+'</div>'+
  notes.map(t=>'<p class="muted">'+esc(t)+'</p>').join('')+'<p class="muted">Прежние чертежи останутся в резервной копии, прежние PDF в папке Old. Всё это время КОМПАС занят.</p></div>',()=>{
  const on=new Set(ticks.filter(b=>b.checked).map(b=>b.value)),chosen=list.filter(x=>on.has(x.key))
  setTimeout(()=>task(chosen.some(x=>x.late)?'Перестраиваю чертежи…':'Делаю PDF…',()=>staleRun200(chosen)),0)
 },'Обновить')
 const ticks=ticks200($('pdfAsk200'),'Обновить')
}
// The ticks of a list by kinds: one for all, one for each kind; the button says how many are chosen. Used by pdfAsk200 (90-graph200.js) too.
function ticks200(box,verb){
 const all=box.querySelector('[data-all200]'),ticks=[...box.querySelectorAll('.list200 input[value]')]
 const count=()=>{
  for(const g of box.querySelectorAll('fieldset')){const own=[...g.querySelectorAll('input[value]')],m=own.filter(b=>b.checked).length,head=g.querySelector('[data-group200]');head.checked=m===own.length;head.indeterminate=m>0&&m<own.length;g.querySelector('small').textContent=m<own.length?m+' из '+own.length:own.length}
  const n=ticks.filter(b=>b.checked).length;all.checked=n===ticks.length;all.indeterminate=n>0&&n<ticks.length;$('ok').disabled=!n;$('ok').textContent=verb+' · '+n}
 box.onchange=e=>{const part=e.target===all?box:'group200' in e.target.dataset?e.target.closest('fieldset'):null;if(part)for(const b of part.querySelectorAll('input[value]'))b.checked=e.target.checked;count()}
 count()
 return ticks
}
// The drawings go in one request: one line in «История», one undo. One that fails keeps its former file and does not stop the others.
async function staleRun200(chosen){
 const name=key=>baseName77(snapshot.files[key]||''),bad=[],late=chosen.filter(x=>x.late).map(x=>x.key),done=new Set(),fresh=[];let step='',warning=''
 if(late.length){
  const res=await request('/cdw',{renew:late,skips:dimsSkips200(late)});step=res.step||'';warning=res.warning||''
  for(const x of res.items){if(x.error||x.note)bad.push(name(x.key)+' · '+(x.error||x.note));else{done.add(x.key);fresh.push(x)}}
  if(step)zones200.step=step
  await renewSeen200([...done])
 }
 // The PDF of a drawing that was not rebuilt would only look fresh.
 const pdfs=chosen.filter(x=>x.pdf&&(!x.late||done.has(x.key))),draws=pdfs.filter(x=>x.kind==='cdw').map(x=>x.key),specs=pdfs.filter(x=>x.kind==='spw').map(x=>x.key);let made=0
 if(pdfs.length){
  busy('Делаю PDF…')
  try{
   const res=await request('/export',{ids:data.filter(r=>r.docs?.some(k=>draws.includes(k))).map(r=>r.uid),drawKeys:draws,specs,outsideSpec:specs.length>0,export43:look.export43||{},outName77:{sep:look.outSep77??' - ',name:look.outName77!==false,format:look.outFormat200!==false},formats:draws.length?['pdf']:[],stepTypes:[],watermark:null,stay130:true,...step?{step}:{}})
   made=res.done.length;bad.push(...res.skipped.filter(x=>!x.startsWith('Архив · ')))
   if(made)await exported200(res)
   zones200.key='';await zonesLoad200();zonesPaint200()
  }catch(e){bad.push('PDF · '+e.message)}
 }
 for(const key of done)renewSheets200(key)
 if(done.size&&drawShown200())refreshDrawings77()
 noteStatus('Обновлено · чертежей '+done.size+' · PDF '+made+dimsRenewed200(fresh)+(warning?' · '+warning:''))
 if(bad.length)modal('Обновлено не всё','<p>Чертежей обновлено: '+done.size+', PDF: '+made+'. Остальное осталось прежним.</p><div class="review">'+bad.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>')
}
