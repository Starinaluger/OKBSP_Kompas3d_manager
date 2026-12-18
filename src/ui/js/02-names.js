function decorate(){
$('heads').oncontextmenu=e=>{
let k=e.target.closest('th')?.dataset.col,span=e.target.closest('span')
if(!k)return
e.preventDefault()
if(span){
let range=document.createRange();range.selectNodeContents(span)
if(e.clientX<=range.getBoundingClientRect().right+3){hideCol(k);return}
}
$('choose').click()
}
$('rows').addEventListener('input',e=>{
if(!e.target.matches('.note'))return
let r=data[+e.target.closest('tr').dataset.id]
let session=noteSession,key=r.noteKey,item=session?.items.get(key)
if(!item||item.conflict)return
session.version++
item.text=e.target.value;item.dirty=true
saveDraft(session,key,item)
clearTimeout(item.timer)
item.timer=setTimeout(()=>sendNote(session,key),600)
noteStatus('Сохраняю общий комментарий…')
})
$('rows').addEventListener('keydown',e=>{if(e.target.matches('.note')&&e.key==='Enter'){e.target.blur();render()}})
}
function loadSnapshot(s){
 queueMicrotask(()=>{if(s===snapshot)loadLayers71(s)})
tabs.set(s.project,s)
specClosed.clear();specClosed.structure=false;snapshot=s;initial=s.rows;root=initial[0];data=structuredClone(initial)
mats=[...new Set([...data.map(r=>r.mat).filter(Boolean),...s.materials])]
historyList=[];closed.clear();closed.structure=false;clearSelection();filters={};$('query').value='';restore();render();startNotes()
$('stamp').textContent='Снимок · '+s.stamp
$('stamp').title=root.filename
$('summary').textContent=''
$('summary').title='Файлы в папках моделей, сборки и PDF. Исключённые компоненты отмечены знаком ⊘.'
for(let panel of [table.parentNode,$('specPanel')])panel.scrollTo(look.align38==='right'?panel.scrollWidth-panel.clientWidth:0,0)
paintTabs();document.title=root.name+' · Менеджер проекта ОКБСП';if(specMode&&!outside)adjustView()
}
function showLinked(r,k){
let ids=r[k]
if(ids.length===1)return openFile(ids[0])
modal('Связанные файлы',ids.map(id=>'<p><button class="plain" data-linked="'+id+'">'+esc(snapshot.files[id].split('\\').pop())+'</button></p>').join(''))
$('body').querySelectorAll('[data-linked]').forEach(x=>x.onclick=()=>{$('dlg').close();openFile(x.dataset.linked)})
}

