// «Винты» of «Объём» (the user's request of 2026-12-30): is a screw long enough for its thread, does it run into the bottom of the hole, and the tools
// the assembly is put together with. It works on the mesh that is already in the page, in a worker, КОМПАС is not asked.
// - The hole of a screw: a round face of another part on the same axis with the same thread, or a plain one of the size for tapping (clashSet200().sizes).
// - The grip is the common length of both threads. The norm is in diameters of the screw by the material of the part: clashSet200().grip, [hard metal, light metal,
//   plastic], changed in the settings of «Пересечения» (99-clash-set200.js).
// - The tool is told by the name of the fastener: its standard and its words, solidTool200. The sizes are of ISO 14579-14583, 4762, 10642, 7380, 4026, 7045, 1207, 4014.
/** Runs in the worker: only its argument. q: {pos, order, faces, groups, holes, threads, unit, origin, screws: {d, pitch, length} or null, sizes, axis, grip: the norm of every
 * component in diameters}. Every screw: {part, host, d, length, grip, norm, over: how far it goes beyond the bottom or the thread, stop: 'bottom' or 'thread',
 * room: how far it can still go, most: the longest grip this hole gives, at: [from, to] of the grip, box: points around the screw}, lengths in mm. Without a grip the norm is not given and
 * why tells the reason: {kind: 'size' (another thread, d), 'aside' (off the axis, by), 'reach' (does not come to the thread, by) or 'plain' (d)}; host -1: nothing is there. */
