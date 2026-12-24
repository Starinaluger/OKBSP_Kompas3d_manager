// «Нормоконтроль» of the strip of drawings: a half-transparent mask over every sheet, so that what crosses the frame or the
// title block is seen at once. Zones in millimetres of the sheet: the line that the drawing keeps from the frame and from the title
// block (10 mm, the user's rule of 2026-12-22), the title block, the turned designation (графа 26; ГОСТ 2.104, 2.301). On a
// specification the table goes up to the frame, so there it is the field outside the frame. The size of a sheet is the format of its PDF page, the side it lies on is taken
// from the picture. Nothing is written to the documents; look.norm200 keeps the switch and the sizes changed by hand.
// Taken out of the program for now by the user (2026-12-22): true brings the button back, and the mask with it.
const normShown200=false
const normSizes200={'А0':[841,1189],'А1':[594,841],'А2':[420,594],'А3':[297,420],'А4':[210,297],'А5':[148,210],'А6':[105,148]}
const normFields200=[['gap','Отступ от рамки',10],['near','Отступ от основной надписи и графы 26',10],['left','Поле слева',20],['side','Поле с трёх сторон',5],['width','Основная надпись, ширина',185],['first','Высота на первом листе чертежа',55],['next','Высота на следующих листах',15],['spec','Высота на первом листе СП',40],['long','Графа 26, длина',70],['high','Графа 26, высота',14],['tt','Место под ТТ над надписью, высота (0 — нет)',0],['alpha','Плотность маски, %',28]]
function norm200(k){const v=look.norm200?.[k];return Number.isFinite(v)?v:normFields200.find(f=>f[0]===k)[2]}
// The sheet in millimetres as it lies, or null while the picture is not here yet.
function normSheet200(el){
 const i=+el.dataset.page190,p=strip190.pages[i],leaf=strip190.leaves?.get(i),img=el.querySelector('.sheet190 img')
 if(leaf)return {p,w:leaf.sheet.width,h:leaf.sheet.height}
 if(!p||!img?.naturalWidth)return null
 // The print of a SPW: every sheet of it is A4.
 if(p.file200)return img.naturalWidth<img.naturalHeight?{p,w:210,h:297}:null
 // The size of the picture that is shown: of the file when it was printed from it, else of the PDF; a drawing without a PDF
 // has it in its own data. A size of another shape than the picture belongs to an older print.
 const ratio=Math.max(img.naturalWidth,img.naturalHeight)/Math.min(img.naturalWidth,img.naturalHeight),at=v=>String(v||'').trim().split(/\s+/)[p.page]||''
 const known=[el.fresh200&&el.formats200,snapshot.pdfFormats?.[p.key],p.spec?'':zoneRow200(p)?.sheetFormat].map(at).map(n=>normSizes200[n.replace('A','А')]||n.split('×').map(Number)).filter(s=>s.length===2&&s.every(n=>n>0))
 const size=known.find(s=>Math.abs(Math.max(...s)/Math.min(...s)/ratio-1)<.03)||known[0]
 if(!size)return null
 return img.naturalWidth>img.naturalHeight?{p,w:size[1],h:size[0]}:{p,w:size[0],h:size[1]}
}
// The PDF of a specification may stand among the drawings of its assembly: sheets of A4 only and no «СБ» in the name
// (the rule of spec_sheets, 05-export-find.py).
function normSpec200(p){return !!p.spec||!!p.r.a&&/^(А4\s*)+$/.test((snapshot.pdfFormats?.[p.key]||'').trim())&&!assemblyDrawing150(baseName77(snapshot.files[p.key]||'').replace(/\.pdf$/i,'.cdw'))}
function normZones200({p,w,h}){
 const spec=normSpec200(p),n=norm200,left=n('left'),side=n('side'),wide=Math.min(n('width'),w-left-side),high=p.page?n('next'):spec?n('spec'):n('first'),out=[]
 const add=(kind,x,y,ww,hh)=>{if(ww>0&&hh>0)out.push([kind,x,y,ww,hh])}
 if(spec){add('field',0,0,left,h);add('field',w-side,0,side,h);add('field',left,0,w-left-side,side);add('field',left,h-side,w-left-side,side)}
 add('stamp',w-side-wide,h-side-high,wide,high)
 // On A4 and on sheets lying on the long side графа 26 is at the top left, on a larger upright sheet at the top right.
 if(!spec){
  if(h>w&&Math.min(w,h)>212)add('stamp',w-side-n('high'),side,n('high'),n('long'))
  else add('stamp',left,side,n('long'),n('high'))
  if(!p.page)add('tt',w-side-wide,h-side-high-n('tt'),wide,n('tt'))
 }
 return out
}
// The band along the inner side of the frame and around the title block, as one shape: the sheet is cut into cells by all the
// edges, the taken cells are filled and the line goes where a taken cell meets a free one.
function normBand200({w,h},zones){
 const left=norm200('left'),side=norm200('side'),gap=norm200('gap'),near=norm200('near'),stamps=zones.filter(z=>z[0]==='stamp').map(([,x,y,ww,hh])=>[x,y,x+ww,y+hh])
 const frame=[left,side,w-side,h-side],free=[left+gap,side+gap,w-side-gap,h-side-gap],grown=stamps.map(([a,b,c,d])=>[a-near,b-near,c+near,d+near])
 const inside=(r,x,y)=>x>r[0]&&x<r[2]&&y>r[1]&&y<r[3]
 const cuts=(i,min,max)=>[...new Set([frame,free,...stamps,...grown].flatMap(r=>[r[i],r[i+2]]).map(v=>Math.min(max,Math.max(min,v))))].sort((a,b)=>a-b)
 const xs=cuts(0,frame[0],frame[2]),ys=cuts(1,frame[1],frame[3])
 // 1 — the band, 0 — free for the drawing, -1 — the title block or outside of the frame.
 const kind=(i,j)=>{
  if(i<0||j<0||i>xs.length-2||j>ys.length-2)return -1
  const x=(xs[i]+xs[i+1])/2,y=(ys[j]+ys[j+1])/2
  return stamps.some(r=>inside(r,x,y))?-1:!inside(free,x,y)||grown.some(r=>inside(r,x,y))?1:0
 }
 let fill='',line=''
 for(let j=0;j<ys.length-1;j++)for(let i=0;i<xs.length-1;i++){
  if(kind(i,j)!==1)continue
  const [a,b,c,d]=[xs[i],ys[j],xs[i+1],ys[j+1]]
  fill+=`M${a} ${b}H${c}V${d}H${a}Z`
  if(!kind(i-1,j))line+=`M${a} ${b}V${d}`
  if(!kind(i+1,j))line+=`M${c} ${b}V${d}`
  if(!kind(i,j-1))line+=`M${a} ${b}H${c}`
  if(!kind(i,j+1))line+=`M${a} ${d}H${c}`
 }
 return `<svg class="band" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path class="fill" d="${fill}"/><path class="line" d="${line}"/></svg>`
}
function normPage200(el){
 el.querySelector('.norm200')?.remove()
 if(!look.norm200?.on)return
 const sheet=normSheet200(el)
 if(!sheet)return
 const {w,h}=sheet,box=document.createElement('div'),pc=(a,b)=>(a/b*100).toFixed(3)+'%'
 box.className='norm200';box.style.setProperty('--ratio200',w/h);box.style.setProperty('--alpha200',norm200('alpha')+'%')
 const zones=normZones200(sheet)
 box.innerHTML=(normSpec200(sheet.p)?'':normBand200(sheet,zones))+zones.map(([kind,x,y,ww,hh])=>'<i class="'+kind+'" style="left:'+pc(x,w)+';top:'+pc(y,h)+';width:'+pc(ww,w)+';height:'+pc(hh,h)+'"></i>').join('')
 el.append(box)
}
function normAll200(){
 const s=strip190,b=s.box?.querySelector('.normButton200')
 if(!b)return
 b.setAttribute('aria-pressed',String(!!look.norm200?.on))
 for(const el of s.scroll.querySelectorAll('[data-page190]'))normPage200(el)
}
function normSettings200(){
 modal('Нормоконтроль · размеры зон','<p class="muted">Миллиметры листа. Маска только показывается на экране, в чертёж и PDF ничего не пишется.</p>'+
  normFields200.map(([k,name,was])=>'<label class="normLine200"><span>'+name+'</span><input type="number" min="0" max="'+(k==='alpha'?90:400)+'" step="1" data-norm200="'+k+'" value="'+norm200(k)+'"><small class="muted">обычно '+was+'</small></label>').join(''),()=>{
   const next={on:true}
   for(const e of $('body').querySelectorAll('[data-norm200]')){
    const v=e.valueAsNumber,f=normFields200.find(x=>x[0]===e.dataset.norm200)
    if(!Number.isFinite(v)||v<0||v>+e.max){$('error').textContent='Проверьте число: '+f[1];e.focus();return false}
    if(v!==f[2])next[f[0]]=v
   }
   look.norm200=next;savePrefs();normAll200()
  },'Применить')
}
// The bar of the strip is made when the strip is shown first (stripMount190, 42-strip190.js).
function normMount200(box,scroll){
 if(!normShown200)return
 const b=document.createElement('button')
 b.type='button';b.className='normButton200';b.textContent='Нормоконтроль'
 b.title='Полоса 10 мм вдоль рамки и вокруг основной надписи. Что заходит за красную линию, стоит слишком близко\nПКМ — размеры зон'
 b.onclick=()=>{look.norm200={...look.norm200,on:!look.norm200?.on};savePrefs();normAll200()}
 box.querySelector('.sbBar180 .grow').after(b)
 b.setAttribute('aria-pressed',String(!!look.norm200?.on))
 // A picture of a sheet has come: now it is known how the sheet lies.
 scroll.addEventListener('load',e=>{const el=e.target.closest?.('[data-page190]');if(el)normPage200(el)},true)
}
// On the window: the half has its own menu for the right button.
window.addEventListener('contextmenu',e=>{if(e.target.closest?.('.normButton200')){e.preventDefault();e.stopImmediatePropagation();normSettings200()}},true)
if(strip190.box)normMount200(strip190.box,strip190.scroll)
