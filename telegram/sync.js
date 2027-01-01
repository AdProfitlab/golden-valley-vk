(()=>{
function decode(raw){
 if(!raw)return null
 try{
  const a=JSON.parse(raw)
  if(!a||typeof a!=='object'||!Number.isInteger(a.level)||a.level<0||a.level>10)return null
  for(let [key,max] of [['phase',100],['exp',7],['tools',99],['cash',Number.MAX_SAFE_INTEGER],['due',Number.MAX_SAFE_INTEGER]])
   if(key in a&&(!Number.isSafeInteger(a[key])||a[key]<0||a[key]>max))return null
  for(let key of ['x','z','savedAt'])if(key in a&&!Number.isFinite(a[key]))return null
  for(let key of ['bag','stock','shop','picks','speed','transit','belt'])if(key in a&&!Array.isArray(a[key]))return null
  for(let [key,props] of Object.entries({journal:['badges','found','stats','log'],network:['jobs','bins','done'],frontier:['up','stock','received','trips'],workline:['carpenter','porter'],freight:['stock','hands']})){
   if(key in a&&props.some(p=>!a[key]?.[p]||typeof a[key][p]!=='object'))return null}
  if(a.journal&&(!Array.isArray(a.journal.found)||!Array.isArray(a.journal.log)||!Array.isArray(a.journal.tasks)||a.journal.tasks.length!==3))return null
  if(a.perks&&(!Number.isInteger(a.perks.skin)||a.perks.skin<0||a.perks.skin>3))return null
  if(a.speed&&(!a.speed.every(Number.isFinite)||a.speed.length!==3))return null
  if(a.operations45){
    const o=a.operations45
    if(!Array.isArray(o.tier)||o.tier.length!==3||o.tier.some(n=>![0,1,2,3].includes(n))||
     !Array.isArray(o.wear)||o.wear.length!==3||o.wear.some(n=>!Number.isFinite(n)||n<0||n>100)||
     !Number.isInteger(o.stock)||o.stock<0||o.stock>8*(1+o.tier[2])||!Number.isFinite(o.clock)||!Number.isInteger(o.fixed)||
     o.repair&&(![0,1,2].includes(o.repair.id)||!Number.isSafeInteger(o.repair.end)))return null
  }
  if(a.finance40){
    const f=a.finance40,valid=(arr,len)=>Array.isArray(arr)&&arr.length===len&&arr.every(n=>Number.isSafeInteger(n)&&n>=0)
    if(![f.total,f.last,f.batch].every(v=>valid(v,8)&&v[0]===v.slice(1).reduce((x,y)=>x+y,0))||!Number.isSafeInteger(f.services)||!f.plant||typeof f.plant!=='object'||Array.isArray(f.plant)||!Object.entries(f.plant).every(([k,v])=>/^(?:[0-9]|1[0-9]|2[0-8])$/.test(k)&&valid(v,4)))delete a.finance40
   }
  {let e=a;if(e.econ71!=null){
 let a=e.econ71,ok=(v,m)=>Number.isSafeInteger(v)&&v>=0&&v<=m;
 if(!Array.isArray(a.fleet)||a.fleet.length!==4||!a.fleet.every(f=>Array.isArray(f)&&f.length===3&&ok(f[0],3)&&f.slice(1).every(v=>Number.isFinite(v)&&v>=0&&v<=100))||!ok(a.houses,4)||!ok(a.end,1e15)||(a.houses===4&&a.end>0)||!Number.isInteger(a.order)||!ok(a.order+1,7)||!ok(a.count,18)||!ok(a.won,1e12)||!ok(a.spent,1e15)||!Number.isFinite(a.period)||a.period<0||a.period>=4||!Array.isArray(a.stock)||a.stock.length!==4||!a.stock.every(v=>ok(v,1e6))||!a.work||Array.isArray(a.work)||typeof a.work!=="object"||!Object.entries(a.work).every(([k,v])=>ok(+k,210)&&ok(v,1e15)))return null
 }if(e.routes65){let a=e.routes65;if(a.boarded!=null&&(!Number.isInteger(a.boarded)||a.boarded<6||a.boarded>10))return null;if(!Array.isArray(a.stock)||a.stock.length!==4||!a.stock.every(Number.isFinite)||![a.boat,a.air,a.port,a.flight,a.rail,a.load+1,a.sales,a.rides,a.stops].every((v,i)=>Number.isSafeInteger(v)&&v>=0&&v<=([3,2,3,2,1,4][i]??1e12)))return null}}
  if(a.land60){let b=a.land60;if(!Number.isInteger(b.built)||b.built<0||b.built>100||![b.shops,b.lines].every((rows,k)=>Array.isArray(rows)&&rows.length===(k?25:3)&&rows.every(q=>Array.isArray(q)&&q.length===4+k&&q.every((x,j)=>Number.isFinite(x)&&x>=0&&(j===1-k?x<40:Number.isSafeInteger(x))))))return null}if(a.crew56){let c=a.crew56;if(!Number.isFinite(c.time)||c.time<0||c.time>=360||![c.levels,c.managers,c.sales].every((a,i)=>Array.isArray(a)&&a.length===7&&a.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=[3,1,1e9][i])))return null}if(a.town52){
   const q=a.town52
   if(!Number.isFinite(q.clock)||q.clock<0||q.clock>=108||!Array.isArray(q.orders)||q.orders.length!==3||![q.gross,q.net,q.visits,...q.orders].every(v=>Number.isSafeInteger(v)&&v>=0)||q.net>q.gross)return null
  }
  if(a.civic39){
   const {job:j,done:n}=a.civic39
   if(!Number.isInteger(n)||n<0||n>50)return null
   if(j&&(!Number.isSafeInteger(j.end)||!Number.isInteger(j.id)||j.id< -1||j.id>99||!Number.isInteger(j.seconds)||j.seconds<=0||!Array.isArray(j.u)||!j.u.slice(0,2).every(Number.isFinite)||typeof j.u[2]!=='string'||!Number.isFinite(j.u[3])))return null
  }
  if(a.freight38){const r=a.freight38;if(![r.stock,r.counts,r.stored].every(v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isSafeInteger(n)&&n>=0))||![0,1,2,3,4].includes(r.load)||![0,1,2,3,4].includes(r.events)||!(r.load?[0,1,2]:[-1]).includes(r.cargo))return null}
  if(a.zoom!=null&&(!Number.isFinite(a.zoom)||a.zoom<50||a.zoom>200))return null
  return a
 }catch{return null}
}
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
  const compare=local?(score(remote)-score(local)||(remote.land60?.built||0)-(local.land60?.built||0)||Number(remote.journal?.xp||0)-Number(local.journal?.xp||0)||Number(remote.savedAt||0)-Number(local.savedAt||0)):1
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
