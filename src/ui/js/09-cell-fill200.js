 // The cells of «Документация» (the keys and the current cell are in 05-cells200.js): what is typed or pasted goes into every drawing
 // with a tick, if the row of the field is one of them. The designation stays with its own drawing.
 let fieldWas200=null
 const canSet200=(i,k)=>(Object.hasOwn(drawFields,k)||k===drawCode200)&&!rows[i].error&&!rows[i].lock&&!(k==='mat'&&asmDraw33(rows[i]))
 const spread200=(i,k)=>k!=='mark'&&checked.size>1&&checked.has(i)?[...checked].filter(n=>canSet200(n,k)):[i]
 function putAll200(ids,k,value,undo=[]){
  for(const i of ids){
   const v=fracRead200(value,rows[i].original[k])
   if(rows[i].draft[k]===v)continue
   undo.push([i,k,rows[i].draft[k]]);rows[i].draft[k]=v;updateLine(rows[i],i)
  }
  if(undo.length)drawUndo.push(undo)
  return undo.length
 }
 $('dwBody').cells200={
  enter(field){
   const i=+field.dataset.row,k=field.dataset.k,ids=spread200(i,k)
   fieldWas200={field,i,k,v:rows[i].draft[k]}
   if(ids.length<2||field.readOnly)return
   const at=drawKeys.indexOf(k)+1
   if(at)for(const n of ids)for(const tr of copies[n])tr.cells[at].classList.add('fillInto200')
   status.textContent=drawTitles[k]+' · впишется в отмеченные чертежи · '+ids.length+' · Esc отменяет'
  },
  leave(){for(const td of $('dwBody').querySelectorAll('.fillInto200'))td.classList.remove('fillInto200')},
  // The field is finished (change).
  done(field){
   const i=+field.dataset.row,k=field.dataset.k,was=fieldWas200?.field===field?fieldWas200.v:rows[i].original[k],now=rows[i].draft[k]
   if(now===was)return
   const ids=spread200(i,k),n=putAll200(ids,k,fracShow200(now),[[i,k,was]])
   if(ids.length>1)status.textContent=drawTitles[k]+' · вписано в чертежи · '+n+' · Ctrl+Z для отмены · затем «Применить и обновить»'
  },
  key(e){
   const field=e.target,k=field.dataset.k
   if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&['mat','mark','first',drawCode200].includes(k)){e.preventDefault();field.blur();return}
   if(e.key!=='Escape'||fieldWas200?.field!==field)return
   e.preventDefault();e.stopPropagation()
   const {i,v}=fieldWas200
   rows[i].draft[k]=v;field.value=fracShow200(v);updateLine(rows[i],i);field.blur();refresh()
   status.textContent=''
  },
  copy(td){
   const i=+td.parentNode.dataset.copy,k=document.activeElement?.closest('td')===td&&document.activeElement.dataset.k||drawKeys[td.cellIndex-1]
   const own=Object.hasOwn(drawFields,k)||k===drawCode200
   const text=own?fracShow200(rows[i].draft[k]??''):k==='file'?td.querySelector('.code69')?.textContent||'':td.querySelector('input')?.value||td.innerText.trim()
   if(!text||text==='—'){status.textContent='Ячейка пустая';return}
   copyText111(text).then(ok=>{
    if(ok)cellClip200={text,grid:[[text]],cols:[k]}
    status.textContent=ok?'Скопировано · '+text.replace(/\s+/g,' ').slice(0,80):'Не удалось скопировать ячейку'
   })
  },
  async paste(td){
   const i=+td.parentNode.dataset.copy,field=document.activeElement?.closest('td')===td&&document.activeElement.matches('textarea')?document.activeElement:null
   const k=field?.dataset.k||drawKeys[td.cellIndex-1]
   if(k==='ra'){status.textContent='Шероховатость: щёлкните ячейку, окно впишет её во все отмеченные чертежи';return}
   if(!Object.hasOwn(drawFields,k)&&k!==drawCode200){status.textContent='Этот столбец не вписывается';return}
   try{
    const clip=await readCells200()
    if(saving||!td.isConnected)return
    if(!clip){status.textContent='В буфере нет текста';return}
    const long=['tt','name'].includes(k)
    if(clip.grid.length>1&&(clip.cols||!long)||clip.grid[0].length>1){status.textContent='В буфере несколько ячеек · скопируйте одну';return}
    const text=clip.grid.length>1?clip.text:clip.grid[0][0].trim()
    const ids=spread200(i,k).filter(n=>canSet200(n,k)),n=putAll200(ids,k,text)
    if(fieldWas200?.field===field)fieldWas200.v=rows[i].draft[k]
    refresh()
    status.textContent=!ids.length?'Чертёж закрыт от правки · '+(rows[i].lock||rows[i].error||'материал сборке не указывают'):n?drawTitles[k]+' · вставлено в чертежи · '+n+' · Ctrl+Z для отмены':'Там уже это значение'
   }catch(error){status.textContent='Не удалось вставить · '+error.message}
  }
 }