function saveStep(){historyList.push({data:structuredClone(data),paint:{...paint}})}
function changeParentMode(next){
if(parentMode===next)return
parentMode=next
delete filters.parentName
if(previousView?.filters)delete previousView.filters.parentName
for(let old of nameViews.values())delete old.filters.parentName
for(let view of views.values()){
delete view.filters.parentName
if(view.previousView?.filters)delete view.previousView.filters.parentName
}
}
// Keep the full stem in idx for file operations and use only the leading code in the grid.
function shortIndex(r){
let stem=String(r?.idx||'').trim()
let code=stem.match(/^[^\s.]+\.(?:\d{6}\.\d{3}|\d+\.\d+\.\d+)(?:-\d{2})?(?=$|[\s_–—-])/u)
return code?.[0]||''
}
function setFileMode(full){
if(fullFile===full)return
fullFile=full
delete filters.idx
if(previousView?.filters)delete previousView.filters.idx
for(let v of views.values()){
delete v.filters.idx
if(v.previousView?.filters)delete v.previousView.filters.idx
}
for(let old of nameViews.values())delete old.filters.idx
}
function fullFileName(r){return r.file?r.idx+r.filename.slice(-4):''}
const ambiguous43=new Map()
function prepare43(){
 ambiguous43.clear()
 let paths=new Map()
 for(let r of data){
  let k=shortIndex(r).toLowerCase()
  if(!k||!r.file)continue
  if(!paths.has(k))paths.set(k,new Set())
  paths.get(k).add(r.file)
 }
 for(let r of data){
  let k=shortIndex(r).toLowerCase()
  if(!r.file)continue
  let reason=/^ашсд\./i.test(r.idx)&&!/^ашсд\.\d{2}\.\d{2}\.\d{2}(?:-\d{2})?$/i.test(k)?'Нестандартный внутренний индекс':''
  if(paths.get(k)?.size>1)reason+=(reason?' · ':'')+'Одинаковый индекс у разных файлов'
  if(reason)ambiguous43.set(r.id,reason)
 }
}
function filenameColumn(r){return (fullFile?fullFileName(r):shortIndex(r)||r.idx)||'—'}
function indexTooltip63(r){
 return ['Внутренний индекс · '+(shortIndex(r)||r.idx||'—'),
  'Децимальное обозначение · '+(r.mark||'—'),
  'Наименование · '+(r.name||'—'),
  'Файл · '+(fullFileName(r)||r.filename||'—')].join('\n')
}
function nameDelta(expected,actual){
const chars=v=>Array.from(String(v??'').normalize('NFC').trim().replace(/\s+/gu,' '))
let a=chars(expected),b=chars(actual),n=a.length,m=b.length
let eq=(i,j)=>a[i].toLowerCase()===b[j].toLowerCase()
let d=Array.from({length:n+1},()=>new Uint32Array(m+1))
for(let i=n;i>=0;i--)for(let j=m;j>=0;j--)
 d[i][j]=i===n?m-j:j===m?n-i:eq(i,j)?d[i+1][j+1]:1+Math.min(d[i+1][j+1],d[i+1][j],d[i][j+1])
let out='',i=0,j=0
while(i<n||j<m){
 if(i<n&&j<m&&eq(i,j)){out+=esc(b[j++]);i++;continue}
 let next=d[i][j]-1
 if(i<n&&j<m&&d[i+1][j+1]===next){
 out+='<span class="ndWrong" title="Ожидается «'+esc(a[i++])+'»">'+esc(b[j++])+'</span>'
 }else if(i<n&&d[i+1][j]===next){
 let missing=a[i++]
 while(i<n&&d[i][j]===d[i+1][j]+1)missing+=a[i++]
 out+='<span class="ndGap" data-missing="'+esc(missing)+'" title="Пропущено «'+esc(missing)+'»"></span>'
 }else out+='<span class="ndExtra" title="Лишний символ">'+esc(b[j++])+'</span>'
}
return out
}
function compareNames(r){
if(!nameTypes.has(kind(r))||fileExcluded72(r))return null
if(!r.file||!r.idx||/\\PolynomLib\\|\\PLib_/i.test(r.filename))return null
let index=shortIndex(r)
let fileTitle=index?r.idx.slice(index.length).replace(/^[\s_–—-]+/u,''):r.idx.replace(/^\[ПРОЧИЕ\]\s*/iu,'')
if(!fileTitle.trim())return null
let clean=s=>String(s||'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase()
let expected=clean(fileTitle),mark=String(r.mark||'').trim()
let fields=[]
if(!ignored33(r,'name')&&clean(r.name)!==expected)fields.push('name')
if(!/^[A-ZА-ЯЁ]{4}\.\d{6}\.\d{3}(?:-\d{2})?(?:\s*СБ)?$/iu.test(mark)&&!ignored33(r,'mark')&&clean(mark)!==expected)fields.push('mark')
if(!fields.length)return null
return {fields,fileTitle,tip:['Имя файла · '+fullFileName(r),'Без индекса · '+fileTitle,...fields.map(k=>labels[k]+' · '+(r[k]||'—'))].join('\n')}
}
const nameViews=new Map()
$('nameCheck').onclick=()=>{
let sid=snapshot.project
if(filters.nameCheck){
let old=nameViews.get(sid)
filters=old?.filters||{};$('query').value=old?.q||''
nameViews.delete(sid)
}else{
if(!nameTypes.size){$('settings').click();$('checkTab').click();return}
if(!data.some(compareNames)){
modal('Проверка названий','<p>Расхождений не найдено. Файлы без текстовой части и компоненты PolynomLib пропущены.</p>')
return
}
nameViews.set(sid,{filters,q:$('query').value})
filters={nameCheck:new Set(['yes'])};$('query').value=''
}
clearSelection();render();table.parentNode.scrollTop=0
}


function parentNumber(r){
if(r.parent==null)return ''
let p=data[r.parent]
return parentMode==='idx'?shortIndex(p):String(p?.[parentMode]||'').trim()
}
function modelDepth64(r){
 let depth=0
 for(let parent=r?.parent;parent!=null;parent=data[parent]?.parent)depth++
 return depth
}
function railMarkup64(rails){
 return rails.map((last,i)=>'<i aria-hidden="true" class="rail '+(i===rails.length-1?'joint '+(last?'last':''):last?'':'lineage')+'"></i>').join('')
}
function parentCell(r){
let number=parentNumber(r)
return number?'<span class="ownerText">'+esc(number)+'</span>':'—'
}
function parentLabel(r,full=false){
if(!full)return parentNumber(r)||'—'
let chain=[]
while(r.parent!==null){
r=data[r.parent]
chain.unshift([r.idx||r.mark,r.name,(full||r.emb)&&r.idx?r.mark:''].filter(Boolean).join(' · '))
}
return chain.join(' → ')||'—'
}
// Version is the file mtime in nanoseconds and size captured during the assembly scan.
function modifiedTime(r){
 if(!r.file||!r.version)return null
 let ns=r.version.split(':',1)[0]
 if(!/^-?\d+$/.test(ns))return null
 let ms=Math.trunc(Number(ns)/1e6)
 return Math.abs(ms)<=8640000000000000?ms:null
}
const modifiedFormat=new Intl.DateTimeFormat('ru-RU',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
function modifiedLabel(r){
 let ms=modifiedTime(r)
 return ms===null?'—':modifiedFormat.format(ms).replace(',','')
}
const value=(r,k)=>k==='preview'?(r.file?'Модель':'—'):k==='modified'?modifiedLabel(r):k==='idx'?filenameColumn(r):k==='parentName'?parentLabel(r):k==='comment'?(notes[r.uid]||'—'):k==='pdf'?(r.pdf.length?'Есть PDF':'Нет PDF'):k==='docs'?([r.file?r.filename.slice(-3).toUpperCase():'',r.docs.length?'CDW':'',r.pdf.length?'PDF':''].filter(Boolean).join(' + ')||'—'):k==='mass'?(r.mass==null?'—':r.mass.toLocaleString('ru',{maximumFractionDigits:3})):k==='type'&&r.virtual46?'Виртуальная':k==='type'&&r.a?(r.id===root.id?'Главная сборка':'Подсборка'):String(r[k]||'—')
