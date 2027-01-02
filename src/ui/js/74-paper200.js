// The switch «PDF | CDW» over «Просмотр» (user's request 2026-12-23): the same sheet as the issued PDF has it, or as the file has
// it now, with our edits that are not written yet. The edits lie over the sheet only in «CDW» (63-zones200.js, .pdf200 in
// 22-halves.css); in «PDF» their places stay blue, but the text under them is the text of the PDF.
// Both pictures of a sheet are kept on its page, so a click exchanges them at once and neither the place nor the zoom moves:
// paper200 — the <img> of the PDF, file200 — {img, version} from the file (for a sheet with leaders both are kept in its leaf).
// A click on either part of the switch turns it over: to compare, the mouse need not move.
// Where the sheet of each part of the switch comes from, with the names of the files of the sheet in place.
function fileTips200(p){
 const name=key=>key&&snapshot.files[key]?baseName77(snapshot.files[key]):'',spec=!!p?.spec,own=name(p&&(spec?p.spw:p.pdf?drawingOf200(p):p.key)),pdf=p?.pdf?name(p.key):''
 const turn='\n\nЩелчок по любой половине переключает туда и обратно.'
 return [
  (pdf?(snapshot.archive200?.[p.key]?'Готовый PDF из архива: ':'Готовый PDF: ')+pdf:p?'Готового PDF нет, показан лист из файла КОМПАСа.':'Готовый PDF из папки проекта.')+
   '\nБыстро и без КОМПАСа. Ваших незаписанных правок в нём нет.\nМожет быть старше '+(spec?'СП':'чертежа')+', тогда в подписи листа «PDF старее '+(spec?'СП':'чертежа')+'».'+turn,
  (own?'Файл КОМПАСа: '+own:p?'Файл КОМПАСа для этого листа не найден, показан PDF.':'Лист из файла КОМПАСа.')+
   (spec?'\nЛист для правки: строки из файла и ваши незаписанные правки.':'\nЛист, как он сохранён в файле, сверху ваши незаписанные правки. КОМПАС печатает его во временную папку программы, проект не меняется.')+
   '\nНужен запущенный КОМПАС, первый раз дольше.'+turn+'\nУдерживать: большое окно с тем, что лежит за листом.'
 ]
}
function fileSwitch200(){
 const s=strip190,p=s.bare200?null:s.pages[s.current],cdw=!!look.stripCdw200
 if(!s.box)return
 const file=s.box.querySelector('[data-look200=cdw]'),paper=s.box.querySelector('[data-look200=pdf]')
 text130(file,p?.spec?'SPW':'CDW')
 const tips=fileTips200(p)
 const hint=s.bare200&&stripWire200(s.solidRow)?'Чертежа нет. В просмотре доступна изометрия. Следующий лист откроется в режиме ':''
 paper.title=hint?hint+'PDF':tips[0];file.title=hint?hint+'CDW':tips[1]
 file.setAttribute('aria-pressed',String(cdw));paper.setAttribute('aria-pressed',String(!cdw))
 solidSwitch200(s)
 s.box.classList.toggle('pdf200',!cdw)
 renewPaint200(s)
 stripDark200();marksShow200()
}
function swapSheets200(){
 const s=strip190,cdw=!!look.stripCdw200
 for(const el of s.scroll.querySelectorAll('[data-page190]')){
  const i=+el.dataset.page190,p=s.pages[i],leaf=s.leaves?.get(i)
  if(!el.painted190||!p?.pdf)continue
  text130(el.querySelector('.label190'),stripTitle200(p));el.querySelector('.label190').classList.remove('old200')
  if(leaf){leafPaper200(leaf,p);continue}
  const b=el.querySelector('.sheet190'),img=b.querySelector('img'),paper=img?.dataset.pdf39===p.key
  if(cdw){
   if(paper)el.paper200=img
   if(paper&&el.file200){b.token36=null;b.replaceChildren(el.file200.img);el.fresh200=el.file200.version;p.file200=p.spec?el.fresh200:''}
   continue
  }
  p.file200=''
  // The sheet of the file may still be on its way: the PDF is in place then, and the late one is not taken.
  if(paper){b.token36=null;el.fresh200='';continue}
  if(img&&el.fresh200)el.file200={img,version:el.fresh200}
  el.fresh200=''
  if(el.paper200){b.token36=null;b.replaceChildren(el.paper200)}
  else{el.painted190=false;s.seen.unobserve(el);s.seen.observe(el)}
 }
}
// A sheet of an assembly drawing with its numbers: only the picture under them is exchanged.
function leafPaper200(d,p){
 const now=()=>d.box.querySelector('.leaf190 img'),img=now()
 if(!img)return
 d.file200??=img
 const put=x=>{const old=now();if(old&&old!==x)old.replaceWith(x)}
 if(look.stripCdw200||!p.pdf)return put(d.file200)
 if(d.paper200)return put(d.paper200)
 embedded36(previewUrl37(p.key)+'&hq=1'+(p.page?'&page='+p.page:''),()=>d.box.isConnected&&!!now(),src=>{
  if(!src)return
  const x=d.paper200=new Image()
  x.alt='PDF сборочного чертежа';x.draggable=false;x.src=src
  x.decode().catch(()=>{}).then(()=>{if(!look.stripCdw200)put(x)})
 })
}
