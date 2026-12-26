// «Чёрный лист» (the user's request of 2026-12-26): «PDF» and «CDW» have a switch each (look.paperDark200, look.stripDark200) and colours
// of their own, look.darkSheet200 = {pdf|cdw: {paper, ink}}. Only the look on the screen: the files, the print and the PDFs stay white.
// Without own colours the sheet is drawn as before, by invert(.88). With them the picture is turned over, so that a coloured line keeps
// its hue, and then black becomes the colour of the paper and white that of the lines, channel by channel (an SVG filter).
const darkBase200={paper:'#1f1f1f',ink:'#e0e0e0'}
function darkOn200(cdw){return !!(cdw?look.stripDark200:look.paperDark200)}
const darkSide200=cdw=>cdw?'cdw':'pdf'
function darkColors200(cdw){return {...darkBase200,...look.darkSheet200?.[darkSide200(cdw)]}}
function darkFilter200(id,{paper,ink}){
 let svg=$('darkDefs200')
 if(!svg){
  document.body.insertAdjacentHTML('beforeend','<svg id="darkDefs200" width="0" height="0" style="position:fixed;left:0;top:0" aria-hidden="true"></svg>')
  svg=$('darkDefs200')
 }
 const at=(c,i)=>parseInt(c.slice(1+2*i,3+2*i),16)/255,name='dark_'+id+'_200',key=paper+ink
 let f=document.getElementById(name)
 if(f?.dataset.key!==key){
  f?.remove()
  svg.insertAdjacentHTML('beforeend','<filter id="'+name+'" data-key="'+key+'" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feComponentTransfer>'+['R','G','B'].map((c,i)=>'<feFunc'+c+' type="linear" slope="'+(at(ink,i)-at(paper,i)).toFixed(4)+'" intercept="'+at(paper,i).toFixed(4)+'"/>').join('')+'</feComponentTransfer></filter>')
 }
 return 'invert(1) hue-rotate(180deg) url(#'+name+')'
}
// The variables are read by 22-halves.css and 32-field200.css.
function darkPaint200(el,cdw){
 const own=look.darkSheet200?.[darkSide200(cdw)],c=darkColors200(cdw),set=(k,v)=>own?el.style.setProperty(k,v):el.style.removeProperty(k)
 set('--darkFilter200',own&&darkFilter200(darkSide200(cdw),c))
 set('--darkPaper200',c.paper);set('--darkInk200',c.ink);set('--darkRule200','color-mix(in srgb,'+c.ink+' 62%,'+c.paper+')')
}
// ---- «Настройки»
function darkContrast200(a,b){
 const lum=c=>[0,1,2].map(i=>parseInt(c.slice(1+2*i,3+2*i),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)
 const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p)
 return (x+.05)/(y+.05)
}
function darkCard200(){
 const row=cdw=>{
  const id=darkSide200(cdw),c=darkColors200(cdw),pick=(k,t)=>'<label>'+t+'<input type="color" data-dark200="'+k+'" value="'+c[k]+'"></label>'
  return '<div class="set74 darkRow200" data-darkside200="'+id+'"><span>'+(cdw?'Чёрный лист CDW':'Чёрный лист PDF')+'<small></small></span><span class="darkPick200">'+
   '<svg viewBox="0 0 84 34" width="84" height="34" aria-hidden="true"><rect width="84" height="34" rx="3"/><g fill="none" stroke-width="1.6"><path d="M8 24V10h30v14zM16 10v14"/><path d="M8 29h30M44 17a8 8 0 1 0 16 0a8 8 0 1 0-16 0M41 17h22" stroke-width=".8"/></g><text x="66" y="21" font-size="11">12</text></svg>'+
   pick('paper','Фон')+pick('ink','Линии')+'<button type="button" data-darkback200 title="Вернуть исходные цвета">Как было</button></span></div>'
 }
 queueMicrotask(()=>document.querySelectorAll('.darkRow200').forEach(darkSample200))
 return card74('Чёрный лист',row(false)+row(true)+'<p class="muted">Включается в «Просмотре»: «Вид» → «Чёрный лист», отдельно для PDF и CDW. Меняется только вид на экране, файлы и печать остаются белыми. Цветные линии и картинки на таком листе меняют оттенок.</p>')
}
const darkRowColors200=row=>Object.fromEntries([...row.querySelectorAll('[data-dark200]')].map(i=>[i.dataset.dark200,i.value]))
function darkSample200(row){
 const {paper,ink}=darkRowColors200(row),svg=row.querySelector('svg'),weak=darkContrast200(paper,ink)<3,note=row.querySelector('small')
 svg.querySelector('rect').style.fill=paper;svg.querySelector('g').style.stroke=ink;svg.querySelector('text').style.fill=ink
 note.textContent=weak?'Линии почти сливаются с фоном':'Фон и линии на экране';note.classList.toggle('bad',weak)
 row.querySelector('button').disabled=paper===darkBase200.paper&&ink===darkBase200.ink
}
document.addEventListener('input',e=>{const row=e.target.matches?.('[data-dark200]')&&e.target.closest('.darkRow200');if(row)darkSample200(row)})
document.addEventListener('click',e=>{
 const row=e.target.closest?.('[data-darkback200]')?.closest('.darkRow200')
 if(!row)return
 for(const i of row.querySelectorAll('[data-dark200]'))i.value=darkBase200[i.dataset.dark200]
 darkSample200(row)
})
function darkRead200(){
 const all={}
 for(const row of document.querySelectorAll('.darkRow200')){const c=darkRowColors200(row);if(c.paper!==darkBase200.paper||c.ink!==darkBase200.ink)all[row.dataset.darkside200]=c}
 if(Object.keys(all).length)look.darkSheet200=all;else delete look.darkSheet200
 if(strip190.box)stripDark200()
}
