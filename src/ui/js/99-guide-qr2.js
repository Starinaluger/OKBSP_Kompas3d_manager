// The link is supplied by the author after placing the HTML on an accessible server.
function guideQrImage2(link){
 const url=new URL(link)
 if(!/^https?:$/.test(url.protocol)||url.username||url.password||/^(localhost|127\.|0\.0\.0\.0|\[::1\])/i.test(url.hostname))throw Error('Укажите адрес, доступный сборщику.')
 if(url.href.length>800)throw Error('Используйте более короткую ссылку.')
 const qr=new guideQrCode2(0,0) // correction M, percent-encoded URL (ASCII)
 qr.addData(url.href);qr.make()
 const n=qr.getModuleCount(),canvas=document.createElement('canvas'),k=8
 canvas.width=canvas.height=(n+8)*k
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.fillStyle='#000'
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))ctx.fillRect((x+4)*k,(y+4)*k,k,k)
 return {src:canvas.toDataURL('image/png'),min:Math.max(20,Math.ceil((n+8)*.45))}
}
function guideQr2(button,owner){
 button.onclick=()=>{
  const row=owner(),dialog=document.createElement('dialog')
  dialog.className='guideQr2'
  dialog.innerHTML='<header><b>QR · Инструкция по сборке</b><button aria-label="Закрыть">×</button></header>'+
   '<p>Сохраните HTML и разместите его в доступной сборщикам папке или на сайте. Вставьте ссылку и проверьте её на телефоне.</p>'+
   '<input type="url" placeholder="https://…" aria-label="Ссылка на инструкцию" autocomplete="off">'+
   '<section><img width="138" hidden alt="QR инструкции"><div><button data-png>Сохранить PNG…</button><button data-pdf>На копию PDF…</button><small></small></div></section>'+
   '<article hidden><nav><button data-prev>‹</button><span></span><button data-next>›</button><label>Размер, мм <input type="number" min="20" max="80" value="30"></label></nav>'+
   '<p>Щёлкните по свободному месту на листе. Белое поле QR закроет всё под ним.</p><figure><img alt="Лист чертежа"><img hidden alt="Положение QR"></figure><button data-save>Сохранить копию PDF…</button></article><output aria-live="polite"></output>'
  document.body.append(dialog)
  const el=s=>dialog.querySelector(s),link=el('input'),image=el('section img'),place=el('figure'),mark=el('figure img+img'),size=el('label input'),save=el('[data-save]'),status=el('output')
  let page=null,spot=null,busy=false
  dialog.onclose=()=>dialog.remove()
  el('header button').onclick=()=>dialog.close()
  function position(){
   mark.hidden=save.disabled=true
   if(!spot||!page||image.hidden||!size.checkValidity()||!size.value)return
   const w=+size.value/page.width,h=+size.value/page.height
   if(w>1||h>1){status.textContent='Уменьшите размер QR.';return}
   spot.x=Math.max(0,Math.min(1-w,spot.cx-w/2));spot.y=Math.max(0,Math.min(1-h,spot.cy-h/2))
   Object.assign(mark.style,{width:w*100+'%',height:h*100+'%',left:spot.x*100+'%',top:spot.y*100+'%'})
   mark.hidden=save.disabled=false
  }
  function refresh(){
   status.textContent='';image.hidden=true;el('small').textContent=''
   if(link.value.trim())try{
    const qr=guideQrImage2(link.value.trim())
    mark.src=image.src=qr.src;image.hidden=false
    size.min=qr.min;if(+size.value<qr.min)size.value=qr.min
    el('small').textContent='Минимальный размер для печати · '+qr.min+' мм'
   }catch(e){status.textContent=e instanceof TypeError?'Вставьте полную ссылку HTTP или HTTPS.':e.message}
   el('[data-pdf]').disabled=el('[data-png]').disabled=image.hidden;position()
  }
  link.oninput=refresh;size.oninput=()=>{status.textContent='';position()}
  place.onclick=e=>{
   if(busy)return
   const r=place.getBoundingClientRect()
   spot={cx:(e.clientX-r.left)/r.width,cy:(e.clientY-r.top)/r.height}
   status.textContent='';position()
  }
  async function run(action,i){
   if(busy||image.hidden)return
   busy=true;status.textContent='Подготовка…'
   const png=image.src.split(',')[1]
   try{
    const got=action==='png'?await request('/pictureSave200',{image:png,name:'QR — '+(row.mark||row.name||'Сборка')}):
     await request('/guideQr2',{action,token:page?.token,page:i,...(action==='save'?{image:png,size:+size.value,x:spot.x,y:spot.y}:{})})
    status.textContent=got.cancel?'':got.file?'Сохранено · '+got.file:''
    if(got.png){
     page=got;spot=null;position();el('article').hidden=false
     el('nav span').textContent=(i+1)+' / '+page.count+' · '+page.title
     el('[data-prev]').disabled=!i;el('[data-next]').disabled=i+1===page.count
     el('figure img').src='data:image/png;base64,'+got.png
     dialog.scrollTop=dialog.scrollHeight
    }else if(action==='save'&&got.file){page=null;el('article').hidden=true}
   }catch(e){status.textContent=e.message}
   finally{busy=false}
  }
  el('[data-prev]').onclick=()=>run('page',page.page-1)
  el('[data-next]').onclick=()=>run('page',page.page+1)
  el('[data-pdf]').onclick=()=>run('open',0)
  el('[data-png]').onclick=()=>run('png')
  save.onclick=()=>run('save',page.page)
  refresh();dialog.showModal();link.focus()
 }
}

