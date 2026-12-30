// «Пересечения» of «Объём» (99-solid-preview.js): where one component of the assembly goes into the material of another. Red dots over the model, a list of
// the pairs. It works on the mesh that is already in the page, in a worker, so КОМПАС is not asked.
// - A point of a surface counts when it lies inside the other component deeper than the tolerance (look.clash200, mm).
// - A thread: КОМПАС models the hole by its inner diameter and the screw by the nominal one, so they always overlap. Inside the thread this is right
//   when the diameter and the pitch are the same. A screw longer than the thread or of another size stays red.
//   КОМПАС does not name the thread of every copy of an array, and bought parts have plain holes for tapping: a hole without a thread is taken for a
//   threaded one when its diameter is from the inner one of the screw's thread to the drill for it (d - pitch, M8: 6.8). The table of the settings goes first.
// - A threaded insert («Втулка резьбовая») is pressed in: its knurl is up to .3 mm a side larger than the plain hole. Deeper than that stays red.
// - A screw by its name («Винт … М2,5 x 5»): its shank has a thread of this size also when КОМПАС did not name one (pictures kept before 1.15.49).
//   A picture may hold a screw of another size than its name says (all lengths and sizes of a library are one file): such a screw is not checked.
// The forms of the names, the words, the holes for every thread and the inserts are the user's to change (99-clash-set200.js): look.clashSet200 keeps
// only the sections that differ from clashFirst200.
const clashPitch200={1:.25,1.2:.25,1.4:.3,1.6:.35,2:.4,2.5:.45,3:.5,3.5:.6,4:.7,5:.8,6:1,7:1,8:1.25,10:1.5,12:1.75,14:2,16:2,18:2.5,20:2.5,22:2.5,24:3,27:3,30:3.5,36:4}
// sizes: the thread, its pitch, the plain hole for it from and to. The first row of a size gives the pitch when the name does not.
const clashFirst200={names:['М{d}x{P}x{L}','М{d}x{L}','М{d}_{L}','М{d}-{L}','М{d}'],words:['винт','болт','шпильк','screw','bolt'],
 sizes:Object.entries(clashPitch200).map(([d,p])=>[+d,p,+(d-1.082532*p-.02).toFixed(2),+(d-p+.06).toFixed(2)]).sort((x,y)=>x[0]-y[0]),
 inserts:['втулк','вставк','закладн','insert'],press:.3,axis:.1,
 // How many diameters a screw must hold in hard metal, light metal, plastic (99-solid-screws200.js).
 grip:[1,1.5,2]}
/** A form of a name as an expression: {d} the size, {P} the pitch, {L} the length. М and x are found in both alphabets. null: there is no {d}. */
function clashForm200(form){
 const keys=[],text=form.trim(),letter=c=>/[A-Za-zА-Яа-яЁё]/.test(c)
 const body=text.replace(/\{([dpl])\}|\s+|[^]/gi,(t,key)=>{
  if(key){keys.push(key.toLowerCase());return '(\\d+(?:[.,]\\d+)?)'}
  return /[MМ]/i.test(t)?'[MМ]\\s?':/[xх×*]/i.test(t)?'\\s*[xх×*]\\s*':/\s/.test(t)?'\\s*':letter(t)||/\d/.test(t)?t:'\\'+t
 })
 if(!keys.includes('d')||new Set(keys).size<keys.length)return null
 return {re:new RegExp((letter(text[0])?'(?:^|[^A-Za-zА-Яа-яЁё])':'(?:^|[^\\d.,])')+body+'(?!\\d|[.,]\\d)','i'),keys,cross:/[xх×*]\s*\{l\}/i.test(text)}
}
/** What a name says: {insert, screw, d, pitch, length}; unknown: the size that is not in the table. A number after «x» that is not above the coarse
 *  pitch is the pitch, otherwise the length. */
