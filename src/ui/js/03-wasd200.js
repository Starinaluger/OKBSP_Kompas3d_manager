// W, A, S, D work as the arrows (the user, 2026-12-27): in the tables, in «Просмотр» and in F. The arrows work as before. By the place of
// the key, so Ц, Ф, Ы, В do the same. Off: «Настройки» → «Мышь и клавиши» (mouseTicks200.wasd). Stands before every other listener of keys: they
// get the arrow, never the letter.
const wasd200={KeyW:['ArrowUp',38],KeyA:['ArrowLeft',37],KeyS:['ArrowDown',40],KeyD:['ArrowRight',39]}
window.addEventListener('keydown',e=>{
 const to=wasd200[e.code],el=e.target
 if(!to||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||!mouseOn200('wasd'))return
 // Where letters are typed they stay letters. A tick or a button under the focus takes none.
 if(el.isContentEditable||el.matches?.('textarea,select,input:not([type=checkbox],[type=radio],[type=button],[type=range])'))return
 e.preventDefault();e.stopImmediatePropagation()
 el.dispatchEvent(new KeyboardEvent('keydown',{key:to[0],code:to[0],keyCode:to[1],which:to[1],shiftKey:e.shiftKey,repeat:e.repeat,bubbles:true,cancelable:true,composed:true}))
},true)
