// Shared by the editor and the offline guide. The label moves in the free viewport,
// the tip remains anchored to a point on the original mesh.
const guideSigns2={plain:'Обычная выноска',glue:'Склейка',glueLoop:'Склейка по контуру',solder:'Пайка',solderLoop:'Пайка по контуру'}
function guideColor2(pin){return pin.color||'#e12d3b'}
function guideContrast2(hex){
 const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
 return .2126*r+.7152*g+.0722*b>.179?'#080e13':'#fff'
}
function guideDrag2(svg,paint,save,pause,edit){
 let drag=null
 // Capture on the stable SVG, not a label replaced on each frame.
 svg.onpointerdown=e=>{
  const tag=e.target.guideTag
  if(!tag||drag)return
  e.stopPropagation()
  if(e.button!==0)return
  e.preventDefault();pause()
  svg.setPointerCapture(e.pointerId)
  const b=svg.getBoundingClientRect()
  drag={...tag,id:e.pointerId,x:e.clientX,y:e.clientY,sx:svg.viewBox.baseVal.width/b.width,sy:svg.viewBox.baseVal.height/b.height}
  svg.classList.add('dragPin2')
 }
 svg.onpointermove=e=>{
  const a=drag
  if(!a||a.id!==e.pointerId)return
  e.stopPropagation()
  const dx=(e.clientX-a.x)*a.sx,dy=(e.clientY-a.y)*a.sy
  if(!a.next&&Math.hypot(dx,dy)<3)return
  const ratio=(p,d)=>d>0?Math.min(1,Math.max(0,p/d)):.5
  a.next=[ratio(a.bx-8+dx,a.rangeX),ratio(a.by-a.y0+dy,a.rangeY)]
  svg.dragTag={pin:a.pin,label:a.next};paint()
 }
 function end(e){
  if(!drag||drag.id!==e.pointerId)return
  e.stopPropagation()
  const {pin,next}=drag
  drag=null;svg.dragTag=null;svg.classList.remove('dragPin2')
  if(!next){if(e.type==='pointerup')edit?.(pin);return}
  if(e.type==='pointerup'){const before=pin.label;pin.label=next;save(pin,before)}
  paint()
 }
 svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=end
 svg.onclick=e=>e.stopPropagation()
 svg.ondblclick=e=>{
  e.stopPropagation()
  const tag=document.elementFromPoint(e.clientX,e.clientY)?.guideTag
  if(tag&&!edit){delete tag.pin.label;save();paint()}
 }
}
function guidePins2(svg,pins,project,w,h,top=12,bottom=12,right=10){
 if(!pins.length||!w||!h){if(svg.firstChild)svg.replaceChildren();return}
 const size=w<520?12:14,shared=!!svg.dataset?.shared
 const clamp=(x,a,b)=>Math.min(Math.max(x,a),Math.max(a,b))
 const ctx=guidePins2.ctx??=document.createElement('canvas').getContext('2d')
 ctx.font='600 '+size+'px "Segoe UI", sans-serif'
 svg.setAttribute('viewBox','0 0 '+w+' '+h)
 const ns=svg.namespaceURI,layer=document.createDocumentFragment(),tags=document.createDocumentFragment()
 function add(tag,attrs,text,parent=layer){
  const el=document.createElementNS(ns,tag)
  for(const k in attrs)el.setAttribute(k,attrs[k])
  if(text!=null)el.textContent=text
  parent.append(el);return el
 }
 const boxes=[],labelOf=p=>p===svg.dragTag?.pin?svg.dragTag.label:p.label
 // Reserve manual locations before placing the remaining labels.
 for(const pin of [...pins].sort((a,b)=>Number(!!labelOf(b))-Number(!!labelOf(a)))){
  const p=project(pin)
  if(!p||p.x<0||p.y<0||p.x>w||p.y>h)continue
  const {x,y}=p,end=w-right,left=x>end/2,label=labelOf(pin),ink=guideColor2(pin),outline=guideContrast2(ink)
  const sign=pin.sign,joined=sign&&sign!=='plain',loop=joined&&sign.endsWith('Loop')
  const max=joined?Math.max(65,Math.min(270,end-36)):Math.max(55,Math.min(280,end-8,label?Infinity:(left?x-10:end-x)-24))
  const lines=shared?solidNoteLines2(pin,ctx,Math.max(64,Math.min(256,end-44))):[pin.text]
  let text=lines[0]
  if(!shared){
   while(text.length>1&&ctx.measureText(text).width>max-24)text=text.slice(0,-1)
   if(text!==pin.text)text+='…'
   lines[0]=text
  }
  const step=size+4,half=size/2+7+step*(lines.length-1)/2
  const width=Math.ceil(Math.max(...lines.map(line=>ctx.measureText(line).width)))+18,dy=2*half+6
  const rangeX=Math.max(0,end-width-8),y0=top+half,rangeY=Math.max(0,h-bottom-half-y0)
  let bx=label?8+label[0]*rangeX:clamp(left?x-width-60:x+60,8,end-width)
  if(!label&&shared)bx=left?8:Math.max(8,end-width)
  if(!label&&joined)bx=clamp(left?x-width+46:x-46,8,end-width)
  let by=label?y0+label[1]*rangeY:clamp(y-58,y0,h-bottom-half)
  if(joined&&!label)by=clamp(y-95,y0,y0+rangeY)
  for(let i=0;!label&&i<Math.ceil(h/dy);i++){
   const test=clamp(by+(i%2?1:-1)*Math.ceil(i/2)*dy,y0,h-bottom-half)
   if(boxes.every(b=>Math.abs(b.y-test)>=half+(b.half||half)+6||bx>b.end+4||bx+width<b.x-4)){by=test;break}
  }
  // Keep the arrow point clear when a rotated model moves underneath the text.
  if(x>=bx-10&&x<=bx+width+10&&Math.abs(y-by)<half+12){
   by=clamp(y+(y-y0>half+12?-1:1)*(half+16),y0,y0+rangeY)
  }
  if(joined){
   // The little circle is reserved for closed joints. Keep enough leader for the
   // process mark, even if a saved label sits directly above the anchor on mobile.
   const side=x<bx+width/2?1:-1
   const ex=side===1?bx:bx+width
   if(Math.hypot(x-ex,y-by-half)<50)by=clamp(y+(y>y0+74?-76:56),y0,y0+rangeY)
   const ey=by+half,angle=Math.atan2(y-ey,x-ex),length=Math.hypot(x-ex,y-ey)
   const tr='translate('+ex+' '+ey+') rotate('+angle*180/Math.PI+')'
   const mark=sign.startsWith('glue')?'M0 -10V10 M-8 -8L0 0L-8 8':'M-10 -10A10 10 0 0 1 -10 10'
   for(const [stroke,extra] of [['#101922',2.6],[ink,0]]){
    const path=(d,transform,weight)=>add('path',{d,transform,stroke,'stroke-width':weight+extra,fill:'none','stroke-linejoin':'round'})
    path('M'+(loop?6:0)+' 0H'+length,tr,1.6)
    path(mark,tr+' translate('+Math.max(15,length*.52)+' 0)',2.4)
    path('M'+(ex+(loop?6:0)*side)+' '+ey+'h'+((width-(loop?6:0))*side),'',1.6)
    if(loop)add('circle',{cx:ex,cy:ey,r:6,stroke,'stroke-width':1.6+extra,fill:'none'})
   }
   add('path',{d:'M0 0L-14 -3.5V3.5Z',transform:'translate('+x+' '+y+') rotate('+angle*180/Math.PI+')',fill:ink,stroke:'#101922'})
   const tag=add('rect',{x:bx,y:by-half,width,height:2*half-2,rx:4,fill:'#101922',opacity:.94},null,tags)
   tag.guideTag={pin,bx,by,y0,rangeX,rangeY}
   add('title',{},guideSigns2[sign]+' · '+pin.text,tag)
   add('text',{x:bx+9,y:by+size*.3,fill:'#f5f8fa','font-size':size,'font-weight':600,'font-family':'Segoe UI, sans-serif','pointer-events':'none'},text,tags)
   boxes.push({x:bx,end:bx+width,y:by});continue
  }
  boxes.push({x:bx,end:bx+width,y:by,half})
  const vertical=x>=bx-12&&x<=bx+width+12
  const ax=vertical?clamp(x,bx+7,bx+width-7):x>bx+width?bx+width:bx
  const ay=vertical?by+Math.sign(y-by)*half:by
  const elbow=vertical?ax:ax+(x>ax?12:-12),angle=Math.atan2(y-ay,x-elbow)*180/Math.PI
  const path='M'+ax+' '+ay+'H'+elbow+'L'+x+' '+y
  for(const [stroke,weight] of [[outline,4],[ink,2.5]])add('path',{d:path,stroke,'stroke-width':weight,fill:'none'})
  add('path',{d:'M0 0 L-14 -6 L-11 0 L-14 6 Z',transform:'translate('+x+' '+y+') rotate('+angle+')',stroke:outline,fill:ink})
  const tag=add('rect',{x:bx,y:by-half,width,height:2*half,rx:6,fill:ink,stroke:outline},null,tags)
  tag.guideTag={pin,bx,by,y0,rangeX,rangeY}
  add('title',{},pin.text+(shared?' · Нажмите для правки или перетащите подпись.':' · Перетащите подпись. Двойной щелчок вернёт её на автоматическое место.'),tag)
  lines.forEach((line,i)=>add('text',{x:bx+9,y:by+size*.34+step*(i-(lines.length-1)/2),fill:outline,'font-size':size,'font-weight':600,'font-family':'Segoe UI, sans-serif'},line,tags))
 }
 svg.replaceChildren(layer,tags)
}

