// The specification sheet as КОМПАС prints it. The form, the stamp, the rows and their places come from the print of the
// SPW (POST /spwSheet200, 18-spw-sheet.py); КОМПАС makes that print anyway for the preview. While the sheet is not edited,
// every row stands on the line КОМПАС gave it; after an edit the lines are laid out again by its rules (lines150).
// Without a print the sheet is filled from the assembly, on the form of the user's own template (form200).
const face200=document.createElement('style')
face200.textContent='@font-face{font-family:"GOST Sheet150";src:local("GOST type A"),local("GOST Type AU");font-display:swap}'
document.head.append(face200)
document.fonts.load('20px "GOST Sheet150"').then(()=>{if(session150&&$('spSheets150'))drawSheet150()},()=>{})
// First sheet and continuation of «АШСД.21.Т2.00.00 Стенд сборки и юстировки излучателя лазера.spw».
// lines: [bold, x1, y1, x2, y2] · texts: [up, x, y, way from the first letter to the last, height, text], all in mm.
const form200=[{"lines":[[0,20,28,205,28],[0,20,36,205,36],[0,20,44,205,44],[0,20,52,205,52],[0,20,60,205,60],[0,20,68,205,68],[0,20,76,205,76],[0,20,84,205,84],[0,20,92,205,92],[0,20,100,205,100],[0,20,108,205,108],[0,20,116,205,116],[0,20,124,205,124],[0,20,132,205,132],[0,20,140,205,140],[0,20,148,205,148],[0,20,156,205,156],[0,20,164,205,164],[0,20,172,205,172],[0,20,180,205,180],[0,20,188,205,188],[0,20,196,205,196],[0,20,204,205,204],[0,20,212,205,212],[0,20,220,205,220],[0,20,228,205,228],[0,20,236,205,236],[0,20,244,205,244],[0,20,257,85,257],[0,20,272,85,272],[0,20,277,85,277],[0,20,282,85,282],[0,20,287,85,287],[0,160,272,160,277],[0,165,272,165,277],[1,8,5,205,5],[1,20,20,205,20],[1,8,65,20,65],[1,8,125,20,125],[1,8,147,20,147],[1,8,182,20,182],[1,8,207,20,207],[1,8,232,20,232],[1,20,252,205,252],[1,20,262,85,262],[1,8,267,205,267],[1,155,272,205,272],[1,155,277,205,277],[1,8,292,205,292],[1,8,5,8,125],[1,8,147,8,292],[1,13,5,13,125],[1,13,147,13,292],[1,20,5,20,292],[1,26,5,26,252],[1,27,252,27,267],[1,32,5,32,252],[1,37,252,37,292],[1,40,5,40,252],[1,60,252,60,292],[1,75,252,75,292],[1,85,252,85,292],[1,110,5,110,252],[1,155,267,155,292],[1,170,267,170,277],[1,173,5,173,252],[1,183,5,183,252],[1,185,267,185,277],[1,205,5,205,292]],"texts":[[0,20.61,266.27,5.24,5.08,"Изм."],[0,27.6,266.27,5.4,5.08,"Лист"],[0,40.67,266.27,0,5.08,"№"],[0,45.68,266.27,10,5.08,"докум."],[0,63.15,266.27,8.06,5.08,"Подп."],[0,75.6,266.27,6.04,5.08,"Дата"],[0,20.5,271.27,11.85,5.08,"Разраб."],[0,172.28,271.27,6.39,5.08,"Лист"],[0,187.83,271.27,11.11,5.08,"Листов"],[0,20.5,276.27,8.06,5.08,"Пров."],[0,158.56,271.27,7.22,5.08,"Лит."],[0,20.5,286.27,13.43,5.08,"Н.контр."],[0,20.5,291.27,6.95,5.08,"Утв."],[1,12.27,290.33,6.11,5.08,"Инв."],[1,12.27,282.09,0,5.08,"№"],[1,12.27,277.09,7.78,5.08,"подл."],[1,12.27,261.25,20.28,5.08,"Подп. и дата"],[1,12.27,231.06,16.21,5.08,"Взам. инв."],[1,12.27,212.73,0,5.08,"№"],[1,12.27,205.33,6.11,5.08,"Инв."],[1,12.27,197.09,0,5.08,"№"],[1,12.27,192.09,7.78,5.08,"дубл."],[1,12.27,176.25,20.28,5.08,"Подп. и дата"],[1,12.27,103.32,9.72,5.08,"Справ."],[1,12.27,91.47,0,5.08,"№"],[1,12.27,46.39,22.13,5.08,"Перв. примен."],[1,24.42,19.99,11.15,5.08,"Формат"],[1,30.42,17.15,6.11,5.08,"Зона"],[1,37.42,15.88,6.02,5.08,"Поз."],[0,58.68,15.03,28.05,7.31,"Обозначение"],[0,123.52,15.03,31.35,7.31,"Наименование"],[1,179.42,15.93,6.11,5.08,"Кол."],[0,184.5,12.1,14.68,7.31,"Приме-"],[0,184.5,17.97,11.11,7.31,"чание"],[0,95.5,296.27,15.84,5.08,"Копировал"],[0,165.5,296.27,11.3,5.08,"Формат"],[0,185.5,296.27,2.5,5.08,"A4"]],"spec":true,"mark":[263.05,10.29]},{"lines":[[0,20,28,205,28],[0,20,36,205,36],[0,20,44,205,44],[0,20,52,205,52],[0,20,60,205,60],[0,20,68,205,68],[0,20,76,205,76],[0,20,84,205,84],[0,20,92,205,92],[0,20,100,205,100],[0,20,108,205,108],[0,20,116,205,116],[0,20,124,205,124],[0,20,132,205,132],[0,20,140,205,140],[0,20,148,205,148],[0,20,156,205,156],[0,20,164,205,164],[0,20,172,205,172],[0,20,180,205,180],[0,20,188,205,188],[0,20,196,205,196],[0,20,204,205,204],[0,20,212,205,212],[0,20,220,205,220],[0,20,228,205,228],[0,20,236,205,236],[0,20,244,205,244],[0,20,252,205,252],[0,20,260,205,260],[0,20,268,205,268],[0,20,282,85,282],[1,20,5,205,5],[1,20,20,205,20],[1,8,147,20,147],[1,8,182,20,182],[1,8,207,20,207],[1,8,232,20,232],[1,8,267,20,267],[1,20,277,205,277],[1,195,284,205,284],[1,20,287,85,287],[1,8,292,205,292],[1,8,147,8,292],[1,13,147,13,292],[1,20,5,20,292],[1,26,5,26,276],[1,27,277,27,292],[1,32,5,32,276],[1,37,277,37,292],[1,40,5,40,276],[1,60,277,60,292],[1,75,277,75,292],[1,85,277,85,292],[1,110,5,110,276],[1,173,5,173,276],[1,183,5,183,276],[1,195,277,195,292],[1,205,5,205,292]],"texts":[[0,195.6,282.27,5.4,5.08,"Лист"],[0,20.61,291.27,5.24,5.08,"Изм."],[0,27.6,291.27,5.4,5.08,"Лист"],[0,40.67,291.27,0,5.08,"№"],[0,45.68,291.27,10,5.08,"докум."],[0,63.15,291.27,8.06,5.08,"Подп."],[0,75.6,291.27,6.04,5.08,"Дата"],[1,12.27,290.33,6.11,5.08,"Инв."],[1,12.27,282.09,0,5.08,"№"],[1,12.27,277.09,7.78,5.08,"подл."],[1,12.27,261.25,20.28,5.08,"Подп. и дата"],[1,12.27,231.06,16.21,5.08,"Взам. инв."],[1,12.27,212.73,0,5.08,"№"],[1,12.27,205.33,6.11,5.08,"Инв."],[1,12.27,197.09,0,5.08,"№"],[1,12.27,192.09,7.78,5.08,"дубл."],[1,12.27,176.25,20.28,5.08,"Подп. и дата"],[1,24.42,19.99,11.16,5.08,"Формат"],[1,30.42,17.15,6.11,5.08,"Зона"],[1,37.42,15.88,6.02,5.08,"Поз."],[0,58.68,15.03,28.05,7.31,"Обозначение"],[0,123.52,15.03,31.35,7.31,"Наименование"],[1,179.42,15.93,6.11,5.08,"Кол."],[0,184.5,12.1,14.68,7.31,"Приме-"],[0,184.5,17.97,11.11,7.31,"чание"],[0,95.5,296.27,15.84,5.08,"Копировал"],[0,165.5,296.27,11.3,5.08,"Формат"],[0,185.5,296.27,2.5,5.08,"A4"]],"spec":true,"mark":[288.05,10.29]}]
const natural200=(text,h)=>{measure150.font='100px "GOST Sheet150","GOST Common"';return measure150.measureText(text).width*h/100}
// middle: x is the middle of the text, room: the width it may take.
function svgText200(text,x,y,h,{way=0,up=0,middle=false,room=0}={}){
 let k=1
 const all=natural200(text,h)
 if(way&&text.length>1){const own=all-natural200(text.at(-1),h);if(own>0)k=way/own;if(Math.abs(k-1)<.015)k=1}
 else if(room&&all>room)k=room/all
 // КОМПАС centres the letters without their slant.
 if(middle)up?y=(y+.123*h*k).toFixed(2):x=(x-.123*h*k).toFixed(2)
 return '<text font-size="'+h+'"'+(middle?' text-anchor="middle"':'')+' transform="translate('+x+' '+y+')'+(up?' rotate(-90)':'')+(k===1?'':' scale('+k.toFixed(4)+' 1)')+'">'+esc(text)+'</text>'
}
function svgForm200(form,extra=''){
 const line=l=>'<line x1="'+l[1]+'" y1="'+l[2]+'" x2="'+l[3]+'" y2="'+l[4]+'"/>'
 return '<svg class="spGrid150" viewBox="0 0 210 297" aria-hidden="true"><g class="spThin150">'+form.lines.filter(l=>!l[0]).map(line).join('')+'</g><g class="spBold150">'+form.lines.filter(l=>l[0]).map(line).join('')+'</g>'+
  '<g class="spInk200">'+form.texts.map(t=>svgText200(t[5],t[1],t[2],t[4],{way:t[3],up:t[0]})).join('')+extra+'</g></svg>'
}
function formPage200(s,index){
 const own=(s.form?.pages||[]).filter(p=>p.spec)
 return own[index]||(index?own.slice(1).at(-1):null)||form200[index?1:0]
}
// The cells of the stamp and of the margin, by the numbers of КОМПАС: title, read from below, x and y of the cell in mm.
const stampCells200={25:['Перв. примен.',1,13,5,20,65],1500:['Код проекта',1,8,125,20,147],110:['Разраб.',0,37,267,60,272],111:['Пров.',0,37,272,60,277],
 114:['Н.контр.',0,37,282,60,287],115:['Утв.',0,37,287,60,292],130:['Дата · Разраб.',0,75,267,85,272],131:['Дата · Пров.',0,75,272,85,277],
 134:['Дата · Н.контр.',0,75,282,85,287],135:['Дата · Утв.',0,75,287,85,292],140:['Изм.',0,20,257,27,262],150:['Изм. · Лист',0,27,257,37,262],
 160:['Изм. · № докум.',0,37,257,60,262],180:['Изм. · Дата',0,75,257,85,262]}
