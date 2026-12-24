// Keyboard over the tree (docs/PROMPT-UI-NEXT.md, point 7): Ctrl+F — the search, Esc — clear it and the chips,
// arrows — rows of the tree and folding of assemblies, Enter — the card, Space — mark the row.
// Fields, buttons, dialogs, the editor and the viewer keep their own keys.
document.addEventListener('keydown',e=>{
 if(e.isComposing)return
 if(e.target.closest('input,textarea,select,[contenteditable],button,a,summary,[role=button]'))return
 if(document.querySelector('dialog[open],:popover-open'))return
 if(document.getElementById('viewer45')||!editor150.hidden||specMode||outside||buy||drawingsOpen||inFolder111())return
 if(e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.code==='KeyF'){e.preventDefault();$('query').focus();$('query').select();return}
 if(e.key==='Escape'){
  if($('query').value||filters.chips182?.size||out182){
   e.preventDefault();$('query').value='';delete filters.chips182
   if(out182)toggleOut182(false)
   clearSelection();render();return
  }
  return
 }
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key)||e.ctrlKey||e.altKey||e.metaKey)return
 const rows=[...$('rows').querySelectorAll('tr[data-id]')].filter(tr=>tr.offsetParent&&data[+tr.dataset.id])
 if(!rows.length)return
 const at=rows.findIndex(tr=>+tr.dataset.id===anchor),cur=at>=0?at:0,tr=rows[cur],r=data[+tr.dataset.id]
 if(!r)return
 // Up, Down and Space are kept by 16-dock.js (one row, the frame and the fill together, marks190). Handled here too,
 // they moved the selection a second row from the frame already moved: the frame and the fill stood on two rows.
 if(e.key==='ArrowUp'||e.key==='ArrowDown'||e.key===' ')return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  if(!r.a)return
  if(!data.some(item=>item.parent===r.id))return
  e.preventDefault()
  if(e.key==='ArrowRight'){if(foldSet.has(r.id)){foldSet.delete(r.id);if(!foldSet.size)foldSet.structure=false;render()}}
  else if(!foldSet.has(r.id)){foldSet.add(r.id);render()}
  return
 }
 // The row of a specification has a card of its own.
 if(e.key==='Enter'){e.preventDefault();const spw=cursorRow40?.isConnected&&cursorRow40.dataset.spw42;spw?specCard170(spw):card105(r);return}
})
