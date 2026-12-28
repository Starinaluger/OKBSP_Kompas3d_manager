// «Структура» in a window of its own over КОМПАС (28-mini.py): the same page, opened with ?small=<project>. small200 (01-core.js) is that
// project, '' in the main window. The small window
// - shows the table alone: no header, no tabs, no second half (24-small200.css);
// - has its own columns, their order, width and folding (localStorage.okbspSmall200, savePrefs in 01-core.js). It writes no other setting;
// - has views of its own instead of the row of the spaces: the columns, the layers, the sorting and the chips under a name (snaps200);
// - does not ask КОМПАС about files by itself (recordCatchUp200).
// The edits that are not written yet belong to the window they were typed in. After a writing or a new reading the windows tell each other
// the stamp, and the other one reads the snapshot again, unless it has edits of its own.
const talk200={known:new Map(),link:window.BroadcastChannel?new BroadcastChannel('okbsp-snapshot'):null,quiet:false,wait:null,timer:0}
{
 const load=loadSnapshot
 loadSnapshot=s=>{
  load(s)
  const was=talk200.known.get(s.project)
  talk200.known.set(s.project,s.stamp)
  if(was&&was!==s.stamp&&!talk200.quiet)talk200.link?.postMessage({sid:s.project,stamp:s.stamp})
 }
 if(talk200.link)talk200.link.onmessage=e=>{talk200.wait=e.data;talk200.said='';follow200()}
}
// The other windows of the program («Просмотр», «Структура», the classifier) look as the main one: its theme and «Внешний вид» come from
// localStorage, where savePrefs of the main window puts them. A hidden window takes them too, and once more when it is shown.
const lookKeys200='align38 asmColors200 asmOpen111 asmRows200 badges200 bold brackets111 buttons200 colors darkSheet200 dwOpen111 fillSet76 font fontColumns38 format46 glyph200 italic mainH200 miniH200 noGrid200 noRails200 openH111 partH200 round200 rowH rows size skin200 step200 structureRow200 subH200 tc200 tcBefore200 typeColors64 typeLabels60'.split(' ')
function lookTake200(){
 if(!detachedF200&&!class200&&!small200)return
 const pick=()=>JSON.stringify([dark,darkOwn200,schemes,lookKeys200.map(k=>look[k])]),was=pick()
 try{
  const own=JSON.parse(localStorage.okbsp3).dark,names=JSON.parse(localStorage.okbspThemes||'null'),p=JSON.parse(localStorage.okbspLook||'null')
  darkOwn200=typeof own==='boolean';dark=darkOwn200?own:system200.matches
  if(paletteDefs[names?.light]&&paletteDefs[names?.dark])schemes=names
  if(p)for(const k of lookKeys200)if(k in p)look[k]=p[k];else delete look[k]
 }catch{return}
 if(pick()===was)return
 theme();height33();formats46()
 if(strip190.box)stripDark200()
 if(snapshot?.project&&!document.activeElement?.closest('td'))render()
}
addEventListener('storage',e=>{if(['okbsp3','okbspThemes','okbspLook'].includes(e.key)){clearTimeout(talk200.look);talk200.look=setTimeout(lookTake200,30)}})
addEventListener('focus',lookTake200)
async function follow200(){
 const w=talk200.wait
 clearTimeout(talk200.timer)
 if(!w||snapshot?.project!==w.sid||talk200.known.get(w.sid)===w.stamp){talk200.wait=null;return}
 const later=()=>{talk200.timer=setTimeout(follow200,1500)},busyNow=()=>document.body.classList.contains('busy')||$('dlg').open||!!document.activeElement?.closest('td')
 if(diffs().length){
  if(talk200.said!==w.stamp){talk200.said=w.stamp;noteStatus('В другом окне записаны изменения. Здесь есть свои правки: отмените их или нажмите «Обновить»')}
  return later()
 }
 if(busyNow())return later()
 try{
  const s=await request('/state')
  if(talk200.wait!==w||snapshot.project!==s.project)return
  if(diffs().length||busyNow())return later()
  talk200.quiet=true
  try{loadMappedSnapshot({snapshot:s,mapping:{}})}finally{talk200.quiet=false}
  talk200.wait=null
  noteStatus('Обновлено из другого окна')
 }catch{later()}
}
async function openSmall200(){
 if(!snapshot?.project)return
 // The new window takes the branches, the chips and the row as they are now.
 rememberView180()
 try{await request('/mini200',{action:'show',sid:snapshot.project})}
 catch(error){modal('Структура в отдельном окне','<p>'+esc(error.message)+'</p>')}
}
$('mini200').onclick=openSmall200
// The icon pressed again in the main window: the small one comes to the project that is open there.
window.smallShow200=sid=>setTimeout(async()=>{
 if(snapshot?.project===sid)return
 if(diffs().length)return noteStatus('Здесь есть незаписанные правки. Примените или отмените их, потом откройте другой проект')
 const s=(await request('/tabs')).items.find(x=>x.project===sid)
 if(s){tabs.clear();views.clear();activate(s)}
},0)
if(small200){
 document.body.classList.add('small200')
 halves190.bar.querySelector('[data-half190=other]').append($('pin'))
 changePin(false)
 // The spaces the user has made in the main window and that have the table are the first views here.
 smallSnaps200??={items:(look.spaces200?.items||[]).filter(x=>x.kept&&(x.id==='mine'||x.id.startsWith('own'))&&[x.left,x.right].includes('tree')).map(({id,name,kept})=>({id,name,kept})),active:''}
 paths.mSave200='M5 3h11l3 3v15H5zM8 3v6h7V3M8 21v-7h8v7'
 const box=document.createElement('span')
 box.className='snaps200'
 box.innerHTML='<select aria-label="Вид" title="Ваши виды: столбцы, слои, сортировка и чипсы · колесо переключает"></select>'+[['save','mSave200','Записать в этот вид то, что сейчас на экране'],['add','mPlus200','Сохранить как новый вид'],['drop','mTrash200','Удалить этот вид']].map(([k,i,t])=>'<button type="button" class="plain" data-snap200="'+k+'" title="'+t+'" aria-label="'+t+'">'+icon(i)+'</button>').join('')
 halves190.find.querySelector('[data-half190=other]').append(box)
 const list=box.querySelector('select'),now=()=>smallSnaps200.items.find(x=>x.id===smallSnaps200.active)
 const take=()=>({...takeSpace200(),sort:[sortKey,direction],chips:[...(filters.chips182||[])]})
 const draw=()=>{
  list.innerHTML='<option value="" disabled hidden>'+(smallSnaps200.items.length?'Выберите вид':'Видов нет')+'</option>'+smallSnaps200.items.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+'</option>').join('')
  list.value=now()?.id||'';list.disabled=!smallSnaps200.items.length
  for(const k of ['save','drop'])box.querySelector('[data-snap200='+k+']').disabled=!now()
 }
 const keep=()=>{savePrefs();draw()}
 const show=id=>{
  const x=smallSnaps200.items.find(x=>x.id===id)
  if(!x)return
  smallSnaps200.active=id
  putSpace200(copy200(x.kept))
  if(x.kept.sort)[sortKey,direction]=x.kept.sort
  // An empty set would hide every row.
  const chips=(x.kept.chips||[]).filter(chipKnown200)
  if(chips.length)filters.chips182=new Set(chips);else delete filters.chips182
  syncLayers98();syncTools200();render();syncFinds200();keep()
 }
 list.onchange=()=>show(list.value)
 list.addEventListener('wheel',e=>{
  const all=smallSnaps200.items,at=all.indexOf(now())
  if(e.ctrlKey||!e.deltaY||!all.length)return
  e.preventDefault()
  if(e.timeStamp-(list.turn200||0)<90)return
  list.turn200=e.timeStamp
  const next=all[at<0?0:Math.max(0,Math.min(all.length-1,at+Math.sign(e.deltaY)))]
  if(next!==now())show(next.id)
 },{passive:false})
 box.onclick=e=>{
  const act=e.target.closest('[data-snap200]')?.dataset.snap200,x=now(),s=smallSnaps200
  if(act==='save'){x.kept=take();keep();noteStatus('Вид «'+x.name+'» записан')}
  else if(act==='drop')modal('Удалить вид','<p>Удалить «'+esc(x.name)+'»? Столбцы на экране не изменятся.</p>',()=>{s.items=s.items.filter(y=>y!==x);s.active='';keep()},'Удалить')
  else if(act==='add')modal('Новый вид','<label class="spaceName200">Название <input type="text" id="spaceName200" maxlength="30" value=""></label>',()=>{
   const name=$('spaceName200').value.trim()
   if(!name){$('error').textContent='Введите название';return false}
   if(s.items.some(y=>y.name.toLowerCase()===name.toLowerCase())){$('error').textContent='Такой вид уже есть';return false}
   const id='own'+Date.now().toString(36)
   s.items.push({id,name,kept:take()});s.active=id;keep()
  },'Сохранить')
 }
 draw()
}
