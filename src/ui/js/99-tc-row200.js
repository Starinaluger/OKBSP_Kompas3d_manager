// The rows and the columns of «Структура» as in Total Commander (look.tc200; the look itself is in 40-tc-row200.css).
// The font is that of the program (look.font). Sizes: the types of rows get one size and the one-line row its height; what the user had goes to look.tcBefore200 and comes back
// with «Вид · Прежний» in «Внешний вид» → «Строки».
// Columns: «Обозначение» stands for the column of names. It takes the room the others leave, so the table fills the half without
// scrolling sideways and follows its width. A dragged border changes its own column only, those to the right move along;
// look.tcSlack200 keeps by how much the table is then narrower than the half. nameWidth200() is in 04-grid.js.
// The frame round the assembly in hand stays there as in the other looks (the user, 2026-12-27); «Слои» turns it off.
function tcLook200(from,on){
 if(!on){
  const b=from.tcBefore200||{}
  return {tc200:false,font:b.font||'',rows:b.rows||undefined,miniH200:b.miniH200||0,glyph200:b.glyph200||16,noGrid200:!!b.noGrid200}
 }
 return {tc200:true,tcBefore200:{font:from.font||'',rows:from.rows,miniH200:from.miniH200||0,glyph200:from.glyph200||16,noGrid200:!!from.noGrid200},
  rows:Object.fromEntries(Object.keys(fontTypes).map(k=>[k,{size:16,bold:false,italic:false}])),font:'Segoe UI',miniH200:22,glyph200:18,noGrid200:true}
}
// The table of the half that is not active keeps only the frame of its current row.
function tcIdle200(){
 // The halves are laid out while the script is still being loaded.
 if(!two200?.ready)return
 const now=halfView200(halves190.active),alone=halves190.split.classList.contains('one190')||!!document.body.dataset.max190
 for(const n of [1,2])panel200(n).classList.toggle('idle200',!alone&&now!==(n===2?'tree2':'tree')&&!!look.dock36)
}
{
 const seen={}
 const fit=()=>{
  if(!look.tc200||!snapshot?.project)return
  for(const n of sides200())inSide200(n,()=>{
   const room=table.parentNode.clientWidth
   if(!room||seen[n]===room||!heads.cells.length)return
   seen[n]=room;sizeSide200()
  })
 }
 const sizes=new ResizeObserver(()=>wait200(fit)||fit())
 for(const n of [1,2]){sizes.observe(panel200(n));panel200(n).classList.add('tablePanel200')}
 // Until the user chooses, the rows are those of Total Commander.
 if(look.tc200===undefined){Object.assign(look,tcLook200(look,true));theme();height33()}
 else if(look.tcBefore200?.frame200){
  // Until 2026-12-27 this look put the frame out and kept what stood before.
  const {frame200:kept,...rest}=look.tcBefore200
  look.tcBefore200=rest
  look.block200=kept.tree??true
  if(look.layers200?.tree2)look.layers200={...look.layers200,tree2:{...look.layers200.tree2,block200:kept.tree2??true}}
 }
 tcIdle200()
}
