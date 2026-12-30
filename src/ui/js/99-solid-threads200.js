// «Резьбы» of «Объём» (the user's request of 2026-12-30): the turns of a thread by its true pitch and, in a section, the thin line of a drawing.
// The model has no such geometry: 05-class-view.js paints it on the round faces (THREAD200, thin). What КОМПАС tells comes with the picture
// (19-solid.py: threads, holes). A screw of the library without a thread gets one by its name, in another colour.
let solidThreadsOn200=true
try{solidThreadsOn200=localStorage.okbspSolidThreads!=='0'}catch{}
/** view: the answer of the server, screws: for every component {d, pitch} by its name or null. A thread, in the units of the mesh: {part, from, n:
 * the corners of its face, c, axis, pitch, run: its ends along the axis from the centre, thin: the radius of the thin line, left, guess}. */
function solidThreadList200(view,screws=[]){
 const unit=1/view.mmPerUnit,num=s=>+s.replace(',','.'),out=[],bare=[],told=new Set();let from=0,part=0,left=view.groups?.[0]?.[0]??Infinity
 view.faces.forEach(([,points,n],i)=>{
  while(left<=0&&part+1<view.groups.length)left+=view.groups[++part][0]
  const h=view.holes?.[i],m=/(Внутренняя|Наружная) резьба · Ø([\d,.]+) мм · шаг ([\d,.]+)/.exec(view.threads?.[i]||''),screw=screws[part]
  if(m)told.add(part)
  const guess=!m&&screw&&h?.external&&Math.abs(h.d-screw.d)<.03
  if(h&&(m||guess)){
   const pitch=m?num(m[3]):screw.pitch,d=m?num(m[2]):screw.d,inside=m?.[1]==='Внутренняя'
   if(pitch>0)(guess?bare:out).push({part,from,n,c:h.center.map((v,j)=>(v-view.origin[j])*unit),axis:h.axis,pitch:pitch*unit,run:(h.run||[-h.length/2,h.length/2]).map(v=>v*unit),thin:(inside?d:d-1.082532*pitch)/2*unit,left:!!h.left,guess})
  }
  from+=n;left-=points
 })
 // By the name only where КОМПАС knows no thread of the screw at all.
 return out.concat(bare.filter(t=>!told.has(t.part))).sort((a,b)=>a.part-b.part)
}
/** view: {mesh(), show(list), rows(answer): the row of every component} of the preview. */
function solidThreads200(tools,view){
 const button=document.createElement('button');let list=[],guessed=0,old=false
 button.type='button';button.dataset.threads200='';button.textContent='Резьбы'
 function paint(){
  button.hidden=!list.length;button.setAttribute('aria-pressed',String(solidThreadsOn200))
  button.title='Витки с настоящим шагом, на разрезе — тонкая линия. Издалека витки гаснут, приблизьте модель'+(guessed?'. Оранжевые — только по названию винта: в модели резьбы нет':'')+(old?'. Длина резьбы ещё не прочитана, показана во всю поверхность: нажмите «Обновить»':'')
  view.show(solidThreadsOn200&&list.length?list:null)
 }
 button.onclick=e=>{
  e.stopPropagation();solidThreadsOn200=!solidThreadsOn200
  try{localStorage.okbspSolidThreads=solidThreadsOn200?'1':'0'}catch{}
  paint()
 }
 return {button,set(v){
  const set=clashSet200()
  list=v?.mmPerUnit&&view.mesh()?solidThreadList200(v,view.rows(v).map(r=>clashScrew200(solidName200(r),set))):[]
  guessed=list.filter(t=>t.guess).length;old=!!v&&!v.runs;paint()
 }}
}
