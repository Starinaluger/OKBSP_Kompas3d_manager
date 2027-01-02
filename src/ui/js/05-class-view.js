// The measured part beside «Почему этот код»: its faces and edges in isometry, coloured by the found signs (19-class-view.py). A drag turns it,
// a line of the reasons under the pointer lights its surfaces, also those inside. It explains the code and changes nothing.
// WebGL2 draws it: the near surface hides the far one by itself, and a turn sends only a matrix.
const COLOUR200={base:'base',bore:'hole',off:'hole',step:'groove',slot:'groove',end:'groove',tin:'thread',tout:'thread',toff:'thread',skip:'skip'}
const LEGEND200=[['base','Основные поверхности'],['hole','Отверстия'],['groove','Пазы и ступени'],['thread','Резьба'],['skip','Не учтено: фаски, скругления']]
/** The tags a line of «Почему» speaks about. What is said to be absent lights nothing. */
function viewTags200(text){
 const said=String(text||'').toLowerCase().split(/[,;]/).filter(p=>!/(^|\s)(нет|без)(\s|$)/.test(p)).join(','),out=[],add=(...t)=>out.push(...t)
 if(/вне оси|крепёжн/.test(said))add('off','toff')
 else if(/центральн|базов[а-я]* отверст/.test(said))add('bore','tin')
 else if(/отверст/.test(said))add('bore','off','tin','toff')
 if(/паз|шлиц/.test(said))add('slot','end','step')
 if(/ступен|уступ|выступ/.test(said)&&!/центральн/.test(said))add('step','base')
 if(/резьб/.test(said))add(...(/центральн/.test(said)?['tin']:/снаружи/.test(said)?['tout']:['tin','tout','toff']))
 if(/фаск|скругл/.test(said))add('skip')
 if(/контур|углы|плоск|выпукл|вогнут|l\/|тело вращения|снаружи|баз[аы]|изогнут|листа/.test(said)&&!/центральн/.test(said))add('base',...(/снаружи|l\/|тело/.test(said)?['step','tout']:[]))
 return [...new Set(out)]
}
// What the sections take away. cut: up to eight planes, notch: only what lies beyond all of them is gone («Вырез»), else beyond any («Остаток»).
// skip: the plane whose own cut face is being drawn. The same in cutGone200 (99-solid-cuts200.js).
// A wave of a plane (only for the look of a cut lid, the measuring knows nothing of it): x: how high, y: how often, zw: where it begins. The same in cutWave200.
const SWELL200=`highp float swell(highp vec4 w,highp vec3 n,highp vec3 p){if(w.x<=0.)return 0.;highp vec3 u=normalize(cross(n,abs(n.x)>.5?vec3(0,1,0):vec3(1,0,0)));
highp float a=dot(u,p)*w.y+w.z,b=dot(cross(n,u),p)*w.y+w.w;return w.x*(.62*sin(a+b*.35)+.38*sin(b*1.6-a*.4+1.));}`
const cutBasis200=c=>{const [x,y,z]=c,v=Math.abs(x)>.5?[-z,0,x]:[0,z,-y],l=Math.hypot(...v),u=v.map(k=>k/l);return [u,[y*u[2]-z*u[1],z*u[0]-x*u[2],x*u[1]-y*u[0]]]}
const cutWave200=(c,p)=>{const [u,v]=cutBasis200(c),a=(u[0]*p[0]+u[1]*p[1]+u[2]*p[2])*c[5]+c[6],b=(v[0]*p[0]+v[1]*p[1]+v[2]*p[2])*c[5]+c[7];return c[4]*(.62*Math.sin(a+b*.35)+.38*Math.sin(b*1.6-a*.4+1))}
const CUT200=`uniform highp vec4 cut[8],wave[8];uniform int cuts,skip;uniform bool notch;${SWELL200}
bool gone(highp vec3 p){for(int i=0;i<8;i++){if(i>=cuts)break;if(i==skip)continue;bool off=dot(cut[i].xyz,p)-swell(wave[i],cut[i].xyz,p)>cut[i].w;if(off!=notch)return off;}return notch;}`
// `flat` made the driver put a stage of its own between: three times slower on a built-in card. All the corners of a triangle are of one colour anyway.
const FACE200=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in float tag;
uniform mat3 turn;uniform vec4 eye;uniform vec4 look[16];uniform bool only;uniform vec4 selected,paint;out highp vec3 at;out vec3 dir;out vec3 colour;
void main(){vec4 l=look[int(tag)];at=p;vec3 q=turn*p/30000.;dir=turn*n;float id=float(gl_VertexID);
colour=(id>=selected.x&&id<selected.y)||(id>=selected.z&&id<selected.w)?vec3(.20,.83,.95):paint.a>0.?paint.rgb:l.rgb;
gl_Position=only&&l.a<.5?vec4(2.,2.,2.,1.):vec4((q.xy-eye.xy)*eye.zw,-q.z*.9,1.);}`
const SHADE200=`#version 300 es
precision mediump float;in highp vec3 at;in vec3 dir;in vec3 colour;uniform float alpha;out vec4 to;${CUT200}
void main(){if(gone(at))discard;vec3 n=normalize(dir);float l=.58+.3*max(dot(n,normalize(vec3(-.35,.75,.6))),0.)+.2*abs(n.z);to=vec4(min(colour*l,1.)*alpha,alpha);}`
const EDGE200=`#version 300 es
layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec2 tags;layout(location=3) in vec3 m;layout(location=4) in vec3 n;
uniform mat3 turn;uniform vec4 eye;uniform vec4 look[16];uniform bool only,some,signs;uniform vec3 ink;uniform vec2 size;uniform float width,alpha;out highp vec3 at;out vec4 colour;
void main(){vec4 l=look[int(tags.x)],r=look[int(tags.y)];bool hot=l.a>.5||r.a>.5;vec3 A=turn*a/30000.,B=turn*b/30000.;
vec2 s=(A.xy-eye.xy)*eye.zw,e=(B.xy-eye.xy)*eye.zw,d=(e-s)*size;d=dot(d,d)<1e-6?vec2(1.,0.):normalize(d);
float t=float(gl_VertexID>>1),w=hot?width*1.8:width;at=mix(a,b,t);vec2 off=vec2(-d.y,d.x)*(float(gl_VertexID&1)-.5)*w+d*(t-.5)*w*.7;
// The rarest sign gives the colour. An outline is seen where the surface turns away from the eye.
bool away=(turn*m).z*(turn*n).z>0.;colour=vec4(hot?(l.a>.5?l.rgb:r.rgb):signs?look[int(min(tags.x,tags.y))].rgb:ink,1.)*(hot?alpha:some?alpha*.45:alpha);
gl_Position=away||only&&!hot?vec4(2.,2.,2.,1.):vec4(mix(s,e,t)+off*2./size,-mix(A.z,B.z,t)*.9-.003,1.);}`
const LINE200=`#version 300 es
precision mediump float;in highp vec3 at;in vec4 colour;out vec4 to;${CUT200}void main(){if(gone(at))discard;to=colour;}`
/** One canvas for the classifier and one for each preview: the window is built anew each time, and a browser keeps few WebGL contexts. */
const PLANE200=`#version 300 es
uniform mat3 turn;uniform vec4 eye,plane,crest,area;uniform float lift;out highp vec3 at;${SWELL200}
void main(){
 // Any slope: a section can go along a slanted face (99-solid-cuts200.js, choose).
 vec3 n=plane.xyz,u=normalize(cross(n,abs(n.x)>.5?vec3(0,1,0):vec3(1,0,0)));
 at=n*plane.w+(u*float((gl_VertexID&1)*2-1)+cross(n,u)*float((gl_VertexID>>1)*2-1))*32000.;
 if(crest.x>0.){int c=gl_VertexID%6,s=gl_VertexID/6;vec2 g=vec2(s%240+(c==1||c==2||c==4?1:0),s/240+(c==2||c>3?1:0))/240.;
  at=n*plane.w+u*(area.x+area.z*g.x)+cross(n,u)*(area.y+area.w*g.y);at+=n*swell(crest,n,at);}
 vec3 q=turn*at/30000.;gl_Position=vec4((q.xy-eye.xy)*eye.zw,-q.z*.9-lift,1.);
}`
const CAP200=`#version 300 es
precision highp float;in highp vec3 at;uniform vec4 paint;uniform float alpha,side;out vec4 to;${CUT200}
void main(){if(gone(at)!=notch)discard;
// Two cut faces that meet in a corner are told by the way of the hatching and by the shade.
float hatch=step(1.5,mod(gl_FragCoord.x+(mod(side,2.)>.5?-1.:1.)*gl_FragCoord.y,12.)),dim=1.-.13*min(side,2.);to=vec4((paint.a>0.?paint.rgb*(.45+.55*hatch):vec3(1.,.81,.32)*(.57+.43*hatch))*dim*alpha,alpha);}`
// Where two parts are cut one over the other: the stencil holds both, the right threads (99-clash200.js) are left out.
const RED200=`#version 300 es
precision highp float;in highp vec3 at;uniform vec4 spot[8],way[8];uniform int spots;out vec4 to;${CUT200}
void main(){if(gone(at)!=notch)discard;for(int i=0;i<8;i++){if(i>=spots)break;vec3 v=at-spot[i].xyz;float a=dot(v,way[i].xyz);if(abs(a)<=way[i].w&&dot(v,v)-a*a<=spot[i].w)discard;}to=vec4(.9,.11,.14,1.);}`
const DOT200=`#version 300 es
layout(location=0) in vec3 p;uniform mat3 turn;uniform vec4 eye;uniform float width;out highp vec3 at;out vec4 colour;
void main(){vec3 q=turn*p/30000.;at=p;colour=vec4(.9,.11,.14,1.);gl_PointSize=width;gl_Position=vec4((q.xy-eye.xy)*eye.zw,0.,1.);}`
// The outline of the component under the mouse: its silhouette is drawn apart (MASK200), then a line around it (RING200).
const MASK200=`#version 300 es
precision mediump float;in highp vec3 at;out vec4 to;${CUT200}void main(){if(gone(at))discard;to=vec4(1.);}`
// The number of a component and how deep it lies, instead of a colour.
const NAME200=`#version 300 es
precision highp float;in highp vec3 at;uniform vec2 name;out vec4 to;${CUT200}void main(){if(gone(at))discard;float z=floor(gl_FragCoord.z*65535.+.5),h=floor(z/256.);to=vec4(name,h/255.,(z-h*256.)/255.);}`
const FULL200=`#version 300 es
void main(){gl_Position=vec4(float(gl_VertexID&1)*4.-1.,float(gl_VertexID>>1)*4.-1.,0.,1.);}`
// The finished picture once more: a hover changes only the outline over it.
const COPY200=`#version 300 es
precision mediump float;uniform sampler2D mask;out vec4 to;void main(){to=texelFetch(mask,ivec2(gl_FragCoord.xy),0);}`
const RING200=`#version 300 es
precision highp float;uniform sampler2D mask;uniform vec3 ink;uniform float width;uniform float wash;out vec4 to;
void main(){ivec2 p=ivec2(gl_FragCoord.xy),end=textureSize(mask,0)-1;if(texelFetch(mask,p,0).r>.5){if(wash<=0.)discard;to=vec4(ink*wash,wash);return;}
float near=0.,far=0.;for(int i=0;i<16;i++){float a=float(i)*.3927;vec2 d=vec2(cos(a),sin(a));
near=max(near,texelFetch(mask,clamp(p+ivec2(round(d*(width-1.))),ivec2(0),end),0).r);far=max(far,texelFetch(mask,clamp(p+ivec2(round(d*width)),ivec2(0),end),0).r);}
float a=max(near,far*.5);if(a<.1)discard;to=vec4(ink*a,a);}`
// The turns of the threads (99-solid-threads200.js) are painted on the round faces by the true pitch, the mesh stays as it is. A row of the
// texture is a thread: the centre and the pitch, the axis and the hand, how far the part is moved apart and the scale, the ends of the thread,
// how much of it is seen, whether it is only guessed by the name; the component and whether it has a section of its own.
const THREAD200=`#version 300 es
precision highp float;layout(location=0) in vec3 p;layout(location=1) in float id;
uniform highp sampler2D rows;uniform mat3 turn;uniform vec4 eye;uniform bool own;
out highp vec3 at;flat out highp vec4 centre,axis;flat out highp vec2 run;flat out float seen,guess;
void main(){int r=int(id);vec4 move=texelFetch(rows,ivec2(2,r),0),e=texelFetch(rows,ivec2(3,r),0),g=texelFetch(rows,ivec2(4,r),0);
centre=texelFetch(rows,ivec2(0,r),0);axis=texelFetch(rows,ivec2(1,r),0);run=e.xy;seen=e.z;guess=e.w;at=p;vec3 q=turn*((p+move.xyz)*move.w)/30000.;
gl_Position=seen<=0.||(g.y>.5)!=own?vec4(2.,2.,2.,1.):vec4((q.xy-eye.xy)*eye.zw,-q.z*.9-.0003,1.);}`
const TURNS200=`#version 300 es
precision highp float;in highp vec3 at;flat in highp vec4 centre,axis;flat in highp vec2 run;flat in float seen,guess;uniform vec3 ink,other;out vec4 to;${CUT200}
void main(){vec3 v=at-centre.xyz,a=axis.xyz,e=normalize(cross(a,abs(a.x)>.5?vec3(0,1,0):vec3(1,0,0))),f=cross(a,e);float along=dot(v,a);
float turn=along/centre.w-axis.w*atan(dot(v,f),dot(v,e))/6.2831853,k=fract(turn),w=min(fwidth(k),fwidth(fract(turn+.5)));
if(along<run.x||along>run.y||gone(at))discard;
// A line of a pixel at least. From afar the turns would run together, there they go out.
float wide=max(min(.1,w*1.1),w*.6),line=(1.-smoothstep(wide,wide+w,abs(k-.5)))*(1.-smoothstep(.2,.36,w))*seen;
to=vec4(mix(ink,other,guess)*line,line);}`
/** What every component is put into: null or {host: the number of a larger one, at: the place on it, in the units of the mesh}. Told by the axes of
 * the round faces, pull: the way out of the hole for what is small: a screw goes to the mouth of its hole, the threaded one first, a lens to its bore, a cover to the part its holes stand over.
 * view: the answer of the server, parts: [{center, size}]. */
function solidHosts200(view,parts){
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],mm=view.mmPerUnit,own=parts.map(()=>[]),ways=[]
 let face=0
 ;(view.groups||[]).forEach(([n],part)=>{
  for(;n>0;face++){
   n-=view.faces[face][1]
   const h=view.holes?.[face]
   if(!h?.length)continue
   // The faces of one direction together: only they can stand on one axis.
   let way=ways.find(w=>Math.abs(dot(w.axis,h.axis))>.99995)
   if(!way)ways.push(way={axis:h.axis,holes:[]})
   const one={part,h,way,thread:!!view.threads?.[face],mid:dot(h.center,way.axis),half:h.length/2}
   own[part].push(one);if(!h.external)way.holes.push(one)
  }
 })
 return parts.map((p,i)=>{
  for(const outer of [true,false]){
   const found=new Map()
   for(const a of own[i]){
    if(a.h.external!==outer)continue
    for(const b of a.way.holes){
     if(b.part===i||parts[b.part].size<=p.size)continue
     const ratio=a.h.d/b.h.d,lap=a.half+b.half-Math.abs(a.mid-b.mid)
     if(lap<-1||(outer?ratio<.55||ratio>1.35:ratio<.3||ratio>3))continue
     const d=a.h.center.map((v,j)=>v-b.h.center[j]),t=dot(d,a.way.axis)
     if(Math.hypot(...d.map((v,j)=>v-t*a.way.axis[j]))>.15)continue
     const score=outer?Math.max(.01,Math.min(lap,2*a.half,2*b.half))*(b.thread?4:1):1,was=found.get(b.part)
     if(!was)found.set(b.part,{sum:score,top:score,b});else{was.sum+=score;if(score>was.top){was.top=score;was.b=b}}
    }
   }
   if(!found.size)continue
   const [host,{b}]=[...found].sort((x,y)=>y[1].sum-x[1].sum||parts[y[0]].size-parts[x[0]].size)[0]
   if(!outer)return {host,at:p.center}
   const ends=[-1,1].map(s=>b.h.center.map((v,j)=>(v+s*b.half*b.h.axis[j]-view.origin[j])/mm)),far=e=>Math.hypot(...e.map((v,j)=>v-p.center[j]))
   const near=far(ends[0])<far(ends[1])?0:1,place={host,at:ends[near]}
   // A screw or a pin leaves its hole along the axis.
   if(b.thread||p.size<.35*parts[host].size)place.pull=b.h.axis.map(v=>near?v:-v)
   return place
  }
  return null
 })
}
/** The dashes of the way of a moved part to where its box begins: from its place on the part it is put into (from, base: how far that one is moved),
 * else from the middle of its place in the assembly. part: {center, half, delta}, amount: 0 to 1. */
function solidPath200(part,amount,step=640,dash=400){
 const from=part.from?part.from.map((v,j)=>v+part.base[j]*amount):part.center,move=part.center.map((v,j)=>v+part.delta[j]*amount-from[j]),long=Math.hypot(...move)
 if(long<1)return []
 const dir=move.map(v=>v/long),inside=Math.min(...dir.map((v,j)=>Math.abs(v)<1e-6?Infinity:part.half[j]/Math.abs(v))),end=long-inside,at=t=>from.map((v,j)=>v+dir[j]*t),out=[]
 for(let t=0;t<end;t+=step)out.push([at(t),at(Math.min(end,t+dash))])
 return out
}
/** The copy of a big model for the time of a movement: the corners of one cell of the grid are put together, what has no size any more is left out, so
 * the closed parts stay closed and the sections hatched. A generator: it stops after every component, the page goes on meanwhile.
 * q: {pos, nor, tags, order, groups: [{from, n, v0, v1}], segments, rim, ends: [where the lines of every component end, the same of the outlines], grid}. */
function* solidQuick200({pos,nor,tags,order,groups,segments,rim,ends,grid}){
 const P=new Int16Array(pos.length),N=new Int8Array(pos.length),T=new Uint8Array(pos.length/3),I=new Uint32Array(order.length),out=[]
 let v=0,n=0
 for(const g of groups){
  const cells=new Map(),made=new Map(),cellOf=new Int32Array(g.v1-g.v0).fill(-1),own=new Int32Array(g.v1-g.v0),places=[],v0=v,n0=n
  const take=i=>{
   const k=i-g.v0
   if(cellOf[k]>=0)return
   const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],at=((Math.round(x/grid)+2048)*4096+Math.round(y/grid)+2048)*4096+Math.round(z/grid)+2048
   let c=cells.get(at)
   if(c===undefined){cells.set(at,c=cells.size);places.push(x,y,z)}
   cellOf[k]=c
   // A corner for every side it looks at: the edges stay sharp.
   const side=j=>nor[i*3+j]>50?2:nor[i*3+j]<-50?0:1,key=(c*27+side(0)*9+side(1)*3+side(2))*256+tags[i]
   let m=made.get(key)
   if(m===undefined){made.set(key,m=v);for(let j=0;j<3;j++){P[v*3+j]=places[c*3+j];N[v*3+j]=nor[i*3+j]}T[v++]=tags[i]}
   own[k]=m
  }
  for(let k=g.from;k<g.from+g.n;k+=3){
   const a=order[k],b=order[k+1],c=order[k+2];take(a);take(b);take(c)
   const x=cellOf[a-g.v0],y=cellOf[b-g.v0],z=cellOf[c-g.v0]
   if(x===y||y===z||x===z)continue
   I[n++]=own[a-g.v0];I[n++]=own[b-g.v0];I[n++]=own[c-g.v0]
  }
  out.push({from:n0,n:n-n0,v0,v1:v})
  yield
 }
 // The pieces of a curve go together up to a cell long. Of the outlines only the long ones are kept.
 const S=[],R=[],stops=[[],[]],far=(a,i,j)=>Math.hypot(a[i]-a[j],a[i+1]-a[j+1],a[i+2]-a[j+2])
 let at=0
 for(const end of ends[0]){
  for(let left=0;at<end;at++){
   // A whole curve of a few dots only makes the picture dirty, and there are a lot of them.
   if(!left){
    let long=0;do{const i=(at+left)*8;long+=far(segments,i,i+3);left++}while(at+left<end&&far(segments,(at+left)*8-5,(at+left)*8)===0)
    if(long<grid*6){at+=left-1;left=0;continue}
   }
   const from=at*8,first=at
   while(at+1<end&&far(segments,from,at*8+3)<grid&&far(segments,at*8+3,at*8+8)===0&&segments[from+6]===segments[at*8+14])at++
   if(far(segments,from,at*8+3)>=grid/2)S.push(segments[from],segments[from+1],segments[from+2],segments[at*8+3],segments[at*8+4],segments[at*8+5],segments[from+6],0)
   left-=at-first+1
  }
  stops[0].push(S.length/8)
 }
 yield
 at=0
 for(const end of ends[1]){
  for(;at<end;at++)if(far(rim,at*10,at*10+3)>=grid*6)for(let j=0;j<10;j++)R.push(rim[at*10+j])
  stops[1].push(R.length/10)
 }
 return {pos:P.slice(0,v*3),nor:N.slice(0,v*3),tags:T.slice(0,v),order:I.slice(0,n),groups:out,segments:Int16Array.from(S),rim:Int16Array.from(R),ends:stops}
}
/** How far every component goes in the exploded view: sets delta of parts, [{i, center, half, size, delta}] in the units of the mesh, sorted: the larger ones first.
 * hosts: solidHosts200, axes: to the right and up of the starting view. way: 'all' — to all sides, 0, 1, 2 — along X, Y, Z; own: Map(number: {axis, sign} or {move}) of the
 * user for single ones. What is put into a hole goes with the part that has it. */
function solidLay200({parts,sorted,hosts,axes},{way='all',own=new Map()}={}){
 const base=sorted[0],placed=[],stood=[],project=(v,a)=>v[0]*a[0]+v[1]*a[1]+v[2]*a[2],GAP=1800
 // Along an axis: past everything already standing that it would run into.
 const clear=(p,a,s)=>stood.reduce((far,q)=>[0,1,2].some(j=>j!==a&&Math.abs(p.center[j]-q.center[j]-q.delta[j])>=p.half[j]+q.half[j])?far:Math.max(far,(q.center[a]+q.delta[a]-p.center[a])*s+q.half[a]+p.half[a]+GAP),GAP)
 const side=(p,a)=>p.center[a]-base.center[a]<-1?-1:1,along=(p,a,s,least=0)=>{const far=Math.max(least,clear(p,a,s));return [0,1,2].map(j=>j===a?s*far:0)}
 // By the user's own word a part goes a distance that is seen, even when nothing stands in its way.
 const given=p=>{const o=own.get(p.i);return o?o.move?[...o.move]:along(p,o.axis,o.sign||side(p,o.axis),base.size*.25+p.size*.5):null}
 const free=sorted.filter(p=>!hosts[p.i]?.pull)
 base.delta=[0,0,0]
 if(way!=='all')free.sort((p,q)=>(q===base)-(p===base)||Math.abs(p.center[way]-base.center[way])-Math.abs(q.center[way]-base.center[way])||q.size-p.size)
 // The ones with a direction of their own come last: they go round the others.
 for(const p of [...free.filter(p=>!own.has(p.i)),...free.filter(p=>own.has(p.i))]){
  const set=given(p)
  if(set)p.delta=set
  else if(p===base)p.delta=[0,0,0]
  else if(way!=='all')p.delta=along(p,way,side(p,way))
  else{
   const [x,y]=axes.map(a=>project(p.center,a)),r=Math.max(2300,p.size*.5)
   const angle=Math.hypot(x,y)>100?Math.atan2(y,x):p.i*2.399963
   const distance=Math.max(base.size*.48+r+5000,Math.hypot(x,y)+13500)
   let dx=0,dy=0
   // Nearby or coaxial parts fan out. Bound the work for large assemblies.
   for(let k=0;k<72;k++){
    const a=angle+((k%24+1)>>1)*(k%2?1:-1)*Math.PI/12
    const step=distance+Math.floor(k/24)*(r*2+7000)
    dx=step*Math.cos(a)-x;dy=step*Math.sin(a)-y
    if(placed.length>=160||!placed.some(q=>(x+dx-q.x)**2+(y+dy-q.y)**2<(r+q.r+2600)**2))break
   }
   placed.push({x:x+dx,y:y+dy,r})
   p.delta=axes[0].map((a,j)=>a*dx+axes[1][j]*dy)
  }
  stood.push(p)
 }
 // The larger ones first, so the place of the hole is known.
 for(const p of sorted){
  const put=hosts[p.i]
  if(put?.pull)p.delta=given(p)||parts[put.host].delta.map((v,j)=>v+put.pull[j]*(p.size*1.5+2200))
 }
 for(const p of sorted){const put=hosts[p.i];if(put){p.from=put.at;p.base=parts[put.host].delta;p.host=put.host}}
}
const stages200=new Map()
const SHADERS200=[[FACE200,SHADE200],[EDGE200,LINE200],[PLANE200,CAP200],[DOT200,LINE200],[FACE200,MASK200],[FULL200,RING200],[PLANE200,RED200],[THREAD200,TURNS200],[FACE200,NAME200],[FULL200,COPY200]]
function classStage200(key,surface){
 if(stages200.has(key))return stages200.get(key)
 const canvas=surface||document.createElement('canvas'),gl=canvas.getContext('webgl2',{antialias:true,stencil:key!=='class'})
 if(!gl)return null
 let programs,wavy=[],still=null,stamp=0,full=null,light=[],building=0,part=null,dots=null,reds=[],off=new Set(),own=[],strokesOf=null,mask=null,sections={},turns=null,way=null
 /** Where the lines of every component end, in the pieces of all the lines: for the snapping of «Измерить». */
 const edgeEnds=()=>strokesOf?ends()[0]:[Infinity]
 // own: the components with a section of their own: their lines are kept apart from the others.
 const me={canvas,load,draw,mark,threads,hide,split,edgeEnds,explode,settle,shift,burst,anchors,middle:i=>ball(i).c,box(i){const b=reach(me.groups[i]);return {c:[0,1,2].map(j=>(b[2*j]+b[2*j+1])/2),r:Math.hypot(b[1]-b[0],b[3]-b[2],b[5]-b[4])}},weights,place,red(list){reds=list||[];stamp++},changed:null,size:null,get quick(){return light.length>0},get now(){return spread?.now},get gone(){return [...off]},delta:i=>spread?.parts[i].delta,
  // During one step the host of a screw may already be installed.
  anchor(i,at){
   if(!spread?.now)return at
   const {amount,scale}=spread.now,delta=spread.parts[i].now
   return at.map((x,j)=>(x+delta[j]*amount)*scale)
  },
  travel(i,group){
   const p=spread?.parts[i]
   return p?.delta.map((v,j)=>v-(p.base&&!group.has(p.host)?p.base[j]:0))
  }}
 const build=(v,f)=>{
  const p=gl.createProgram(),at={}
  for(const [type,text] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);gl.attachShader(p,s)}
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p)||'WebGL')
  for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i-->0;){const n=gl.getActiveUniform(p,i).name;at[n.replace('[0]','')]=gl.getUniformLocation(p,n)}
  return {p,at}
 }
 const bytes=s=>{
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s)
  const raw=atob(s),out=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i)
  return out
 }
 const put=(kind,data)=>{gl.bindBuffer(kind,gl.createBuffer());gl.bufferData(kind,data,gl.STATIC_DRAW)}
 const attribute=(i,n,type,stride,offset,each)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,type,false,stride,offset);gl.vertexAttribDivisor(i,each)}
 /** The program number i for these planes. The wave has one of its own: counted in every dot, it would hold back the plain sections. */
 function program(i,set){return set?.some(c=>c[4]>0)?wavy[i]??=build(...SHADERS200[i]):programs[i]}
 function init(){programs=SHADERS200.map(([v,f])=>build(v,f.replace('swell(wave[i],cut[i].xyz,p)','0.')));wavy=[];still=null;turns=null;way=null;full=null;light=[];dots=null;mask=null;names=null;sections={}}
 const layout=[()=>{attribute(0,3,gl.SHORT,16,0,1);attribute(1,3,gl.SHORT,16,6,1);attribute(2,2,gl.UNSIGNED_BYTE,16,12,1)},
  ()=>{attribute(0,3,gl.SHORT,20,0,1);attribute(1,3,gl.SHORT,20,6,1);attribute(2,2,gl.UNSIGNED_BYTE,20,12,1);attribute(3,3,gl.BYTE,20,14,1);attribute(4,3,gl.BYTE,20,17,1)}]
 /** Red dots over everything: 99-clash200.js. whole: the section does not cut them. */
 function mark(points,whole=false){
  stamp++
  if(dots){gl.deleteBuffer(dots.buffer);gl.deleteVertexArray(dots.array);dots=null}
  if(!points?.length)return
  dots={array:gl.createVertexArray(),n:points.length/3,whole};gl.bindVertexArray(dots.array);put(gl.ARRAY_BUFFER,points)
  dots.buffer=gl.getParameter(gl.ARRAY_BUFFER_BINDING);attribute(0,3,gl.SHORT,6,0,0);gl.bindVertexArray(null)
 }
 function load(view){
  spread=null;weights(null);burst();mark(null);threads(null);reds=[];off=new Set();own=[];strokesOf=null;part=view;building++;stamp++;for(const k in sections)sections[k].key=''
  for(const s of [full,...light])if(s)free(s)
  full=null;light=[]
  if(!view)return
  const pos=bytes(view.pos),order=bytes(view.order),line=new Int16Array(bytes(view.line).buffer),tags=new Uint8Array(pos.length/6)
  let at=0,numbers=0
  for(const [tag,points,n] of view.faces){tags.fill(tag,at,at+points);at+=points;numbers+=n}
  const pieces=view.edges.reduce((s,e)=>s+e[2]-1,0),segments=new Int16Array(pieces*8),pair=new Uint8Array(segments.buffer)
  let i=0,from=0
  for(const [a,b,n] of view.edges){
   for(let k=0;k<n-1;k++,i++){segments.set(line.subarray(from+k*3,from+k*3+6),i*8);pair[i*16+12]=a;pair[i*16+13]=b}
   from+=n*3
  }
  const vertices=new Int16Array(pos.buffer),indices=order.length/numbers===2?new Uint16Array(order.buffer):new Uint32Array(order.buffer)
  const normals=bytes(view.nor)
  if(view.mmPerUnit)me.mesh={vertices,indices,line,normals:new Int8Array(normals.buffer),ends:edgeEnds}
  const rim=outlines(vertices,new Int8Array(normals.buffer),indices,view.faces)
  let offset=0,face=0,v0=0
  me.groups=(view.groups||[]).map(([size,ids])=>{
   let n=0;const v1=v0+size
   while(size>0){const [,vertices,indices]=view.faces[face++];size-=vertices;n+=indices}
   const group={ids,n,offset,face,v0,v1};offset+=n*indices.BYTES_PER_ELEMENT;v0=v1;return group
  })
  if(me.groups.length)strokesOf={segments,rim,line,vertices,ends:null}
  full=make({pos:vertices,nor:new Int8Array(normals.buffer),tags,order:indices,segments,rim},me.groups,ends)
  // A small part turns quickly as it is.
  if(key!=='thumb'&&me.groups.length&&numbers>6e5)lighten(60)
 }
 /** One set of buffers: the whole model or a light copy of it. src: the arrays as they were loaded, ends(): where the lines of every component end. */
 function make(src,groups,ends){
  const arrays=[0,1,2].map(()=>gl.createVertexArray()),buffers=[],keep=(kind,data)=>{put(kind,data);buffers.push(gl.getParameter(kind===gl.ARRAY_BUFFER?gl.ARRAY_BUFFER_BINDING:gl.ELEMENT_ARRAY_BUFFER_BINDING))}
  gl.bindVertexArray(arrays[0])
  keep(gl.ARRAY_BUFFER,src.pos);attribute(0,3,gl.SHORT,6,0,0)
  keep(gl.ARRAY_BUFFER,src.nor);attribute(1,3,gl.BYTE,3,0,0)
  keep(gl.ARRAY_BUFFER,src.tags);attribute(2,1,gl.UNSIGNED_BYTE,1,0,0)
  keep(gl.ELEMENT_ARRAY_BUFFER,src.order)
  gl.bindVertexArray(arrays[1])
  keep(gl.ARRAY_BUFFER,src.segments);layout[0]()
  gl.bindVertexArray(arrays[2])
  keep(gl.ARRAY_BUFFER,src.rim);layout[1]()
  gl.bindVertexArray(null)
  return {src,groups,ends,arrays,buffers,cur:src,room:null,turn:0,key:'||0',solos:new Map(),count:[src.order.length,src.order.BYTES_PER_ELEMENT===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,src.segments.length/8,src.rim.length/10]}
 }
 function free(s){
  for(const x of [s,...s.solos.values()]){x.buffers.forEach(b=>gl.deleteBuffer(b));x.arrays.forEach(a=>gl.deleteVertexArray(a))}
  s.solos.clear();if(s.pale)wipe(s.pale.list)
 }
 const wipe=list=>{for(const x of list){x.buffers.forEach(b=>gl.deleteBuffer(b));x.arrays.forEach(a=>gl.deleteVertexArray(a))}}
 /** The lines of the put out components, [{arrays, counts}] for every list of their numbers: they are not among the lines of a set (fresh). */
 function paleLines(s,lists){
  const key=s.turn+'|'+lists.map(l=>l.join()).join('|')
  if(s.pale?.key===key)return s.pale.list
  if(s.pale)wipe(s.pale.list)
  s.pale={key,list:lists.map(who=>{
   const one={arrays:[],buffers:[],counts:[]}
   ;[[s.cur.segments,8],[s.cur.rim,10]].forEach(([all,size],k)=>{
    const ends=s.ends()[k],keep=who.map(i=>all.subarray((i?ends[i-1]:0)*size,Math.max(i?ends[i-1]:0,ends[i])*size)),data=new Int16Array(keep.reduce((n,x)=>n+x.length,0));let at=0
    for(const x of keep){data.set(x,at);at+=x.length}
    const array=gl.createVertexArray();gl.bindVertexArray(array);put(gl.ARRAY_BUFFER,data);one.buffers.push(gl.getParameter(gl.ARRAY_BUFFER_BINDING));layout[k]()
    one.arrays.push(array);one.counts.push(data.length/size)
   })
   return one
  })}
  gl.bindVertexArray(null);return s.pale.list
 }
 /** Makes a light copy in the pauses of the page. grid: the size of its cells. */
 function lighten(grid){
  if(light.some(s=>s.grid===grid)||lighten.now===building+'|'+grid)return
  const turn=building;lighten.now=turn+'|'+grid
  let work=null
  const step=()=>{
   if(turn!==building||!full)return
   if(!work){const groups=me.groups.map(g=>({...g,from:g.offset/full.src.order.BYTES_PER_ELEMENT}));work=solidQuick200({...full.src,groups,ends:ends(),grid});return setTimeout(step)}
   const till=performance.now()+12;let got
   do got=work.next();while(!got.done&&performance.now()<till)
   if(!got.done)return setTimeout(step)
   lighten.now=''
   if(gl.isContextLost())return
   const q=got.value,s=make(q,q.groups.map((g,i)=>({ids:me.groups[i].ids,n:g.n,offset:g.from*4,v0:g.v0,v1:g.v1})),()=>q.ends);s.grid=grid;light.push(s)
  }
  setTimeout(step,300)
 }
 /** Brings a set to where the parts are now and to what of it is seen. Only the set that is drawn: the whole one waits for the end of a movement. */
 function fresh(s,litEdges=null){
  const now=spread?.now,turn=now?.turn||0
  if(s.turn!==turn){
   s.turn=turn
   if(!now){s.cur=s.src;s.room=null}
   else{
    const {pos,segments,rim}=s.src,room=s.room??={pos:pos.slice(),segments:segments.slice(),rim:rim.slice()},[lines,curves]=s.ends()
    const move=(src,dst,stride,stop)=>{
     let k=0
     for(const p of spread.parts){
      const end=stop(p.i)*stride,[x,y,z]=p.now.map(v=>v*now.amount)
      for(;k<end;k+=stride)for(let i=k;i<k+(stride===3?3:6);i+=3){
       dst[i]=Math.round((src[i]+x)*now.scale);dst[i+1]=Math.round((src[i+1]+y)*now.scale);dst[i+2]=Math.round((src[i+2]+z)*now.scale)
      }
     }
    }
    move(pos,room.pos,3,i=>s.groups[i].v1);move(segments,room.segments,8,i=>lines[i]);move(rim,room.rim,10,i=>curves[i])
    s.cur=room
   }
   gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,s.buffers[0]);gl.bufferSubData(gl.ARRAY_BUFFER,0,s.cur.pos)
  }
  const key=[...off]+'|'+own+'|'+turn+'|'+(litEdges?.join('')||'')
  if(s.key===key)return s
  s.key=key
  for(const x of s.solos.values()){x.buffers.forEach(b=>gl.deleteBuffer(b));x.arrays.forEach(a=>gl.deleteVertexArray(a))}
  s.solos.clear()
  for(const i of own){
   const one={arrays:[],buffers:[],count:[0,0]}
   ;[[s.cur.segments,8],[s.cur.rim,10]].forEach(([all,size],k)=>{
    const from=i?s.ends()[k][i-1]:0,to=litEdges&&!litEdges[i]?from:Math.max(from,s.ends()[k][i]),array=gl.createVertexArray()
    gl.bindVertexArray(array);put(gl.ARRAY_BUFFER,all.slice(from*size,to*size));one.buffers.push(gl.getParameter(gl.ARRAY_BUFFER_BINDING));layout[k]()
    one.arrays.push(array);one.count.push(to-from)
   })
   s.solos.set(i,one)
  }
  gl.bindVertexArray(null)
  ;[[s.cur.segments,8],[s.cur.rim,10]].forEach(([all,size],k)=>{
   let data=all
   if(off.size||own.length||litEdges){
    const keep=[];let from=0,at=0
    s.ends()[k].forEach((to,i)=>{if((!litEdges||litEdges[i])&&!off.has(i)&&!own.includes(i)&&to>from)keep.push(all.subarray(from*size,to*size));from=to})
    data=new Int16Array(keep.reduce((n,x)=>n+x.length,0));for(const x of keep){data.set(x,at);at+=x.length}
   }
   gl.bindBuffer(gl.ARRAY_BUFFER,s.buffers[4+k]);gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);s.count[2+k]=data.length/size
  })
  return s
 }
 /** list of 99-solid-threads200.js, null: none. In the order of the components, so that one of them can be drawn alone. */
 function threads(list){
  stamp++
  if(turns){turns.buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteVertexArray(turns.array);gl.deleteTexture(turns.map);turns=null}
  list=list?.slice(0,gl.getParameter(gl.MAX_TEXTURE_SIZE))
  if(!list?.length||!me.mesh)return
  const {vertices:P,indices:I}=me.mesh,total=list.reduce((s,t)=>s+t.n,0),points=new Int16Array(total*3),ids=new Uint16Array(total),parts=new Map();let n=0
  list.forEach((t,row)=>{
   const p=parts.get(t.part)||{from:n,n:0};parts.set(t.part,p);p.n+=t.n
   for(let k=t.from;k<t.from+t.n;k++,n++){points.set(P.subarray(I[k]*3,I[k]*3+3),n*3);ids[n]=row}
  })
  turns={list,parts,total,rows:new Float32Array(list.length*20),key:'',array:gl.createVertexArray(),map:gl.createTexture(),buffers:[]}
  gl.bindVertexArray(turns.array)
  put(gl.ARRAY_BUFFER,points);turns.buffers.push(gl.getParameter(gl.ARRAY_BUFFER_BINDING));attribute(0,3,gl.SHORT,6,0,0)
  put(gl.ARRAY_BUFFER,ids);turns.buffers.push(gl.getParameter(gl.ARRAY_BUFFER_BINDING));attribute(1,1,gl.UNSIGNED_SHORT,2,0,0)
  gl.bindVertexArray(null);gl.bindTexture(gl.TEXTURE_2D,turns.map)
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST)
 }
 function winding(turn,view,layers,ink,other,shown){
  const key=JSON.stringify([own,spread?.now,turns.list.map(t=>+shown(t.part)).join('')])
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,turns.map)
  if(turns.key!==key){
   turns.key=key
   turns.list.forEach((t,i)=>{
    const far=spread?.now?spread.parts[t.part].now.map(v=>v*spread.now.amount):[0,0,0]
    turns.rows.set([...t.c,t.pitch,...t.axis,t.left?-1:1,...far,spread?.now?.scale||1,...t.run,shown(t.part)?.85:0,+!!t.guess,t.part,+own.includes(t.part),0,0],i*20)
   })
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,5,turns.list.length,0,gl.RGBA,gl.FLOAT,turns.rows)
  }
  gl.bindVertexArray(turns.array);gl.depthFunc(gl.LEQUAL)
  for(const {set,clip,solo} of layers){
   const {p,at}=program(7,set)
   gl.useProgram(p);gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);gl.uniform1i(at.rows,0);gl.uniform3fv(at.ink,ink);gl.uniform3fv(at.other,other)
   const part=solo==null?{from:0,n:turns.total}:turns.parts.get(solo)
   if(!part)continue
   clip(at);gl.uniform1i(at.own,+(solo!=null));gl.drawArrays(gl.TRIANGLES,part.from,part.n)
  }
 }
 /** The components by their numbers that are not drawn. The lines of the others are put together anew: they are drawn in one call. */
 // The assembly and the clash checker keep the original mesh. Only the display
 // buffers and the positions used for picking move, once per animation frame.
 let spread=null,shares=null,moves=0,ways={},routeReach=0
 /** The common direction and the own ones of single components: solidLay200. */
 function burst(to={}){ways=to;if(spread)spread.laid=null}
 /** How far each component is moved, 0 to 1 of the whole way, null: all of them the whole way. */
 function weights(list,reach=0){shares=list;routeReach=reach}
 function explode(amount,rotation){
  if(!strokesOf||!full||me.groups.length<2)return
  if(!amount&&!spread)return
  if(!spread){
   const {vertices}=strokesOf
   const parts=me.groups.map(({v0,v1},i)=>{
    const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
    for(let k=v0*3;k<v1*3;k+=3)for(let j=0;j<3;j++){
     const x=vertices[k+j];if(x<lo[j])lo[j]=x;if(x>hi[j])hi[j]=x
    }
    return {end:v1,start:v0,center:lo.map((x,j)=>(x+hi[j])/2),half:hi.map((x,j)=>(x-lo[j])/2),size:Math.hypot(...hi.map((x,j)=>x-lo[j])),i}
   })
   // Lay out in the plane of the starting view, then keep the offsets in
   // assembly coordinates so that the exploded model can rotate freely.
   spread={parts,sorted:[...parts].sort((a,b)=>b.size-a.size),hosts:solidHosts200(part,parts),axes:[0,1].map(j=>[rotation[j],rotation[j+3],rotation[j+6]]),vertices,laid:null}
  }
  if(spread.laid!==ways){solidLay200(spread,ways);spread.laid=ways}
  const {parts,sorted}=spread,reach=Math.max(30000,routeReach,...parts.map(p=>Math.hypot(...p.center.map((c,j)=>Math.abs(c+p.delta[j]*amount)+p.half[j]))))
  // The larger ones first: what is put into a hole goes with the part that has it.
  for(const p of sorted){
   const k=shares?.[p.i]??1,host=p.base&&parts[p.host]
   if(Array.isArray(k)){p.now=k.map(x=>amount?x/amount:0);continue}
   p.now=k===1&&(!host||host.now===host.delta)?p.delta:host?p.delta.map((x,j)=>host.now[j]+(x-p.base[j])*k):p.delta.map(x=>x*k)
  }
  // A common scale keeps every orientation inside the signed 16-bit viewport.
  if(amount)spread.now={amount,scale:30000/reach,turn:++moves}
  else spread=null
 }
 /** The whole model at its new places, for the pointer: the moved corners, null: the assembly is together. */
 function settle(){return full&&spread?.now?fresh(full).cur.pos:null}
 /** The planes of the component i where it is moved to. */
 function shift(i,set){
  const now=spread?.now
  if(!set||!now)return set
  const by=spread.parts[i].now.map(v=>v*now.amount),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
  const out=set.map(c=>{
   const w=[c[0],c[1],c[2],(c[3]+dot(c,by))*now.scale]
   if(c.length>4){const [u,v]=cutBasis200(c);w.push(c[4]*now.scale,c[5]/now.scale,c[6]-c[5]*dot(u,by),c[7]-c[5]*dot(v,by))}
   return w
  })
  out.notch=set.notch;return out
 }
 /** A place on the component i for a sign, in the units of the mesh as it is now moved, and its size: the corner nearest to the middle. */
 function place(i){
  const p=spread?.parts[i];if(!p||!spread.now)return null
  if(!p.mark){
   let best=Infinity;const {vertices:P}=spread
   for(let k=p.start*3;k<p.end*3;k+=3){const d=(P[k]-p.center[0])**2+(P[k+1]-p.center[1])**2+(P[k+2]-p.center[2])**2;if(d<best){best=d;p.mark=[P[k],P[k+1],P[k+2]]}}
  }
  return {at:p.mark.map((x,j)=>(x+p.now[j]*spread.now.amount)*spread.now.scale),size:p.size}
 }
 /** The way of every component of list from its place on the part it is put into to where it is moved apart: dashes. key: what the list depends on. */
 function paths(list,key){
  way??={array:gl.createVertexArray(),buffer:gl.createBuffer(),n:0,key:''}
  if(way.key===key)return way
  const out=[],{amount,scale}=spread.now
  for(const i of list)for(const [a,b] of solidPath200({...spread.parts[i],delta:spread.parts[i].now,base:spread.parts[spread.parts[i].host]?.now},amount))out.push(...a.map(v=>Math.round(v*scale)),...b.map(v=>Math.round(v*scale)),0,0)
  gl.bindVertexArray(way.array);gl.bindBuffer(gl.ARRAY_BUFFER,way.buffer);gl.bufferData(gl.ARRAY_BUFFER,Int16Array.from(out),gl.DYNAMIC_DRAW);layout[0]()
  way.n=out.length/8;way.key=key
  return way
 }
 function hide(list){off=new Set(list)}
 const ends=()=>strokesOf.ends??=[borders(),me.groups.map(g=>strokesOf.rim.ends[g.face-1]??0)]
 /** The components by their numbers that are cut each by a plane of its own. */
 function split(list){own=[...list]}
 // Where the lines of every component end. The answer of the server has no such numbers, but the lines go in the order of the components and
 // run over the corners of their own faces.
 function borders(){
  const {line,vertices}=strokesOf,sizes=part.groups.map(g=>g[0]),starts=[],sets=[],ends=Array(sizes.length).fill(0)
  sizes.reduce((s,n,i)=>(starts[i]=s,s+n),0)
  const key=(a,i)=>((a[i]+32768)*65536+a[i+1]+32768)*65536+a[i+2]+32768
  const has=(g,from,n)=>{
   if(!sets[g]){const set=sets[g]=new Set();for(let i=starts[g]*3,to=i+sizes[g]*3;i<to;i+=3)set.add(key(vertices,i))}
   for(let i=0;i<n;i++)if(!sets[g].has(key(line,from+i*3)))return false
   return true
  }
  let g=0,from=0,done=0
  for(const [,,n] of part.edges){
   if(!has(g,from,n))for(let k=g+1;k<sizes.length;k++)if(has(k,from,n)){for(;g<k;g++){ends[g]=done;sets[g]=null};break}
   from+=n*3;done+=n-1
  }
  for(;g<sizes.length;g++)ends[g]=done
  return ends
 }
 /** The sides of the triangles inside the curved faces with the normals of both neighbours: 3 + 3 numbers, two tags, two normals. */
 function outlines(pos,nor,order,faces){
  const out=[],ends=[],pack=(a,b)=>(a&255)|(b&255)<<8,bytesOf=(m,k)=>{const n=[...m,...k].map(c=>Math.round(c*127));return [pack(n[0],n[1]),pack(n[2],n[3]),pack(n[4],n[5])]}
  // The normal of the triangle itself: the mean of its corners differs inside one flat strip.
  const flat=(a,b,c)=>{
   const at=(i,j)=>pos[i*3+j],u=[0,1,2].map(j=>at(b,j)-at(a,j)),v=[0,1,2].map(j=>at(c,j)-at(a,j)),mean=[0,1,2].map(j=>nor[a*3+j]+nor[b*3+j]+nor[c*3+j])
   let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
   if(Math.hypot(...n)<900)n=mean
   const l=Math.hypot(...n)*(n[0]*mean[0]+n[1]*mean[1]+n[2]*mean[2]<0?-1:1)||1
   return n.map(c=>c/l)
  }
  let first=0
  for(const [tag,,n] of faces){
   const sides=new Map(),last=first+n,one=order[first]*3
   let plane=true
   for(let i=first;i<last&&plane;i++)for(let j=0;j<3;j++)if(Math.abs(nor[order[i]*3+j]-nor[one+j])>1)plane=false
   if(plane){first=last;ends.push(out.length/10);continue}
   const add=(a,b,m,k)=>{if(m[0]*k[0]+m[1]*k[1]+m[2]*k[2]<.99999)out.push(...pos.subarray(a*3,a*3+3),...pos.subarray(b*3,b*3+3),pack(tag,tag),...bytesOf(m,k))}
   for(let i=first;i<last;i+=3){
    const v=[order[i],order[i+1],order[i+2]],unit=flat(...v)
    for(let j=0;j<3;j++){
     const a=v[j],b=v[(j+1)%3],key=a<b?a*pos.length+b:b*pos.length+a,near=sides.get(key)
     if(near){add(a,b,near.m,unit);sides.delete(key)}else sides.set(key,{a,b,m:unit})
    }
   }
   // A closed face is cut along a seam: its two sides lie in one place.
   const near=(a,b)=>Math.abs(pos[a*3]-pos[b*3])<4&&Math.abs(pos[a*3+1]-pos[b*3+1])<4&&Math.abs(pos[a*3+2]-pos[b*3+2])<4
   const rest=[...sides.values()].filter(s=>!near(s.a,s.b)).sort((x,y)=>pos[x.a*3]+pos[x.b*3]-pos[y.a*3]-pos[y.b*3])
   rest.forEach((s,i)=>{
    for(let k=i+1;k<rest.length;k++){
     const q=rest[k]
     if(pos[q.a*3]+pos[q.b*3]-pos[s.a*3]-pos[s.b*3]>8)break
     if(near(s.a,q.a)&&near(s.b,q.b)||near(s.a,q.b)&&near(s.b,q.a)){add(s.a,s.b,s.m,q.m);break}
    }
   })
   first=last;ends.push(out.length/10)
  }
  return Object.assign(Int16Array.from(out),{ends})
 }
 /** The outline of every component in its section, so that the hatching of one is told from that of the next: where the triangles meet the
  * plane. planeOf(i): the plane of a component or null. Counted anew only when key changes. which: the whole parts or the pale ones. */
 // How far a component reaches: [x from, x to, y from, …].
 function reach(g){
  if(g.box)return g.box
  const {vertices:p,indices:I}=me.mesh,from=g.offset/I.BYTES_PER_ELEMENT,b=g.box=[Infinity,-Infinity,Infinity,-Infinity,Infinity,-Infinity]
  for(let k=from;k<from+g.n;k++)for(let j=0;j<3;j++){const v=p[I[k]*3+j];if(v<b[2*j])b[2*j]=v;if(v>b[2*j+1])b[2*j+1]=v}
  return b
 }
 const meets=(b,c)=>{
  let low=-c[3]-(c[4]||0),high=-c[3]+(c[4]||0)
  for(let j=0;j<3;j++){const x=c[j]*b[2*j],y=c[j]*b[2*j+1];low+=Math.min(x,y);high+=Math.max(x,y)}
  return low<=0&&high>0
 }
 // The part of a segment that the other planes leave on the cut face of the plane number k. null: nothing.
 function trim(p,q,set,k){
  let from=0,to=1
  for(let i=0;i<set.length;i++){
   if(i===k)continue
   const c=set[i],way=set.notch?-1:1,s=way*(c[0]*p[0]+c[1]*p[1]+c[2]*p[2]-c[3]),t=way*(c[0]*q[0]+c[1]*q[1]+c[2]*q[2]-c[3])
   if(s>0&&t>0)return null
   if(s>0)from=Math.max(from,s/(s-t));else if(t>0)to=Math.min(to,s/(s-t))
  }
  return from<to?[from,to]:null
 }
 /** Where a plane meets a round surface along the axis t.axis, between the ends of the thread: pieces of a line, a circle or an ellipse. */
 function thin(t,c){
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],a=t.axis,s=dot(c,a),off=c[3]-dot(c,t.c),side=[0,1,2].map(j=>c[j]-s*a[j]),m=Math.hypot(...side),[lo,hi]=t.run,out=[]
  const line=list=>{for(let i=0;i+1<list.length;i++)if(list[i]&&list[i+1])out.push([list[i],list[i+1]])}
  const e=m>1e-6?side.map(v=>v/m):Math.abs(a[0])>.5?[0,1,0]:[1,0,0],k=dot(e,a),u=m>1e-6?e:(v=>{const l=Math.hypot(...v);return v.map(x=>x/l)})(e.map((v,j)=>v-k*a[j])),f=[a[1]*u[2]-a[2]*u[1],a[2]*u[0]-a[0]*u[2],a[0]*u[1]-a[1]*u[0]]
  const at=(x,y,z)=>[0,1,2].map(j=>t.c[j]+x*u[j]+y*f[j]+z*a[j])
  if(Math.abs(s)>.5)line(Array.from({length:61},(_,i)=>{const w=i*Math.PI/30,x=t.thin*Math.cos(w),z=(off-m*x)/s;return z<lo||z>hi?null:at(x,t.thin*Math.sin(w),z)}))
  else{
   const steps=Math.abs(s)<1e-4?1:32
   for(const way of [-1,1])line(Array.from({length:steps+1},(_,i)=>{const z=lo+(hi-lo)*i/steps,x=(off-s*z)/m,y=t.thin*t.thin-x*x;return y<0?null:at(x,way*Math.sqrt(y),z)}))
  }
  return out
 }
 function contours(which,key,setOf){
  const section=sections[which]??={array:gl.createVertexArray(),buffer:gl.createBuffer(),n:0,key:''}
  if(section.key===key)return section
  const {vertices:p,indices:I}=me.mesh,size=I.BYTES_PER_ELEMENT,all=me.groups.length?me.groups:[{n:full.count[0],offset:0}],out=[],now=spread?.now
  // Counted where the part was made, put where it is moved to.
  const put=(i,two,part)=>{const by=now?spread.parts[i].now:null;for(const r of part)for(let j=0;j<3;j++){const x=two[0][j]+(two[1][j]-two[0][j])*r;out.push(Math.round(by?(x+by[j]*now.amount)*now.scale:x))}out.push(0,0)}
  if(which!=='thread')all.forEach((g,i)=>{
   const set=setOf(i),from=g.offset/size,to=from+g.n
   set?.forEach((c,number)=>{
   // Most of them do not meet the plane.
   if(!meets(reach(g),c))return
   // A wavy edge goes over a big flat triangle too: it is halved down to a part of a wave, but only near the plane.
   if(c[4]>0){
    const fine=1.1/c[5],flat=q=>c[0]*q[0]+c[1]*q[1]+c[2]*q[2]-c[3],mix=(a,b,r)=>a.map((v,j)=>v+(b[j]-v)*r),len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
    const go=(A,B,D,left)=>{
     const f=[flat(A),flat(B),flat(D)]
     if(Math.min(...f)>c[4]||Math.max(...f)<-c[4])return
     const l=[len(A,B),len(B,D),len(D,A)],most=Math.max(...l)
     if(left&&most>fine){
      if(l[0]===most){const m=mix(A,B,.5);go(A,m,D,left-1);go(m,B,D,left-1)}
      else if(l[1]===most){const m=mix(B,D,.5);go(A,B,m,left-1);go(A,m,D,left-1)}
      else{const m=mix(D,A,.5);go(A,B,m,left-1);go(m,B,D,left-1)}
      return
     }
     const P=[A,B,D],h=P.map((q,j)=>f[j]-cutWave200(c,q)),two=[]
     for(let j=0;j<3;j++){const n=(j+1)%3;if(h[j]>0!==h[n]>0)two.push(mix(P[j],P[n],h[j]/(h[j]-h[n])))}
     const part=two.length===2&&(set.length>1?trim(...two,set,number):[0,1]);if(part)put(i,two,part)
    }
    const at=k=>[p[k*3],p[k*3+1],p[k*3+2]];for(let k=from;k<to;k+=3)go(at(I[k]),at(I[k+1]),at(I[k+2]),16)
    return
   }
   for(let k=from;k<to;k+=3){
    const a=I[k]*3,b=I[k+1]*3,d=I[k+2]*3
    const u=c[0]*p[a]+c[1]*p[a+1]+c[2]*p[a+2]-c[3],v=c[0]*p[b]+c[1]*p[b+1]+c[2]*p[b+2]-c[3],w=c[0]*p[d]+c[1]*p[d+1]+c[2]*p[d+2]-c[3]
    if(u>0===v>0&&v>0===w>0)continue
    const two=[]
    for(const [x,y,s,t] of [[a,b,u,v],[b,d,v,w],[d,a,w,u]])if(s>0!==t>0){const r=s/(s-t);two.push([0,1,2].map(j=>p[x+j]+(p[y+j]-p[x+j])*r))}
    const part=set.length>1?trim(...two,set,number):[0,1]
    if(part)put(i,two,part)
   }
   })
  })
  if(which==='thread'){
   out.length=0
   for(const t of turns.list){
    const set=setOf(t.part)
    set?.forEach((c,number)=>{
     if(meets(reach(me.groups[t.part]||all[0]),c))for(const two of thin(t,c)){
      const part=set.length>1?trim(...two,set,number):[0,1]
      if(part)put(t.part,two,part)
     }
    })
   }
  }
  gl.bindVertexArray(section.array);gl.bindBuffer(gl.ARRAY_BUFFER,section.buffer);gl.bufferData(gl.ARRAY_BUFFER,Int16Array.from(out),gl.DYNAMIC_DRAW);layout[0]()
  section.n=out.length/8;section.key=key
  return section
 }
 /** turn: the matrix, eye: [x, y, half of the seen height or width], look: colours of the tags, some: something is lit, lines: without the surfaces.
  * cut: the planes [x, y, z, how far] that cut the whole model, an array with notch (CUT200); cuts: the same for single components by their numbers, edge: the numbers of the outlined ones, ring: its colour,
  * tint: for every component null or {rgb, glass: how much is seen through it, 0 to 1}, picks: the numbers of the chosen ones, green and outlined,
  * fade: for every component put out how much of it is seen all the same, 0 to 1. */
 function draw(turn,eye,look,ink,some,lines,cut,selected,focus,cuts,edge,ring,tint,picks,fade,other,trail,rough,edges=true,ghosts=null,marks=null,previewParts=null){
  const green=picks?.length?{rgb:[.33,.85,.45],glass:0}:null
  if(!full||gl.isContextLost())return
  const set=pickSet(eye[2],rough),groups=set.groups,quick=set!==full
  if(quick)selected=null
  const seen=near(turn,eye),wide=groups.length?groups:[{n:set.count[0],offset:0}],planes=new Map(),planeOf=i=>{if(!planes.has(i))planes.set(i,marks?cuts?.get(i):shift(i,cuts?.get(i)||null));return planes.get(i)}
  const s0=a=>[...a]
  // size: [w, h, ratio] of a picture made aside (99-solid-thumb200.js), else the canvas is as large as its place on the page.
  const ratio=me.size?.[2]||devicePixelRatio||1,w=me.size?.[0]||Math.round(canvas.clientWidth*ratio),h=me.size?.[1]||Math.round(canvas.clientHeight*ratio)
  if(!w||!h)return
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  // The same as the last time but for the outline: the finished picture is put back.
  const key=!quick&&!me.size&&me.groups.length>1&&JSON.stringify([w,h,stamp,s0(turn),eye,s0(look),ink,some,lines,edges,ghosts,marks,cut,cut?.notch,selected,focus,[...cuts||[]].map(([i,s])=>[i,s,s.notch]),picks,fade,other,trail,[...off],own,spread?.now])
  const same=key&&still?.key===key&&still.tint===tint
  if(!same&&still)still.key=''
  gl.viewport(0,0,w,h);gl.colorMask(true,true,true,true);gl.disable(gl.STENCIL_TEST);gl.depthMask(true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  const side=Math.min(w,h),view=[eye[0],eye[1],side/w/eye[2],side/h/eye[2]]
  const highlight=focus&&groups.length,markedParts=green&&new Set(picks),hits=highlight&&new Set(focus.places||focus.ids)
  const lit=(g,i)=>markedParts?.has(i)||(focus.places?hits.has(i):g.ids.some(id=>hits.has(id)))
  // Keep edges only on the highlighted components, not the transparent context.
  const drawn=fresh(set,edges&&highlight?groups.map((g,i)=>+lit(g,i)):null),{arrays,count,solos}=drawn
  const layers=[{cut,base:cut,arrays,count,all:!off.size&&!solos.size&&!seen,has:i=>!off.has(i)&&!solos.has(i)&&(!seen||seen[i])}]
  for(const [i,s] of solos)if(!off.has(i)&&(!seen||seen[i]))layers.push({cut:planeOf(i),base:cuts?.get(i),own:i,arrays:[arrays[0],...s.arrays],count:s.count,has:k=>k===i})
  // By one plane most parts are either whole or gone: the gone ones are not drawn, the whole ones need no counting of their faces (caps).
  for(const l of layers){
   if(l.base?.length!==1||!me.mesh||!me.groups.length||marks&&spread?.now)continue
   const c=l.base[0],was=l.has,side=me.groups.map(g=>{const b=reach(g);if(meets(b,c))return 0;let s=-c[3];for(let j=0;j<3;j++)s+=c[j]*(b[2*j]+b[2*j+1])/2;return s>0?1:-1})
   l.all=false;l.has=i=>side[i]!==1&&was(i);l.crossed={...l,has:i=>side[i]===0&&was(i)};l.whole={...l,cut:null,has:i=>side[i]===-1&&was(i)}
  }
  const clip=(at,set,skip=-1)=>{
   const n=set?.length||0
   gl.uniform1i(at.cuts,n);gl.uniform1i(at.notch,n&&set.notch?1:0);gl.uniform1i(at.skip,skip)
   if(n){gl.uniform4fv(at.cut,set.flatMap(c=>c.slice(0,4)));gl.uniform4fv(at.wave,set.flatMap(c=>c.length>4?c.slice(4):[0,0,0,0]))}
  }
  /** The cut face of the plane c, eight numbers long when it is wavy: then a net over the place of the parts it cuts, who. */
  const face=(at,c,who)=>{
   const wavy=c[4]>0;gl.uniform4fv(at.plane,c.slice(0,4));gl.uniform4fv(at.crest,wavy?c.slice(4):[0,0,0,0])
   if(!wavy)return gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
   const [u,v]=cutBasis200(c),b=[Infinity,Infinity,-Infinity,-Infinity]
   for(const i of who){const {c:m,r}=ball(i);[u,v].forEach((e,j)=>{const x=m[0]*e[0]+m[1]*e[1]+m[2]*e[2];b[j]=Math.min(b[j],x-r);b[2+j]=Math.max(b[2+j],x+r)})}
   gl.uniform4f(at.area,b[0],b[1],b[2]-b[0],b[3]-b[1]);gl.drawArrays(gl.TRIANGLES,0,240*240*6)
  }
  /** The hatched faces of a section. A ray through a closed shell hits an odd number of the faces kept by one plane only in the material, so
   * every plane has a count of its own; that of a single plane comes with the drawing of the faces. shell(): these faces, mask(): what may be written. */
  const caps=(set,shell,mask,paint,alpha,who=[])=>{
   set.forEach((c,k)=>{
    if(set.length>1){
     gl.enable(gl.STENCIL_TEST);gl.stencilMask(1);gl.clear(gl.STENCIL_BUFFER_BIT);gl.stencilFunc(gl.ALWAYS,0,1);gl.stencilOp(gl.KEEP,gl.INVERT,gl.INVERT)
     gl.colorMask(false,false,false,false);gl.depthMask(false);gl.disable(gl.DEPTH_TEST)
     const {p,at}=program(4,[c])
     gl.useProgram(p);gl.bindVertexArray(arrays[0]);gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);gl.uniform1i(at.only,0);clip(at,[c])
     shell();gl.enable(gl.DEPTH_TEST);mask()
    }
    gl.stencilFunc(gl.EQUAL,1,1);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP)
    const {p,at}=program(2,set)
    gl.useProgram(p);gl.bindVertexArray(null);gl.depthFunc(gl.LEQUAL)
    gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);gl.uniform1f(at.lift,0);gl.uniform4f(at.paint,...paint);gl.uniform1f(at.alpha,alpha);gl.uniform1f(at.side,k);clip(at,set,k)
    face(at,c,who)
   })
   gl.disable(gl.STENCIL_TEST)
  }
  const draw=(list,colour,width,over)=>{
    if(!list.length)return
    const {p,at}=programs[1]
    const {array,n}=paths(list,JSON.stringify([spread.now,list]))
    gl.useProgram(p);gl.bindVertexArray(array);gl.enable(gl.DEPTH_TEST);gl.depthMask(false)
    gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);clip(at,null);gl.uniform4fv(at.look,new Float32Array(64));gl.uniform1i(at.only,0);gl.uniform1i(at.some,0);gl.uniform1i(at.signs,0)
    gl.uniform3fv(at.ink,colour);gl.uniform2f(at.size,w,h);gl.uniform1f(at.width,width*ratio)
    for(const [side,alpha] of over?[[gl.ALWAYS,1]]:[[gl.GREATER,.35],[gl.LEQUAL,1]]){gl.depthFunc(side);gl.uniform1f(at.alpha,alpha);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)}
   }
  if(!same){
  const pass=(...how)=>layers.forEach(l=>layer(l,...how))
  const layer=({cut,base:sliced,arrays,count:own,all,has},i,only,alpha,hidden,ghost=false,glass=false)=>{
   const {p,at}=program(i&&1,cut)
   gl.useProgram(p);gl.bindVertexArray(arrays[i]);gl.depthFunc(hidden?gl.GREATER:gl.LEQUAL)
   gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);clip(at,cut);gl.uniform4fv(at.look,look);gl.uniform1i(at.only,+only);gl.uniform1f(at.alpha,alpha)
   if(i){gl.uniform1i(at.some,+some);gl.uniform1i(at.signs,+lines);gl.uniform3fv(at.ink,ink);gl.uniform2f(at.size,w,h);gl.uniform1f(at.width,(lines?1.35:1.15)*ratio);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,own[i+1])}
   else{
    gl.uniform4fv(at.selected,selected||[0,0,0,0])
    gl.uniform4f(at.paint,0,0,0,0)
    if(highlight&&!ghost)gl.uniform4fv(at.look,new Float32Array([.18,.78,.94,0,.55,.4,.97,0]))
    if(all&&!highlight&&!tint&&!green)gl.drawElements(gl.TRIANGLES,count[0],count[1],0)
    else{
    // Neighbours of one colour go in one call: hundreds of calls held back the turn.
    let run=null
    const flush=()=>{
     if(!run)return
     const {t,clear}=run
     if(clear)gl.uniform1f(at.alpha,1-t.glass)
     if(t)gl.uniform4f(at.paint,...t.rgb,1);else gl.uniform4f(at.paint,0,0,0,0)
     gl.drawElements(gl.TRIANGLES,run.n,count[1],run.offset);run=null
    }
    ;wide.forEach((g,i)=>{
     if(!has(i)||highlight&&lit(g,i)===ghost)return flush()
     const t=markedParts?.has(i)?green:(!highlight||ghost)&&tint?.[i]||null,clear=!!t?.glass&&!cut&&!sliced&&!ghost
     // What is seen through is drawn after all the rest. In a section it is whole: the cut needs its faces.
     if(clear!==glass)return flush()
     if(run&&run.t===t)run.n+=g.n
     else{flush();run={t,clear,n:g.n,offset:g.offset}}
    })
    flush()
    }
   }
  }
  const strokes=(only,alpha,hidden)=>{pass(1,only,alpha,hidden);pass(2,only,alpha,hidden)}
  // Without the surfaces they still tell which line is behind.
  gl.colorMask(!lines,!lines,!lines,!lines)
  for(const l of layers){
  const cut=l.cut
  if(cut?.length===1){
   gl.enable(gl.STENCIL_TEST);gl.stencilMask(1);gl.clearStencil(0);gl.clear(gl.STENCIL_BUFFER_BIT)
   gl.stencilFunc(gl.ALWAYS,0,1);gl.stencilOp(gl.KEEP,gl.INVERT,gl.INVERT)
  }
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1)
  if(l.crossed){layer(l.crossed,0,false,1);gl.disable(gl.STENCIL_TEST);layer(l.whole,0,false,1);gl.enable(gl.STENCIL_TEST)}else layer(l,0,false,1)
  gl.disable(gl.POLYGON_OFFSET_FILL)
  if(cut){
   caps(cut,()=>{
    let run=null
    const flush=()=>{if(run)gl.drawElements(gl.TRIANGLES,run.n,count[1],run.offset);run=null}
    ;wide.forEach((g,i)=>{
     if(!l.has(i)||highlight&&!lit(g,i))return flush()
     if(run)run.n+=g.n;else run={n:g.n,offset:g.offset}
    })
    flush()
   },()=>{gl.colorMask(!lines,!lines,!lines,!lines);gl.depthMask(true)},[0,0,0,0],1,l.own==null?[]:[l.own])
  }
  }
  gl.colorMask(true,true,true,true);gl.depthMask(false)
  // What is lit inside the part is seen through it.
  if(some&&!lines)pass(0,true,.3,true)
  if(lines&&!me.thumbnail)strokes(false,.3,true)
  if(highlight)pass(0,false,.115,false,true)
  // The same indexed triangles as the solid, depth tested and clipped. Hidden surfaces stay hidden.
  if(marks?.length&&!quick){
   const {p,at}=program(0,cut)
   gl.useProgram(p);gl.bindVertexArray(arrays[0]);gl.depthFunc(gl.LEQUAL)
   gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);clip(at,cut)
   gl.uniform1i(at.only,0);gl.uniform1f(at.alpha,1);gl.uniform4f(at.selected,0,0,0,0)
   gl.uniform4f(at.paint,1,.58,.08,1)
   for(const m of marks)if(!off.has(m.group)){
    clip(at,planeOf(m.group)||cut)
    gl.drawElements(gl.TRIANGLES,m.count,count[1],m.start*(count[1]===gl.UNSIGNED_SHORT?2:4))
   }
  }
  if(edges||lines)strokes(false,1)
  // The outlines in the sections: pale: of what is put out and still seen through.
  const contour=(pale,thread)=>{
   if(!(cut||cuts?.size)||lines||!me.mesh)return
   // Only what has a hatched section: not what is put out, and beside a lit component not the pale ones.
   const shown=i=>pale?off.has(i)&&fade[i]>0:!off.has(i)&&(!highlight||lit(me.groups[i],i)),key=JSON.stringify([spread?.now?.turn,cut,cut?.notch,[...cuts||[]].map(([i,s])=>[i,s,s.notch]),[...off],pale?fade.map(x=>+(x>0)).join(''):highlight&&[focus,picks]])
   // Contours use the original vertices. Undo the current motion and scale of the step's plane.
   const localCut=i=>{
    if(!shown(i))return null
    const now=spread?.now
    const plane=cuts?.get(i)||cut
    if(!marks||!now||!plane?.length)return plane
    const [x,y,z,d]=plane[0],v=spread.parts[i].now
    return [[x,y,z,d/now.scale-now.amount*(x*v[0]+y*v[1]+z*v[2])]]
   }
   const {array,n}=contours(thread?'thread':pale?'pale':'whole',key,localCut),{p,at}=programs[1]
   gl.useProgram(p);gl.bindVertexArray(array);gl.depthFunc(gl.LEQUAL)
   gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);clip(at,null);gl.uniform4fv(at.look,look);gl.uniform1i(at.only,0);gl.uniform1i(at.some,0);gl.uniform1i(at.signs,0)
   gl.uniform3fv(at.ink,ink);gl.uniform2f(at.size,w,h);gl.uniform1f(at.width,(thread?1:2)*ratio);gl.uniform1f(at.alpha,pale?.65:1)
   gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)
  }
  // The copy has other faces under the threads.
  if(turns&&!lines&&!quick){
   const seen=i=>!off.has(i)&&(!highlight||lit(me.groups[i],i))
   winding(turn,view,layers.map((l,i)=>({set:l.base,clip:at=>clip(at,l.base),solo:i?l.own:null})),ink,other||ink,seen)
   contour(false,true)
  }
  // Red over the hatching: both parts of a found pair are cut there. One bit of the stencil for each of them.
  if(reds.length&&!spread&&!(quick&&reds.length>6)&&(cut||cuts?.size)&&!lines&&me.mesh&&groups.length){
   gl.enable(gl.STENCIL_TEST);gl.clearStencil(0);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INVERT)
   for(const {a,b,good} of reds){
    const set=cuts?.get(a)||cut,other=cuts?.get(b)||cut
    if(!set||set!==other&&(String(set)!==String(other)||set.notch!==other.notch)||off.has(a)||off.has(b)||highlight&&!lit(me.groups[a],a)&&!lit(me.groups[b],b))continue
    const x=reach(me.groups[a]),y=reach(me.groups[b])
    set.forEach((plane,k)=>{
    if(!meets(x.map((v,i)=>i%2?Math.min(v,y[i]):Math.max(v,y[i])),plane))return
    gl.stencilMask(3);gl.clear(gl.STENCIL_BUFFER_BIT);gl.stencilFunc(gl.ALWAYS,0,3)
    gl.disable(gl.DEPTH_TEST);gl.colorMask(false,false,false,false)
    let {p,at}=program(4,[plane])
    gl.useProgram(p);gl.bindVertexArray(arrays[0]);gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);clip(at,[plane]);gl.uniform1i(at.only,0)
    ;[a,b].forEach((i,k)=>{const g=groups[i];gl.stencilMask(1<<k);gl.drawElements(gl.TRIANGLES,g.n,count[1],g.offset)})
    gl.stencilMask(0);gl.stencilFunc(gl.EQUAL,3,3);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.colorMask(true,true,true,true)
    ;({p,at}=program(6,set))
    gl.useProgram(p);gl.bindVertexArray(null);gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);gl.uniform1f(at.lift,.0015);clip(at,set,k)
    const some=good.slice(0,8);gl.uniform1i(at.spots,some.length)
    if(some.length){gl.uniform4fv(at.spot,some.flatMap(g=>[...g.c,g.r2]));gl.uniform4fv(at.way,some.flatMap(g=>[...g.axis,g.half]))}
    face(at,plane,[a,b])
    })
   }
   gl.stencilMask(1);gl.disable(gl.STENCIL_TEST)
  }
  contour(false)
  if(some)strokes(true,.75,true)
  if(tint&&!lines)pass(0,false,1,false,false,true)
  // First only their depth: of what is put out the nearest surface is seen, not all of them one through another.
  if(fade&&!lines&&groups.length){
   // In a section they are solid as the others: hatched, in their own colour. Parts of one plane, colour and transparency go together.
   const sorts=[]
   groups.forEach((g,i)=>{
    const shown=off.has(i)&&fade[i]
    if(!shown||seen&&!seen[i])return
    const t=tint?.[i]||null,plane=planeOf(i)||cut||null
    let s=sorts.find(s=>s.t===t&&s.seen===shown&&s.plane===plane)
    if(!s)sorts.push(s={t,seen:shown,plane,runs:[],who:[]})
    s.who.push(i);const run=s.runs.at(-1)
    if(run?.next===i){run.n+=g.n;run.next++}else s.runs.push({n:g.n,offset:g.offset,next:i+1})
   })
   gl.depthFunc(gl.LEQUAL);gl.stencilMask(1);gl.clearStencil(0)
   for(const depth of [true,false]){
    gl.colorMask(!depth,!depth,!depth,!depth);gl.depthMask(depth)
    for(const {t,seen,plane,runs,who} of sorts){
     const alpha=seen*(1-(t?.glass||0)),{p,at}=program(0,plane)
     if(plane?.length===1){gl.enable(gl.STENCIL_TEST);gl.clear(gl.STENCIL_BUFFER_BIT);gl.stencilFunc(gl.ALWAYS,0,1);gl.stencilOp(gl.KEEP,gl.INVERT,gl.INVERT)}
     gl.useProgram(p);gl.bindVertexArray(arrays[0])
     gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);gl.uniform4fv(at.look,look);gl.uniform1i(at.only,0);gl.uniform4f(at.selected,0,0,0,0)
     clip(at,plane);gl.uniform1f(at.alpha,alpha)
     if(t)gl.uniform4f(at.paint,...t.rgb,1);else gl.uniform4f(at.paint,0,0,0,0)
     const shell=()=>{for(const r of runs)gl.drawElements(gl.TRIANGLES,r.n,count[1],r.offset)}
     shell()
     if(plane)caps(plane,shell,()=>{gl.colorMask(!depth,!depth,!depth,!depth);gl.depthMask(depth)},[...(t?.rgb||look.slice(0,3)),1],alpha,who)
    }
   }
   gl.depthMask(false);contour(true)
   // «Линии на скрытых»: as pale as the parts themselves, but still to be seen. One call for the parts of one paleness and one section.
   if(ghosts){
    const by=new Map()
    for(const i of [...off].sort((a,b)=>a-b))if(fade[i]>0){const k=fade[i]+'|'+(cuts?.has(i)?i:'');if(!by.has(k))by.set(k,[]);by.get(k).push(i)}
    const lists=[...by.values()]
    paleLines(drawn,lists).forEach((one,j)=>{
     const i=lists[j][0],plane=planeOf(i)||cut||null,{p,at}=program(1,plane)
     gl.useProgram(p);gl.depthFunc(gl.LEQUAL);gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);clip(at,plane);gl.uniform4fv(at.look,new Float32Array(64));gl.uniform1i(at.only,0);gl.uniform1i(at.some,0);gl.uniform1i(at.signs,0)
     gl.uniform3fv(at.ink,ghosts.slice(0,3));gl.uniform2f(at.size,w,h);gl.uniform1f(at.width,1.15*ratio);gl.uniform1f(at.alpha,Math.min(1,.4+.75*fade[i])*ghosts[3])
     one.arrays.forEach((a,k)=>{if(one.counts[k]){gl.bindVertexArray(a);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,one.counts[k])}})
    })
   }
  }
  if(dots&&!spread){
   const {p,at}=programs[3]
   gl.useProgram(p);gl.bindVertexArray(dots.array);gl.disable(gl.DEPTH_TEST)
   gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);clip(at,dots.whole?null:cut);gl.uniform1f(at.width,3*ratio)
   gl.drawArrays(gl.POINTS,0,dots.n)
  }
  // The ways of the moved parts: of the chosen, the lit and the one under the pointer, or of all. What stands before a line only dims it.
  if(spread?.now&&trail&&me.groups.length&&!lines){
   const marked=i=>markedParts?.has(i)||!!highlight&&lit(me.groups[i],i)
   const all=me.groups.map((g,i)=>i).filter(i=>!off.has(i))
   if(trail.all)draw(all.filter(i=>!marked(i)),trail.ink,1)
   draw(all.filter(marked),other||trail.ink,1.6)
  }
  if(key)hold(w,h,key,tint)
  }else{
   const {p,at}=programs[9]
   gl.useProgram(p);gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,still.map);gl.uniform1i(at.mask,0);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.BLEND)
  }
  // The way of the part under the pointer goes over the finished picture.
  if(spread?.now&&trail&&!lines&&edge?.length)draw(edge.filter(i=>!off.has(i)&&!markedParts?.has(i)),other||trail.ink,1.6,true)
  // Every chosen part has its own line, so that the border of two neighbours is seen; a lot of them get one common line.
  // The batch picker previews exact mesh occurrences, including future steps.
  // Overlay their silhouettes on the cached frame without changing visibility or picks.
  const rings=previewParts?[previewParts]:picks?.length?picks.length>12?[picks]:picks.map(i=>[i]):[]
  if(!previewParts&&edge?.length&&!(edge.length===1&&picks?.includes(edge[0])))rings.push(edge)
  if(me.groups.length)for(const edge of rings){
   if(mask?.w!==w||mask.h!==h){
    if(mask){gl.deleteTexture(mask.map);gl.deleteFramebuffer(mask.frame)}
    mask={w,h,map:gl.createTexture(),frame:gl.createFramebuffer()}
    gl.bindTexture(gl.TEXTURE_2D,mask.map);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
    gl.bindFramebuffer(gl.FRAMEBUFFER,mask.frame);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mask.map,0)
   }
   gl.bindFramebuffer(gl.FRAMEBUFFER,mask.frame);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND)
   let p,at
   gl.bindVertexArray(arrays[0])
   for(const i of edge){
    const g=groups[i],set=previewParts?null:planeOf(i)||cut;if(!g)continue
    ;({p,at}=program(4,set));gl.useProgram(p);gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);gl.uniform1i(at.only,0);clip(at,set);gl.drawElements(gl.TRIANGLES,g.n,count[1],g.offset)
   }
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.BLEND)
   ;({p,at}=programs[5])
   gl.useProgram(p);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,mask.map)
   gl.uniform1f(at.wash,previewParts ? .52 :0)
   gl.uniform1i(at.mask,0);gl.uniform3fv(at.ink,previewParts?[1,.69,.12]:ring);gl.uniform1f(at.width,Math.max(2,2.5*ratio));gl.drawArrays(gl.TRIANGLES,0,3)
  }
  gl.bindVertexArray(null)
 }
 function hold(w,h,key,tint){
  if(still?.w!==w||still.h!==h){
   if(still){gl.deleteTexture(still.map);gl.deleteFramebuffer(still.frame)}
   still={w,h,map:gl.createTexture(),frame:gl.createFramebuffer()};gl.bindTexture(gl.TEXTURE_2D,still.map);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h)
   for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST)
   gl.bindFramebuffer(gl.FRAMEBUFFER,still.frame);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,still.map,0)
  }
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,still.frame);gl.colorMask(true,true,true,true)
  gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  still.key=key;still.tint=tint
 }
 /** The middle and the reach of a component where it stands now. */
 function ball(i){
  const b=reach(me.groups[i]),now=spread?.now,by=now&&spread.parts[i].now,c=[0,1,2].map(j=>(b[2*j]+b[2*j+1])/2),r=Math.hypot(b[1]-b[0],b[3]-b[2],b[5]-b[4])/2
  return now?{c:c.map((v,j)=>(v+by[j]*now.amount)*now.scale),r:r*now.scale}:{c,r}
 }
 /** From nearby: which components are in the frame. null: all of them may be. */
 function near(turn,eye){
  if(eye[2]>.6||me.groups.length<2||!me.mesh)return null
  const w=me.size?.[0]||canvas.width,h=me.size?.[1]||canvas.height,side=Math.min(w,h)||1,X=eye[2]*w/side*30000,Y=eye[2]*h/side*30000
  return me.groups.map((g,i)=>{const {c,r}=ball(i),at=j=>turn[j]*c[0]+turn[3+j]*c[1]+turn[6+j]*c[2]-eye[j]*30000;return Math.abs(at(0))<=X+r&&Math.abs(at(1))<=Y+r})
 }
 /** What to draw while something moves: a copy whose cells are no more than a few dots at this distance, else the whole model. */
 function pickSet(size,rough){
  if(!rough||!light.length)return full
  const best=light.find(s=>s.grid===(size>.4?60:20))
  if(size<=.4&&size>.13&&!best)lighten(20)
  return size>.13&&(best||size>.2&&light[0])||full
 }
 /** Which components are seen from here and where: by a small picture with their numbers instead of colours. [{at: a place in the middle of what is seen, size: how many
  * dots of it}], null: hidden behind the others. */
 let names=null
 function anchors(turn,eye,cut,cuts,guideMode){
  if(!full||gl.isContextLost()||!me.groups.length)return []
  const {arrays,count,groups}=fresh(light.length&&eye[2]>.4?light[0]:full),w=canvas.width>>2,h=canvas.height>>2,side=Math.min(w,h),found=groups.map(()=>null)
  if(!side)return found
  if(names?.w!==w||names.h!==h){
   if(names){gl.deleteFramebuffer(names.frame);gl.deleteRenderbuffer(names.map);gl.deleteRenderbuffer(names.depth)}
   names={w,h,frame:gl.createFramebuffer(),map:gl.createRenderbuffer(),depth:gl.createRenderbuffer()};gl.bindFramebuffer(gl.FRAMEBUFFER,names.frame)
   for(const [at,kind,to] of [[names.map,gl.RGBA8,gl.COLOR_ATTACHMENT0],[names.depth,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){gl.bindRenderbuffer(gl.RENDERBUFFER,at);gl.renderbufferStorage(gl.RENDERBUFFER,kind,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,to,gl.RENDERBUFFER,at)}
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,names.frame);gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.disable(gl.STENCIL_TEST);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.colorMask(true,true,true,true)
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  const zoom=[side/w/eye[2],side/h/eye[2]]
  gl.bindVertexArray(arrays[0])
  groups.forEach((g,i)=>{
   if(off.has(i)||!g.n)return
   const set=(guideMode?cuts?.get(i):shift(i,cuts?.get(i)))||cut,n=set?.length||0,{p,at}=program(8,set)
   gl.useProgram(p);gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,[eye[0],eye[1],...zoom]);gl.uniform1i(at.only,0)
   gl.uniform1i(at.cuts,n);gl.uniform1i(at.notch,n&&set.notch?1:0);gl.uniform1i(at.skip,-1);if(n){gl.uniform4fv(at.cut,set.flatMap(c=>c.slice(0,4)));gl.uniform4fv(at.wave,set.flatMap(c=>c.length>4?c.slice(4):[0,0,0,0]))}
   gl.uniform2f(at.name,((i+1)&255)/255,(i+1>>8)/255);gl.drawElements(gl.TRIANGLES,g.n,count[1],g.offset)
  })
  const dots=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,dots);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindVertexArray(null);gl.enable(gl.BLEND)
  const sums=groups.map(()=>[0,0,0,Infinity,0]),each=fn=>{for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){const i=dots[k]+dots[k+1]*256-1;if(i>=0&&i<sums.length)fn(sums[i],x,y,k)}}
  each((s,x,y)=>{s[0]+=x;s[1]+=y;s[2]++});each((s,x,y,k)=>{const d=(x-s[0]/s[2])**2+(y-s[1]/s[2])**2;if(d<s[3]){s[3]=d;s[4]=k}})
  sums.forEach((s,i)=>{
   if(s[2]<2)return
   const k=s[4],x=k/4%w,y=Math.floor(k/4/w),z=-((dots[k+2]*256+dots[k+3])/65535*2-1)/.9,q=[((x+.5)/w*2-1)/zoom[0]+eye[0],((y+.5)/h*2-1)/zoom[1]+eye[1],z]
   found[i]={at:[0,1,2].map(j=>(turn[3*j]*q[0]+turn[3*j+1]*q[1]+turn[3*j+2]*q[2])*30000),size:s[2]}
  })
  return found
 }
 try{init()}catch{return null}
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
 canvas.addEventListener('webglcontextrestored',()=>{const was=[...off],kept=own;init();load(part);hide(was);split(kept);me.restored?.();me.changed?.()})
 if(!surface){
  new ResizeObserver(()=>me.changed?.()).observe(canvas)
  new MutationObserver(()=>me.changed?.()).observe(document.documentElement,{attributes:true})
 }
 stages200.set(key,me)
 return me
}
/** shown(on): the part has appeared or gone. plain: a preview (99-solid-preview.js) without signs; there the wheel brings closer, the right button turns as in КОМПАС (so does the left one), with Ctrl it brings closer by a drag, the pressed wheel moves, Shift+wheel is left to the rows. */
function classView200(host,shown=()=>{},plain=false){
 host.innerHTML=plain?'<div class="stage200" role="img" aria-label="Объёмная деталь. Поворот мышью"></div><button type="button" data-home title="Вернуть изометрию">Изометрия</button>':'<div class="drawHead74"><span class="muted">Признаки на детали</span><button type="button" data-home title="Вернуть изометрию">Изометрия</button></div><div class="stage200" tabindex="0" role="img" aria-label="Деталь в изометрии. Поворот мышью или стрелками, сдвиг правой кнопкой, приближение колёсиком"></div><div class="legend200"></div><small class="muted"></small>'
 const box=host.querySelector('.stage200'),none=document.createElement('div'),legend=host.querySelector('.legend200')||none,note=host.querySelector('small')||none,back=host.querySelector('[data-home]'),WHOLE=1.04,key=plain?host:'class'
 let distance=0,applied=0,loose=false,winds=null,trails=false,rough=false,calm=0,grab=null,spots=null
 /** Something moves: a big model is drawn by its light copy until it stands still. */
 const hurry=()=>{rough=true;clearTimeout(calm);calm=setTimeout(()=>{rough=false;later()},180)}
 const framed=new Set()
 let positionOutline=null,previewParts=null
 let focusIds=[],places=null,tint=null,fade=null,part=null,hot=[],frame=0,eye=[0,0,WHOLE],bare=false,edges=true,ghosts=0,stage=null,dragged=false,pivot=[0,0,0]
 // The rows: to the right, up, to the eye. The part is seen as it is, not in a mirror.
 const home=(()=>{const cz=Math.cos(-.7854),sz=Math.sin(-.7854),ct=Math.cos(.6155),st=Math.sin(.6155);return [cz,sz*st,-sz*ct,-sz,cz*st,-cz*ct,0,ct,st]})()
 let guide=null
 let defaultPose=home,pose=home
 const start=()=>{pose=defaultPose;eye=[0,0,WHOLE];pivot=[0,0,0]}
 /** Turns after the pointer: x to the right, y down (radians), about the axis in the screen across the movement, from any side and without a
  * stop. The place under the pointer (pivot) stays where it is on the screen. */
 function spin(x,y){
  const angle=Math.hypot(x,y)
  if(!angle)return
  const at=m=>[0,1].map(i=>(m[i]*pivot[0]+m[3+i]*pivot[1]+m[6+i]*pivot[2])/30000),was=at(pose)
  const u=x/angle,v=-y/angle,c=Math.cos(angle),s=Math.sin(angle),next=[]
  for(let i=0;i<9;i+=3){
   const [a,b,z]=pose.slice(i,i+3),along=u*a+v*b,k=along*(c-1)+z*s
   next.push(a+u*k,b+v*k,z*c-along*s)
  }
  // The rows stay square to each other after thousands of small turns.
  const row=i=>[next[i],next[3+i],next[6+i]],unit=r=>{const l=Math.hypot(...r);return r.map(n=>n/l)}
  const right=unit(row(0)),up0=row(1),off=right.reduce((n,r,i)=>n+r*up0[i],0),up=unit(up0.map((n,i)=>n-off*right[i]))
  const out=[right[1]*up[2]-right[2]*up[1],right[2]*up[0]-right[0]*up[2],right[0]*up[1]-right[1]*up[0]]
  pose=[0,1,2].flatMap(i=>[right[i],up[i],out[i]])
  const now=at(pose);eye=[eye[0]+now[0]-was[0],eye[1]+now[1]-was[1],eye[2]]
 }
 /** aside: {ink, line} — the picture is drawn for paper, not for the screen. */
 function paint(at=0,aside=null){
  if(!aside)frame=0
  if(!part||!box.isConnected||!stage)return
  back.style.visibility=pose===defaultPose&&String(eye)===String([0,0,WHOLE])?'hidden':''
  const css=getComputedStyle(box)
  const colour=n=>{const h=css.getPropertyValue('--sign-'+n).trim();return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)},body=colour(bare?'line':'body')
  const look=new Float32Array(64)
  part.tags.forEach((t,i)=>{
   const on=hot.includes(t),k=on||bare&&COLOUR200[t]?1:hot.length||!COLOUR200[t]?0:.5,c=k?colour(COLOUR200[t]):body
   look.set([...c.map((v,j)=>v*k+body[j]*(1-k)),+on],i*4)
  })
  const matrix=new Float32Array(pose)
  if(ruler&&distance!==applied){
   stage.explode(distance,matrix);ruler.loosen(distance>0)
   applied=distance;loose=true
  }
  const fast=rough&&!aside&&stage.quick&&!guide?.marks.length&&!guide?.plane
  if(guide){
   const c=guide.plane
   const plane=c?[[...c.slice(0,3),c[3]*(stage.now?.scale||1)]]:null
   ruler.guidePlane=guide.groups?null:plane
   ruler.guideCuts.clear()
   if(plane&&guide.groups)for(const i of guide.groups)ruler.guideCuts.set(i,plane)
   if(plane&&guide.omit)for(const i of guide.omit)ruler.guideCuts.set(i,[])
  }
  if(loose&&!fast){ruler.explode(stage.settle(),stage.shift);loose=false}
  ruler?.paint(matrix,eye)
  if(ruler)stage.split([...ruler.cuts.keys()])
  // Expand only the visual outline, never the selection used by measurements and edits.
  const over=!aside&&positionOutline?positionOutline(ruler?.over):ruler?.over
  stage.draw(matrix,eye,look,aside?.ink||colour('ink'),!!hot.length,bare,ruler?.cut,ruler?.selected,!guide&&(places||focusIds.length)?{ids:focusIds,places}:null,ruler?.cuts,over,(over?.length||ruler?.picks.length)&&colour('over'),tint,ruler?.picks,fade,plain?colour('over'):null,plain?{all:trails,ink:aside?.line||colour('line')}:null,fast,edges,ghosts?[...aside?.ink||colour('ink'),ghosts]:null,guide?.marks,aside?null:previewParts)
  if(!aside)for(const fn of framed)fn()
 }
 const later=quick=>{if(quick===true)hurry();frame||=requestAnimationFrame(paint)}
 // The camera goes over to another place in a third of a second. Any turn by hand stops it.
 let flight=0,stepTurn=null
 // Step cameras follow the same world-space path as the offline guide. The renderer
 // stores pan in the rotating screen basis, so project the pivot back each frame.
 function flyStep(to){
  const path=guideCameraPath2(guideFrame2({pose,eye}),guideFrame2(to))
  const turn=stepTurn=++flight,at=performance.now()
  function tick(now){
   if(turn!==flight)return
   const t=Math.max(0,(now-at)/guideMoveMs2)
   if(t>=1){
    stepTurn=null
    ;({pose,eye}=to)
   }else{
    const frame=path(t),[x,y,z]=frame.pivot
    pose=frame.pose
    eye=[0,1].map(i=>(pose[i]*x+pose[i+3]*y+pose[i+6]*z)/30000)
    eye.push(1/frame.zoom)
    requestAnimationFrame(tick)
   }
   later(t<1)
  }
  requestAnimationFrame(tick)
 }
 function fly(to){
  const from={pose,eye},at=performance.now(),turn=++flight,span=matchMedia('(prefers-reduced-motion:reduce)').matches?0:350
  const row=(m,i)=>[m[i],m[3+i],m[6+i]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  // The turn between the two poses about one axis in space.
  const A=[0,1,2].map(i=>row(from.pose,i)),B=[0,1,2].map(i=>row(to.pose,i)),angle=Math.acos(Math.max(-1,Math.min(1,(dot(A[0],B[0])+dot(A[1],B[1])+dot(A[2],B[2])-1)/2)))
  let axis=[0,1,2].reduce((s,i)=>{const c=cross(A[i],B[i]);return s.map((v,j)=>v+c[j])},[0,0,0]);const l=Math.hypot(...axis)
  axis=l>1e-6?axis.map(v=>v/l):A[1]
  const step=()=>{
   if(turn!==flight)return
   const t=span?Math.min(1,(performance.now()-at)/span):1,k=1-(1-t)**3
   if(t===1)({pose,eye}=to)
   else{
    const c=Math.cos(angle*k),s=Math.sin(angle*k),turned=A.map(v=>{const x=cross(axis,v),d=dot(axis,v)*(1-c);return v.map((n,j)=>n*c+x[j]*s+axis[j]*d)})
    pose=[0,1,2].flatMap(j=>[turned[0][j],turned[1][j],turned[2][j]])
    // The size goes evenly by eye, so by its logarithm.
    const size=Math.exp(Math.log(from.eye[2])*(1-k)+Math.log(to.eye[2])*k);eye=[from.eye[0]+(to.eye[0]-from.eye[0])*k,from.eye[1]+(to.eye[1]-from.eye[1])*k,size]
    requestAnimationFrame(step)
   }
   hurry();later()
  }
  step()
 }
 let before=null
 /** How much of the overlap of two components a plane across the axis shows: lines go through it, each is inside of both between its crossings. */
 function overlap(a,b,axis,x,lo,hi){
  const {vertices:P,indices:I}=stage.mesh,u=(axis+1)%3,v=(axis+2)%3,N=24,step=(hi[v]-lo[v])/N
  if(!(step>0))return 0
  const lines=i=>{
   const g=stage.groups[i],from=g.offset/I.BYTES_PER_ELEMENT,out=Array.from({length:N},()=>[])
   for(let k=from;k<from+g.n;k+=3){
    const p=I[k]*3,q=I[k+1]*3,r=I[k+2]*3,a0=P[p+axis],a1=P[q+axis],a2=P[r+axis]
    if(a0<x&&a1<x&&a2<x||a0>x&&a1>x&&a2>x)continue
    const b0=P[p+v],b1=P[q+v],b2=P[r+v],d=(a1-a0)*(b2-b0)-(a2-a0)*(b1-b0)
    if(Math.abs(d)<1e-6)continue
    const n0=Math.max(0,Math.ceil((Math.min(b0,b1,b2)-lo[v])/step-.5)),n1=Math.min(N-1,Math.floor((Math.max(b0,b1,b2)-lo[v])/step-.5))
    for(let n=n0;n<=n1;n++){
     const y=lo[v]+(n+.5)*step,s=((x-a0)*(b2-b0)-(a2-a0)*(y-b0))/d,t=((a1-a0)*(y-b0)-(x-a0)*(b1-b0))/d
     if(s>=0&&t>=0&&s+t<=1)out[n].push(P[p+u]+s*(P[q+u]-P[p+u])+t*(P[r+u]-P[p+u]))
    }
   }
   for(const l of out)l.sort((x,y)=>x-y)
   return out
  }
  const A=lines(a),B=lines(b);let sum=0
  for(let n=0;n<N;n++)for(let i=0;i+1<A[n].length;i+=2)for(let j=0;j+1<B[n].length;j+=2)sum+=Math.max(0,Math.min(A[n][i+1],B[n][j+1],hi[u])-Math.max(A[n][i],B[n][j],lo[u]))
  return sum*step
 }
 /** One place of a found pair (99-clash200.js): both parts are cut through the deepest point, the camera comes to it. null: back to the former view. */
 function inspect(f){
  if(!f){
   ruler?.trial(null)
   if(before)fly(before)
   before=null;return
  }
  before??={pose,eye}
  const p=f.points,at=[...f.most.at],to=[...f.most.to],lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
  for(let i=0;i<p.length;i++){const j=i%3;if(p[i]<lo[j])lo[j]=p[i];if(p[i]>hi[j])hi[j]=p[i]}
  const size=hi.map((v,j)=>v-lo[j]),way=to.map((v,j)=>v-at[j]),long=Math.hypot(...way)||1
  // The plane that shows the most of the overlap and holds the depth itself.
  // The deepest point often lies on a face along the plane, where one of the parts is not cut at all: a little aside is tried too.
  let axis=0,place=at[0],top=-1
  // A gap has no overlap: its plane is named (99-solid-more200.js).
  if(f.axis!=null){axis=f.axis;place=at[axis]+.37}
  else for(const j of [0,1,2])for(const way1 of [0,1,-1]){
   const x=at[j]+.37+way1*Math.max(6,Math.min(size[j]*.25,long)),v=overlap(f.a,f.b,j,x,lo,hi)*(1.05-Math.abs(way[j])/long)*(way1?1:1.2)
   if(v>top){top=v;axis=j;place=x}
  }
  at[axis]=to[axis]=place
  const side=pose[3*axis+2]<0?-1:1
  ruler.trial({title:f.title,parts:f.a===f.b?[f.a]:[f.a,f.b],axis,flip:side,at,lo,hi,note:{ends:[at,to],text:f.depth.toLocaleString('ru',{minimumFractionDigits:2,maximumFractionDigits:2})+' мм'}})
  // Facing the cut, a little from above and from the side.
  const n=[0,1,2].map(j=>j===axis?side:0),up0=axis===2?[0,1,0]:[0,0,1],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)}
  const right0=cross(up0,n),out=unit(n.map((v,j)=>v+.3*right0[j]+.3*up0[j])),right=unit(cross(up0,out)),up=cross(out,right),next=[0,1,2].flatMap(j=>[right[j],up[j],out[j]])
  const mid=at.map((v,j)=>(v+to[j])/2),see=[0,1].map(i=>(next[i]*mid[0]+next[3+i]*mid[1]+next[6+i]*mid[2])/30000)
  const half=Math.max(...size.filter((v,j)=>j!==axis),long*2)/2
  fly({pose:next,eye:[...see,Math.min(WHOLE,Math.max(.01,half*3/30000))]})
 }
 const ruler=plain?ruler200(host,box,later):null
 const light=tags=>{const next=part?tags.filter(t=>part.used.includes(t)):[];if(String(next)===String(hot))return;hot=next;later()}
 const half=()=>Math.min(box.clientWidth,box.clientHeight)/2||1
 box.oncontextmenu=e=>{
  e.preventDefault()
  if(dragged){e.stopPropagation();dragged=false}
 }
 box.onpointerdown=e=>{
  flight++
  e.preventDefault();if(!plain)box.focus({preventScroll:true})
  box.setPointerCapture(e.pointerId);dragged=false
  let x=e.clientX,y=e.clientY
  // «Двигать» of the exploded view: the part under the hand goes along the screen, with Shift along the nearest of X, Y, Z.
  const held=grab&&distance&&!ruler?.pin&&e.button===0?ruler?.component(e):null
  if(held!=null){
   const list=ruler.picks.includes(held)?[...ruler.picks]:[held],from=new Map(list.map(i=>[i,[...stage.delta(i)]])),{amount,scale}=stage.now,k=eye[2]/half()*30000/scale/amount
   box.onpointermove=m=>{
    const dx=(m.clientX-x)*k,dy=(y-m.clientY)*k
    if(Math.hypot(m.clientX-x,m.clientY-y)<4&&!dragged)return
    dragged=true
    let by=[0,1,2].map(j=>pose[3*j]*dx+pose[3*j+1]*dy)
    if(m.shiftKey){const see=j=>Math.hypot(pose[3*j],pose[3*j+1])||1e-6,j=[0,1,2].sort((a,b)=>Math.abs(by[b])/see(b)-Math.abs(by[a])/see(a))[0],t=by[j]/Math.max(.05,see(j)**2);by=[0,1,2].map(i=>i===j?t:0)}
    grab.move(new Map([...from].map(([i,d])=>[i,d.map((v,j)=>v+by[j])])))
   }
   box.onlostpointercapture=()=>{box.onpointermove=box.onlostpointercapture=null;if(dragged)grab.done();dragged=false}
   return
  }
  const right=plain&&e.button===2,closer=right&&e.ctrlKey,turn=e.button===0||right&&!closer,r=box.getBoundingClientRect(),px=e.clientX-r.left-r.width/2,py=r.height/2-(e.clientY-r.top)
  // Seen whole, the part turns about its middle: about a place on its surface it left the frame after a few turns. Closer, it turns about the
  // place under the pointer, and beside the part about what is in the middle of the frame.
  if(turn)pivot=eye[2]<.8&&(ruler?.point(e)||ruler?.point({clientX:r.left+r.width/2,clientY:r.top+r.height/2}))||[0,0,0]
  box.onpointermove=m=>{
   const dx=m.clientX-x,dy=m.clientY-y
   if(!e.button&&(ruler?.pin||box.classList.contains("ruler200")||box.classList.contains("facePick200"))&&Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)<=4)return
   if(e.button&&!dragged&&Math.hypot(dx,dy)<4)return
   dragged=e.button!==0
   if(closer)zoom(Math.exp(dy*.01),px,py)
   else if(!turn)eye=[eye[0]-dx/half()*eye[2],eye[1]+dy/half()*eye[2],eye[2]]
   else{
    // Half a turn across the picture, whatever its size. Shift: only along the side the pointer went to.
    const k=Math.PI/2/half(),flat=m.shiftKey&&Math.abs(m.clientX-e.clientX)>=Math.abs(m.clientY-e.clientY)
    spin(m.shiftKey&&!flat?0:dx*k,flat?0:dy*k)
   }
   x=m.clientX;y=m.clientY;hurry();later()
  }
  box.onlostpointercapture=()=>{box.onpointermove=box.onlostpointercapture=null}
 }
 if(plain)box.onmousedown=e=>{if(e.button===1)e.preventDefault()}
 /** Closer to the place x, y (px from the middle, up): it stays where it is. */
 function zoom(by,x,y){
  flight++
  const next=Math.min(WHOLE,Math.max(plain?.01:.06,eye[2]*by));x/=half();y/=half()
  eye=next===WHOLE?[0,0,WHOLE]:[eye[0]+x*(eye[2]-next),eye[1]+y*(eye[2]-next),next];hurry();later()
 }
 box.addEventListener('wheel',e=>{
  if(plain&&e.shiftKey)return
  e.preventDefault();if(plain)e.stopPropagation()
  const r=box.getBoundingClientRect()
  zoom((e.deltaY||e.deltaX)<0?.8:1.25,e.clientX-r.left-r.width/2,r.height/2-(e.clientY-r.top))
 },{passive:false})
 if(!plain)box.onkeydown=e=>{
  const by={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key]
  if(!by)return
  e.preventDefault();e.stopPropagation();flight++;pivot=[0,0,0];spin(...by);later()
 }
 back.onclick=()=>{flight++;start();later()}
 legend.onpointerover=e=>{const c=e.target.closest('[data-colour]')?.dataset.colour;light(c?Object.keys(COLOUR200).filter(t=>COLOUR200[t]===c):[])}
 legend.onpointerleave=()=>light([])
 return {
  /** view: the answer of the server, null — nothing is measured. */
  /** ids: of the rows to light. only: the numbers of the components instead of them, when equal ones must stay dark. */
  focus(ids,only=null){focusIds=ids;places=only;ruler?.focus(ids,only);later()},
  /** The numbers of the components put out by the eye. */
  hide(list){stage?.hide(list);ruler?.hide(list);later()},
  /** For every component put out: how much of it is seen all the same, 0 to 1. */
  fade(list){fade=list.some(x=>x>0)?list:null;later()},
  explode(value){distance=value;hurry();later()},
  /** The directions of the exploded view: solidLay200. */
  burst(to){stage?.burst(to);applied=-1;hurry();later()},
  /** {move(Map: number → how far it is moved), done()}: the hand moves the parts, null: it turns the model. */
  grab(to){grab=to;box.classList.toggle('grab200',!!to)},
  /** Where every component is seen from here (stage.anchors). While something moves, the places of the last look are kept. */
  anchors(){
   if(!stage||!part)return []
   const key=JSON.stringify([pose,eye,stage.gone,[...ruler?.cuts||[]],ruler?.cut,ruler?.cut?.notch,stage.canvas.width,stage.canvas.height])
   if(spots?.key!==key&&!(rough&&spots))spots={key,list:stage.anchors(new Float32Array(pose),eye,ruler?.cut,ruler?.cuts,ruler?.guideMode)}
   spots.list.cut=!!(ruler?.cut||ruler?.guideCuts.size);return spots.list
  },
  /** For every component its share of the way, null: the whole one (99-solid-steps200.js). */
  weights(list,reach){stage?.weights(list,reach);applied=-1;hurry();later()},
  /** fn(): the picture has just been drawn, the signs over it go to their places. */
  refresh:()=>later(),
  front(p){defaultPose=p?wheelPose2(guideBearings2()[4][1],p):home},
  framed(fn){framed.add(fn)},
  positionOutline(fn){positionOutline=fn;later()},
  previewOccurrences(list){
   if(previewParts===list)return
   previewParts=list?.length?list:null;later()
  },
  /** Where the component i is on a sheet w × h of this view, and its size; it is moved apart. */
  place(i,w,h){
   const p=stage?.place(i)
   return p?{...this.spot(p.at,w,h),size:p.size}:{x:-1,y:-1,size:0}
  },
  /** The same for a place in the units of the mesh. */
  spot(at,w,h){
   const half=Math.min(w,h)/2,[x,y]=[0,1].map(j=>(pose[j]*at[0]+pose[3+j]*at[1]+pose[6+j]*at[2])/30000)
   return {x:w/2+(x-eye[0])/eye[2]*half,y:h/2-(y-eye[1])/eye[2]*half}
  },
  /** The middle of the component i in the assembly together, null: of the largest one. */
  middle0(i){const all=stage.groups.map((g,k)=>stage.box(k));return (i==null?all.reduce((a,b)=>b.r>a.r?b:a):all[i]).c},
  /** The middle of a component that is hidden behind the others. */
  middle(i,w,h){return this.spot(stage.middle(i),w,h)},
  /** The view as it is, w × h dots, dark lines for white paper. */
  picture(w,h,ratio){
   const c=document.createElement('canvas');c.width=w;c.height=h
   stage.size=[w,h,ratio];try{paint(0,{ink:[.1,.13,.13],line:[.45,.5,.5]});c.getContext('2d').drawImage(stage.canvas,0,0)}finally{stage.size=null;later()}
   return c
  },
  /** The stage with the whole model as it has just been loaded, for a picture aside. */
  get stage(){later();return stage},
  /** The ways of the moved parts: on: of all of them, else only of the chosen ones and of that under the pointer. */
  trails(on){trails=on;later()},
  show(view){
   previewParts=null
   distance=applied=0;winds=spots=null;loose=false
   focusIds=[];places=tint=fade=before=null;flight++
   stage=view?.faces?.length?classStage200(key):null
   part=stage?view:null;hot=[];start()
   const skip=view?.skip||(view?.faces?.length&&!stage?'Рисунок детали не показан: в этом окне нет WebGL':'')
   host.hidden=!part&&!skip;host.classList.toggle('said200',!part);box.hidden=back.hidden=!part
   note.textContent=part?'':skip
   legend.innerHTML=part?LEGEND200.filter(([c])=>part.used.some(t=>COLOUR200[t]===c)).map(([c,t])=>'<span data-colour="'+c+'"><i class="'+c+'"></i>'+t+'</span>').join(''):''
   shown(!!part)
   if(part){box.append(stage.canvas);stage.changed=later;stage.restored=()=>{applied=-1;stage.threads(winds);later()};stage.load(part);later()}
   ruler?.set(part,stage?.mesh)
   return skip
  },
  light,
  /** The component under the mouse, its number. */
  guideStep(state){
   guide=state;ruler.guideMode=!!state;ruler.guidePlane=null;ruler.guideCuts.clear();later()
  },
  defaultCamera(){flight++;start();later()},
  pinMode(fn){ruler.pin=fn;box.classList.toggle('pinPick2',!!fn)},
  noteSpot(pin,w,h){
   const p=stage.anchor(pin.group,pin.at)
   return ruler.noteVisible(pin.group,p)&&this.spot(p,w,h)
  },
  pinSpot(pin,w,h){
   const p=stage.anchor(pin.group,pin.at)
   return !cutGone200(ruler.guideCuts.get(pin.group)||ruler.guidePlane,...p)&&this.spot(p,w,h)
  },
  pinValid(pin){
   const v=stage?.mesh?.vertices,g=stage?.groups[pin.group]
   const single=pin.group===0&&!stage?.groups?.length
   return !!(v&&(g||single)&&pin.tri?.length===12&&pin.tri.every((x,i,a)=>i%4?v[a[i-i%4]+i%4-1]===x:x>=3*(g?.v0||0)&&x+2<(g?3*g.v1:v.length)))
  },
  component:e=>ruler?.component(e),
  outline(list){ruler?.outline(list)},
  /** The colours of the components by their numbers (99-solid-parts200.js), null: one grey. */
  tint(list){tint=list;later()},
  /** The components chosen with Ctrl. */
  picks:()=>ruler?.picks||[],
  unpick(){ruler?.unpick()},
  /** fn(list): the user has chosen other components in the picture. */
  picked(fn){if(ruler)ruler.picked=fn},
  /** fn(i): the name of a component for the hint under the mouse. */
  named(fn){if(ruler)ruler.named=fn},
  /** One more section of these components together, of none: of the whole model. */
  section(list,name){ruler?.sections.add(list,name)},
  uncut(list){ruler?.sections.drop(list)},
  cut:i=>!!ruler?.sections.has(i),
  exceptAction:i=>!guide&&part?.groups?.length&&!distance?ruler?.sections.exceptAction(i):null,
  /** The sections as they are kept, and back (99-solid-cuts200.js). */
  sections:()=>ruler?.sections.state(),
  resection(list){ruler?.sections.restore(list)},
  inspect,
  /** The look as it is, or back to a former one. */
  get stepMoving(){return stepTurn===flight},
  camera(to,smooth=false){
   if(!to)return {pose,eye}
   if(smooth&&!matchMedia('(prefers-reduced-motion:reduce)').matches)return flyStep(to)
   flight++;({pose,eye}=to);later()
  },
  /** fn(kept): the section of a pair has been closed or kept by its own button. */
  inspected(fn){if(ruler)ruler.sections.done=fn},
  /** The found pairs {a, b, good} of 99-clash200.js: red where a section cuts both parts of one. */
  red(list){stage?.red(list);later()},
  /** fn(on): a section has been opened, moved or closed. */
  sliced(fn){if(ruler)ruler.sliced=fn},
  mesh:()=>part&&stage?.mesh,
  /** The turns of the threads (99-solid-threads200.js), null: none. */
  threads(list){winds=list;stage?.threads(list);later()},
  marks(points,whole){stage?.mark(points,whole);later()},
  /** Only the lines, without the surfaces. */
  edges(on,pale=ghosts){if(edges!==on||ghosts!==pale){edges=on;ghosts=pale;later()}},
  lines(on){if(bare!==on){bare=on;later()}},
  /** Are there surfaces for this line? */
  tags:text=>part?viewTags200(text).filter(t=>part.used.includes(t)):[]
 }
}
/** «Деталь | Линии | Чертёж» over the pictures: one of them takes the whole height. A model from outside the project has no drawing. */
function classLook200(host,lines){
 const bar=host.querySelector('.look200'),sheet=bar.querySelector('[data-show=sheet]')
 let look='part'
 try{if(/^(lines|sheet)$/.test(localStorage.okbspClassLook))look=localStorage.okbspClassLook}catch{}
 const paint=()=>{
  const now=look==='sheet'&&sheet.hidden?'part':look
  if(bar.hidden)delete host.dataset.look;else host.dataset.look=now
  for(const b of bar.children)b.setAttribute('aria-pressed',String(b.dataset.show===now))
  lines(now==='lines')
 }
 bar.onclick=e=>{
  const b=e.target.closest('[data-show]')
  if(!b)return
  look=b.dataset.show;paint();try{localStorage.okbspClassLook=look}catch{}
 }
 return (on,drawing)=>{bar.hidden=!on;sheet.hidden=!drawing;paint()}
}
