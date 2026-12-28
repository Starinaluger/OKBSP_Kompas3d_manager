// The icon before the designation is the type itself (the user's choice of 2026-12-25, the set «Кубики»). It opens the graph as before.
function typeIcon200(k){
 const line='fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"',full='fill="currentColor"'
 const cube=(x,y,r,top,more='')=>{
  const w=+(r*.87).toFixed(2),h=r/2
  return '<g '+line+more+'><path '+(top?full:'')+' d="M'+x+' '+(y-r)+'l'+w+' '+h+'l'+-w+' '+h+'l'+-w+' '+-h+'z"/><path d="M'+(x-w)+' '+(y-h)+'v'+r+'l'+w+' '+h+'l'+w+' '+-h+'v'+-r+'M'+x+' '+y+'v'+r+'"/></g>'
 }
 // An assembly is solid and has the two tones of the folders of «Проводник» (the user, 2026-12-27); the colours are in 33-types-tips200.css.
 const solid=(x,y,r)=>{
  const w=+(r*.87).toFixed(2),h=r/2
  return '<path class="asmSide200" d="M'+(x-w)+' '+(y-h)+'v'+r+'l'+w+' '+h+'l'+w+' '+-h+'v'+-r+'l'+-w+' '+h+'z"/><path class="asmTop200" d="M'+x+' '+(y-r)+'l'+w+' '+h+'l'+-w+' '+h+'l'+-w+' '+-h+'z"/><path d="M'+x+' '+y+'v'+r+'"/>'
 }
 const sub='<g class="asm200" stroke-width=".7" stroke-linejoin="round">'+solid(9,4.9,4.3)+solid(4.8,12.4,4.3)+solid(13.2,12.4,4.3)+'</g>'
 const all={root:sub,sub,part:cube(9,9,7,true),other:cube(9,9,7),virtual:cube(9,9,7,false,' stroke-dasharray="2 2"'),
  fastener:'<g '+line+'><path '+full+' d="M2.5 5 5.7 2.4h6.6L15.5 5l-3.2 2.6H5.7z"/><path d="M6.3 7.6v8.2h5.4V7.6M6.3 11h5.4M6.3 13.4h5.4"/></g>',
  bought:'<g '+line+'><path '+full+' d="M9 3.5l7 4-7 4-7-4z"/><path d="M4.3 9.4v3M6.7 10.8v3M11.3 10.8v3M13.7 9.4v3"/></g>',
  // A sheet with the lines of a table (the user, 2026-12-27); it was a pile of sheets.
  spec:'<g '+line+'><path d="M3.8 1.8h6.7l3.7 3.7v10.7H3.8z"/><path '+full+' d="M10.5 1.8v3.7h3.7z"/><path d="M6.3 8.6h5.4M6.3 11h5.4M6.3 13.4h3.4"/></g>',
  // A sheet with the triangle of a change.
  izv:'<g '+line+'><path d="M3.8 1.8h6.7l3.7 3.7v10.7H3.8z"/><path '+full+' d="M9 7.6l2.9 5.2H6.1z"/></g>',
  draw:'<g '+line+'><path d="M9 3.5 16.5 9 9 14.5 1.5 9z"/><path '+full+' d="M5.3 9 9 6.3 12.7 9 9 11.7z"/></g>'}
 return '<svg viewBox="0 0 18 18" aria-hidden="true">'+(all[k]||all.other)+'</svg>'
}
