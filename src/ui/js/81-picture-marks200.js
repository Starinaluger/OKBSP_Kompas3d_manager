// «Пометки на листе» over a picture (the user's request of 2026-12-23): the dots, the windows and the two buttons of a row that
// the live sheet has (80-sheet-state200.js) lie over the printed sheet as well, whatever the switch «PDF | SPW» shows.
// The rows are those of the text of the very sheet that is shown (POST /spwSheet200): the PDF, or the print of the SPW when the
// picture came from the file (p.file200, 42-strip190.js). A sheet whose table is not on the grid of the form gets no marks, the
// line over it says so. The switch is look.rowMarks200, on by default; «Контроль ошибок» keeps the coloured cells and the remarks.
function marksOn200(){return look.rowMarks200!==false}
function marksSwitch200(on){
 if(on)delete look.rowMarks200;else look.rowMarks200=false
 savePrefs();marksShow200()
 if(!on)for(const w of [state200.hover,...state200.pins.values()])winClose200(w)
 if(session150&&$('spSheets150'))paintIssues200()
 zonesPaint200();zoneCurrent200()
}
// The tick keeps its place on every sheet; on a drawing there are no rows to mark and it waits.
function marksShow200(){
 for(const s of Object.values(window.strips200||{1:strip190})){
  const box=s.box?.querySelector('[data-look200=rows]'),p=s.pages?.[s.current]
  if(!box)continue
  box.setAttribute('aria-pressed',String(marksOn200()));box.disabled=!livePage200(p)
  box.title=box.disabled?'Пометки строк есть на листах спецификаций':'Точки состояния у строк СП, их окна, значки «Карточка» и «Связи» и строка состояния над листом. Видны на любом листе СП: и на PDF, и на SPW'
  s.box.classList.toggle('noMarks200',!marksOn200())
 }
 dotKey200()
}
// Where the two buttons of a row stand, at every row all the time: side by side beside the paper, with less than 30 px over the
// empty margin of the paper, up to the frame. Never over the side columns of the form, which begin at 5 mm. Where even two narrow
// ones do not fit they share the height of the row.
function actsPlace200(){
 const st=strip190
 if(!st.box||!st.scroll.clientHeight)return
 const row=rowOf200(st.current),h=Math.max(80,st.scroll.clientHeight-6)*st.zoom-(row?rowBar200:0),w=row?h*210/297:Math.max(80,st.scroll.clientWidth)*Math.max(1,st.zoom),mm=Math.min(h/297,w/210),room=(w-210*mm)/2,over=room<30
 const free=over?room+5*mm-1:room-(room<64?4:8),pair=free>=30
 st.box.classList.toggle('tight200',!pair);st.box.classList.toggle('over200',over)
 st.box.style.setProperty('--actW200',Math.floor(pair?Math.min(24,(free-2)/2):Math.max(14,Math.min(24,free)))+'px')
 st.box.style.setProperty('--actR200',over?(15*mm).toFixed(1)+'px':(20*mm+(room<64?3:6)).toFixed(1)+'px')
}
// The table must stand where the form has it: its lines are 8 mm apart from 20 mm on.
function sheetGrid200(page,first){
 const at=[...new Set((page.lines||[]).filter(l=>l[2]===l[4]&&l[3]-l[1]>5&&l[1]>=19&&l[2]>20&&l[2]<(first?252:277)).map(l=>l[2]))]
 return at.length>=10&&at.filter(y=>Math.abs((y-20)/8-Math.round((y-20)/8))*8<.7).length>=at.length*.9
}
// Why the sheet in place has no marks: '' when it has them or is not read yet, null for a sheet without the table of rows.
function marksMiss200(p,e){
 if(e.state==='error')return e.error||'лист не прочитан'
 if(!e.sheet||e.live)return ''
 const page=e.sheet.pages[p.page]
 if(!page)return 'в файле нет такого листа'
 if(!page.spec)return null
 if(!sheetGrid200(page,!p.page))return 'строки не на сетке бланка'
 return hoverPlaces200(e).length?'':'строки листа не найдены в СП'
}
function picRows200(p,e){
 if(!marksOn200()||!e.sheet||!e.s?.links||marksMiss200(p,e))return ''
 listIssues200(e.s)
 const states=rowStates200(e.s,true)
 return hoverPlaces200(e).filter(x=>x.at.page===p.page).map(({row,at,lines})=>{
  const state=states.get(row.id),label=state&&(row.position?'Поз. '+row.position+' · ':'')+stateNames200[state]
  return '<div class="picRow200'+(actsChosen200(e.s,row)?' now200':'')+'" data-picrow200="'+esc(row.id)+'" data-y="'+at.y+'" data-h="'+8*lines+'" style="top:'+at.y/2.97+'%">'+rowActs200(e.s,row)+(state?'<button type="button" tabindex="-1" class="spDot200 '+state+'200" aria-label="'+esc(label)+'"></button>':'')+'</div>'
 }).join('')
}
// {s, row, el, page} of a dot or a button over a picture.
function picPlace200(target){
 const line=target.closest?.('[data-picrow200]'),el=line?.closest('[data-page190]'),st=el&&Object.values(strips200).find(s=>s.scroll?.contains(el)),e=st&&specEntry200(st.pages[+el.dataset.page190]),row=e?.s?.draft.rows.find(r=>r.id===line.dataset.picrow200)
 return row?{s:e.s,row,el,page:st.pages[+el.dataset.page190]}:null
}
function picClick200(e){
 const dot=e.target.closest('.picRow200 .spDot200'),act=e.target.closest('.picRow200 [data-rowact200]'),at=(dot||act)&&picPlace200(e.target)
 if(!at)return !!(dot||act)
 if(e.detail>1)return true
 const {s,row,el}=at
 if(dot){clearTimeout(state200.show);winOpen200(s,row.id,dot,true);return true}
 rowAct200(s,row,act.dataset.rowact200,e,el)
 return true
}
// The row under the mouse shows its buttons. By the place: the marks of the errors lie over the rows.
function picHover200(t,x,y){
 const page=t?.closest('.specLive200')?null:t?.closest('.strip190 [data-page190]'),layer=page?.querySelector('.picRows200')
 let hit=t?.closest('.rowActs200')?.closest('.picRow200')||null
 if(layer&&!hit){
  const b=layer.getBoundingClientRect(),k=b.height/297,my=(y-b.top)/k,mx=(x-b.left)/k
  if(mx<210&&x>b.left-70)hit=[...layer.children].find(r=>my>=+r.dataset.y&&my<+r.dataset.y+ +r.dataset.h)||null
 }
 // The live sheet: the buttons stand apart from their row, so the way to them counts as the row.
 const live=document.body.classList.contains('actsNear200')&&!hit&&(t?.closest('.strip190')?.querySelector('.specLive200')||t?.closest('.spPaperScroll150'))
 if(live){
  hit=t.closest('.spRow150')
  if(!hit)for(const el of live.querySelectorAll('.spRow150:not(.spMore150)')){const b=el.getBoundingClientRect();if(y>=b.top&&y<b.bottom){if(x>b.left-b.width*.11-70&&x<b.right)hit=el;break}}
 }
 for(const el of document.querySelectorAll('.on200:is(.picRow200,.spRow150)'))if(el!==hit)el.classList.remove('on200')
 hit?.classList.add('on200')
}
// The row of the component chosen in the tables keeps its buttons on a picture, too (on the live sheet it is .spHl150).
function actsChosen200(s,row){const uid=data[anchor]?.uid;return !!uid&&!!s.links?.byRow.get(row.id)?.has(uid)}
onSelect180(()=>{
 for(const el of document.querySelectorAll('.picRow200')){const at=picPlace200(el);el.classList.toggle('now200',!!at&&actsChosen200(at.s,at.row))}
})
// The specification is in one of the strips now.
function picShown200(s){return Object.values(window.strips200||{1:strip190}).some(st=>st.box&&!st.box.hidden&&specEntry200(st.pages[st.current])?.s===s)}
// To a row of the printed sheet, with its window pinned. False: the row is not on it.
function picGo200(s,row){
 const st=strip190,p=st.pages[st.current],e=specEntry200(p),place=marksOn200()&&e?.s===s&&!marksMiss200(p,e)&&e.sheet&&hoverPlaces200(e).find(x=>x.row===row)
 if(!place)return false
 const at=st.current-p.page+place.at.page
 if(st.pages[at]?.key!==p.key)return false
 if(at!==st.current)stripGo190(at)
 let n=0
 const open=()=>{
  const dot=st.scroll.querySelector('[data-page190="'+at+'"] [data-picrow200="'+CSS.escape(row.id)+'"] .spDot200')
  if(dot)winOpen200(s,row.id,dot,true);else if(++n<30)setTimeout(open,100)
 }
 setTimeout(open,60);return true
}
// ---- the line over the sheet. What does not fit stands behind one button at its beginning, nothing is cut.
function sayFit200(){
 const say=strip190.box?.querySelector('.zoneSay200')
 if(!say?.clientWidth)return
 say.querySelector('.sayAll200')?.remove()
 const all=[...say.children]
 for(const x of all)x.hidden=false
 if(say.scrollWidth<=say.clientWidth+1)return
 const n=all.filter(x=>x.matches('.bad,.warn')||x.querySelector(':scope>.sign200:is(.bad,.warn)')).length,b=document.createElement('button')
 b.type='button';b.className='plain sayAll200'+(n?' warn':'');b.title='Показать всё списком'
 b.innerHTML=signSvg200(n?'warn':'info')+'<span>'+(n?n+' '+sayWord200(n):'Состояние')+' ›</span>'
 say.prepend(b)
 const edge=say.getBoundingClientRect().right
 let full=false
 for(const x of all){full||=x.getBoundingClientRect().right>edge;x.hidden=full}
}
const sayWord200=n=>n%10===1&&n%100!==11?'замечание':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'замечания':'замечаний'
function sayAll200(e){
 const say=strip190.box.querySelector('.zoneSay200'),at={bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY}
 openMenu(e,'Состояние листа',[...say.children].filter(x=>!x.matches('.sayAll200')).map(x=>{
  const go=x.matches('button')?x:x.querySelector('button'),level=x.matches('.bad')||x.querySelector('.sign200.bad')?'bad':x.matches('.warn')||x.querySelector('.sign200.warn')?'warn':''
  return [x===go||!go?x.textContent.trim():x.querySelector(':scope>span').textContent+' · '+go.textContent.toLowerCase(),()=>go.dispatchEvent(new MouseEvent('click',at)),!go,level]
 }))
}
