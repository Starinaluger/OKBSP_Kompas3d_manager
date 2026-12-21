function render(){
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
let q=$('query').value.trim().toLowerCase(),filter=q||Object.keys(filters).length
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
makeHead();$('clear').hidden=!filter
let baseMatch=r=>(!q||[r.idx,r.name,r.mark,r.mat,materialShort60(r.mat),r.layer,r.filename,parentLabel(r),notes[r.uid],modifiedLabel(r)].join(' ').toLowerCase().includes(q))&&Object.entries(filters).every(([k,s])=>k==='quick'?true:k==='nameCheck'?pairs83.has(r.id):k==='mass'?massPass34(r,s):k==='owner44'?ownerMatch44(r,s):k==='parentName'?matchOwner33(r,s):s.has(filterValue(r,k)))
matchForCount=baseMatch
let match=r=>baseMatch(r)&&(!filters.quick||quickMatch(r,[...filters.quick][0]))
const signature=JSON.stringify([snapshot.project,q,Object.entries(filters).map(([k,v])=>[k,[...v]])])
if(filterSig!==signature){filterSig=signature;filterClosed.clear();filterClosed.structure=false}
foldSet=filter?filterClosed:closed
const tree=new Map(),matches=new Set(data.filter(match).map(r=>r.id)),keep=new Set(matches)
$('rows').viewerModels=data.filter(r=>matches.has(r.id))
if(!flat&&filter)for(let id of matches){
let parent=data[id].parent
while(parent!=null&&!keep.has(parent)){keep.add(parent);parent=data[parent].parent}
}
for(let r of data)if(keep.has(r.id)){
if(!tree.has(r.parent))tree.set(r.parent,[])
tree.get(r.parent).push(r)
}
shown=[]
function visit(r,rails=[]){
if(!keep.has(r.id))return
let children=branchOrder(tree.get(r.id)||[])
shown.push({r,rails:flat?[]:rails,context:!matches.has(r.id),hasChild:!flat&&((look.showSpecs42||filters.quick?.has(7))&&r.spw?.length||children.some(x=>!foldSet.structure||!x.a))})
let visibleKids=flat||!foldSet.has(r.id)?children:foldSet.structure?children.filter(x=>x.a):[]
visibleKids.forEach((x,i)=>visit(x,[...rails,i===visibleKids.length-1]))
}
if(flat)shown=data.filter(r=>matches.has(r.id)).map(r=>({r,rails:[]}))
else visit(data[root.id])
sortRows()
const parents60=new Set(data.map(row=>row.parent))
const displayed=shown
shown=displayed.filter(x=>!x.context)
$('rows').innerHTML=displayed.map(({r,rails,context,hasChild})=>{
const level=modelDepth64(r)
const lines=railMarkup64(rails)
const secondLine=indexShowsName63()&&r.name
const code=look.decimal60?r.mark||'—':filenameColumn(r)
const issue77=issues.get(r.id),pair80=issue77?pairs80(r,issue77):{}
let idx='<div class="branch">'+lines+(!flat?(hasChild?'<button class="plain tw treeSlot64" data-fold aria-label="Свернуть или раскрыть ветку">'+icon(foldSet.has(r.id)?'right':'down')+'</button>':'<i class="treeSlot64" aria-hidden="true"></i>'):'')+'<button class="plain open modelSlot64'+(r.file?'':' missingModel64')+'" data-card105 title="Карточка объекта'+(r.file?'':' · нет отдельного файла')+'" aria-label="Карточка объекта">'+icon('card105')+'</button>'+marks88(r,drawn88)+'<span class="indexText63"><span class="indexCode63">'+(r.excluded?'⊘ ':'')+(look.decimal60&&pair80.mark||esc(code))+'</span>'+(r.pos130&&(r.virtual46||look.marks98?.pos)?'<span class="pos130" title="Позиция в спецификации · номер из КОМПАСа">Поз. '+esc(r.pos130)+'</span>':'')+(secondLine||pair80.name!=null?'<span class="indexName63" data-index-name63>'+(pair80.name??esc(r.name))+'</span>':'')+'</span></div>'

let cells={idx,fname:!r.file?'—':'<span class="ndText">'+(issue77&&r.idx.endsWith(fileTitle77(r))&&fileTitle77(r).endsWith(issue77.fileTitle)?esc(fileTitle77(r).slice(0,fileTitle77(r).length-issue77.fileTitle.length))+pair80.file:esc(fileTitle77(r)))+'</span>',preview:visibleCols().includes('preview')?thumbCell(r):'',parentName:parentCell(r),comment:'<input class="note" aria-label="Комментарий" maxlength="8000" title="Общий комментарий к модели" placeholder="Написать…" value="'+esc(notes[r.uid]||'')+'">',pdf:r.pdf.length?'<button class="plain pdf" data-pdf title="'+esc(baseName77(snapshot.files[r.pdf[0]]))+'">'+icon('doc')+esc(pdf33Title(r.pdf[0]))+'</button>':'—',type:badge64(typeKey64(r)),color:!r.color?'—':'<span class="swatch" style="background:'+r.color+'"></span>',mat:esc(materialShort60(r.mat)),docs:modelLinks(r,showsSpecs110()),section:r.section130||r.parent==null?esc(section130(r)||'—'):'<span class="muted" title="В КОМПАСе раздел не задан · по умолчанию для этого типа">'+esc(section130(r))+'</span>'}
return '<tr data-font="'+rowType(r)+'" data-id="'+r.id+'" data-depth="'+level+'"'+assemblyAppearance64(r,level)+' title="'+esc([baseName77(r.filename),skipped71(r)].filter(Boolean).join(' · '))+'" class="'+(context?'context ':'')+rowSize111(r)+(r.excluded?'dim ':'')+(r.a?'asm ':'')+(r.id===root.id?'root ':'')+(Object.keys(labels).some(k=>propertyChanged(r,initial[r.id],k))?'edited99 ':'')+'"><td class="center">'+(context?'<span title="Родительская сборка вне фильтра">↳</span>':'<input type="checkbox" title="'+(r.a?'Двойной клик — выбрать видимую ветку':'Выбрать строку')+'">')+(r.a&&parents60.has(r.id)?'<button class="plain branchSelect60" data-branch60 title="Выделить всю ветку" aria-label="Выделить всю ветку">▸</button>':'')+'</td>'+visibleCols().map(k=>{
let note33=k==='idx'?tips33.get(r.id):'',issue=issues.get(r.id),warn=issue&&(k==='idx'||k==='fname'||issue.fields.includes(k))
const indexTitle=k==='idx'?indexTooltip63(r,[note33,warn?issue.tip:'']):k==='fname'&&r.file?fullFileName(r)+(warn?'\n\n⚠ '+issue.tip:''):''
let key=r.id+'-'+k,editKey=k==='idx'&&look.decimal60?'mark':k==='fname'&&r.file?'idx':k,c=paint[key]
return '<td title="'+esc(indexTitle||(note33?note33+(warn?' · '+issue.tip:''):warn?'⚠ '+issue.tip:k==='parentName'?(parentNumber(r)||'—'):k==='qty'?'Количество в родительской сборке':k==='total'?'Количество по этой ветке':k==='mass'?'Масса одной единицы, г':k==='idx'&&r.file?'Двойной щелчок — переименовать · '+r.idx+r.filename.slice(-4):k==='type'||k==='idx'?(r.file?'Открыть · '+baseName77(r.filename):'Нет отдельного файла'):value(r,k)))+'" data-key="'+key+'" '+(labels[editKey]&&!(r.a&&k==='mat')?'data-k="'+editKey+'"':'')+' class="'+(['qty','mass','total'].includes(k)?'num':['docs','pdf','color'].includes(k)?'center':'')+((labels[editKey]&&propertyChanged(r,initial[r.id],editKey)||k==='idx'&&(indexShowsName63()&&propertyChanged(r,initial[r.id],'name')||propertyChanged(r,initial[r.id],'idx')||propertyChanged(r,initial[r.id],'mark')))?' changed':'')+(note33?' pos33':'')+(k==='idx'&&secondLine?' indexTwo63':'')+(warn?' nameMismatch':'')+(c?' painted':'')+'" style="'+(c?'--paint:'+c:'')+'">'+(warn&&!['idx','fname'].includes(k)?'<span class="ndText">'+(k==='mark'&&/^[A-ZА-ЯЁ]{4}[.]\d+/iu.test(r.mark.trim())?esc(r.mark):pairs80(r,issue)[k])+'</span>':(cells[k]??esc(value(r,k))))+'</td>'
}).join('')+'</tr>'
}).join('')


$('empty').textContent=onlyIssues&&!issues.size?'Для выбранных типов расхождений нет. Нажмите «Все строки», чтобы вернуться.':'Ничего не найдено. Измените запрос или фильтры.'
$('empty').hidden=!!displayed.length
$('allRows43').textContent=shown.length<data.length?'Показать всё · '+shown.length+' из '+data.length:'Все позиции · '+data.length
$('owner44').hidden=specMode||outside;$('allRows43').hidden=!!buy||specMode||outside
updateOwnerCaption59()
mainSpecs42(foldSet);tallyFiles();observeThumbs($('rows'))
$('titleidx').textContent=shortIndex(data[root.id])
document.querySelector('h1').textContent=data[root.id].name
$('undo').disabled=!historyList.length
$('review').textContent='Применить изменения · '+diffs().length
$('review').disabled=!diffs().length
$('fold').disabled=flat
$('fold').textContent=foldSet.structure&&foldSet.size?'Развернуть всё':'Свернуть всё'
$('fold').title=$('fold').textContent+' · СКМ — сжать или развернуть строки'
sync();tintCells76();syncSqueeze104();brackets111()
}
