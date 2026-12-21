// «Печать» in the toolbar: the chosen documents of the current mode or the row shown in the preview.
function prints112(){
 if(inFolder111())return (looking111()&&files111.ticks?.size?[...files111.ticks.values()]:chosen111()).map(printable111)
 if(outside||buy)return []
 const body=$(drawingsOpen?'dwBody':specMode?'specRows':'rows'),spec=b=>({name:(snapshot.files[b.value]||'').split('\\').pop(),key:snapshot.specPdf?.[b.value]})
 const list=drawingsOpen?$('dwBody').prints112?.()||[]:[
  ...(specMode?[]:shown.map(x=>x.r).filter(r=>selected.has(r.id)&&!r.excluded).map(r=>({name:r.name,key:r.pdf?.[0]}))),
  ...[...body.querySelectorAll('[data-sp42]:checked')].map(spec)]
 if(list.length)return list
 const dock=docks36.get(body),tr=dock&&!dock.hidden&&dock.row45?.isConnected?dock.row45:null,r=tr&&model36(tr)
 return r?[{name:r.name,key:r.pdf?.[0]}]:[]
}
// A drawing or a specification of KOMPAS is printed from its PDF.
function printable111(x){
 if(x.ext==='.pdf')return {name:x.name,path:x.path}
 // Without a project only PDF files are printed.
 if(free111)return {name:x.name,key:null}
 if(x.ext==='.spw')return {name:x.name,key:snapshot.specPdf?.[x.key]}
 const stem=x.name.slice(0,-x.ext.length).toLowerCase()
 return {name:x.name,key:x.ext==='.cdw'?Object.keys(snapshot.files).find(k=>snapshot.files[k].split('\\').pop().toLowerCase()===stem+'.pdf'):null}
}
function print112(){printFiles112(prints112())}
$('print112').onclick=print112
document.addEventListener('keydown',e=>{
 if(e.code!=='KeyP'||!e.ctrlKey||e.altKey||e.shiftKey||e.defaultPrevented||homeVisible56||$('workspace').hidden||document.querySelector('dialog[open]'))return
 e.preventDefault();if(!e.repeat)print112()
})
