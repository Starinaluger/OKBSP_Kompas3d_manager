// The content of a notice laid out as КОМПАС does it. The rules and the numbers come from 18-notice-layout.py.
const noticeMm200=v=>String(Math.round(v*10)/10).replace('.',',')
const noticeHeights200=[5,2.5,3.5,7],noticeLists200={'1':'','1.':'.','1)':')','-':'•'}
function noticeLayout200(text,styles,align,paras,block,M){
 const heavy=f=>f&1?M.thick:M.letters,high=f=>noticeHeights200[f>>3&3]
 const letter=(c,f,h)=>(heavy(f)[c]??M.other)*h,wide=(s,f,h)=>{let w=0;for(const c of s)w+=letter(c,f,h);return w}
 const lines=[];let at=0,y=0,down=0,step=0,after=0,n=0,kind=''
 text.split('\n').forEach((paragraph,index)=>{
  const p=paras[index]||{},get=k=>p[k]??M.para[k][0],start=at,a=align[index]||0
  if(p.n){n=p.z===1||kind!==p.n&&p.z!==2?1:n+1;kind=p.n}else kind=''
  const label=p.n?(p.n==='-'?'•':n+noticeLists200[p.n]):''
  const spare=(start<text.length?styles[start]:styles[text.length-1])??2
  paragraph.split('\u2028').forEach((piece,part)=>{
   const units=[]
   for(let i=0;i<piece.length;){
    const f=styles[at+i]??2,h=high(f)
    if(f&32){
     let j=i;while(j<piece.length&&styles[at+j]===f)j++
     const m=/^([^/\s]{1,12})\/([^/\s]{1,12})$/.exec(piece.slice(i,j))
     if(m){
      const [up,low,more,small]=M.fraction
      units.push({a:at+i,b:at+j,f,s:m[0],w:Math.max(wide(m[1],f,h*small),wide(m[2],f,h*small))+more*h,up:up*h,low:low*h});i=j;continue
     }
    }
    const c=String.fromCodePoint(piece.codePointAt(i))
    units.push({a:at+i,b:at+i+c.length,f:f&31,s:c,w:letter(c,f,h),up:M.up*h,low:M.down*h});i+=c.length
   }
   const own=at;at+=piece.length+1
   const left=get('l'),right=block.w-get('r');let x=left+(part?0:get('i')),mark=null
   if(label&&!part){
    const f=(paragraph?styles[start]??2:spare)&27,end=x+wide(label,f,high(f))
    mark={text:label,f,x};x=left>=end?left:(Math.floor(end/M.tab)+1)*M.tab
   }
   for(let i=0,first=true;first||i<units.length;first=false){
    const room=right-x;let w=0,j=i,space=-1
    while(j<units.length){
     const u=units[j]
     if(u.s===' ')space=j
     else if(j>i&&w+u.w+(u.f&2?M.slant*high(u.f):0)>room+.005){if(space>=i)j=space+1;break}
     w+=u.w;j++
    }
    const row=units.slice(i,j),from=i<units.length?units[i].a:own+piece.length;i=j
    let bare=row.length;while(bare&&row[bare-1].s===' ')bare--
    const tail=row[(bare||row.length)-1]
    w=row.slice(0,bare).reduce((s,u)=>s+u.w,0)+(tail&&tail.f&2?M.slant*high(tail.f):0)
    let up=row.length?Math.max(...row.map(u=>u.up)):M.up*high(spare),low=row.length?Math.max(...row.map(u=>u.low)):M.down*high(spare)
    if(mark&&first){up=Math.max(up,M.up*high(mark.f));low=Math.max(low,M.down*high(mark.f))}
    if(lines.length)y+=Math.max(step+after+(first&&!part?get('b'):0),down+up)
    else y=block.t+(row.length?Math.max(...row.map(u=>high(u.f))):high(mark&&first?mark.f:spare))
    after=0;down=low;step=get('s')
    const runs=[]
    for(const u of row){
     const old=runs.at(-1)
     if(old&&old.f===u.f&&!(u.f&32)){old.s+=u.s;old.b=u.b;old.w+=u.w}else runs.push({...u})
    }
    lines.push({p:index,part,first:first&&!part,start:from,label:first?mark:null,x:block.x+x+(mark&&first?0:a===1?(room-w)/2:a===2?room-w:0),y,w,up,low,spare:spare&31,runs})
    x=left
   }
  })
  after=get('e')
 })
 return {lines,bottom:Math.max(...lines.map(l=>l.y+l.low))}
}

// Letters keep the widths of КОМПАС whatever font the page has got: the rest goes into letter-spacing, in em.
const noticeInkCache200=new Map()
let noticeInkPen200
function noticeInkRun200(s,f,want){
 const h=noticeHeights200[f>>3&3],key=(f&3)+'|'+s
 let have=noticeInkCache200.get(key)
 if(have===undefined){
  noticeInkPen200??=document.createElement('canvas').getContext('2d')
  noticeInkPen200.font=(f&2?'italic ':'')+(f&1?'700 ':'400 ')+'100px "GOST type A","GOST Common","Segoe UI",sans-serif'
  noticeInkPen200.fontKerning='none'
  have=noticeInkPen200.measureText(s).width/100
  if(noticeInkCache200.size>4000)noticeInkCache200.clear()
  if(document.fonts.status==='loaded')noticeInkCache200.set(key,have)
 }
 return (want/(h*1.4524)-have)/s.length
}
function noticeInkHtml200(r,cls,M){
 const h=noticeHeights200[r.f>>3&3],size=k=>'font-size:calc('+(h*1.4524*k).toFixed(3)+'*var(--mm))'
 const look=(r.f&1?';font-weight:700':'')+(r.f&2?';font-style:italic':'')
 if(r.f&32){
  const [a,b]=r.s.split('/'),k=M.fraction[3],wide=s=>[...s].reduce((n,c)=>n+((r.f&1?M.thick:M.letters)[c]??M.other)*h*k,0)
  const part=(s,name)=>'<span class="'+name+'" style="'+size(k)+';letter-spacing:'+(noticeInkRun200(s,r.f,wide(s)/k)).toFixed(4)+'em">'+esc(s)+'</span>'
  return '<span class="frac200 '+cls+'" style="--h:'+h+';width:calc('+r.w.toFixed(3)+'*var(--mm))'+look+'">'+part(a,'fUp200')+'<span class="fBar200">/</span>'+part(b,'fLow200')+'</span>'
 }
 return '<span'+(cls?' class="'+cls+'"':'')+' style="'+size(1)+';letter-spacing:'+noticeInkRun200(r.s,r.f,r.w).toFixed(4)+'em'+look+(r.f&4?';text-decoration:underline':'')+'">'+esc(r.s)+'</span>'
}