// Plane offsets are in the undeformed assembly coordinates used by the exported mesh.
function guideSlices2(c,group){
 return c?.groups?c.groups.includes(group):!c?.omit?.includes(group)
}
function guidePlane2(c){
 if(!c)return null
 const sign=c.flip?-1:1
 return [0,1,2].map(i=>i===c.axis?sign:0).concat(sign*c.offset)
}
function guideCutControl2(root,changed){
 root.innerHTML='<button type="button" data-cut>Сечение</button><span hidden><select aria-label="Ось сечения"><option>X</option><option>Y</option><option>Z</option></select><input type="range" min="-30000" max="30000" step="1" aria-label="Положение сечения"><button type="button" title="Поменять сторону сечения" aria-label="Поменять сторону сечения">⇄</button></span>'
 const [toggle,flip]=root.querySelectorAll('button'),tools=root.querySelector('span'),axis=root.querySelector('select'),slider=root.querySelector('input')
 let value=null,last=null
 function show(c){
  value=c||null;tools.hidden=!value;toggle.setAttribute('aria-pressed',!!value)
  if(!value)return
  axis.selectedIndex=c.axis;slider.value=c.offset;flip.setAttribute('aria-pressed',c.flip)
 }
 function change(c){last=value;show(c);changed(value)}
 toggle.onclick=()=>change(value?null:last||{axis:2,offset:0,flip:false})
 axis.onchange=()=>change({...value,axis:axis.selectedIndex,offset:0})
 slider.oninput=()=>change({...value,offset:+slider.value})
 flip.onclick=()=>change({...value,flip:!value.flip})
 return c=>{last=null;show(c)}
}

