// Where the parts of the exploded view go (the user's request of 2026-12-30): to all sides or along X, Y, Z, all of them or the chosen ones, and by hand. The places
// are counted by solidLay200 (05-class-view.js). Kept in look.solidBurst200 = {project: {uid of the assembly: {way, own: {component: {axis, sign} or {move: mm}}}}},
// a component as in solidKeys200.
/** slider: the bar of the exploded view; view: {groups(), row(), view: the picture, chosen(): the numbers of the chosen components}. */
function solidBurst200(slider,{groups,row,view,chosen}){
 const bar=document.createElement('span'),hand=document.createElement('button'),back=document.createElement('button'),fresh=()=>({way:'all',own:new Map()})
 bar.className='ways200';bar.setAttribute('role','group');bar.setAttribute('aria-label','Направление разнесения')
 bar.innerHTML='<i></i><button type="button" data-way="all" title="В плоскости исходного вида, во все стороны">Веером</button>'+['X','Y','Z'].map((n,i)=>'<button type="button" data-way="'+i+'" aria-label="Вдоль '+n+'">'+n+'</button>').join('')
 hand.type=back.type='button';hand.textContent='Двигать';hand.title='Перетаскивать детали левой кнопкой, с Shift — ровно вдоль X, Y или Z. Правая кнопка по-прежнему вращает модель';back.textContent='Вернуть места';back.hidden=true
 slider.querySelector('b').after(bar,hand,back)
 let now=fresh(),unit=1,moving=false
 const send=()=>view.burst({way:now.way,own:new Map(now.own)})
 function keep(){
  const all=look.solidBurst200??={},mine=all[snapshot.project]??={},keys=solidKeys200(groups()),uid=row().uid
  if(now.way==='all'&&!now.own.size)delete mine[uid]
  else mine[uid]={way:now.way,own:Object.fromEntries([...now.own].map(([i,o])=>[keys[i],o.move?{move:o.move.map(v=>+(v*unit).toFixed(3))}:o]))}
  if(!Object.keys(mine).length)delete all[snapshot.project]
  savePrefs()
 }
 function paint(){
  if(slider.hidden)return
  const list=chosen(),own=list.map(i=>now.own.get(i)),same=own.length&&own.every(o=>o?.axis===own[0]?.axis&&!o?.move)?own[0]:null
  bar.firstChild.textContent=list.length?'Выбранные · '+list.length+':':'Все:'
  for(const b of bar.querySelectorAll('button')){
   const way=b.dataset.way==='all'?'all':+b.dataset.way,on=list.length?way!=='all'&&same?.axis===way:now.way===way
   b.setAttribute('aria-pressed',String(on))
   if(way!=='all'){const n='XYZ'[way];b.textContent=(on&&same?.sign?same.sign<0?'−':'+':'')+n;b.title=list.length?'Выбранные детали вдоль '+n+(on?'. Ещё раз — в другую сторону':''):'Все детали вдоль '+n}
   else b.title=list.length?'Выбранные — как все остальные':'В плоскости исходного вида, во все стороны'
  }
  hand.setAttribute('aria-pressed',String(moving))
  const some=list.length?list.some(i=>now.own.has(i)):now.own.size>0;back.hidden=!some;back.title=list.length?'Вернуть выбранные детали на места, которые нашла программа':'Вернуть все детали на места, которые нашла программа'
 }
 bar.onclick=e=>{
  const b=e.target.closest('[data-way]');if(!b)return
  const way=b.dataset.way==='all'?'all':+b.dataset.way,list=chosen()
  if(!list.length)now.way=way
  else for(const i of list){
   if(way==='all'){now.own.delete(i);continue}
   const was=now.own.get(i),mid=view.middle0(i),base=view.middle0(null)
   now.own.set(i,{axis:way,sign:was?.axis===way?-was.sign:mid[way]<base[way]-1?-1:1})
  }
  send();keep();paint()
 }
 const grip={move(list){for(const [i,d] of list)now.own.set(i,{move:d});send()},done(){keep();paint()}}
 function grab(on){moving=on;view.grab(on?grip:null);paint()}
 hand.onclick=()=>grab(!moving)
 back.onclick=()=>{const list=chosen();if(list.length)for(const i of list)now.own.delete(i);else now.own.clear();send();keep();paint()}
 view.framed(paint)
 return {leave(){if(moving)grab(false)},
  set(v){
   now=fresh();unit=v?.mmPerUnit||1;if(moving)grab(false)
   const got=v?.groups?.length>1&&look.solidBurst200?.[snapshot.project]?.[row()?.uid]
   if(got){
    if([0,1,2].includes(got.way))now.way=got.way
    const at=new Map(solidKeys200(groups()).map((k,i)=>[k,i])),three=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)
    for(const [k,o] of Object.entries(got.own||{})){const i=at.get(k);if(i!=null&&(three(o?.move)||[0,1,2].includes(o?.axis)))now.own.set(i,o.move?{move:o.move.map(x=>x/unit)}:{axis:o.axis,sign:o.sign<0?-1:1})}
   }
   if(v)send()
  }}
}
