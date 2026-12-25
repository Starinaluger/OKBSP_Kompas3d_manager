// The icon before the designation is the type itself (the user's choice of 2026-12-25, the set «Кубики»). It opens the graph as before.
function typeIcon200(k){
 const line='fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"',full='fill="currentColor"'
 const cube=(x,y,r,top,more='')=>{
  const w=+(r*.87).toFixed(2),h=r/2
  return '<g '+line+more+'><path '+(top?full:'')+' d="M'+x+' '+(y-r)+'l'+w+' '+h+'l'+-w+' '+h+'l'+-w+' '+-h+'z"/><path d="M'+(x-w)+' '+(y-h)+'v'+r+'l'+w+' '+h+'l'+w+' '+-h+'v'+-r+'M'+x+' '+y+'v'+r+'"/></g>'
 }
 const sub=cube(9,5.2,3.7,true)+cube(5.1,12.2,3.7)+cube(12.9,12.2,3.7)
 const all={root:sub,sub,part:cube(9,9,7,true),other:cube(9,9,7),virtual:cube(9,9,7,false,' stroke-dasharray="2 2"'),
  fastener:'<g '+line+'><path '+full+' d="M2.5 5 5.7 2.4h6.6L15.5 5l-3.2 2.6H5.7z"/><path d="M6.3 7.6v8.2h5.4V7.6M6.3 11h5.4M6.3 13.4h5.4"/></g>',
  bought:'<g '+line+'><path '+full+' d="M9 3.5l7 4-7 4-7-4z"/><path d="M4.3 9.4v3M6.7 10.8v3M11.3 10.8v3M13.7 9.4v3"/></g>',
  spec:'<g '+line+'><path d="M9 2l7 3.6-7 3.6-7-3.6zM2 9l7 3.6L16 9M2 12.4 9 16l7-3.6"/></g>',
  draw:'<g '+line+'><path d="M9 3.5 16.5 9 9 14.5 1.5 9z"/><path '+full+' d="M5.3 9 9 6.3 12.7 9 9 11.7z"/></g>'}
 return '<svg viewBox="0 0 18 18" aria-hidden="true">'+(all[k]||all.other)+'</svg>'
}
