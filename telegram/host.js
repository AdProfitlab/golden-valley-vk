(()=>{
 const root=document.documentElement, el=id=>document.getElementById(id)
 const launch=new URLSearchParams(location.hash.slice(1))
 const embedded=launch.has('tgWebAppVersion')||launch.has('tgWebAppData')
 let app,hidden=false,started=false,loaded=false,timeout
 const host=window.portal={lang:navigator.language.startsWith('ru')?'ru':'en',status:'browser',ad:false,paused:document.hidden,sync,ready}
 window.GromShiftRewards={adFree:true}
 function sync(){
   const paused=hidden||document.hidden||host.ad
   if(host.paused!==paused){host.paused=paused;host.onPause?.(paused);window.arcade?.pause(paused)}
 }
 document.addEventListener('visibilitychange',sync)
 function safe(){
   for(const side of ['top','bottom','left','right']){
     const px=(app.safeAreaInset?.[side]||0)+(app.contentSafeAreaInset?.[side]||0)
     root.style.setProperty('--in-'+side,px+'px')
   }
 }
 function back(){
   if(window.arcade?.active)return arcade.close()
   if(host.ad)return
   if(el("home").open&&!document.querySelector("dialog[open]:not(#home)")&&window.hub?.back())return
   const d=document.querySelector('dialog[open]:not(#home)')
   if(d){
     const action={journal:'journalBack',menu:'go',atlas:'back',rates:'done'}[d.id]
     if(action)el(action).click()
     else d.close()
   }else if(!el('home').open)el('gear').click()
 }
 function controls(){
   if(!app||!loaded)return
   if(app.isVersionAtLeast('6.1')){
     const home=el('home').open&&!document.querySelector('dialog[open]:not(#home)')
     if(home&&!window.hub?.nested())app.BackButton.hide()
     else app.BackButton.show()
   }
   const full=el('full')
   if(app.isVersionAtLeast('8.0')){
     full.hidden=false;full.style.display='flex'
     const en=root.lang==='en'
     full.textContent=app.isFullscreen?(en?'Exit full screen':'Свернуть экран'):(en?'Full screen':'На весь экран')
     full.onclick=()=>app.isFullscreen?app.exitFullscreen():app.requestFullscreen()
   }else full.style.display='none'
 }
 function ready(){
   loaded=true;el('tryAgain')?.remove()
   window.hub?.init(controls)
   new MutationObserver(controls).observe(document.body,{attributes:true,subtree:true,attributeFilter:["open"]})
   if(!app)return
   controls()
 }
 function failed(){
   if(loaded||el('tryAgain'))return
   const box=document.createElement('dialog'),btn=document.createElement('button')
   box.id='tryAgain'
   box.textContent=host.lang==='en'?'Could not load the games. Check your connection.':'Не удалось загрузить игры. Проверь подключение.'
   btn.textContent=host.lang==='en'?'Retry':'Повторить'
   btn.onclick=()=>location.reload()
   box.oncancel=e=>e.preventDefault()
   box.append(btn);document.body.append(box);box.showModal()
 }
 async function start(){
   if(started)return
   started=true;clearTimeout(timeout)
   if(app)try{app.ready()}catch{}
   if(!window.arcade||!window.hub||!window.valleySync)return failed()
   try{await window.valleySync.init(app,embedded)}catch{return failed()}
   const game=document.createElement('script')
   game.src='game.js?v=accounts40'
   game.onerror=failed
   const stalled=setTimeout(failed,18000)
   game.onload=()=>{if(loaded)clearTimeout(stalled)}
   document.body.appendChild(game)
 }
 function connect(){
   if(started)return
   const tg=window.Telegram?.WebApp
   if(!tg)return start()
   try{
     app=tg;host.status='telegram'
     const lang=tg.initDataUnsafe?.user?.language_code
     if(lang)host.lang=lang.startsWith('ru')?'ru':'en'
     if(tg.isVersionAtLeast('6.1'))tg.BackButton.onClick(back)
     if(tg.isVersionAtLeast('7.7'))tg.disableVerticalSwipes()
     if(tg.isVersionAtLeast('8.0')){
       hidden=tg.isActive===false;sync()
       tg.onEvent('deactivated',()=>{hidden=true;sync()})
       tg.onEvent('activated',()=>{hidden=false;sync()})
       for(const event of ['safeAreaChanged','contentSafeAreaChanged','fullscreenChanged','fullscreenFailed'])
         tg.onEvent(event,()=>{safe();controls()})
     }
     tg.onEvent('viewportChanged',safe)
     safe()
     try{tg.setHeaderColor?.('#000932')}catch{}
     try{tg.expand()}catch{}
     if(tg.isVersionAtLeast('8.0')&&!tg.isFullscreen){
       try{tg.requestFullscreen()}catch{/* Keep the expanded view. */}
     }
     if(loaded){tg.ready();controls();window.hub?.refresh()}
   }catch(e){app=null;host.status='browser'}
   start()
 }
 if(!embedded)return start()
 const sdk=document.createElement('script')
 sdk.src='https://telegram.org/js/telegram-web-app.js?65'
 sdk.onload=connect;sdk.onerror=start
 timeout=setTimeout(start,3500)
 document.head.appendChild(sdk)
})()
