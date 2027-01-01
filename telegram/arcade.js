(()=>{
const games={parcel:['Империя ПВЗ','pvz.empire.v2','correct'],candy:['От конфеты до ракеты','sweets','score']}
const sessions=new Map()
let current
function session(game){
 const key=(window.valleySync?.key||'valley3')+'_'+game
 if(sessions.has(key))return sessions.get(key)
 const tg=window.Telegram?.WebApp,prefix='gs_'+game+'_',head=prefix+'head'
 const cloud=key.endsWith("_"+tg?.initDataUnsafe?.user?.id+"_"+game)&&Number.isSafeInteger(tg?.initDataUnsafe?.user?.id)&&tg?.isVersionAtLeast?.('6.9')&&tg.CloudStorage
 let revision='',active=false,timer,dirty=false,writing=false,state='local',pending,rankTimer
 const status=v=>{state=v;if(current?.game===game)current.show(v)}
 function valid(k,raw){
  try{
   const d=JSON.parse(raw)
   if(k==='sweets')return d&&Array.isArray(d.g)&&d.g.length===25&&d.g.every(n=>Number.isInteger(n)&&n>=0&&n<=8)&&Number.isSafeInteger(d.score)&&d.score>=0&&Number.isFinite(d.stock)&&Number.isFinite(d.ts)
   if(k==='pvz.empire.v2')return d&&Number.isSafeInteger(d.day)&&d.day>0&&Number.isFinite(d.cash)&&Array.isArray(d.items)&&['idle','work','summary'].includes(d.phase)&&(d.phase!=='work'||Array.isArray(d.shift?.jobs)&&Array.isArray(d.shift?.results))&&(d.phase!=='summary'||d.last)
   return true
  }catch{return false}
 }
 const has=v=>v&&typeof v.data==='object'&&v.data&&Number.isFinite(v.savedAt)&&(valid(games[game][1],v.data[games[game][1]])||game==='parcel'&&!('pvz.empire.v2' in v.data)&&!!JSON.parse(v.data['pvz.empire.v1'])?.day)
 const decode=text=>{try{const v=JSON.parse(text);return has(v)?v:null}catch{return null}}
 let observed,cached,expected
 function read(){
  const raw=localStorage[key]
  if(cached&&raw===observed)return cached
  observed=raw
  return cached=decode(raw)||decode(localStorage[key+'_backup'])
 }
const call=(name,...args)=>new Promise((resolve,reject)=>{
 const limit=setTimeout(()=>reject(Error('timeout')),4500)
 cloud[name](...args,(error,result)=>{clearTimeout(limit);if(error||result===false)reject(Error('cloud'));else resolve(result)})
})
const parts=m=>Array.from({length:m.count},(_,i)=>prefix+m.id+'_'+i)
function manifest(str){
 if(!str)return null
 const m=JSON.parse(str)
 if(!/^[0-9a-f]{24}$/.test(m.id)||!Number.isInteger(m.count)||m.count<1||m.count>90)throw Error('manifest')
 return m
}
async function pack(raw){
 if(!window.CompressionStream||!window.DecompressionStream)return 'j'+raw
 const data=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer())
 return 'z'+btoa(Array.from(data,b=>String.fromCharCode(b)).join(''))
}
async function unpack(text){
 if(text[0]==='j')return text.slice(1)
 if(text[0]!=='z')throw Error('format')
 return new Response(new Blob([Uint8Array.from(atob(text.slice(1)),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
}
async function restore(){
 const original=localStorage[key]
 const raw=await call('getItem',head)||''
 const m=manifest(raw),local=read()
 if(m){
  const keys=parts(m),map=await call('getItems',keys)
  if(keys.some(k=>!map[k]))throw Error('incomplete')
  const text=await unpack(keys.map(k=>map[k]).join('')),remote=decode(text)
  if(!has(remote)||localStorage[key]!==original)throw Error('invalid')
  const compare=local?(Number(remote.savedAt||0)-Number(local.savedAt||0)):1
  if(!has(local)||compare>0){
   if(original)localStorage[key+'_beforeRestore']=original
   localStorage[key]=text
   localStorage[key+'_backup']=text
  }else if(original!==text)dirty=true
 }else if(has(local))dirty=true
 revision=raw;active=true;status(dirty?'pending':m?'saved':'ready')
 if(dirty)schedule(50)
}
function schedule(ms){
 if(!active)return
 dirty=true
 if(!writing){if(state!=='error')status('pending');if(!timer||ms===0){clearTimeout(timer);timer=setTimeout(push,ms)}}
}
async function push(){
 timer=null
 if(!active||writing||!dirty)return
 const text=localStorage[key],s=decode(text)
 if(!has(s))return status('ready')
 dirty=false;writing=true;status('saving')
 try{
  const data=await pack(text)
  const id=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('')
  const m={id,count:Math.ceil(data.length/3500)}
  if(m.count>90)throw Error('size')
  const keys=parts(m)
  for(let i=0;i<keys.length;i++)await call('setItem',keys[i],data.slice(i*3500,(i+1)*3500))
  if((await call('getItem',head)||'')!==revision){
   active=false;status('conflict');call('removeItems',keys).catch(()=>{});return
  }
  const old=manifest(revision),next=JSON.stringify(m)
  await call('setItem',head,next)
  revision=next
  if(old)call('removeItems',parts(old)).catch(()=>{})
  status('saved')
 }catch{status('error');dirty=true}
 finally{writing=false;if(dirty&&active)schedule(state==='error'?30000:3000)}
}
 async function rank(){
  if(!tg?.initData)return null
  const progress=read()?.best||0
  const r=await fetch('https://gromshift-valley-ranks.nutmegbeach4.chatgpt.site/v1/rank',{method:'POST',body:JSON.stringify({game,progress,auth:tg.initData}),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(7500)})
  if(!r.ok)throw Error(String(r.status))
  return r.json()
 }
 function send(){clearTimeout(rankTimer);rankTimer=null;rank().catch(()=>{})}
 const api={
  get state(){return state},rank,
  started:()=>!!read(),
  async ready(){
   await api.restoreFirst()
   const raw=localStorage[key],backup=localStorage[key+'_backup']
   if(!decode(raw)&&decode(backup)){
    localStorage[key]=backup;status('recovered');schedule(0)
   }else if((raw!=null||backup!=null)&&!decode(raw)){status('broken');return}
   if(state==='broken'||state==='conflict'&&active)status(active?'ready':'local')
   expected=localStorage[key]
  },
  async restoreFirst(){
   if(!cloud||active)return
   if(!pending)pending=restore().catch(()=>status('error')).finally(()=>pending=null)
   await pending
  },
  flush(){if(dirty)schedule(0);if(rankTimer)send()},
  storage:{
   getItem:k=>read()?.data[k]??null,
   setItem(k,v){
    if(localStorage[key]!==expected){dirty=false;clearTimeout(timer);timer=null;status('conflict');throw Error('save changed')}
    if(!valid(k,v)){status('failed');throw Error('save format')}
    const old=read(),save={...old,data:{...old?.data},best:old?.best||0}
    if(save.data[k]===v)return
    save.data[k]=v
    save.savedAt=Date.now()
    if(k===games[game][1]){
     const points=JSON.parse(v)[games[game][2]]
     if(Number.isSafeInteger(points)&&points>save.best){save.best=points;if(!rankTimer)rankTimer=setTimeout(send,12000)}
    }
    try{
     const raw=JSON.stringify(save)
     localStorage[key]=raw
     try{localStorage[key+'_backup']=expected||raw}catch{}
     expected=observed=raw;cached=save
    }catch(e){status('failed');throw e}
    schedule(2500)
   }
  }
 }
 sessions.set(key,api);return api
}
function close(){
 if(!current)return
 pause(true);clearTimeout(current.timer)
 const {dialog,s,frame}=current;frame.onload=frame.onerror=null
 current=null
 dialog.close();dialog.remove();s.flush();window.dispatchEvent(new Event('arcEnd'))
 window.hub?.refresh()
}
async function open(game,en){
 if(current||!games[game])return
 const s=session(game),dialog=document.createElement('dialog')
 dialog.id='arcade'
 dialog.innerHTML='<div><button type="button"></button><b></b><small></small></div><section aria-live="polite"><span></span><button hidden></button></section><iframe hidden></iframe>'
 const frame=dialog.querySelector('iframe'),back=dialog.querySelector('button')
 frame.title=dialog.querySelector('b').textContent=en?(game==='parcel'?'Parcel Pickup Empire':'From Candy to Rocket'):games[game][0]
 back.textContent=window.returnValley46?(en?'‹ Valley':'‹ Долина'):en?'‹ Games':'‹ Игры'
 back.onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()}
 const show=state=>dialog.querySelector('small').textContent=({loading:'…',saved:'☁ ✓',pending:'☁ …',saving:'☁ …',ready:'☁',failed:'⚠',error:'☁ !',broken:'⚠',recovered:'↺',conflict:'☁ !'})[state]||(en?'Local':'Локально')
 const notice=dialog.querySelector('section'),label=notice.querySelector('span'),retry=notice.querySelector('button')
 label.textContent=en?'Loading…':'Загрузка…'
 retry.textContent=en?'Try again':'Попробовать снова'
 current={game,dialog,s,show,frame}
 document.body.append(dialog);dialog.showModal();show('loading')
 try{await s.ready()}catch(e){if(current?.dialog===dialog)close();return}
 if(current?.dialog!==dialog)return
 show(s.state)
 if(s.state==='error'&&!s.started()){
  label.textContent=en?'Unable to check your cloud save. Reconnect and try again.':'Не удалось проверить облачный прогресс. Проверь соединение и попробуй снова.'
  retry.hidden=false;retry.onclick=()=>{const valley=window.returnValley46;close();queueMicrotask(()=>{window.returnValley46=valley;open(game,en)})}
  return
 }
 if(s.state==='broken'){
  label.textContent=en?'Save damaged. Data kept. Try opening on your original device.':'Сохранение повреждено. Данные оставлены на месте. Попробуй открыть игру на исходном устройстве.'
  return
 }
 const fail=()=>{
  if(current?.dialog!==dialog||!frame.hidden)return
  label.textContent=en?'Unable to load the game.':'Не удалось загрузить игру.'
  retry.hidden=false
 }
 function start(){
  clearTimeout(current.timer)
  current.timer=setTimeout(fail,15000)
  retry.hidden=true
  label.textContent=en?'Loading…':'Загрузка…'
  frame.src=(window.valleySync?'':'telegram/')+game+(en?'/en.html':'/index.html')+'?v='+(game==='parcel'?'parcel79':'release90')
 }
 retry.onclick=start
 frame.onerror=fail
 frame.onload=()=>{
  if(current?.dialog!==dialog)return
  try{
   if(!frame.contentWindow.gamePause)return fail()
   clearTimeout(current.timer)
   try{window.grom90?.dress(frame.contentDocument,game)}catch{};frame.hidden=false;notice.hidden=true
   window.dispatchEvent(new CustomEvent('arcBegin',{detail:game==='parcel'?1:2}))
   pause(portal.paused||document.hidden)
  }catch{fail()}
 }
 start()
}
function pause(v){
 if(!current)return
 if(v)current.s.flush()
 try{current.frame.contentWindow.gamePause?.(v)}catch{}
}
addEventListener('pagehide',()=>pause(true))
addEventListener('pageshow',e=>{if(e.persisted)pause(document.hidden||portal.paused)})
document.addEventListener('visibilitychange',()=>pause(document.hidden||portal.paused))
window.arcade={open,close,pause,get active(){return !!current},get storage(){return current?.s.storage},started:g=>session(g).started(),rank:g=>session(g).rank()}
})()
