// Typos in the stamps and TT of the drawings of one tab: a rare word that differs by a letter from a frequent one
// («Ивнов» among «Иванов»), and a digit glued to a word («5фсок»). Settings: look.typo130, the «Проверки» tab.
// off: the fields of typoKeys130 that are not checked.
const typoDefault130={on:true,min:3,dist:1,skip:[],off:[]}
const typoKeys130=['stamp:0:110','stamp:0:111','stamp:0:112','stamp:0:114','stamp:0:115','tt']
const typoNames130={'stamp:0:110':'Разраб.','stamp:0:111':'Пров.','stamp:0:112':'Т.контр.','stamp:0:114':'Н.контр.','stamp:0:115':'Утв.',tt:'ТТ'}
function typoLook130(){return {...typoDefault130,...(look.typo130||{})}}
// Optimal string alignment distance, stopped as soon as it is over max.
function typoDistance130(a,b,max){
 if(Math.abs(a.length-b.length)>max)return max+1
 let prev2=null,prev=[...Array(b.length+1).keys()]
 for(let i=1;i<=a.length;i++){
  const row=[i];let low=i
  for(let j=1;j<=b.length;j++){
   let v=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1))
   if(prev2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,prev2[j-2]+1)
   row.push(v);if(v<low)low=v
  }
  if(low>max)return max+1
  prev2=prev;prev=row
 }
 return prev[b.length]
}
// Another form of the same word: the words differ only in the last three letters (поверхность — поверхностях, Иванов — Иванова).
function typoForm130(a,b){
 let p=0
 while(p<a.length&&p<b.length&&a[p]===b[p])p++
 return p>=Math.min(a.length,b.length)-3&&p>=3
}
function typoCase130(like,word){return like[0]&&like[0]!==like[0].toLowerCase()?word[0].toUpperCase()+word.slice(1):word}
// drafts: the fields of every drawing (null for a drawing to skip). Returns Map index -> [{k,word,fix,n,glued}].
function typoScan130(drafts){
 const set=typoLook130(),out=new Map()
 if(!set.on)return out
 const skip=new Set((set.skip||[]).map(w=>String(w).toLowerCase())),count=new Map(),found=[]
 drafts.forEach((d,i)=>{
  if(!d)return
  const seen=new Set()
  for(const k of typoKeys130.filter(k=>!(set.off||[]).includes(k)))for(const m of String(d[k]||'').matchAll(/\d*[А-Яа-яЁё]+/gu)){
   const w=m[0].toLowerCase();found.push({i,k,word:m[0],w})
   if(!seen.has(w)){seen.add(w);count.set(w,(count.get(w)||0)+1)}
  }
 })
 const often=[...count].filter(([w,n])=>n>=set.min&&!/\d/.test(w)&&w.length>=3)
 const best=(w,limit,than)=>{
  let pick=null
  for(const [c,n] of often){
   if(c===w||n<=than||Math.abs(c.length-w.length)>limit)continue
   // Words with another first letter are other words (занести — нанести), endings are forms of one word.
   if(c[0]!==w[0]||typoForm130(w,c))continue
   if(typoDistance130(w,c,limit)<=limit&&(!pick||n>pick[1]))pick=[c,n]
  }
  return pick
 }
 const done=new Set()
 for(const t of found){
  const id=t.i+'\u0000'+t.k+'\u0000'+t.w
  if(done.has(id)||skip.has(t.w))continue
  done.add(id)
  let issue=null
  const glued=t.w.match(/^\d+([а-яё]{3,})$/u)
  if(glued&&t.word.replace(/^\d+/u,'')===t.word.replace(/^\d+/u,'').toLowerCase()){
   const letters=glued[1],same=count.get(letters)>=set.min?[letters,count.get(letters)]:best(letters,set.dist,0)
   issue={glued:true,fix:same?same[0]:'',n:same?same[1]:0}
  }else if(t.w.length>=4&&!/\d/.test(t.w)&&count.get(t.w)<=2){
   const pick=best(t.w,t.w.length>=8?set.dist+1:set.dist,count.get(t.w))
   if(pick)issue={glued:false,fix:pick[0],n:pick[1]}
  }
  if(!issue)continue
  if(!out.has(t.i))out.set(t.i,[])
  out.get(t.i).push({k:t.k,word:t.word,fix:issue.fix?typoCase130(t.word.replace(/^\d+/u,''),issue.fix):'',n:issue.n,glued:issue.glued})
 }
 return out
}
// The text of a field with the word replaced everywhere it stands as a whole word.
function typoFix130(text,word,fix){
 const safe=word.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
 return String(text||'').replace(new RegExp('(?<![А-Яа-яЁё0-9])'+safe+'(?![А-Яа-яЁё])','gu'),fix)
}
function typoSkip130(word){
 const set=typoLook130(),w=word.toLowerCase()
 if(!set.skip.includes(w))set.skip=[...set.skip,w]
 look.typo130=set;savePrefs()
}
function typoFields130(){
 const s=typoLook130()
 return '<div class="card74"><h4>Опечатки в штампах и ТТ</h4><p class="muted">Режим «Документация»: слово, которое встречается редко и отличается на одну букву от частого слова в других чертежах («Ивнов» при «Иванов»), и цифра, приклеенная к слову («5фсок»). Показывается в окне красной кнопки.</p>'+
  '<label class="set74"><span>Искать опечатки</span><input type="checkbox" id="typoOn130"'+(s.on?' checked':'')+'></label>'+
  '<label class="set74"><span>Слово считается правильным, если встречается не меньше чем в N чертежах<small>N от 2 до 20</small></span><input type="number" id="typoMin130" min="2" max="20" step="1" value="'+s.min+'"></label>'+
  '<label class="set74"><span>Допустимая разница<small>У слов от 8 букв — на одну больше</small></span><select id="typoDist130"><option value="1"'+(s.dist===1?' selected':'')+'>1 буква</option><option value="2"'+(s.dist===2?' selected':'')+'>2 буквы</option></select></label>'+
  '<div class="set74 block130"><span>Проверять графы</span><div class="chips130">'+typoKeys130.map(k=>'<label><input type="checkbox" data-typokey130="'+k+'"'+((s.off||[]).includes(k)?'':' checked')+'> '+typoNames130[k]+'</label>').join('')+'</div></div>'+
  '<div class="set74 block130"><label for="typoSkip130">Не считать ошибкой<small>По слову в строке. Сюда же попадают слова, отмеченные «Это не ошибка»</small></label><textarea id="typoSkip130" class="edit" rows="4" spellcheck="false" placeholder="Ивнов">'+esc((s.skip||[]).join('\n'))+'</textarea></div></div>'
}function readTypo130(){
 if(!$('typoOn130'))return look.typo130
 const min=Math.min(20,Math.max(2,Math.round(Number($('typoMin130').value)||3)))
 return {on:$('typoOn130').checked,min,dist:Number($('typoDist130').value)===2?2:1,skip:[...new Set($('typoSkip130').value.split(/[\n,;]+/).map(w=>w.trim().toLowerCase()).filter(Boolean))],off:[...document.querySelectorAll('[data-typokey130]')].filter(b=>!b.checked).map(b=>b.dataset.typokey130)}
}
