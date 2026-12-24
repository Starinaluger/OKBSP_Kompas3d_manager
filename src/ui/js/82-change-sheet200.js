// «Лист регистрации изменений», the last sheet of a specification (the user's request of 2026-12-23): its filled cells are edited in
// «Просмотр» like the stamp (52-sheet200.js, 18-spw-stamp.py). The key is the number of КОМПАС: 10000 + line×10 + column.
// КОМПАС does not draw a text that a program puts into a cell nobody has typed into. For such cells the server lets a КОМПАС of its
// own do the typing (18-spw-typed.py, about 15 s), so here every cell of the 29 lines is a field like the others.
const regCols200=[20,30,42,54,66,78,93,133,173,189,205]
const regNames200=['Изм.','изменённые','заменённые','новые','аннулированные','Всего листов','№ докум.','Входящий №','Подпись','Дата']
const regKey200=k=>/^10[0-2]\d\d$/.test(k)
function regCell200(k){const n=k-10000,row=Math.floor(n/10),col=n%10,y=44+(row-1)*8;return ['Лист регистрации · строка '+row+' · '+regNames200[col],0,regCols200[col],y,regCols200[col+1],row===29?277:y+8]}
// The filled cells of the file, those with a text of ours and the one that was clicked last.
function regKeys200(s){return [...new Set([...Object.keys(s.form?.stamp.fields||{}),...Object.keys(s.draft?.stamp||{}).filter(k=>s.draft.stamp[k]),...(s.regOpen200?[s.regOpen200]:[])])].filter(regKey200)}
function regAt200(x,y){
 const row=Math.floor((y-44)/8)+1,col=regCols200.findIndex((a,i)=>x>=a&&x<regCols200[i+1])
 return row>0&&row<30&&col>=0?String(10000+row*10+col):''
}
// The live sheet: the fields over the form.
function regFields200(s){
 return regKeys200(s).map(k=>{
  const [title,,x1,y1,x2,y2]=regCell200(k)
  return '<input class="spAt150 spFit150 spReg200" data-spstamp150="'+k+'" maxlength="250" aria-label="'+esc(title)+'" title="'+esc(title)+' · запишется в SPW кнопкой над листом" value="'+esc(stampValue200(s,k))+'"'+at150(x1,y1,x2-x1,y2-y1)+'>'
 }).join('')
}
// A text being typed is taken into the draft: on the live sheet of «Просмотр» and in the half «СП» alike.
function regCommit200(){
 const el=document.activeElement
 if($('spSheets150')?.contains(el)&&el.value!==el.defaultValue)el.dispatchEvent(new Event('change',{bubbles:true}))
}
// The cell becomes a field and gets the cursor.
function regType200(k){
 const s=session150
 regCommit200()
 if(s.regOpen200!==k){s.regOpen200=k;drawSheet150()}
 if(s.strip)return liveFocus200({stamp:k})
 const el=$('spSheets150').querySelector('[data-spstamp150="'+k+'"]')
 if(el){sheetSee200(el);el.focus({preventScroll:true})}
}
// The registration sheet under the mouse: {k, row}, 0 for a place beside the lines.
function regUnder200(e){
 const paper=e.target.closest?.('#spSheets150 .spPaper150[data-reg200]')
 if(!paper||!session150)return null
 const b=paper.getBoundingClientRect(),y=(e.clientY-b.top)/b.height*297,row=Math.floor((y-44)/8)+1
 return {k:regAt200((e.clientX-b.left)/b.width*210,y),row:row>0&&row<30?row:0}
}
// A click on the live sheet beside its fields. True: it was a cell of the table.
function regLive200(e){
 const paper=e.target.closest('.spPaper150[data-reg200]')
 if(!paper||!liveOn200())return false
 const b=paper.getBoundingClientRect(),k=regAt200((e.clientX-b.left)/b.width*210,(e.clientY-b.top)/b.height*297)
 if(k)regType200(k)
 return !!k
}
// The same on a printed sheet: {key, filled} of the cell under the mouse.
function regPrint200(e){
 const page=e.target.closest('[data-page190]'),p=page&&strip190.pages[+page.dataset.page190],entry=p&&specEntry200(p)
 if(!entry?.sheet?.pages[p.page]?.change)return null
 const sheet=normSheet200(page)
 if(!sheet)return null
 const fit=fitSheet200(page.querySelector('.sheet190').getBoundingClientRect(),sheet.w,sheet.h),key=regAt200((e.clientX-fit.left)/fit.k,(e.clientY-fit.top)/fit.k)
 return key?{key,spw:entry.spw,filled:!!entry.sheet.stamp.fields[key]}:null
}
// ---- lines: added and taken away on the sheet, written with «Записать» like any other cell.
// The texts of the 29 lines: [{column: text}].
function regLines200(s){
 const lines=Array.from({length:29},()=>({}))
 for(const k of regKeys200(s)){const v=stampValue200(s,k).trim();if(v)lines[Math.floor((k-10000)/10)-1][k%10]=v}
 return lines
}
function regPut200(lines){
 const keys=new Set([...regKeys200(session150),...lines.flatMap((l,i)=>Object.keys(l).map(c=>String(10000+(i+1)*10+ +c)))])
 mutate150(d=>{for(const k of keys)d.stamp[k]=lines[Math.floor((k-10000)/10)-1][k%10]||''})
}
// A new line stands under the line «after», without it under the last one that has a text.
function regAdd200(e,after){
 regCommit200()
 const lines=regLines200(session150),last=lines.findLastIndex(l=>Object.keys(l).length)+1,at=(after==null?last:Math.min(after,last))+1
 if(last>=29)return noteStatus('На листе регистрации заняты все 29 строк')
 if(at<=last){lines.splice(at-1,0,{});regPut200(lines.slice(0,29))}
 regType200(String(10000+at*10))
}
function regRemove200(row){
 regCommit200()
 const lines=regLines200(session150)
 lines.splice(row-1,1);lines.push({});session150.regOpen200=''
 regPut200(lines)
}
function regActs200(e,row){
 const lines=regLines200(session150),full=row&&Object.keys(lines[row-1]).length
 return [['Добавить строку'+(full?' ниже':''),()=>regAdd200(e,full?row:undefined)],...(row?[['Удалить строку '+row,()=>regRemove200(row),!full&&!lines.slice(row).some(l=>Object.keys(l).length),'bad']]:[])]
}
// The sheet in front of the user is the registration one.
function regHere200(){const p=strip190.pages[strip190.current];return liveOn200()&&!!session150?.form?.pages[p?.page]?.change}
// Anywhere on this sheet: on the live one, in the half «СП» and on a printed one, where the live sheet opens first.
window.addEventListener('contextmenu',e=>{
 if(e.defaultPrevented||e.regPass200||pop.contains(e.target))return
 const at=regUnder200(e)
 if(at){
  e.preventDefault();e.stopImmediatePropagation()
  return openMenu(e,'Лист регистрации'+(at.row?' · строка '+at.row:''),regActs200(e,at.row))
 }
 const page=e.target.closest?.('.strip190 [data-page190]'),p=page&&strip190.pages[+page.dataset.page190],sheet=p&&specEntry200(p)?.sheet
 if(!local||!sheet?.pages[p.page]?.change)return
 e.preventDefault();e.stopImmediatePropagation()
 const cell=regPrint200(e),row=cell?Math.floor((cell.key-10000)/10):0,el=e.target,{clientX,clientY}=e
 const texts=Object.entries(sheet.stamp.fields).filter(([k,v])=>regKey200(k)&&String(v?.text??v??'').trim()).map(([k])=>Math.floor((k-10000)/10)),full=texts.includes(row)
 openMenu(e,'Лист регистрации'+(row?' · строка '+row:''),[
  ['Добавить строку'+(full?' ниже':''),()=>liveOpen200(()=>regAdd200(e,full?row:undefined))],
  ...(row?[['Удалить строку '+row,()=>liveOpen200(()=>regRemove200(row)),!texts.some(n=>n>=row),'bad']]:[]),null,
  ['Другие действия с листом…',()=>{const again=new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX,clientY});again.regPass200=true;el.dispatchEvent(again)}]])
},true)
// The half «СП»: a click on an empty cell puts the cursor there, as in «Просмотр» (regLive200).
onSheet150('click',e=>{
 if(session150?.strip||e.target.closest('input,button'))return
 const k=regUnder200(e)?.k
 if(k)regType200(k)
})