// Shared camera path for the manager and the exported assembly guide.
const guideMoveMs2=720
function guideFrame2({pose,eye}){
 // Undo the screen-plane pan in the recorded basis. The editor and WebGL both use 30000 units.
 return {pose,zoom:1/eye[2],pivot:[0,3,6].map(i=>30000*(pose[i]*eye[0]+pose[i+1]*eye[1]))}
}
// Column-major rotations. Choose the largest component to handle half turns without division by zero.
function guideQuaternion2(m){
 const q=[1+m[0]-m[4]-m[8],1-m[0]+m[4]-m[8],1-m[0]-m[4]+m[8],1+m[0]+m[4]+m[8]]
 const i=q.indexOf(Math.max(...q)),x=m[5]-m[7],y=m[6]-m[2],z=m[1]-m[3]
 const a=m[1]+m[3],b=m[2]+m[6],c=m[5]+m[7]
 const v=[[q[0],a,b,x],[a,q[1],c,y],[b,c,q[2],z],[x,y,z,q[3]]][i]
 const length=Math.hypot(...v)
 return v.map(k=>k/length)
}
function guideCameraPath2(from,to){
 const a=guideQuaternion2(from.pose),b=guideQuaternion2(to.pose)
 let dot=a.reduce((v,x,i)=>v+x*b[i],0)
 if(dot<0){dot=-dot;for(let i=0;i<4;i++)b[i]=-b[i]}
 const angle=Math.acos(Math.min(1,dot))
 return t=>{
  if(t<=0)return from
  if(t>=1)return to
  const f=t*t*(3-2*t),u=angle<.001?1-f:Math.sin((1-f)*angle),v=angle<.001?f:Math.sin(f*angle)
  const q=a.map((n,i)=>u*n+v*b[i]),length=Math.hypot(...q)
  const [x,y,z,w]=q.map(n=>n/length)
  return {
   pose:[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y),
         2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x),
         2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)],
   pivot:from.pivot.map((x,i)=>x+(to.pivot[i]-x)*f),
   zoom:from.zoom*Math.pow(to.zoom/from.zoom,f)
  }
 }
}

