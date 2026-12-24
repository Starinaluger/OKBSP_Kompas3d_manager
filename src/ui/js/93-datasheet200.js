// The datasheets of bought parts and other goods (18-datasheets.py): a PDF is dropped on the card of the graph or on the row of the table.
const sheetable200=r=>!!r&&r.parent!=null&&!r.out182&&['bought','other','virtual'].includes(typeKey64(r))
// Where a PDF over the window belongs: {r, el — what is lit}.
function pdfTarget200(e){
 const at=e.target.closest?.('[data-pdf200]'),tr=!at&&!e.target.closest?.('#dwBody')&&e.target.closest?.('tr[data-id]')
 const r=at?data.find(x=>x.uid===at.dataset.pdf200):tr?data[+tr.dataset.id]:null
 return local&&sheetable200(r)?{r,el:at?at.querySelector('.me200')||at:tr}:null
}
const pdfOnly200=e=>{const list=[...e.dataTransfer?.items||[]];return list.length>0&&list.every(x=>x.type==='application/pdf')}
let pdfLit200=null
function pdfLight200(el){if(pdfLit200===el)return;pdfLit200?.classList.remove('pdfDrop200');pdfLit200=el;el?.classList.add('pdfDrop200')}
async function dropDatasheet200(at,files){
 if(!at)return modal('Куда привязать PDF','<p>Перетащите PDF на покупное или прочее изделие: на его карточку в графе или на строку в «Структуре».</p>')
 try{window.chrome.webview.postMessageWithAdditionalObjects('FilesDropped',files)}
 catch{return modal('Перенос недоступен','<p>Правая кнопка мыши по изделию → «Привязать даташит…».</p>')}
 for(const f of [...files])if(!await datasheet200(at.r,{action:'attach',drop:f.name}))return
}
// Resolves to true when the next dropped file may follow.
function datasheet200(r,params){
 return new Promise(done=>task(params.action==='detach'?'Отвязываю PDF…':'Привязываю PDF…',async()=>{
  try{
   const res=await request('/datasheet200',{uid:r.uid,...params})
   if(res.cancel)return done(false)
   Object.assign(snapshot.files,res.files)
   for(const list of new Set([data,initial,snapshot.rows]))for(const x of list||[])if(res.rows[x.uid])Object.assign(x,structuredClone(res.rows[x.uid]))
   render();noteStatus(res.said)
   for(const w of new Set([web200,$('graphPanel200').web200]))if(w?.uid===r.uid)w.again?.()
   done(true)
  }catch(e){done(false);throw e}
 }))
}
const pickDatasheet200=r=>datasheet200(r,{action:'attach'})
