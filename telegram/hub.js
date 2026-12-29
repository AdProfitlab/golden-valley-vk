(()=>{
const $=id=>document.getElementById(id),home=$('home')
let en=navigator.language.startsWith('en'),tab=0,notify=()=>{},mounted=false,ready=false
const t=(ru,eng)=>en?eng:ru
const boot=document.createElement('div')
boot.id='boot'
boot.innerHTML='<div class="art"><div class="glint"></div></div><div class="meterBox"><div class="track"><div class="line"></div></div><span></span></div>'
const sky=document.createElement('div')
sky.className='sky'
sky.setAttribute('aria-hidden','true')
sky.innerHTML='<svg viewBox="0 0 1000 1000" preserveAspectRatio="none"><defs><linearGradient id="beam"><stop stop-color="#018aff"/><stop offset=".35" stop-color="#8bffff"/><stop offset=".64" stop-color="#21eaff"/><stop offset="1" stop-color="#007aff"/></linearGradient></defs><path d="M-20 330 C220 100 760 225 1020 30 M-20 940 C300 690 720 880 1020 650" stroke="url(#beam)" fill="none" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>'
for(let i=1;i<=54;i++){
 const spark=document.createElement('span')
 spark.style.cssText='left:'+((i*37)%101)+'%;top:'+((i*i*29+i)%101)+'%;animation-delay:-'+(i%17)/10+'s'
 sky.append(spark)
}
boot.prepend(sky)
document.body.append(boot)
const began=performance.now()
const image=new Image();image.src='art.webp'
function frame(now){
 const elapsed=now-began
 if(elapsed>10500){boot.remove();return}
 const pct=Math.min(ready&&image.complete?100:94,Math.floor(elapsed/14))
 boot.querySelector('.line').style.width=pct+'%'
 boot.querySelector('.meterBox span').textContent=t('Загрузка ','Loading ')+pct+'%'
 if(pct<100)requestAnimationFrame(frame)
 else {boot.classList.add('fade');setTimeout(()=>boot.remove(),260)}
}
requestAnimationFrame(frame)
const container=document.createElement('div')
container.id='gamesHub'
const root=container.attachShadow({mode:'open'})
const icon=(i)=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+[
'<path d="M8 5h8c4 0 5 5 6 12 0 3-3 3-5 0l-2-2H9l-2 2c-2 3-5 3-5 0C3 10 4 5 8 5Z M6 10h4M8 8v4M15 11h.1M18 9h.1"/>',
'<path d="M3 21v-8h5v8M10 21V7h5v14M17 21V3h5v18M2 21h21"/>',
'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2c0-7 14-7 14 0v2ZM16 5a4 4 0 0 1 0 7M18 15q4 0 4 6h-3"/>',
'<path d="M2 3h3l3 13h11l3-10H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2c0-7 16-7 16 0v2Z"/>'][i]+'</svg>'
// Coordinates in the approved art sheet. All labels and controls are live.
function sprite(x,y,w,h){
 return 'background-image:url(art.webp);background-size:'+125400/w+'% '+125400/h+'%;background-position:'+100*x/(1254-w)+'% '+100*y/(1254-h)+'%;aspect-ratio:'+w+'/'+h
}
function gameState(){
 try{return JSON.parse(localStorage[valleySync.key]||localStorage[valleySync.key+'_backup']||'{}')}catch{return {}}
}
function showCloud(){
 const target=root.querySelector('#cloud')
 if(!target)return
 const state=valleySync.state
 const labels={
 local:['Прогресс хранится на этом устройстве.','Saved on this device.'],
 ready:['Облако Telegram подключено','Telegram cloud connected'],
 pending:['Изменения на устройстве. Ждём синхронизацию…','Changes on device. Sync pending…'],
 saving:['Сохраняем в Telegram…','Saving to Telegram…'],
 saved:['Сохранено в облаке Telegram','Saved to Telegram cloud'],
 error:['Нет связи с облаком. Проверь интернет и перезапусти игру.','Cloud unavailable. Check your connection and reopen.'],
 conflict:['На другом устройстве есть изменения. Перезапусти игру для сравнения прогресса.','Another device has changes. Reload to compare progress.']
 }
 target.textContent=t(...labels[state])
 const btn=root.querySelector('[data-action="sync"]')
 btn.hidden=['local','ready'].includes(state)
 btn.disabled=state==='saving'
 btn.textContent=['conflict','error'].includes(state)?t('Перезапустить','Reload'):t('Сохранить сейчас','Save now')
}
window.addEventListener('cloudstate',showCloud)
let game='valley'
async function board(){
 const current=game,unit=game==='valley'?'/120':''
 const target=root.querySelector('#board')
 if(!target)return
 target.textContent=t('Загружаем рейтинг…','Loading scores…')
 try{
  const data=await (current==='valley'?valleySync.rank():arcade.rank(current))
  if(current!==game)return
  if(!data){target.textContent=t('Открой игру в Telegram для участия.','Open in Telegram to join.');return}
  target.textContent=''
  const line=(text,cls='')=>{
   const row=document.createElement('div');row.className=cls;row.textContent=text;target.append(row);return row
  }
  line(data.own?t('Твоё место №','Your rank #')+data.own.place+' · '+data.own.score+unit:t('Набери первые очки, чтобы попасть в рейтинг.','Score your first points to join.'),'myPlace')
  for(const item of data.top){
   const mine=item.player===data.own?.player
   const row=line('',mine?'entry mine':'entry')
   for(const text of ['#'+item.place,mine?t('Ты','You'):t('Игрок ','Player ')+item.player,item.score+unit]){
    const cell=document.createElement('span');cell.textContent=text;row.append(cell)
   }
  }
 }catch(e){target.textContent=e.message==='401'?t('Заново открой игру из Telegram для подтверждения входа.','Reopen from Telegram to sign in.'):t('Рейтинг временно недоступен.','Leaderboard temporarily unavailable.')}
}

const perks=window.valleyRewards
const button=(id,label)=>'<button class="action" data-action="'+id+'">'+label+'</button>'
const clock=sec=>[Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(n=>String(n).padStart(2,'0')).join(':')
const baseLink='https://t.me/GromShiftGamesBot?startapp'
function ticks(){
 const timer=root.querySelector('#timer'),wait=root.querySelector('#wait')
 if(timer){
  timer.hidden=!perks.remaining()
  timer.textContent=t('Производство ×2 · ','Production ×2 · ')+clock(perks.remaining())
 }
 if(wait)wait.textContent=t('Следующий бонус через ','Next bonus in ')+clock(Math.max(0,Math.ceil((perks.reset-Date.now())/1000)))
}
function rewardUI(){
 const box=root.querySelector('#gifts'),pill=root.querySelector('#giftBtn'),d=perks.info
 if(pill){
  pill.hidden=!perks.enabled
  pill.dataset.tab=d?.pending?2:3
  pill.textContent=d?.pending?t('🎁 От друзей','🎁 Friends'):d?.claimed?t('✓ Бонус','✓ Claimed'):t('🎁 Бонус дня','🎁 Daily gift')
 }
 if(!box)return
 const bonus=t('Ускорение ×2 действует сразу. Время идёт и вне игры.','2× production starts immediately and runs even while away.')
 if(!perks.enabled){
  box.innerHTML='<p>'+t('Открой игру в Telegram, чтобы получать бонусы.','Open in Telegram to earn rewards.')+'</p><a class="tgOpen" href="'+baseLink+'" target="_blank" rel="noopener">Telegram</a>'
 }else if(perks.error){
  box.innerHTML='<p>'+ (perks.error==='401'?t('Открой игру заново из Telegram.','Reopen from Telegram.'):t('Нет связи с сервером.','Cannot reach the server.'))+'</p>'+button('status',t('Обновить','Refresh'))
 }else if(!d)box.textContent=t('Проверяем бонусы…','Checking rewards…')
 else if(tab===2){
  box.innerHTML=`<p>${t('Пригласи нового игрока. Когда он наберёт 3 очка в рейтинге, вы оба получите по 5 минут производства ×2.','Invite a new player. When they reach 3 points, you both get 5 minutes of 2× production.')}</p>
  <div class="pair"><div>${d.joined}<small>${t('Пришли','Joined')}</small></div><div>${d.qualified}<small>${t('Набрали 3 очка','Reached 3 points')}</small></div></div>
  ${d.invited?'<p class="mine">'+t('Твой прогресс по приглашению','Your referral progress')+' · '+Math.min(3,d.best)+'/3</p>':''}
  ${d.pending?button('friends',t('Забрать ×2 на ','Claim 2× for ')+5*d.pending+t(' мин',' min'))+'<p class="note">'+bonus+'</p>':''}
  ${button('share',t('Пригласить друга','Invite a friend'))}
  <button class="link" data-action="copy">${t('Скопировать ссылку','Copy link')}</button><div id="copy"></div>`
 }else{
  const cells=Array.from({length:7},(_,i)=>{
   const day=i+1,done=day<d.slot||day===d.slot&&d.claimed
   return '<div class="'+(done?'got':day===d.slot?'today':'')+'">'+(done?'✓':day)+'<small>+'+day+'</small></div>'
  }).join('')
  box.innerHTML=`<p>${t('Заходи каждый день и забирай от 1 до 7 минут ускорения производства ×2.','Claim 1 to 7 minutes of 2× production each day.')}</p>
  <div class="week">${cells}</div>
  ${d.claimed?'<p class="mine">'+t('✓ Бонус дня получен','✓ Claimed today')+'</p><div id="wait"></div>':button('daily',t('Забрать ×2 на ','Claim 2× for ')+d.slot+t(' мин',' min'))}
  <p class="note">${bonus} ${t('После пропуска или седьмого дня серия начинается заново.','After a missed day or day seven, the cycle restarts.')}</p>`
 }
 ticks()
}
window.addEventListener('rewardstate',rewardUI)
let nextCheck=0
setInterval(()=>{
 if(!home.open||document.hidden)return
 ticks()
 if(perks.reset&&Date.now()>=perks.reset&&Date.now()>nextCheck){nextCheck=Date.now()+30000;perks.rewards()}
},1000)

const storeURL='https://gromshift-valley-ranks.nutmegbeach4.chatgpt.site/v1/store'
const shopBot=()=>window.Telegram?.WebApp
let market,busy=false,message='',adController
const shopNote=msg=>{
 message=msg
 const node=root.querySelector('#purchaseStatus')
 if(node)node.textContent=msg
}
async function callShop(action,fields={}){
 const c=new AbortController(),timeout=setTimeout(()=>c.abort(),10000)
 try{
  const res=await fetch(storeURL,{method:'POST',body:JSON.stringify({auth:shopBot()?.initData,action,...fields}),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:c.signal})
  if(!res.ok)throw Error(String(res.status))
  return await res.json()
 }finally{clearTimeout(timeout)}
}
function paintStore(){
 const node=root.querySelector('#store')
 if(!node)return
 const d=market
 if(!d){
  node.innerHTML=message?button('reloadShop',t('Обновить магазин','Refresh shop')):''
  return
 }
 const enabled=d.enabled&&typeof shopBot()?.openInvoice==='function'
 const minutes=n=>n+t(' мин',' min')
 const offer=o=>'<button class="deal" data-action="order" data-min="'+o.minutes+'" '+(!enabled||busy?'disabled':'')+'><span>×2 · '+minutes(o.minutes)+'</span><span>★ '+o.stars+'</span></button>'
 const vouchers=d.available.map(o=>button('use_'+o.id,t('Включить ×2 на ','Activate 2× for ')+minutes(o.minutes))).join('')
 node.innerHTML=`
 ${vouchers?'<h3>'+t('Купленные ускорения','Your boosts')+'</h3>'+vouchers+'<p class="note">'+t('После включения время идёт и вне игры.','Time runs even outside the game after activation.')+'</p>':''}
 <h2>Telegram Stars</h2>
 <p>${t('Удвой производство в долине. После оплаты включи ускорение здесь, когда будешь готов играть.','Double production in the valley. After payment, activate here when ready to play.')}</p>
 ${d.offers.map(offer).join('')}
 <p class="note">${enabled?t('Разовая покупка. Подтверждение в Telegram.','One-time purchase. Confirm in Telegram.'):t('Предпросмотр · покупки пока недоступны','Preview · purchases are unavailable')}</p>
 <div id="confirm"></div>
 ${d.history.length?'<details><summary>'+t('Последние покупки','Recent orders')+'</summary>'+d.history.map(o=>'<p class="note">'+minutes(o.minutes)+' · ★ '+o.stars+' · '+(o.refunded?t('Возврат','Refunded'):o.used?t('Активировано','Activated'):t('Доступно','Available'))+'<br>'+o.id+'</p>').join('')+'</details>':''}
 ${d.support?'<p id="paycontact" class="note"></p>':''}
 ${d.block?'<div class="adrow">'+button('watch',t('Смотреть рекламу · ×2 на 3 мин','Watch an ad · 2× for 3 min'))+'<p class="note">'+t('По желанию. Досмотри ролик до конца. Один бонус в 15 минут.','Optional. Finish watching to earn the reward once per 15 minutes.')+'</p></div>':''}
 <button class="link" data-action="reloadShop">${t('Обновить покупки','Refresh orders')}</button>`
 if(d.support)node.querySelector('#paycontact').textContent=t('Поддержка и возвраты · ','Support and refunds · ')+d.support
 for(const b of node.querySelectorAll('button'))if(busy)b.disabled=true
}
async function loadShop(){
 if(!perks.enabled||busy)return
 try{market=await callShop('list');paintStore()}
 catch{if(!market)shopNote(t('Магазин временно недоступен.','Shop temporarily unavailable.'));paintStore()}
}
function confirmOrder(o){
 const node=root.querySelector('#confirm')
 node.innerHTML='<p>'+t('Производство ×2 на ','Production 2× for ')+o.minutes+t(' мин за ',' min for ')+o.stars+' ★. '+t('После активации таймер идёт даже вне игры. Разовая покупка. По вопросам возврата — /paysupport.','Time runs after activation, including offline. One-time purchase. Refunds via /paysupport.')+'</p>'+button('buy_'+o.minutes,t('Принимаю условия · к оплате','Agree and continue'))+button('cancelOrder',t('Отмена','Cancel'))
 node.scrollIntoView({block:'nearest'})
}
async function invoice(o){
 const data=await callShop('invoice',{...o,accept:true})
 if(!/^https:\/\/t\.me\/(\$|invoice\/)[\w-]+$/.test(data.link))throw Error('link')
 const result=await new Promise(resolve=>shopBot().openInvoice(data.link,resolve))
 if(result==='cancelled'||result==='failed')return shopNote(t('Оплата не завершена.','Payment not completed.'))
 shopNote(t('Ожидаем подтверждения Telegram…','Waiting for Telegram…'))
 for(let i=0;i<5;i++){
  market=await callShop('list')
  if(market.available.some(item=>item.id===data.id))return shopNote(t('Оплата подтверждена. Ускорение готово к запуску.','Payment confirmed. Activate when ready.'))
  await new Promise(r=>setTimeout(r,1200))
 }
 shopNote(t('Заказ обрабатывается. Обнови покупки позже.','Processing. Refresh orders later.'))
}
async function watch(){
 if(!market.block||!window.adBonus)return
 if(!window.adBonus.ready())return shopNote(t('Бонус пока на перерыве. Попробуй позже.','On cooldown. Try again later.'))
 if(!window.Adsgram)await new Promise((resolve,reject)=>{
  const s=document.createElement('script'),timeout=setTimeout(()=>reject(Error('timeout')),8000)
  s.src='https://sad.adsgram.ai/js/sad.min.js'
  s.onload=()=>{clearTimeout(timeout);resolve()}
  s.onerror=()=>{clearTimeout(timeout);reject(Error('ad'))}
  document.head.append(s)
 })
 adController??=window.Adsgram.init({blockId:market.block})
 if(tab!==3||!home.open)return
 window.portal.ad=true;window.portal.sync();home.close()
 try{
  const result=await adController.show()
  if(!result?.done||!window.adBonus.grant())throw Error('ad')
  shopNote(t('Начислено 3 минуты ×2.','Added 3 minutes of 2× production.'))
 }finally{
  await new Promise(resolve=>setTimeout(resolve,100))
  window.portal.ad=false;window.portal.sync()
  if(!home.open)home.showModal()
  queueMicrotask(()=>select(3))
 }
}
async function purchase(id,b){
 if(busy)return
 if(id==='reloadShop'){message='';shopNote('');return loadShop()}
 if(!market)return
 if(id==='cancelOrder')return paintStore()
 if(id==='order')return confirmOrder(market.offers.find(o=>o.minutes===Number(b.dataset.min)))
 busy=true;shopNote(t('Подождите…','Please wait…'));paintStore()
 try{
  if(id==='watch')await watch()
  else if(id.startsWith('buy_'))await invoice(market.offers.find(o=>o.minutes===Number(id.slice(4))))
  else if(id.startsWith('use_')){
   market=await callShop('activate',{id:id.slice(4)})
   await perks.rewards()
   shopNote(perks.error?t('Перезапусти игру для проверки таймера.','Reopen to check the timer.'):market.activated?t('Ускорение включено!','Boost activated!'):t('Этот заказ уже обработан.','Order already processed.'))
  }
 }catch{shopNote(id==='watch'?t('Ролик недоступен или закрыт раньше времени.','Ad unavailable or closed early.'):t('Не удалось проверить заказ. Обнови покупки перед повтором.','Refresh orders before trying again.'))}
 finally{busy=false;paintStore()}
}

function render(){
 en=document.documentElement.lang.startsWith('en')
 const s=gameState(), user=window.Telegram?.WebApp?.initDataUnsafe?.user
 const playing=!!(s.started||s.level||s.exp||s.phase)
 const phase=Math.max(0,Math.min(100,Number(s.phase)||0)),story=s.exp>=7&&s.shipped>0
 const xp=Number(s.journal?.xp)||0,level=1+Math.floor(xp/100)
 const title=t('Золотая долина','Golden Valley'),labels=en?['Games','Rank','Friends','Shop','Profile']:['Игры','Рейтинг','Друзья','Магазин','Профиль']
 const status=story?(phase===100?t('Все 100 этапов пройдены','All 100 stages complete'):t('Этап ','Stage ')+(phase+1)+t(' из 100',' of 100')):playing?t('Уровень ','Level ')+level+' · '+Number(s.cash||0)+' $':t('Начни с первой шахты','Start with your first mine')
 const action=(id,label)=>'<button class="action" data-action="'+id+'">'+label+'</button>'
 const screens=[
 `<h1>${t('Мои игры','My games')}<button hidden id="giftBtn"></button></h1>
 <button class="hero" data-action="play"><span class="cover" style="${sprite(650,199,582,308)}"></span>
 <span class="info"><strong>${title}</strong><span class="sub">${status}</span>
 <span class="progress"><i style="width:${story?phase:xp%100}%"></i></span>
 <span class="cta"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4Q5 1 8 3L21 11Q23 12 21 13L8 21Q5 23 5 20Z"/></svg>${playing?t('Продолжить','Continue'):t('Играть','Play')}</span></span></button>
 <h2>${t('Ещё игры','More games')}</h2>
 <div class="cards"><button data-action="parcel"><div style="${sprite(651,814,277,227)}"></div><b>${t('Империя ПВЗ','Parcel Pickup Empire')}</b><strong>▶ ${arcade.started('parcel')?t('Продолжить','Continue'):t('Играть','Play')}</strong></button>
 <button data-action="candy"><div style="${sprite(956,814,275,202)}"></div><b>${t('От конфеты до ракеты','From Candy to Rocket')}</b><strong>▶ ${arcade.started('candy')?t('Продолжить','Continue'):t('Играть','Play')}</strong></button></div>`,
 `<h1>${labels[1]}</h1><section class="rank"><div class="choices">${['valley','parcel','candy'].map((g,i)=>'<button aria-pressed="'+(g===game)+'" data-game="'+g+'">'+[t('Долина','Valley'),t('ПВЗ','Parcels'),t('Конфеты','Candy')][i]+'</button>').join('')}</div><h2>${game==='parcel'?t('Империя ПВЗ','Parcel Pickup Empire'):game==='candy'?t('От конфеты до ракеты','From Candy to Rocket'):t('Золотая долина','Golden Valley')} · ${t('Топ','Top')} 20</h2><p>${game==='parcel'?t('Правильные операции за завершённые смены','Correct tasks in completed shifts'):game==='candy'?t('Лучший счёт за объединения и заказы','Best score for merges and orders'):t('Строительство, улучшения и этапы','Builds, upgrades and stages')}</p><div id="board" aria-live="polite"></div>${action('refresh',t('Обновить','Refresh'))}</section><section ${game==='valley'?'':'hidden'}><h2>${t('Уровень ','Level ')+level}</h2><p>${xp%100} / 100 XP</p>${action('awards',t('Достижения','Achievements'))}</section>`,
 `<h1>${labels[2]}</h1><section class="prizes">${icon(2)}<h2>${t('Пригласи друзей','Invite friends')}</h2><div id="timer" hidden></div><div id="gifts"></div></section>`,
 `<h1>${labels[3]}</h1><section class="prizes"><h2>${t('Бонус дня','Daily gift')}</h2><div id="timer" hidden></div><div id="gifts"></div></section>${perks.enabled?'<section class="prizes market"><div id="purchaseStatus" aria-live="polite"></div><div id="store"></div></section>':''}<section>${icon(3)}<h2>${t('Бонусы и костюмы','Rewards & outfits')}</h2><p>${t('Забирай бесплатные бонусы и открывай костюмы за уровни в «Золотой долине».','Claim free rewards and unlock outfits by leveling up in Golden Valley.')}</p>${action('openExtras',t('Посмотреть','View rewards'))}</section>`,
 `<h1>${labels[4]}</h1><section><div class="avatar" style="${sprite(1130,22,90,90)}"></div><h2 id="name"></h2><p id="stats"></p>${action('awards',t('Достижения','Achievements'))}${action('learn',t('Как играть','How to play'))}${action('lang','Русский / English')}</section><p id="cloud" aria-live="polite"></p>${action("sync","")}`
 ]
 root.querySelector('main').innerHTML=screens[tab]
 root.querySelector('nav').innerHTML=labels.map((v,i)=>'<button data-tab="'+i+'" aria-pressed="'+(i===tab)+'">'+icon(i)+v+'</button>').join('')
 root.querySelector('.profile').ariaLabel=labels[4]
 rewardUI()
 if(tab===2||tab===3)perks.rewards()
 if(tab===3&&perks.enabled){shopNote(message);paintStore();loadShop()}
 if(tab===1)board()
 if(tab===4){
  showCloud()
  root.querySelector('#name').textContent=user?.first_name||t('Игрок','Player')
  root.querySelector('#stats').textContent=$('stats').textContent
 }
 if(user?.photo_url?.startsWith('https://'))for(const av of root.querySelectorAll('.avatar:not(:has(img))')){
   const pic=new Image();pic.referrerPolicy='no-referrer';pic.onload=()=>av.append(pic);pic.src=user.photo_url
 }
 const warn=root.querySelector('aside')
 warn.textContent=$('saveStatus').hidden?'':$('saveStatus').textContent
 root.querySelector('.scroll').scrollTop=0
 notify()
}
function select(i){tab=i;render()}
async function share(copyOnly){
 if(!perks.info)return
 const link=baseLink+'=gv_'+perks.info.code
 const note=root.querySelector('#copy')
 if(copyOnly){
  try{await navigator.clipboard.writeText(link);note.textContent=t('Ссылка скопирована','Link copied')}
  catch{note.textContent=link}
  return
 }
 const url='https://t.me/share/url?url='+encodeURIComponent(link)+'&text='+encodeURIComponent(t('Сыграем в «Золотую долину»?','Play Golden Valley!'))
 try{
  if(window.portal.status==='telegram'&&Telegram.WebApp.isVersionAtLeast('6.1'))return Telegram.WebApp.openTelegramLink(url)
  if(navigator.share)return await navigator.share({title:'GromShift Games',url:link})
  await navigator.clipboard.writeText(link)
  root.querySelector('#copy').textContent=t('Ссылка скопирована','Link copied')
 }catch(e){if(e.name!=='AbortError'&&note)note.textContent=link}
}
function init(cb){
 if(mounted)return
 mounted=true;notify=cb
 root.innerHTML='<link rel="stylesheet" href="catalog.css?v=arc2"><div class="layout"><div class="scroll"><header><div class="brand" role="img" aria-label="GromShift Games" style="'+sprite(659,9,378,113)+'"></div><button class="profile avatar" data-tab="4" style="'+sprite(1130,22,90,90)+'"></button></header><aside></aside><main></main></div><nav></nav></div>'
 home.append(container)
 home.classList.add('hub')
 home.setAttribute('aria-label','GromShift Games')
 home.oncancel=e=>{e.preventDefault();if(tab)select(0)}
 root.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return
   if(b.dataset.tab!==undefined)return select(+b.dataset.tab)
   const id=b.dataset.action
   if(b.dataset.game){game=b.dataset.game;render();return}
   if(id==='parcel'||id==='candy')return arcade.open(id,en)
   if(['order','cancelOrder','watch','reloadShop'].includes(id)||id?.startsWith('buy_')||id?.startsWith('use_'))return purchase(id,b)
   if(id==='sync')return valleySync.save()
   if(id==='refresh')return board()
   if(id==='share'||id==='copy')return share(id==='copy')
   if(['daily','friends','status'].includes(id)){
    b.disabled=true;b.textContent=t('Проверяем…','Checking…')
    return perks.rewards(id)
   }
   $(id)?.click()
 })
 new MutationObserver(()=>{if(home.open)select(0)}).observe(home,{attributes:true,attributeFilter:['open']})
 render()
 if(boot.isConnected)home.appendChild(boot)
 ready=true
}
window.hub={init,refresh(){if(mounted)render()},nested:()=>tab!==0,back(){if(tab){select(0);return true}return false}}
})()