function solidScrewWork200(q){
 const {pos,order,faces,groups,unit,origin}=q,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],num=s=>+s.replace(',','.'),parts=[]
 let face=0,index=0,vertex=0
 for(const [size] of groups){
  const p={from:index,to:0,first:vertex,last:vertex+size,round:[]};vertex+=size
  for(let left=size;left>0;face++){
   left-=faces[face][1];index+=faces[face][2]
   const h=q.holes[face];if(!h)continue
   const m=/резьба · Ø([\d,.]+) мм · шаг ([\d,.]+)/.exec(q.threads[face]||'')
   p.round.push({c:h.center.map((v,j)=>v-origin[j]),axis:h.axis,run:m&&h.run||[-h.length/2,h.length/2],whole:h.length/2,d:h.d,external:h.external,thread:m&&{d:num(m[1]),pitch:num(m[2])}})
  }
  p.to=index;p.screw=!!q.screws[parts.length];parts.push(p)
 }
 /** The first wall of the part on the ray from o along u, mm. */
 function wall(p,o,u){
  let best=Infinity
  for(let k=p.from;k<p.to;k+=3){
   const a=order[k]*3,b=order[k+1]*3,c=order[k+2]*3
   const ax=pos[a]*unit-o[0],ay=pos[a+1]*unit-o[1],az=pos[a+2]*unit-o[2],bx=pos[b]*unit-o[0],by=pos[b+1]*unit-o[1],bz=pos[b+2]*unit-o[2],cx=pos[c]*unit-o[0],cy=pos[c+1]*unit-o[1],cz=pos[c+2]*unit-o[2]
   // The signed volumes tell on which side of every edge the ray goes.
   const w=u[0]*(ay*bz-az*by)+u[1]*(az*bx-ax*bz)+u[2]*(ax*by-ay*bx),v=u[0]*(cy*az-cz*ay)+u[1]*(cz*ax-cx*az)+u[2]*(cx*ay-cy*ax),s=u[0]*(by*cz-bz*cy)+u[1]*(bz*cx-bx*cz)+u[2]*(bx*cy-by*cx)
   if(!(w>=0&&v>=0&&s>=0||w<=0&&v<=0&&s<=0))continue
   const all=w+v+s;if(!all)continue
   const t=((s*ax+v*bx+w*cx)*u[0]+(s*ay+v*by+w*cy)*u[1]+(s*az+v*bz+w*cz)*u[2])/all
   if(t>1e-3&&t<best)best=t
  }
  return best
 }
 const out=[]
 parts.forEach((p,i)=>{
  const own=q.screws[i];if(!own)return
  const {d,pitch}=own,shanks=p.round.filter(s=>s.external&&Math.abs(s.d-d)<.03).sort((a,b)=>!!b.thread-!!a.thread||(b.run[1]-b.run[0])-(a.run[1]-a.run[0])),shank=shanks[0]
  // The picture holds a screw of another size than its name says: nothing to compare.
  if(!shank)return out.push({part:i,wrong:true,d})
  let u=shank.axis,lo=Infinity,hi=-Infinity,head=0,wide=0
  for(let k=p.first*3;k<p.last*3;k+=3){
   const v=[0,1,2].map(j=>pos[k+j]*unit-shank.c[j]),t=dot(v,u)
   lo=Math.min(lo,t);hi=Math.max(hi,t)
   if(Math.hypot(...v.map((x,j)=>x-t*u[j]))>d*.55){head+=t;wide++}
  }
  let [s0,s1]=shank.run
  // u goes from the head to the tip.
  if(wide&&head/wide>(s0+s1)/2){u=u.map(x=>-x);[lo,hi]=[-hi,-lo];[s0,s1]=[-s1,-s0]}
  const limits=q.sizes.find(r=>Math.abs(r[0]-d)<.011&&Math.abs(r[1]-pitch)<.006),[from,to]=limits?[limits[2],limits[3]]:[d-1.082532*pitch-.02,d-pitch+.06]
  let best=null,why=null
  // The nearest reason why there is no grip.
  const rank=['size','aside','reach','plain'],blame=(host,x)=>{if(!why||rank.indexOf(x.kind)<rank.indexOf(why.kind)||x.kind===why.kind&&(x.by<why.by||x.kind==='plain'&&x.d<why.d))why={...x,host}}
  parts.forEach((h,j)=>{
   if(j===i)return
   const holes=[]
   for(const r of h.round){
    if(r.external||Math.abs(dot(r.axis,u))<.9999)continue
    const v=r.c.map((x,k)=>x-shank.c[k]),t=dot(v,u)
    const aside=Math.hypot(...v.map((x,k)=>x-t*u[k])),way=dot(r.axis,u)>0?r.run:[-r.run[1],-r.run[0]],a=t+way[0],b=t+way[1]
    if(aside>d*.4)continue
    const fits=r.thread?Math.abs(r.thread.d-d)<.011&&Math.abs(r.thread.pitch-pitch)<.011:r.d>=from&&r.d<=to,meets=Math.min(b,s1)-Math.max(a,s0)>.02
    if(aside>Math.max(q.axis,.1)){if(fits&&meets)blame(j,{kind:'aside',by:aside});continue}
    if(!fits){if(meets)blame(j,r.thread?{kind:'size',d:r.thread.d,pitch:r.thread.pitch,by:0}:{kind:'plain',d:r.d,by:0})}
    else if(!meets&&a>=s1-.02&&a-s1<3*d)blame(j,{kind:'reach',by:Math.max(0,a-s1)})
    holes.push({lo:a,hi:b,all:t+r.whole,d:r.d,fits})
   }
   const right=holes.filter(x=>x.fits).sort((a,b)=>a.lo-b.lo),chain=[]
   // Pieces of one thread, a groove between them does not count.
   for(const x of right){const last=chain.at(-1);if(last&&x.lo<last.hi+1e-3)last.hi=Math.max(last.hi,x.hi);else chain.push({...x})}
   const met=chain.map(x=>[Math.max(x.lo,s0),Math.min(x.hi,s1)]).filter(([a,b])=>b-a>.02);if(!met.length)return
   const grip=met.reduce((s,[a,b])=>s+b-a,0)
   if(!best||grip>best.grip)best={host:j,grip,met,chain,holes}
  })
  const box=[];for(const t of [lo,hi])for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])box.push([x,y,z].map((s,k)=>shank.c[k]+u[k]*t+s*d))
  const point=t=>shank.c.map((v,k)=>v+u[k]*t)
  if(!best)return out.push({part:i,host:why?.host??-1,why:why||{},d,length:own.length,at:[point((s0+s1)/2),point(hi)],box})
  const first=best.met[0][0],end=Math.max(...best.chain.map(x=>x.hi)),norm=q.grip[best.host]*d
  // A little aside of the axis: the tip of the drill has its corner there.
  const side=Math.abs(u[0])<.8?[0,u[2],-u[1]]:[-u[2],0,u[0]],long=Math.hypot(...side),o=point(first+.01).map((v,k)=>v+side[k]/long*d*.15)
  const bottom=wide?first+.01+wall(parts[best.host],o,u):Infinity
  // After the thread the hole goes on narrow: the screw cannot be driven there either.
  const narrow=wide&&best.holes.some(x=>x.d<d-.3*pitch&&x.lo<end+.3&&x.all>end+.05),limit=Math.min(bottom,narrow?end+(s1<hi?hi-s1:0):Infinity)
  out.push({part:i,host:best.host,d,length:own.length,grip:best.grip,norm,over:Math.max(0,hi-limit),stop:bottom<=limit?'bottom':'thread',room:limit-hi,most:best.chain.reduce((s,x)=>s+Math.max(0,x.hi-Math.max(x.lo,s0)),0),at:[point(first),point(best.met.at(-1)[1])],box})
 })
 // A threaded hole with nothing round of its size in it. КОМПАС does not name the thread of every copy of an array: a hole of the same part and size counts too.
 parts.forEach((p,i)=>{
  if(p.screw)return
  const named=p.round.filter(r=>!r.external&&r.thread)
  if(!named.length)return
  const seen=[]
  for(const r of p.round){
   if(r.external)continue
   const thread=r.thread||named.find(n=>Math.abs(n.d-r.d)<.006&&Math.abs(n.whole-r.whole)<.06)?.thread;if(!thread)continue
   // Two pieces on one axis are one hole.
   const off=(a,b,u)=>{const v=a.map((x,k)=>x-b[k]),t=dot(v,u);return [Math.hypot(...v.map((x,k)=>x-t*u[k])),Math.abs(t)]}
   if(seen.some(o=>Math.abs(dot(o.axis,r.axis))>.9999&&off(r.c,o.c,r.axis)[0]<.05&&off(r.c,o.c,r.axis)[1]<o.whole+r.whole+3*thread.d))continue
   const filled=parts.some((h,j)=>j!==i&&h.round.some(s=>{
    if(!s.external||s.d<thread.d-1.2*thread.pitch||s.d>thread.d*1.6||Math.abs(dot(s.axis,r.axis))<.9999)return false
    const [aside,along]=off(s.c,r.c,r.axis);return aside<.3*thread.d&&along<s.whole+r.whole-.05
   }))
   seen.push(r)
   if(filled)continue
   const point=t=>r.c.map((v,k)=>v+r.axis[k]*t),box=[];for(const t of [-r.whole,r.whole])for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])box.push(point(t).map((v,k)=>v+[x,y,z][k]*thread.d))
   out.push({part:i,empty:true,d:thread.d,pitch:thread.pitch,length:2*r.whole,at:[point(-r.whole),point(r.whole)],box})
  }
 })
 return out
}
const screwLengths200=[2,2.5,3,4,5,6,8,10,12,14,16,18,20,22,25,28,30,35,40,45,50,55,60,65,70,75,80,90,100]
/** What is wrong with a screw: {bad: '', 'over', 'short' or 'none', text, tip: what to do}. */
function solidScrewSay200(s){
 const mm=n=>n.toLocaleString('ru',{maximumFractionDigits:1}),L=s.length
 if(s.why){
  const w=s.why,text=n=>String(+n.toFixed(2)).replace('.',',')
  return {bad:'none',tip:'',text:w.kind==='size'?'в детали другая резьба: М'+text(w.d)+' × '+text(w.pitch):w.kind==='aside'?'сдвинут от оси резьбы на '+text(w.by)+' мм':w.kind==='reach'?'не достаёт до резьбы'+(w.by>.05?', не хватает '+text(w.by)+' мм':''):w.kind==='plain'?'гладкое отверстие Ø'+text(w.d)+', без резьбы':'напротив нет отверстия'}
 }
 const lack=s.norm-s.grip,grip='зацепление '+mm(s.grip)+' мм из '+mm(s.norm)
 if(s.over>.05){
  const fit=L&&[...screwLengths200].reverse().find(x=>x<=L-s.over+.01&&s.grip-Math.max(0,L-x-s.over)>=s.norm-.05)
  return {bad:'over',text:(s.stop==='bottom'?'упирается в дно, лишние ':'длиннее резьбы на ')+mm(Math.max(.1,s.over))+' мм',tip:fit?'подойдёт длина '+mm(fit):''}
 }
 if(lack>.05){
  // A longer one helps only while the thread goes on and there is place for it.
  const fit=L&&s.most>=s.norm-.05&&screwLengths200.find(x=>x>=L+lack-.05)
  return {bad:'short',text:grip,tip:s.most<s.norm-.05?'резьба в детали короче, длинный винт не поможет':fit&&fit-L<=s.room+.01?'подойдёт длина '+mm(fit):'длиннее не войдёт'}
 }
 return {bad:'',text:grip,tip:''}
}
/** The norm of the grip by the material of the part, in diameters. */
function solidGrip200(mat,grip){
 const m=String(mat||'').toLowerCase()
 if(/пласт|abs|полиамид|па6|pla|petg|капрол|фторопл|поликарб|полиэт|пвх|каучук|резин|текстолит|оргст/.test(m))return grip[2]
 return /стал|чугун|титан|вт\d|бронз|латун|лс\d|л\d\d|steel|brass|\d+х\d/.test(m)?grip[0]:grip[1]
}
const TOOLS200={
 torx:{1.6:5,2:6,2.5:8,3:10,3.5:15,4:20,5:25,6:30,8:45,10:50,12:55,14:60,16:70,20:90},
 cap:{1.6:1.5,2:1.5,2.5:2,3:2.5,4:3,5:4,6:5,8:6,10:8,12:10,14:12,16:14,20:17,24:19},
 sunk:{3:2,4:2.5,5:3,6:4,8:5,10:6,12:8,14:10,16:10,20:12},
 round:{3:2,4:2.5,5:3,6:4,8:5,10:6,12:8,16:10},
 set:{1.6:.7,2:.9,2.5:1.3,3:1.5,4:2,5:2.5,6:3,8:4,10:5,12:6,16:8,20:10},
 cross:{1.6:0,2:0,2.5:1,3:1,3.5:2,4:2,5:2,6:3,8:4,10:4},
 slot:{1.6:.4,2:.5,2.5:.6,3:.8,3.5:1,4:1.2,5:1.2,6:1.6,8:2,10:2.5},
 hex:{1.6:3.2,2:4,2.5:5,3:5.5,4:7,5:8,6:10,8:13,10:16,12:18,14:21,16:24,18:27,20:30,24:36}}