function clashRead200(name,set){
 const low=String(name).toLowerCase(),has=list=>list.some(w=>low.includes(w.toLowerCase())),insert=has(set.inserts)
 if(!has(set.words))return {insert,screw:false}
 let unknown
 for(const form of set.names){
  const f=clashForm200(form),m=f?.re.exec(name)
  if(!m)continue
  const got={};f.keys.forEach((k,i)=>{got[k]=+m[i+1].replace(',','.')})
  const rows=set.sizes.filter(r=>Math.abs(r[0]-got.d)<.001)
  if(!rows.length){unknown??=got.d;continue}
  const coarse=Math.max(...rows.map(r=>r[1]));let {p:pitch,l:length}=got
  if(pitch!=null&&!(pitch>0&&pitch<=coarse))continue
  if(pitch==null&&f.cross&&length>0&&length<=coarse){pitch=length;length=undefined}
  return {insert,screw:true,d:got.d,pitch:pitch||rows[0][1],length}
 }
 return {insert,screw:true,unknown}
}
const clashScrew200=(name,set=clashFirst200)=>{const r=clashRead200(name,set);return r.d?{d:r.d,pitch:r.pitch}:null}
const clashTol200=()=>{const n=Number(look.clash200);return n>=.01&&n<=5?n:.1}
const clashSet200=()=>({...clashFirst200,...look.clashSet200})
/** Runs in the worker: only its argument, nothing of the page. */
function clashWork200(q,say){
 const {pos,order,faces,groups,unit,origin,tol}=q,count=pos.length/3
 // A turn by no round angle: no wall is parallel to the ray of the inside test.
 const R=(()=>{const [a,b,c]=[.4371,.7193,.2917],[x,y,z]=[a,b,c].map(Math.cos),[u,v,w]=[a,b,c].map(Math.sin);return [y*z,u*v*z-x*w,x*v*z+u*w,y*w,u*v*w+x*z,x*v*w-u*z,-v,u*y,x*y]})()
 const P=new Float32Array(pos.length),T=new Float32Array(pos.length)
 for(let i=0;i<pos.length;i+=3){
  const x=P[i]=pos[i]*unit,y=P[i+1]=pos[i+1]*unit,z=P[i+2]=pos[i+2]*unit
  T[i]=R[0]*x+R[1]*y+R[2]*z;T[i+1]=R[3]*x+R[4]*y+R[5]*z;T[i+2]=R[6]*x+R[7]*y+R[8]*z
 }
 const near=Math.max(tol,q.axis??.1),press=q.press??.3
 const limits=t=>{const r=q.sizes?.find(r=>Math.abs(r[0]-t.d)<.011&&Math.abs(r[1]-t.pitch)<.006);return r?[r[2],r[3]]:[t.d-1.082532*t.pitch-.02,t.d-t.pitch+.06]}
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
 // The parts: their triangles, box and round surfaces.
 const parts=[];let face=0,index=0,vertex=0
 for(const [size] of groups){
  const p={from:index,to:0,lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9],round:[],insert:!!q.inserts?.[parts.length]}
  for(let i=vertex*3;i<(vertex+size)*3;i++){const j=i%3;if(P[i]<p.lo[j])p.lo[j]=P[i];if(P[i]>p.hi[j])p.hi[j]=P[i]}
  vertex+=size
  for(let left=size;left>0;face++){
   left-=faces[face][1];index+=faces[face][2]
   const h=q.holes[face]
   if(!h)continue
   const m=/(Внутренняя|Наружная) резьба · Ø([\d,.]+) мм · шаг ([\d,.]+)/.exec(q.threads[face]||''),num=s=>+s.replace(',','.')
   p.round.push({c:minus(h.center,origin),axis:h.axis,half:h.length/2,d:h.d,external:h.external,thread:m&&{inside:m[1]==='Внутренняя',d:num(m[2]),pitch:num(m[3])}})
  }
  const screw=q.screws?.[parts.length],shanks=screw?p.round.filter(s=>s.external):[]
  if(shanks.length){
   const named=shanks.filter(s=>s.thread)
   p.wrong=named.length?named.every(s=>Math.abs(s.thread.d-screw.d)>.2):Math.min(...shanks.map(s=>s.d))>screw.d+.2
   if(p.wrong)(q.wrong??=[]).push(parts.length)
   else if(!named.length)for(const s of shanks)if(Math.abs(s.d-screw.d)<.03)s.thread={inside:false,...screw}
  }
  p.to=index;parts.push(p)
 }
 // Cells over the turned plan of a part: the triangles whose plan with the margin of the tolerance touches the cell.
 function cells(p){
  if(p.grid)return p.grid
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9
  for(let k=p.from;k<p.to;k++){const i=order[k]*3;x0=Math.min(x0,T[i]);x1=Math.max(x1,T[i]);y0=Math.min(y0,T[i+1]);y1=Math.max(y1,T[i+1])}
  x0-=tol;y0-=tol;x1+=tol;y1+=tol
  const n=Math.max(4,Math.min(200,Math.ceil(Math.sqrt((p.to-p.from)/3)))),sx=n/(x1-x0),sy=n/(y1-y0),start=new Uint32Array(n*n+1)
  const each=fn=>{
   for(let k=p.from;k<p.to;k+=3){
    const a=order[k]*3,b=order[k+1]*3,c=order[k+2]*3
    const u0=Math.floor((Math.min(T[a],T[b],T[c])-tol-x0)*sx),u1=Math.floor((Math.max(T[a],T[b],T[c])+tol-x0)*sx),v0=Math.floor((Math.min(T[a+1],T[b+1],T[c+1])-tol-y0)*sy),v1=Math.floor((Math.max(T[a+1],T[b+1],T[c+1])+tol-y0)*sy)
    for(let v=Math.max(0,v0);v<=Math.min(n-1,v1);v++)for(let u=Math.max(0,u0);u<=Math.min(n-1,u1);u++)fn(v*n+u,k)
   }
  }
  each(c=>start[c+1]++)
  for(let i=0;i<n*n;i++)start[i+1]+=start[i]
  const list=new Uint32Array(start[n*n]),at=start.slice()
  each((c,k)=>{list[at[c]++]=k})
  return p.grid={x0,y0,n,sx,sy,start,list}
 }
 // Where on the triangle the nearest place was: the parts of its two sides.
 let footV=0,footW=0
 // The square of the distance from a point to a triangle (Ericson, Real-Time Collision Detection, 5.1.5).
 function far(x,y,z,k){
  const a=order[k]*3,b=order[k+1]*3,c=order[k+2]*3
  const ax=T[a],ay=T[a+1],az=T[a+2],bx=T[b]-ax,by=T[b+1]-ay,bz=T[b+2]-az,cx=T[c]-ax,cy=T[c+1]-ay,cz=T[c+2]-az,px=x-ax,py=y-ay,pz=z-az
  const to=(v,w)=>{footV=v;footW=w;return (px-bx*v-cx*w)**2+(py-by*v-cy*w)**2+(pz-bz*v-cz*w)**2}
  const d1=bx*px+by*py+bz*pz,d2=cx*px+cy*py+cz*pz
  if(d1<=0&&d2<=0)return to(0,0)
  const bb=bx*bx+by*by+bz*bz,bc=bx*cx+by*cy+bz*cz,cc=cx*cx+cy*cy+cz*cz,d3=d1-bb,d4=d2-bc
  if(d3>=0&&d4<=d3)return to(1,0)
  const vc=d1*d4-d3*d2
  if(vc<=0&&d1>=0&&d3<=0)return to(d1/(d1-d3),0)
  const d5=d1-bc,d6=d2-cc
  if(d6>=0&&d5<=d6)return to(0,1)
  const vb=d5*d2-d1*d6
  if(vb<=0&&d2>=0&&d6<=0)return to(0,d2/(d2-d6))
  const va=d3*d6-d5*d4
  if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/((d4-d3)+(d5-d6));return to(1-w,w)}
  const s=va+vb+vc
  return s?to(vb/s,vc/s):1e9
 }
 /** Is the point in the material and farther than the tolerance from every surface? Odd both ways: an open surface has no inside. */
 function deep(p,x,y,z){
  const g=cells(p),u=Math.floor((x-g.x0)*g.sx),v=Math.floor((y-g.y0)*g.sy)
  if(u<0||v<0||u>=g.n||v>=g.n)return false
  const c=v*g.n+u;let up=0,down=0
  for(let i=g.start[c];i<g.start[c+1];i++){
   const k=g.list[i],a=order[k]*3,b=order[k+1]*3,e=order[k+2]*3
   const bx=T[b]-T[a],by=T[b+1]-T[a+1],ex=T[e]-T[a],ey=T[e+1]-T[a+1],px=x-T[a],py=y-T[a+1],d=bx*ey-by*ex
   if(!d)continue
   const s=(px*ey-py*ex)/d,t=(bx*py-by*px)/d
   if(s<0||t<0||s+t>1)continue
   if(T[a+2]+s*(T[b+2]-T[a+2])+t*(T[e+2]-T[a+2])>z)up++;else down++
  }
  if(!(up&1&&down&1))return false
  const edge=tol*tol
  for(let i=g.start[c];i<g.start[c+1];i++)if(far(x,y,z,g.list[i])<=edge)return false
  return true
 }
 // The threads of a pair: the places where the overlap is right, and what is wrong with the others.
 function threads(a,b){
  const good=[],notes=new Set()
  for(const [one,two] of [[a,b],[b,a]])for(const t of one.round)if(t.thread?.inside)for(const s of two.round){
   if(!s.external||Math.abs(dot(t.axis,s.axis))<.9998)continue
   const v=minus(s.c,t.c),along=dot(v,t.axis),off=Math.sqrt(Math.max(0,dot(v,v)-along*along))
   if(off>near||Math.abs(along)>=t.half+s.half||s.d<=t.d)continue
   const w=s.thread,same=w?!w.inside&&Math.abs(w.d-t.thread.d)<.011&&Math.abs(w.pitch-t.thread.pitch)<.006:Math.abs(s.d-t.thread.d)<=Math.max(tol,.05)
   if(same)good.push({c:t.c,axis:t.axis,half:t.half+tol,r2:(t.thread.d/2+tol)**2})
   else notes.add('резьба не совпала: отверстие '+size(t.thread)+', стержень '+(w?size(w):'Ø'+text(s.d)))
  }
  for(const [one,two] of [[a,b],[b,a]])for(const s of one.round)if(s.thread&&!s.thread.inside)for(const t of two.round){
   const [least,most]=limits(s.thread)
   if(t.external||t.thread||t.d<least-.0005||t.d>most+.0005||Math.abs(dot(t.axis,s.axis))<.9998)continue
   const v=minus(s.c,t.c),along=dot(v,t.axis)
   if(Math.sqrt(Math.max(0,dot(v,v)-along*along))<=near&&Math.abs(along)<t.half+s.half)good.push({c:t.c,axis:t.axis,half:t.half+tol,r2:(s.thread.d/2+tol)**2})
  }
  for(const [one,two] of [[a,b],[b,a]])if(one.insert)for(const s of one.round)if(s.thread?.inside)for(const t of two.round){
   if(t.external||t.thread||t.d<=s.d||Math.abs(dot(t.axis,s.axis))<.9998)continue
   const v=minus(s.c,t.c),along=dot(v,t.axis)
   if(Math.sqrt(Math.max(0,dot(v,v)-along*along))<=near&&Math.abs(along)<t.half+s.half)good.push({c:t.c,axis:t.axis,half:t.half+tol,r2:(t.d/2+press)**2})
  }
  if(!good.length&&!notes.size)for(const [one,two] of [[a,b],[b,a]])for(const s of one.round)if(s.thread&&!s.thread.inside)for(const t of two.round){
   if(t.external||t.thread||t.d>=s.d||Math.abs(dot(t.axis,s.axis))<.9998)continue
   const v=minus(s.c,t.c),along=dot(v,t.axis)
   if(Math.sqrt(Math.max(0,dot(v,v)-along*along))<=near&&Math.abs(along)<t.half+s.half)notes.add('в отверстии Ø'+text(t.d)+' нет резьбы '+size(s.thread))
  }
  return {good,notes:[...notes]}
 }
 const text=n=>String(+n.toFixed(3)).replace('.',','),size=t=>'M'+text(t.d)+'×'+text(t.pitch)
 function inThread(good,x,y,z){
  for(const g of good){
   const vx=x-g.c[0],vy=y-g.c[1],vz=z-g.c[2],along=vx*g.axis[0]+vy*g.axis[1]+vz*g.axis[2]
   if(Math.abs(along)<=g.half&&vx*vx+vy*vy+vz*vz-along*along<=g.r2)return true
  }
  return false
 }
 // Points over the triangles of one part inside the common box: rows along the longest side, cut by the box.
 function sample(a,b,lo,hi,step,good,out){
  for(let k=a.from;k<a.to;k+=3){
   let i=order[k]*3,j=order[k+1]*3,l=order[k+2]*3,miss=false
   for(let c=0;c<3;c++)if(Math.max(P[i+c],P[j+c],P[l+c])<lo[c]||Math.min(P[i+c],P[j+c],P[l+c])>hi[c]){miss=true;break}
   if(miss)continue
   const long=(m,n)=>Math.hypot(P[m]-P[n],P[m+1]-P[n+1],P[m+2]-P[n+2]);let e=long(i,j),f=long(j,l),g=long(l,i)
   if(f>=e&&f>=g){[i,j,l]=[j,l,i];e=f}else if(g>=e){[i,j,l]=[l,i,j];e=g}
   if(!e)continue
   const u=[P[j]-P[i],P[j+1]-P[i+1],P[j+2]-P[i+2]],w=[P[l]-P[i],P[l+1]-P[i+1],P[l+2]-P[i+2]],t0=dot(u,w)/(e*e),height=Math.sqrt(Math.max(0,dot(w,w)-t0*t0*e*e)),rows=Math.min(4000,Math.max(1,Math.ceil(height/step)))
   for(let r=0;r<rows;r++){
    const t=(r+.5)/rows,sx=P[i]+w[0]*t,sy=P[i+1]+w[1]*t,sz=P[i+2]+w[2]*t,s=[sx,sy,sz],d=u.map(c=>c*(1-t))
    let from=0,to=1
    for(let c=0;c<3&&from<to;c++){
     if(Math.abs(d[c])<1e-9){if(s[c]<lo[c]||s[c]>hi[c])to=-1;continue}
     const m=(lo[c]-s[c])/d[c],n=(hi[c]-s[c])/d[c];from=Math.max(from,Math.min(m,n));to=Math.min(to,Math.max(m,n))
    }
    if(from>=to)continue
    const n=Math.max(1,Math.ceil((to-from)*e*(1-t)/step))
    for(let c=0;c<n;c++){
     const h=from+(to-from)*(c+.5)/n,x=s[0]+d[0]*h,y=s[1]+d[1]*h,z=s[2]+d[2]*h
     if(good.length&&inThread(good,x,y,z))continue
     if(deep(b,R[0]*x+R[1]*y+R[2]*z,R[3]*x+R[4]*y+R[5]*z,R[6]*x+R[7]*y+R[8]*z))out.push(x,y,z)
    }
   }
  }
 }
 const pairs=[],line=parts.map((p,i)=>i).sort((i,j)=>parts[i].lo[0]-parts[j].lo[0])
 for(let i=0;i<line.length;i++)for(let j=i+1;j<line.length;j++){
  const a=parts[line[i]],b=parts[line[j]]
  if(b.lo[0]>a.hi[0]-tol)break
  if(a.wrong||b.wrong)continue
  if([1,2].every(c=>Math.min(a.hi[c],b.hi[c])-Math.max(a.lo[c],b.lo[c])>tol))pairs.push([line[i],line[j]])
 }
 const found=[];let told=0
 pairs.forEach(([i,j],n)=>{
  const a=parts[i],b=parts[j],lo=[0,1,2].map(c=>Math.max(a.lo[c],b.lo[c])),hi=[0,1,2].map(c=>Math.min(a.hi[c],b.hi[c])),d=lo.map((v,c)=>hi[c]-v)
  const step=Math.max(tol,Math.min(...d)/10,Math.sqrt(d[0]*d[1]+d[1]*d[2]+d[2]*d[0])/150),{good,notes}=threads(a,b),out=[]
  sample(a,b,lo,hi,step,good,out);const cut=out.length;sample(b,a,lo,hi,step,good,out)
  if(out.length){
   // How deep: the farthest of some of the points from the surface of the other part.
   let depth=-1,most=null;const total=out.length/3,jump=Math.max(1,Math.floor(total/40)),near=v=>Math.round(v/unit)
   const look=m=>{
    const x=out[m*3],y=out[m*3+1],z=out[m*3+2],p=m*3<cut?b:a,X=R[0]*x+R[1]*y+R[2]*z,Y=R[3]*x+R[4]*y+R[5]*z,Z=R[6]*x+R[7]*y+R[8]*z
    let best=1e9,v0=0,w0=0,k0=p.from
    for(let k=p.from;k<p.to;k+=3){const v=far(X,Y,Z,k);if(v<best){best=v;k0=k;v0=footV;w0=footW}}
    if(best<=depth)return
    depth=best
    const ka=order[k0]*3,kb=order[k0+1]*3,kc=order[k0+2]*3
    most={m,at:[x,y,z].map(near),to:[0,1,2].map(j=>near(P[ka+j]+v0*(P[kb+j]-P[ka+j])+w0*(P[kc+j]-P[ka+j])))}
   }
   for(let m=0;m<total;m+=jump)look(m)
   // Then round the best one, where the deepest place really is.
   if(jump>1){
    const {m}=most,all=[];for(let i=0;i<total;i++)all.push([(out[i*3]-out[m*3])**2+(out[i*3+1]-out[m*3+1])**2+(out[i*3+2]-out[m*3+2])**2,i])
    const close=all.sort((x,y)=>x[0]-y[0]).slice(1,Math.min(total,4*jump)),skip=Math.max(1,Math.floor(close.length/30))
    for(let i=0;i<close.length;i+=skip)look(close[i][1])
   }
   found.push({a:i,b:j,depth:Math.sqrt(depth),most:{at:most.at,to:most.to},notes,good:good.map(g=>({c:g.c.map(v=>v/unit),axis:g.axis,half:g.half/unit,r2:g.r2/unit/unit})),points:Int16Array.from(out,v=>Math.max(-32767,Math.min(32767,Math.round(v/unit))))})
  }
  if(say&&Date.now()-told>300){told=Date.now();say(n+1,pairs.length)}
 })
 return found.sort((x,y)=>y.depth-x.depth)
}
// What has been counted is kept in the browser of the program (IndexedDB): the same picture, names and settings give the same list at once.
const clashStore200=()=>new Promise((done,fail)=>{
 const ask=indexedDB.open('okbspClash200',1)
 ask.onupgradeneeded=()=>ask.result.createObjectStore('found').createIndex('at','at')
 ask.onsuccess=()=>done(ask.result);ask.onerror=()=>fail(ask.error);ask.onblocked=()=>fail(Error('занято'))
})
const clashAsk200=ask=>new Promise((done,fail)=>{ask.onsuccess=()=>done(ask.result);ask.onerror=()=>fail(ask.error)})
/** Everything the list depends on, the way of counting too. */
async function clashKey200(q){
 const {pos,order,...rest}=q,hash=async x=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',x))].map(n=>n.toString(16).padStart(2,'0')).join('')
 return hash(new TextEncoder().encode([await hash(pos),await hash(order),JSON.stringify({...rest,groups:rest.groups.map(g=>g[0])}),clashWork200].join('\n')))
}
async function clashKept200(key){
 try{const db=await clashStore200();try{return await clashAsk200(db.transaction('found').objectStore('found').get(key))}finally{db.close()}}catch{}
}
async function clashKeep200(key,value){
 try{
  const db=await clashStore200()
  try{
   const all=db.transaction('found','readwrite').objectStore('found');all.put({...value,at:Date.now()},key)
   // The latest sixty lists stay.
   const old=await clashAsk200(all.index('at').getAllKeys())
   for(const k of old.slice(0,-60))all.delete(k)
  }finally{db.close()}
 }catch{}
}
/** The pairs by parts: a pair stands once, at the part that meets the most of the others. */
function clashGroups200(pairs){
 const rest=new Set(pairs),out=[]
 while(rest.size){
  const by=new Map()
  for(const f of rest)for(const id of new Set(f.ends)){if(!by.has(id))by.set(id,[]);by.get(id).push(f)}
  const [id,list]=[...by].reduce((best,x)=>x[1].length>best[1].length?x:best)
  out.push({id,list});for(const f of list)rest.delete(f)
 }
 return out
}
/** The tab and the list. view: {mesh(), marks(points, whole), focus(places), hidden(), row(), red(list), inspect(place or null)} of the preview. */
function clashPanel200(host,tabs,view){
 const panel=document.createElement('section')
 panel.className='clash200'
 panel.innerHTML='<label>Допуск <input type="number" min="0.01" max="5" step="0.05" aria-label="Допуск пересечения, мм"> мм<button type="button" data-set title="Как узнавать винты, какие отверстия считать правильными">Настройки…</button></label><output></output><nav hidden><button type="button" data-step="-1" title="Предыдущее место" aria-label="Предыдущее место">‹</button><span></span><button type="button" data-step="1" title="Следующее место" aria-label="Следующее место">›</button></nav><div></div><p hidden><button type="button" data-off aria-pressed="false"></button><button type="button" data-back>Вернуть все</button></p><button type="button" data-kompas hidden title="Выделить выбранные детали в открытой сборке КОМПАСа. Файл не меняется">Показать в КОМПАСе</button>'
 const tab=tabs.add('Пересечения','Показать красным, где детали сборки входят друг в друга',panel,on=>toggle(on))
 const input=panel.querySelector('input'),out=panel.querySelector('output'),list=panel.querySelector('div'),kompas=panel.querySelector('[data-kompas]'),foot=panel.querySelector('p'),offs=foot.firstChild,nav=panel.querySelector('nav')
 // The pairs the user has put out: look.clashOff200 = {project:{'uid|uid':1}}. outs: they stand in the list too, grey.
 let outs=false,reds=[]
 // state: '', 'busy', 'done', 'failed'. chosen: {key: 'i' + a pair or 'g' + a part, list: its pairs, at: which of the places of the pair is cut and shown close}. cutting: a section is open, its red places need the list also without the panel.
 let model=null,worker=null,found=[],groups=[],chosen=null,total='',counted=null,wrong=0,state='',turn=0,cutting=false
 const stop=()=>{worker?.terminate();worker=null}
 const nameOf=id=>{const r=data[id];return r?.name||r?.mark||'Компонент'},name=i=>nameOf(model.groups[i][1].at(-1))
 function paint(){
  const open=tab.on,pair=chosen?.at!=null
  kompas.hidden=!chosen;nav.hidden=!pair||chosen.list[0].all.length<2
  if(!nav.hidden)nav.children[1].textContent='Место '+(chosen.at+1)+' из '+chosen.list[0].all.length
  // One pair is shown cut: its red place is seen on the section, the dots would cover it.
  const all=!open||pair?[]:(chosen?chosen.list:found.filter(f=>!f.off)).flatMap(f=>f.all),points=new Int16Array(all.reduce((s,f)=>s+f.points.length,0))
  let at=0;for(const f of all){points.set(f.points,at);at+=f.points.length}
  // Of the chosen part they are seen also where the section has taken the parts away.
  view.marks(points,!!chosen)
  for(const x of list.querySelectorAll('[data-key]'))x.setAttribute('aria-pressed',String(x.dataset.key===chosen?.key))
 }
 function show(all){
  counted=all
  const out200=new Set(view.hidden()),got=all.filter(f=>!out200.has(f.a)&&!out200.has(f.b))
  // The same two rows meet in several places: one line with the number of places.
  const by=new Map()
  for(const f of got){
   const ends=[f.a,f.b].map(i=>model.groups[i][1].at(-1)),key=[...ends].sort((x,y)=>x-y).join()
   const kept=by.get(key)
   if(kept){kept.all.push(f);for(const n of f.notes)if(!kept.notes.includes(n))kept.notes.push(n)}
   else by.set(key,{...f,ends,notes:[...f.notes],all:[f]})
  }
  const mine=look.clashOff200?.[snapshot.project]||{},pairs=[...by.values()]
  for(const f of pairs){f.key=f.ends.map(id=>data[id]?.uid).sort().join('|');f.off=!!mine[f.key]}
  const lit=pairs.filter(f=>!f.off),dark=pairs.filter(f=>f.off)
  if(!dark.length)outs=false
  groups=clashGroups200([...lit,...(outs?dark:[])]);found=groups.flatMap(g=>g.list);chosen=null
  reds=lit.flatMap(f=>f.all);view.red(reds);tab.count(lit.length)
  foot.hidden=!dark.length;offs.textContent='Скрытые · '+dark.length;offs.setAttribute('aria-pressed',String(outs));foot.lastChild.hidden=!outs
  out.textContent=total=(lit.length?'Найдено: '+lit.length:dark.length?'Остальное скрыто':'Не найдено')+(all.length>got.length?'. Скрытые детали не показаны':'')+(model.cacheInfo?.old?'. Картинка старая, резьбы в ней не прочитаны: нажмите «Обновить»':'')+(wrong?'. Не проверено винтов: '+wrong+', на картинке у них другой размер, чем в названии'+(model.cacheInfo?.old?'':'. Нажмите «Обновить»'):'')
  const eye=(f,what='пересечение')=>{const t=(f.off?'Вернуть ':'Скрыть ')+what;return '<button type="button" class="plain" data-eye title="'+t+'" aria-label="'+t+'">'+icon(f.off?'mHide200':'mEye200')+'</button>'}
  // Two parts of one name stand in the list: their designations tell them, else the assemblies they lie in.
  const label=g=>{
   const twins=groups.filter(x=>nameOf(x.id)===nameOf(g.id));if(twins.length<2)return ''
   const marks=twins.map(x=>data[x.id]?.mark||''),more=new Set(marks).size===marks.length&&data[g.id]?.mark||nameOf(data[g.id]?.parent)
   return '<small>'+esc(more)+'</small>'
  }
  let n=0
  list.innerHTML=groups.map((g,k)=>{g.off=g.list.every(f=>f.off);return '<div class="head200'+(g.off?' off200':'')+'" data-g="'+k+'"><button type="button" data-key="g'+k+'" aria-pressed="false" title="Показать все пересечения этой детали"><span>'+esc(nameOf(g.id))+'</span><i>'+g.list.length+'</i>'+label(g)+'</button>'+eye(g,'все пересечения детали')+'</div>'+g.list.map(f=>{
   const other=f.ends[0]===g.id?f.ends[1]:f.ends[0],m=f.all.length
   return '<div data-i="'+n+'"'+(f.off?' class="off200"':'')+'><button type="button" data-key="i'+n+++'" aria-pressed="false" title="Приблизить и разрезать в самом глубоком месте"><span>'+esc(nameOf(other))+(m>1?' · '+m+' мест'+(m%10>1&&m%10<5&&(m%100<10||m%100>20)?'а':''):'')+'</span><b>'+f.depth.toLocaleString('ru',{maximumFractionDigits:2})+' мм</b>'+(f.notes.length?'<small>'+esc(f.notes.join('; '))+'</small>':'')+'</button>'+eye(f)+'</div>'
  }).join('')}).join('')
  paint()
 }
 /** pairs: to put out or to bring back, null: all of them are brought back. */
 function put(pairs,off){
  const all=look.clashOff200??={},mine=all[snapshot.project]??={}
  if(!pairs)delete all[snapshot.project];else for(const f of pairs)if(off)mine[f.key]=1;else delete mine[f.key]
  if(!Object.keys(mine).length)delete all[snapshot.project]
  savePrefs();unchoose()
  const at=list.scrollTop;show(counted);list.scrollTop=at
 }
 /** One place of the pair number n: close, cut through its deepest point. */
 function go(n,at=0){
  const f=found[n],p=f.all[at]
  chosen={key:'i'+n,list:[f],at};paint();view.focus([p.a,p.b]);view.red(f.off?[...reds,p]:reds);view.inspect(p)
 }
 function unchoose(){
  if(!chosen)return
  const near=chosen.at!=null;chosen=null
  if(near)view.inspect(null)
  view.focus(null);paint()
 }
 function forget(){
  turn++;stop();unchoose()
  found=[];groups=[];reds=[];counted=null;tab.count(0);wrong=0;state='';list.innerHTML='';kompas.hidden=foot.hidden=true;view.marks(null);view.red(null)
 }
 async function run(){
  forget()
  const mesh=view.mesh(),at=turn
  if(!mesh||!model)return
  state='busy';out.textContent='Считаю…'
  const fail=text=>{state='failed';out.textContent='Не посчитано: '+text}
  const set=clashSet200(),names=model.groups.map((g,i)=>name(i))
  const q={pos:mesh.vertices,order:mesh.indices,faces:model.faces,groups:model.groups,holes:model.holes||{},threads:model.threads||{},inserts:names.map(n=>clashRead200(n,set).insert),screws:names.map(n=>clashScrew200(n,set)),sizes:set.sizes,press:set.press,axis:set.axis,unit:model.mmPerUnit,origin:model.origin,tol:clashTol200()}
  let key='',kept
  try{key=await clashKey200(q);kept=await clashKept200(key)}catch{}
  if(at!==turn)return
  if(kept){state='done';wrong=kept.wrong;return show(kept.found)}
  const url=URL.createObjectURL(new Blob([clashWork200.toString()+';onmessage=e=>{try{const found=clashWork200(e.data,(n,all)=>postMessage({n,all}));postMessage({found,wrong:e.data.wrong})}catch(x){postMessage({error:String(x.message||x)})}}'],{type:'text/javascript'}))
  const own=worker=new Worker(url);URL.revokeObjectURL(url)
  own.onmessage=e=>{
   if(own!==worker)return
   if(e.data.n){out.textContent='Считаю… '+e.data.n+' из '+e.data.all;return}
   stop()
   if(e.data.error)return fail(e.data.error)
   state='done';wrong=e.data.wrong?.length||0
   if(key)clashKeep200(key,{found:e.data.found,wrong})
   show(e.data.found)
  }
  own.onerror=e=>{if(own===worker){stop();fail(e.message||'ошибка расчёта')}}
  own.postMessage(q)
 }
 function toggle(on){
  if(on){input.value=clashTol200();if(counted)show(counted);else if(state!=='busy')run()}
  else{unchoose();paint()}
 }
 // The rows of the project repeat for equal parts: the number tells which of the places is meant.
 function place(i){
  const ids=model.groups[i][1],key=String(ids)
  return [ids,model.groups.slice(0,i).filter(g=>String(g[1])===key).length]
 }
 const places=()=>[...new Set(chosen.list.flatMap(f=>f.all).flatMap(f=>[f.a,f.b]))]
 async function show3d(){
  const row=view.row(),own=model
  if(!row||!chosen)return
  kompas.disabled=true;out.textContent='Ищу детали в КОМПАСе…'
  try{
   await request('/showParts200',{project:snapshot.project,file:row.file,uid:row.uid,parts:places().map(place)})
   if(own===model)out.textContent=total+'. Выделено в КОМПАСе'
  }catch(e){if(own===model)out.textContent=e.message}
  finally{kompas.disabled=false}
 }
 panel.addEventListener('click',e=>{
  e.stopPropagation()
  if(e.target.closest('[data-set]')){e.preventDefault();return clashSettings200()}
  if(e.target===kompas)return show3d()
  if(e.target===offs){outs=!outs;unchoose();return show(counted)}
  if(e.target===foot.lastChild)return put(null)
  if(e.target.closest('[data-eye]')){const g=groups[+e.target.closest('[data-g]')?.dataset.g],f=found[+e.target.closest('[data-i]')?.dataset.i];return g?put(g.list,!g.off):put([f],!f.off)}
  const step=+e.target.closest('[data-step]')?.dataset.step
  if(step&&chosen){const n=chosen.list[0].all.length;return go(+chosen.key.slice(1),(chosen.at+step+n)%n)}
  const key=e.target.closest('[data-key]')?.dataset.key
  if(!key)return
  const n=+key.slice(1)
  out.textContent=total
  if(key===chosen?.key)return unchoose()
  if(key[0]==='i')return go(n)
  unchoose()
  const some=groups[n].list.filter(f=>!f.off)
  if(some.length){chosen={key,list:some};paint();view.focus(places())}
 })
 panel.addEventListener('contextmenu',e=>{
  e.stopPropagation()
  const f=found[+(e.target.closest('[data-i]')?.dataset.i??-1)],g=groups[+(e.target.closest('[data-g]')?.dataset.g??-1)]
  if(f)openMenu(e,f.ends.map(id=>solidName200(data[id])).join(' × '),[[f.off?'Вернуть пересечение':'Скрыть пересечение',()=>put([f],!f.off)],null,...[...new Set(f.ends)].map(id=>['Карточка (граф) · '+solidName200(data[id]),()=>showGraph200(data[id])])],null)
  else if(g)openMenu(e,nameOf(g.id),[[g.off?'Вернуть все пересечения детали':'Скрыть все пересечения детали',()=>put(g.list,!g.off)],null,['Карточка объекта (граф)…',()=>showGraph200(data[g.id])]],null)
 })
 window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||chosen?.at==null||!panel.offsetParent||document.querySelector('dialog[open]')||e.target.closest?.('input:not([type=range]),textarea,select')||!host.querySelector('.about200')?.hidden)return
  e.preventDefault();e.stopImmediatePropagation();unchoose()
 },true)
 const again=()=>{if(tab.on||cutting)run();else forget()}
 input.onchange=()=>{
  const n=Math.max(.01,Math.min(5,Number(input.value)||.1))
  input.value=n;look.clash200=n;savePrefs();window.dispatchEvent(new Event('clashSet200'))
 }
 window.addEventListener('clashSet200',()=>{input.value=clashTol200();if(model)again()})
 return {
  /** The eye has put something out or lit it again: nothing is counted anew. */
  eye(){if(!counted)return;unchoose();show(counted)},
  /** The temporary section has been closed by its own button. */
  leave:unchoose,
  /** A section is open or not: the places where two parts are cut one over the other are red in it. */
  cut(on){cutting=on;if(on&&model&&!state)run()},
  /** A new picture: the list of the former one is of no use. The open panel counts again. */
  set(next){
   const on=tab.on
   cutting=false;forget()
   model=next?.groups?.length>1?next:null;tab.show(!!model)
   if(on&&model)run()
  }
 }
}
