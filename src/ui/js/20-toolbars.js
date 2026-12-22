function mountSearch65(){
 const bar=$('toolbar'),shell=document.createElement('div'),label=$('query').closest('label')
 shell.id='tools65'
 bar.before(shell)
 shell.append(bar,label)
 label.classList.remove('modelTool59')
 const outsideInput=document.createElement('input')
 outsideInput.id='outQuery65'
 outsideInput.placeholder='Поиск по файлам'
 outsideInput.oninput=filterOutside65
 const clear=document.createElement('button')
 clear.type='button'
 clear.className='plain'
 clear.title='Очистить поиск'
 clear.textContent='×'
 const folderInput=document.createElement('input')
 folderInput.id='query111'
 folderInput.placeholder='Поиск в папке проекта'
 label.append($('dwQuery'),$('buySearch'),outsideInput,folderInput,clear)
 const inputs=[...label.querySelectorAll('input')]
 for(const input of inputs){
  input.type='search'
  // The list of the words typed before (Edge) covered what stands under the field.
  input.autocomplete='off'
  input.classList.remove('edit','drawingTool59')
  input.setAttribute('aria-label',input.placeholder)
 }
 const active=()=>inputs.find(input=>input.getClientRects().length)
 label.onclick=e=>{if(!e.target.closest('button,input')){e.preventDefault();active()?.focus()}}
 clear.onclick=e=>{
  e.preventDefault()
  const input=active()
  if(!input)return
  input.value=''
  input.dispatchEvent(new Event('input',{bubbles:true}))
  input.focus()
 }
 document.addEventListener('keydown',e=>{
  if(!e.ctrlKey||e.altKey||e.shiftKey||e.code!=='KeyF'||e.defaultPrevented||document.querySelector('dialog[open]'))return
  const input=active()
  if(input){e.preventDefault();input.focus();input.select()}
 })
 syncSearch65()
}
function syncSearch65(){
 $('tools65')?.classList.toggle('center65',!!look.centerSearch65)
 $('modeBar55')?.reorder46?.()
}
// «Вне дерева»: only one folder (with its subfolders), only one type, sorted by a column. The check of links
// still covers the whole project: a model is safe to move only if nothing in the project refers to it.
const outView65={dir:'',type:'',sort:'file',dir65:1}
function outDirOf65(file){const i=file.lastIndexOf('\\');return i<0?'':file.slice(0,i)}
function outRows65(){
 const v=outView65,size=r=>r.size||0,type=r=>r.file.split('.').pop().toLowerCase()
 const key={file:r=>r.file.toLowerCase(),type,size,status:r=>(r.status||'').toLowerCase()}[v.sort]||(r=>r.file)
 return report.rows.filter(r=>(!v.dir||r.file.toLowerCase().startsWith(v.dir.toLowerCase()+'\\'))&&(!v.type||type(r)===v.type))
  .sort((a,b)=>{const x=key(a),y=key(b);return (x<y?-1:x>y?1:a.file.localeCompare(b.file,'ru'))*v.dir65})
}
function outFilters65(){
 // Every folder that holds a model outside the tree, and the folders above it.
 const dirs=new Set()
 for(const r of report.rows)for(let d=outDirOf65(r.file);d;d=outDirOf65(d))dirs.add(d)
 if(outView65.dir&&!dirs.has(outView65.dir))outView65.dir=''
 $('outDir65').innerHTML='<option value="">Вся папка сборки</option>'+[...dirs].sort((a,b)=>a.localeCompare(b,'ru')).map(d=>'<option value="'+esc(d)+'" '+(d===outView65.dir?'selected':'')+'>'+esc('  '.repeat(d.split('\\').length-1)+d.split('\\').pop())+'</option>').join('')
 $('outType65').value=outView65.type
 for(const th of document.querySelectorAll('#outside th[data-sort65]')){
  th.dataset.arrow65=th.dataset.sort65===outView65.sort?(outView65.dir65>0?'▲':'▼'):''
  th.title='Сортировать по столбцу'
 }
}
$('outDir65').onchange=e=>{outView65.dir=e.target.value;drawReport()}
$('outType65').onchange=e=>{outView65.type=e.target.value;drawReport()}
document.querySelector('#outside thead').addEventListener('click',e=>{
 const k=e.target.closest('th[data-sort65]')?.dataset.sort65
 if(!k)return
 outView65.dir65=outView65.sort===k?-outView65.dir65:k==='size'?-1:1;outView65.sort=k;drawReport()
})
function filterOutside65(){
 const q=norm($('outQuery65').value.trim())
 for(const row of $('candidates').rows){
  row.hidden=!!q&&!norm(row.textContent).includes(q)
  if(row.hidden){const box=row.querySelector('input');if(box)box.checked=false}
 }
 outCount()
}

function mountToolbars59(){
 const toolbar=$('toolbar')
 const drawingTools=$('dwGrouping').parentElement
 const house=(name,ids)=>{
  const box=document.createElement('div')
  box.className='toolbarGroup59'
  box.id=name
  toolbar.append(box)
  for(const id of ids)box.append($(id))
  return box
 }
 const search=$('query').closest('label')
 search.classList.add('modelTool59')
 const slots=house('filters59',['choose','specChoose','dwColumns','owner44','dwOwners','dwOwnerMenu'])
 slots.before(search)
 search.after($('dwQuery'))
 $('dwQuery').classList.add('drawingTool59')
 house('rowsTool59',['fold','dwFoldAll','fill','dwFill33','clear','dwClear'])
 const commands=$('dwCloseDocs').parentElement
 commands.id='drawingWrite59'
 commands.classList.add('toolbarGroup59','drawingTool59')
 drawingTools.classList.add('toolbarGroup59','drawingTool59')
 drawingTools.querySelector('.grow')?.remove()
 toolbar.append(drawingTools,commands)
 for(const id of ['dwColumns','dwOwners','dwFoldAll','dwFill33','dwClear'])$(id).classList.add('drawingTool59')
 for(const id of ['fold','fill','clear','owner44','choose','specChoose'])$(id).classList.add('modelTool59')
 for(const id of ['batch','open','allRows43','paintModels','dwTTBatch','dwBatch'])$(id).classList.add('retired59')
}
function syncToolbars55(){
 const button=$('preview55')
 if(!button)return
 button.setAttribute('aria-pressed',String(!!look.dock36))
}
islands46()
mountToolbars59()
mountSearch65()
mountBars72()
syncToolbars55()