// Offsets run from the start through the bends to the installation point (always zero).
function guideRoute2(route,k){
 if(k<=0)return [0,0,0]
 if(k>=1)return route[0]
 const lengths=route.map((p,i)=>Math.hypot(...p.map((x,j)=>x-(route[i+1]?.[j]||0))))
 let left=lengths.reduce((a,b)=>a+b,0)*(1-k)
 for(let i=0;i<route.length;i++){
  const len=lengths[i]
  if(len&&left<=len)return route[i].map((x,j)=>x+((route[i+1]?.[j]||0)-x)*left/len)
  left-=len
 }
 return [0,0,0]
}
// One renderer for the filmstrip and the standalone guide.
function guideScene2(gl,positions,normals,indices,stride,counts){
 const program=gl.createProgram()
 function shader(type,code){
  const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\n'+code);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec3 point;
 layout(location=1) in vec3 normal;
 uniform mat3 pose;
 uniform vec3 move,center;
 uniform vec2 scale;
 uniform vec4 plane;
 uniform bool cap;
 out vec3 N;
 out float distanceToCut;
 void main(){
  vec3 pos=point+move;
  if(cap){
   vec2 corner=vec2((gl_VertexID&1)==0?-1.:1.,gl_VertexID<2?-1.:1.)*180000.;
   vec3 tile=abs(plane.x)>.5?vec3(0.,corner):abs(plane.y)>.5?vec3(corner.x,0.,corner.y):vec3(corner,0.);
   pos=tile+plane.xyz*plane.w;
  }
  distanceToCut=dot(pos,plane.xyz)-plane.w;
  vec3 p=pose*((pos-center)/30000.);
  gl_Position=vec4(p.xy*scale,-p.z*.08,1.);
  N=pose*normal;
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 in vec3 N;
 in float distanceToCut;
 uniform bool activePart,ghost,cap,marked;
 out vec4 color;
 void main(){
  if(cap){
   float stripe=mod(gl_FragCoord.x+gl_FragCoord.y,10.);
   color=vec4(vec3(1.,.81,.32)*(stripe<2.?.57:1.),1.);return;
  }
  if(distanceToCut>0.)discard;
  if(marked){color=vec4(vec3(1.,.58,.08)*(.8+.2*abs(normalize(N).z)),1.);return;}
  if(ghost){
   color=vec4(.26,.74,.62,.28);return;
  }
  vec3 n=normalize(N);
  vec3 base=activePart?vec3(.32,.93,.76):vec3(.64,.72,.82);
  float diff=.42+.48*max(0.,dot(n,normalize(vec3(-.4,.62,.76))))+.13*abs(n.x);
  float rim=pow(1.-abs(n.z),3.);
  color=vec4(base*diff+.16*rim+.23*pow(max(0.,dot(n,normalize(vec3(-.32,.4,1.)))),20.),1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program)
 const loc=k=>gl.getUniformLocation(program,k),rot=loc('pose'),center=loc('center'),mag=loc('scale'),move=loc('move'),active=loc('activePart'),ghost=loc('ghost')
 const section=loc('plane'),cap=loc('cap'),marked=loc('marked')
 function upload(target,data){gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,data,gl.STATIC_DRAW)}
 upload(gl.ARRAY_BUFFER,positions)
 gl.vertexAttribPointer(0,3,gl.SHORT,false,0,0);gl.enableVertexAttribArray(0)
 upload(gl.ARRAY_BUFFER,normals)
 gl.vertexAttribPointer(1,3,gl.BYTE,true,0,0);gl.enableVertexAttribArray(1)
 upload(gl.ELEMENT_ARRAY_BUFFER,indices)
 if(gl.getError())throw Error('Недостаточно памяти для 3D.')
 const stencil=gl.getParameter(gl.STENCIL_BITS)>=2
 const type=stride===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT
 let offset=0
 const offsets=counts.map(k=>{const v=offset;offset+=k*stride;return v})
 gl.enable(gl.DEPTH_TEST)
 return function drawStep(steps,current,{pose,pivot,zoom},plane,k,w,h,through=false,focus=null){
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  const step=steps[current],a=Math.min(w,h)*zoom,custom=step.route&&guideRoute2(step.route,k)
  const offsetOf=(i,delta=step.parts.find(pair=>pair[0]===i)?.[1])=>delta?(custom||(current?delta.map(v=>v*k):[0,0,0])):[0,0,0]
  const anchor=pin=>{const shift=offsetOf(pin.group);return pin.at.map((x,j)=>x+shift[j])}
  if(focus)pivot=anchor(focus)
  gl.uniform3fv(center,pivot)
  gl.uniformMatrix3fv(rot,false,pose);gl.uniform2f(mag,a/w,a/h)
  const zero=[0,0,0,0],targets=plane&&(step.cut?.groups||step.cut?.omit)
  gl.uniform4fv(section,plane||zero)
  if(plane){
   // Odd parity of the retained shell marks the cut material, leaving holes open.
   gl.enable(gl.STENCIL_TEST);gl.stencilMask(1);gl.clear(gl.STENCIL_BUFFER_BIT)
   gl.stencilFunc(gl.ALWAYS,0,1);gl.stencilOp(gl.KEEP,gl.INVERT,gl.INVERT)
  }
  for(let s=0;s<=current;s++){
   const highlight=s===current
   gl.uniform1i(active,highlight?1:0)
   const draw=(ghostPass=false)=>{for(const [i,travel] of steps[s].parts){
    if(targets){
     const sliced=guideSlices2(step.cut,i)
     gl.uniform4fv(section,sliced?plane:zero)
     // Uncut parts still write depth, but never contribute to the yellow cap.
     if(!ghostPass)gl.stencilMask(sliced?1:0)
    }
    const delta=highlight?offsetOf(i,travel):[0,0,0]
    gl.uniform3fv(move,delta)
    gl.drawElements(gl.TRIANGLES,counts[i],type,offsets[i])
   }}
   if(highlight&&s&&through){
    // Tint each hidden pixel once, even where several walls overlap.
    // Bit 0 belongs to the section; bit 1 is temporary coverage of the hidden part.
    if(stencil){
     gl.enable(gl.STENCIL_TEST);gl.stencilMask(2);gl.clear(gl.STENCIL_BUFFER_BIT)
     gl.stencilFunc(gl.EQUAL,0,2);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INVERT)
    }else if(plane)gl.stencilMask(0)
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE)
    gl.depthMask(false);gl.depthFunc(gl.GREATER);gl.uniform1i(ghost,1)
    draw(true)
    gl.disable(gl.BLEND)
    if(plane){
     gl.stencilMask(1);gl.stencilFunc(gl.ALWAYS,0,1);gl.stencilOp(gl.KEEP,gl.INVERT,gl.INVERT)
    }else if(stencil)gl.disable(gl.STENCIL_TEST)
    gl.depthMask(true);gl.depthFunc(gl.LESS);gl.uniform1i(ghost,0)
   }
   draw()
  }
  if(plane){
   if(targets){gl.uniform4fv(section,plane);gl.stencilMask(1)}
   gl.stencilFunc(gl.EQUAL,1,1);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP)
   gl.uniform1i(cap,1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
   gl.uniform1i(cap,0);gl.disable(gl.STENCIL_TEST)
  }
  if(step.pins.length){
   gl.uniform1i(marked,1);gl.depthFunc(gl.LEQUAL)
   for(const pin of step.pins)if(pin.count){
    if(targets)gl.uniform4fv(section,guideSlices2(step.cut,pin.group)?plane:zero)
    gl.uniform3fv(move,offsetOf(pin.group))
    gl.drawElements(gl.TRIANGLES,pin.count,type,pin.start*stride)
   }
   gl.uniform1i(marked,0);gl.depthFunc(gl.LESS)
  }
  return {pivot,anchor}
 }
}

