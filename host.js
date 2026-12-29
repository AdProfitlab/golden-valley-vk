(()=>{
 const lang=new URLSearchParams(location.search).get('vk_language')||navigator.language
 const host=window.portal={paused:false,ad:false,lang:lang.startsWith('en')?'en':'ru',status:'offline',ready(){},sync(){}}
 window.GromShiftRewards={adFree:true}
 let hidden=false
 function sync(){
   const paused=hidden||document.hidden
   if(host.paused!==paused){host.paused=paused;host.onPause?.(paused)}
 }
 document.addEventListener('visibilitychange',sync)
 sync()
 const vk=window.vkBridge
 if(!vk)return
 vk.subscribe(({detail})=>{
   if(detail.type==='VKWebAppViewHide')hidden=true
   else if(detail.type==='VKWebAppViewRestore')hidden=false
   else return
   sync()
 })
 host.status='waiting'
 vk.send('VKWebAppInit').then(res=>{host.status=res?.result?'initialized':'offline'}).catch(()=>{host.status='offline'})
})()
