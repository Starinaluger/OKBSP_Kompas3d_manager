// The digits paint what is chosen in the active half (the user's request of 2026-12-25): 1 takes the fill off, 2…9 and 0 are nine
// colours. A row of «Структура», a row of «Чертежи» or a card of the graph; nothing chosen there — nothing is painted.
// It is the same fill as in the window «Заливка»: for oneself, on this computer, nothing goes to the files.
// The card of a model has the colour of its rows, the card of a drawing or a specification that of look.drawingPaint: one object, one colour.
const digitColors200={2:['красный','#ff4d4d'],3:['оранжевый','#ff9326'],4:['жёлтый','#ffe11a'],5:['зелёный','#3ccf4e'],6:['бирюзовый','#16cfc4'],7:['синий','#3f8cff'],8:['фиолетовый','#9a5cff'],9:['розовый','#ff57b9'],0:['серый','#8b95a1']}
const digitOrder200=['1','2','3','4','5','6','7','8','9','0']
var fillReady200=true
// Rows of «Структура»: all the columns, or a column shown later would stay unpainted.
function digitRows200(ids,color){
 const list=[...new Set([...Object.keys(cols),...visibleCols()])],keys=ids.flatMap(id=>list.map(k=>id+'-'+k))
 if(!keys.some(k=>color?paint[k]!==color:paint[k]))return
 saveStep()
 for(const k of keys)if(color)paint[k]=color;else delete paint[k]
 persist();render()
}
// The graph that has the keys: the window of the graph, or the active half.
function digitGraph200(){
 if(graphLast200==='win'&&!graphWin200.hidden&&!graphAt200().fold)return web200
 const view=halves190.winOn200&&viewWinView200()||halfView200(halves190.active)
 return view==='graph'?$('graphPanel200').web200:null
}
// The file of a card: the rows of its model, or the key of a document.
function cardOf200(w,el){
 const path=((w.fileOf||w.cardFile200)?.(el)||'').toLowerCase()
 if(!path)return null
 const rows=data.filter(r=>r.file&&r.filename.toLowerCase()===path)
 return rows.length?{ids:rows.map(r=>r.id)}:{key:Object.keys(snapshot.files).find(k=>String(snapshot.files[k]).toLowerCase()===path)}
}
function cardFill200(x){
 if(!x)return ''
 if(!x.ids)return look.drawingPaint?.[x.key]||''
 for(const id of x.ids){const c=paint[id+'-idx'];if(c&&paint[id+'-name']===c)return c}
 return ''
}
function fillNodes200(){
 for(const w of new Set([web200,$('graphPanel200')?.web200]))if(w?.box?.isConnected)for(const el of w.box.querySelectorAll('.node200:not(.ghost200)')){
  const c=cardFill200(cardOf200(w,el))
  el.classList.toggle('fill200',!!c)
  if(c)el.style.setProperty('--paint',c);else el.style.removeProperty('--paint')
 }
}
{
 // The graph is drawn anew by many actions, its cards take their colours again after each.
 let turn=0
 const again=()=>{turn||=requestAnimationFrame(()=>{turn=0;fillNodes200()})},eye=new MutationObserver(list=>{if(list.some(x=>[...x.addedNodes].some(n=>n.nodeType===1&&(n.matches('.node200')||n.querySelector('.node200')))))again()})
 for(const el of [graphWin200,$('graphPanel200')])eye.observe(el,{childList:true,subtree:true})
}
function digitPaint200(digit){
 const [name,color]=digitColors200[digit]||[],w=digitGraph200(),view=w?'graph':halves190.winOn200&&viewWinView200()||halfView200(halves190.active)
 const done=(what,n)=>{noteStatus(n?what+' · '+n+' · '+(color?'цвет '+digit+', '+name:'заливка снята'):'Выберите '+(view==='graph'?'карточку на графе':view==='dw'?'чертёж':'строку')+', потом нажмите цифру');return true}
 if(w){
  const el=w.box.querySelector('.node200[aria-current]:not(.ghost200)'),x=el&&cardOf200(w,el)
  if(!x)return done('',0)
  if(x.ids)digitRows200(x.ids,color)
  else{
   if(!x.key){noteStatus('Этот файл вне проекта, цвет для него не сохранить');return true}
   const map=look.drawingPaint??={}
   if(color)map[x.key]=color;else delete map[x.key]
   savePrefs();$('dwBody').repaint200?.()
  }
  fillNodes200()
  return done('Карточек',1)
 }
 if(view==='dw'){const n=$('dwBody').fill200?.(color)||0;fillNodes200();return done('Чертежей',n)}
 if(!/^tree/.test(view)||specMode||outside||buy)return false
 const ids=[...selected].filter(id=>data[id])
 if(ids.length)digitRows200(ids,color)
 return done('Строк',ids.length)
}
// The legend, which is a row of buttons as well: in the window «Заливка».
function digitLegend200(){
 return '<div class="digits200" role="group" aria-label="Цвет всей строки">'+digitOrder200.map(d=>'<button type="button" data-digit200="'+d+'" title="'+(digitColors200[d]?.[0]||'без заливки')+' · клавиша '+d+'"'+(digitColors200[d]?' style="--paint:'+digitColors200[d][1]+'"':'')+'>'+d+'</button>').join('')+'</div><p class="muted">Вся строка целиком. Те же цифры на клавиатуре красят выделенное в активной половине без этого окна, 1 снимает заливку.</p>'
}
document.addEventListener('keydown',e=>{
 const digit=/^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1]
 if(digit==null||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.isComposing||e.defaultPrevented||/^Numpad/.test(e.code)&&!/^\d$/.test(e.key))return
 if(e.target.closest('input:not([type=checkbox]),textarea,select,[contenteditable]')||document.querySelector('dialog[open]')||!pop.hidden||document.body.dataset.view190||!snapshot?.project||locked200()&&!watchOn200)return
 if(!e.repeat&&digitPaint200(digit))e.preventDefault()
})
// A row whose model was saved within the last day has a light green fill (the user's request of 2026-12-25). It is switched in the menu
// of any row; a fill of the user's own and the marks of the edits stay above it.
const freshMs200=864e5
function freshRow200(r){
 const t=look.freshOff200||r.emb?null:modifiedTime(r)
 return t!=null&&Date.now()-t<freshMs200
}
