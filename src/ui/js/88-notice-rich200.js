// The content of a notice on the sheet. The draft keeps plain text; runs, paragraphs and links refer to UTF-16 positions.
// Styles belong to the user (look.noticeStyles200). An unknown style of a draft changes nothing: the paragraph holds its own values.
const noticeStyles200={
 text:{name:'Обычный текст',f:18,a:0,p:{}},
 title:{name:'Заголовок документа',f:18,a:0,p:{l:10,e:3.5},next:'text'},
 notes:{name:'Примечания',f:18,a:0,p:{},next:'item'},
 item:{name:'Нумерованный пункт',f:18,a:0,p:{n:'1',l:5,i:-5}},
 sub:{name:'Подзаголовок',f:19,a:0,p:{b:3.5},next:'text'}}
const noticeStyle200=id=>({...noticeStyles200[id],...look.noticeStyles200?.[id]})
const noticeParaKeys200=['l','r','i','b','e','s','n']
function noticeRich200(box,input,details,changed,M,fresh){
 const root=input.previousElementSibling,cell=root.parentElement,scroller=box.querySelector('.paperScroll200'),paper=box.querySelector('.noticePaper200')
 const make=(tag,cls,html='')=>{const x=document.createElement(tag);x.className=cls;x.innerHTML=html;return x}
 root.removeAttribute('aria-hidden');root.contentEditable='plaintext-only';root.spellcheck=false
 root.setAttribute('aria-label','Содержание изменения');root.setAttribute('role','textbox');root.setAttribute('aria-multiline','true')
 const btn=(id,text,title)=>'<button type="button" data-format="'+id+'" title="'+title+'" aria-label="'+title+'">'+text+'</button>'
 const lineIcon=(...w)=>'<svg viewBox="0 0 14 12" aria-hidden="true">'+w.map(([x,n],i)=>'<path d="M'+x+' '+(1.5+i*3)+'h'+n+'"/>').join('')+'</svg>'
 const bar=make('div','letterTools200',
  '<select data-pick="style" title="Стиль абзаца" aria-label="Стиль абзаца"></select>'+
  '<select data-pick="size" title="Высота букв, мм" aria-label="Высота букв, мм"><option value="8">2,5</option><option value="16">3,5</option><option value="0">5</option><option value="24">7</option></select>'+
  '<span>'+btn('1','Ж','Полужирный · Ctrl+B')+btn('2','К','Курсив · Ctrl+I')+btn('4','Ч','Подчеркнуть · Ctrl+U')+'</span>'+
  '<span>'+btn('left',lineIcon([1,12],[1,7],[1,12],[1,7]),'Слева')+btn('center',lineIcon([1,12],[3.5,7],[1,12],[3.5,7]),'По центру')+btn('right',lineIcon([1,12],[6,7],[1,12],[6,7]),'Справа')+'</span>'+
  '<select data-pick="list" title="Список" aria-label="Список"><option value="">Без списка</option><option value="1">1 2 3</option><option value="1.">1. 2. 3.</option><option value="1)">1) 2) 3)</option><option value="-">• Маркеры</option></select>'+
  '<button type="button" data-pop="para" aria-expanded="false" title="Отступы и интервалы">Абзац ▾</button><button type="button" data-pop="sign" aria-expanded="false" title="Символы">Ω ▾</button><button type="button" data-pop="frac" aria-expanded="false" title="Дробь: верх и низ" aria-label="Дробь">½ ▾</button>'+
  '<span>'+btn('undo','↶','Отменить · Ctrl+Z')+btn('redo','↷','Повторить · Ctrl+Y')+'</span>'+
  '<span class="zoom200"><button type="button" data-zoom="-1" title="Мельче · Ctrl+колесо" aria-label="Мельче">−</button><button type="button" data-zoom="0" title="Вписать лист по ширине"></button><button type="button" data-zoom="1" title="Крупнее · Ctrl+колесо" aria-label="Крупнее">+</button></span>')
 scroller.before(bar)
 const pick=k=>bar.querySelector('[data-pick='+k+']'),size=pick('size'),stylePick=pick('style'),listPick=pick('list')
 const pop=make('div','noticePop200');pop.hidden=true;box.append(pop)
 const ruler=make('div','noticeRuler200','<div class="scale200">'+Array.from({length:10},(_,i)=>'<i style="left:calc('+(i+1)*20+'*var(--mm))">'+(i+1)*20+'</i>').join('')+'<b data-grip="move" title="Сдвинуть весь текст"></b><b data-grip="x" title="Левый край текста"></b><b data-grip="w" title="Правый край текста: ширина блока"></b><b data-grip="i" title="Первая строка или номер пункта"></b><b data-grip="l" title="Отступ слева"></b><b data-grip="r" title="Отступ справа"></b></div>')
 scroller.prepend(ruler)
 const guide=make('div','noticeGuide200','<b data-grip="block" title="Сдвинуть весь текст в графе"></b><b data-grip="gap" title="Интервал перед абзацем"></b>'),labels=make('div','noticeLabels200'),tip=make('output','noticeTip200')
 root.before(guide,labels);tip.hidden=true;box.append(tip)
 const warn=make('small','noticeWarn200');warn.setAttribute('role','alert');scroller.after(warn)

 const aligns=['left','center','right'],undo=[],redo=[],base=fresh?18:2
 let styles=new Array(input.value.length).fill(2),align=Array.from(details.align||[]),paras=structuredClone(details.paras||[]),typing=null,plan
 let block=details.block?{...details.block}:fresh?{x:16,t:17,w:180}:null
 for(const [a,b,f] of details.runs||[])styles.fill(f,a,b)
 const place=()=>block||Object.fromEntries(Object.entries(M.place).map(([k,v])=>[k,v[0]]))
 const rowAt=n=>input.value.slice(0,n).split('\n').length-1
 const count=()=>input.value.split('\n').length
 const value=(p,k)=>p?.[k]??M.para[k][0]
 const rows=()=>{const a=rowAt(input.selectionStart),b=rowAt(Math.max(input.selectionStart,input.selectionEnd-1));return Array.from({length:b-a+1},(_,i)=>a+i)}
 const span=n=>{const t=input.value.split('\n');const a=t.slice(0,n).reduce((s,x)=>s+x.length+1,0);return [a,a+t[n].length]}
 const tidy=p=>{for(const k of Object.keys(p))if(p[k]===undefined||p[k]===''||M.para[k]&&p[k]===M.para[k][0])delete p[k];return p}

 function offsets(){
  const s=getSelection()
  if(!s.rangeCount||!root.contains(s.anchorNode)||!root.contains(s.focusNode))return
  const range=s.getRangeAt(0)
  const pos=(node,n)=>{
   if(node===root)return +(node.children[n]?.dataset.offset??input.value.length)
   const line=(node.nodeType===3?node.parentElement:node).closest('[data-offset]')
   if(!line)return 0
   const r=document.createRange();r.selectNodeContents(line);r.setEnd(node,n)
   return +line.dataset.offset+r.toString().length
  }
  input.setSelectionRange(pos(range.startContainer,range.startOffset),pos(range.endContainer,range.endOffset))
 }
 function point(n){
  const row=Array.from(root.children).reverse().find(x=>+x.dataset.offset<=n)||root.firstElementChild
  n-=+row.dataset.offset
  const w=document.createTreeWalker(row,NodeFilter.SHOW_TEXT)
  while(w.nextNode()){if(n<=w.currentNode.length)return [w.currentNode,n];n-=w.currentNode.length}
  return [row,row.querySelector('br')?0:row.childNodes.length]
 }
 function select(){
  root.focus({preventScroll:true})
  const range=document.createRange()
  range.setStart(...point(input.selectionStart));range.setEnd(...point(input.selectionEnd))
  const s=getSelection();s.removeAllRanges();s.addRange(range)
  const line=(range.endContainer.nodeType===3?range.endContainer.parentElement:range.endContainer).closest('[data-offset]')
  if(!line)return
  const at=line.getBoundingClientRect(),view=scroller.getBoundingClientRect(),top=view.top+ruler.offsetHeight
  if(at.bottom>view.bottom)scroller.scrollTop+=at.bottom-view.bottom+6
  else if(at.top<top)scroller.scrollTop-=top-at.top+6
 }
 function current(){
  if(typing!=null)return typing
  const a=input.selectionStart,flat=a===input.selectionEnd
  if(!styles.length)return base
  // At the start of a paragraph the letter after the caret decides, elsewhere the one before it.
  const text=input.value,at=!flat||!a||text[a-1]==='\n'&&a<text.length&&text[a]!=='\n'?a:a-1
  const f=styles[at]??styles[a-1]??base
  return flat&&f&32&&!(styles[a]===f)?f&31:f
 }
 function update(){
  const f=current(),n=rowAt(input.selectionStart),p=paras[n]||{},a=align[n]||0
  size.value=String(f&24);listPick.value=p.n||''
  stylePick.innerHTML=(p.c&&noticeStyles200[p.c]?'':'<option value="" selected>Стиль</option>')+Object.keys(noticeStyles200).map(id=>'<option value="'+id+'"'+(p.c===id?' selected':'')+'>'+esc(noticeStyle200(id).name)+'</option>').join('')+
   '<optgroup label="Настройка"><option value="+keep"'+(p.c?'':' disabled')+'>Запомнить абзац как стиль</option><option value="+reset">Вернуть исходные стили</option></optgroup>'
  for(const b of bar.querySelectorAll('[data-format]')){
   const k=b.dataset.format
   if(k==='undo'||k==='redo')b.disabled=!(k==='undo'?undo:redo).length
   else b.setAttribute('aria-pressed',String(+k?!!(f&+k):aligns[a]===k))
  }
  marks()
  if(!pop.hidden&&pop.dataset.kind==='para'&&!pop.contains(document.activeElement))fillPara()
 }
 function marks(){
  if(!plan)return
  const n=rowAt(input.selectionStart),p=paras[n]||{},b=place(),mm=x=>'calc('+x.toFixed(2)+'*var(--mm))'
  const set=(k,x)=>{ruler.querySelector('[data-grip='+k+']').style.left=mm(x)}
  set('move',b.x);ruler.querySelector('[data-grip=move]').style.width=mm(b.w);set('x',b.x);set('w',b.x+b.w)
  set('l',b.x+value(p,'l'));set('i',b.x+value(p,'l')+value(p,'i'));set('r',b.x+b.w-value(p,'r'))
  const mine=plan.lines.filter(l=>l.p===n),gap=guide.querySelector('[data-grip=gap]')
  guide.style.cssText='left:'+mm(b.x)+';width:'+mm(b.w)+';top:'+mm(b.t)+';height:'+mm(Math.max(4,plan.bottom-b.t))
  gap.hidden=!n;if(mine.length)gap.style.top=mm(mine[0].y-mine[0].up-b.t)
 }

 let refs=[],docs,restoreRefs
 function fits(){
  const [,,wide,tall]=M.box,over=plan.bottom-tall
  if(over>.05)return 'Текст ниже границы графы на '+noticeMm200(over)+' мм. Уменьшите интервалы или высоту букв.'
  if(plan.lines.some(l=>l.x+l.w>wide+.05||l.x<-.05))return 'Текст выходит за боковую границу графы.'
  if(plan.lines.some(l=>l.runs.some(r=>r.s.trim())&&(l.label?place().x+l.label.x:l.x)<M.corner[0]&&l.y-M.up*2.5<M.corner[1]))return 'Текст попадает на номер изменения. Сдвиньте его вниз или вправо.'
  return ''
 }
 function render(links,index,restore,focus=false){
  refs=links;docs=index;restoreRefs=restore
  plan=noticeLayout200(input.value,styles,align,paras,place(),M)
  const mm=x=>'calc('+x.toFixed(3)+'*var(--mm))'
  let at=0
  root.innerHTML=plan.lines.map(l=>{
   let html=''
   for(const r of l.runs){
    let a=r.a
    while(a<r.b){
     while(at<links.length&&links[at].start+links[at].mark.length<=a)at++
     const ref=links[at],linked=ref&&ref.start<=a
     const b=r.f&32?r.b:Math.min(r.b,ref?ref.start+(linked?ref.mark.length:0):r.b)
     const s=r.f&32?r.s:input.value.slice(a,b),table=r.f&1?M.thick:M.letters
     const w=r.f&32?r.w:[...s].reduce((n,c)=>n+(table[c]??M.other),0)*noticeHeights200[r.f>>3&3]
     html+=noticeInkHtml200({f:r.f,s,w},linked?(docs.has(ref.path)?'linked':'lost'):'',M);a=b
    }
   }
   const bad=l.y+l.low>M.box[3]+.05||l.x+l.w>M.box[2]+.05
   return '<div data-offset="'+l.start+'"'+(bad?' class="over200"':'')+' style="left:'+mm(l.x)+';top:'+mm(l.y-l.up)+';--up:'+l.up.toFixed(3)+';--low:'+l.low.toFixed(3)+(l.runs.length?'':';font-size:'+mm(noticeHeights200[l.spare>>3&3]*1.4524))+'">'+(html||'<br>')+'</div>'
  }).join('')
  labels.innerHTML=plan.lines.filter(l=>l.label).map(l=>{
   const h=noticeHeights200[l.label.f>>3&3],w=[...l.label.text].reduce((n,c)=>n+((l.label.f&1?M.thick:M.letters)[c]??M.other)*h,0)
   return '<div style="left:'+mm(place().x+l.label.x)+';top:'+mm(l.y-l.up)+';--up:'+l.up.toFixed(3)+';--low:'+l.low.toFixed(3)+'">'+noticeInkHtml200({f:l.label.f,s:l.label.text,w},'',M)+'</div>'}).join('')
  warn.textContent=fits()
  if(focus)select()
  update()
 }
 function capture(){return {text:input.value,a:input.selectionStart,b:input.selectionEnd,styles:styles.slice(),align:align.slice(),paras:structuredClone(paras),block:block&&{...block},refs:structuredClone(refs)}}
 function remember(){undo.push(capture());if(undo.length>80)undo.shift();redo.length=0}
 function repaint(focus=true){render(refs,docs,restoreRefs,focus);changed()}
 function put(n,values){while(paras.length<=n)paras.push({});paras[n]=tidy({...paras[n],...values})}
 function applyStyle(id,list){
  const s=noticeStyle200(id)
  for(const n of list){
   while(paras.length<=n)paras.push({})
   const z=s.p.n&&paras[n].n===s.p.n?paras[n].z:undefined
   unmark(n);paras[n]=tidy({...s.p,z,c:id});align[n]=s.a||0
   const [a,b]=span(n);for(let i=a;i<b;i++)styles[i]=s.f|(styles[i]&32)
  }
  typing=input.selectionStart===input.selectionEnd?s.f:null
 }
 // A number typed by hand gives way to the number of the list.
 function unmark(n){
  const [a,b]=span(n),m=/^(\d+[.)]?|•)\s+/.exec(input.value.slice(a,b))
  if(!m||refs.some(r=>r.start<a+m[0].length&&r.start+r.mark.length>a))return
  const from=input.selectionStart,to=input.selectionEnd,k=m[0].length,shift=x=>x>=a+k?x-k:Math.min(x,a)
  input.setRangeText('',a,a+k);styles.splice(a,k);for(const r of refs)if(r.start>=a+k)r.start-=k
  input.setSelectionRange(shift(from),shift(to));restoreRefs(refs)
 }
 function setList(kind,list){
  for(const n of list){
   const p=paras[n]||{}
   if(kind){if(!p.n)unmark(n);const deep=p.n?{}:{l:value(p,'l')+(kind==='-'?4:5),i:kind==='-'?-4:-5};put(n,{n:kind,...deep})}
   else if(p.n)put(n,{n:undefined,z:undefined,l:Math.max(0,value(p,'l')+value(p,'i')),i:undefined,c:p.c==='item'?'text':p.c})
  }
 }
 function apply(key){
  offsets()
  if(key.startsWith('insert'))return replace(key.slice(6),'insertReplacementText')
  if(key==='undo'||key==='redo'){
   const list=key==='undo'?undo:redo
   if(!list.length)return
   const old=list.pop();(list===undo?redo:undo).push(capture())
   ;({styles,align,paras,block}=old);typing=null
   input.value=old.text;input.setSelectionRange(old.a,old.b);refs=old.refs;restoreRefs(refs);return repaint()
  }
  const a=input.selectionStart,b=input.selectionEnd,list=rows()
  remember()
  if(key==='style'){
   const id=stylePick.value
   if(id==='+reset'){delete look.noticeStyles200;savePrefs();noteStatus('Исходные стили возвращены')}
   else if(id==='+keep'){
    const n=list[0],p=paras[n]||{},old=noticeStyles200[p.c]
    if(old){
     const own={};for(const k of noticeParaKeys200)if(p[k]!==undefined)own[k]=p[k]
     look.noticeStyles200={...look.noticeStyles200,[p.c]:{f:(styles[span(n)[0]]??base)&31,a:align[n]||0,p:own}};savePrefs();noteStatus('Стиль «'+old.name+'» обновлён')
    }
   }else if(id)applyStyle(id,list)
  }
  else if(key==='list')setList(listPick.value,list)
  else if(key==='restart'||key==='goon')put(list[0],{z:paras[list[0]]?.z===(key==='goon'?2:1)?undefined:key==='goon'?2:1})
  else if(aligns.includes(key))for(const i of list)align[i]=aligns.indexOf(key)
  else{
   const f=current(),change=v=>key==='size'?(v&39)|+size.value:f&+key?v&~key:v|+key
   if(a===b)typing=change(f)
   else for(let i=a;i<b;i++)styles[i]=change(styles[i]??base)
  }
  repaint()
 }
 bar.onmousedown=e=>{if(e.target.closest('button'))e.preventDefault()}
 bar.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.dataset.zoom)return zoom(+b.dataset.zoom)
  if(b.dataset.pop)return openPop(b)
  apply(b.dataset.format)
 }
 for(const [el,key] of [[size,'size'],[stylePick,'style'],[listPick,'list']])el.onchange=e=>{e.stopPropagation();apply(key)}

 // The compact panel: exact numbers for what the ruler does by mouse.
 const inList=()=>!!paras[rowAt(input.selectionStart)]?.n
 function fillPara(){
  const n=rowAt(input.selectionStart),p=paras[n]||{},b=place(),L=value(p,'l'),I=value(p,'i')
  const field=(k,title,v)=>'<label>'+title+'<input type="number" step="0.5" data-mm="'+k+'" value="'+Math.round(v*100)/100+'"></label>'
  pop.innerHTML='<b>Абзац, мм</b><div>'+(p.n?field('num','Номер',L+I)+field('text','Текст пункта',L):field('l','Слева',L)+field('i','Первая строка',I))+field('r','Справа',value(p,'r'))+field('b','До',value(p,'b'))+field('e','После',value(p,'e'))+field('s','Шаг строк',value(p,'s'))+'</div>'+
   (p.n&&p.n!=='-'?'<p><button type="button" data-do="restart" aria-pressed="'+(p.z===1)+'">Начать с 1</button><button type="button" data-do="goon" aria-pressed="'+(p.z===2)+'">Продолжить счёт</button></p>':'')+
   '<b>Весь текст в графе, мм</b><div>'+field('x','От левого края',b.x)+field('t','От верха',b.t)+field('w','Ширина',b.w)+'</div>'
 }
 function openPop(b){
  const same=!pop.hidden&&pop.dataset.kind===b.dataset.pop
  closePop();if(same)return
  offsets();pop.dataset.kind=b.dataset.pop;b.setAttribute('aria-expanded','true')
  if(b.dataset.pop==='para')fillPara()
  else if(b.dataset.pop==='frac')fillFrac()
  else pop.innerHTML='<p>'+['Ø','±','°','×','≤','≥','«','»','—','№','√','…'].map(x=>'<button type="button" data-do="insert'+x+'">'+x+'</button>').join('')+'</p>'
  pop.hidden=false
  const at=b.getBoundingClientRect(),host=box.getBoundingClientRect()
  pop.style.left=Math.max(0,Math.min(at.left-host.left,host.width-pop.offsetWidth-4))+'px';pop.style.top=at.bottom-host.top+4+'px'
  if(b.dataset.pop==='frac'){const [up,low]=pop.querySelectorAll('input'),f=up.value&&!low.value?low:up;f.focus();f.select()}
 }
 // A fraction is written in two fields, one over the other: typed right in the text, the first letter would take the line away.
 // The fraction the caret touches is changed, a selected 2/8 becomes one.
 let fracAt=null
 function fracFind(){
  let a=input.selectionStart,b=input.selectionEnd
  const at=[a,a-1].find(i=>i>=0&&styles[i]&32)
  if(at!=null){
   let i=at,j=at+1
   while(i&&styles[i-1]===styles[at])i--
   while(j<styles.length&&styles[j]===styles[at])j++
   if(b<=j&&/^[^/\s]{1,12}\/[^/\s]{1,12}$/.test(input.value.slice(i,j)))return {a:i,b:j,old:true,f:styles[at]}
  }
  return {a,b,old:false,f:current()&31|32}
 }
 function fillFrac(){
  fracAt=fracFind()
  const s=input.value.slice(fracAt.a,fracAt.b).trim(),[up,low='']=/^[^/\s]{0,12}(\/[^/\s]{0,12})?$/.test(s)?s.split('/'):['']
  // A long selection is not a part of a fraction: it stays, the fraction goes after it.
  if(s&&!up&&!low)fracAt.a=fracAt.b
  const field=(k,title,v)=>'<input type="text" data-frac="'+k+'" maxlength="12" autocomplete="off" spellcheck="false" aria-label="'+title+'" placeholder="'+title+'" value="'+esc(v)+'">'
  pop.innerHTML='<div class="fracForm200">'+field('up','верх',up)+'<hr>'+field('low','низ',low)+'</div><small class="bad" role="alert"></small><p><button type="button" class="primary" data-do="frac-put">'+(fracAt.old?'Изменить':'Вставить')+'</button>'+(fracAt.old?'<button type="button" data-do="frac-off" title="Останется обычный текст '+esc(s)+'">Без черты</button>':'')+'</p>'
 }
 function putFrac(){
  const [up,low]=['up','low'].map(k=>pop.querySelector('[data-frac='+k+']')),at=fracAt,bad=[up,low].find(x=>!/^[^/\s]{1,12}$/.test(x.value=x.value.trim()))
  if(bad){pop.querySelector('small').textContent=bad.value?'Без пробелов и косой черты':'Впишите '+(bad===up?'верх':'низ');return bad.focus()}
  closePop();input.setSelectionRange(at.a,at.b);typing=at.f
  replace(up.value+'/'+low.value,'insertReplacementText');select();update()
 }
 function offFrac(){const {a,b}=fracAt;closePop();remember();for(let i=a;i<b;i++)styles[i]&=31;input.setSelectionRange(b,b);repaint()}
 root.ondblclick=e=>{if(!e.target.closest('.frac200'))return;offsets();closePop();openPop(bar.querySelector('[data-pop=frac]'))}
 function closePop(){pop.hidden=true;for(const b of bar.querySelectorAll('[aria-expanded]'))b.setAttribute('aria-expanded','false')}
 pop.dataset.esc200='';pop.esc200=()=>{closePop();select()}
 pop.onmousedown=e=>{if(e.target.closest('button'))e.preventDefault()}
 pop.onclick=e=>{const b=e.target.closest('[data-do]');if(!b)return;if(b.dataset.do==='frac-put')return putFrac();if(b.dataset.do==='frac-off')return offFrac();apply(b.dataset.do);if(pop.dataset.kind==='sign')closePop();else fillPara()}
 pop.oninput=e=>e.stopPropagation()
 pop.onchange=e=>{
  e.stopPropagation();if(pop.dataset.kind!=='para')return
  const k=e.target.dataset.mm,v=e.target.valueAsNumber
  if(Number.isFinite(v)){remember();setMm(k,v,rows());repaint(false)}
  fillPara()
 }
 pop.onkeydown=e=>{
  const frac=e.target.dataset.frac
  if(frac==='up'&&(e.key==='/'||e.key==='Enter'||e.key==='ArrowDown')||frac==='low'&&e.key==='ArrowUp'){e.preventDefault();const next=pop.querySelector('[data-frac='+(frac==='up'?'low':'up')+']');next.focus();next.select();return}
  if(frac&&e.key==='Enter'){e.preventDefault();return putFrac()}
  if(e.key==='Enter'&&!e.target.closest('button')){e.preventDefault();e.target.dispatchEvent(new Event('change',{bubbles:true}))}
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closePop();select()}
 }
 box.addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!e.target.closest('[data-pop]')&&!e.target.closest('[data-grip]'))closePop()})
 const hold=(v,[,low,high])=>Math.round(Math.min(high,Math.max(low,v))*100)/100
 function setMm(k,v,list){
  const b={...place()},wide=M.box[2]
  if(k==='x'){b.x=hold(v,[0,0,wide-b.w]);block=b;return b.x}
  if(k==='w'){b.w=hold(v,[0,10,wide-b.x]);block=b;return b.w}
  if(k==='t'){b.t=hold(v,M.place.t);block=b;return b.t}
  let shown=v
  for(const n of list){
   const p=paras[n]||{},L=value(p,'l')
   if(k==='num')shown=Math.max(0,v),put(n,{i:hold(shown-L,M.para.i)})
   else if(k==='text'){const l=hold(v,M.para.l),num=Math.min(l,L+value(p,'i'));shown=l;put(n,{l,i:hold(num-l,M.para.i)})}
   else if(k==='i')shown=hold(Math.max(v,-L),M.para.i),put(n,{i:shown})
   else if(k==='l')shown=hold(Math.max(v,-Math.min(0,value(p,'i'))),M.para.l),put(n,{l:shown})
   else shown=hold(k==='r'?Math.min(v,b.w-L-10):v,M.para[k]),put(n,{[k]:shown})
  }
  return shown
 }

 // Everything on the ruler and the two grips by the text are dragged. Steps of 0,5 mm, with Alt 0,1 mm.
 const scale=()=>root.getBoundingClientRect().width/M.box[2]
 function drag(e){
  const grip=e.target.closest('[data-grip]');if(!grip||e.button)return
  e.preventDefault();offsets()
  const kind=grip.dataset.grip,list=rows(),n=list[0],p={...paras[n]},b={...place()},k=scale(),before=capture(),x0=e.clientX,y0=e.clientY
  let moved=false
  const from={move:b.x,block:b.x,x:b.x,w:b.w,l:value(p,'l'),i:value(p,'i'),r:value(p,'r'),gap:value(p,'b')}[kind]
  grip.setPointerCapture(e.pointerId);grip.classList.add('on')
  const move=m=>{
   const dx=(m.clientX-x0)/k,dy=(m.clientY-y0)/k
   if(!moved&&Math.hypot(m.clientX-x0,m.clientY-y0)<3)return
   if(!moved){moved=true;undo.push(before);if(undo.length>80)undo.shift();redo.length=0}
   const snap=v=>{const q=m.altKey?.1:.5;return Math.round(v/q)*q}
   let text
   if(kind==='move')text='Слева '+noticeMm200(setMm('x',snap(from+dx)))
   else if(kind==='block')text='Слева '+noticeMm200(setMm('x',snap(from+dx)))+' · сверху '+noticeMm200(setMm('t',snap(b.t+dy)))
   else if(kind==='x'){const x=hold(snap(from+dx),[0,0,b.x+b.w-10]);block={...b,x,w:Math.round((b.x+b.w-x)*100)/100};text='Слева '+noticeMm200(x)+' · ширина '+noticeMm200(block.w)}
   else if(kind==='w')text='Ширина '+noticeMm200(setMm('w',snap(from+dx)))
   else if(kind==='gap')text='До абзаца '+noticeMm200(setMm('b',snap(from+dy),list))
   else if(kind==='l'&&p.n)text='Текст пункта '+noticeMm200(setMm('text',snap(from+dx),list))
   else if(kind==='i'&&p.n)text='Номер '+noticeMm200(setMm('num',snap(value(p,'l')+from+dx),list))
   else text={l:'Отступ слева ',i:'Первая строка ',r:'Отступ справа '}[kind]+noticeMm200(setMm(kind,snap(from+(kind==='r'?-dx:dx)),list))
   tip.textContent=text+' мм';tip.hidden=false
   const host=box.getBoundingClientRect();tip.style.left=Math.min(m.clientX-host.left+12,host.width-tip.offsetWidth-4)+'px';tip.style.top=m.clientY-host.top+16+'px'
   render(refs,docs,restoreRefs,false)
  }
  const stop=()=>{
   grip.onpointermove=grip.onpointerup=grip.onpointercancel=null;grip.classList.remove('on');tip.hidden=true
   if(moved)changed();select();if(!pop.hidden)fillPara()
  }
  grip.onpointermove=move;grip.onpointerup=grip.onpointercancel=stop
 }
 ruler.onpointerdown=guide.onpointerdown=drag

 // Zoom changes one variable: millimetres of the sheet stay millimetres.
 const real=96/25.4
 function setZoom(mm,e){
  const old=parseFloat(box.style.getPropertyValue('--mm'))||mm,view=scroller.getBoundingClientRect()
  const px=e?e.clientX-view.left:view.width/2,py=e?e.clientY-view.top:view.height/2,left=scroller.scrollLeft+px,top=scroller.scrollTop+py-ruler.offsetHeight
  box.style.setProperty('--mm',mm.toFixed(3)+'px')
  scroller.scrollLeft=left*mm/old-px;scroller.scrollTop=top*mm/old+ruler.offsetHeight-py
  bar.querySelector('[data-zoom="0"]').textContent=Math.round(mm/real*100)+' %'
 }
 const fit=()=>{const w=scroller.clientWidth;if(w)setZoom(Math.max(2.3,(w-2)/M.frame[2]))}
 function zoom(way,e){
  if(!way){delete look.noticeZoom200;savePrefs();return fit()}
  const now=parseFloat(box.style.getPropertyValue('--mm'))
  look.noticeZoom200=Math.round(Math.min(12,Math.max(1.5,now*(way>0?1.12:1/1.12)))*1000)/1000
  setZoom(look.noticeZoom200,e);clearTimeout(zoom.timer);zoom.timer=setTimeout(savePrefs,400)
 }
 // The wheel is the scale, as in КОМПАС, Shift+wheel goes along the sheet.
 scroller.addEventListener('wheel',e=>{
  e.preventDefault()
  if(e.shiftKey)scroller.scrollTop+=e.deltaY||e.deltaX;else if(e.deltaY)zoom(e.deltaY<0?1:-1,e)
 },{passive:false})
 // The left button moves the sheet. In the field with the cursor the letters are selected as usual.
 dragPan200(scroller,e=>{
  const t=e.target,on=document.activeElement
  if(t.closest('button,select,[data-grip],input[type=checkbox]'))return true
  if(!root.contains(t))return t===on&&t.matches('input,textarea')
  if(!root.contains(on))return false
  const at=document.caretRangeFromPoint(e.clientX,e.clientY),n=at?.startContainer
  if(n?.nodeType!==3||!root.contains(n))return false
  at.setStart(n,Math.max(0,at.startOffset-1));at.setEnd(n,Math.min(n.length,at.endOffset+1))
  return [...at.getClientRects()].some(r=>e.clientX>r.left-4&&e.clientX<r.right+4&&e.clientY>r.top-2&&e.clientY<r.bottom+2)
 })
 new ResizeObserver(()=>{if(!look.noticeZoom200)fit()}).observe(scroller)
 if(look.noticeZoom200)setZoom(look.noticeZoom200);else fit()

 function replace(text,kind='insertText'){
  const a=input.selectionStart,b=input.selectionEnd
  text=text.replace(/\r\n?/g,'\n').replace(/\t/g,'    ')
  if(input.value.length+text.length-b+a>input.maxLength)return noteStatus('Недостаточно места в содержании')
  remember()
  const i=rowAt(a),j=rowAt(b),more=text.split('\n').length-1,f=current(),own=paras[i]||{}
  while(paras.length<=j)paras.push({})
  align.splice(i+1,j-i,...Array(more).fill(align[i]||0))
  paras.splice(i+1,j-i,...Array.from({length:more},()=>({...own,z:undefined})))
  paras.forEach(tidy)
  styles.splice(a,b-a,...Array(text.length).fill(/\s/.test(text)&&f&32?f&31:f))
  typing=null
  input.setRangeText(text,a,b,'end')
  input.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:kind}))
 }
 function enter(){
  const a=input.selectionStart,n=rowAt(a),[from,to]=span(n),p=paras[n]||{}
  if(from===to&&p.n&&a===input.selectionEnd){remember();setList('',[n]);return repaint()}
  const f=current(),last=input.selectionEnd===to,next=last&&noticeStyles200[p.c]?.next
  replace('\n','insertParagraph')
  if(next){applyStyle(next,[n+1]);repaint()}
  else if(last){typing=f;update()}
 }
 root.onbeforeinput=e=>{
  const k=e.inputType
  if(e.isComposing)return
  e.preventDefault();offsets()
  if(k==='historyUndo'||k==='historyRedo')return apply(k==='historyUndo'?'undo':'redo')
  if(k.startsWith('delete')){
   if(input.selectionStart===input.selectionEnd){
    const a=input.selectionStart,back=k.endsWith('Backward'),n=rowAt(a)
    if(back&&a===span(n)[0]&&paras[n]?.n){remember();setList('',[n]);return repaint()}
    const text=input.value
    let to=a
    if(k.includes('Word')||k.includes('Line')){
     const m=back?/(\s*\S+|\s+)$/.exec(text.slice(0,a)):/^(\S+\s*|\s+)/.exec(text.slice(a));to=a+(m?(back?-1:1)*m[0].length:0)
    }else to=a+(back?-1:1)*(/[\ud800-\udfff]/.test(text[back?a-1:a]||'')?2:1)
    to=Math.max(0,Math.min(text.length,to));if(to===a)return
    input.setSelectionRange(Math.min(a,to),Math.max(a,to))
   }
   return replace('',k)
  }
  if(k==='insertParagraph')return enter()
  if(k==='insertLineBreak')return replace('\u2028',k)
  if(e.data!=null)replace(e.data,k)
 }
 root.oncopy=root.oncut=e=>{
  offsets()
  if(input.selectionStart===input.selectionEnd)return
  e.preventDefault()
  e.clipboardData.setData('text/plain',input.value.slice(input.selectionStart,input.selectionEnd).replaceAll('\u2028','\n'))
  if(e.type==='cut')replace('','deleteByCut')
 }
 root.onpaste=e=>{e.preventDefault();offsets();replace(e.clipboardData.getData('text/plain'),'insertFromPaste')}
 root.ondrop=e=>e.preventDefault()
 root.onkeydown=e=>{
  offsets()
  const key=e.code,action={KeyB:'1',KeyI:'2',KeyU:'4',KeyZ:e.shiftKey?'redo':'undo',KeyY:'redo'}[key]
  if(e.ctrlKey&&action){e.preventDefault();e.stopPropagation();return apply(action)}
  if(e.ctrlKey&&key==='KeyA'){e.preventDefault();input.setSelectionRange(0,input.value.length);return select()}
  input.onkeydown(e)
  // Chromium reports both Enter and Shift+Enter as a line break in plain text.
  if(e.key==='Enter'&&!e.defaultPrevented&&!e.ctrlKey&&!e.isComposing){e.preventDefault();e.stopPropagation();if(e.shiftKey)replace('\u2028','insertLineBreak');else enter()}
 }
 root.onkeyup=e=>{if(/^(Arrow|Home|End|Page)/.test(e.key)){typing=null;offsets();update()}}
 root.onclick=e=>{typing=null;offsets();update();input.onclick(e)}
 root.onblur=()=>input.onblur()
 root.oncompositionend=e=>{render(refs,docs,restoreRefs,true);if(e.data)replace(e.data)}
 document.fonts.ready.then(()=>{if(root.isConnected&&plan){noticeInkCache200.clear();render(refs,docs,restoreRefs,document.activeElement===root)}})
 if(fresh&&!input.value){paras=[tidy({...noticeStyle200('text').p,c:'text'})];typing=noticeStyle200('text').f}
 return {render,replace,fits:()=>fits(),serialize(){
  const runs=[]
  for(let i=0;i<styles.length;){let end=i+1;while(end<styles.length&&styles[end]===styles[i])end++
   if(styles[i]!==2)runs.push([i,end,styles[i]])
   i=end
  }
  const n=count()
  return {runs,align:Array.from({length:n},(_,i)=>align[i]||0),paras:Array.from({length:n},(_,i)=>paras[i]||{}),...(block?{block}:{})}
 }}
}
