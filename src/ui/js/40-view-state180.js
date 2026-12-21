// The project remembers where you were (docs/PROMPT-UI-NEXT.md, point 8): the mode, the folded branches, the chips,
// the search text and the selected row, per project in look.views180. Saved with the other settings (savePrefs).
function viewState180(){
 const ids=set=>[...set].map(id=>data[id]?.uid).filter(Boolean)
 return {
  flat,specMode,
  folded:ids(specMode?specClosed:closed),foldAll:closed.structure,
  chips:[...(filters.chips182||[])].filter(c=>c!=='out'),
  out:!!out182,
  query:$('query').value,
  row:anchor!=null?data[anchor]?.uid||null:null,
  scroll:table.parentNode.scrollTop
 }
}
function rememberView180(){
 if(!snapshot.project)return
 look.views180=Object.assign(look.views180||{},{[snapshot.project]:viewState180()})
 savePrefs()
}
// The restore runs in loadSnapshot before render: rows whose uid is gone are silently skipped.
function applyView180(){
 const saved=look.views180?.[snapshot.project]
 if(!saved)return
 if(saved.flat)flat=saved.flat
 if(saved.specMode&&!outside)specSwitch(true)
 if(saved.folded?.length){
  const target=saved.specMode?specClosed:closed
  for(const uid of saved.folded){const r=data.find(x=>x.uid===uid);if(r)target.add(r.id)}
  if(saved.foldAll)closed.structure=true
 }
 if(saved.chips?.length)filters.chips182=new Set(saved.chips.filter(c=>chipKinds182.some(([k])=>k===c)))
 if(saved.query)$('query').value=saved.query
 if(saved.row){const r=data.find(x=>x.uid===saved.row);if(r){selected.add(r.id);anchor=r.id}}
 if(saved.scroll)queueMicrotask(()=>{table.parentNode.scrollTop=saved.scroll})
}
addEventListener('beforeunload',()=>{try{rememberView180()}catch{}})
