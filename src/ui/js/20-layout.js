function mountBars72(){
 const main=$('workspace').querySelector('main'),heading=main.querySelector('.projectHeading59')
 const bars=[$('modeBar55'),document.createElement('div'),$('toolbar')]
 heading.before(bars[1])
 for(let i=0;i<3;i++){
  const extra=document.createElement('div')
  extra.className='extra73'
  ;(i===2?$('tools65'):bars[i]).after(extra)
  bars.push(extra)
 }
 $('tree').innerHTML=icon('tree')+'Структура'
 $('tree').title='Структура проекта'
 const label=$('query').closest('label')
 label.id='search73'
 label.querySelector('span').title='Перетащите поиск за значок лупы'
 
 const drawing='dwGrouping dwReplace49 dwStamp130 dwOnly dwEditedOnly dwCloseDocs dwRead dwFill dwSave dwRevert72 dwFill33 dwOwners dwFoldAll dwClear'.split(' ')
 const modes='folder111 tree flat layers98 otherTab specTab specEditorTab150 drawingTab fast pki other33 preview55 search73'.split(' ')
 const exports=['quick42','water42','step130','formats42','print112']
 const initialGroups=[
  ['folder111','tree','flat'],['specTab','specEditorTab150','drawingTab','fast','pki','otherTab','other33'],exports,['preview55']
 ]
 const presets=()=>[
  initialGroups.map(ids=>({ids:[...ids]})),
  [['read','update'],['nameCheck','excel','repair45'],['dwGrouping','dwReplace49','dwStamp130'],['dwOnly','dwEditedOnly'],['reset','historyBtn','undo','review'],['dwRevert72','dwFill33'],['dwCloseDocs','dwRead','dwFill','dwSave']].map((ids,i)=>({ids,...(i>=4?{x:1}:{})})),
  [['owner44','dwOwners'],['fold','dwFoldAll','layers98','clear','dwClear'],['status','fill','more'],['search73']].map(ids=>({ids})),[],[],[]
 ]
 $('otherTab').insertAdjacentHTML('afterbegin',icon('other'))
 for(const [id,title] of [['dwReplace49','Заменить'],['dwRevert72','Вернуть всё'],['layers98','Слои'],['print112','Печать']]){
  const b=document.createElement('button');b.id=id;b.textContent=title;heading.append(b)
 }
 $('designationsButton121').onclick=importDesignations121
 $('classButton200').onclick=()=>nativeClient?openClass200():classWindow200(anchor)
 const defaults=presets(),allIds200=defaults.flat().flatMap(g=>g.ids),ids=allIds200,nodes=new Map()
 const sizes=[56,40,40],small75=['preview55',...exports]
 let prefs=look.bars72??={heights:sizes.slice(),hidden:[],rows:presets()}
 if(!prefs.migrated){
  const old=look.islands48||look.islands46||[]
  const rank=g=>old.includes(g.ids[0])?old.indexOf(g.ids[0]):99
  prefs.rows[0].sort((a,b)=>rank(a)-rank(b));prefs.migrated=true
 }
 // Layouts saved before: "Вне сборки" goes to the place of "Прочие".
 function outside75(bars){
  if(bars.outside75)return bars
  bars.outside75=true
  const target=bars.rows.flat().find(g=>g.ids.includes('other33'))
  if(target){
   for(const g of bars.rows.flat())g.ids=g.ids.filter(id=>id!=='otherTab')
   target.ids.splice(target.ids.indexOf('other33'),0,'otherTab')
  }
  return bars
 }
 // «Слои» joins the block with «Свернуть всё» in the layouts saved before.
 function layers98(bars){
  const groups=bars.rows.flat()
  if(groups.some(g=>g.ids.includes('layers98')))return bars
  const g=groups.find(g=>g.ids.includes('fold'))
  if(g){
   g.ids.splice(Math.max(g.ids.indexOf('fold'),g.ids.indexOf('dwFoldAll'))+1,0,'layers98')
   if(g.w)g.w+=84
  }
  return bars
 }
 // «Папка проекта» stands before «Структура».
 function folder111(bars){
  if(bars.rows.flat().some(g=>g.ids.includes('folder111')))return bars
  const g=bars.rows.flat().find(g=>g.ids.includes('tree'))
  if(g){g.ids.splice(g.ids.indexOf('tree'),0,'folder111');if(g.w)g.w+=44}
  return bars
 }
 // «Печать» joins the block with «Экспорт».
 function print112(bars){
  const groups=bars.rows.flat(),g=groups.find(g=>g.ids.includes('formats42'))
  if(g&&!groups.some(g=>g.ids.includes('print112'))){g.ids.splice(g.ids.indexOf('formats42')+1,0,'print112');if(g.w)g.w+=76}
  return bars
 }
 // «STEP» joins the block with «PDF + знак» in the layouts saved before.
 function stepBar130(bars){
  const groups=bars.rows.flat(),g=groups.find(g=>g.ids.includes('water42')||g.ids.includes('formats42'))
  if(g&&!groups.some(g=>g.ids.includes('step130'))){const at=g.ids.indexOf('water42');g.ids.splice(at>=0?at+1:g.ids.indexOf('formats42'),0,'step130');if(g.w)g.w+=64}
  return bars
 }
 $('print112').title='Напечатать выбранные документы · Ctrl+P'
 $('folder111').innerHTML=icon('folder')
 stepBar130(print112(folder111(layers98(outside75(prefs)))))
 mountLayers98()
 prefs.extra??=[false,false,false]
 prefs.left73??=[];prefs.right73??=[]
 while(prefs.rows.length<6)prefs.rows.push([])
 const counterparts=[['owner44','dwOwners'],['fold','dwFoldAll'],['clear','dwClear'],['fill','dwFill33']]
 const related=id=>counterparts.find(a=>a.includes(id))||[id]
 function normalize75(){
  const used=new Set()
  // The bar over the halves (look.bars200) has no commands of the tables: they stand in the halves (72-tools200.js).
  const over=prefs.split200,ids=over?allIds200.filter(id=>!localTools200.has(id)):allIds200
  const specGroup=prefs.rows.flat().find(g=>g.ids.includes('specTab'))
  if(specGroup&&!prefs.rows.flat().some(g=>g.ids.includes('specEditorTab150')))
   specGroup.ids.splice(specGroup.ids.indexOf('specTab')+1,0,'specEditorTab150')
  prefs.rows=prefs.rows.map(row=>row.map(g=>({...g,ids:g.ids.filter(id=>ids.includes(id)&&!used.has(id)&&used.add(id))})).filter(g=>g.ids.length))
  while(prefs.rows.length<6)prefs.rows.push([])
  prefs.hidden=prefs.hidden.filter(id=>ids.includes(id))
  // What is not on the one bar is in its «Ещё».
  if(prefs.top200)return
  defaults.forEach((row,i)=>row.forEach(g=>{const missing=g.ids.filter(id=>!used.has(id)&&ids.includes(id));if(missing.length)prefs.rows[over?0:i].push(over?{ids:missing}:{...g,ids:missing})}))
 }
 normalize75()
 // One bar for the common commands, made of the three of the user: the same order, hidden buttons, dividers and height.
 // look.bars72 stays as it was, so «Настройки → Кнопки» can bring it back.
 function common200(from){
  const rows=[...from.rows.slice(0,3),...from.rows.slice(3)].flat().map(g=>({ids:g.ids.filter(id=>!localTools200.has(id))})).filter(g=>g.ids.length)
  const out=rows.find(g=>g.ids.includes('quick42'))
  if(out)rows.push({...rows.splice(rows.indexOf(out),1)[0],x:1})
  return {split200:true,heights:from.heights.slice(),hidden:from.hidden.filter(id=>!localTools200.has(id)),rows:[rows,[],[],[],[],[]],extra:[false,false,false],left73:from.left73.slice(),right73:from.right73.slice(),outside75:true,migrated:true}
 }
 // One bar for everything over the halves: the main commands on it, the rest in «Ещё» (topMore200, 20-position.js).
 function topBar200(from){
  const rows=[['undo','dwRevert72','review','dwSave'],['update','dwRead','read','dwFill'],['dwOwners','dwOnly','dwEditedOnly','dwStamp130'],['status']].map(ids=>({ids}))
  return {top200:true,heights:[40,40,40],hidden:[],rows:[rows,[],[],[],[],[]],extra:[false,false,false],left73:[],right73:[],outside75:true,migrated:true}
 }
 const labels={search73:'Поиск',folder111:'Папка проекта',preview55:'Предпросмотр',water42:'PDF с водяным знаком',dwGrouping:'Дерево / список',flat:'Дерево / список',fold:'Свернуть всё',dwFoldAll:'Свернуть всё',status:'Счётчик выделения'}
 for(const id of ids){
  const b=$(id),el=b.closest('label')||b
  labels[id]??=el.textContent.trim().split(' · ')[0]||el.title||id
  const holder=document.createElement('span')
  holder.className='item72 '+(drawing.includes(id)?'draw72':modes.includes(id)?'mode72':exports.includes(id)?'export72':'model72')
  holder.dataset.tool=id;holder.draggable=true;holder.append(el);nodes.set(id,holder)
  if(id==='fold'||id==='dwFoldAll'){
   const mark=document.createElement('span'),press=()=>id==='fold'?squeezeRows104():$(id).dispatchEvent(new MouseEvent('auxclick',{button:1}))
   mark.className='squeeze104';mark.dataset.for=id;mark.tabIndex=0;mark.setAttribute('role','button');mark.setAttribute('aria-label','Компактный режим');mark.innerHTML=icon('squeeze')
   mark.onclick=press
   mark.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();press()}}
   holder.append(mark)
  }
 }
 const storage=document.createElement('div')
 storage.hidden=true;main.append(storage)
 for(const el of [heading,...bars[0].children,...bars[2].children])storage.append(el)
 // The popover must remain outside the hidden legacy wrappers.
 document.body.append($('dwOwnerMenu'))
 let moving=null,frame
 const observer=new ResizeObserver(()=>wait200(schedule)||schedule()),dockObserver75=new ResizeObserver(()=>wait200(schedule)||schedule())
 for(const dock of docks36.values())dockObserver75.observe(dock)
