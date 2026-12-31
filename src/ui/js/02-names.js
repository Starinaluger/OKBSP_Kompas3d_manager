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
if(e.target.matches('.note'))typeNote105(data[+e.target.closest('tr').dataset.id],e.target.value)
})
$('rows').addEventListener('keydown',e=>{if(e.target.matches('.note')&&e.key==='Enter'){e.target.blur();render()}})
}
function typeNote105(r,text){
let session=noteSession,key=r.noteKey,item=session?.items.get(key)
if(!item||item.conflict)return
session.version++
item.text=text;item.dirty=true
saveDraft(session,key,item)
clearTimeout(item.timer)
item.timer=setTimeout(()=>sendNote(session,key),600)
noteStatus('Сохраняю общий комментарий…')
}
function loadSnapshot(s){
 if(side200!==1)return inSide200(1,()=>loadSnapshot(s))
 queueMicrotask(()=>{if(s===snapshot){settle112(s);modelAsk200()}})
tabs.set(s.project,s)
specClosed.clear();specClosed.structure=false;snapshot=s;initial=s.rows;root=initial[0];data=structuredClone(initial)
isoSchedule200(s)
mats=[...new Set([...data.map(r=>r.mat).filter(Boolean),...s.materials])]
historyList=[];closed.clear();closed.structure=false;clearSelection();filters={};$('query').value='';restore();applyView180();render();startNotes()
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
const defaultIndexExamples122='АШСД.12.20.21\nАШСД.21.Т2.00.06'
const usualIndex122='АШСД.12.20.21'
let indexRules122={examples:null,rules:[]}

function indexExample122(line){
 const value=line.trim().replace(/\.(?:a3d|m3d|cdw|spw)$/iu,'')
 const match=value.match(new RegExp('^([\\p{L}][\\p{L}0-9]*(?:\\.[\\p{L}0-9]+){2,})(?:-[0-9]{2})?(?=$|[\\s_–—-])','u'))
 return match&&/[0-9]/.test(match[1].split('.').slice(1).join(''))?match[1]:null
}
function standardIndex122(stem){
 // The rules are made again when the examples or the separator change.
 const examples=(look.indexExamples122??defaultIndexExamples122)+'\u0000'+sepClass77()
 if(indexRules122.examples!==examples){
  const rules=new Map()
  for(const line of (usualIndex122+'\n'+examples.split('\u0000')[0]).split(/\r?\n/)){
   const index=indexExample122(line)
   if(!index)continue
   const [prefix,...parts]=index.split('.')
   const shape=parts.map(part=>part.match(/[0-9]+|\p{L}+/gu).map(run=>
    (/^[0-9]/u.test(run)?'[0-9]':'\\p{L}')+'{'+run.length+'}').join('')).join('\\.')
   const pattern='^'+prefix+'\\.'+shape+'(?:-[0-9]{2})?(?=$|'+sepClass77()+')'
   if(!rules.has(pattern))rules.set(pattern,new RegExp(pattern,'iu'))
  }
  indexRules122={examples,rules:[...rules.values()]}
 }
 return indexRules122.rules.map(rule=>stem.match(rule)?.[0]||'').reduce((a,b)=>b.length>a.length?b:a,'')
}
function shortIndex(r){
 const stem=String(r?.idx||'').trim()
 return standardIndex122(stem)||stem.match(new RegExp('^[^\\s.]+\\.(?:\\d{6}\\.\\d{3}|\\d+\\.\\d+\\.\\d+)(?:-\\d{2})?(?=$|'+sepClass77()+')','u'))?.[0]||''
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
  let reason=/^ашсд\./i.test(r.idx)&&!standardIndex122(String(r.idx).trim())?'Нестандартный внутренний индекс':''
  if(paths.get(k)?.size>1)reason+=(reason?' · ':'')+'Одинаковый индекс у разных файлов'
  if(reason)ambiguous43.set(r.id,reason)
 }
}
function filenameColumn(r){return (fullFile?fullFileName(r):shortIndex(r)||r.idx)||'—'}
function baseName77(path){return String(path||'').split(/[\\/]/).pop()}
function indexTooltip63(r,notes=[]){
 const list=notes.filter(Boolean)
 return ['Внутренний: '+(shortIndex(r)||'—'),'Децимальный: '+(r.mark||'—'),'Наименование: '+(r.name||'—'),'','Файл: '+(fullFileName(r)||'нет отдельного файла'),
  ...(list.length?['',...list.map(x=>'⚠ '+x)]:[])].join('\n')
}
// Says in one line how the text of the file name differs from the name.
function nameDiff77(expected,actual){
 const tidy=s=>String(s||'').normalize('NFC').trim().replace(/\s+/gu,' ')
 const a=tidy(expected),b=tidy(actual),low=s=>s.toLowerCase(),letter=/[\p{L}\p{N}]/u
 let i=0,j=0
 while(i<a.length&&i<b.length&&low(a[i])===low(b[i]))i++
 while(j<a.length-i&&j<b.length-i&&low(a.at(-1-j))===low(b.at(-1-j)))j++
 // Several extra or missing letters in a row are shown as they are, everything else by whole words.
 const added=i+j===a.length?b.slice(i,b.length-j).trim():'',lost=i+j===b.length?a.slice(i,a.length-j).trim():''
 if(added.length>2)return 'В имени файла лишнее: «'+added+'»'
 if(lost.length>2)return 'В имени файла не хватает: «'+lost+'»'
 const cut=(s,n)=>n>0&&n<s.length&&letter.test(s[n-1])&&letter.test(s[n])
 while(i>0&&(cut(a,i)||cut(b,i)))i--
 while(j>0&&(cut(a,a.length-j)||cut(b,b.length-j)))j--
 const need=a.slice(i,a.length-j).trim(),extra=b.slice(i,b.length-j).trim()
 return !need?'В имени файла лишнее: «'+extra+'»':!extra?'В имени файла не хватает: «'+need+'»':'В имени файла «'+extra+'», а в наименовании «'+need+'»'
}
// Marks what differs in two texts, in both of them. Texts with nothing in common stay as they are.
function pairText80(a,b){
 const words=s=>String(s||'').normalize('NFC').trim().split(/\s+/u).filter(Boolean),low=s=>s.toLowerCase()
 const x=words(a),y=words(b),n=x.length,m=y.length,out=[[],[]],mark=s=>'<span class="diff80">'+esc(s)+'</span>'
 const best=Array.from({length:n+1},()=>new Array(m+1).fill(0))
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)best[i][j]=low(x[i])===low(y[j])?best[i+1][j+1]+1:Math.max(best[i+1][j],best[i][j+1])
 let common=best[0][0],left=[],right=[]
 const flush=()=>{
  for(let k=0;k<Math.max(left.length,right.length);k++){
   const p=left[k]&&[...left[k]],q=right[k]&&[...right[k]]
   let i=0,j=0
   if(p&&q){
    while(i<p.length&&i<q.length&&low(p[i])===low(q[i]))i++
    while(j<p.length-i&&j<q.length-i&&low(p.at(-1-j))===low(q.at(-1-j)))j++
    if((i+j)*2>=Math.max(p.length,q.length))common++;else i=j=0
   }
   ;[p,q].forEach((w,side)=>{
    if(!w)return
    const mid=w.slice(i,w.length-j).join('')
    out[side].push(esc(w.slice(0,i).join(''))+(mid?mark(mid):'<span class="diff80 gap80"></span>')+esc(w.slice(w.length-j).join('')))
   })
  }
  left=[];right=[]
 }
 let i=0,j=0
 while(i<n||j<m){
  if(i<n&&j<m&&low(x[i])===low(y[j])){flush();out[0].push(esc(x[i++]));out[1].push(esc(y[j++]))}
  else if(j>=m||i<n&&best[i+1][j]>=best[i][j+1])left.push(x[i++])
  else right.push(y[j++])
 }
 flush()
 return common?out.map(side=>side.join(' ')):[esc(a),esc(b)]
}
// The text before an edit and after it: what was taken away is marked in the first one, what was added in the second.
function edited103(old,value){
 const a=String(old??''),b=String(value??''),whole=s=>s?'<span class="diff80">'+esc(s)+'</span>':'',pair=pairText80(a,b)
 return a===b?[esc(a),esc(b)]:pair.some(x=>x.includes('diff80'))?pair:[whole(a),whole(b)]
}
function inProject83(r){
 if(!r.file)return false
 const base=String(snapshot.projectBase||root.filename.slice(0,root.filename.lastIndexOf('\\')+1)).replace(/[\\/]+$/,'')
 return !base||r.filename.toLowerCase().startsWith(base.toLowerCase()+'\\')
}
// A corrected row stays in the list of differences until the changes are applied.
function listed83(r,issue){
 const old=initial[r.id]
 return !!(issue||old&&['idx','name','mark'].some(k=>propertyChanged(r,old,k))&&compareNames(old))
}
function pairs80(r,issue){
 const result={}
 if(issue.markFix){result.mark=pairText80(r.mark,issue.markFix)[0];result.file=esc(issue.fileTitle)}
 for(const k of ['mark','name'])if(issue.fields.includes(k)&&!(k==='mark'&&issue.markFix)){const [own,file]=pairText80(r[k],issue.fileTitle);result[k]=own;result.file=file}
 return result
}
// The label of a text in the windows of the checks and in the drawings. With an arrow it puts this text in place of the other one.
function label86(text,to,sign,tip,on){
 return to?'<button type="button" class="plain label86" data-take83="'+to+'" aria-pressed="'+!!on+'" title="'+tip+'"><span>'+text+'</span><b>'+(on?'✓':sign)+'</b></button>':'<i class="label86">'+text+'</i>'
}
// «Настройки → Обозначения и имена»: what stands between the designation and the name in a file name.
const seps77={any:'[\\s_–—-]',space:'\\s',under:'_',dash:'\\s[–—-]\\s'}
function sepClass77(){return seps77[look?.nameSep77]||seps77.any}
function sepStrip77(){return new RegExp('^(?:'+sepClass77()+')+','u')}
function fileTitle77(r){
 const code=shortIndex(r),rest=r.idx.slice(code.length).replace(sepStrip77(),'')
 return !r.file?'':look.fileIndex77===false&&code&&rest?rest:r.idx
}
function compareNames(r){
if(!nameTypes.has(kind(r))||fileExcluded72(r))return null
if(!r.file||!r.idx||/\\PolynomLib\\|\\PLib_/i.test(r.filename))return null
let index=shortIndex(r)
let fileTitle=index?r.idx.slice(index.length).replace(sepStrip77(),''):r.idx.replace(/^\[(?:ПРОЧИЕ|СТАНДАРТ)\]\s*/iu,'')
if(!fileTitle.trim())return null
let clean=s=>String(s||'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase()
let expected=clean(fileTitle),mark=String(r.mark||'').trim()
let fields=[]
if(!ignored33(r,'name')&&clean(r.name)!==expected)fields.push('name')
if(!decimal130().test(mark)&&!ignored33(r,'mark')&&clean(mark)!==expected)fields.push('mark')
if(!fields.length)return null
// markFix: the number alone, when something is typed after it. The name of the file has nothing to do with such a mistake.
const after=fields.includes('mark')?decimalRest130(mark):null
return {fields,fileTitle,markFix:after?.code||'',tip:[...(fields.includes('name')?[nameDiff77(r.name,fileTitle)]:[]),...(fields.includes('mark')?[after?'В обозначении после номера лишнее: «'+after.rest+'»':mark?'Обозначение «'+mark+'» — не децимальный номер и не «'+fileTitle.trim()+'», как в имени файла':'Обозначение не заполнено']:[])].join('\n⚠ ')}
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
// The file of the component lies in another project (the library and the standard parts do not count).
function outer200(r){return r.parent!=null&&outside46(r)}
function parentCell(r){
let number=parentNumber(r)
if(outer200(r))return '<span class="ownerText outer200">внешний</span>'
return number?'<span class="ownerText">'+shortCode200(esc(number))+'</span>':'—'
}
function parentLabel(r,full=false){
if(!full)return outer200(r)?'внешний':parentNumber(r)||'—'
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
// «Раздел спецификации»: as КОМПАС has it (section130 from 02-scan.py), or the one КОМПАС takes by the kind when the property is empty.
function section130(r){return r.section130||(r.parent==null?'':r.a?'Сборочные единицы':r.type==='Крепёж'?'Стандартные изделия':'Детали')}
function canSection130(r){return local&&r?.parent!=null&&inProject83(data[r.parent])}
function sectionSelect130(r){
 const section=section130(r),writable=canSection130(r)
 const choices=SECTIONS130.includes(section)?SECTIONS130:[section,...SECTIONS130]
 return '<select class="sectionSelect130" data-section130="'+r.id+'" aria-label="Раздел спецификации"'+
  (writable?'':' disabled title="Для записи нужна родительская сборка проекта"')+'>'+
  choices.map(label=>'<option value="'+esc(label)+'"'+(label===section?' selected':'')+'>'+esc(label||'—')+'</option>').join('')+'</select>'
}

// Tenths of a gram everywhere (user, 2026-12-22): the column, its hint, the card, the filter; Excel too. A mass below 0.05 g is not a zero.
function massText200(m){return m==null?'—':m>0&&m<.05?'< 0,1':m.toLocaleString('ru',{maximumFractionDigits:1})}
const value=(r,k)=>k==='izm200'?izmText200(r):k==='arch200'?archText200(r):k==='first200'?first200(r)||'—':k==='note200'?specNote200(r)||'—':k==='section'?section130(r)||'—':k==='fname'?fileTitle77(r)||'—':k==='preview'?(r.file?'Модель':'—'):k==='modified'?modifiedLabel(r):k==='idx'?filenameColumn(r):k==='parentName'?parentLabel(r):k==='comment'?(notes[r.uid]||'—'):k==='pdf'?(r.pdf.length?'Есть PDF':'Нет PDF'):k==='docs'?([r.file?r.filename.slice(-3).toUpperCase():'',r.docs.length?'CDW':'',r.pdf.length?'PDF':''].filter(Boolean).join(' + ')||'—'):k==='mass'?massText200(r.mass):k==='type'&&r.virtual46?'Виртуальная':k==='type'&&r.a?(r.id===root.id?'Главная сборка':'Подсборка'):String(r[k]||'—')

// «Настройки → Обозначения и имена → Чтение и выдача»: the separator in the names of files (sepClass77) and the names of the archive copies (archive42 in 08-export-pdf.py).
function names77(){
 const sep=look.nameSep77||'any',out=look.outSep77??' - '
 const opt=(v,t,cur)=>'<option value="'+esc(v)+'"'+(v===cur?' selected':'')+'>'+t+'</option>'
 return '<div class="card74"><h4>Чтение имён файлов</h4><p class="muted">Как программа делит имя файла на обозначение и наименование. По нему проверяются имена и ищутся чертежи.</p>'+
  '<label class="set74"><span>Разделитель после обозначения</span><select id="nameSep77">'+opt('any','Любой: пробел, _, -, –',sep)+opt('space','Только пробел',sep)+opt('under','Только _',sep)+opt('dash','Только « - »',sep)+'</select></label>'+
  '<label class="set74"><span>Пример имени файла</span><input type="text" id="nameDemoIn77" class="edit" value="АШСД.21.04.00_Излучатель лазера.a3d"></label><div class="demo77" id="nameDemo77"></div></div>'+
  '<div class="card74"><h4>Выдача PDF и STEP · архив</h4><p class="muted">Имя копии в папках «Архив PDF» и «Архив STEP». Обычный экспорт сохраняет имя файла КОМПАСа.</p>'+
  '<label class="set74"><span>Разделитель</span><select id="outSep77">'+opt(' - ','« - »',out)+opt(' ','пробел',out)+opt('_','_',out)+opt('-','-',out)+'</select></label>'+
  '<label class="option set74"><span>Добавлять наименование после обозначения</span><input type="checkbox" id="outName77" '+(look.outName77!==false?'checked':'')+'></label>'+
  '<label class="option set74"><span>Добавлять формат листа в имя PDF</span><input type="checkbox" id="outFormat200" '+(look.outFormat200!==false?'checked':'')+'></label><div class="demo77" id="outDemo77"></div>'+
  '<div class="actions74"><button type="button" id="dirs77">Папки экспорта…</button><button type="button" id="water77">Водяной знак…</button></div></div>'
}
function readNames77(){look.nameSep77=$('nameSep77').value;look.outSep77=$('outSep77').value;look.outName77=$('outName77').checked;look.outFormat200=$('outFormat200').checked}
function bindNames77(){
 const draw=()=>{
  const was=[look.nameSep77,look.outSep77,look.outName77,look.outFormat200]
  readNames77()
  const stem=$('nameDemoIn77').value.replace(/\.[^.]+$/,''),code=shortIndex({idx:stem,filename:stem})
  const rest=code?stem.slice(code.length).replace(sepStrip77(),''):''
  $('nameDemo77').textContent=code&&rest?'→ обозначение: '+code+' · наименование: '+rest:'→ обозначение не найдено при этом разделителе'
  $('outDemo77').textContent='Пример → АШСД.741632.008'+(look.outName77?look.outSep77+'Крышка большая левая':'')+(look.outFormat200?' (А3)':'')+'.pdf'
  ;[look.nameSep77,look.outSep77,look.outName77,look.outFormat200]=was
 }
 $('names77').oninput=draw;draw()
 $('dirs77').onclick=()=>{readNames77();savePrefs();$('dlg').close();setTimeout(exportSettings43,0)}
 $('water77').onclick=e=>{readNames77();savePrefs();$('dlg').close();setTimeout(()=>watermark43({preventDefault(){},clientX:e.clientX,clientY:e.clientY,target:document.body}),0)}
}