// Same basis as the 3D pane. Z is up, the front view looks along +Y.
function guideBearings2(){
 const a=Math.SQRT1_2,b=1/Math.sqrt(6),c=1/Math.sqrt(3)
 const iso=(x,y)=>[-y*a,-x*b,x*c,x*a,-y*b,y*c,0,2*b,c]
 return [
  ['Сверху',[1,0,0,0,1,0,0,0,1]],
  ['Справа',[0,0,1,1,0,0,0,1,0]],
  ['Снизу',[1,0,0,0,-1,0,0,0,-1]],
  ['Слева',[0,0,-1,-1,0,0,0,1,0]],
  ['Изометрия спереди справа',iso(1,-1)],
  ['Спереди',[1,0,0,0,0,-1,0,1,0]],
  ['Сзади',[-1,0,0,0,0,1,0,1,0]],
  ['Изометрия спереди слева',iso(-1,-1)],
  ['Изометрия сзади слева',iso(-1,1)],
  ['Изометрия сзади справа',iso(1,1)]
 ]
}
// Column-major matrices. The user defines the front, all ten buttons use the same basis.
function wheelPose2(target,front){
 if(!front)return target
 const multiply=(a,b)=>b.map((_,i)=>{
  const r=i%3,c=i-r
  return a[r]*b[c]+a[r+3]*b[c+1]+a[r+6]*b[c+2]
 })
 const inverseFront=[1,0,0,0,0,1,0,-1,0]
 return multiply(multiply(target,inverseFront),front)
}
function guideWheel2(button,read,choose,basis){
 const cube='<path d="M12 1.7 22 7.3v10L12 23 2 17.3v-10Z M2 7.3 12 13 22 7.3M12 13V23" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/>'
 button.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">'+cube+'</svg><span>Ракурс</span>'
 button.setAttribute('aria-label','Выбрать ракурс');button.title='Выбрать ракурс модели'
 button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false')
 const ns='http://www.w3.org/2000/svg'
 let panel
 function close(){
  if(!panel)return
  panel.remove();panel=null;button.setAttribute('aria-expanded','false')
  window.removeEventListener('resize',close)
  document.removeEventListener('pointerdown',outside,true)
 }
 function outside(e){if(!panel.contains(e.target)&&!button.contains(e.target))close()}
 button.onclick=e=>{
  e.stopPropagation()
  if(panel){close();return}
  const pose=read()
  if(!pose)return
  const node=panel=document.createElement('div')
  node.className='viewWheel2';node.setAttribute('popover','manual');node.setAttribute('role','dialog');node.setAttribute('aria-label','Ракурс модели')
  const front=basis?.get(),bearings=guideBearings2().map(([label,p])=>[label,wheelPose2(p,front)])
  const sectors=bearings.slice(0,4).map(([title],i)=>{
   const [x,y]=[[112,48],[186,124],[112,185],[38,124]][i]
   return '<g data-orient="'+i+'" tabindex="0" role="button" aria-label="'+title+'"><g transform="rotate('+i*90+' 112 112)"><path d="M39 36A105.4 105.4 0 0 1 185 36L140 81A41.8 41.8 0 0 0 84 81Z"/><path class="vwArrow" d="M106 24l6-6 6 6" transform="translate('+(i===1?-20:i===3?20:0)+' '+(i%2?12:0)+')"/></g><text x="'+x+'" y="'+y+'">'+title+'</text></g>'
  }).join('')
  const corners=[4,7,8,9]
  const isoButtons=corners.map((i,j)=>{
   const x=j===0||j===3?203:21,y=j<2?203:21
   return '<g class="isoCorner2" data-orient="'+i+'" role="button" tabindex="0" transform="translate('+x+' '+y+')" aria-label="'+bearings[i][0]+'"><title>'+bearings[i][0]+'</title><circle r="21"/><g transform="translate(-10 -10) scale(.84)">'+cube+'</g><path class="vwArrow" d="M-4 -15l4-4 4 4" transform="rotate('+(135+j*90)+')"/></g>'
  }).join('')
  node.innerHTML='<svg width="224" height="224" viewBox="0 0 224 224" xmlns="'+ns+'"><circle cx="112" cy="112" r="111" fill="#101923" stroke="#4c6071"/>'+sectors+
   '<g class="cycleIso2" tabindex="0" role="button" aria-label="Следующая изометрия"><title>Изометрия по кругу</title><circle cx="112" cy="112" r="38"/><g transform="translate(98 88) scale(1.15)">'+cube+'</g><text x="112" y="133">Изо ↻</text></g>'+isoButtons+'</svg>'+
   '<div><button type="button" data-orient="5">Спереди</button><button type="button" data-orient="6">Сзади</button></div>'
  const options=[...node.querySelectorAll('[data-orient]')]
  for(const option of options){
   const [name,to]=bearings[+option.dataset.orient]
   option.setAttribute('aria-pressed',to.every((v,j)=>Math.abs(pose[j]-v)<.001))
   option.onclick=()=>{close();choose([...to],name);button.focus({preventScroll:true})}
  }
  const cycle=node.querySelector('.cycleIso2')
  cycle.onclick=()=>{
   const active=corners.findIndex(i=>node.querySelector('[data-orient="'+i+'"]').getAttribute('aria-pressed')==='true')
   node.querySelector('[data-orient="'+corners[(active+1)%4]+'"]').onclick()
  }
  options.push(cycle)
  if(basis){
   const row=document.createElement('div')
   row.className='wheelBasis2'
   const add=(label,title,action)=>{
    const b=document.createElement('button')
    b.type='button';b.textContent=label;b.title=title;b.setAttribute('aria-label',title)
    b.onclick=()=>{close();action();button.focus({preventScroll:true})}
    row.append(b);options.push(b)
   }
   const roll=d=>choose(pose.map((v,i)=>i%3===0?-d*pose[i+1]:i%3===1?d*pose[i-1]:v))
   add('↶','Повернуть влево на 90°',()=>roll(1))
   add('Считать спереди','Сделать текущий вид главным для всех ракурсов',()=>basis.set([...pose]))
   add('↷','Повернуть вправо на 90°',()=>roll(-1))
   if(front)add('×','Вернуть исходные направления модели',()=>basis.set(null))
   node.append(row)
   if(basis.canWrite?.()){
    const write=document.createElement('button')
    write.type='button';write.textContent='Записать вид в КОМПАС…';write.className='wheelWrite2'
    write.onclick=()=>{close();basis.write()}
    node.append(write);options.push(write)
   }
  }
  node.onkeydown=key=>{
   key.stopPropagation()
   if(key.key==='Escape'){key.preventDefault();close();button.focus({preventScroll:true});return}
   const index=options.indexOf(key.target)
   if(index===-1)return
   if(['Enter',' '].includes(key.key)){key.preventDefault();options[index].onclick()}
   if(key.key.startsWith('Arrow')){
    key.preventDefault()
    options[(index+(['ArrowLeft','ArrowUp'].includes(key.key)?options.length-1:1))%options.length].focus()
   }
  }
  node.onfocusout=e=>{if(e.relatedTarget&&!node.contains(e.relatedTarget))close()}
  document.body.append(node);node.showPopover?.()
  const r=button.getBoundingClientRect(),w=node.offsetWidth,h=node.offsetHeight
  const below=innerHeight-r.bottom>=h+12
  node.classList.toggle('below2',below)
  const x=below&&innerWidth<760?(innerWidth-w)/2:r.left+(button.closest('.solid200')?48:0)
  node.style.left=Math.max(5,Math.min(innerWidth-w-5,x))+'px'
  node.style.top=Math.max(5,Math.min(innerHeight-h-5,below?r.bottom+7:r.top-h-7))+'px'
  button.setAttribute('aria-expanded','true')
  window.addEventListener('resize',close)
  document.addEventListener('pointerdown',outside,true)
  if(e.detail===0)(node.querySelector('[aria-pressed=true]')||options[4]).focus()
 }
 return close
}
