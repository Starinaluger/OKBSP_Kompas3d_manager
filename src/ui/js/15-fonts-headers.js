const extraGroups38={
 buyHeader:{body:'buyRows',kind:'buy',title:['Наименование','Обозначение','Материал','Веток','Всего, шт.']},
 outside:{body:'candidates',kind:'outside',title:['','Файл','Тип','Размер','Связи в проекте']}
}
const columnAlias38={stampMass:'mass',parent:'parentName',spDocument:'file',spMark:'mark',spParent:'parentName'}
function fontColumn38(k){return columnAlias38[k]||k}
function fontScope38(){
 const keys=look.fontColumns38
 return Array.isArray(keys)?':is('+keys.map(k=>'[data-font-col38="'+CSS.escape(k)+'"]').join(',')+(keys.length?'':'#noFontColumn38')+')':''
}
function fontChooser38(){
 const titles={...drawTitles,...Object.fromEntries(Object.entries(cols).map(([k,v])=>[k,v[0]])),file:'Документ / чертёж',parents:'Веток'}
 const keys=[...new Set(Object.keys(titles).map(fontColumn38))]
 return '<details id="fontCols38"><summary>Столбцы для размера, жирного и курсива</summary><label><input id="allFontCols38" type="checkbox" '+(!Array.isArray(look.fontColumns38)?'checked':'')+'> Все столбцы</label><div class="fontList38">'+keys.map(k=>'<label><input type="checkbox" data-font-choice38 value="'+esc(k)+'" '+(!Array.isArray(look.fontColumns38)||look.fontColumns38.includes(k)?'checked':'')+'> '+esc(titles[k]||k)+'</label>').join('')+'</div></details>'
}
function appearance38(){
 let s=$('scopedFonts38')
 if(!s){s=document.createElement('style');s.id='scopedFonts38';document.head.append(s)}
 const target='main table :is(th,td)'+fontScope38()
 s.textContent='body.usersize '+target+',body.usersize '+target+' :is(.note,button,.tag,b,textarea){font-size:var(--size)!important}'+
  'body.allBold '+target+',body.allBold '+target+' :is(button,b,input,textarea,.tag,span){font-weight:700!important}'+
  'body.allItalic '+target+',body.allItalic '+target+' :is(button,input,textarea,.tag,span){font-style:italic!important}'
 $('pki').hidden=!!look.hidePki38;$('other33').hidden=!!look.hideOther38
}
function foldedColumn38(kind,key){return (look.foldedCols38?.[kind]||[]).includes(String(key))}
function toggleColumn38(kind,key){
 key=String(key)
 let settings=look.foldedCols38??={},items=settings[kind]??=[]
 settings[kind]=items.includes(key)?items.filter(k=>k!==key):[...items,key]
 savePrefs()
 if(kind==='main')size()
 if(kind==='draw')drawWidths()
 if(kind==='spec')specWidths36()
 updateHeaders38()
}
function gridSide38(scroll=false){
 document.body.dataset.align38=look.align38==='right'?'right':'left'
 document.body.dataset.side42=panelSide42()
 if(scroll)dwGrid.style.removeProperty('--offset39')
 for(let [body,dock] of docks36){
  dock.querySelector('div button:last-child').title='Скрыть панель предпросмотра'
 }
 if(scroll)for(let panel of document.querySelectorAll('.panel,.dwGrid'))
  panel.scrollLeft=look.align38==='right'?panel.scrollWidth-panel.clientWidth:0
}
function updateHeaders38(){
 const sections=[
  [heads,$('rows'),'main',td=>td.dataset.col],
  [$('dwHead'),$('dwBody'),'draw',td=>td.dataset.col],
  [$('specHeaders'),$('specRows'),'spec',td=>td.dataset.specCol],
  [$('buyHeader'),$('buyRows'),'buy',(td,i)=>i],
  [$('outside').querySelector('thead tr'),$('candidates'),'outside',(td,i)=>i]
 ]
 const specKeys=['spDocument','type','spMark','spParent','pdf','preview']
 const outsideKeys=['','docs','type','size','parentName']
 for(let [header,body,kind,getKey] of sections){
  let cells=[...header.cells],keys=cells.map(getKey),folded=keys.map(k=>k!==undefined&&foldedColumn38(kind,k))
  for(let [i,cell] of cells.entries()){
   let tag=kind==='spec'?specKeys[keys[i]]:kind==='outside'?outsideKeys[i]:kind==='buy'?cell.dataset.buySort:keys[i]
   cell.dataset.fontCol38=fontColumn38(tag||'')
   cell.classList.toggle('folded38',folded[i])
   if(folded[i]){
    if(!('title38' in cell.dataset))cell.dataset.title38=cell.title
    cell.title='Развернуть · '+(cell.textContent.trim()||extraGroups38[kind==='buy'?'buyHeader':'outside']?.title[i]||'Столбец')
   }else if('title38' in cell.dataset){cell.title=cell.dataset.title38;delete cell.dataset.title38}
  }
  for(let row of body.rows){
   if(row.cells.length!==cells.length)continue
   for(let [i,cell] of [...row.cells].entries()){
    cell.dataset.fontCol38=cells[i].dataset.fontCol38
    cell.classList.toggle('folded38',folded[i])
   }
  }
  if(kind==='buy'||kind==='outside'){
   let t=header.closest('table'),columns=t.querySelector('colgroup')
   if(kind==='outside'){
    for(let [i,cell] of cells.entries()){
     if(!('width38' in cell.dataset))cell.dataset.width38=cell.style.width
     cell.style.width=folded[i]?foldWidth38+'px':cell.dataset.width38
    }
   }else if(columns){
    for(let [i,col] of [...columns.children].entries()){
     if(!('width38' in col.dataset))col.dataset.width38=col.style.width
     col.style.width=folded[i]?foldWidth38+'px':col.dataset.width38
    }
   }
  }
 }
}
const headerObserver38=new MutationObserver(updateHeaders38)
for(let id of ['heads','rows','dwHead','dwBody','specHeaders','specRows','buyHeader','buyRows','candidates'])
 headerObserver38.observe($(id),{childList:true})
function headerColumn38(target){
 const th=target.closest('th')
 if(!th)return
 if(th.closest('#heads')&&th.dataset.col)return ['main',th.dataset.col,th]
 if(th.closest('#dwHead')&&th.dataset.col)return ['draw',th.dataset.col,th]
 if(th.closest('#specHeaders'))return ['spec',th.dataset.specCol,th]
 if(th.closest('#buyHeader'))return ['buy',th.cellIndex,th]
 if(th.closest('#outside')&&th.cellIndex)return ['outside',th.cellIndex,th]
}
document.addEventListener('contextmenu',e=>{
 if(e.target.closest('#dwHead th[data-col=file]')){
  e.preventDefault();e.stopImmediatePropagation();$('dwHead').fileMenu70?.(e);return
 }
 const col=headerColumn38(e.target)
 if(!col)return
 e.preventDefault();e.stopImmediatePropagation()
 toggleColumn38(col[0],col[1])
},true)
document.addEventListener('click',e=>{
 const col=headerColumn38(e.target)
 if(!col||!col[2].classList.contains('folded38'))return
 e.preventDefault();e.stopImmediatePropagation()
 toggleColumn38(col[0],col[1])
},true)
gridSide38()
appearance38()
updateHeaders38()
