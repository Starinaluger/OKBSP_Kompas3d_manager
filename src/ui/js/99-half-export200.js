// The export in the header of each half (the user's request of 2026-12-24: «свой блок с экспортом чтобы не ходить далеко»): PDF, PDF with
// the mark, STEP, Excel, the window of the export and the printing. These are the commands of the toolbar (export42 and step130 in 17-export.js,
// printFiles112 in 18-viewer.js), only what they work with is told by the half (outWhat200): the chosen rows of its table, or the row in
// place when nothing is chosen; the sheet in place of «Просмотр»; the specification of «СП»; the object of «Граф»; the chosen files.
// The hint names it before the click. In a narrow half the six buttons are one, with the same commands in a menu.
Object.assign(paths,{
 outPdf200:'M6 2.5h8.5L19 7v14.5H6zM14.5 2.5V7H19M9 12h7M9 15h7M9 18h4',
 outMark200:'M6 2.5h8.5L19 7v14.5H6zM14.5 2.5V7H19M8.7 14.5l4-4M9.5 18.7l6.7-6.7M14 19l2.3-2.3',
 outExcel200:'M6 2.5h8.5L19 7v14.5H6zM14.5 2.5V7H19M9.7 11.5l5.6 7M15.3 11.5l-5.6 7',
 outStep200:'M10 2.5 3 6v7.5l7 3.5 7-3.5V6zM3 6l7 3.5L17 6M10 9.5V17M13 20.500h8M18.5 18l2.5 2.5-2.5 2.5'
})
const outSet200=[
 ['pdf','outPdf200','PDF'],['mark','outMark200','PDF с водяным знаком'],['step','outStep200','STEP'],['excel','outExcel200','Excel'],['all','mOut200','Экспорт с выбором'],['print','mPrint200','Печать']]
{
 for(const head of halves190.bar.querySelectorAll('.halfHead190'))head.querySelector('.halfMax190').insertAdjacentHTML('beforebegin',
  '<span class="halfOut200" role="group" aria-label="Экспорт из этой половины">'+outSet200.map(([k,sign,name])=>'<button type="button" data-out200="'+k+'" title="'+name+'" aria-label="'+name+'">'+icon(sign)+'</button>').join('')+
  '<button type="button" class="outMore200" data-out200="more" title="Экспорт и печать" aria-label="Экспорт и печать" aria-haspopup="menu">'+icon('mOut200')+'</button></span>')
 const at=e=>{const b=e.target.closest?.('[data-out200]');return b&&{b,k:b.dataset.out200,w:b.closest('[data-half190]').dataset.half190}}
 halves190.bar.addEventListener('click',e=>{const t=at(e);if(t)t.k==='more'?outMore200(e,t.w):outRun200(t.w,t.k)})
 halves190.bar.addEventListener('contextmenu',e=>{
  const t=at(e)
  if(!t)return
  e.preventDefault();e.stopPropagation()
  if(t.k==='more')outMore200(e,t.w)
  else if(t.k==='excel')excelStyleDialog122()
  else if(t.k==='pdf'||t.k==='mark')outPdfMenu200(e,t.w,t.k)
  else if(t.k!=='print')exportSettings43()
 })
 // The hint is made when the mouse comes: what is chosen changes all the time.
 halves190.bar.addEventListener('pointerover',e=>{
  const t=at(e)
  if(!t||t.b.contains(e.relatedTarget)||!snapshot?.project)return
  if(t.k==='excel')return void(t.b.title='Excel\nВсё изделие; типы позиций и столбцы выбираются в окне\nПКМ — оформление')
  const what=outWhat200(t.w)
  t.b.title=t.k==='more'?'Экспорт и печать\n'+what.say:outSet200.find(x=>x[0]===t.k)[2]+'\n'+(what.none?what.say:outSay200(t.k,what))+(t.k==='pdf'?'\nПКМ — все видимые, папки экспорта':t.k==='mark'?'\nПКМ — надпись и прозрачность':t.k==='print'?'':'\nПКМ — папки экспорта')
 })
}
const outCount200=(n,one,few,many)=>n+' '+(n%10===1&&n%100!==11?one:n%10>1&&n%10<5&&(n%100<10||n%100>20)?few:many)
function outSay200(k,what){
 const s=what.one,docs=[s.drawKeys.length&&outCount200(s.drawKeys.length,'чертёж','чертежа','чертежей'),s.specs.length&&outCount200(s.specs.length,'спецификация','спецификации','спецификаций')].filter(Boolean).join(', ')
 if(what.files&&k!=='step')return what.say
 return what.say+' · '+(k==='step'?s.ids.length?outCount200(s.ids.length,'модель','модели','моделей'):'нет модели':docs||'нет чертежа и СП')
}
// The scope of rows: everything that belongs to them.
const outRows200=list=>({ids:[...new Set(list.map(r=>r.uid))],drawKeys:[...new Set(list.flatMap(r=>r.docs||[]))],specs:[...new Set(list.flatMap(r=>r.spw||[]))]})
const outName200=r=>[shortIndex(r),plain150(r.name||'')].filter(Boolean).join(' ')||'строка'
const outFile200=key=>baseName77(snapshot.files[key]||'')
// {one, all, say, none, print()}: what the commands of a half take, the same of all it shows, its name for the hint. Nothing is changed here.
function outWhat200(w){
 const view=halfView200(w),none=say=>({one:{ids:[],drawKeys:[],specs:[]},all:null,say,none:true,print:()=>[]})
 const pdfs=(rows,specs)=>[...rows.map(r=>({name:r.name,key:r.pdf?.[0]})),...specs.map(k=>({name:outFile200(k),key:snapshot.specPdf?.[k]}))]
 if(view==='tree'||view==='tree2')return inSide200(view==='tree2'?2:1,()=>{
  const one=scope42(false,false),all=scope42(true,false),marks=[...$('rows').querySelectorAll('[data-sp42]:checked')].map(b=>b.value),rows=shown.map(x=>x.r).filter(r=>selected.has(r.id)&&!r.excluded),n=rows.length+marks.length
  if(n)return {one,all,say:'Выделено · '+n,print:()=>pdfs(rows,marks)}
  const spw=cursorRow40?.isConnected&&cursorRow40.dataset.spw42,r=anchor!=null&&data[anchor]
  if(spw)return {one:{ids:[],drawKeys:[],specs:[spw]},all,say:outFile200(spw),print:()=>pdfs([],[spw])}
  return r?{one:outRows200([r]),all,say:outName200(r),print:()=>pdfs([r],[])}:{...none('Выделите строки'),all}
 })
 if(view==='dw'){
  const one=scope42(false,true),all=scope42(true,true),n=one.drawKeys.length
  if(n)return {one,all,say:'Отмечено',print:()=>$('dwBody').prints112?.()||[]}
  const tr=$('dwBody').querySelector('tr.at200')||$('dwBody').querySelector('tr.cursor40'),row=tr&&scopePreview46(tr)
  return row?{one:row,all,say:outFile200(row.drawKeys[0]||row.specs[0]),print:()=>pdfs(data.filter(r=>row.ids.includes(r.uid)).slice(0,1),row.specs)}:{...none('Отметьте чертежи'),all}
 }
 if(stripNo200(view))return inStrip200(stripNo200(view),()=>{
  const p=strip190.pages[strip190.current]
  if(!p)return none('Нет листа')
  return {one:{...lookScope200([p]),ids:[p.r.uid]},all:lookScope200(strip190.pages),say:outFile200(p.key)||outName200(p.r),print:()=>[{name:p.r.name,key:p.pdf?p.key:null}]}
 })
 if(view==='sp'){
  const r=data[halfDock190(w)?.sheet150]
  return r?.spw?.length?{one:{ids:[r.uid],drawKeys:[],specs:[...r.spw]},all:null,say:outName200(r),print:()=>pdfs([],r.spw)}:none('Нет спецификации')
 }
 if(view==='graph'){
  const hold=$('graphPanel200').hold200,pick=anchor!=null&&data[anchor],r=hold&&data.find(x=>x.uid===hold.center)||(pick&&!pick.out182?pick:root)
  return r?{one:outRows200([r]),all:null,say:outName200(r),print:()=>pdfs([r],r.spw||[])}:none('Нет объекта')
 }
 if(view==='files'){
  const list=files111.ticks?.size&&looking111()?[...files111.ticks.values()]:chosen111()
  if(!list.length)return none('Выберите файлы')
  const own=(ext,test)=>free111?[]:list.filter(x=>x.ext===ext&&data.some(r=>test(r,x))).map(x=>x.key)
  const models=free111?[]:data.filter(r=>r.file&&list.some(x=>x.key===r.file))
  return {files:list,one:{ids:[...new Set(models.map(r=>r.uid))],drawKeys:own('.cdw',(r,x)=>r.docs?.includes(x.key)),specs:own('.spw',(r,x)=>r.a&&r.spw?.includes(x.key))},all:null,say:'Выбрано файлов · '+list.length,print:()=>list.map(printable111)}
 }
 return none('Здесь нечего выпускать')
}
function outRun200(w,k,whole=false){
 activeHalf190(w)
 // The table of the whole product; the side only tells whether a tree or a list is offered first.
 if(k==='excel')return inSide200(halfView200(w)==='tree2'?2:1,()=>$('excel').onclick())
 const what=outWhat200(w),s=whole?what.all:what.one,sorry=text=>'<p>'+(what.none?esc(what.say):text)+'.</p>'
 if(k==='print')return printFiles112(what.print())
 if(k==='all')return what.none&&!what.all?modal('Экспорт файлов',sorry('')):export42(false,false,{...s,all200:what.all})
 if(k==='step')return s.ids.length?step130(s):modal('STEP',sorry('У выбранного нет модели'))
 if(k==='mark'&&what.files)return water111(what.files)
 if(!s.drawKeys.length&&!s.specs.length)return modal('PDF',sorry('У выбранного нет чертежа и спецификации'))
 export42(true,k==='mark',s)
}
function outPdfMenu200(e,w,k){
 const what=outWhat200(w),n=what.all?what.all.drawKeys.length+what.all.specs.length:0,name=k==='mark'?'PDF + знак':'PDF'
 openMenu(e,name,[[name+' · '+what.say,()=>outRun200(w,k),!!what.none],[name+' · все видимые'+(n?' · '+n:''),()=>outRun200(w,k,true),!n],null,...(k==='mark'?[['Водяной знак…',()=>watermark43(e)]]:[]),['Папки экспорта…',exportSettings43]])
}
function outMore200(e,w){
 const b=e.target.closest('button'),r=b.getBoundingClientRect(),what=outWhat200(w)
 openMenu({preventDefault(){},target:b,clientX:r.left,clientY:r.bottom+3},'Экспорт · '+what.say,[...outSet200.map(([k,,name])=>[k==='all'?'Экспорт с выбором…':k==='excel'?'Excel…':name,()=>outRun200(w,k)]),null,['Водяной знак…',()=>watermark43(e)],['Папки экспорта…',exportSettings43]])
}
