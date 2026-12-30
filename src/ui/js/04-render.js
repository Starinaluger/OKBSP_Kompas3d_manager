// render(): 51-two200.js, for one or two tables.
// Use the final order including inserted SPW and notice rows.
function groupOwners200(rows){
 let previous=null,owner=null,notices=[]
 // The notices under a row stay in its block and do not cut it (the user, 2026-12-30). The ones after the last row close it.
 const close=()=>{
  if(notices.length&&previous?.classList.contains('ownerPrev200')){
   previous.classList.add('ownerNext200')
   notices.forEach((td,i)=>td.classList.add('ownerPrev200',...(i<notices.length-1?['ownerNext200']:[])))
  }
  notices=[]
 }
 for(const tr of rows.rows){
  if(tr.classList.contains('izvRow200')){
   const td=tr.querySelector('[data-owner200]')
   if(td&&previous&&!tr.hidden)notices.push(td)
   continue
  }
  const row=data[tr.dataset.id]
  const cell=tr.querySelector('td[data-key$="-parentName"]')
  const label=cell?.querySelector('.ownerText:not(.outer200)')
  if(!label||row?.parent==null||tr.hidden){
   close();previous=null
   continue
  }
  // An assembly stands by itself: the block of the rows before it ends at its row (the user, 2026-12-27).
  if(row.a){
   close();previous=null
   continue
  }
  if(previous&&owner===row.parent){
   previous.classList.add('ownerNext200')
   cell.classList.add('ownerPrev200')
   for(const td of notices)td.classList.add('ownerPrev200','ownerNext200')
   notices=[]
  }else close()
  previous=cell
  owner=row.parent
 }
 close()
}
// Replace just the toggled branch if surrounding rows still match. The rows of the specifications inside the branch go with it, mainSpecs42
// puts them back. Gives the numbers of the branch, or null when the whole table has to be drawn.
function patchBranch200(body,items,id,html){
 const all=Array.from(body.rows),old=all.filter(tr=>tr.dataset.id!=null)
 const start=items.findIndex(item=>item.r.id===id)
 if(start<0||old[start]?.dataset.id!==String(id))return null
 const branch=branchIds60(id)
 let end=start
 while(end<items.length&&branch.has(items[end].r.id))end++
 let stop=start
 while(stop<old.length&&branch.has(Number(old[stop].dataset.id)))stop++
 if(old.length-stop!==items.length-end)return null
 for(let i=0;i<items.length;i++){
  if(i>=start&&i<end)continue
  const tr=old[i<start?i:i-end+stop]
  if(tr?.dataset.id!==String(items[i].r.id))return null
 }
 const markup=items.slice(start,end).map(html).join('')
 old[start].insertAdjacentHTML('beforebegin',markup)
 for(let i=start;i<stop;i++)old[i].remove()
 for(const tr of all)if(tr.dataset.spw42&&branch.has(+tr.dataset.owner42))tr.remove()
 const lamp=body.querySelector(`[data-iso200="${root.id}"]`)
 if(lamp)lamp.outerHTML=lampBadge200(root)
 branch.over=new Set()
 for(let p=data[id].parent;p!=null;p=data[p].parent)branch.over.add(p)
 return branch
}
function renderSide200(foldId=null){
 syncToolbars55();syncView74()
delete filters.qty
if(buy&&!outside&&!specMode){buyView();return}
document.querySelector('footer .hint').hidden=specMode
if(specMode&&!outside){
adjustView();return
}
$('summary').textContent=''
$('specPanel').hidden=true
$('specTab').classList.remove('active')
let q=$('query').value.trim().toLowerCase(),off200=!!filters.chips182?.size&&!chipsOn200(filters.chips182).length,filter=q||Object.keys(filters).length>(off200?1:0)
prepare43();pairs83=new Set();let issues=issues80=new Map(),dupes=duplicates33(),tips33=notes88=new Map(),drawn88=drawings88()
for(let r of data){let issue=compareNames(r);if(issue)issues.set(r.id,issue)
if(listed83(r,issue))pairs83.add(r.id)
let duplicate=dupes.get(r.filename)||(snapshot.duplicates?.[r.filename]?'Возможный дубль · '+snapshot.duplicates[r.filename]:'')
if(duplicate&&!ignored33(r,'dup'))tips33.set(r.id,duplicate)
if(!fileExcluded72(r)&&ambiguous43.has(r.id)&&!ignored33(r,'idx'))tips33.set(r.id,ambiguous43.get(r.id))
if(r.file&&!fileExcluded72(r)&&nameTypes.has(kind(r))&&!shortIndex(r)&&!ignored33(r,'idx')&&!/PolynomLib|PLib_/i.test(r.filename))tips33.set(r.id,[tips33.get(r.id),'Нет внутреннего индекса в имени файла'].filter(Boolean).join(' · '))}
let check=$('nameCheck'),onlyIssues=!!filters.nameCheck
check.hidden=outside||specMode||!!buy
check.setAttribute('aria-pressed',String(onlyIssues))
check.classList.toggle('hasIssues',issues.size>0)
check.textContent=onlyIssues?'Все строки · ×':!nameTypes.size?'Проверка выкл.':'Расхождения · '+issues.size
check.title=(onlyIssues?'Вернуть предыдущий вид':'Показать расхождения по всему изделию')+' · Строк с расхождениями: '+issues.size
if(!onlyIssues)check.title=nameTypes.size?check.title+' · '+[...nameTypes].map(k=>checkLabels[k]).join(', '):'Выбрать типы для проверки имён'
if(!Number.isInteger(foldId))makeHead()
$('clear').hidden=!filter&&!off200
const area=treeArea200(),found200=r=>(!q||!!findIn200(r,q,drawn88))&&Object.entries(filters).every(([k,s])=>k==='quick'?true:k==='chips182'?chipMatch182(r,s):k==='nameCheck'?pairs83.has(r.id):k==='mass'?massPass34(r,s):k==='owner44'?ownerMatch44(r,s):k==='parentName'?matchOwner33(r,s):s.has(filterValue(r,k))||k==='type'&&s.has('ИЗВ')&&chipHit182(r,'ИЗВ'))
const baseMatch=area?r=>area.ids.has(r.id)&&found200(r):found200
matchForCount=baseMatch
const quick200=r=>!filters.quick||quickMatch(r,[...filters.quick][0])
let match=r=>baseMatch(r)&&quick200(r)
scope200.more=area&&filter?data.filter(r=>!area.ids.has(r.id)&&found200(r)&&quick200(r)).length:0
const signature=JSON.stringify([snapshot.project,area?.id,q,Object.entries(filters).map(([k,v])=>[k,[...v]])])
if(filterSig!==signature){filterSig=signature;filterClosed.clear();filterClosed.structure=false;eyeDone200?.delete(filterClosed)}
foldSet=filter?filterClosed:area?area.folded:closed
// The chips leave what the eye has put out folded; a search by words and the remarks open it, they lead to a row inside.
if(!filter||!q&&Object.keys(filters).every(k=>k==='chips182'))eyeFold200(foldSet,true)
const tree=new Map(),matches=new Set(data.filter(match).map(r=>r.id)),keep=new Set(matches)
$('rows').viewerModels=data.filter(r=>matches.has(r.id))
if(!flat&&(filter||off200))for(let id of matches){
let parent=data[id].parent
while(parent!=null&&!keep.has(parent)&&(!area||area.ids.has(parent))){keep.add(parent);parent=data[parent].parent}
}
// Search and the chips fold the tree (38-tree-search.js): only the found rows and their assemblies stay, everything else is hidden; the assemblies get «М3 · 12 шт».
const fold182=!flat&&!!(q||chipsOn200(filters.chips182).length),hits182=fold182?treeHits182(matches,q):new Map()
for(let r of data)if(keep.has(r.id)){
if(!tree.has(r.parent))tree.set(r.parent,[])
tree.get(r.parent).push(r)
}
shown=[]
function visit(r,rails=[]){
if(!keep.has(r.id))return
let children=branchOrder(tree.get(r.id)||[])
shown.push({r,rails:flat?[]:rails,context:!matches.has(r.id),hasChild:!flat&&(structureSpw200()&&(layer200('rows42')||onlySpecs200())&&r.spw?.length||children.some(x=>!foldSet.structure||!x.a))})
let visibleKids=flat||!foldSet.has(r.id)?children:foldSet.structure&&!eyeOff200(r)?children.filter(x=>x.a):[]
visibleKids.forEach((x,i)=>visit(x,[...rails,i===visibleKids.length-1]))
}
if(flat)shown=data.filter(r=>matches.has(r.id)).map(r=>({r,rails:[]}))
else visit(data[area?area.id:root.id])
sortRows()
 if(out182)shown=outShown182()
const parents60=new Set(data.map(row=>row.parent))
const displayed=shown,sectionVisible=visibleCols().includes('section')
shown=displayed.filter(x=>!x.context)
const rowHTML=({r,rails,context,hasChild})=>{
const level=modelDepth64(r)
const lines=railMarkup64(rails)
const secondLine=indexShowsName63()&&r.name
const code=look.decimal60?r.mark||'—':filenameColumn(r)
const issue77=issues.get(r.id),pair80=issue77?pairs80(r,issue77):{}
let idx=(r.out182||r.outHead182)?'<div class="branch">'+lines+'<span class="indexText63"><span class="indexCode63">'+esc(r.idx||r.name||'—')+'</span>'+(r.name?'<span class="indexName63">'+esc(r.name)+'</span>':'')+'</span></div>':'<div class="branch">'+lines+(!flat?(hasChild?'<button class="plain tw treeSlot64" data-fold aria-label="Свернуть или раскрыть ветку">'+icon(foldSet.has(r.id)?'right':'down')+'</button>':'<i class="treeSlot64" aria-hidden="true"></i>'):'')+'<button class="plain open modelSlot64'+(r.file?'':' missingModel64')+'" data-graph200 data-type200="'+typeKey64(r)+'" title="'+typeName200(r)+' · граф рядом'+(r.file?'':' · нет отдельного файла')+' · правая кнопка — граф в окне, карточка" aria-label="Граф объекта">'+typeIcon200(typeKey64(r))+'</button>'+lampBadge200(r)+marks88(r,drawn88)+'<span class="indexText63 structureIdentity200"><span class="indexCode63" title="'+esc(code)+'">'+(r.excluded?'⊘ ':'')+(look.decimal60&&pair80.mark||shortCode200(esc(code)))+'</span>'+(r.pos130&&layer200('pos')?'<span class="pos130" title="Позиция в спецификации · номер из КОМПАСа">Поз. '+esc(r.pos130)+'</span>':'')+(secondLine||pair80.name!=null?'<span class="indexName63" data-index-name63 title="'+esc(r.name||'')+'">'+(pair80.name??esc(r.name))+'</span>':'')+'</span>'+(context?'':where200(r,q))+(hits182.get(r.id)||sectionCount200(r))+eyeBadge200(r)+'</div>'
// What stands in the cell, for the styles: :has() there made one row restyle all the rows after it (2026-12-27).
idx=idx.replace('class="branch"',()=>'class="branch'+(idx.includes('class="indexText63')?' branchText200':'')+(idx.includes('<i class="treeSlot64"')?' branchSlot200':'')+'"')

let cells={idx,fname:!r.file?'—':'<span class="ndText">'+(issue77&&r.idx.endsWith(fileTitle77(r))&&fileTitle77(r).endsWith(issue77.fileTitle)?esc(fileTitle77(r).slice(0,fileTitle77(r).length-issue77.fileTitle.length))+pair80.file:esc(fileTitle77(r)))+'</span>',preview:visibleCols().includes('preview')?thumbCell(r,false,structurePdfs200(r)[0]||null):'',parentName:parentCell(r),comment:(r.out182||r.outHead182)?'':'<input class="note" aria-label="Комментарий" maxlength="8000" title="Общий комментарий к модели" placeholder="Написать…" value="'+esc(notes[r.uid]||'')+'">',pdf:r.pdf.length?'<button class="plain pdf" data-pdf title="'+esc(baseName77(snapshot.files[r.pdf[0]]))+'">'+icon('doc')+esc(pdf33Title(r.pdf[0]))+'</button>':'—',type:badge64(typeKey64(r)),color:!r.color?'—':'<span class="swatch" style="background:'+r.color+'"></span>',mat:esc(materialShort60(r.mat)),docs:modelLinks(r,showsSpecs110()),izm200:izmCell200(r),arch200:archHtml200(archKeys200(r)),section:sectionVisible?sectionSelect130(r):''}
// A file outside the assembly has a name and a kind of file only.
if(r.out182)Object.assign(cells,{type:r.outHead182||!r.filename?'':esc(r.idx.includes('.')?r.idx.split('.').pop().toUpperCase():'—'),docs:'',pdf:'',qty:'',total:'',parentName:'',section:''})
return '<tr data-font="'+rowType(r)+'" data-id="'+r.id+'" data-depth="'+level+'"'+assemblyAppearance64(r,level)+' title="'+esc([baseName77(r.filename),skipped71(r),freshRow200(r)&&'Изменён '+modifiedLabel(r)].filter(Boolean).join(' · '))+'" class="'+(context?'context ':'')+(q&&fold182&&matches.has(r.id)?'hit182 ':'')+rowSize111(r)+(idx.includes('class="marks88"')?'marked200 ':'')+(r.excluded?'dim ':'')+(r.a?'asm ':'')+(eyeBranch200(r)?'eyeOff200 ':eyeLone200(r)?'eyeLone200 ':'')+(r.id===root.id?'root ':'')+(freshRow200(r)?'fresh200 ':'')+(Object.keys(labels).some(k=>propertyChanged(r,initial[r.id],k))?'edited99 ':'')+'"><td class="center">'+(context?'<span title="Родительская сборка вне фильтра">↳</span>':'<input type="checkbox" title="'+(r.a?'Двойной клик — выбрать видимую ветку':'Выбрать строку')+'">')+(r.a&&parents60.has(r.id)?'<button class="plain branchSelect60" data-branch60 title="Выделить всю ветку" aria-label="Выделить всю ветку">▸</button>':'')+'</td>'+visibleCols().map(k=>{
let note33=k==='idx'?tips33.get(r.id):'',issue=issues.get(r.id),warn=issue&&(k==='idx'||k==='fname'||issue.fields.includes(k))
const indexTitle=k==='idx'?indexTooltip63(r,[note33,warn?issue.tip:'']):k==='fname'&&r.file?fullFileName(r)+(warn?'\n\n⚠ '+issue.tip:''):''
let key=r.id+'-'+k,editKey=k==='idx'&&look.decimal60?'mark':k==='fname'&&r.file?'idx':k,c=paint[key]
return '<td title="'+esc(indexTitle||(note33?note33+(warn?' · '+issue.tip:''):warn?'⚠ '+issue.tip:k==='parentName'?(outer200(r)?'Файл из другого проекта: '+r.filename+'\nВходит в '+(parentNumber(r)||'—')+'\nПКМ → «Забрать в проект…» скопирует его к нам':parentNumber(r)||'—'):k==='qty'?'Количество в родительской сборке':k==='total'?'Количество по этой ветке':k==='first200'&&r.spw?.length?'Двойной щелчок — изменить в штампе СП':k==='mass'?'Масса одной единицы'+(r.mass==null?', г':' · '+massText200(r.mass)+' г'):k==='idx'&&r.file?'Двойной щелчок — переименовать · '+r.idx+r.filename.slice(-4):k==='type'||k==='idx'?(r.file?'Открыть · '+baseName77(r.filename):'Нет отдельного файла'):value(r,k)))+'" data-key="'+key+'" '+(labels[editKey]&&!(r.a&&k==='mat')&&!r.out182&&!r.outHead182?'data-k="'+editKey+'"':'')+' class="'+(['qty','mass','total'].includes(k)?'num':['docs','pdf','color','izm200'].includes(k)?'center':'')+((labels[editKey]&&propertyChanged(r,initial[r.id],editKey)||k==='section'&&propertyChanged(r,initial[r.id],'section130')||k==='idx'&&(indexShowsName63()&&propertyChanged(r,initial[r.id],'name')||propertyChanged(r,initial[r.id],'idx')||propertyChanged(r,initial[r.id],'mark')))?' changed':'')+(note33?' pos33':'')+(k==='idx'&&secondLine?' indexTwo63':'')+(warn?' nameMismatch':'')+(c?' painted':'')+'" style="'+(c?'--paint:'+c:'')+'">'+(warn&&!['idx','fname'].includes(k)?'<span class="ndText">'+(k==='mark'&&/^[A-ZА-ЯЁ]{4}[.]\d+/iu.test(r.mark.trim())?esc(r.mark):pairs80(r,issue)[k])+'</span>':(cells[k]??esc(value(r,k))))+'</td>'
}).join('')+'</tr>'
}
const bodyRows=$('rows')
const canPatch=Number.isInteger(foldId)&&!flat&&!filter&&!off200&&!out182&&!outside&&!sortKey&&
 !onlySpecs200()&&!bodyRows.querySelector('tr:not([data-id],[data-spw42]),[contenteditable=true]')
const patched=canPatch?patchBranch200(bodyRows,displayed,foldId,rowHTML):null
if(!patched){
 bodyRows.innerHTML=displayed.map(rowHTML).join('')
}else{
 for(const td of bodyRows.querySelectorAll('.ownerNext200,.ownerPrev200'))td.classList.remove('ownerNext200','ownerPrev200')
}
selectionCells200.delete(bodyRows)


$('empty').innerHTML=emptyText180(q,filters,onlyIssues,issues)
$('empty').hidden=!!displayed.length
$('allRows43').textContent=shown.length<data.length?'Показать всё · '+shown.length+' из '+data.length:'Все позиции · '+data.length
$('owner44').hidden=specMode||outside;$('allRows43').hidden=!!buy||specMode||outside
updateOwnerCaption59()
rails42=new Map(displayed.map(x=>[x.r.id,x.rails]));mainSpecs42(foldSet,patched);noticeRows200()
if(visibleCols().includes('parentName')&&!outside)groupOwners200($('rows'))
tallyFiles();observeThumbs($('rows'))
loadNotes200();loadFirst200();izvNeed200();archNeed200()
$('titleidx').textContent=shortIndex(data[root.id])
document.querySelector('h1').textContent=data[root.id].name
$('undo').disabled=!historyList.length
reviewCount200()
$('fold').disabled=flat
$('fold').textContent=foldSet.structure&&foldSet.size?'Развернуть всё':'Свернуть всё'
$('fold').title=$('fold').textContent+' · СКМ — сжать или развернуть строки'
sync();tintCells76();syncSqueeze104();brackets111()
// The rows are new, the current one keeps its frame.
if(anchor!=null&&!cursorRow40?.isConnected){const spw=cursorRow40?.dataset.spw42,tr=spw&&$('rows').querySelector('tr[data-spw42="'+spw+'"]')||$('rows').querySelector('tr[data-id="'+anchor+'"]');if(tr)indicateRow40(tr)}
 rememberView180()
}
// The empty table speaks and offers the action that helps (docs/PROMPT-UI-NEXT.md, point 9).
function emptyText180(q,filters,onlyIssues,issues){
 const btn=(label,act)=>'<button type="button" class="primary" data-empty180="'+act+'">'+label+'</button>'
 if(!data.length)return '<p>Сборка не прочитана · нажмите «Считать из КОМПАСа» или перетащите файл A3D в окно.</p>'+btn('Прочитать','read')
 if(q||Object.keys(filters).length)return '<p>По запросу и фильтрам ничего не найдено.</p>'+btn('Сбросить поиск','clear')
 if(onlyIssues&&!issues.size)return '<p>Для выбранных типов расхождений нет.</p>'+btn('Все строки','nameCheck')
 return '<p>Ничего не найдено.</p>'
}
$('empty').addEventListener('click',e=>{
 const b=e.target.closest('[data-empty180]')
 if(!b)return
 if(b.dataset.empty180==='read')$('read').click()
 else if(b.dataset.empty180==='clear')$('clear').click()
 else if(b.dataset.empty180==='nameCheck')$('nameCheck').click()
})