// On the next sheets only the last line of the changes is edited: '160_2' is the cell 160 in the stamp of the second sheet.
const stampNext200=['140','150','160','180']
function stampCell200(k){
 if(regKey200(k))return regCell200(k)
 const [id,sheet]=String(k).split('_'),cell=stampCells200[id]
 return sheet?[cell[0]+' · лист '+sheet,0,cell[2],282,cell[4],287]:cell
}
const stampOn200=(s,page)=>s.form?.pages[page-1]?.spec?stampNext200.map(k=>k+'_'+page):[]
const stampKeys200=s=>[...Object.keys(stampCells200),...(s.form?.pages||[]).flatMap((p,i)=>i?stampOn200(s,i+1):[]),...regKeys200(s)]
const stampPrint200=(s,k)=>k==='1'?s.form?.stamp.name||'':k==='2'?s.form?.stamp.mark||'':s.form?.stamp.fields?.[k]?.text||''
const stampValue200=(s,k)=>k==='1'?s.draft.stamp.name||'':k==='2'?s.draft.stamp.mark||'':s.draft.stamp[k]??stampPrint200(s,k)
const flat200=v=>String(v||'').replace(/\s+/g,'')
// What differs from the SPW: {number: {from, to}}, as POST /spwStamp200 takes it.
function stampDiff200(s){
 const out={}
 if(s.form)for(const k of ['1','2',...stampKeys200(s)]){
  const from=stampPrint200(s,k),to=stampValue200(s,k).trim()
  if(flat200(from)!==flat200(to))out[k]={from,to:k==='1'?wrapName200(to).join('\n'):to}
 }
 return out
}
function stampInk200(s,k){
 const [,up,x1,y1,x2,y2]=stampCell200(k),value=stampValue200(s,k),print=s.form?.stamp.fields?.[k]
 if(!value)return ''
 if(print?.text===value)return svgText200(value,print.x,print.y,print.h,{way:print.way,up})
 if(up)return svgText200(value,k==='25'?18.27:14.38,(y1+y2)/2,k==='25'?5.08:7.31,{up,middle:true,room:k==='25'?57.8:19.2})
 const centre=/^1[45]0/.test(k)
 return svgText200(value,centre?(x1+x2)/2:x1+.5,y2-.73,5.08,{middle:centre,room:x2-x1-2.25})
}
function stampField200(s,k){
 const [title,up,x1,y1,x2,y2]=stampCell200(k),w=x2-x1,h=y2-y1
 return '<input class="spAt150 spStampField150 spCellField200'+(up?' spUpField200':'')+'" data-spstamp150="'+k+'" maxlength="250" aria-label="'+title+'" title="'+title+' · запишется в SPW кнопкой над листом"'+(k==='25'?' list="spFirst200"':'')+
  ' value="'+esc(stampValue200(s,k))+'"'+(up?at150((x1+x2)/2-h/2,(y1+y2)/2-w/2,h,w):at150(x1,y1,w,h))+'>'
}
const stampStyle200=document.createElement('style')
stampStyle200.textContent=Object.keys(stampCells200).map(k=>'.spPaper150:has([data-spstamp150="'+k+'"]:focus) .spCellInk'+k).concat(stampNext200.map(k=>'.spPaper150:has([data-spstamp150^="'+k+'_"]:focus) .spCellInk'+k+'_')).join()+'{visibility:hidden}'
document.head.append(stampStyle200)
// The name of the product in the stamp: as КОМПАС broke it, or, once changed, by words in its 70 mm.
function stampName200(s){
 const name=s.draft.stamp.name||'',print=s.form?.stamp
 if(print?.lines.length&&print.name===name)return print.lines.map(([y,x,w,h,text])=>svgText200(text,x,y,h,{way:w}))
 const lines=wrapName200(name),h=7.31,step=lines.length>2?6.44:7.1
 return lines.map((text,i)=>svgText200(text,120,282+(i-(lines.length-1)/2)*step,h,{middle:true,room:66}))
}
function wrapName200(name){
 const lines=[],h=7.31
 for(const word of name.split(/\s+/).filter(Boolean)){
  if(lines.length&&natural200(lines.at(-1)+' '+word,h)<=64)lines[lines.length-1]+=' '+word
  else lines.push(word)
 }
 return lines
}
function frame150(first,page,pages){
 const s=session150,form=formPage200(s,page-1),stamp=s.draft.stamp,[y,h]=form.mark||[first?263.05:288.05,10.29]
 const place=(n,x,y)=>svgText200(String(n),x,y,5.08,{middle:true})
 const field=(key,label,value,at)=>'<input class="spAt150 spStampField150" data-spstamp150="'+key+'" maxlength="150" aria-label="'+label+'" value="'+esc(value||'')+'"'+at+'>'
 const mark='<g class="spMark200">'+svgText200(stamp.mark||'',first?145:140,y,h,{middle:true,room:first?116:106})+'</g>'
 return svgForm200(form,mark+(first?'<g class="spName200">'+stampName200(s).join('')+'</g>'+(pages>1?place(1,177.5,276.3):'')+place(pages,195,276.3)+Object.keys(stampCells200).map(k=>'<g class="spCellInk'+k+'">'+stampInk200(s,k)+'</g>').join(''):place(page,200,289.8)+stampOn200(s,page).map(k=>'<g class="spCellInk'+k.split('_')[0]+'_">'+stampInk200(s,k)+'</g>').join('')))+
  (first?field('mark','Обозначение документа',stamp.mark,at150(85,252,120,15))+field('name','Наименование изделия',stamp.name,at150(85,267,70,25))+Object.keys(stampCells200).map(k=>stampField200(s,k)).join('')+
   '<datalist id="spFirst200">'+[...new Set(data.filter(r=>r.a&&r.id!==s.assembly.id&&r.mark).map(r=>r.mark))].map(m=>'<option value="'+esc(m)+'">').join('')+'</datalist>':stampOn200(s,page).map(k=>stampField200(s,k)).join(''))
}
// «А4» is typed with a Russian or a Latin letter, both look the same: it is no edit of the format.
const cell200=(k,v)=>k==='format'?flat200(v).toUpperCase().replace(/[АХ]/g,c=>c==='А'?'A':'X'):flat200(v)
const rowsKey200=rows=>JSON.stringify(rows.map(r=>[r.section,cell200('format',r.format),r.zone,r.position,r.mark,r.name,r.quantity,r.note,...(r.gap==null?[]:['gap'+r.gap])].map(v=>v||'')))
const bare200=v=>wrap150(v).replace(/@\d+~/g,'').toLocaleLowerCase('ru').replace(/[^0-9a-zа-яё]/g,'')
// Rows of the print with the components they stand for: by the designation and the name, then by either of them alone.
function spwRows200(s,print){
 const parts=data.filter(r=>r.parent===s.assembly.id&&!r.excluded),free=new Set(parts)
 const rows=[],slots=[]
 let base=''
 for(const p of print.rows){
  if(p.title!==undefined)continue
  let mark=p.mark||''
  if(/^-\d{2,3}$/.test(mark)&&base)mark=base+mark
  else if(mark)base=mark.replace(/-\d{2,3}$/,'')
  rows.push({id:crypto.randomUUID(),section:p.section,format:p.format||'',zone:p.zone||'',position:p.position||'',mark,name:p.name||'',quantity:p.quantity||'',note:p.note||'',src:[]})
  slots.push(p.slot)
 }
 const same=[(r,x)=>bare200(r.mark)===bare200(x.mark)&&bare200(r.name)===bare200(x.name),(r,x)=>!!bare200(r.mark)&&bare200(r.mark)===bare200(x.mark),(r,x)=>!(bare200(r.mark)&&bare200(x.mark))&&bare200(r.name)===bare200(x.name),
  // The maker is written under the name in the SPW only: «Силикон…», then «ф. Kremen».
  (r,x)=>!bare200(r.mark)&&!bare200(x.mark)&&r.name.includes('\n')&&r.section===sectionNo150(section130(x))&&bare200(r.name.split('\n')[0])===bare200(x.name)]
 for(const fits of same)for(const row of rows){
  if(row.src.length||row.section===5)continue
  const found=[...free].filter(x=>fits(row,x)),near=found.filter(x=>String(x.pos130||'')===row.position)
  for(const x of near.length?near:found){row.src.push(x.uid);free.delete(x)}
 }
 for(const row of rows)if(!row.src.length)delete row.src
 const spec=print.pages.filter(p=>p.spec).length
 return {rows,layout:{...printGaps200(rows,print.rows),key:rowsKey200(rows),shape:shape200(rows),slots,titles:print.rows.filter(p=>p.title!==undefined),total:29+32*(spec-1)}}
}
const asPrinted200=s=>!!s.layout&&rowsKey200(s.draft.rows)===s.layout.key
// Sections and numbers of lines: while they are the same, an edited text stays on its line of the sheet.
const shape200=rows=>rows.map(r=>r.section+':'+parts150(r)+(r.gap==null?'':'/'+r.gap)).join()
const sameStamp200=s=>!Object.keys(stampDiff200(s)).length
// The sections and the empty lines of the SPW. The designer puts them on purpose, so they stay when the draft is laid out anew.
// sections: {top, after} empty lines around a heading; gaps: empty lines (and headings of their own) between two rows.
function printGaps200(rows,printed){
 const sections=new Map(),gaps=[],isTitle=p=>p.title!==undefined
 let end=0,prev=null,n=0,head=null,first=null
 printed.forEach((p,i)=>{
  let gap=Math.max(0,p.slot-end)
  // КОМПАС itself leaves the end of a sheet empty when the next row (a heading with its first row) does not fit there.
  const next=printed[i+1],need=isTitle(p)?next&&!isTitle(next)?next.slot+next.lines-p.slot:1:p.lines
  if(gap&&p.slot>=29&&(p.slot-29)%32===0&&gap<need)gap=isTitle(p)?Math.min(gap,2):0
  end=p.slot+(isTitle(p)?1:p.lines)
  if(isTitle(p)){
   head={section:p.section,label:p.title,top:gap,after:0,empty:!next||isTitle(next)}
   if(sections.has(p.section)){head.own=true;if(head.empty)gaps.push({prev,next:null,n:gap,label:p.title,after:0})}
   else{sections.set(p.section,head);first??=p.section}
   return
  }
  const row=rows[n++]
  if(head?.own)gaps.push({prev,next:row,n:head.top,label:head.label,after:gap})
  else if(head)head.after=gap
  else if(gap&&prev)gaps.push({prev,next:row,n:gap})
  prev=row;head=null
 })
 return {sections,first,gaps,printed:rows.map(r=>({...r}))}
}
// The place of a printed row in the draft, -1 when it is gone from its section.
function draftPlace200(s){
 const rows=s.draft.rows,byId=new Map(rows.map((r,i)=>[r.id,i])),bySrc=new Map(),byText=new Map(),text=r=>r.section+'|'+bare200(r.mark)+'|'+bare200(r.name)
 rows.forEach((r,i)=>{for(const uid of r.src||[])if(!bySrc.has(uid))bySrc.set(uid,i);if(!byText.has(text(r)))byText.set(text(r),i)})
 return r=>{
  if(!r)return -1
  const i=byId.get(r.id)??(r.src||[]).map(uid=>bySrc.get(uid)).find(x=>x!==undefined)??byText.get(text(r))??-1
  return i>=0&&rows[i].section===r.section?i:-1
 }
}
// Where these empty lines stand in the draft: {row id: [gap]}. A gap goes before the row it preceded; when that row was
// moved away or deleted, it stays after its upper neighbour.
function keptGaps200(s){
 const l=s.layout,out=new Map()
 if(!l?.sections)return null
 const rows=s.draft.rows,at=draftPlace200(s)
 for(const g of l.gaps){
  const a=at(g.prev),b=at(g.next),i=l.printed.findIndex(r=>r.id===g.next?.id),after=l.printed[i+1],c=i>=0&&after?.section===g.next.section?at(after):-1
  let place=b
  if(b<0)place=a<0?-1:a+1
  else if(a>=0&&(b>a?c>=0&&c<b:!(c>=0&&c<a)))place=a+1
  const row=rows[place],section=(g.next||g.prev)?.section
  if(!row||row.section!==section||rows[place-1]?.section!==section&&!g.label)continue
  if(!out.has(row.id))out.set(row.id,[])
  out.get(row.id).push(g)
 }
 return out
}
// The lines of the sheets in the places of the print, or null when the draft or a waiting edit has to be laid out anew.
function printedLines200(s,pend){
 if(!s.layout||shape200(s.draft.rows)!==s.layout.shape||[...pend.values()].some(p=>p.to!=null))return null
 const out=Array.from({length:s.layout.total},()=>null)
 for(const t of s.layout.titles)out[t.slot]={head:t.section,label:t.title}
 let prev=null
 s.draft.rows.forEach((row,i)=>{
  for(let part=0;part<parts150(row);part++)out[s.layout.slots[i]+part]={row,section:row.section,part,prev,pend:pend.get(row.id)}
  prev=row
 })
 let section=s.draft.rows[0]?.section||20
 for(let i=0;i<out.length;i++)if(out[i])section=out[i].section||out[i].head;else out[i]={gap:section}
 return out
}
// The empty lines above each row of the draft inside its section: {row id: count}, null for the first row and for a row under
// a heading of its own. row.gap is the number set on the sheet by hand, without it the number is the one of the SPW.
function gaps200(s){
 const kept=keptGaps200(s),out=new Map(),by=new Map()
 for(const r of s.draft.rows){if(!by.has(r.section))by.set(r.section,[]);by.get(r.section).push(r)}
 for(const list of by.values())list.forEach((r,i)=>{
  const own=kept?.get(r.id)||[]
  out.set(r.id,!i||own.some(g=>g.label)?null:{now:r.gap??own.reduce((n,g)=>n+g.n,0),spw:own.reduce((n,g)=>n+g.n,0)})
 })
 return out
}
// A row put on an empty line: count empty lines stay above it, left ones below it, above the row next.
function placeRow200(d,s,row,{section,after,count,next,left}){
 const at=d.rows.findIndex(r=>r.id===after),place=at>=0?at+1:next?d.rows.findIndex(r=>r.id===next):-1
 const first=!d.rows.some((r,i)=>r.section===section&&(place<0||i<place))
 d.rows.splice(place<0?d.rows.length:place,0,{...row,section,gap:first?undefined:count})
 const below=next&&d.rows.find(r=>r.id===next)
 if(below)below.gap=left
 const gaps=gaps200({...s,draft:d})
 for(const r of d.rows){const g=gaps.get(r.id);if(r.gap!=null&&(!g||g.now===g.spw)||r.gap==null)delete r.gap}
}
// What the draft was made from: only what differs from it is an edit of the user. It is stored with the draft, so a change
// of the SPW made in КОМПАС, or a print that came after the first edit, is taken into the sheet and is not marked as an edit.
const base200=d=>structuredClone({rows:d.rows,stamp:{name:d.stamp.name,mark:d.stamp.mark}})
// The edits of the draft are put on the rows and the stamp of the new print.
function rebase200(d,next,stamp){
 const base=d.base,fields=['section','format','zone','position','mark','name','quantity','note'],key=r=>rowsKey200([r])
 for(const k of ['name','mark'])if(!base||flat200(d.stamp[k])===flat200(base.stamp[k]))d.stamp[k]=stamp[k]||d.stamp[k]
 if(!base)return
 if(rowsKey200(d.rows)===rowsKey200(base.rows))d.rows=structuredClone(next)
 else{
  const at=draftPlace200({draft:{rows:next}}),was=new Map(base.rows.map(r=>[r.id,r])),now=new Set(d.rows.map(r=>r.id))
  const made=new Map(),used=new Map(),gone=new Set(base.rows.filter(r=>!now.has(r.id)).map(at))
  for(const r of d.rows){
   // A row that was typed here and has been written is the same row of the new print.
   const b=was.get(r.id),first=at(b||r),i=first<0&&b?at(r):first
   if(i<0||used.has(i)){if(!b||key(r)!==key(b))made.set(r,{...r});continue}
   const n=structuredClone(next[i])
   if(b)for(const k of fields)if(cell200(k,r[k])!==cell200(k,b[k]))n[k]=r[k]
   if(b&&r.gap!=null)n.gap=r.gap
   used.set(i,n);made.set(r,n)
  }
  const same=base.rows.filter(r=>now.has(r.id)).map(r=>r.id).join()===d.rows.filter(r=>was.has(r.id)).map(r=>r.id).join()
  const from=next.map((r,i)=>used.get(i)||(gone.has(i)?null:structuredClone(r))),mine=d.rows.map(r=>made.get(r)||null)
  // The order of the print, or the one of the draft when its rows were moved; the others stand after the row above them.
  const out=(same?from:mine).filter(Boolean)
  let prev=null
  for(const r of same?mine:from){
   if(!r)continue
   if(!out.includes(r))out.splice(prev?out.indexOf(prev)+1:0,0,r)
   prev=r
  }
  d.rows=out
 }
 d.base=structuredClone({rows:next,stamp:{name:stamp.name||d.stamp.name,mark:stamp.mark||d.stamp.mark}})
}
const prints200=new Map()
async function print200(s){
 const key=s.assembly.spw?.[0]
 if(!key||!local){s.printState='none';return noteSheet200(s)}
 const id=s.key+'|'+snapshot.stamp+'|'+key,known=prints200.get(id)
 let result=known&&performance.now()-known.at<30000?known.result:null
 if(!result){
  s.printState='wait';noteSheet200(s)
  while(document.body.classList.contains('busy'))await new Promise(r=>setTimeout(r,200))
  try{result=await request('/spwSheet200',{key})}catch(error){result={state:'error',text:error.message}}
  if(result.state==='ready'){
   prints200.set(id,{at:performance.now(),result})
   if(prints200.size>40)prints200.delete(prints200.keys().next().value)
  }
 }
 s.printState=result.state;s.printText=result.text||''
 window.showOnSheet200?.()
 if(data[s.assembly.id]!==s.assembly)return
 if(s.dock)setTimeout(()=>loadIssues200(s),0)
 const healed=result.state==='ready'&&healRows200(s)
 if(healed&&s.form?.version===result.version){persist150(s);if(session150===s&&$('spSheets150'))drawSheet150()}
 if(result.state==='ready'&&s.form?.version!==result.version){
  s.form=result;s.height=result.height;delete s.recovered2
  const next=spwRows200(s,result),clean=s.fresh===rowsKey200(s.draft.rows)||asPrinted200(s)
  s.layout=next.layout
  if(s.legacy){
   // A sheet kept without its base: what in it was typed by hand is not known. The SPW is right, the old sheet is one step back.
   const old=structuredClone(s.draft)
   try{localStorage.setItem(s.key+':old',JSON.stringify(old))}catch{}
   const {name,mark,...cells}=old.stamp
   s.draft.rows=next.rows;s.draft.stamp={...cells,name:result.stamp.name||name,mark:result.stamp.mark||mark};s.draft.base=base200(s.draft)
   if(rowsKey200(old.rows)!==next.layout.key){
    old.base=structuredClone(s.draft.base);s.undo.push(old)
    noteStatus('Лист взят из СП заново: прежний был сохранён старой версией программы. Вернуть его можно стрелкой отмены над листом')
   }
   s.legacy=false
  }else{
   if(clean){s.draft.rows=next.rows;s.draft.base={rows:structuredClone(next.rows),stamp:s.draft.base?.stamp||{...s.draft.stamp}}}
   for(const d of [s.draft,...s.undo])rebase200(d,next.rows,result.stamp)
  }
  s.fresh=null
  if(localStorage.getItem(s.key))persist150(s)
  if(session150===s&&$('spUndo150'))$('spUndo150').disabled=!s.undo.length
  if(session150===s&&$('spSheets150'))drawSheet150()
 }
 if(result.state==='ready')sheetBack200(s)
 noteSheet200(s)
}
function noteSheet200(s){
 if(session150===s&&s.strip&&$('spSheets150')){paintChanges200(s);reviewCount200();return zoneBar200()}
 if(session150!==s||!$('spNote200'))return
 const same=!!s.form&&asPrinted200(s)&&sameStamp200(s),note={none:'Из сборки · у неё нет СП',wait:'Читаю печать КОМПАСа…',off:'Из сборки · КОМПАС закрыт',dirty:'Из сборки · СП не сохранена в КОМПАСе',error:'Из сборки · '+s.printText}
 text130($('spNote200'),s.form?same?'Совпадает с СП':'Есть наши правки':note[s.printState]||'')
 const edits=paintChanges200(s)
 // The number of the edits stands on «Записать», the line is kept for what has no other place.
 $('spNote200').hidden=!!s.form
 if(s.form&&!same&&edits.count)text130($('spNote200'),'Наши правки · '+edits.count+' · в СП не записаны')
 $('spNote200').title=s.form?same?'Наших правок на листе нет. Строки, места и штамп такие же, как в СП':'Наши правки есть только на этом листе: '+edits.count+(edits.gone?', из них удалено строк: '+edits.gone:'')+'. Они подсвечены, наведите мышь и увидите, что стоит в СП и в сборке':'Строки взяты из сборки. Что стоит в СП, программа ещё не прочитала'
 $('spKompas200').disabled=!s.form||same;$('spApplyNumber200').title='Показать список правок листа и записать их: детали, строки и штамп СП, PDF. '+$('spNote200').title
 const write=$('spApplyNumber200'),n=local?liveEdits200(s):0
 if(write){write.disabled=!n;write.classList.toggle('primary',!!n);text130(write,'Записать'+(n?' · '+n:''))}
 reviewCount200()
}
function takePrint200(){
 const s=session150
 if(!s.form)return
 const next=spwRows200(s,s.form),before=s.draft.rows;s.layout=next.layout
 mutate150(d=>{d.rows=next.rows;d.stamp={name:s.form.stamp.name||d.stamp.name,mark:s.form.stamp.mark||d.stamp.mark};d.base=base200(d)})
 treeFollow200(s,before)
}
// Heights of the text and its base line in a row of 8 mm, as КОМПАС sets them.
function sheetText200(box,s,mm){
 measure150.font='100px "GOST Sheet150","GOST Common"'
 const m=measure150.measureText('А'),half=(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/200
 const drop=(h,line)=>Math.max(0,2*(line-4-half*h)).toFixed(3),h=s.height||7.31
 box.style.setProperty('--row',h);box.style.setProperty('--drop',drop(h,h>6?6.5:5.8));box.style.setProperty('--dropHead',drop(5.08,5.8))
}
// The stamp goes into the SPW itself: a copy of the file first, then the cells are read again (18-spw-stamp.py).
// The sheets with cells that are typed but not written: [{s, assembly, spw, patch}]. «Записать» counts them too.
function stampDrafts200(){
 if(!window.stampReady200||!snapshot?.project||!local)return []
 const out=[]
 for(const s of projects150.values()){
  if(!s.form||!s.key.startsWith('specEditor150:v2:'+snapshot.project))continue
  const assembly=data.find(r=>r.uid===s.assembly.uid&&r.spw?.length)
  if(!assembly||out.some(x=>x.spw===assembly.spw[0]))continue
  const patch=stampDiff200(s)
  if(Object.keys(patch).length)out.push({s,assembly,spw:assembly.spw[0],patch})
 }
 return out
}
function reviewCount200(){
 centerBadge200()
 const edits=tableEdits200(),sheets=stampDrafts200(),n=edits.length+sheets.reduce((sum,x)=>sum+Object.keys(x.patch).length,0)
 $('review').textContent=n?'Записать · '+writeText200(n,writeFiles200(edits.map(x=>({uid:x.r.uid,k:x.k})),sheets.map(x=>snapshot.files[x.spw]),reviewCount200)):'Записать';$('review').disabled=!n
}
// next: what goes on after the writing, a PDF for one (17-export.js). It may also go on without the writing.
function askStamps200(list,next){
 if(!list.length)return
 const title=k=>k==='1'?'Наименование':k==='2'?'Обозначение':stampCell200(k)[0],rest=next?0:diffs().length
 modal(next?'Надписи ещё не записаны в СП':'Записать надписи в СП',(next?'<p>Без записи в PDF их не будет.</p>':'')+list.map((x,i)=>'<p><b>'+esc(baseName77(snapshot.files[x.spw]))+'</b></p><table class="stampDiff200"><tr><th></th><th>Графа</th><th>Сейчас</th><th>Станет</th></tr>'+
  Object.entries(x.patch).map(([k,v])=>'<tr><td><input type="checkbox" checked data-stamp200="'+i+':'+k+'" aria-label="Записать: '+title(k)+'"></td><td>'+title(k)+'</td><td>'+esc(v.from||'—')+'</td><td><b>'+esc(v.to.replace(/\n/g,' ')||'—')+'</b></td></tr>').join('')+'</table>').join('')+
  (list.some(x=>x.patch[1]||x.patch[2])?'<p class="muted">Наименование и обозначение меняются только в штампе СП. В модели сборки их меняют в «Структуре».</p>':'')+
  (rest?'<p>Остальные правки · '+rest+' — после этого нажмите «Записать» над таблицами ещё раз.</p>':'')+
  '<p class="muted">Сначала сохраняется резервная копия SPW.</p>'+(next?'<button type="button" id="stampSkip200">PDF без надписей</button>':''),()=>{
   const on=new Set([...document.querySelectorAll('[data-stamp200]:checked')].map(e=>e.dataset.stamp200))
   const jobs=list.map((x,i)=>({...x,patch:Object.fromEntries(Object.entries(x.patch).filter(([k])=>on.has(i+':'+k)))})).filter(x=>Object.keys(x.patch).length)
   if(!jobs.length){$('error').textContent='Отметьте, что записать';return false}
   setTimeout(()=>writeStamps200(jobs,next),0)
  },next?'Записать и сделать PDF':'Записать')
 if(next)$('stampSkip200').onclick=()=>{$('dlg').close();next()}
}
async function writeStamps200(jobs,next,plain=false){
 const left=[...jobs],hints=[],bare=[]
 let backup=''
 try{
  while(left.length){
   const {s,spw,patch}=left[0],r=await writeStamp200(spw,patch,plain)
   for(const k of Object.keys(patch))if(k!=='1'&&k!=='2')delete s.draft.stamp[k]
   persist150(s);left.shift();backup=r.backup;if(r.hint){hints.push(r.hint);bare.push(spw)}
   await print200(s)
  }
 }catch(error){
  reviewCount200()
  if(!plain&&error.message.startsWith('Шаблон СП'))return noForm200(error,()=>writeStamps200(left,next),()=>writeStamps200(left,next,true))
  return unsaved200('Штамп не записан',error,()=>writeStamps200(left,next,plain))
 }
 reviewCount200();noteStatus('Штамп записан в СП. Резервная копия · '+backup)
 if(next)next(hints.length?bare:null)
 else if(hints.length)askForm200(bare,'Код проекта не виден на листе','<p>Код проекта записан, но в стандартном бланке КОМПАСа для него нет места. Примените свой бланк.</p>')
}
async function writeStamp200(spw,patch,plain=false){
 busy(Object.entries(patch).some(([k,v])=>regKey200(k)&&!v.from&&v.to)?'Вписываю новые графы листа регистрации, около 20 секунд…':'Записываю штамп в СП…')
 try{
  const r=await request('/spwStamp200',{spw,action:'write',patch,plain,form:look.templates200?.specForm||'',stamp:snapshot.stamp})
  firsts200.map.set(spw,r.cells[25]||'');paintFirst200()
  staleSpec200(spw)
  return r
 }finally{busy('')}
}
// The prints of the old version are not shown again.
function staleSpec200(spw){
 for(const id of [...prints200.keys()])if(id.endsWith('|'+spw))prints200.delete(id)
 sharp111.clear()
}
// «Перв. примен.»: from the stamp of the SPW for an assembly, from the drawing for a part. Read only in the table, written in
// the card of the specification and on the sheet.
var firsts200={key:'',map:new Map(),error:''},firstDraw200={items:null,map:null}
function firstDrawing200(r){
 const items=drawingViews77.get(snapshot.project)?.items
 if(!items)return ''
 if(firstDraw200.items!==items)firstDraw200={items,map:drawings88()}
 return (r.docs||[]).map(k=>firstDraw200.map.get(k)?.fields?.first).find(Boolean)||''
}
function first200(r){return r.spw?.length?firsts200.map.get(r.spw[0])||'':firstDrawing200(r)}
function loadFirst200(){
 if(!local||!snapshot?.project||hidden.has('first200'))return
 const key=snapshot.project+'|'+snapshot.stamp
 if(firsts200.key===key)return
 const same=firsts200.key.split('|')[0]===snapshot.project,job=firsts200={key,map:same?firsts200.map:new Map(),error:''}
 const specs=[...new Set(data.filter(r=>r.a&&!r.excluded&&r.spw?.length).map(r=>r.spw[0]))],live=()=>firsts200===job&&snapshot.project+'|'+snapshot.stamp===key
 ;(async()=>{
  for(const spw of specs){
   while(live()&&(document.body.classList.contains('busy')||down200))await new Promise(done=>setTimeout(done,400))
   if(!live())return
   try{const r=await request('/spwStamp200',{spw});if(!live())return;job.map.set(spw,r.cells[25]||'');paintFirst200()}
   catch(error){if(!live())return;job.error=error.message;if(/Запустите КОМПАС/.test(error.message))break}
   await new Promise(done=>setTimeout(done,150))
  }
  if(job.error)noteStatus('Столбец «Перв. примен.»: '+job.error)
 })()
}
function paintFirst200(){
 for(const el of document.querySelectorAll(':is(#rows,#rows2) td[data-key$="-first200"],:is(#rows,#rows2) [data-first200]')){
  const spw=el.dataset.first200,r=spw?null:data[parseInt(el.dataset.key)],text=(spw?firsts200.map.get(spw):r&&first200(r))||'—'
  if(el.textContent!==text){el.textContent=text;el.title=spw?'Открыть карточку спецификации':text}
 }
}
var stampReady200=true
// «Перв. примен.» of an assembly is typed in the table (05-inline.js) and goes straight into the stamp of its SPW.
function askFirst200(r,text){
 const spw=r.spw[0],from=firsts200.map.get(spw)||''
 const write=plain=>writeStamp200(spw,{25:{from,to:text}},plain).then(x=>{
  noteStatus('«Перв. примен.» записано в СП. Резервная копия · '+x.backup)
  if(session150?.assembly.spw?.[0]===spw)return print200(session150)
 }).catch(error=>!plain&&error.message.startsWith('Шаблон СП')?noForm200(error,()=>write(false),()=>write(true)):modal('«Перв. примен.» не записано','<p class="bad">'+esc(error.message)+'</p>'))
 modal('Записать «Перв. примен.»','<p>'+esc(baseName77(snapshot.files[spw]))+'</p><table class="stampDiff200"><tr><th>Графа</th><th>Сейчас</th><th>Станет</th></tr><tr><td>Перв. примен.</td><td>'+esc(from||'—')+'</td><td><b>'+esc(text||'—')+'</b></td></tr></table><p class="muted">Сначала сохраняется резервная копия SPW.</p>',()=>{setTimeout(()=>write(false),0)
 },'Записать')
}
// The lines of «Документация» and the drawings of the assembly they name: {id of the line: key of the drawing}. By the
// designation in the stamp of the drawing, the assembly drawing also by the name of its file.
function documents200(s){
 const out=new Map(),drawn=drawings88(),files=(s.assembly.docs||[]).filter(k=>/\.cdw$/i.test(snapshot.files[k]||''))
 for(const row of s.draft.rows){
  if(row.section!==5)continue
  const mark=bare200(row.mark)
  const key=mark&&files.find(k=>bare200(drawn.get(k)?.fields?.mark)===mark)||(/сб$/.test(mark)||/^сборочныйчерт[её]ж$/.test(bare200(row.name)))&&files.find(k=>assemblyDrawing150(snapshot.files[k]))
  if(key)out.set(row.id,key)
 }
 return out
}
const drawKey200=tr=>tr&&$('dwBody').item45?.(+tr.dataset.copy)?.key
function documentHl200(s){
 const key=hosted200(dwPanel)&&drawKey200($('dwBody').querySelector('tr.at200'))
 // Without «Чертежи» the row of the assembly stands for its assembly drawing.
 const rows=[...documents200(s)].filter(([,k])=>key?k===key:assemblyDrawing150(snapshot.files[k])).map(([id])=>id)
 return rows.length?{rows,uids:[]}:null
}
