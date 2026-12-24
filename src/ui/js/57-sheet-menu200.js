// The menu of a line of the sheet: the work with the rows of a specification that КОМПАС has (add, empty lines, move, delete).
// All of it changes the sheet only and is taken back by the undo arrow. «Записать» writes it (55-number200.js).
let copiedRow200=null
const sectionTitle200=n=>sections150.find(([x])=>x===n)?.[1]||''
// Where a line stands: the rows of its section above and below it and the empty lines between them.
function linePlace200(line){
 const s=session150,id=line.dataset.sprow150,row=id&&s.draft.rows.find(r=>r.id===id),gaps=gaps200(s)
 if(row){
  const list=s.draft.rows.filter(r=>r.section===row.section),i=list.indexOf(row),above=list[i-1],below=list[i+1]
  return {row,section:row.section,above,below,
   before:{section:row.section,after:above?.id||'',count:gaps.get(row.id)?.now||0,next:row.id,left:0},
   after:{section:row.section,after:row.id,count:0,next:below?.id||'',left:below?gaps.get(below.id)?.now||0:''}}
 }
 const section=+line.dataset.spgroup150
 if(line.matches('.spGroup150')){
  const first=s.draft.rows.find(r=>r.section===section)
  return {section,head:true,after:{section,after:'',count:0,next:first?.id||'',left:first?0:''}}
 }
 const place=emptyPlace200(line,section)
 return place&&{section:place.section,blank:place.next&&place.after?s.draft.rows.find(r=>r.id===place.next):null,after:place}
}
// The number of empty lines above a row. The first row of a section stands under the heading: КОМПАС keeps that place itself.
function setGap200(id,delta){
 const s=session150,g=gaps200(s).get(id)
 if(!g)return
 mutate150(d=>{
  const row=d.rows.find(r=>r.id===id),n=Math.max(0,Math.min(60,g.now+delta))
  if(n===g.spw)delete row.gap;else row.gap=n
 })
}
function addRow200(place,fields){
 const s=session150
 if(!fields)return insert150(null,place.section,'',place)
 mutate150(d=>placeRow200(d,s,{zone:'',position:'',...fields,id:crypto.randomUUID(),section:place.section,src:[]},place))
}
// Two neighbours of a section change their places, the empty lines stay where they were.
function shiftRow200(id,step){
 const s=session150
 mutate150(d=>{
  const row=d.rows.find(r=>r.id===id),list=d.rows.filter(r=>r.section===row.section),other=list[list.indexOf(row)+step]
  if(!other)return
  const a=d.rows.indexOf(row),b=d.rows.indexOf(other),gap=row.gap
  d.rows[a]=other;d.rows[b]=row;row.gap=other.gap;other.gap=gap
  for(const r of [row,other])if(r.gap==null)delete r.gap
 })
 sheetSee200(root150().querySelector('[data-sprow150="'+id+'"]'),'nearest')
}
function sectionMenu200(e,row,back){
 openMenu(e,'Перенести в раздел',[['‹ Назад',back],null,...sections150.map(([n,t])=>[(n===row.section?'✓ ':'')+t,()=>moveSection200(d=>{
  const index=d.rows.findIndex(r=>r.id===row.id)
  if(index<0)return
  const [own]=d.rows.splice(index,1);delete own.gap;d.rows.push({...own,section:n})
 }),n===row.section])])
}
// A section the sheet does not have yet: КОМПАС makes its heading itself with the first row, so a row is added and gets the cursor.
function noSections200(s){return sections150.filter(([n])=>!s.draft.rows.some(r=>r.section===n))}
function newSection200(e,back){
 openMenu(e,'Добавить раздел',[...(back?[['‹ Назад',back],null]:[]),...noSections200(session150).map(([n,t])=>[t,()=>addRow200({section:n,after:'',count:0,next:'',left:''})])])
}
// Components that stand in the assembly and give no row: «Создавать объекты спецификации» is off.
function backMenu200(e,off,place,back){
 openMenu(e,'Вернуть в СП',[['‹ Назад',back],null,...off.map(r=>[plain150([r.mark,r.name].filter(Boolean).join(' ')),()=>{insert150(r,sectionNo150(section130(r)));noteStatus('Строка вернётся в СП после «Записать»')}])])
}
function removeRow200(id){
 const s=session150,row=s.draft.rows.find(r=>r.id===id),from=row&&!handRow200(s,row)&&s.layout?.printed.some(r=>r.id===id)
 mutate150(d=>{d.rows=d.rows.filter(r=>r.id!==id)})
 if(from)noteStatus('Строка убрана с листа. «Записать» уберёт её из СП, деталь останется в сборке')
}
function lineMenu200(e,line){
 const s=session150,p=linePlace200(line)
 if(!p)return
 const {row,section}=p,own=row&&componentOf200({assembly:s.assembly},[...(s.links.byRow.get(row.id)||[])]),short=v=>v.length>40?v.slice(0,39)+'…':v
 const paste=copiedRow200&&['Вставить строку · '+short(factText200(copiedRow200.name||copiedRow200.mark)),()=>addRow200(p.after,copiedRow200)]
 const write=['Записать…',askNumber200,!s.form||!local]
 const off=data.filter(r=>r.parent===s.assembly.id&&!r.excluded&&r.noSpec200&&!s.links.byUid.has(r.uid)),lack=noSections200(s).length?[['Добавить раздел…',()=>newSection200(e,()=>lineMenu200(e,line))]]:[],back=off.length?[['Вернуть в СП · '+off.length+'…',()=>backMenu200(e,off,p.after,()=>lineMenu200(e,line))]]:[]
 if(!row)return openMenu(e,p.head?sectionTitle200(section):'Пустая строка · '+sectionTitle200(section),[
  ['Добавить строку сюда',()=>addRow200(p.after)],...(paste?[paste]:[]),...lack,null,
  ...(p.head?[]:[['Добавить пустую строку',()=>setGap200(p.blank.id,1),!p.blank],['Убрать пустую строку',()=>setGap200(p.blank.id,-1),!p.blank]]),null,...back,write])
 const gap=gaps200(s).get(row.id),under=p.below&&gaps200(s).get(p.below.id)
 const has=x=>x.rows.some(r=>r.id===row.id),spw=s.assembly.spw?.[0],checks=spw?skipItems200(spw,[...(s.shownIssues||[]),...(s.torn200||[])].filter(has),(s.skipped200||[]).filter(has).map(x=>({s:x.sign,k:x.field||'format',t:x.label}))):[]
 const torn=[...(s.shownIssues||[]),...(s.torn200||[])].filter(x=>x.tie&&has(x)).map(x=>[tornNames200[x.tie.k]+' · брать из модели…',()=>tieAsk200(x.tie.uids,x.tie.k)])
 const actions=[
  ...(torn.length?[...torn,null]:[]),
  ...(row.section===5?[]:own?[...fixMenu200(own,undefined,s.assembly),null,
   ...[['модель',own.file],...own.docs.map(k=>['чертёж',k])].filter(([,k])=>snapshot.files[k]).map(([what,k])=>['Открыть '+(own.a&&what==='модель'?'сборку':what)+' · '+short(baseName77(snapshot.files[k])),()=>openFile(k)]),
   ['Карточка…',()=>card105(own)],...graphAct200(own),['Показать в структуре',()=>{ctrl200=true;sheetPick200(own)}],null]:[['Исправить связи · у строки нет детали в сборке',()=>{},true],null]),
  ['Добавить строку выше',()=>addRow200(p.before)],['Добавить строку ниже',()=>addRow200(p.after)],...lack,null,
  ['Добавить пустую строку выше',()=>setGap200(row.id,1),!gap],['Добавить пустую строку ниже',()=>setGap200(p.below.id,1),!under],
  ['Убрать пустую строку выше',()=>setGap200(row.id,-1),!gap?.now],null,
  ['Поднять строку',()=>shiftRow200(row.id,-1),!p.above],['Опустить строку',()=>shiftRow200(row.id,1),!p.below],
  ['Перенести в раздел…',()=>sectionMenu200(e,row,()=>lineMenu200(e,line))],null,
  ['Копировать строку',()=>{const {format,mark,name,quantity,note}=row;copiedRow200={format,mark,name,quantity,note};noteStatus('Строка скопирована · '+factText200(name||mark))}],
  ...(paste?[[paste[0]+' ниже',paste[1]]]:[]),null,
  ...back,write,['Удалить строку',()=>removeRow200(row.id),false,'bad'],null,...checks]
 if(row.section===5)return specDocActions200(e,sheetDocRef200(s,row,line),'menu',actions)
 openMenu(e,(row.position?'Поз. '+row.position+' · ':'')+short(factText200(row.name||row.mark)),actions)
}
// The right button leaves the cursor where it is: a cell that takes it moves «Структура» to its component, and the menu closes.
window.addEventListener('mousedown',e=>{
 if(e.button===2&&e.target.closest?.('#spSheets150 [data-spgroup150]')&&!sheetText150(e.target))e.preventDefault()
},true)
// Before the menus of the preview and of the text fields: a cell with a chosen piece of text keeps the text menu.
window.addEventListener('contextmenu',e=>{
 const line=e.target.closest?.('#spSheets150 [data-spgroup150]')
 if(e.defaultPrevented||!line||!session150||pop.contains(e.target)||sheetText150(e.target))return
 e.preventDefault();e.stopImmediatePropagation()
 lineMenu200(e,line)
},true)
// The sheet is read again from the SPW. The edits of the sheet stay on it.
async function refreshSheet200(){
 const s=session150,button=$('spRefresh200')||{disabled:false}
 if(!s||button.disabled)return
 for(const id of [...prints200.keys()])if(id.startsWith(s.key+'|'))prints200.delete(id)
 s.issueKey='';s.readAsm200=true;button.disabled=true
 const was=s.form?.version
 try{await print200(s)}finally{if(button.isConnected)button.disabled=false}
 noteStatus({ready:s.form?.version===was?'Лист обновлён: СП не менялась':'Лист обновлён: взята новая СП',off:'Лист не обновлён: КОМПАС закрыт',none:'У этой сборки нет СП, лист собран из сборки',
  dirty:'Лист не обновлён: СП открыта в КОМПАСе с несохранёнными правками. Сохраните её и обновите ещё раз'}[s.printState]||'Лист не обновлён: '+s.printText)
}
