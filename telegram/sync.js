(()=>{
function decode(n){if(!n)return null;try{let e=JSON.parse(n);if(!e||typeof e!="object"||!Number.isInteger(e.level)||e.level<0||e.level>10)return null;for(let[t,i]of[["phase",100],["exp",7],["tools",99],["cash",Number.MAX_SAFE_INTEGER],["due",Number.MAX_SAFE_INTEGER]])if(t in e&&(!Number.isSafeInteger(e[t])||e[t]<0||e[t]>i))return null;for(let t of["x","z","savedAt"])if(t in e&&!Number.isFinite(e[t]))return null;for(let t of["bag","stock","shop","picks","speed","transit","belt"])if(t in e&&!Array.isArray(e[t]))return null;for(let[t,i]of Object.entries({journal:["badges","found","stats","log"],network:["jobs","bins","done"],frontier:["up","stock","received","trips"],workline:["carpenter","porter"],freight:["stock","hands"]}))if(t in e&&i.some(s=>!e[t]?.[s]||typeof e[t][s]!="object"))return null;return e.journal&&(!Array.isArray(e.journal.found)||!Array.isArray(e.journal.log)||!Array.isArray(e.journal.tasks)||e.journal.tasks.length!==3)||e.perks&&(!Number.isInteger(e.perks.skin)||e.perks.skin<0||e.perks.skin>3)||e.speed&&(!e.speed.every(Number.isFinite)||e.speed.length!==3)||e.zoom!=null&&(!Number.isFinite(e.zoom)||e.zoom<50||e.zoom>200)?null:e}catch{return null}}
const base='gromShiftTelegram23',head='gv23_head',endpoint='https://gromshift-valley-ranks.nutmegbeach4.chatgpt.site/v1/rank'
let tg,cloud,key=base,revision='',active=false,timer,dirty=false,writing=false,lastPoints=-1
let state='local'
const status=v=>{state=v;window.dispatchEvent(new Event('cloudstate'))}
const values=s=>[s.level,s.tools,s.exp,s.phase].map(x=>Number(x||0))
const score=s=>values(s).reduce((a,b)=>a+b,0)
const has=s=>s&&(s.started||score(s)||s.journal?.xp||s.cash||s.bag?.length)
const read=()=>decode(localStorage[key])||decode(localStorage[key+'_backup'])
const call=(name,...args)=>new Promise((resolve,reject)=>{
 const limit=setTimeout(()=>reject(Error('timeout')),4500)
 cloud[name](...args,(error,result)=>{clearTimeout(limit);if(error||result===false)reject(Error('cloud'));else resolve(result)})
})
const parts=m=>Array.from({length:m.count},(_,i)=>'gv23_'+m.id+'_'+i)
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
  const compare=local?(score(remote)-score(local)||Number(remote.journal?.xp||0)-Number(local.journal?.xp||0)||Number(remote.savedAt||0)-Number(local.savedAt||0)):1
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
 finally{writing=false;if(dirty&&active)schedule(state==='error'?30000:8000)}
}
let info=null,expires=0,reset=0,request=null,err=''
function update(){window.dispatchEvent(new Event('rewardstate'))}
const remaining=()=>Math.max(0,Math.ceil((expires-Date.now())/1000))
async function rewards(action='status'){
 if(!tg?.initData)return
 if(request){
  const busy=request
  await busy
  if(action==='status')return
 }
 const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),8500)
 const old=info
 request=(async()=>{
  try{
   const res=await fetch(endpoint.replace('/rank','/rewards'),{method:'POST',body:JSON.stringify({auth:tg.initData,progress:values(read()||{}),action}),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:abort.signal})
   if(!res.ok)throw Error(String(res.status))
   const result=await res.json()
   if(!/^[a-f0-9]{16}$/.test(result.code)||!(result.slot>=1&&result.slot<=7))throw Error('bad data')
   info=result;err=''
   reset=Date.now()+result.reset*1000
   expires=Date.now()+result.remaining*1000
   if(action!=='status'&&old&&result.remaining>0)try{tg.HapticFeedback?.notificationOccurred('success')}catch{}
  }catch(e){err=e.message||'error'}
  finally{clearTimeout(timeout)}
 })()
 await request
 request=null
 update()
}
window.valleyRewards={rewards,remaining,get info(){return info},get error(){return err},get reset(){return reset},get enabled(){return !!tg?.initData}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)rewards()})

let rankRequest
async function rank(){
 if(!tg?.initData)return null
 const s=read()||{},progress=values(s)
 const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),7500)
 try{
  const r=await fetch(endpoint,{method:'POST',body:JSON.stringify({auth:tg.initData,progress}),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:abort.signal})
  if(!r.ok)throw Error(String(r.status))
  const result=await r.json()
  if(info?.invited&&info.best<3&&score(s)>=3)rewards()
  lastPoints=Math.max(lastPoints,score(s))
  return result
 }finally{clearTimeout(timeout)}
}
function submit(){
 const s=read()
 if(tg?.initData&&s&&score(s)>0&&score(s)>lastPoints&&!rankRequest){
  rankRequest=rank().catch(()=>{}).finally(()=>{rankRequest=null})
 }
}
async function init(app,embedded){
 try{
  tg=app
  const id=tg?.initDataUnsafe?.user?.id
  if(!Number.isSafeInteger(id)){
   if(embedded)key=base+'_guest'
   else if(localStorage[base+'_owner'])key=base+'_browser'
   return
  }
  key=base+'_'+id
  const owner=base+'_owner'
  if(!localStorage[owner])localStorage[owner]=String(id)
  if(localStorage[owner]===String(id)&&!localStorage[key]&&!localStorage[key+'_backup']){
   for(const suffix of ['','_backup'])if(localStorage[base+suffix])localStorage[key+suffix]=localStorage[base+suffix]
  }
  if(tg.isVersionAtLeast('6.9')&&tg.CloudStorage){
   cloud=tg.CloudStorage;await restore()
  }
 }catch{status('error')}
 finally{try{rewards().then(()=>{if(info)lastPoints=info.best;else submit()})}catch{}}
}
function changed(){
 try{
  const s=read()
  if(!has(s))return
  const increase=score(s)>0&&score(s)>lastPoints
  submit()
  schedule(increase||document.hidden||state==='ready'?0:8000)
 }catch{}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty&&!writing){clearTimeout(timer);push()}})
window.valleySync={init,changed,rank,get key(){return key},get state(){return state},save(){if(active)schedule(0);else location.reload()}}
})()
