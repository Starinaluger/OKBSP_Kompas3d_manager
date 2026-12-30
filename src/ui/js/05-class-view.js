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
const CUT200=`uniform highp vec4 cut[8];uniform int cuts,skip;uniform bool notch;
bool gone(highp vec3 p){for(int i=0;i<8;i++){if(i>=cuts)break;if(i==skip)continue;bool off=dot(cut[i].xyz,p)>cut[i].w;if(off!=notch)return off;}return notch;}`
const FACE200=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in float tag;
uniform mat3 turn;uniform vec4 eye;uniform vec4 look[16];uniform bool only;uniform vec4 selected,paint;out highp vec3 at;out vec3 dir;flat out vec3 colour;
void main(){vec4 l=look[int(tag)];at=p;vec3 q=turn*p/30000.;dir=turn*n;float id=float(gl_VertexID);
colour=(id>=selected.x&&id<selected.y)||(id>=selected.z&&id<selected.w)?vec3(.20,.83,.95):paint.a>0.?paint.rgb:l.rgb;
gl_Position=only&&l.a<.5?vec4(2.,2.,2.,1.):vec4((q.xy-eye.xy)*eye.zw,-q.z*.9,1.);}`
const SHADE200=`#version 300 es
precision mediump float;in highp vec3 at;in vec3 dir;flat in vec3 colour;uniform float alpha;out vec4 to;${CUT200}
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
uniform mat3 turn;uniform vec4 eye,plane;uniform float lift;out highp vec3 at;
void main(){
 vec3 n=plane.xyz,u=abs(n.x)>.5?vec3(0,1,0):vec3(1,0,0);
 at=n*plane.w+(u*float((gl_VertexID&1)*2-1)+cross(n,u)*float((gl_VertexID>>1)*2-1))*32000.;
 vec3 q=turn*at/30000.;gl_Position=vec4((q.xy-eye.xy)*eye.zw,-q.z*.9-lift,1.);
}`
const CAP200=`#version 300 es
precision highp float;in highp vec3 at;uniform vec4 paint;uniform float alpha,side;out vec4 to;${CUT200}
void main(){if(gone(at)!=notch)discard;
// Two cut faces that meet in a corner are told by the way of the hatching and by the shade.
float hatch=step(1.5,mod(gl_FragCoord.x+(mod(side,2.)>.5?-1.:1.)*gl_FragCoord.y,12.)),dim=1.-.13*min(side,2.);to=vec4((paint.a>0.?paint.rgb*(.45+.55*hatch):vec3(.98,.66,.31)*(.72+.28*hatch))*dim*alpha,alpha);}`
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
const FULL200=`#version 300 es
void main(){gl_Position=vec4(float(gl_VertexID&1)*4.-1.,float(gl_VertexID>>1)*4.-1.,0.,1.);}`
const RING200=`#version 300 es
precision highp float;uniform sampler2D mask;uniform vec3 ink;uniform float width;out vec4 to;
void main(){ivec2 p=ivec2(gl_FragCoord.xy),end=textureSize(mask,0)-1;if(texelFetch(mask,p,0).r>.5)discard;
float near=0.,far=0.;for(int i=0;i<16;i++){float a=float(i)*.3927;vec2 d=vec2(cos(a),sin(a));
near=max(near,texelFetch(mask,clamp(p+ivec2(round(d*(width-1.))),ivec2(0),end),0).r);far=max(far,texelFetch(mask,clamp(p+ivec2(round(d*width)),ivec2(0),end),0).r);}
float a=max(near,far*.5);if(a<.1)discard;to=vec4(ink*a,a);}`
const stages200=new Map()
function classStage200(key){
 if(stages200.has(key))return stages200.get(key)
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{antialias:true,stencil:key!=='class'})
 if(!gl)return null
 let programs,arrays,count,part=null,dots=null,reds=[],off=new Set(),strokesOf=null,mask=null,sections={}
 /** Where the lines of every component end, in the pieces of all the lines: for the snapping of «Измерить». */
 const edgeEnds=()=>strokesOf?ends()[0]:[Infinity]
 // The components with a section of their own: their lines are kept apart from the others.
 const solos=new Map(),me={canvas,load,draw,mark,hide,split,edgeEnds,red(list){reds=list||[]},changed:null}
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
 function init(){programs=[build(FACE200,SHADE200),build(EDGE200,LINE200),build(PLANE200,CAP200),build(DOT200,LINE200),build(FACE200,MASK200),build(FULL200,RING200),build(PLANE200,RED200)];arrays=null;dots=null;mask=null;sections={};solos.clear()}
 const layout=[()=>{attribute(0,3,gl.SHORT,16,0,1);attribute(1,3,gl.SHORT,16,6,1);attribute(2,2,gl.UNSIGNED_BYTE,16,12,1)},
  ()=>{attribute(0,3,gl.SHORT,20,0,1);attribute(1,3,gl.SHORT,20,6,1);attribute(2,2,gl.UNSIGNED_BYTE,20,12,1);attribute(3,3,gl.BYTE,20,14,1);attribute(4,3,gl.BYTE,20,17,1)}]
 /** Red dots over everything: 99-clash200.js. whole: the section does not cut them. */
 function mark(points,whole=false){
  if(dots){gl.deleteBuffer(dots.buffer);gl.deleteVertexArray(dots.array);dots=null}
  if(!points?.length)return
  dots={array:gl.createVertexArray(),n:points.length/3,whole};gl.bindVertexArray(dots.array);put(gl.ARRAY_BUFFER,points)
  dots.buffer=gl.getParameter(gl.ARRAY_BUFFER_BINDING);attribute(0,3,gl.SHORT,6,0,0);gl.bindVertexArray(null)
 }
 function load(view){
  mark(null);drop();reds=[];off=new Set();strokesOf=null;part=view;for(const k in sections)sections[k].key='';arrays?.buffers.forEach(b=>gl.deleteBuffer(b));arrays?.forEach(a=>gl.deleteVertexArray(a));arrays=null
  if(!view)return
  const pos=bytes(view.pos),order=bytes(view.order),line=new Int16Array(bytes(view.line).buffer),tags=new Uint8Array(pos.length/6),made=[]
  let at=0,numbers=0
  for(const [tag,points,n] of view.faces){tags.fill(tag,at,at+points);at+=points;numbers+=n}
  const pieces=view.edges.reduce((s,e)=>s+e[2]-1,0),segments=new Int16Array(pieces*8),pair=new Uint8Array(segments.buffer)
  let i=0,from=0
  for(const [a,b,n] of view.edges){
   for(let k=0;k<n-1;k++,i++){segments.set(line.subarray(from+k*3,from+k*3+6),i*8);pair[i*16+12]=a;pair[i*16+13]=b}
   from+=n*3
  }
  const vertices=new Int16Array(pos.buffer),indices=order.length/numbers===2?new Uint16Array(order.buffer):new Uint32Array(order.buffer)
  if(view.mmPerUnit)me.mesh={vertices,indices,line}
  const normals=bytes(view.nor)
  const rim=outlines(vertices,new Int8Array(normals.buffer),indices,view.faces)
  const keep=(kind,data)=>{put(kind,data);made.push(gl.getParameter(kind===gl.ARRAY_BUFFER?gl.ARRAY_BUFFER_BINDING:gl.ELEMENT_ARRAY_BUFFER_BINDING))}
  arrays=[0,1,2].map(()=>gl.createVertexArray());arrays.buffers=made
  gl.bindVertexArray(arrays[0])
  keep(gl.ARRAY_BUFFER,pos);attribute(0,3,gl.SHORT,6,0,0)
  keep(gl.ARRAY_BUFFER,normals);attribute(1,3,gl.BYTE,3,0,0)
  keep(gl.ARRAY_BUFFER,tags);attribute(2,1,gl.UNSIGNED_BYTE,1,0,0)
  keep(gl.ELEMENT_ARRAY_BUFFER,order)
  gl.bindVertexArray(arrays[1])
  keep(gl.ARRAY_BUFFER,segments);layout[0]()
  gl.bindVertexArray(arrays[2])
  keep(gl.ARRAY_BUFFER,rim);layout[1]()
  gl.bindVertexArray(null)
  let offset=0,face=0
  me.groups=(view.groups||[]).map(([size,ids])=>{
   let n=0
   while(size>0){const [,vertices,indices]=view.faces[face++];size-=vertices;n+=indices}
   const group={ids,n,offset,face};offset+=n*order.length/numbers;return group
  })
  if(me.groups.length)strokesOf={segments,rim,line,vertices,ends:null}
  count=[numbers,order.length/numbers===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,pieces,rim.length/10]
 }
 /** The components by their numbers that are not drawn. The lines of the others are put together anew: they are drawn in one call. */
 function hide(list){
  if(String([...off])===String(list))return
  off=new Set(list);refill()
 }
 const ends=()=>strokesOf.ends??=[borders(),me.groups.map(g=>strokesOf.rim.ends[g.face-1]??0)]
 function drop(){for(const s of solos.values()){s.buffers.forEach(b=>gl.deleteBuffer(b));s.arrays.forEach(a=>gl.deleteVertexArray(a))}solos.clear()}
 /** The components by their numbers that are cut each by a plane of its own. */
 function split(list){
  if(String([...solos.keys()])===String(list)||!strokesOf||!arrays)return
  drop()
  for(const i of list){
   const s={arrays:[],buffers:[],count:[0,0]}
   ;[[strokesOf.segments,8],[strokesOf.rim,10]].forEach(([all,size],k)=>{
    const from=i?ends()[k][i-1]:0,to=Math.max(from,ends()[k][i]),array=gl.createVertexArray()
    gl.bindVertexArray(array);put(gl.ARRAY_BUFFER,all.slice(from*size,to*size));s.buffers.push(gl.getParameter(gl.ARRAY_BUFFER_BINDING));layout[k]()
    s.arrays.push(array);s.count.push(to-from)
   })
   solos.set(i,s)
  }
  gl.bindVertexArray(null);refill()
 }
 function refill(){
  if(!strokesOf||!arrays)return
  const {segments,rim}=strokesOf,apart=i=>off.has(i)||solos.has(i)
  ;[[segments,8],[rim,10]].forEach(([all,size],k)=>{
   let data=all
   if(off.size||solos.size){
    const keep=[];let from=0,at=0
    ends()[k].forEach((to,i)=>{if(!apart(i)&&to>from)keep.push(all.subarray(from*size,to*size));from=to})
    data=new Int16Array(keep.reduce((s,x)=>s+x.length,0));for(const x of keep){data.set(x,at);at+=x.length}
   }
   gl.bindBuffer(gl.ARRAY_BUFFER,arrays.buffers[4+k]);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);count[2+k]=data.length/size
  })
 }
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
  let low=-c[3],high=-c[3]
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
 function contours(which,key,setOf){
  const section=sections[which]??={array:gl.createVertexArray(),buffer:gl.createBuffer(),n:0,key:''}
  if(section.key===key)return section
  const {vertices:p,indices:I}=me.mesh,size=I.BYTES_PER_ELEMENT,all=me.groups.length?me.groups:[{n:count[0],offset:0}],out=[]
  all.forEach((g,i)=>{
   const set=setOf(i),from=g.offset/size,to=from+g.n
   set?.forEach((c,number)=>{
   // Most of them do not meet the plane.
   if(!meets(reach(g),c))return
   for(let k=from;k<to;k+=3){
    const a=I[k]*3,b=I[k+1]*3,d=I[k+2]*3
    const u=c[0]*p[a]+c[1]*p[a+1]+c[2]*p[a+2]-c[3],v=c[0]*p[b]+c[1]*p[b+1]+c[2]*p[b+2]-c[3],w=c[0]*p[d]+c[1]*p[d+1]+c[2]*p[d+2]-c[3]
    if(u>0===v>0&&v>0===w>0)continue
    const two=[]
    for(const [x,y,s,t] of [[a,b,u,v],[b,d,v,w],[d,a,w,u]])if(s>0!==t>0){const r=s/(s-t);two.push([0,1,2].map(j=>p[x+j]+(p[y+j]-p[x+j])*r))}
    const part=set.length>1?trim(...two,set,number):[0,1]
    if(!part)continue
    for(const r of part)for(let j=0;j<3;j++)out.push(Math.round(two[0][j]+(two[1][j]-two[0][j])*r))
    out.push(0,0)
   }
   })
  })
  gl.bindVertexArray(section.array);gl.bindBuffer(gl.ARRAY_BUFFER,section.buffer);gl.bufferData(gl.ARRAY_BUFFER,Int16Array.from(out),gl.DYNAMIC_DRAW);layout[0]()
  section.n=out.length/8;section.key=key
  return section
 }
 /** turn: the matrix, eye: [x, y, half of the seen height or width], look: colours of the tags, some: something is lit, lines: without the surfaces.
  * cut: the planes [x, y, z, how far] that cut the whole model, an array with notch (CUT200); cuts: the same for single components by their numbers, edge: the numbers of the outlined ones, ring: its colour,
  * tint: for every component null or {rgb, glass: how much is seen through it, 0 to 1}, picks: the numbers of the chosen ones, green and outlined,
  * fade: for every component put out how much of it is seen all the same, 0 to 1. */
 function draw(turn,eye,look,ink,some,lines,cut,selected,focus,cuts,edge,ring,tint,picks,fade){
  const green=picks?.length?{rgb:[.33,.85,.45],glass:0}:null
  if(!arrays||gl.isContextLost())return
  const ratio=devicePixelRatio||1,w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio)
  if(!w||!h)return
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  gl.viewport(0,0,w,h);gl.depthMask(true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  const side=Math.min(w,h),view=[eye[0],eye[1],side/w/eye[2],side/h/eye[2]]
  const highlight=focus&&me.groups.length,lit=(g,i)=>green&&picks.includes(i)||(focus.places?focus.places.includes(i):g.ids.some(id=>focus.ids.includes(id)))
  const layers=[{cut,arrays,count,all:!off.size&&!solos.size,has:i=>!off.has(i)&&!solos.has(i)}]
  for(const [i,s] of solos)if(!off.has(i))layers.push({cut:cuts?.get(i),arrays:[arrays[0],...s.arrays],count:s.count,has:k=>k===i})
  const clip=(at,set,skip=-1)=>{
   const n=set?.length||0
   gl.uniform1i(at.cuts,n);gl.uniform1i(at.notch,n&&set.notch?1:0);gl.uniform1i(at.skip,skip)
   if(n)gl.uniform4fv(at.cut,set.flat())
  }
  /** The hatched faces of a section. A ray through a closed shell hits an odd number of the faces kept by one plane only in the material, so
   * every plane has a count of its own; that of a single plane comes with the drawing of the faces. shell(): these faces, mask(): what may be written. */
  const caps=(set,shell,mask,paint,alpha)=>{
   set.forEach((c,k)=>{
    if(set.length>1){
     gl.enable(gl.STENCIL_TEST);gl.stencilMask(1);gl.clear(gl.STENCIL_BUFFER_BIT);gl.stencilFunc(gl.ALWAYS,0,1);gl.stencilOp(gl.KEEP,gl.INVERT,gl.INVERT)
     gl.colorMask(false,false,false,false);gl.depthMask(false);gl.disable(gl.DEPTH_TEST)
     const {p,at}=programs[4]
     gl.useProgram(p);gl.bindVertexArray(arrays[0]);gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);gl.uniform1i(at.only,0);clip(at,[c])
     shell();gl.enable(gl.DEPTH_TEST);mask()
    }
    gl.stencilFunc(gl.EQUAL,1,1);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP)
    const {p,at}=programs[2]
    gl.useProgram(p);gl.bindVertexArray(null);gl.depthFunc(gl.LEQUAL)
    gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);gl.uniform4fv(at.plane,c);gl.uniform1f(at.lift,0);gl.uniform4f(at.paint,...paint);gl.uniform1f(at.alpha,alpha);gl.uniform1f(at.side,k);clip(at,set,k)
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
   })
   gl.disable(gl.STENCIL_TEST)
  }
  const pass=(...how)=>layers.forEach(l=>layer(l,...how))
  const layer=({cut,arrays,count:own,all,has},i,only,alpha,hidden,ghost=false,glass=false)=>{
   const {p,at}=programs[i&&1]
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
    ;(me.groups.length?me.groups:[{n:count[0],offset:0}]).forEach((g,i)=>{
     if(!has(i)||highlight&&lit(g,i)===ghost)return flush()
     const t=green&&picks.includes(i)?green:(!highlight||ghost)&&tint?.[i]||null,clear=!!t?.glass&&!cut&&!ghost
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
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1);layer(l,0,false,1);gl.disable(gl.POLYGON_OFFSET_FILL)
  if(cut){
   caps(cut,()=>{
    let run=null
    const flush=()=>{if(run)gl.drawElements(gl.TRIANGLES,run.n,count[1],run.offset);run=null}
    ;(me.groups.length?me.groups:[{n:count[0],offset:0}]).forEach((g,i)=>{
     if(!l.has(i)||highlight&&!lit(g,i))return flush()
     if(run)run.n+=g.n;else run={n:g.n,offset:g.offset}
    })
    flush()
   },()=>{gl.colorMask(!lines,!lines,!lines,!lines);gl.depthMask(true)},[0,0,0,0],1)
  }
  }
  gl.colorMask(true,true,true,true);gl.depthMask(false)
  // What is lit inside the part is seen through it.
  if(some&&!lines)pass(0,true,.3,true)
  if(lines)strokes(false,.3,true)
  if(highlight)pass(0,false,.115,false,true);else strokes(false,1)
  // The outlines in the sections: pale: of what is put out and still seen through.
  const contour=pale=>{
   if(!(cut||cuts?.size)||lines||!me.mesh)return
   // Only what has a hatched section: not what is put out, and beside a lit component not the pale ones.
   const shown=i=>pale?off.has(i)&&fade[i]>0:!off.has(i)&&(!highlight||lit(me.groups[i],i)),key=JSON.stringify([cut,cut?.notch,[...cuts||[]].map(([i,s])=>[i,s,s.notch]),[...off],pale?fade.map(x=>+(x>0)).join(''):highlight&&[focus,picks]])
   const {array,n}=contours(pale?'pale':'whole',key,i=>shown(i)?cuts?.get(i)||cut:null),{p,at}=programs[1]
   gl.useProgram(p);gl.bindVertexArray(array);gl.depthFunc(gl.LEQUAL)
   gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);clip(at,null);gl.uniform4fv(at.look,look);gl.uniform1i(at.only,0);gl.uniform1i(at.some,0);gl.uniform1i(at.signs,0)
   gl.uniform3fv(at.ink,ink);gl.uniform2f(at.size,w,h);gl.uniform1f(at.width,2*ratio);gl.uniform1f(at.alpha,pale?.65:1)
   gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n)
  }
  // Red over the hatching: both parts of a found pair are cut there. One bit of the stencil for each of them.
  if(reds.length&&(cut||cuts?.size)&&!lines&&me.mesh&&me.groups.length){
   gl.enable(gl.STENCIL_TEST);gl.clearStencil(0);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INVERT)
   for(const {a,b,good} of reds){
    const set=cuts?.get(a)||cut,other=cuts?.get(b)||cut
    if(!set||set!==other&&(String(set)!==String(other)||set.notch!==other.notch)||off.has(a)||off.has(b)||highlight&&!lit(me.groups[a],a)&&!lit(me.groups[b],b))continue
    const x=reach(me.groups[a]),y=reach(me.groups[b])
    set.forEach((plane,k)=>{
    if(!meets(x.map((v,i)=>i%2?Math.min(v,y[i]):Math.max(v,y[i])),plane))return
    gl.stencilMask(3);gl.clear(gl.STENCIL_BUFFER_BIT);gl.stencilFunc(gl.ALWAYS,0,3)
    gl.disable(gl.DEPTH_TEST);gl.colorMask(false,false,false,false)
    let {p,at}=programs[4]
    gl.useProgram(p);gl.bindVertexArray(arrays[0]);gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);clip(at,[plane]);gl.uniform1i(at.only,0)
    ;[a,b].forEach((i,k)=>{const g=me.groups[i];gl.stencilMask(1<<k);gl.drawElements(gl.TRIANGLES,g.n,count[1],g.offset)})
    gl.stencilMask(0);gl.stencilFunc(gl.EQUAL,3,3);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.colorMask(true,true,true,true)
    ;({p,at}=programs[6])
    gl.useProgram(p);gl.bindVertexArray(null);gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);gl.uniform4fv(at.plane,plane);gl.uniform1f(at.lift,.0015);clip(at,set,k)
    const some=good.slice(0,8);gl.uniform1i(at.spots,some.length)
    if(some.length){gl.uniform4fv(at.spot,some.flatMap(g=>[...g.c,g.r2]));gl.uniform4fv(at.way,some.flatMap(g=>[...g.axis,g.half]))}
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
    })
   }
   gl.stencilMask(1);gl.disable(gl.STENCIL_TEST)
  }
  contour(false)
  if(some)strokes(true,.75,true)
  if(tint&&!lines)pass(0,false,1,false,false,true)
  // First only their depth: of what is put out the nearest surface is seen, not all of them one through another.
  if(fade&&!lines&&me.groups.length){
   // In a section they are solid as the others: hatched, in their own colour. Parts of one plane, colour and transparency go together.
   const sorts=[]
   me.groups.forEach((g,i)=>{
    const seen=off.has(i)&&fade[i]
    if(!seen)return
    const t=tint?.[i]||null,plane=cuts?.get(i)||cut||null
    let s=sorts.find(s=>s.t===t&&s.seen===seen&&s.plane===plane)
    if(!s)sorts.push(s={t,seen,plane,runs:[]})
    const run=s.runs.at(-1)
    if(run?.next===i){run.n+=g.n;run.next++}else s.runs.push({n:g.n,offset:g.offset,next:i+1})
   })
   gl.depthFunc(gl.LEQUAL);gl.stencilMask(1);gl.clearStencil(0)
   for(const depth of [true,false]){
    gl.colorMask(!depth,!depth,!depth,!depth);gl.depthMask(depth)
    for(const {t,seen,plane,runs} of sorts){
     const alpha=seen*(1-(t?.glass||0)),{p,at}=programs[0]
     if(plane?.length===1){gl.enable(gl.STENCIL_TEST);gl.clear(gl.STENCIL_BUFFER_BIT);gl.stencilFunc(gl.ALWAYS,0,1);gl.stencilOp(gl.KEEP,gl.INVERT,gl.INVERT)}
     gl.useProgram(p);gl.bindVertexArray(arrays[0])
     gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);gl.uniform4fv(at.look,look);gl.uniform1i(at.only,0);gl.uniform4f(at.selected,0,0,0,0)
     clip(at,plane);gl.uniform1f(at.alpha,alpha)
     if(t)gl.uniform4f(at.paint,...t.rgb,1);else gl.uniform4f(at.paint,0,0,0,0)
     const shell=()=>{for(const r of runs)gl.drawElements(gl.TRIANGLES,r.n,count[1],r.offset)}
     shell()
     if(plane)caps(plane,shell,()=>{gl.colorMask(!depth,!depth,!depth,!depth);gl.depthMask(depth)},[...(t?.rgb||look.slice(0,3)),1],alpha)
    }
   }
   gl.depthMask(false);contour(true)
  }
  if(dots){
   const {p,at}=programs[3]
   gl.useProgram(p);gl.bindVertexArray(dots.array);gl.disable(gl.DEPTH_TEST)
   gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);clip(at,dots.whole?null:cut);gl.uniform1f(at.width,3*ratio)
   gl.drawArrays(gl.POINTS,0,dots.n)
  }
  // Every chosen part has its own line, so that the border of two neighbours is seen; a lot of them get one common line.
  const rings=picks?.length?picks.length>12?[picks]:picks.map(i=>[i]):[]
  if(edge?.length&&!(edge.length===1&&picks?.includes(edge[0])))rings.push(edge)
  if(me.groups.length)for(const edge of rings){
   if(mask?.w!==w||mask.h!==h){
    if(mask){gl.deleteTexture(mask.map);gl.deleteFramebuffer(mask.frame)}
    mask={w,h,map:gl.createTexture(),frame:gl.createFramebuffer()}
    gl.bindTexture(gl.TEXTURE_2D,mask.map);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
    gl.bindFramebuffer(gl.FRAMEBUFFER,mask.frame);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mask.map,0)
   }
   gl.bindFramebuffer(gl.FRAMEBUFFER,mask.frame);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND)
   let {p,at}=programs[4]
   gl.useProgram(p);gl.bindVertexArray(arrays[0]);gl.uniformMatrix3fv(at.turn,false,turn);gl.uniform4fv(at.eye,view);gl.uniform1i(at.only,0)
   for(const i of edge){const g=me.groups[i];if(g){clip(at,cuts?.get(i)||cut);gl.drawElements(gl.TRIANGLES,g.n,count[1],g.offset)}}
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.BLEND)
   ;({p,at}=programs[5])
   gl.useProgram(p);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,mask.map)
   gl.uniform1i(at.mask,0);gl.uniform3fv(at.ink,ring);gl.uniform1f(at.width,Math.max(2,2.5*ratio));gl.drawArrays(gl.TRIANGLES,0,3)
  }
  gl.bindVertexArray(null)
 }
 try{init()}catch{return null}
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
 canvas.addEventListener('webglcontextrestored',()=>{const was=[...off];init();load(part);hide(was);me.changed?.()})
 new ResizeObserver(()=>me.changed?.()).observe(canvas)
 new MutationObserver(()=>me.changed?.()).observe(document.documentElement,{attributes:true})
 stages200.set(key,me)
 return me
}
/** shown(on): the part has appeared or gone. plain: a preview (99-solid-preview.js) without signs; there the wheel brings closer, the right button turns as in КОМПАС (so does the left one), with Ctrl it brings closer by a drag, the pressed wheel moves, Shift+wheel is left to the rows. */
function classView200(host,shown=()=>{},plain=false){
 host.innerHTML=plain?'<div class="stage200" role="img" aria-label="Объёмная деталь. Поворот мышью"></div><button type="button" data-home title="Вернуть изометрию">Изометрия</button>':'<div class="drawHead74"><span class="muted">Признаки на детали</span><button type="button" data-home title="Вернуть изометрию">Изометрия</button></div><div class="stage200" tabindex="0" role="img" aria-label="Деталь в изометрии. Поворот мышью или стрелками, сдвиг правой кнопкой, приближение колёсиком"></div><div class="legend200"></div><small class="muted"></small>'
 const box=host.querySelector('.stage200'),none=document.createElement('div'),legend=host.querySelector('.legend200')||none,note=host.querySelector('small')||none,back=host.querySelector('[data-home]'),WHOLE=1.04,key=plain?host:'class'
 let focusIds=[],places=null,tint=null,fade=null,part=null,hot=[],frame=0,eye=[0,0,WHOLE],bare=false,stage=null,dragged=false,pivot=[0,0,0]
 // The rows: to the right, up, to the eye. The part is seen as it is, not in a mirror.
 const home=(()=>{const cz=Math.cos(-.7854),sz=Math.sin(-.7854),ct=Math.cos(.6155),st=Math.sin(.6155);return [cz,sz*st,-sz*ct,-sz,cz*st,-cz*ct,0,ct,st]})()
 let pose=home
 const start=()=>{pose=home;eye=[0,0,WHOLE];pivot=[0,0,0]}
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
 function paint(){
  frame=0
  if(!part||!box.isConnected||!stage)return
  back.style.visibility=pose===home&&String(eye)===String([0,0,WHOLE])?'hidden':''
  const css=getComputedStyle(box)
  const colour=n=>{const h=css.getPropertyValue('--sign-'+n).trim();return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)},body=colour(bare?'line':'body')
  const look=new Float32Array(64)
  part.tags.forEach((t,i)=>{
   const on=hot.includes(t),k=on||bare&&COLOUR200[t]?1:hot.length||!COLOUR200[t]?0:.5,c=k?colour(COLOUR200[t]):body
   look.set([...c.map((v,j)=>v*k+body[j]*(1-k)),+on],i*4)
  })
  const matrix=new Float32Array(pose)
  ruler?.paint(matrix,eye)
  if(ruler)stage.split([...ruler.cuts.keys()])
  stage.draw(matrix,eye,look,colour('ink'),!!hot.length,bare,ruler?.cut,ruler?.selected,places||focusIds.length?{ids:focusIds,places}:null,ruler?.cuts,ruler?.over,(ruler?.over||ruler?.picks.length)&&colour('over'),tint,ruler?.picks,fade)
 }
 const later=()=>{frame||=requestAnimationFrame(paint)}
 // The camera goes over to another place in a third of a second. Any turn by hand stops it.
 let flight=0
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
   later()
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
  for(const j of [0,1,2])for(const way1 of [0,1,-1]){
   const x=at[j]+.37+way1*Math.max(6,Math.min(size[j]*.25,long)),v=overlap(f.a,f.b,j,x,lo,hi)*(1.05-Math.abs(way[j])/long)*(way1?1:1.2)
   if(v>top){top=v;axis=j;place=x}
  }
  at[axis]=to[axis]=place
  const side=pose[3*axis+2]<0?-1:1
  ruler.trial({parts:[f.a,f.b],axis,flip:side,at,lo,hi,note:{ends:[at,to],text:f.depth.toLocaleString('ru',{minimumFractionDigits:2,maximumFractionDigits:2})+' мм'}})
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
  const right=plain&&e.button===2,closer=right&&e.ctrlKey,turn=e.button===0||right&&!closer,r=box.getBoundingClientRect(),px=e.clientX-r.left-r.width/2,py=r.height/2-(e.clientY-r.top)
  // Seen whole, the part turns about its middle: about a place on its surface it left the frame after a few turns. Closer, it turns about the
  // place under the pointer, and beside the part about what is in the middle of the frame.
  if(turn)pivot=eye[2]<.8&&(ruler?.point(e)||ruler?.point({clientX:r.left+r.width/2,clientY:r.top+r.height/2}))||[0,0,0]
  box.onpointermove=m=>{
   const dx=m.clientX-x,dy=m.clientY-y
   if(!e.button&&box.classList.contains("ruler200")&&Math.hypot(m.clientX-e.clientX,m.clientY-e.clientY)<=4)return
   if(e.button&&!dragged&&Math.hypot(dx,dy)<4)return
   dragged=e.button!==0
   if(closer)zoom(Math.exp(dy*.01),px,py)
   else if(!turn)eye=[eye[0]-dx/half()*eye[2],eye[1]+dy/half()*eye[2],eye[2]]
   else{
    // Half a turn across the picture, whatever its size. Shift: only along the side the pointer went to.
    const k=Math.PI/2/half(),flat=m.shiftKey&&Math.abs(m.clientX-e.clientX)>=Math.abs(m.clientY-e.clientY)
    spin(m.shiftKey&&!flat?0:dx*k,flat?0:dy*k)
   }
   x=m.clientX;y=m.clientY;later()
  }
  box.onlostpointercapture=()=>{box.onpointermove=box.onlostpointercapture=null}
 }
 if(plain)box.onmousedown=e=>{if(e.button===1)e.preventDefault()}
 /** Closer to the place x, y (px from the middle, up): it stays where it is. */
 function zoom(by,x,y){
  flight++
  const next=Math.min(WHOLE,Math.max(plain?.01:.06,eye[2]*by));x/=half();y/=half()
  eye=next===WHOLE?[0,0,WHOLE]:[eye[0]+x*(eye[2]-next),eye[1]+y*(eye[2]-next),next];later()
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
  e.preventDefault();e.stopPropagation();pivot=[0,0,0];spin(...by);later()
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
  show(view){
   focusIds=[];places=tint=fade=before=null;flight++
   stage=view?.faces?.length?classStage200(key):null
   part=stage?view:null;hot=[];start()
   const skip=view?.skip||(view?.faces?.length&&!stage?'Рисунок детали не показан: в этом окне нет WebGL':'')
   host.hidden=!part&&!skip;host.classList.toggle('said200',!part);box.hidden=back.hidden=!part
   note.textContent=part?'':skip
   legend.innerHTML=part?LEGEND200.filter(([c])=>part.used.some(t=>COLOUR200[t]===c)).map(([c,t])=>'<span data-colour="'+c+'"><i class="'+c+'"></i>'+t+'</span>').join(''):''
   shown(!!part)
   if(part){box.append(stage.canvas);stage.changed=later;stage.load(part);later()}
   ruler?.set(part,stage?.mesh)
   return skip
  },
  light,
  /** The component under the mouse, its number. */
  component:e=>ruler?.component(e),
  outline(list){ruler?.outline(list)},
  /** The colours of the components by their numbers (99-solid-parts200.js), null: one grey. */
  tint(list){tint=list;later()},
  /** The components chosen with Ctrl. */
  picks:()=>ruler?.picks||[],
  unpick(){ruler?.unpick()},
  /** fn(list): the user has chosen other components in the picture. */
  picked(fn){if(ruler)ruler.picked=fn},
  /** One more section of these components together, of none: of the whole model. */
  section(list,name){ruler?.sections.add(list,name)},
  uncut(list){ruler?.sections.drop(list)},
  cut:i=>!!ruler?.sections.has(i),
  /** The sections as they are kept, and back (99-solid-cuts200.js). */
  sections:()=>ruler?.sections.state(),
  resection(list){ruler?.sections.restore(list)},
  inspect,
  /** The look as it is, or back to a former one. */
  camera(to){if(!to)return {pose,eye};flight++;({pose,eye}=to);later()},
  /** fn(kept): the section of a pair has been closed or kept by its own button. */
  inspected(fn){if(ruler)ruler.sections.done=fn},
  /** The found pairs {a, b, good} of 99-clash200.js: red where a section cuts both parts of one. */
  red(list){stage?.red(list);later()},
  /** fn(on): a section has been opened, moved or closed. */
  sliced(fn){if(ruler)ruler.sliced=fn},
  mesh:()=>part&&stage?.mesh,
  marks(points,whole){stage?.mark(points,whole);later()},
  /** Only the lines, without the surfaces. */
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
