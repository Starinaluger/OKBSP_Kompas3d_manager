// The frame round the block of the assembly in hand (user's request 2026-12-22): its row and everything under it, in
// «Структура» and in «Чертежи». The current row may be the assembly itself, its specification or a part of it, so the
// frame stays while one goes down the block. The assembly at the top of the table is framed with what lies in it down to its first
// subassembly (user's request 2026-12-27): a frame of the whole product would run round the table.
// The frame is one box over the table, not borders of the cells: the box lies in a strip that sticks to the left edge of
// the scrolling area, so both its sides are seen however far the columns are scrolled. «Слои → Рамка вокруг сборки».
// In «Структура» a bracket of the shape of «Чертежи» goes with it (the user chose both): from the row of the assembly to
// its last row, with a tick to each; «Слои → Скобка у выбранной сборки». «Чертежи» have brackets of their own.
function blockOn200(view){return layer200('block200',view)}
function bracketOn200(view){return layer200('bracket200',view)}
function treeBlock200(at){
 const row=at||(cursorRow40?.isConnected&&$('rows').contains(cursorRow40)?cursorRow40:$('rows').querySelector('tr.cursor40')||$('rows').querySelector('tr.sel[data-id]'))
 if(!row||flat||out182)return []
 let a=data[+(row.dataset.id??row.dataset.owner42)]
 if(a&&!a.a)a=data[a.parent]
 if(!a)return []
 const all=[...$('rows').rows].filter(tr=>!tr.hidden),top=all.find(tr=>data[+tr.dataset.id]?.a)
 if(a.parent==null||top&&+top.dataset.id===a.id){
  const from=all.indexOf(top),end=all.findIndex((tr,i)=>i>from&&data[+tr.dataset.id]?.a)
  if(!top||+top.dataset.id!==a.id)return []
  const list=all.slice(from,end<0?undefined:end)
  // A part that stands after the subassemblies is not in that block.
  return list.includes(row)?Object.assign(list,{main200:true}):[]
 }
 const inside=tr=>{for(let r=data[+(tr.dataset.id??tr.dataset.owner42)];r;r=data[r.parent])if(r===a)return true;return false}
 return all.filter(inside)
}
function drawBlock200(at){
 const body=$('dwBody'),row=at||body.querySelector('tr.at200:not([hidden])')
 if(!row)return []
 const depth=tr=>parseFloat(tr.querySelector('.dwPath.tree42')?.style.paddingLeft)
 let head=row
 while(head&&!head.matches('.dwGroup'))head=head.previousElementSibling
 // Without the tree of the assemblies there are no levels; the first level is the product, framed down to its first subassembly.
 if(!head||!(depth(head)>=0))return []
 const list=[head],main=!(depth(head)>5)
 for(let tr=head.nextElementSibling;tr&&!(tr.matches('.dwGroup')&&(main||!(depth(tr)>depth(head))));tr=tr.nextElementSibling)if(!tr.hidden)list.push(tr)
 return list
}
// Where a row chosen elsewhere stops (centerRow200, 16-dock.js): in the middle, but the assembly it belongs to is seen
// whole when it fits, and fills the table when it does not; the row of a long assembly itself goes to the top.
// want is the shift that centres the row, top and bottom are the edges of the visible rows.
function fitBlock200(row,want,top,bottom){
 const list=(row.closest('#rows')?inSide200(1,()=>treeBlock200(row)):row.closest('#rows2')?inSide200(2,()=>treeBlock200(row)):row.closest('#dwBody')?drawBlock200(row):[]).filter(tr=>tr.offsetHeight)
 if(list.length<2)return want
 // 4 px for the frame.
 const up=list[0].getBoundingClientRect().top-4-top,down=list.at(-1).getBoundingClientRect().bottom+4-bottom
 return Math.max(Math.min(up,down),Math.min(Math.max(up,down),want))
}
function frameBlock200(box,rows,bracket,frame200){
 if(!box)return
 let layer=box.querySelector(':scope>.blockLayer200')
 const all=(frame200||bracket)&&box.offsetWidth?rows():[],seen=all.filter(tr=>tr.offsetHeight)
 if(seen.length<2)bracket=false
 if(seen.length<(all.main200&&frame200?1:2)){if(layer)layer.hidden=true;return}
 if(!layer){layer=document.createElement('div');layer.className='blockLayer200';layer.innerHTML='<i></i><div></div>';box.append(layer)}
 layer.hidden=false
 const zero=layer.getBoundingClientRect().top,first=seen[0].getBoundingClientRect(),last=seen.at(-1).getBoundingClientRect()
 const top=Math.round(first.top-zero)+'px',height=Math.round(last.bottom-first.top)+'px',frame=layer.firstChild.style
 if(frame.top!==top)frame.top=top
 if(frame.height!==height)frame.height=height
 layer.firstChild.hidden=!frame200
 const middle=bracket?seen.map(tr=>{const b=tr.getBoundingClientRect();return Math.round(b.top+b.height/2-zero)}):[]
 // Past the ticks, as in «Чертежи»; next to the frame the two lines would run together. ▸ of the assembly stands there,
 // so the corner begins under it.
 if(bracket){middle[0]+=10;layer.lastChild.style.left=seen[0].cells[0].offsetWidth-9+'px'}
 const html=bracket?'<u style="top:'+middle[0]+'px;height:'+(middle.at(-1)-middle[0]+1)+'px"></u>'+middle.slice(1).map(y=>'<b style="top:'+(y-1)+'px"></b>').join(''):''
 if(layer.html200!==html){layer.html200=html;layer.lastChild.innerHTML=html}
}
// Many calls in a row make one frame; the timer is for a hidden window, where the animation frames stand still.
var blockWait200=false
function paintBlocks200(){
 if(blockWait200)return
 blockWait200=true
 const go=()=>{
  if(!blockWait200)return
  blockWait200=false
  if(!snapshot)return
  for(const n of sides200())inSide200(n,()=>frameBlock200($('rows').closest('.panel'),treeBlock200,bracketOn200(),blockOn200()))
  frameBlock200($('dwBody').closest('.dwGrid'),drawBlock200,false,blockOn200('dw'))
 }
 requestAnimationFrame(go);setTimeout(go,90)
}
{
 const seen=new MutationObserver(paintBlocks200),size=new ResizeObserver(()=>{if(!wait200(paintBlocks200))paintBlocks200()})
 for(const body of [$('rows'),$('rows2'),$('dwBody')]){
  seen.observe(body,{childList:true,subtree:body===$('dwBody'),attributes:true,attributeFilter:['class','hidden']})
  size.observe(body.closest('table'))
 }
 onSelect180(paintBlocks200)
}