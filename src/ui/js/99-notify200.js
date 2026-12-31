// The end of a writing is told outside the window: a message of Windows and a sound (28-notify200.py). One work rings once, however many
// requests it made; what had gone wrong is said first. Two ticks in Настройки → «Таблицы и панели» turn the message and the sound off.
const notes200wr={list:[],since:0}
function writeAsked200(path,obj){
 if(path==='/apply'||path==='/change46')return true
 if(path==='/cdw')return !!obj.edits
 if(path==='/repair45')return !!obj.apply
 if(path==='/modelBind200')return true
 if(path==='/spwStamp200'||path==='/specNumber200')return ['write','form'].includes(obj.action)
 return path==='/specFormats200'&&obj.action==='attach'
}
function writeTold200(){
 const w=notes200wr,list=w.list.splice(0)
 if(!list.length||look.toastOff200&&look.soundOff200)return
 const bad=list.filter(x=>x.error),ok=!bad.length,seconds=Math.round((performance.now()-w.since)/1000)
 const name=root?.name||root?.mark||'',time=seconds>=60?Math.floor(seconds/60)+' мин '+seconds%60+' с':seconds+' с'
 request('/notify200',{ok,seconds,front:document.hasFocus(),toast:!look.toastOff200,sound:!look.soundOff200,
  title:ok?'Записано':bad.length<list.length?'Записано не всё':'Не записано',
  text:ok?(name?name+' · ':'')+time+(list.some(x=>x.warn)?'. Есть замечания, посмотрите в программе':''):bad[0].error}).catch(()=>{})
}
{
 const ask=request,rest=busy
 request=async(path,obj={})=>{
  if(!writeAsked200(path,obj))return ask(path,obj)
  const w=notes200wr
  if(!w.list.length)w.since=performance.now()
  try{
   const res=await ask(path,obj),bad=path==='/cdw'?(res.items||[]).filter(x=>x.error):[]
   if(bad.length<(res.items?.length??1))w.list.push({warn:!!(res.noteWarning||res.warning)})
   for(const x of bad)w.list.push({error:x.error})
   return res
  }catch(e){w.list.push({error:e.message});throw e}
  finally{if(!busyClock122)setTimeout(()=>{if(!busyClock122)writeTold200()},0)}
 }
 busy=text=>{rest(text);if(!text)writeTold200()}
}