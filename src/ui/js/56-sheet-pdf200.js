// «PDF без связи»: the sheet as it stands, with the edits that are written nowhere yet (POST /sheetPdf200, 18-sheet-pdf.py).
// The edits of the table that wait for «Применить изменения» are taken as accepted. The highlight is not printed.
function sheetGeometry200(s){
 const now=session150,copy={...s,draft:structuredClone(s.draft),undo:[],section:0}
 const box=document.createElement('template')
 try{
  session150=copy
  settle150(copy.draft,pending150(copy))
  box.innerHTML=sheets150(copy).join('')
 }finally{session150=now}
 const h=s.height||7.31,base=h>6?6.5:5.8,num=v=>+(+v).toFixed(3)
 return [...box.content.querySelectorAll('article')].map(page=>{
  const lines=[],texts=[]
  for(const l of page.querySelectorAll('svg line'))lines.push([l.parentNode.matches('.spBold150')?.59:.17,...['x1','y1','x2','y2'].map(k=>num(l.getAttribute(k)))])
  for(const t of page.querySelectorAll('svg text')){
   const text=t.textContent,size=+t.getAttribute('font-size'),move=t.getAttribute('transform')
   let [,x,y]=move.match(/translate\(([-\d.]+) ([-\d.]+)\)/).map(Number)
   const up=move.includes('rotate'),way=natural200(text,size)*Number(move.match(/scale\(([\d.]+)/)?.[1]||1)
   if(t.getAttribute('text-anchor')==='middle')up?y+=way/2:x-=way/2
   if(way>0)texts.push([+up,num(x),num(y),num(way),size,text])
  }
  for(const line of page.querySelectorAll('.spLine150')){
   const y=parseFloat(line.style.getPropertyValue('--y'))
   if(line.matches('.spGroup150')){
    if(line.matches('.spEmpty150'))continue
    const text=line.textContent,way=natural200(text,5.08),x=110+(63-1.25-way)/2
    texts.push([0,num(x),y+5.8,num(way),5.08,text]);lines.push([.17,num(x),y+6.45,num(x+way),y+6.45]);continue
   }
   for(const cell of line.querySelectorAll('[data-spfield150]')){
    const key=cell.dataset.spfield150,[,x,w]=cols150.find(c=>c[0]===key),text=cell.getAttribute('value')
    if(!text)continue
    // The same narrowing as fitCell150: .5 mm at the sides and the slant of the letters at the end.
    const room=w-1-.246*h,full=natural200(text,h),k=Math.min(1,room/full),short=cell.dataset.spbase150
    if(short){const tail=text.slice(short.length);texts.push([0,num(20.5+x+natural200(short,h)*k),y+base,num(natural200(tail,h)*k),h,tail])}
    else texts.push([0,num(20.5+x+(multi150.has(key)?0:(room-full*k)/2)),y+base,num(full*k),h,text])
   }
  }
  return {lines,texts}
 })
}
async function sheetPdf200(){
 const s=session150
 if(!s)return
 const spw=s.assembly.spw?.[0],name=spw?baseName77(snapshot.files[spw]).replace(/\.spw$/i,''):[plain150(s.draft.stamp.mark),plain150(s.draft.stamp.name)].filter(Boolean).join(' ')
 await document.fonts.load('20px "GOST Sheet150"').catch(()=>{})
 busy('Делаю PDF листа…')
 try{
  const r=await request('/sheetPdf200',{name,pages:sheetGeometry200(s)})
  noteStatus('PDF без связи открыт · СП и сборка не менялись · '+r.path)
 }catch(e){modal('PDF не сделан','<p class="bad">'+esc(e.message)+'</p>')}
 finally{busy('')}
}
onSheet150('click',e=>{if(e.target.closest('#spPdf200'))sheetPdf200()})

// Every edit of the sheet that is not in the SPW yet: the cells of the rows, new and moved rows, the stamp and the margin.
function changes200(s){
 const cells=new Map(),fresh=new Map(),moved=new Set(),spaced=new Map(),printed=s.layout?.printed
 let gone=0
 if(printed){
  const at=draftPlace200(s),rows=s.draft.rows,byId=new Map(rows.map((r,i)=>[r.id,i])),from=new Map()
  for(const [n,p] of printed.entries()){
   const i=byId.get(p.id)??at(p)
   if(i<0||from.has(i))gone++;else from.set(i,{p,n})
  }
  for(const [i,row] of rows.entries()){
   const old=from.get(i)?.p
   if(!old){fresh.set(row.id,'');continue}
   if(old.section!==row.section)fresh.set(row.id,sections150.find(([n])=>n===old.section)?.[1]||'')
   for(const k of ['format','zone','position','mark','name','quantity','note'])if(cell200(k,old[k])!==cell200(k,row[k]))cells.set(row.id+'|'+k,String(old[k]||''))
  }
  for(const [id,g] of gaps200(s))if(g&&g.now!==g.spw)spaced.set(id,g)
  // The fewest rows that explain the new order: all but the longest run that kept it.
  for(const [section] of sections150){
   const list=rows.map((r,i)=>({r,n:from.get(i)?.n,s:from.get(i)?.p.section})).filter(x=>x.r.section===section&&x.s===section),best=[]
   list.forEach((x,i)=>{best[i]={len:1,prev:-1};for(let j=0;j<i;j++)if(list[j].n<x.n&&best[j].len>=best[i].len)best[i]={len:best[j].len+1,prev:j}})
   let i=best.reduce((b,x,j)=>b<0||x.len>best[b].len?j:b,-1);const kept=new Set()
   while(i>=0){kept.add(i);i=best[i].prev}
   list.forEach((x,i)=>{if(!kept.has(i))moved.add(x.r.id)})
  }
 }
 const stamp=stampDiff200(s)
 return {cells,fresh,moved,spaced,gone,stamp,count:spaced.size+cells.size+fresh.size+moved.size+gone+Object.keys(stamp).length}
}
// The hints of the highlighted cells say what stands where, always in the same words. undefined: that place does not keep it.
const factText200=v=>String(v||'').replace(/\s*\n\s*/g,' ').trim()||'пусто'
function facts200(title,ours,spw,assembly,place='В сборке'){
 return [title,'Наша правка: '+factText200(ours),'В СП: '+factText200(spw),...(assembly===undefined?[]:[place+': '+factText200(assembly)]),'Правка только на этом листе, в СП не записана'].join('\n')
}
// What the assembly gives for the rows of the sheet, by their components.
function assemblyFacts200(s){
 const byUid=new Map(),links=links150(s).byRow
 for(const r of fill150(s.assembly))for(const uid of r.src||[])byUid.set(uid,r)
 return id=>[...(links.get(id)||[])].map(uid=>byUid.get(uid)).find(Boolean)
}
function rowFacts200(s,c,row,own){
 const section=n=>sections150.find(([x])=>x===n)?.[1]||'',g=c.spaced.get(row.id)
 if(c.fresh.has(row.id)){
  const from=c.fresh.get(row.id)
  if(from)return facts200('Раздел',section(row.section),from,own&&section(own.section))
  return ['Строка добавлена на листе','Наша правка: есть','В СП: нет','В сборке: '+(own?'есть':'нет'),'Правка только на этом листе, в СП не записана'].join('\n')
 }
 if(c.moved.has(row.id))return ['Место строки','Наша правка: строка переставлена','В СП: на прежнем месте','Правка только на этом листе, в СП не записана'].join('\n')
 return g?facts200('Пустых строк выше',String(g.now),String(g.spw)):''
}
function paintChanges200(s){
 const box=$('spSheets150'),c=changes200(s)
 if(!box)return c
 for(const el of box.querySelectorAll('.spEdit200')){el.classList.remove('spEdit200');if(el.dataset.was200){el.removeAttribute('title');delete el.dataset.was200}}
 const mark=(el,title)=>{if(!el)return;el.classList.add('spEdit200');if(!el.title||el.dataset.spstamp150){el.dataset.was200='1';el.title=title}}
 for(const [k,v] of Object.entries(c.stamp))mark(box.querySelector('[data-spstamp150="'+k+'"]'),facts200(k==='1'?'Наименование':k==='2'?'Обозначение':stampCells200[k][0],v.to,v.from,k==='1'?s.assembly.name||'':k==='2'?s.assembly.mark||'':undefined))
 const own=c.count?assemblyFacts200(s):()=>null,byId=new Map(s.draft.rows.map(r=>[r.id,r]))
 for(const line of box.querySelectorAll('[data-sprow150]')){
  const id=line.dataset.sprow150,row=byId.get(id)||{},from=c.fresh.has(id)||c.moved.has(id)||c.spaced.has(id)||[...c.cells.keys()].some(k=>k.startsWith(id+'|'))?own(id):null,why=rowFacts200(s,c,row,from)
  for(const el of line.querySelectorAll('[data-spfield150]')){
   const k=el.dataset.spfield150,was=c.cells.get(id+'|'+k)
   if(was!==undefined)mark(el,facts200(fields150.find(f=>f[0]===k)[1],row[k],was,k==='zone'||k==='note'?undefined:from?from[k]:'нет такой строки',k==='format'?'В PDF чертежа':'В сборке'))
   else if(why&&(c.fresh.has(id)||el.dataset.spfield150==='position'))mark(el,why)
  }
 }
 return c
}
