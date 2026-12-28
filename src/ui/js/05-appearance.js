const types64={
 root:['Главная сборка','СБ','#d4efeb','#275a55','#173b39','#cde7e2'],
 sub:['Подсборка','Под','#cbe3f1','#334f62','#243d52','#d8e6f4'],
 part:['Деталь','Дет','#97d8bd','#244b3e','#214635','#d8ebdf'],
 fastener:['Крепёж','Крепёж','#e3c4e7','#513c56','#553659','#ead8eb'],
 bought:['Покупное / стандартное изделие','ПКИ','#ead8a9','#504632','#584728','#f2e7ca'],
 spec:['Спецификация','SPW','#bde3e1','#334d51','#285057','#d9ecee'],
 other:['Прочие','Проч.','#d0d4db','#424650','#404956','#e1e5eb'],
 virtual:['Виртуальная','Вирт.','#c5cce0','#40485d','#384666','#e1e7f6'],
 izv:['Извещение','ИЗВ','#f3bfa0','#5c3b2c','#6e3a20','#f6ddcf']
}
const assemblyLabels64={root:'Главная сборка',sub:'Подсборки 1-го уровня',deep:'Подсборки 2-го уровня и глубже'}
const swatches64={dark:['#205b54','#345259','#383e43','#344f70','#4e405f','#364d48'],light:['#bedcd6','#c4dadd','#d6dfe8','#cadced','#ded4e8','#cbded2']}
function typeKey64(row){
 if(row.virtual46)return 'virtual'
 if(row.a&&row.parent===null)return 'root'
 if(/\[прочие\]/iu.test(row.filename||''))return 'other'
 return {'ПКИ':'bought','Крепёж':'fastener','Спецификация':'spec'}[kind(row)]||(row.a?'sub':'part')
}
function defaultTypeColor64(key,mode=dark){
 const entry=types64[key]
 return {fg:entry[mode?2:4],bg:entry[mode?3:5]}
}
function safeColor64(value,fallback){return /^#[\da-f]{6}$/i.test(value||'')?value:fallback}
// «Ярлычки» типов: формы и палитры по образцу OKBSP_Badge_Palettes.html (2026-12-26). Порядок: root, sub, part, fastener, bought, spec, other, virtual, izv.
const badgeTypeKeys200=['root','sub','part','fastener','bought','spec','other','virtual','izv']
const badgePalettes200={
 pastel:{name:'Пастель',form:'fill',colors:['#d8e7fc','#dfd6f4','#dcecc9','#f0d2e4','#f6e3b6','#cdebe8','#d9dde3','#ddd3ef','#f6d3bf'],borders:['#91add2','#aa91cb','#9cb77c','#bd88ac','#c5a569']},
 vivid:{name:'Насыщенные',form:'fill',colors:['#315d9d','#127a85','#42783d','#75469b','#a96117','#1b7f79','#5c6570','#7a5aa6','#a8492c']},
 steel:{name:'Инженерные',form:'fill',colors:['#536d88','#7c9da7','#a9bd91','#aba0c4','#d3b275','#93b6b4','#b9bfc6','#b9aed4','#cda08a']},
 retro:{name:'Ретро',form:'fill',colors:['#d8c99f','#c7b4a0','#b8c7a3','#aabbd3','#e3b794','#c3d5cf','#cfcdc2','#c0b8d8','#dcae97']},
 ice:{name:'Холодная',form:'fill',colors:['#adc9f2','#9ddbdc','#b7dfce','#d5c5f3','#f5dfa5','#b8e4e0','#cfd8e2','#ded2f0','#f3cbb8']},
 night:{name:'Глубокие',form:'fill',colors:['#263b63','#215c55','#3c572c','#58406e','#74501d','#1e4a56','#3c4148','#4a3a60','#6b3626']},
 outline:{name:'Контур',form:'outline',colors:['#386eb3','#12818a','#538235','#9261ad','#b47a1d','#3b8c88','#7d868f','#8668ab','#c0603a']},
 stripe:{name:'Цветная кромка',form:'stripe',colors:['#3670bd','#1a8a8d','#5a883c','#9665b4','#c18524','#2f8f8a','#6f7c88','#8a6db0','#c0603a']},
 contrast:{name:'Сигнальные',form:'fill',colors:['#85bbff','#72d4d8','#b4d76b','#d5a5ef','#ffd06a','#9fe3df','#c3ccd6','#dcbdf2','#ffb08c']}
}
function badgeMix200(a,b,t){const h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));return '#'+h(a).map((x,i)=>Math.round(x*(1-t)+h(b)[i]*t).toString(16).padStart(2,'0')).join('')}
function badgeLum200(h){const l=n=>{n=n/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4};const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return .2126*l(c[0])+.7152*l(c[1])+.0722*l(c[2])}
function badgeContrast200(a,b){const x=badgeLum200(a),y=badgeLum200(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function badgeReadable200(bg){return badgeContrast200(bg,'#111111')>=badgeContrast200(bg,'#ffffff')?'#111111':'#ffffff'}
// The colour goes away from the ground, to black or white, until the text is readable.
function badgeAccent200(color,ground){
 const goal=badgeReadable200(ground)
 let c=color
 for(let n=0;n<10&&badgeContrast200(c,ground)<4.5;n++)c=badgeMix200(c,goal,.19)
 return badgeContrast200(c,ground)>=4.5?c:goal
}
function badgePaletteColors200(key,name=look.badges200){
 const pal=badgePalettes200[name]
 if(!pal)return null
 const at=Math.max(0,badgeTypeKeys200.indexOf(key)),color=pal.colors[at]||pal.colors[0]
 const surf=dark?'#1d2025':'#ffffff'
 let bg=color,fg=badgeReadable200(bg),border=pal.borders?.[at]||badgeMix200(color,fg,.25),edge=color
 if(pal.form==='outline'){bg='transparent';fg=badgeAccent200(color,dark?'#34465e':'#dbe5f8');border=fg}
 if(pal.form==='stripe'){bg=badgeMix200(color,surf,.84);fg=badgeReadable200(bg);border=badgeMix200(color,surf,.58)}
 return {form:pal.form,fg,bg,border,edge}
}
function badge64(key,caption=look.typeLabels60?.[key]||types64[key][1],colors,name=look.badges200){
 const base=defaultTypeColor64(key)
 const pal=badgePaletteColors200(key,name)
 const fg=pal?pal.fg:colors?safeColor64(colors.fg,base.fg):'var(--type-'+key+'-fg64)'
 const bg=pal?pal.bg:colors?safeColor64(colors.bg,base.bg):'var(--type-'+key+'-bg64)'
 const form=pal?pal.form:'',border=pal?pal.border:'transparent',edge=pal?pal.edge:''
 return '<span class="tag typeBadge64" title="'+esc(types64[key][0])+'"'+(form?' data-paletted="'+form+'"':'')+' style="--type-fg64:'+fg+';--type-bg64:'+bg+';--type-border64:'+border+(edge?';--type-edge64:'+edge:'')+'">'+esc(caption)+'</span>'
}
function typeLabel60(row){
 const key=typeKey64(row)
 return look.typeLabels60?.[key]||types64[key][1]
}
function assemblyAppearance64(row,depth){
 if(!row.a)return ''
 const category=depth===0?'root':depth===1?'sub':'deep'
 const color=asmColor200(row)
 return ' data-assembly-level64="'+category+'"'+(color?' data-asmcolor200 style="--asmOwn200:'+color+';--asmOwnInk200:'+asmTone200(color)[0]+';--asmOwnFresh200:'+asmTone200(color)[1]+'"':'')
}
// The ground chosen for the assemblies of a level, kept apart for the light and the dark look; '' — as in the style.
function asmRow200(level){return safeColor64(look.asmRows200?.[dark?'dark':'light']?.[level],'')}
// The text on a ground and the blue of the models saved within the last day, which is read on it.
function asmTone200(color){const text=ink(color);return [text,text==='#ffffff'?'#8fe0f7':'#004a5e']}
// «Цвет сборки…» in the menu of a row: the row of this assembly wherever it stands. Only in the table and only on this
// computer (look.asmColors200, by the file); the colour of the model in КОМПАС is «Цвет и слой модели…».
function asmColor200(row){const c=look.asmColors200?.[row.file||row.uid];return /^#[\da-f]{6}$/i.test(c||'')?c:''}
function askAsmColor200(rows){
 const list=rows.filter(r=>r.a),swatches=swatches64[dark?'dark':'light'],now=asmColor200(list[0])||swatches[0]
 const set=c=>{
  const map=look.asmColors200??={}
  for(const r of list){const k=r.file||r.uid;if(c)map[k]=c;else delete map[k]}
  savePrefs();render()
 }
 modal('Цвет сборки · '+(list.length>1?list.length:list[0].name),'<div class="swatches64 asmSwatches200">'+swatches.map(c=>'<button type="button" class="swatch64" data-asmset200="'+c+'" style="--swatch64:'+c+';--swatch-ink:'+ink(c)+'" title="'+c+'" aria-label="'+c+'"></button>').join('')+'<input type="color" id="asmColor200" value="'+now+'" aria-label="Свой цвет" title="Свой цвет"></div><p><button type="button" id="asmClear200">Снять цвет</button></p><p class="muted">Красится строка сборки в таблице, на этом компьютере. Файл модели не меняется.</p>',()=>set($('asmColor200').value),'Покрасить')
 $('body').querySelector('.asmSwatches200').onclick=e=>{const b=e.target.closest('[data-asmset200]');if(b)$('asmColor200').value=b.dataset.asmset200}
 $('asmClear200').onclick=()=>{set('');$('dlg').close()}
}
