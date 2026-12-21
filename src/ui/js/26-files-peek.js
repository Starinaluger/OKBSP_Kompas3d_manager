// Text, Word, Excel and ZIP in the preview of «Папка проекта» (action peek, 19-peek.py): what is inside, not a picture.
// Only DOCX and XLSX: the old DOC and XLS need Office and are not read.
const peeked111=new Set(['.txt','.log','.ini','.cfg','.md','.json','.xml','.bat','.cmd','.ps1','.py','.js','.css','.html','.htm','.csv','.docx','.docm','.xlsx','.xlsm','.zip'])
const peeks111=new Map()
function peekOf111(x,sheet=0){
 const mark=ctx111()+'|'+files111.view+'|'+x.path+'|'+x.version+'|'+sheet
 if(!peeks111.has(mark)){
  if(peeks111.size>40)peeks111.clear()
  peeks111.set(mark,ask111('peek',{path:x.path,sheet}).catch(e=>{peeks111.delete(mark);throw e}))
 }
 return peeks111.get(mark)
}
// box: the place of the picture; alive(): false once another file is shown there.
async function showPeek111(box,x,alive,sheet=0){
 box.classList.add('peekBox111')
 box.innerHTML='<div class="peekWait111">Читаю…</div>'
 let r
 try{r=await peekOf111(x,sheet)}catch(e){if(alive())box.innerHTML='<div class="peekWait111">'+esc(e.message)+'</div>';return}
 if(!alive())return
 let html
 if(r.kind==='text')html='<pre class="peek111">'+esc(r.text)+'</pre>'
 else if(r.kind==='doc')html='<div class="peek111 doc111">'+r.blocks.map(([k,v])=>k==='t'?peekTable111(v):k==='h'?'<h4>'+esc(v)+'</h4>':'<p>'+(esc(v)||'&nbsp;')+'</p>').join('')+'</div>'
 else if(r.kind==='table')html=(r.sheets.length>1?'<div class="sheets111">'+r.sheets.map((n,i)=>'<button data-sheet111="'+i+'" aria-pressed="'+(i===r.sheet)+'">'+esc(n)+'</button>').join('')+'</div>':'')+'<div class="peek111 grid111">'+peekTable111(r.rows,true)+'</div>'
 else html='<div class="peek111 zip111"><p class="muted">Внутри архива · '+r.count+'</p>'+r.items.map(v=>'<div>'+(v.dir?folderIcon76:'<i></i>')+'<span>'+esc(v.name)+'</span><small>'+(v.dir?'':fileSize111(v.size))+'</small></div>').join('')+'</div>'
 // «Копировать»: the whole text, a table as tab-separated cells (pasted into Excel as cells).
 const copy=r.kind==='zip'?'':'<button type="button" class="plain copy111" data-copy111 title="Копировать всё · или выделите мышью и нажмите Ctrl+C">Копировать всё</button>'
 box.innerHTML=html+(r.more||copy?'<div class="peekFoot111">'+(r.more?'<p class="muted peekMore111">Показано начало · откройте файл, чтобы увидеть всё</p>':'<span></span>')+copy+'</div>':'')
 box.querySelectorAll('[data-sheet111]').forEach(b=>b.onclick=e=>{e.stopPropagation();showPeek111(box,x,alive,+b.dataset.sheet111)})
 const button=box.querySelector('[data-copy111]')
 if(button)button.onclick=async e=>{
  e.stopPropagation()
  const text=r.kind==='text'?r.text:r.kind==='table'?r.rows.map(row=>row.map(v=>String(v??'').replace(/[\t\r\n]+/g,' ')).join('\t')).join('\r\n'):box.querySelector('.peek111').innerText
  button.textContent=await copyText111(text)?'Скопировано':'Не удалось скопировать'
  setTimeout(()=>{if(button.isConnected)button.textContent='Копировать всё'},1400)
 }
 if(r.kind==='table')bindPeekGrid121(box.querySelector('.grid111 table'),r.rows)
 // Clicks and drags in the text choose words, they do not pick files or turn pages.
 for(const t of ['click','dblclick','pointerdown','mousedown'])box.querySelector('.peek111')?.addEventListener(t,e=>e.stopPropagation())
}
// The clipboard of the window; the old way if the webview does not give navigator.clipboard.
async function copyText111(text){
 try{await navigator.clipboard.writeText(text);return true}catch{}
 const area=document.createElement('textarea');area.value=text;area.style.cssText='position:fixed;left:-9999px;top:0'
 document.body.append(area);area.select()
 let done=false;try{done=document.execCommand('copy')}catch{}
 area.remove();return done
}
// Ctrl+C with text chosen in a preview copies the text, not the files; Ctrl+A chooses the whole text there.
function peekText111(all){
 const s=window.getSelection(),node=s?.anchorNode,el=node&&(node.nodeType===1?node:node.parentElement),peek=el?.closest?.('.peek111')
 if(!peek)return false
 if(all){s.selectAllChildren(peek);return true}
 return !s.isCollapsed
}
const handle121='<span class="peekResize121" title="Потяните, чтобы изменить ширину" aria-hidden="true"></span>'
// heads: the letters of the columns and the numbers of the rows, as in Excel.
function peekTable111(rows,heads=false){
 const width=Math.max(0,...rows.map(r=>r.length))
 const letter=i=>{let s='';for(i++;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s}
 return '<table>'+(heads?'<thead><tr><th>'+handle121+'</th>'+Array.from({length:width},(_,i)=>'<th>'+letter(i)+handle121+'</th>').join('')+'</tr></thead>':'')+
  '<tbody>'+rows.map((r,n)=>'<tr>'+(heads?'<th>'+(n+1)+'</th>':'')+Array.from({length:width},(_,i)=>'<td>'+esc(r[i]??'')+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function bindPeekGrid121(table,rows){
 const headers=[...table.tHead.rows[0].cells]
 let columns,widths
 // A click opens the full text of the cell right over it, as a field to choose and copy from; a drag still selects text.
 table.onclick=e=>{
  const cell=e.target.closest('td')
  if(!cell||!window.getSelection().isCollapsed)return
  const text=String(rows[cell.parentElement.sectionRowIndex]?.[cell.cellIndex-1]??'')
  document.querySelector('.peekCell121')?.remove()
  const area=document.createElement('textarea'),r=cell.getBoundingClientRect()
  area.className='peekCell121';area.readOnly=true;area.value=text;area.setAttribute('aria-label','Полный текст ячейки')
  area.style.cssText='left:'+r.left+'px;top:'+r.top+'px;min-width:'+r.width+'px;min-height:'+r.height+'px'
  document.body.append(area)
  area.style.height=Math.min(area.scrollHeight+2,innerHeight-r.top-8)+'px'
  const close=()=>area.remove()
  area.onblur=close
  area.onkeydown=k=>{if(k.key==='Escape'||k.key==='Enter'){k.preventDefault();k.stopPropagation();close()}}
  area.focus();area.select()
 }
 table.onpointerdown=e=>{
  const handle=e.target.closest('.peekResize121')
  if(!handle||e.button!==0)return
  e.preventDefault()
  if(!columns){
   widths=headers.map(th=>th.getBoundingClientRect().width)
   columns=document.createElement('colgroup')
   for(const width of widths){
    const col=document.createElement('col')
    col.style.width=width+'px'
    columns.append(col)
   }
   table.prepend(columns)
   table.classList.add('peekResized121')
  }
  const index=handle.parentElement.cellIndex,startX=e.clientX,startWidth=widths[index]
  const applyWidth=()=>{
   columns.children[index].style.width=widths[index]+'px'
   table.style.width=widths.reduce((sum,width)=>sum+width,0)+'px'
  }
  applyWidth()
  handle.setPointerCapture(e.pointerId)
  handle.onpointermove=move=>{
   widths[index]=Math.max(index?45:24,startWidth+move.clientX-startX)
   applyWidth()
  }
  handle.onlostpointercapture=()=>{handle.onpointermove=null}
 }
}
// ZIP: the chosen files and folders into one archive next to them; an archive into a folder with its name.
function pack111(list=chosen111()){
 if(!list.length)return
 doFolder111('Упаковываю…',async()=>{
  const done=await ask111('pack',{paths:list.map(x=>x.path)})
  await goFolder111(files111.path,upper111(done.path)===files111.path?done.path:'',true)
  folderNote111('Архив готов · '+done.path.split('\\').pop())
 })
}
function unpack111(x){
 doFolder111('Распаковываю…',async()=>{
  const done=await ask111('unpack',{paths:[x.path]})
  await goFolder111(files111.path,upper111(done.path)===files111.path?done.path:'',true)
  folderNote111('Распаковано в «'+done.path.split('\\').pop()+'»')
 })
}