/** The tool of a fastener by its name: {title, d, note}, title null: the drive is not told; null: not a fastener. */
function solidTool200(name,set){
 const low=String(name||'').toLowerCase(),std=(...list)=>list.some(n=>new RegExp('(?<![\\d.,])'+n+'(?![\\d])').test(low)),din=(...list)=>list.some(n=>new RegExp('din\\s*'+n+'(?!\\d)').test(low))
 const text=n=>String(n).replace('.',','),size=words=>clashRead200(name,{...set,words}).d
 if(/втулк|вставк|insert/.test(low)&&/резьб|insert/.test(low)){const d=size(['втулк','вставк','insert']);return d?{title:'Оправка для резьбовых втулок М'+text(d),d}:null}
 const nut=/гайк|(?<![a-z])nut(?![a-z])/.test(low),d=size(nut?['гайк','nut']:set.words)
 if(!nut&&!clashRead200(name,set).screw)return null
 const give=(kind,title,note)=>{const n=TOOLS200[kind][d];return n==null?{title:null,d}:{title:title(text(n)),d,note}}
 if(!d)return {title:null}
 if(nut)return give('hex',n=>'Ключ или головка '+n)
 if(/torx|звездооб|hexalob|(?<![a-zа-яё])(tx|тх)(?![a-zа-яё])/.test(low)||std(14579,14580,14581,14583,14584))return give('torx',n=>'Бита TX '+n,d===8?'у части винтов М8 — TX 40, проверьте':'')
 const hollow=/шестигранн\S* углубл|hexagon socket|socket head/.test(low),flush=/установочн|set screw/.test(low)
 if(std(4026,4027,4028,4029,8878,11074,11075)||din(913,914,915,916)||flush&&hollow)return give('set',n=>'Шестигранник '+n)
 if(std(10642)||din(7991)||hollow&&/потайн|countersunk/.test(low))return give('sunk',n=>'Шестигранник '+n)
 if(std(7380,'7380-1','7380-2')||hollow&&/полукругл|button/.test(low))return give('round',n=>'Шестигранник '+n)
 if(std(4762,11738)||din(912)||hollow)return give('cap',n=>'Шестигранник '+n)
 if(std(7045,7046,7047)||din(7985,965,966)||/крест|phillips|pozi/.test(low))return give('cross',n=>'Бита '+(/pozi|(?<![a-zа-яё])pz|-\s*z(?![a-zа-яё])/.test(low)?'PZ ':'PH ')+n)
 if(std(1207,1580,2009,2010,1491,17473,17475,1476,1477,1478,1479)||din(84,85,963,964)||/прям\S* шлиц|slotted/.test(low))return give('slot',n=>'Плоская отвёртка, шлиц '+n)
 if(/болт|bolt/.test(low)||std(4014,4017,7798,7805)||din(931,933))return give('hex',n=>'Ключ или головка '+n)
 return {title:null,d}
}
/** What is to be bought for the rows below root: [{name, count}]. The same fastener written in another way is one line. */
function solidFasteners200(root,rows,set){
 const by=new Map(),many=solidMany200(root,rows)
 for(const r of rows){
  if(!r||r===root||r.a)continue
  const name=solidName200(r),n=many(r);if(!n||!solidTool200(name,set)&&!/(?<![а-яё])(шайб|штифт|гайк|заклёпк|заклепк|шплинт)|washer|rivet/i.test(name))continue
  const key=name.toLowerCase().replace(/[,]/g,'.').replace(/[хx×]/g,'x').replace(/м(?=\d)/g,'m').replace(/[аa](?=\d-\d|\d$)/g,'a').replace(/т/g,'t').replace(/[\s-]/g,'')
  const one=by.get(key)||{name:name.replace(/\s+/g,' ').trim(),count:0};one.count+=n;by.set(key,one)
 }
 return [...by.values()].sort((a,b)=>a.name.localeCompare(b.name,'ru',{numeric:true}))
}
/** How many of a row the assembly root has, 0: it is excluded or lies elsewhere. */
function solidMany200(root,rows){
 const counts=new Map([[root.id,1]])
 return function many(r){
  if(!counts.has(r.id)){counts.set(r.id,0);const p=r.excluded||r.parent==null?null:rows[r.parent];counts.set(r.id,p?many(p)*(Number(r.qty)||1):0)}
  return counts.get(r.id)
 }
}
/** The tools of the rows below root: [{title, note, count, sizes, ids}], the ones without a tool come last. */
function solidTools200(root,rows,set){
 const found=new Map(),many=solidMany200(root,rows)
 for(const r of rows){
  if(!r||r===root||r.a)continue
  const name=solidName200(r),n=many(r),t=n&&solidTool200(name,set);if(!t)continue
  const key=t.title||'',one=found.get(key)||{title:t.title,note:t.note,count:0,sizes:new Set(),names:new Set(),ids:[]}
  found.set(key,one);one.count+=n;one.ids.push(r.id);one.names.add(name);if(t.d)one.sizes.add(t.d);if(t.note)one.note=t.note
 }
 return [...found.values()].map(t=>({...t,sizes:[...t.sizes].sort((a,b)=>a-b),names:[...t.names]})).sort((a,b)=>!a.title-!b.title||String(a.title).localeCompare(String(b.title),'ru',{numeric:true}))
}
/** The tab. view: {mesh(), row(), hidden(), focus(places), inspect(place or null)} of the preview. */
function solidScrews200(tabs,view){
 const panel=document.createElement('section');panel.className='clash200 screws200'
 panel.innerHTML='<label>Зацепление и длина<button type="button" data-set title="Сколько диаметров считать достаточным">Норма…</button></label><output></output><nav hidden><button type="button" data-step="-1" title="Предыдущий винт" aria-label="Предыдущий винт">‹</button><span></span><button type="button" data-step="1" title="Следующий винт" aria-label="Следующий винт">›</button></nav><div></div>'
 const tab=tabs.add('Винты','Хватает ли длины винтов и какой нужен инструмент',panel,on=>{if(on){if(!state)run()}else unchoose()})
 const out=panel.querySelector('output'),nav=panel.querySelector('nav'),list=panel.querySelector('div')
 let model=null,worker=null,state='',found=null,lines=[],tools=[],buys=[],chosen=null,total='',fine=false,wide=false
 const spare=()=>{const n=Number(look.fastSpare200??10);return n>=0&&n<=200?n:10},need=n=>Math.ceil(n*(1+spare()/100)-1e-9)
 const row=i=>data[model.groups[i][1].at(-1)],name=i=>solidName200(row(i))
 const stop=()=>{worker?.terminate();worker=null}
 function paint(){
  for(const x of list.querySelectorAll('[data-key]'))x.setAttribute('aria-pressed',String(x.dataset.key===chosen?.key))
  const n=chosen?.line?.all.length||0
  nav.hidden=n<2;if(n>1)nav.children[1].textContent='Место '+(chosen.at+1)+' из '+n
 }
 function unchoose(){
  if(!chosen)return
  const near=!!chosen.line;chosen=null
  if(near)view.inspect(null)
  view.focus(null);paint()
 }
 function go(k,at=0){
  const line=lines[k],s=line.all[at],flat=v=>v.map(x=>x/model.mmPerUnit),length=s.grip??0
  chosen={key:'s'+k,line,at};paint()
  const pair=s.empty||s.host<0?[s.part]:[s.part,s.host]
  view.focus(pair)
  view.inspect({title:s.empty?'Пустая резьба':'Винт в резьбе',a:s.part,b:pair.at(-1),depth:length||Math.hypot(...s.at[1].map((v,j)=>v-s.at[0][j])),points:s.box.flatMap(flat),most:{at:flat(s.at[0]),to:flat(s.at[1])}})
 }
 function show(){
  const gone=new Set(view.hidden()),by=new Map(),wrong=found.filter(s=>s.wrong&&!gone.has(s.part)).length
  for(const s of found){
   if(s.wrong||gone.has(s.part))continue
   const size=n=>String(+n.toFixed(2)).replace('.',','),say=s.empty?{bad:'empty',text:'М'+size(s.d)+' × '+size(s.pitch)+', глубина '+s.length.toLocaleString('ru',{maximumFractionDigits:1})+' мм',tip:''}:solidScrewSay200(s),host=s.empty||s.host<0?'':name(s.host),key=[say.bad,name(s.part),host,say.text,say.tip].join('|'),one=by.get(key)
   if(one)one.all.push(s);else by.set(key,{...say,name:name(s.part),host,all:[s]})
  }
  const order=['over','short','none','empty',''],sum=l=>l.reduce((n,x)=>n+x.all.length,0)
  lines=[...by.values()].sort((a,b)=>order.indexOf(a.bad)-order.indexOf(b.bad)||a.host.localeCompare(b.host,'ru')||a.name.localeCompare(b.name,'ru',{numeric:true}))
  const kind=b=>lines.filter(l=>l.bad===b),empty=sum(kind('empty')),checked=sum(lines)-empty,bad=sum(kind('over'))+sum(kind('short'))+sum(kind('none'))
  tab.count(bad);chosen=null
  out.textContent=total=(checked?'Проверено винтов: '+checked+(bad?', с замечаниями: '+bad:', замечаний нет'):'Винтов с размером в названии нет')+(empty?'. Пустых резьб: '+empty:'')+(wrong?'. Не проверено: '+wrong+', на картинке у них другой размер, чем в названии':'')+(model.runs?'':'. Длина резьбы взята по всей поверхности: точнее будет после «Обновить»')
  const line=l=>{const k=lines.indexOf(l),m=l.all.length;return '<div><button type="button" data-key="s'+k+'" aria-pressed="false" title="Приблизить и разрезать по винту"><span>'+esc(l.name)+'</span>'+(m>1?'<i>× '+m+'</i>':'')+'<small>'+esc([l.host,l.text].filter(Boolean).join(' · '))+(l.tip?'<br>'+esc(l.tip):'')+'</small></button></div>'}
  const part=(b,title)=>{const l=kind(b);return l.length?'<div class="head200"><b>'+title+'</b><i>'+sum(l)+'</i></div>'+l.map(line).join(''):''}
  const good=kind('')
  tools=solidTools200(view.row(),data,clashSet200());buys=solidFasteners200(view.row(),data,clashSet200())
  const kit=tools.map((t,k)=>'<div><button type="button" data-key="t'+k+'" aria-pressed="false" title="'+esc(t.names.join('\n'))+'"><span>'+esc(t.title||'Шлиц не узнан по названию')+'</span><i>× '+t.count+'</i><small>'+esc([t.sizes.map(d=>'М'+String(d).replace('.',',')).join(', '),t.note].filter(Boolean).join(' · '))+'</small></button></div>').join('')
  list.innerHTML=part('over','Слишком длинные')+part('short','Мало зацепления')+part('none','Не держится в резьбе')+part('empty','Пустые резьбовые отверстия')
   +(good.length?'<div class="head200"><button type="button" data-fine aria-expanded="'+fine+'"><span>В норме</span><i>'+sum(good)+'</i></button></div>'+(fine?good.map(line).join(''):''):'')
   +(kit?'<div class="head200 kit200"><b>Инструмент на сборку</b><button type="button" data-copy="kit" title="Список вставится в Excel столбцами">Копировать</button></div>'+kit:'')
   +(buys.length?'<div class="head200 kit200"><button type="button" data-wide aria-expanded="'+wide+'"><span>Ведомость крепежа</span><i>'+buys.reduce((n,x)=>n+x.count,0)+'</i></button><label title="Запас на потери">+ <input type="number" min="0" max="200" step="5" value="'+spare()+'" aria-label="Запас, %"> %</label><button type="button" data-copy="buy" title="Список вставится в Excel столбцами">Копировать</button></div>'+(wide?buys.map(b=>'<div class="buy200"><span>'+esc(b.name)+'</span><b>'+need(b.count)+'</b><small>нужно '+b.count+'</small></div>').join(''):''):'')
  paint()
 }
 function forget(){stop();unchoose();state='';found=null;lines=[];tools=[];buys=[];list.innerHTML='';out.textContent='';nav.hidden=true;tab.count(0)}
 function run(){
  forget()
  const mesh=view.mesh();if(!mesh||!model)return
  state='busy';out.textContent='Считаю…'
  const set=clashSet200(),fail=text=>{state='failed';out.textContent='Не посчитано: '+text}
  const q={pos:mesh.vertices,order:mesh.indices,faces:model.faces,groups:model.groups.map(g=>[g[0]]),holes:model.holes||{},threads:model.threads||{},unit:model.mmPerUnit,origin:model.origin,sizes:set.sizes,axis:set.axis
   ,screws:model.groups.map((g,i)=>{const r=clashRead200(name(i),set);return r.d?{d:r.d,pitch:r.pitch,length:r.length}:null}),grip:model.groups.map((g,i)=>solidGrip200(row(i)?.mat,set.grip))}
  const url=URL.createObjectURL(new Blob([solidScrewWork200.toString()+';onmessage=e=>{try{postMessage({found:solidScrewWork200(e.data)})}catch(x){postMessage({error:String(x.message||x)})}}'],{type:'text/javascript'}))
  const own=worker=new Worker(url);URL.revokeObjectURL(url)
  own.onmessage=e=>{if(own!==worker)return;stop();if(e.data.error)return fail(e.data.error);state='done';found=e.data.found;show()}
  own.onerror=e=>{if(own===worker){stop();fail(e.message||'ошибка расчёта')}}
  own.postMessage(q)
 }
 panel.addEventListener('click',async e=>{
  e.stopPropagation()
  if(e.target.closest('[data-set]')){e.preventDefault();return clashSettings200('grip')}
  if(e.target.closest('[data-fine]')){const at=list.scrollTop;fine=!fine;unchoose();show();list.scrollTop=at;return}
  if(e.target.closest('[data-wide]')){const at=list.scrollTop;wide=!wide;unchoose();show();list.scrollTop=at;return}
  if(e.target.closest('[data-copy=buy]')){
   const text=['Крепёж\tНужно\tКупить с запасом '+spare()+' %',...buys.map(b=>[b.name,b.count,need(b.count)].join('\t'))].join('\n')
   out.textContent=await copyText111(text)?'Ведомость крепежа скопирована':'Не удалось скопировать';return
  }
  if(e.target.closest('[data-copy]')){
   const text=['Инструмент\tКоличество крепежа\tРазмеры\tКрепёж',...tools.map(t=>[t.title||'Шлиц не узнан',t.count,t.sizes.map(d=>'М'+String(d).replace('.',',')).join(', '),t.names.join('; ')].join('\t'))].join('\n')
   out.textContent=await copyText111(text)?'Список инструмента скопирован':'Не удалось скопировать';return
  }
  const step=+e.target.closest('[data-step]')?.dataset.step
  if(step&&chosen?.line){const n=chosen.line.all.length;return go(+chosen.key.slice(1),(chosen.at+step+n)%n)}
  const key=e.target.closest('[data-key]')?.dataset.key;if(!key)return
  out.textContent=total
  if(key===chosen?.key)return unchoose()
  if(key[0]==='s')return go(+key.slice(1))
  unchoose()
  const ids=new Set(tools[+key.slice(1)].ids),places=model.groups.flatMap((g,i)=>ids.has(g[1].at(-1))?[i]:[])
  if(places.length){chosen={key};view.focus(places);paint()}
  else out.textContent='На картинке этого крепежа нет'
 })
 list.addEventListener('change',e=>{if(!e.target.matches('.kit200 input'))return;look.fastSpare200=Math.max(0,Math.min(200,Math.round(Number(e.target.value)||0)));savePrefs();const at=list.scrollTop;show();list.scrollTop=at})
 window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!chosen||!panel.offsetParent||document.querySelector('dialog[open]')||e.target.closest?.('input:not([type=range]),textarea,select'))return
  e.preventDefault();e.stopImmediatePropagation();unchoose()
 },true)
 window.addEventListener('clashSet200',()=>{if(model){if(tab.on)run();else forget()}})
 return {
  leave(){if(chosen?.line)unchoose()},
  eye(){if(found){unchoose();show()}},
  set(next){
   const on=tab.on;forget();model=next?.groups?.length>1?next:null;tab.show(!!model)
   if(on&&model)run()
  }
 }
}
