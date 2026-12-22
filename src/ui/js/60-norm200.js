// «Нормоконтроль» of the strip of drawings: a half-transparent mask over every sheet, so that what crosses the frame or the
// title block is seen at once. Zones in millimetres of the sheet (ГОСТ 2.104, 2.301): the field outside the frame, the title
// block, the turned designation (графа 26). The size of a sheet is the format of its PDF page, the side it lies on is taken
// from the picture. Nothing is written to the documents; look.norm200 keeps the switch and the sizes changed by hand.
const normSizes200={'А0':[841,1189],'А1':[594,841],'А2':[420,594],'А3':[297,420],'А4':[210,297],'А5':[148,210],'А6':[105,148]}
const normFields200=[['left','Поле слева',20],['side','Поле с трёх сторон',5],['width','Основная надпись, ширина',185],['first','Высота на первом листе чертежа',55],['next','Высота на следующих листах',15],['spec','Высота на первом листе СП',40],['long','Графа 26, длина',70],['high','Графа 26, высота',14],['tt','Место под ТТ над надписью, высота (0 — нет)',0],['alpha','Плотность маски, %',28]]
function norm200(k){const v=look.norm200?.[k];return Number.isFinite(v)?v:normFields200.find(f=>f[0]===k)[2]}
// The sheet in millimetres as it lies, or null while the picture is not here yet.
function normSheet200(el){
 const i=+el.dataset.page190,p=strip190.pages[i],leaf=strip190.leaves?.get(i),img=el.querySelector('.sheet190 img')
 if(leaf)return {p,w:leaf.sheet.width,h:leaf.sheet.height}
 if(!p?.pdf||!img?.naturalWidth)return null
 const name=(snapshot.pdfFormats?.[p.key]||'').trim().split(/\s+/)[p.page]||'',size=normSizes200[name]||name.split('×').map(Number)
 if(size.length!==2||!size.every(n=>n>0))return null
 return img.naturalWidth>img.naturalHeight?{p,w:size[1],h:size[0]}:{p,w:size[0],h:size[1]}
}
// The PDF of a specification may stand among the drawings of its assembly: sheets of A4 only and no «СБ» in the name
// (the rule of spec_sheets, 05-export-find.py).
function normSpec200(p){return !!p.spec||!!p.r.a&&/^(А4\s*)+$/.test((snapshot.pdfFormats?.[p.key]||'').trim())&&!assemblyDrawing150(baseName77(snapshot.files[p.key]||'').replace(/\.pdf$/i,'.cdw'))}
function normZones200({p,w,h}){
 const spec=normSpec200(p),n=norm200,left=n('left'),side=n('side'),wide=Math.min(n('width'),w-left-side),high=p.page?n('next'):spec?n('spec'):n('first'),out=[]
 const add=(kind,x,y,ww,hh)=>{if(ww>0&&hh>0)out.push([kind,x,y,ww,hh])}
 add('field',0,0,left,h);add('field',w-side,0,side,h);add('field',left,0,w-left-side,side);add('field',left,h-side,w-left-side,side)
 add('stamp',w-side-wide,h-side-high,wide,high)
 // On A4 and on sheets lying on the long side графа 26 is at the top left, on a larger upright sheet at the top right.
 if(!spec){
  if(h>w&&Math.min(w,h)>212)add('stamp',w-side-n('high'),side,n('high'),n('long'))
  else add('stamp',left,side,n('long'),n('high'))
  if(!p.page)add('tt',w-side-wide,h-side-high-n('tt'),wide,n('tt'))
 }
 return out
}
function normPage200(el){
 el.querySelector('.norm200')?.remove()
 if(!look.norm200?.on)return
 const sheet=normSheet200(el)
 if(!sheet)return
 const {w,h}=sheet,box=document.createElement('div'),pc=(a,b)=>(a/b*100).toFixed(3)+'%'
 box.className='norm200';box.style.setProperty('--ratio200',w/h);box.style.setProperty('--alpha200',norm200('alpha')+'%')
 box.innerHTML=normZones200(sheet).map(([kind,x,y,ww,hh])=>'<i class="'+kind+'" style="left:'+pc(x,w)+';top:'+pc(y,h)+';width:'+pc(ww,w)+';height:'+pc(hh,h)+'"></i>').join('')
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
 const b=document.createElement('button')
 b.type='button';b.className='normButton200';b.textContent='Нормоконтроль'
 b.title='Маска поверх листов: поле за рамкой, основная надпись и графа с обозначением. Что заходит под неё, видно сразу\nПКМ — размеры зон'
 b.onclick=()=>{look.norm200={...look.norm200,on:!look.norm200?.on};savePrefs();normAll200()}
 box.querySelector('.sbBar180 .grow').after(b)
 b.setAttribute('aria-pressed',String(!!look.norm200?.on))
 // A picture of a sheet has come: now it is known how the sheet lies.
 scroll.addEventListener('load',e=>{const el=e.target.closest?.('[data-page190]');if(el)normPage200(el)},true)
}
// On the window: the half has its own menu for the right button.
window.addEventListener('contextmenu',e=>{if(e.target.closest?.('.normButton200')){e.preventDefault();e.stopImmediatePropagation();normSettings200()}},true)
if(strip190.box)normMount200(strip190.box,strip190.scroll)
