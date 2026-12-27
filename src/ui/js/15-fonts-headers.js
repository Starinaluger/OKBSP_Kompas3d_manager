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
function verticalHead200(kind,key){
 const settings=look.verticalHeads200?.[kind]
 return settings?.[key]??settings?.all??false
}
function orientHead200(cell,kind,key){
 const vertical=key!=null&&verticalHead200(kind,key)
 cell.classList.toggle('verticalHead200',vertical)
 if(!vertical||cell.querySelector(':scope > .head,:scope > .dwTitle,:scope > .verticalLabel200'))return
 const text=[...cell.childNodes].find(n=>n.nodeType===3&&n.textContent.trim())
 if(!text)return
 const label=document.createElement('span')
 label.className='verticalLabel200'
 text.replaceWith(label)
 label.append(text)
}
function directionActions200(kind,key){
 const on=verticalHead200(kind,key),all=!!look.verticalHeads200?.[kind]?.all
 function apply(group){
  const prefs=look.verticalHeads200??={}
  prefs[kind]=group?{all:!all}:{...prefs[kind],[key]:!on}
  savePrefs()
  if(kind==='folder')drawFiles111()
  else updateHeaders38()
 }
 return [[(on?'✓  ':'')+'Вертикальный заголовок',()=>apply(false)],
  [all?'Все заголовки горизонтально':'Все заголовки вертикально',()=>apply(true)]]
}
function updateHeaders38(){
 const sections=[
  [document.getElementById('heads'),document.getElementById('rows'),'main',td=>td.dataset.col],
  [$('heads2'),$('rows2'),'main',td=>td.dataset.col],
  [$('dwHead'),$('dwBody'),'draw',td=>td.dataset.col],
  [$('specHeaders'),$('specRows'),'spec',td=>td.dataset.specCol],
  [$('buyHeader'),$('buyRows'),'buy',(td,i)=>i],
  [$('outside').querySelector('thead tr'),$('candidates'),'outside',(td,i)=>i]
 ]
 const specKeys=['spDocument','type','spMark','spParent','pdf','preview','docs']
 const outsideKeys=['','docs','type','size','parentName']
 for(let [header,body,kind,getKey] of sections){
  let cells=[...header.cells],keys=cells.map(getKey),folded=keys.map(k=>k!==undefined&&foldedColumn38(kind,k))
  for(let [i,cell] of cells.entries()){
   let tag=kind==='spec'?specKeys[keys[i]]:kind==='outside'?outsideKeys[i]:kind==='buy'?cell.dataset.buySort:keys[i]
   cell.dataset.fontCol38=fontColumn38(tag||'')
   if(kind!=='outside'||i)orientHead200(cell,kind,keys[i])
   const head=cell.querySelector('.head,.dwTitle')
   head?.classList.toggle('moded200',!!head.querySelector('.modes80'))
   cell.classList.toggle('folded38',folded[i])
   if(folded[i]){
    if(!('title38' in cell.dataset))cell.dataset.title38=cell.title
    cell.title='Развернуть · '+((cell.querySelector(':is(.head,.dwTitle)>span')||cell).textContent.trim()||extraGroups38[kind==='buy'?'buyHeader':'outside']?.title[i]||'Столбец')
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
for(let id of ['heads','rows','heads2','rows2','dwHead','dwBody','specHeaders','specRows','buyHeader','buyRows','candidates'])
 headerObserver38.observe($(id),{childList:true})
function headerColumn38(target){
 const th=target.closest('th')
 if(!th)return
 if(th.closest('#heads,#heads2')&&th.dataset.col)return ['main',th.dataset.col,th]
 if(th.closest('#dwHead')&&th.dataset.col)return ['draw',th.dataset.col,th]
 if(th.closest('#specHeaders'))return ['spec',th.dataset.specCol,th]
 if(th.closest('#buyHeader'))return ['buy',th.cellIndex,th]
 if(th.closest('#outside')&&th.cellIndex)return ['outside',th.cellIndex,th]
}
// The right button opens the menu of a column.
function columnMenu106(e,kind,key,th){
 const folded=foldedColumn38(kind,key),title=kind==='spec'?specTitles33[key]:extraGroups38[kind==='buy'?'buyHeader':'outside'].title[key]
 const name=kind==='main'?cols[key][0]:kind==='draw'?drawTitles[key]:title
 const actions=[[folded?'Развернуть столбец':'Свернуть столбец',()=>toggleColumn38(kind,key)]]
 actions.push(...directionActions200(kind,key))
 // The header may be drawn again while the menu is open, so its buttons are looked up on the click.
 const header=th.parentNode,at=th.cellIndex,press=selector=>()=>header.cells[at]?.querySelector(selector)?.click()
 if(!folded){
  const modes=[...th.querySelectorAll('[data-mode80]')]
  if(modes.length)actions.push(null,...modes.map(b=>{
   const on=b.getAttribute('aria-pressed')==='true'
   return [(on?'✓  ':'')+(b.title||b.textContent),on?()=>{}:press('[data-mode80="'+b.dataset.mode80+'"]')]
  }))
  const draw=$('dwHead').column106,buyKey=th.dataset.buySort
  const sorting=kind==='main'&&!['preview','docs'].includes(key)?[sortKey===key?direction:0,dir=>sortMain110(key,dir),true]:
   kind==='draw'&&th.querySelector('[data-sort],[data-file-sort]')?[draw.sort().key===key?draw.sort().dir:0,dir=>draw.setSort(dir?key:'',dir||1),true]:
   kind==='spec'&&+key<5?[flat&&specSort===+key?specDirection:0,dir=>sortSpecs110(+key,dir),true]:
   kind==='buy'&&buyKey?[buySort===buyKey?buyDir:0,dir=>{buySort=buyKey;buyDir=dir;showBuy()}]:null
  if(sorting){
   const [now,set,reset]=sorting
   actions.push(null,...[[1,'По возрастанию'],[-1,'По убыванию']].map(([dir,text])=>[(now===dir?'✓  ':'')+text,()=>set(dir)]))
   if(reset&&now)actions.push(['Снять сортировку',()=>set(0)])
  }
  const filter=['.filter','[data-filter]','[data-spec-filter77]'].find(x=>th.querySelector(x)),grip=th.querySelector('.resize,.dwGrip')
  if(filter||grip)actions.push(null)
  if(filter)actions.push(['Фильтр…',press(filter)])
  if(grip)actions.push(['Сбросить ширину',()=>header.cells[at]?.querySelector('.resize,.dwGrip')?.dispatchEvent(new MouseEvent('dblclick',{bubbles:true}))])
 }
 if(kind==='main')actions.push(null,[(pinCols190().includes(key)?'✓  ':'')+'Не прокручивать',()=>togglePin190(key)],['Скрыть столбец',()=>hideCol(key),visibleCols().length<=1],[look.noTicks200?'Показать столбец с галочками':'Скрыть столбец с галочками',()=>showTicks200(!!look.noTicks200)],['Выбор столбцов…',()=>$('choose').click()])
 if(kind==='draw')actions.push(null,['Скрыть столбец',()=>$('dwHead').column106.hide(key),drawKeys.length<=1],['Выбор столбцов…',()=>$('dwColumns').click()])
 if(kind==='spec')actions.push(null,['Скрыть столбец',()=>{
  if(+key===5)look.specPreview42=false
  look.specCols=specCols33().filter(k=>k!==+key);savePrefs();renderSpecs()
 },+key===0],['Выбор столбцов…',()=>$('specChoose').click()])
 openMenu(e,name||'Столбец',actions)
}
document.addEventListener('contextmenu',e=>{
 const col=headerColumn38(e.target)
 if(!col)return
 e.preventDefault();e.stopImmediatePropagation()
 columnMenu106(e,...col)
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
