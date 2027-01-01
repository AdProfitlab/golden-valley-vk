(()=>{
const $=id=>document.getElementById(id),home=$('home')
let en=!navigator.language.startsWith('ru'),tab=0,notify=()=>{},mounted=false,ready=false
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
 bell31()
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
  box.innerHTML=`<p>${t('Пригласи нового игрока. Когда он наберёт 3 очка в «Золотой долине», вы оба получите по 5 минут производства ×2.','Invite a new player. When they reach 3 points in Golden Valley, you both get 5 minutes of 2× production.')}</p>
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
function plusCard(p,enabled){
 if(!p)return ''
 const active=p.expires*1000>Date.now()
 const cost=t('99 ★ каждые 30 дней','99 ★ every 30 days')
 const when=new Date(p.expires*1000).toLocaleString(en?'en-GB':'ru-RU',{dateStyle:'medium',timeStyle:'short'})
 let controls=''
 if(active){
  controls='<div class="until25">'+(p.canceled?t('Продление отключено. Доступ до ','Renewal off. Access until '):t('Оплачено до ','Paid through '))+when+'</div>'
  controls+=p.claimed?'<p class="note">'+t('✓ Получено сегодня · сброс в 00:00 UTC','✓ Claimed today · resets at 00:00 UTC')+'</p>':button('plusGift',t('Забрать 5 G-Coins','Claim 5 G-Coins'))
  if(!p.canceled)controls+='<button class="off25" data-action="plusStop">'+t('Отключить автопродление','Cancel renewal')+'</button>'
  controls+='<details><summary>'+t('Номер подписки','Subscription ID')+'</summary>'+p.id+'</details>'
 }else controls=enabled?button('plusStart',t('Подключить · 99 ★','Subscribe · 99 ★')):'<p class="note">'+t('Оплата сейчас недоступна','Payments unavailable')+'</p>'
 return '<div class="plus25"><div class="brand25">GromShift <b>PLUS</b></div><p>'+t('Вторая ветка сезона, три стиля профиля, статистика за 30 дней, второе вращение без рекламы и 5 G-Coins каждый день. Забирай их здесь до 00:00 UTC.','Season Plus track, three profile styles, 30-day stats, a second ad-free spin and 5 G-Coins daily. Claim here before 00:00 UTC.')+'</p>'+
 (!p.canceled?'<div class="price25">'+cost+'</div><p class="note">'+t('Автопродление до отмены. Управление в магазине или Telegram.','Renews until canceled. Manage here or in Telegram.')+'</p>':'')+
 '<div id="options25">'+controls+'</div></div>'
}
async function plusClick(id){
 if(busy||!market?.plus)return
 const p=market.plus,options=root.querySelector('#options25')
 if(id==='plusBack')return paintStore()
 if(id==='plusStart'||id==='plusStop'){
  const buy=id==='plusStart'
  options.innerHTML='<p>'+(buy?t('Сейчас спишется 99 Stars. Далее — 99 Stars каждые 30 дней до отмены. Для отмены открой магазин. Помощь и возвраты — /paysupport.','Pay 99 Stars now, then 99 Stars every 30 days until canceled. Cancel in the shop. Support and refunds via /paysupport.'):t('Отключить следующее списание? Бонусы останутся до конца оплаченного периода.','Stop the next charge? Benefits stay active through the paid period.'))+'</p>'+button(buy?'plusBuy':'plusCancel',buy?t('Принимаю условия · 99 ★','Agree and pay 99 ★'):t('Да, отключить','Yes, cancel renewal'))+button('plusBack',t('Назад','Back'))
  options.scrollIntoView({block:'nearest'});return
 }
 busy=true;shopNote(t('Подождите…','Please wait…'));paintStore()
 try{
  if(id==='plusGift'){
   await updateClub('plusGift')
   const success=!clubError&&member?.prize===p.gift
   market=await callShop('list')
   shopNote(success?'+5 G-Coins':market.plus.claimed?t('Уже получено','Already claimed'):t('Проверь подписку и повтори','Check subscription and retry'))
  }else if(id==='plusCancel'){
   const sub=await callShop('plusCancel',{id:p.id,accept:true})
   if(!sub.canceled)throw Error()
   market.plus=sub;shopNote(t('Автопродление отключено','Renewal canceled'))
  }else if(id==='plusBuy'){
   const bill=await callShop('plusInvoice',{stars:99,period:2592000,accept:true,en})
   if(!/^https:\/\/t\.me\/(\$|invoice\/)[\w-]+$/.test(bill.link))throw Error()
   const status=await new Promise(resolve=>shopBot().openInvoice(bill.link,resolve))
   if(['failed','cancelled'].includes(status))return shopNote(t('Оплата не завершена','Payment not completed'))
   shopNote(t('Проверяем оплату…','Checking payment…'))
   for(let i=0;i<5;i++){
    market=await callShop('list')
    if(market.plus?.id===bill.id){updateClub();return shopNote(t('Plus подключён','Plus active'))}
    await new Promise(r=>setTimeout(r,1200))
   }
   shopNote(t('Заказ обрабатывается. Обнови покупки позже.','Processing. Refresh orders later.'))
  }
 }catch{shopNote(t('Не удалось подтвердить операцию. Обнови покупки или обратись в /paysupport.','Could not confirm. Refresh orders or use /paysupport.'))}
 finally{busy=false;paintStore()}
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
 ${plusCard(d.plus,enabled)}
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
async function loadAdsSDK(){
 if(!window.Adsgram)await new Promise((resolve,reject)=>{
  const s=document.createElement('script'),timeout=setTimeout(()=>reject(Error('timeout')),8000)
  s.src='https://sad.adsgram.ai/js/sad.min.js'
  s.onload=()=>{clearTimeout(timeout);resolve()}
  s.onerror=()=>{clearTimeout(timeout);reject(Error('ad'))}
  document.head.append(s)
 })
}
async function watch(){
 if(!market.block||!window.adBonus)return
 if(!window.adBonus.ready())return shopNote(t('Бонус пока на перерыве. Попробуй позже.','On cooldown. Try again later.'))
 await loadAdsSDK()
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

const face='<svg viewBox="0 0 60 60" aria-hidden="true"><path fill="#ffce34" d="M33 1 17 18h11l-3 8 18-17H32z"/><rect x="2" y="26" width="56" height="17" rx="7" fill="#00a1ef"/><rect x="7" y="14" width="46" height="39" rx="15" fill="#28e4ff"/><rect x="8" y="14" width="44" height="34" rx="14" fill="#e3fbff"/><rect x="12" y="19" width="36" height="26" rx="11" fill="#08194b"/><path d="M22 27v5m16-5v5m-11 5q3 3 6 0" fill="none" stroke="#38fff9" stroke-width="3.6" stroke-linecap="round"/></svg>'
// Nearest prototype classifier using character trigrams and inverse document frequency.
const predict=(()=>{
 const corpus={
  cash:'деньги монеты выручку выручка наличные заработать собрать пачки dollars money cash income',
  valley:'долине долина золотая алмазы добыча шахту шахта рельсы мост поезд лес рабочие стройка строить конвейер помощников строительство valley mine diamond wood',
  parcel:'пвз пункт выдачи посылка смена смену покупатели коробки империя склад очередь parcel pickup shift',
  branch:'филиал филиалы второй третий четвёртый пятый район расширить сеть branch expand',
  candy:'конфет конфеты ракеты объединять объединить соединить слияние пару пара пары поле заказ ход клетки сладости леденцы candy rocket merge pair board',
  rank:'рейтинг рейтинге очки очков баллы место топ leaderboard rank score',
  save:'прогресс сохранение сохраняется сохранять облако потерял синхронизация save cloud progress',
  bonus:'бонус подарок награда ежедневный удвоение ускорение daily bonus reward gift',
  friends:'друзей друзья пригласить приглашение ссылка friend invite',
  next:'дальше начать старта делать заняться играть цель подсказка совет застрял задания задание next start help',
  hello:'привет приветствую здравствуй умеешь можешь гром grom hello'
 }
 function features(s){
  const v=new Set()
  for(const w of s.toLowerCase().replaceAll('ё','е').match(/[а-яa-z]{3,}/g)||[]){
   if(['как','мне','где','что','для','мой','игре','игра','the','how','мой','это','меня','или'].includes(w))continue
   v.add('='+w)
   const z='^'+w+'$'
   for(let i=0;i+2<z.length;i++)v.add(z.slice(i,i+3))
  }
  return v
 }
 const docs=Object.entries(corpus).map(([id,s])=>[id,features(s)]),df=new Map()
 for(const [,v] of docs)for(const x of v)df.set(x,(df.get(x)||0)+1)
 const weight=x=>(x.startsWith('=')?3:1)*Math.log(1+docs.length/(df.get(x)||1))
 return s=>{
  const q=[...features(s)],scores=docs.map(([id,v])=>[id,q.reduce((n,x)=>n+(v.has(x)?weight(x):0),0)])
  const best=ids=>scores.filter(([id,n])=>ids.includes(id)&&n>=6).sort((a,b)=>b[1]-a[1])[0]?.[0]
  return [best(['valley','parcel','candy']),best(['branch','rank','save','bonus','friends','cash'])||best(['next','hello'])]
 }
})()
// Keep game choices and topics local. Never persist names or free text.
const memoryKey=()=> 'grom_v1_'+valleySync.key
const topics=['analysis','next','rank','branch','cash','bonus','friends','save']
const validChoice=x=>Number.isInteger(x)&&x>=0&&x<=2
function recall(){
 try{
  const m=JSON.parse(localStorage.getItem(memoryKey()))
  if(m?.off)return {off:true}
  return {choice:validChoice(m?.choice)?m.choice:null,played:validChoice(m?.played)?m.played:null,topic:topics.includes(m?.topic)?m.topic:'next'}
 }catch{return {}}
}
function remember(fields,replace=false){
 try{
  const prev=replace?{}:recall()
  if(!prev.off)localStorage.setItem(memoryKey(),JSON.stringify({...prev,...fields}))
  return !prev.off
 }catch{return false}
}
const playingNow=i=>remember({played:i,choice:i,topic:'next'})
function greet(back){
 const raw=window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name
 const name=typeof raw==='string'?Array.from(raw.trim()).slice(0,24).join(''):''
 const h=new Date().getHours()
 const hi=back?t('С возвращением','Welcome back'):h<5?t('Привет','Hi'):h<12?t('Доброе утро','Good morning'):h<18?t('Добрый день','Good afternoon'):t('Добрый вечер','Good evening')
 return hi+(name?', '+name:'')+'!'
}
let returning=false

// Local, read-only game analysis. Text is rendered with textContent.
function coach(v,p,c,t){
 const n=x=>Number.isSafeInteger(x)?x:0,arr=a=>Array.isArray(a)?a:[]
 const line=(...a)=>a.filter(Boolean).join(' ')
 function valley(){
  const {level=0,tools=0,exp=0,phase=0}=v,cash=n(v.cash),due=n(v.due),bag=arr(v.bag),shop=arr(v.shop)
  const cap=level?10:5
  const cost=level<10?[50,100,200,150,350,600,750,1050,1350,1600][level]
    :tools<3?[2000,2700,3400][tools]:exp<7?[3800,4250,4800,5300,5800,6400,7100][exp]
    :phase>=100?0:phase<48?4800+phase*330:18000+550*(phase-48)+Math.floor((phase-48)/4)*1250
  const gap=Math.max(0,cost-cash-due)
  const collect=t('Забери ','Collect ')+due+t(' $ на зелёной площадке у прилавка.',' $ from the green pad by the counter.')
  const stats=[['💵',t('Выручка','Uncollected'),due+' $'],['🎒',t('Рюкзак','Backpack'),bag.length+'/'+cap],['📦',t('На продажу','For sale'),shop.length]]
  const flow=arr(v.speed).slice(0,Math.min(tools,3))
  const slow=flow.reduce((k,x,i)=>x>=100&&x<200&&(k<0||x<flow[k])?i:k,-1)
  const speed=slow<0?'':t('В меню «Темп» бесплатно повысь скорость линии «','In Speed, raise the rate for “')+[t('Бур','Drill'),t('Резец','Cutter'),t('Бензопила','Chainsaw')][slow]+t('» с ','” from ')+flow[slow]+t('% до 200%.','% to 200% for free.')
  const objective=[$('title')?.textContent,$('action')?.textContent].filter(Boolean).join(' · ')
  const mission=exp===4||exp===6&&n(v.boxes)<8||exp>=7&&!v.shipped||phase>=55&&phase%4===3||phase>=100
  const budget=!cost||mission?'':t('Цена цели ','Target price ')+cost+' $. '+(gap?t('С учётом выручки не хватает ','Still needed after collection: ')+gap+' $.':cash>=cost?t('Денег уже хватает.','You can afford it now.'):collect)
  const travel=t('Нажми на цель внизу игры, и герой пойдёт к ней.','Tap the objective at the bottom to walk there.')
  const sell=t('Отнеси добычу к сундуку рядом с прилавком.','Bring your haul to the chest beside the counter.')
  let task
  if(mission)task=line(objective,travel)
  else if(cash>=cost)task=line(budget,objective,travel)
  else if(!gap)task=line(budget,travel)
  else if(bag.length>=cap||bag.length&&level<4&&bag.concat(shop).reduce((s,x)=>s+n(x),0)>=gap)task=line(sell,budget)
  else if(level<4){
   const value=bag.concat(shop).reduce((s,x)=>s+n(x),0)
   const need=Math.ceil((gap-value)/(level===3?45:10))
   task=need>0?line(level===3?t('Добудь алмазы за мостом.','Mine diamonds across the bridge.'):t('Добудь золото у шахты.','Mine gold by the entrance.'),t('На этот рейс ещё ','This trip needs ')+Math.min(cap-bag.length,need)+t(' шт.',' more.'),sell):t('Товар уже в продаже. Дождись покупателей и забери деньги сбоку от прилавка.','Your goods are on sale. Wait for customers, then collect beside the counter.')
  }else task=line(budget,speed||objective,travel)
  const earnings=level<4&&!due&&!speed&&!bag.length?task:line(due?collect:'',gap&&cost&&!mission?t('После сбора останется накопить ','After collection you still need ')+gap+' $.':'',speed||(bag.length?sell:level>=4?t('Помощники продолжают добычу. Проверь продажи у прилавка.','Your crew keeps mining. Check sales at the counter.'):task))
  return {stats,next:task,cash:earnings,analysis:line(speed||budget||objective,bag.length>=cap?sell:level>=4?t('Добычу уже можно оставить рабочим. Сосредоточься на текущей цели.','Let the crew mine while you work on your objective.'):t('Сначала открой мост, затем найми помощника за 150 $.','Open the bridge, then hire the helper for 150 $.'))}
 }
 function parcel(){
  const s=p||{},live=s.phase==='work',report=live?s.shift:s.last
  const rows=arr(report?.results),jobs=arr(report?.jobs),right=rows.filter(r=>r?.ok).length
  const mistakes=rows.map((r,i)=>({r,j:jobs[i]})).filter(x=>x.r&&!x.r.ok).sort((a,b)=>n(b.r.minus)-n(a.r.minus))
  const worst=mistakes[0],loss=n(report?.loss),net=n(s.last?.net)
  const stats=[['✓',t('Верно','Correct'),right+'/'+rows.length],['⚠',t('Потери','Losses'),loss+' ₽'],['₽',t('Итог смены','Last net'),s.last?net+' ₽':'—']]
  const safe=j=>({shelf:t('Сверяй ячейку и штрихкод вместе.','Match both the bin and barcode.'),multi:t('Проследи путь возврата от приёмки до передачи курьеру.','Trace the return from receipt to courier handoff.'),sequence:t('Проверь порядок действий перед подтверждением.','Review the order of steps before confirming.')})[j?.kind]||t('При разборе смены проверь пояснение к этой операции.','Check this task in the shift review.')
  const review=worst?line(t('Самая дорогая ошибка — операция №','Costliest mistake: task #')+(rows.indexOf(worst.r)+1)+' (−'+n(worst.r.minus)+' ₽).',safe(worst.j)):rows.length?t('Все выполненные операции верны.','All completed tasks are correct.'):t('После первой операции здесь появится разбор.','Finish a task to see your review.')
  const missing=jobs.length?Math.max(0,Math.ceil(jobs.length*.9)-right):0
  const blocked=mistakes.some(x=>x.j?.critical)||missing>jobs.length-rows.length
  let analysis=line(review,live&&jobs.length?(blocked?t('Зачёт уже недоступен в этой смене. Доработай её без новых потерь.','This shift can no longer pass. Finish it to limit further losses.'):t('Для зачёта ещё верных ответов без критических ошибок: ','Correct answers still needed, with no critical errors: ')+missing+'.'):s.last?(s.last.pass?t('Смена зачтена.','Shift passed.'):t('Для зачёта нужны 90% верных ответов и ни одной критической ошибки.','Passing requires 90% accuracy and no critical errors.')):'')
  const last=s.last
  const warning=n(s.red)>0?t('Отрицательный баланс после смен подряд: ','Consecutive negative closing balances: ')+s.red+'/3.':''
  if(last&&!live&&!s.failed){
   const held=arr(s.items),estimate=Math.round(8*n(last.average)*.04*.955)
   if(!held.includes('shelves')&&estimate>0&&n(s.cash)>=9500&&n(s.red)===0){
    analysis+=t(' При таком же среднем чеке полки за 9500 ₽ окупятся примерно за ',' At the same average sale, 9500 ₽ shelves would take about ')+Math.ceil(9500/estimate)+t(' смен, если продавать ещё 8 товаров за смену.',' shifts to pay off with 8 extra sales per shift.')
   }else if(warning)analysis+=' '+warning
  }
  const cash=last?line(warning,t('За прошлую смену чистый итог ','Last shift net: ')+net+' ₽.',t('Потери на ошибках ','Mistake penalties: ')+n(last.loss)+' ₽.',n(last.payment)?t('Платёж по долгу ','Debt payment: ')+last.payment+' ₽.':'',n(last.loss)&&!live?review:t('Сравни комиссию с арендой и зарплатами в отчёте.','Compare fees with rent and payroll in the report.')):t('Доход точки — 4% от оборота плюс доход филиалов. Расходы и ошибки уменьшают прибыль.','You earn 4% of turnover plus branch income, less expenses and penalties.')
  let next
  if(s.failed)next=t('Сеть закрыта после трёх убыточных балансов подряд. Изучи последний отчёт перед перезапуском.','The chain closed after three negative balances. Check your last report before restarting.')
  else if(live)next=line(t('Операция ','Task ')+(n(s.step)+1)+' / '+jobs.length+'.',report?.feedback?t('Разбери результат и переходи дальше.','Review your result and continue.'):report?.exam?t('Идёт экзамен. Проверь ответ перед подтверждением.','Exam in progress. Check your answer before confirming.'):safe(jobs[n(s.step)]),worst?review:'')
  else if(s.phase==='summary')next=line(cash,t('Открой отчёт и перейди к следующему дню.','Open the report and start the next day.'))
  else if(p){
   const goal=[['correct',10],['staff',1],['n',2],['wins',3],['upgrades',2],['n',5]][n(s.task)]
   if(goal&&n(s[goal[0]])>=goal[1])next=t('Цель выполнена. Забери награду перед началом смены.','Goal complete. Claim the reward before starting your shift.')
   else if(goal&&s.task===3)next=t('Осталось выиграть споров: ','Disputes left to win: ')+(3-n(s.wins))+'. '+safe({kind:'multi'})
   else if(goal&&s.task===4)next=t('Купи улучшения между сменами. Осталось: ','Buy upgrades between shifts. Still needed: ')+(2-n(s.upgrades))+'.'
  }
  if(!s.failed&&s.phase==='idle'&&n(s.red)>0)next=line(warning,t('Отложи расширение. Третий отрицательный баланс подряд закроет сеть. Проверь расходы в отчёте.','Delay expansion. A third negative closing balance ends the run. Review costs first.'))
  return {stats,next,cash,analysis}
 }
 function candy(){
  const grid=arr(c?.g).slice(),order=n(c?.order),coins=n(c?.coins)
  if(grid.length!==25||order<3||order>8||!grid.every(x=>Number.isInteger(x)&&x>=0&&x<=8))return {stats:[],analysis:t('Открой поле и соедини первые две конфеты. Потом я покажу путь к заказу.','Merge your first candies, then come back for a path to the order.'),cash:t('Выполняй заказы покупателей, чтобы получать монеты.','Fill customer orders to earn coins.')}
  const free=grid.filter(x=>!x).length,reward=order*15
  const stats=[['◫',t('Свободно','Free'),free+'/25'],['+',t('Запас','Stock'),n(c.stock)],['●',t('Монеты','Coins'),coins]]
  // Higher pairs take fewer merges. Each result lands in the second cell.
  const steps=[]
  for(let level=order-1;level>0;){
   const a=grid.indexOf(level),b=grid.lastIndexOf(level)
   if(a<0||a===b){level--;continue}
   steps.push([a,b]);grid[a]=0;grid[b]=level+1
   if(level+1===order)break
   level++
  }
  const complete=steps.length&&grid[steps.at(-1)[1]]===order
  if(!steps.length)for(let k=order;k<8;k++){
   const a=grid.indexOf(k),b=grid.lastIndexOf(k)
   if(b>a){steps.push([a,b]);break}
  }
  const cell=i=>t('ряд ','row ')+(1+Math.floor(i/5))+t(', столбец ',', column ')+(1+i%5)
  const compact=i=>'('+(1+Math.floor(i/5))+', '+(1+i%5)+')'
  const add=c.gifts?t('Открой подарок. Он добавит предмет и пополнит запас.','Open a gift to get an item and refill your stock.'):c.stock?t('Нажми «+», чтобы добавить предмет.','Tap + for another item.'):t('Дождись пополнения запаса. Новый предмет появляется каждые 15 секунд.','Wait for a refill. An item replenishes every 15 seconds.')
  const noPair=free?add:coins>=30?t('Нет доступной пары. Молоток за 30 монет освободит клетку.','No merge available. Use the hammer for 30 coins to free a cell.'):t('Нет свободных клеток или пар. Проверь награды за задания. Перемешивание не создаст пару.','No room or pairs. Check quest rewards. Shuffling cannot create a match.')
  const next=steps.length?line(t('Соедини клетки: ','Merge: ')+steps[0].map(cell).join(' → ')+'.',complete&&steps.length===1?t('Заказ готов, награда — ','This fills the order for ')+reward+t(' монет.',' coins.'):complete?t('До заказа слияний: ','Merges to fill the order: ')+steps.length+'.':t('Освободится клетка.','This frees one cell.')):noPair
  const analysis=!steps.length?noPair:line(t('Клетки указаны как (ряд, столбец).','Cells are (row, column).'),steps.slice(0,3).map(([a,b])=>compact(a)+' → '+compact(b)).join(' · ')+'.',steps.length>3?t('После трёх шагов вернись за продолжением.','Come back after three moves for the next steps.'):complete?t('Так ты выполнишь заказ.','That completes the order.'):add)
  const cash=line(t('За текущий заказ получишь ','This order pays ')+reward+t(' монет.',' coins.'),next)
  return {stats,next,analysis,cash,pair:steps[0],grid:c.g}
 }
 return [valley,parcel,candy]
}

let reply46
function assistant(){
 const main=root.querySelector('main')
 const titles=[t('Долина','Valley'),t('ПВЗ','Parcels'),t('Конфеты','Candy')],ids=['valley','parcel','candy']
 const read=(id,k)=>{try{return JSON.parse(JSON.parse(localStorage[valleySync.key+'_'+id]||localStorage[valleySync.key+'_'+id+'_backup']||'{}').data[k])}catch{return null}}
 const v=gameState(),p=read('parcel','pvz.empire.v2'),c=read('candy','sweets')
 const mem=recall()
 const advisors=coach(v||{},p,c,t)
 let selected=mem.choice??(p?.phase==='work'?1:0)
 const num=x=>Number.isSafeInteger(x)?x:0
 const facts=[t('В кошельке ','Wallet ')+num(v.cash)+' $',p?t('День ','Day ')+num(p.day)+' · '+num(p.cash)+' ₽':t('Первая смена','First shift'),c?t('Счёт ','Score ')+num(c.score):t('Первый ход','First move')]
 main.innerHTML=`<div class="guide"><button data-tab="0" class="return">‹ ${t('Мои игры','My games')}</button><div class="intro">${face}<div><strong>Grom</strong><div>${t('Игровой помощник','Game assistant')}</div></div></div>
 <div class="salute"></div><div class="choices">${titles.map((x,i)=>'<button data-guide="'+i+'">'+x+'</button>').join('')}</div>
 <div class="asked" hidden></div><section aria-live="polite"><b></b><div class="numbers"></div><p></p><div class="gridTip" hidden></div><button class="action"></button></section>
 <div class="suggest"></div>
 <style>
 .guide .numbers{display:flex;gap:5px;margin-top:12px}
 .guide .numbers div{flex:1;background:#051c45;border-radius:10px;padding:8px 2px;text-align:center;font-size:clamp(12px,3.5vw,16px);font-weight:800;color:#ffdf75;overflow-wrap:anywhere}
 .guide .numbers span{display:block;color:#b7d8fa;font-size:12px;font-weight:600;margin-bottom:4px}
 .guide .gridTip:not([hidden]){display:grid;grid-template-columns:repeat(5,1fr);gap:3px;width:min(100%,184px);margin:0 auto 14px}
 .guide .gridTip i{background:#1d4881;color:#bdd2ff;font:700 13px/25px system-ui;text-align:center;border-radius:6px}
 .guide .gridTip i.mark{background:#40efe6;color:#041533}
 .guide .gridTip i.end{background:#ffdb47;color:#071435}
 .guide .suggest button[aria-pressed=true]{border-color:#42f8f8;color:#42f8f8}
 </style>
 <form><input maxlength="180" autocomplete="off" aria-label="Grom" placeholder="${t('Задай вопрос об игре','Ask about a game')}"><button aria-label="${t('Отправить','Send')}">↑</button></form>
 <small>${t('Подсказки по сохранениям на этом устройстве. Вопросы остаются здесь.','Uses saves on this device. Questions stay on your device.')}</small>
 <details><summary>${t('Память Grom','Grom memory')}</summary><div class="settings"><small></small><button class="forget"></button></div></details></div>`
 const el=q=>main.querySelector(q)
 const topicName={analysis:t('разбор игры','game review'),next:t('следующий шаг','next step'),branch:t('расширение сети','expansion'),cash:t('доход','income'),rank:t('рейтинг','rank'),save:t('сохранения','saves'),friends:t('друзья','friends'),bonus:t('бонус дня','daily gift')}
 function welcome(){
  const m=recall()
  const line=m.choice!=null&&m.topic==='next'?[t('Продолжим в Долине? Я уже нашёл каску.','Back to the Valley? I found my hard hat.'),t('Вернёмся в ПВЗ? Сканер наготове.','Back to Parcels? Scanner ready.'),t('Снова в «Конфеты»? Я присмотрю за парами.','Back to Candy? I’ll look for pairs.')][m.choice]:m.choice!=null? t('В прошлый раз обсуждали','Last time we discussed')+' «'+titles[m.choice]+'» — '+topicName[m.topic]+'.':t('Я Grom. Давай найдём твой следующий ход.','I’m Grom. Let’s find your next move.')
  el('.salute').textContent=greet(m.choice!=null)+' '+line
  el('.settings small').textContent=m.off?t('Память отключена. Игровые сохранения на месте.','Memory is off. Game saves are intact.'):t('Запоминаю последнюю игру и тему на этом устройстве. Текст вопросов не сохраняю.','I remember the last game and topic here, never your question text.')
  el('.forget').textContent=m.off?t('Включить память','Enable memory'):t('Забыть и отключить память','Forget and turn off memory')
 }
 el('.forget').onclick=()=>{
  if(!remember(recall().off?{}:{off:true},true)){el('.settings small').textContent=t('Хранилище недоступно','Storage unavailable');return}
  reply46=null;returning=false;selected=0;el('input').value='';answer();welcome()
 }
 welcome()
 function branch(){
  const cost=[0,36000,64000,94000,155000][p?.n||1]
  if(!cost)return t('Все пять пунктов открыты. Проверь улучшения перед сменой.','All five locations are open. Review upgrades before your shift.')
  const diff=cost-(p?.cash??12500)
  return t('Следующий пункт стоит ','Next branch costs ')+cost+' ₽. '+(diff>0?t('Осталось накопить ','Still needed ')+diff+' ₽. ':'')+t('Открой «Карту» между сменами.','Use the map between shifts.')
 }
 function next(tip){
  if(tip.next)return tip.next
  if(selected===2)return t('Собери две пары конфет в верхнем ряду. Объедини получившиеся леденцы для первого заказа.','Merge two pairs of candies in the top row. Combine the lollipops for the first order.')
  if(p?.task===2||p?.task===5)return branch()
  if(p?.task===1)return t('Найми первого сотрудника в разделе «Персонал» до начала смены.','Hire your first employee under Staff before the shift.')
  return p?.task>=6?t('Все цели выполнены. Попробуй пройти экзамен без ошибок.','All goals complete. Try a flawless exam.'):t('Начни смену. До цели осталось правильных операций — ','Start a shift. Correct operations left for this goal: ')+Math.max(0,10-num(p?.correct))+'.'
 }
 function answer(kind='next',question=''){
  if(!validChoice(selected))selected=0
  let tip
  try{tip=advisors[selected]()}catch{tip={stats:[],next:t('Не удалось прочитать статистику. Открой игру и вернись ко мне после сохранения.','I could not read the stats. Open the game and return after saving.')}}

  let action=['play','parcel','candy'][selected],label=t('Открыть игру','Open game'),text=next(tip)
  const go=(index,name,tip)=>{action=index;label=name;text=tip}
  if(kind==='rank')go(1,t('Рейтинг','Rank'),[t('По очку за постройку, улучшение или этап.','One point per build, upgrade or stage.'),t('Учитываются правильные операции за завершённые смены.','Correct tasks count after completing a shift.'),t('В зачёт идёт лучший счёт за объединения и заказы.','Your best score from merges and orders counts.')][selected])
  if(kind==='save')go(4,t('Профиль','Profile'),t('Прогресс игр хранится раздельно. Для облачного сохранения открывай игры из одного аккаунта Telegram.','Each game saves separately. Use the same Telegram account for cloud saves.'))
  if(kind==='bonus')go(3,t('Магазин','Shop'),t('Бонус дня ускоряет производство в Долине. Забирай его перед игрой — таймер запускается сразу.','Claim the daily Valley production boost just before playing. Its timer starts immediately.'))
  if(kind==='friends')go(2,t('Друзья','Friends'),t('Открой раздел друзей и отправь персональную ссылку.','Open Friends and share your personal link.'))
  if(kind==='branch')text=branch()
  if(kind==='cash'||kind==='analysis')text=tip[kind]||text
  const numbers=el('.numbers'),board=el('.gridTip')
  numbers.replaceChildren();board.replaceChildren()
  for(const [,caption,value] of tip.stats){
   const b=document.createElement('div'),name=document.createElement('span')
   name.textContent=caption;b.append(name,String(value));numbers.append(b)
  }
  board.hidden=!(tip.pair&&['analysis','next','cash'].includes(kind))
  if(!board.hidden)tip.grid.forEach((v,i)=>{
   const cell=document.createElement('i')
   const pos=tip.pair.indexOf(i)
   cell.textContent=pos<0?(v?'•':''):(pos+1)
   cell.className=pos===0?'mark':pos===1?'end':''
   board.append(cell)
  })
  if(kind==='unknown'||kind==='hello')text=(kind==='hello'?t('Привет! ','Hi! '):t('Не понял вопрос. ','I missed that. '))+t('Могу подсказать следующий ход, объяснить рейтинг или посчитать, сколько не хватает на филиал.','I can suggest a move, explain scores or calculate the cost of your next branch.')
  if(question){
   reply46={kind,question,selected}
   if(/арт.?имплант|клиник|стоматол|кондитер|перейти в пвз|город|clinic|town|bakery/i.test(question))go('play',t('В Долину','Valley'),t('После первой отправки открой «База» → «Город». Выбери «К входу». У двери ПВЗ или кондитерской нажми «Играть». Клиника слева от центральной дороги.','After your first shipment, open Base → Town and choose Go there. Use Play at Parcels or Candy. The clinic is west of the main road.'))
   else if(/ремонт|склад|транспорт|repair|storage|vehicle/i.test(question))go('play',t('В Долину','Valley'),t('В «Базе» открой «Транспорт» для управления, «Ремонт» для обслуживания или «Склады» для увеличения вместимости.','In Base, pick Fleet to drive, Service for repairs or Storage to expand capacity.'))
   if(topics.includes(kind))remember({choice:selected,topic:kind})
   el('.salute').hidden=true
  }else el('.salute').hidden=false
  if(kind==='hello')text=greet(false)+' '+[t('Кирку держи наготове. ','Keep your pickaxe handy. '),t('Посылки сами себя не выдадут. ','Parcels won’t deliver themselves. '),t('Я за сладкое. Особенно за удачные пары. ','I have a sweet spot for perfect pairs. ')][selected]+next(tip)
  if(kind==='thanks')text=t('Всегда пожалуйста! Если застрянешь, я рядом.','Any time! I’m here if you get stuck.')
  if(kind==='memory'){
   const m=recall()
   text=m.off?t('Память отключена.','Memory is off.'):m.choice==null?t('Пока ничего не запомнил.','Nothing saved yet.'):t('Последняя тема — ','Last topic — ')+titles[m.choice]+' · '+topicName[m.topic]+'.'
  }
  main.querySelectorAll('[data-guide]').forEach((b,i)=>b.setAttribute('aria-pressed',i===selected))
  if(/зарплат|налог|расход|taxes|payroll/i.test(question))text=t('Смотри отчёт у кассы. Из выручки вычитаются расходы бизнеса. Сравни чистый доход до и после улучшения.','Check the till report. Costs reduce your gross revenue. Compare net income before and after upgrading.')
  if(/звук|музык|sound|music/i.test(question))text=t('В Долине открой шестерёнку. Громкость природы и эффектов можно менять отдельно. При входе в другую игру Долина ставится на паузу.','Open Valley settings to adjust ambience and effects separately. Valley pauses when you enter another game.')
  el('.asked').hidden=!question;el('.asked').textContent=question
  el('section b').textContent=titles[selected]+' · '+facts[selected]
  el('section p').textContent=text
  el('.action').textContent=label
  el('.action').onclick=e=>{e.stopPropagation();if(typeof action==='number'){if(action===1)game=ids[selected];select(action)}else{playingNow(selected);select(0);if(action==='play')$('play').click();else arcade.open(action,en)}}
  const box=el('.suggest');box.replaceChildren()
  for(const [key,name] of [['next',t('Что дальше?','Next step')],['analysis',[t('Что ускорить?','Speed tips'),t('Разбор смены','Shift review'),t('Цепочка ходов','Merge path')][selected]],['cash',t('Доход','Earnings')],...(selected===1?[['branch',t('Новый ПВЗ','Next branch')]]:[]),['rank',t('Как набрать очки?','How to score')]]){
   const b=document.createElement('button');b.textContent=name;b.dataset.tip=key;b.setAttribute('aria-pressed',key===kind);b.onclick=()=>answer(key,name);box.append(b)
  }
 }
 main.querySelectorAll('[data-guide]').forEach((b,i)=>b.onclick=()=>{reply46=null;selected=i;remember({choice:i,topic:'next'});answer();el('.salute').hidden=true})
 el('form').onsubmit=e=>{
  e.preventDefault()
  const input=el('input'),q=input.value.trim()
  if(!q)return
  let [id,kind]=predict(q)
  if(/^(как дела|ты тут|гром|гром ты тут|ты работаешь|привет|hello|hey|hi|how are you|are you there)[!.? ]*$/i.test(q)){kind='hello';id=null}
  if(/пвз|посыл|parcel|pickup|смен[уаые]|shift|экзамен|exam/i.test(q))id='parcel'
  else if(/конфет|сладост|слияни|клетк|candy|merge|board/i.test(q))id='candy'
  else if(/долин|шахт|valley|mine|конвейер/i.test(q))id='valley'
  if(/ошиб|разбор|зач[её]т|ускори|скорост|цепоч|анализ|mistake|review|speed|merge path|analy[sz]|pass the exam/i.test(q))kind='analysis'
  else if(/прибыл|доход|убыт|потерял|выручк|profit|earning|losses/i.test(q))kind='cash'
  if(/^(спасибо|благодарю|thanks|thank you)[!. ]*$/i.test(q))kind='thanks'
  if(/помнишь|запомнил|обсуждали|remember|last topic/i.test(q)){kind='memory';id=null}
  if(kind==='branch')selected=1
  else if(kind==='bonus')selected=0
  else if(id)selected=ids.indexOf(id)
  input.value='';input.blur();answer(kind||(id?'next':'unknown'),q)
  requestAnimationFrame(()=>el('section')?.scrollIntoView({block:'center'}))
 }
 if(reply46){selected=reply46.selected;answer(reply46.kind,reply46.question)}else answer(mem.topic||'next')
}

const clubGames=()=>[t('Золотая долина','Golden Valley'),t('Империя ПВЗ','Parcel Pickup Empire'),t('От конфеты до ракеты','From Candy to Rocket')]
const clubIds=['play','parcel','candy']
let pausedRun46;let member=null,clubBusy=false,clubError='',clubView='goals',gameRun,queue=Promise.resolve(),clubNotice='',season='week'
const clubLevel=()=>1+Math.floor((member?.xp||0)/100)
const clubTitle=()=>[t('Новичок','Rookie'),t('Искатель','Explorer'),t('Мастер','Master'),t('Магнат','Tycoon'),t('Легенда','Legend')][[3,7,15,30].filter(v=>clubLevel()>=v).length]
const clubURL='https://gromshift-valley-ranks.nutmegbeach4.chatgpt.site/v1/club'
async function clubCall(action,params={}){
 const auth=window.Telegram?.WebApp?.initData
 if(!auth)throw Error()
 const ctrl=new AbortController(),tm=setTimeout(()=>ctrl.abort(),8000)
 try{
  const r=await fetch(clubURL,{method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal,body:JSON.stringify({auth,action,...params})})
  if(!r.ok)throw Error()
  return await r.json()
 }finally{clearTimeout(tm)}
}
function updateClub(action='status',params={}){
 if(!perks.enabled)return Promise.resolve()
 queue=queue.then(async()=>{
  try{
   const data=await clubCall(action,params)
   if(!Number.isSafeInteger(data.xp)||!Number.isSafeInteger(data.coins))throw Error()
   const oldLevel=member&&clubLevel();if(member&&data.admin37===undefined){data.admin37=member.admin37;data.events37=member.events37;data.partner=member.partner}if(!data.prizes&&member&&member.week===data.week)data.prizes=member.prizes;member=data;clubError=''
   if(data.prize)clubNotice='+'+data.prize+' G-Coins'+(data.prizeXP?' · +'+data.prizeXP+' XP':'')
   if(oldLevel&&clubLevel()>oldLevel)clubNotice=(data.prize?clubNotice+' · ':'')+t('Новый уровень ','Level up! ')+clubLevel()+' ★'
   if(action==='claim'&&!data.prize)clubNotice=t('Прогресс обновлён','Progress refreshed')
   if(action==='identity')clubNotice=data.badge===params.badge&&data.emblem===params.emblem?t('Стиль сохранён','Style saved'):t('Звание пока закрыто','Title still locked')
   if(action==='frame')clubNotice=data.frame===params.frame?t('Рамка установлена','Frame equipped'):t('Не хватает G-Coins','Not enough G-Coins')
   if(!clubBusy)paintClub()
  }catch{clubError=t('Нет связи с клубом. Попробуй обновить.','Club unavailable. Try refreshing.');if(!clubBusy)paintClub()}
 }).catch(()=>{})
 return queue
}
function trackStart(i){
 if(!perks.enabled)return
 gameRun={i,elapsed:0,prev:performance.now(),day:Math.floor(Date.now()/86400000)}
 updateClub('begin',{game:i})
}
function trackStop(){
 if(!gameRun)return
 gameRun=null
 setTimeout(()=>updateClub(),850)
}
window.addEventListener('arcBegin',e=>{pausedRun46=window.returnValley46?gameRun:null;trackStart(e.detail)})
window.addEventListener('arcEnd',()=>{trackStop();if(window.returnValley46){trackStart(0);if(pausedRun46?.i===0&&gameRun&&pausedRun46.day===gameRun.day)gameRun.elapsed=pausedRun46.elapsed;pausedRun46=null}})
$('play').addEventListener('click',()=>trackStart(0))
new MutationObserver(()=>{if(home.open&&gameRun?.i===0)trackStop()}).observe(home,{attributes:true,attributeFilter:['open']})
setInterval(()=>{
 const run=gameRun,day=Math.floor(Date.now()/86400000)
 if(!run){
  if(member&&day>member.day&&home.open&&!document.hidden&&!clubBusy&&!clubError)updateClub()
  return
 }
 const now=performance.now(),dt=now-run.prev;run.prev=now
 if(document.hidden||portal.paused||run.i===0&&(home.open||document.querySelector('dialog[open]'))||run.i>0&&!arcade.active)return
 if(run.day!==day){trackStart(run.i);return}
 if(run.sent||member?.day===day&&(member.tasks&(1<<run.i)))return
 run.elapsed+=Math.min(dt,1250)
 if(run.elapsed>=31000){
  run.sent=true
  updateClub('finish',{game:run.i}).then(()=>{if(!(member?.tasks&(1<<run.i))){run.sent=false;run.elapsed=20000}})
 }
},1000)
const coin=n=>'<span class="gold"><i>G</i> '+n+'</span>'
function clubBar(){
 if(!member)return t('Клуб GromShift · задания и награды','GromShift Club · quests & rewards')+' ›'
 return '<span>'+t('Клуб · Ур. ','Club · Lv. ')+clubLevel()+'</span><span class="gTrack"><i style="width:'+member.xp%100+'%"></i></span>'+coin(member.coins)+' ›'
}
function clubButton(id,text,disabled=false){return '<button class="clubBtn" data-club="'+id+'" '+(disabled||clubBusy?'disabled':'')+'>'+text+'</button>'}
function honors(d){
 const all=d.awards||[],names=clubGames(),short=en?['Valley','Parcels','Candy']:['Долина','ПВЗ','Конфеты']
 const pair=[[0,1],[1,2],[0,2]][d.day%3]
 const titles={
  first:t('Первый опыт','First XP'),days3:t('Три игровых дня','Three days of play'),days7:t('Семь игровых дней','Seven days of play'),
  xp500:'500 XP',xp1500:'1 500 XP',trio:t('Все три задания за день','Three quests in one day'),
  duo:pair.map(i=>short[i]).join(' + '),sweep:t('Все три задания сегодня','All three quests today'),
  routine:t('Выполняй задания в 3 разных дня','Finish quests on 3 different days'),
  mix:t('По 2 задания в каждой игре','2 quests per game'),sprint:t('Выполни 15 заданий','Finish 15 quests')
 }
 const icons=['◆','▣','✦'],units=en?['Progress','Correct operations','Score']:['Шаги развития','Верные операции','Очки']
 const ready=g=>!g.claimed&&g.value>=g.target
 function card(g){
  const i=g.id.startsWith('record')?Number(g.id[6]):-1
  const title=i>=0?short[i]+' · '+units[i]:titles[g.id]
  const status=g.claimed?'won':ready(g)?'take':''
  const btn=ready(g)?clubButton('claim_'+g.id+'_'+g.period,t('Забрать','Claim')):''
  return '<div class="mission '+status+'"><span class="crest">'+(g.claimed?'✓':icons[i]||'★')+'</span><div><strong>'+title+'</strong><div class="mline"><span class="gTrack"><i style="width:'+100*g.value/g.target+'%"></i></span>'+g.value+'/'+g.target+'</div><div class="prize19">+'+g.xp+' XP · '+coin(g.coins)+'</div></div>'+btn+'</div>'
 }
 const list=all.filter(g=>!g.period),got=list.filter(g=>g.claimed).length
 const medals='<section><h2>'+t('Достижения','Achievements')+' · '+got+'/'+list.length+'</h2><small>'+t('Учитываются и прежние рекорды. Каждая награда выдаётся один раз.','Past records count. Claim each reward once.')+'</small>'+list.sort((a,b)=>Number(ready(b))-Number(ready(a))||Number(a.claimed)-Number(b.claimed)).map(card).join('')+'</section>'
 const group=(ids)=>all.filter(g=>ids.includes(g.id)).map(card).join('')
 const daily=group(['duo','sweep'])
 const weekly='<section><h2>'+t('Задания недели','Weekly quests')+'</h2><small>'+t('Засчитываются задания дня за 30 секунд игры. Сброс в понедельник, 00:00 UTC.','Each 30-second daily quest counts. Resets Monday at 00:00 UTC.')+'</small>'+group(['routine','mix','sprint'])+'<small>'+short.map((n,i)=>n+' '+d['w'+i]).join(' · ')+'</small></section>'
 const xp='<details class="ledger"><summary>'+t('Откуда мой опыт?','My XP breakdown')+'</summary>'+d.breakdown.map((v,i)=>'<div><span>'+(names[i]||t('Задания и награды','Quests and rewards'))+'</span><b>'+v+' XP</b></div>').join('')+'</details>'
 return {daily,weekly,medals,xp,n:list.filter(ready).length}
}

const amounts34=[5,10,15,20,25,30,50,100]
const turn34=n=>-45*Math.max(0,amounts34.indexOf(n))
function wheel34(d){
 const n=d.extra_spin||d.wheel
 const subtitle=n===100?t('Легендарный','Legendary'):n===50?t('Редкий','Rare'):t('Приз','Reward')
 return '<section class="spin34"><h2>'+t('Колесо фортуны','Daily wheel')+'</h2><div class="rotor"><div class="wheel" style="transform:rotate('+turn34(n)+'deg)">'+amounts34.map((v,i)=>'<b style="transform:rotate('+45*i+'deg) translateY(-69px)">'+v+'</b>').join('')+'</div></div>'+
 (n?'<strong role="status">'+subtitle+' · +'+n+' G-Coins</strong>':clubButton('wheel',t('Крутить бесплатно','Free spin')))+
 (d.extra_spin?'<p>'+t('Сегодня','Today')+' · '+d.wheel+' + '+d.extra_spin+' G-Coins</p>':d.wheel&&d.pass?.premium?clubButton('plusSpin',t('✦ Plus · Ещё раз без рекламы','✦ Plus · Spin again without ads')):d.wheel&&d.wheelBlock?clubButton('extraSpin',t('▶ Ещё раз за просмотр рекламы','▶ Watch an ad to spin again')):'')+
 '<small>'+(d.pass?.premium?t('Два вращения без рекламы в день. Сброс в 00:00 UTC.','Two ad-free spins per day. Resets at 00:00 UTC.'):t('Одно бесплатное вращение и одно за полный просмотр в день. Сброс в 00:00 UTC.','One free spin and one for a full ad per day. Resets at 00:00 UTC.'))+'</small><details><summary>'+t('Шансы на выигрыш','Prize odds')+'</summary>'+amounts34.map((v,i)=>'<div>'+coin(v)+' · '+[30,25,18,12,7,5,2.5,0.5][i]+'%</div>').join('')+'</details></section>'
}
const names34=()=>en?['First spark','Miner','Courier','Sweet tooth','Regular','Hat trick','Treasure hunter','All-star','Master','Lucky strike','Season champion','Solar orbit']:['Искра','Шахтёр','Курьер','Сладкоежка','Завсегдатай','Хет-трик','Искатель','Многоборец','Мастер','Джекпот','Чемпион сезона','Солнечная орбита']
const metal34=i=>Math.floor(i/3)
function medal34(i,show){
 return '<span class="seal34 r'+metal34(i)+(show?'':' locked34')+'">'+(show?['ϟ','◆','⬡','✿','☀','Ⅲ','♜','✦','♛','✧','★','◎'][i]:'?')+'</span>'
}
function case34(d,mini=false){
 const m=d.medals
 if(!m)return ''
 const copy=en?['Earn 1 XP','3 Valley points','10 parcel points','100 candy points','Play on 7 days','All 3 quests on 3 days','Open 10 daily chests','All 3 quests on 10 days','Earn 2,500 XP','Spin 100','Claim free level 30','Claim Plus level 10']:['Получи 1 XP','3 очка в Долине','10 очков в ПВЗ','100 очков в Конфетах','Играй 7 дней','Три задания в день трижды','10 дневных сундуков','Три задания в день 10 раз','Набери 2 500 XP','Выиграй 100 на колесе','Забери 30-й уровень','Забери 10-й уровень Plus']
 const title=t('Коллекция','Collection')+' · '+m.filter(Boolean).length+'/12'
 if(mini){
  const ids=m.map((_,i)=>i).reverse().filter(i=>m[i]&&i!==d.showcase)
  if(d.showcase>=0&&m[d.showcase])ids.unshift(d.showcase)
  return '<button class="shelf34" data-club="collection"><b>'+title+' ›</b><span>'+ids.slice(0,3).map(i=>medal34(i,true)).join('')+'</span>'+(ids.length?names34()[ids[0]]:t('Открыть витрину','View showcase'))+'</button>'
 }
 return '<section><h2>'+title+'</h2><p>'+t('Выбери главный значок для профиля.','Pin a badge to your profile.')+'</p>'+[0,1,2,3].map(r=>'<h3>'+(en?['Bronze','Silver','Gold','Legendary']:['Бронза','Серебро','Золото','Легендарные'])[r]+'</h3><div class="squad34">'+[0,1,2].map(j=>{
 const i=3*r+j,secret=!m[i]&&[5,7,9].includes(i),pin=d.showcase===i
 return '<button data-club="pin'+(pin?-1:i)+'" '+(!m[i]||clubBusy?'disabled':'')+' aria-pressed="'+pin+'">'+medal34(i,m[i])+'<b>'+(secret?t('Секрет','Secret'):names34()[i])+'</b><small>'+(secret?t('Скрыто','Hidden'):pin?t('Снять','Unpin'):copy[i])+'</small></button>'
 }).join('')+'</div>').join('')+'</section>'
}
function pass34(d){
 const p=d.pass
 if(!p)return ''
 const date=new Date((p.start+30)*86400000).toLocaleDateString(en?'en-GB':'ru-RU',{month:'short',day:'numeric',timeZone:'UTC'})
 const path=(track,k)=>{
  const locked=k===8&&!p.premium,ready=p.level-p[track]
  return '<div><b>'+(k===4?t('Бесплатно','Free'):'Plus')+'</b><small>'+p[track]+'/30 · '+coin(k)+t('/ур.','/lvl')+'</small>'+(locked?'<button data-tab="3" class="clubBtn">Plus ›</button>':clubButton('pass_'+track,(ready?t('Забрать ','Claim ')+'+'+k*ready:t('Получено','Claimed')+' '+k*p[track]),!ready))+'</div>'
 }
 return '<section class="pass34"><h2>'+t('Сезон ','Season ')+p.number+' · '+p.level+'/30</h2><div class="rail34"><i style="width:'+p.level/30*100+'%"></i></div><p>'+t('Задание дня = 1 уровень. До трёх в день. Забери награды до ','One daily quest = one level. Up to three per day. Claim by ')+date+', 00:00 UTC.</p><div class="paths34">'+path('free',4)+path('plus',8)+'</div><small>'+t('Plus открывает вторую ветку за весь текущий сезон, пока подписка активна. Значки остаются навсегда.','Active Plus unlocks the second track for the current season, including past levels. Badges are permanent.')+'</small><div class="tiers34">'+Array.from({length:30},(_,j)=>{
 const n=j+1
 return '<div class="'+(n<=p.level?'lit34':'')+'"><b>'+n+'</b><span>'+(n<=p.free?'✓ ':'')+coin(4)+(n===30?' ★':'')+'</span><span>'+(n<=p.plus?'✓ ':'')+coin(8)+(n===10?' ◎':'')+'</span></div>'
 }).join('')+'</div><small>'+t('◎ Орбита · Plus 10　★ Чемпион · 30','◎ Orbit · Plus 10　★ Champion · 30')+'</small>'+clubButton('collection',t('Мои значки','My badges'))+'</section>'
}
async function animate34(wheel,initial){
 if(!member?.prize||clubError||!wheel?.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 await wheel.animate([{transform:'rotate('+turn34(initial)+'deg)'},{transform:'rotate('+(1440+turn34(member.prize))+'deg)'}],{duration:2450,easing:'cubic-bezier(.14,.56,.14,1)',fill:'forwards'}).finished.catch(()=>{})
}

function alerts31(){
 const d=member,r=[],f=perks.info
 if(!perks.enabled)return r
 if(d?.events37)r.push(['gifts37',t('Подарки и события','Gifts & events')+' · '+d.events37])
 if(d?.pass&&(d.pass.level>d.pass.free||d.pass.premium&&d.pass.level>d.pass.plus))r.push(['season',t('Забери награды сезона','Claim season rewards')])
 for(const x of d?.prizes||[])r.push(['result'+x.lane,(clubGames()[x.lane]||t('Общий кубок','Overall cup'))+' · +'+x.amount+' G-Coins'])
 if(f?.pending)r.push(['friends',t('Друзья · ×2 на ','Friends · 2× for ')+5*f.pending+t(' мин',' min')])
 if(d?.invitations?.some(x=>!x.claimed&&d.activeFriends>=x.target))r.push(['friends',t('Награда за друзей','Invitation reward')])
 if(d&&(!d.chest&&d.done>=2||!d.weekly&&d.total>=7))r.push(['goals',t('Открой сундук','Open your chest')])
 if(d?.awards?.some(x=>!x.period&&!x.claimed&&x.value>=x.target))r.push(['style',t('Забери награды клуба','Collect club rewards')])
 if(d?.awards?.some(x=>x.period&&!x.claimed&&x.value>=x.target))r.push(['goals',t('Награда за задания','Quest reward')])
 if(f&&!f.claimed)r.push(['gift',t('Доступен бонус дня','Daily gift ready')])
 return r
}
function bell31(){
 const b=root.querySelector('#bell31'),box=root.querySelector('#inbox31'),items=alerts31()
 if(b){
  b.hidden=!perks.enabled
  b.setAttribute('aria-label',t('Уведомления','Notifications')+' · '+items.length)
  b.querySelector('b').textContent=items.length||''
 }
 if(box)box.innerHTML=items.map(([id,msg])=>clubButton(id,msg+' ›')).join('')||'<p>'+t('Пока нет новых наград','No new rewards yet')+'</p>'
}
const skin90=()=>member?.frame||0
const skinNames90=()=>en?['Classic','Gold','Quartz','Ice','Lagoon','Sunset']:['Классика','Золото','Кварц','Лёд','Лагуна','Закат']
const palette90=['','#ffc94a','#ee97ff','#63e9ff','#45edbe','#ff9569']
window.grom90={
 cup(){if(!perks.enabled)throw Error();return clubCall('week',{lane:2})},
 dress(doc,game){
 const i=skin90(),c=palette90[i],style=doc.getElementById('look90')||doc.createElement('style')
 style.id='look90';if(!style.isConnected)doc.head.append(style)
 style.textContent=!c?'':game==='candy'?'#grid,#who{box-shadow:0 0 0 2px '+c+',0 7px 20px #271f5326} body{background:linear-gradient(150deg,'+c+',#e9daff 56%,#fff3cd)}#add{background:'+c+'}':'#panel,.dock,.desk,.hud{outline:2px solid '+c+';outline-offset:-3px}#app .primary{background:linear-gradient(#fff6ba,'+c+')}'
 }
}
function display90(){
 const i=skin90(),color=palette90[i]
 const layout=root.querySelector('.layout')
 if(layout)layout.style.setProperty('--accent90',color||'#56e8f8')
 const skin=document.getElementById('lookValley90')||document.createElement('style')
 if(!skin.isConnected){skin.id='lookValley90';document.head.append(skin)}
 skin.textContent=color?'#mapbtn,#tip,#board45,#ride38{outline:2px solid '+color+';outline-offset:-2px}':''
 let box=root.querySelector('#profile90'),m=member
 if(box){
 let state
 try{state=JSON.parse(localStorage[valleySync.key]||'null')}catch{}
 const read=(n,key)=>{try{return JSON.parse(JSON.parse(localStorage[valleySync.key+'_'+n]||'{}').data[key])}catch{return null}}
 const p=read('parcel','pvz.empire.v2'),c=read('candy','sweets')
 let lines=[state?t('Этап ','Stage ')+(state.phase||0)+t(' · кварталы ',' · districts ')+(state.econ71?.houses||0):'',p?t('ПВЗ ','Stores ')+p.n+'/10 · '+t('День ','Day ')+p.day:'',c?t('Уровень ','Level ')+((c.lvl||0)+1)+t(' · спринт ',' · sprint ')+(c.best90||0):'']
 box.innerHTML='<h2>'+t('Мой прогресс','My progress')+'</h2><small>'+t('На этом устройстве','On this device')+'</small>'+clubGames().map((name,i)=>'<button class="game90" data-action="'+clubIds[i]+'"><span>'+name+'<small>'+esc37(lines[i]||t('Начать','Start'))+'</small></span><b>'+(m?.tasks&(1<<i)?'✓':'›')+'</b></button>').join('')+(m?'<p>'+coin(m.coins)+' · '+t('Игровых дней','Days played')+' '+m.days+'</p>':'')+clubButton('wardrobe',t('Темы трёх игр','Three-game themes'))
 }
 const slot=root.querySelector('#spot90')
 if(slot){
 let a=m?.partner;slot.hidden=!a||m.day>=a.until_day
 if(!slot.hidden)slot.innerHTML='<small>'+t('Реклама · партнёрское задание','Ad · partner quest')+'</small><h2>'+esc37(a.title.slice(3))+'</h2><p>'+t('Выполни задание дня в любой игре.','Complete a daily play quest in any game.')+' · '+coin(a.amount)+'</p><button class="clubNav" data-tab="9">'+t('К подаркам','View rewards')+' ›</button>'
 }
}
function retention90(d){
 if(!d.retention)return ''
 return '<section><h2>'+t('Возвращаемость','Retention')+' · '+d.span+' '+t('дн.','days')+'</h2><p>'+t('Игроки, вернувшиеся в ту же игру через 1 и 7 дней после первого запуска. Только завершённые дни UTC.','Players returning to the same game 1 and 7 days after their first play. Completed UTC days only.')+'</p>'+clubGames().map((v,i)=>'<h3>'+v+'</h3><div class="pair">'+[1,7].map((k,j)=>{let r=d.retention[i+3*j];return tile37(r.cohort?Math.round(r.retained*100/r.cohort)+'%':'—','D'+k+' · '+r.retained+'/'+r.cohort)}).join('')+'</div>').join('')+'</section>'
}
function plus90(d){
 if(!d.history?.length)return ''
 const days=new Map(d.history.map(x=>[x.day,x]))
 return '<section><h2>Plus · '+t('Календарь активности','Activity calendar')+'</h2><p>'+t('30 дней UTC · бирюзовый цвет означает выполненное задание, синий — запуск.','30 UTC days · teal for completed quests, blue for launches.')+'</p>'+clubGames().map((n,i)=>'<b>'+n+'</b><div class="cal90">'+Array.from({length:30},(_,j)=>{let k=d.day-29+j,a=days.get(k);return '<span title="'+date37(k)+'" class="'+(a?.tasks&(1<<i)?'done':a?.starts&(1<<i)?'played':'')+'">'+new Date(k*86400000).getUTCDate()+'</span>'}).join('')+'</div>').join('')+'</section>'
}

function paintClub(){display90();
 const manage=root.querySelector('#manage37')
 if(manage)manage.hidden=!member?.admin37
 const card=root.querySelector('#myID22')
 if(card)card.dataset.theme=member?.plusUntil*1000>Date.now()?String(member.style37||0):''
 bell31()
 const friends=root.querySelector('#friends31')
 if(friends&&member?.invitations){friends.hidden=false
  const n=member.activeFriends
  friends.innerHTML='<h2>'+t('Вернулись в игру','Returning friends')+' · '+n+'</h2><p>'+t('Друг засчитывается, когда выполнит хотя бы одно задание дня в два разных дня по UTC. Подходит любая игра. Каждую награду можно получить один раз.','Friends count after completing a daily quest on two different UTC days in any game. Claim each milestone once.')+'</p>'+member.invitations.map(x=>clubButton('invite'+x.target,(x.claimed?'✓ ':n>=x.target?t('Забрать ','Claim '):'')+Math.min(n,x.target)+'/'+x.target+' · '+coin(x.amount),x.claimed||n<x.target)).join('')+'<p role="status">'+(clubError||clubNotice)+'</p>'
 }

 for(const a of root.querySelectorAll('.avatar:not(.mark22):not(#club .avatar)'))a.dataset.ring=member?.frame||0
 const idCard=root.querySelector('#myID22')
 if(idCard&&member?.titles){idCard.innerHTML=card22(member)+case34(member,true);idCard.classList.toggle('orbit34',member.showcase===11)
  idCard.classList.toggle('crown34',member.showcase===10)
  idCard.classList.toggle('plusID25',member.plusUntil*1000>Date.now())}
 const bar=root.querySelector('#clubBar')
 if(bar)bar.innerHTML=clubBar()
 const resume=root.querySelector('#clubResume')
 if(resume){
  const i=member?.last_game>=0?member.last_game:recall().played
  resume.hidden=!validChoice(i)
  if(!resume.hidden){resume.dataset.action=clubIds[i];resume.textContent='▶ '+t('Продолжить · ','Resume · ')+clubGames()[i]}
 }
 const box=root.querySelector('#club')
 if(!box)return
 const d=member
 if(!d){box.innerHTML='<section><p>'+(perks.enabled?clubError||t('Загружаем профиль…','Loading profile…'):t('Войди через Telegram для участия.','Open from Telegram to join.'))+'</p>'+(clubError?clubButton('refresh','↻ '+t('Обновить','Retry')):'')+'</section>';return}
 let content=''
 const h=d.awards&&d.breakdown?honors(d):null
 const names=clubGames(),count=[1,2,4].filter(x=>d.tasks&x).length
 if(clubView==='season')content=pass34(d)
 else if(clubView==='collection')content=case34(d)
 else if(clubView==='goals'){
  content='<section><h2>'+t('Задания дня','Daily quests')+'</h2><p>'+t('Играй по 30 секунд подряд в каждой игре. За каждую получишь 20 XP и 5 G-Coins.','Play each game for 30 seconds in one session to earn 20 XP and 5 G-Coins per game.')+'</p>'+names.map((name,i)=>'<button class="quest" data-action="'+clubIds[i]+'"><span>'+name+'</span><b>'+((d.tasks&(1<<i))?'✓':t('Играть ›','Play ›'))+'</b></button>').join('')+'<small>'+t('Новый день в 00:00 UTC','Resets at 00:00 UTC')+'</small>'+(h?.daily||'')+'</section>'+(h?.weekly||'')
  content+='<section><h2>'+t('Сундуки','Chests')+'</h2>'+clubButton('chest',(d.chest?'✓ ':Math.min(count,2)+'/2 · ')+t('За день','Daily')+' · '+coin(15),!!d.chest||count<2)+clubButton('weekly',(d.weekly?'✓ ':Math.min(d.total,7)+'/7 · ')+t('За неделю','Weekly')+' · '+coin(60),d.weekly||d.total<7)+'<small>'+t('Собери два задания за день и семь за неделю. Неделя начинается в понедельник UTC.','Complete two tasks today and seven this week. New week on Monday UTC.')+'</small></section>'
  content+=wheel34(d)
  if(d.blocks?.some(Boolean))content='<section class="bonus27"><h2>'+t('Бонусы за просмотр','Video rewards')+'</h2><p>'+t('По желанию. Досмотри ролик до конца. Один бонус на игру в день, сброс в 00:00 UTC.','Optional. Watch the full ad. One reward per game each day, resets at 00:00 UTC.')+'</p>'+[1,2].map(i=>!d.blocks[i]?'':clubButton('ad'+i,'<span>'+names[i]+'</span><b>'+((d.ads&(1<<i))?t('✓ Получено','✓ Claimed'):t('Реклама · +5 G','Watch ad · +5 G'))+'</b>',!!(d.ads&(1<<i)))).join('')+'</section>'+content
 }else if(clubView==='style'){
  const badges=[[d.xp>=1,t('Первый опыт','First XP')],[d.days>=3,t('Три игровых дня','Three days')],[d.days>=7,t('Неделя в игре','Seven days')],[d.xp>=500,t('500 XP','500 XP')],[d.xp>=1500,t('1 500 XP','1,500 XP')],[d.trio,t('Все три игры за день','All three in one day')]]
  content=h?.medals||'<section><h2>'+t('Медали','Medals')+'</h2><div class="medals">'+badges.map(([yes,name])=>'<div class="'+(yes?'won':'')+'"><b>'+(yes?'★':'☆')+'</b>'+name+'</div>').join('')+'</div></section>'
  if(d.titles)content=clubButton('wardrobe',t('Эмблемы, звания и рамки','Emblems, titles and frames'))+content
 }else if(clubView==='wardrobe'){
  content=d.titles?style22(d):''
  content+='<section><h2>'+t('Темы и рамки','Themes and frames')+'</h2><div class="medals">'+[0,30,75,150,90,120].map((cost,i)=>'<div><div class="avatar" data-ring="'+i+'" style="'+sprite(1130,22,90,90)+'"></div><small>'+skinNames90()[i]+'</small>'+clubButton('frame'+i,d.frame===i?'✓':d.owned&(1<<i)?t('Надеть','Equip'):coin(cost),d.frame===i||(!(d.owned&(1<<i))&&cost>d.coins))+'</div>').join('')+'</div><small>'+t('Одна покупка для профиля и трёх игр. Без влияния на очки.','One purchase for your profile and all three games. No score advantage.')+'</small></section>'
 }else{
  content=cup22()
 }
 box.innerHTML='<div class="clubtop">'+clubBar()+'</div><div class="clubsub">'+clubTitle()+' · '+d.xp+' XP · '+(100-d.xp%100)+t(' XP до нового уровня',' XP to level up')+'</div>'+(h?.xp||'')+(d.pass?'<div class="jump34"><button data-club="season" aria-pressed="'+(clubView==='season')+'">'+t('Сезон ','Season ')+d.pass.number+' · '+d.pass.level+'/30</button><button data-club="collection" aria-pressed="'+(clubView==='collection')+'">'+t('Значки','Badges')+' · '+d.medals.filter(Boolean).length+'/12</button></div>':'')+'<div class="choices">'+['goals','cup','style'].map((x,i)=>'<button data-club="'+x+'" aria-pressed="'+(clubView===x)+'">'+[t('Задания','Quests'),t('Турнир','Cup'),t('Награды','Awards')+(h?.n?' • '+h.n:'')][i]+'</button>').join('')+'</div><div class="clubmsg" role="status">'+(clubError||clubNotice)+'</div>'+content+'<details><summary>'+t('Как начисляются баллы','Scoring')+'</summary><p>'+t('За рекорды в Долине, ПВЗ и Конфетах — 10 XP за этап, 2 XP за операцию и 1 XP за 10 очков соответственно. До 1 200 XP на игру. За 10 XP рекордов — 1 G-Coin. Монеты действуют только в клубе.','Records award 10 XP per Valley stage, 2 per Parcel operation and 1 per 10 Candy points, capped at 1,200 XP per game. Every 10 record XP earns one club-only G-Coin.')+'</p></details>'+clubButton('refresh','↻ '+t('Обновить','Refresh'))
 if(clubView==='cup')paintCup()
}
let lane=-1
const badgeNames=()=>en?['Rookie','Prospector','Dispatcher','Confectioner','All-rounder','Strategist','Tycoon','Veteran']:['Новичок','Старатель','Диспетчер','Кондитер','Универсал','Стратег','Магнат','Ветеран']
const symbols=['⚡','💎','📦','🍭','🚀','👑']
function emblem22(d){
 return '<span class="mark22 avatar" data-ring="'+(d.frame||0)+'" data-color="'+(d.emblem||0)+'">'+(symbols[d.emblem]||symbols[0])+'</span>'
}
function card22(d){
 return '<div class="id22">'+emblem22(d)+'<div>'+t('Игрок ','Player ')+d.player+'<b>'+badgeNames()[d.badge||0]+'</b></div></div>'
}
function style22(d){
 const rules=en?['Available now','5 Valley steps','10 correct operations','100 Candy points','All 3 quests in one day','500 XP','1,500 XP','7 days of play']:['Доступно сразу','5 шагов в Долине','10 верных операций','100 очков в Конфетах','3 задания за день','500 XP','1 500 XP','7 игровых дней']
 return '<section class="closet22"><h2>'+t('Мой стиль','My style')+'</h2>'+card22(d)+'<p>'+t('Так тебя видят в турнире. Нажми на эмблему или открытое звание, чтобы сменить его.','This is how you appear in the cup. Tap an emblem or unlocked title to equip it.')+'</p><div class="marks22">'+symbols.map((s,i)=>'<button aria-label="'+(en?['Lightning','Diamond','Parcel','Candy','Rocket','Crown']:['Молния','Алмаз','Посылка','Конфета','Ракета','Корона'])[i]+'" aria-pressed="'+(d.emblem===i)+'" data-club="emblem'+i+'">'+emblem22({emblem:i})+'</button>').join('')+'</div><div class="badges22">'+badgeNames().map((name,i)=>'<button '+(d.titles[i]?'':'disabled ')+'aria-pressed="'+(d.badge===i)+'" data-club="badge'+i+'">'+(d.badge===i?'✓ ':'')+name+'<small>'+rules[i]+'</small></button>').join('')+'</div></section>'
}
function cup22(){
 const friends=season==='circle',overall=lane===-1
 const tabs=(keys,names,current)=>'<div class="choices">'+keys.map((x,i)=>'<button data-club="'+x+'" aria-pressed="'+(current===x)+'">'+names[i]+'</button>').join('')+'</div>'
 return '<section class="league22"><h2>'+t('Турнир недели','Weekly cup')+'</h2>'+tabs(['week','previous','circle'],en?['Now','Last week','Friends']:['Сейчас','Итоги','Друзья'],season)+(friends?'':tabs(['lane-1','lane0','lane1','lane2'],en?['All','Valley','Parcels','Candy']:['Общий','Долина','ПВЗ','Конфеты'],'lane'+lane))+
 (friends?'':'<div class="prizes22">'+(overall?[50,30,15]:[15,10,5]).map((c,i)=>'<div>'+['🥇','🥈','🥉'][i]+' '+coin(c)+'</div>').join('')+'</div><p>'+(overall?t('1 очко за каждое задание дня, до 21 за неделю.','1 point per daily quest, up to 21 per week.'):t('Играй 30 секунд в день. До 7 очков за неделю.','Play 30 seconds daily for up to 7 points per week.'))+' '+t('При равенстве очков приз одинаковый. Забери призы в «Итогах» на следующей неделе до понедельника, 00:00 UTC.','Ties earn equal prizes. Claim under Last week before the following Monday at 00:00 UTC.')+'</p>')+'<div id="cup" aria-live="polite"></div></section>'
}
async function paintCup(){
 const target=root.querySelector('#cup'),mode=season
 target.textContent=t('Загрузка…','Loading…')
 try{
  const {rows,start,players,prize,claimed}=await clubCall(mode,{lane})
  if(!target.isConnected)return
  const mine=rows.find(r=>r.mine),friends=mode==='circle',overall=lane===-1
  const date=n=>new Date(n*86400000).toLocaleDateString(en?'en-GB':'ru-RU',{timeZone:'UTC',day:'numeric',month:'short'})
  target.textContent=friends?t('Круг друзей · XP','Invitation circle · XP'):date(start)+' – '+date(start+6)+' UTC'
  if(!friends){
   let info=mine?'#'+mine.place+' '+t('из ','of ')+(players||rows.length)+' · '+mine.score+'/'+(overall?21:7):mode==='week'?t('Выполни задание, чтобы попасть в зачёт','Complete a quest to enter'):t('Ты не участвовал','You didn’t participate')
   if(mode==='week'&&mine&&mine.place>1)info+=t(' · до лидера ',' · behind leader ')+(rows[0].score-mine.score)
   const note=document.createElement('div');note.className='my22';note.textContent=info;target.append(note)
   if(mode==='previous'&&prize&&mine)target.insertAdjacentHTML('beforeend',clubButton('podium_'+start+'_'+mine.place+'_'+lane,(claimed?t('✓ Получено ','✓ Claimed '):t('Забрать приз ','Claim prize '))+coin(prize),claimed))
   if(mode==='week'&&!mine)target.insertAdjacentHTML('beforeend',overall?clubButton('goals',t('К заданиям','Go to quests')):'<button class="clubBtn" data-action="'+clubIds[lane]+'">'+t('Играть','Play')+'</button>')
  }
  if(!rows.length)target.append(document.createElement('br'),t('Пока нет результатов','No results yet'))
  for(const row of rows){
   const line=document.createElement('div')
   line.className='entry row22'+(row.mine?' mine':'')
   const label=row.mine?t('Ты','You'):t('Игрок ','Player ')+row.player
   line.innerHTML='<span>#'+row.place+'</span>'+emblem22(row)+'<div>'+label+'<small>'+badgeNames()[row.badge||0]+'</small></div><strong>'+row.score+'</strong>'
   target.append(line)
  }
 }catch{target.textContent=t('Не удалось загрузить таблицу','Could not load scores')}
}
const rewardAds=new Map()
async function clubClick(key){
 if(clubBusy)return
 if(key==='gifts37')return select(9)
 if(key==='friends'||key==='gift'){clubNotice='';select(key==='friends'?2:3);return}
 if(key.startsWith('result')){lane=Number(key.slice(6));season='previous';clubView='cup';clubNotice='';select(6);return}
 if(key.startsWith('lane')){lane=Number(key.slice(4));paintClub();return}
 if(['week','circle','previous'].includes(key)){season=key;clubView='cup';select(6);return}
 if(['goals','cup','style','wardrobe','season','collection'].includes(key)){clubNotice='';clubView=key;select(6);return}
 clubBusy=true;clubNotice='';clubError=''
 const wheel=root.querySelector('.wheel')
 try{
  if(key==='plusSpin'){const start=member.wheel;await updateClub('plusSpin',{day:member.day});await animate34(wheel,start)}
  else if(key.startsWith('pass_'))await updateClub('pass',{track:key.split('_')[1],period:member.pass.start})
  else if(key.startsWith('pin'))await updateClub('pin',{pin:Number(key.slice(3))})
  else if(key.startsWith('invite'))await updateClub('inviteGift',{target:Number(key.slice(6))})
  else if(key.startsWith('podium_')){
   const [,period,place,track]=key.split('_')
   await updateClub('podium',{period:Number(period),place:Number(place),lane:Number(track)})
  }else if(key.startsWith('badge')||key.startsWith('emblem')){
   const badge=key.startsWith('badge')?Number(key.slice(5)):member.badge
   const emblem=key.startsWith('emblem')?Number(key.slice(6)):member.emblem
   await updateClub('identity',{emblem,badge})
  }else if(key.startsWith('claim_')){
   const [,id,period]=key.split('_')
   await updateClub('claim',{id,period:Number(period)})
   if(clubError)await updateClub()
  }else if(key==='extraSpin'||key.startsWith('ad')){
   const beforeSpin=member
   const extra=key==='extraSpin',i=extra?0:Number(key.slice(-1)),block=extra?member.wheelBlock:member.blocks[i],day=member.day,first=member.wheel
   if(!block||(extra?(!first||member.extra_spin):member.ads&(1<<i)))return
   if(!window.Adsgram)await loadAdsSDK()
   if(tab!==6||!home.open)return
   portal.ad=true;portal.sync();home.close()
   try{
    if(!rewardAds.has(block))rewardAds.set(block,window.Adsgram.init({blockId:block}))
    const result=await rewardAds.get(block).show()
    if(!result?.done)throw Error('incomplete')
    if(extra)await updateClub('extraSpin',{day});else await updateClub('ad',{game:i})
    if(!clubError&&!member.prize)clubNotice=t('Бонус уже получен','Already claimed')
   }catch{rewardAds.delete(block);clubError=t('Ролик закрыт или недоступен. Бонус не выдан.','Ad closed or unavailable. No reward issued.')}
   finally{
    portal.ad=false;portal.sync();if(!home.open)home.showModal()
    await new Promise(resolve=>setTimeout(resolve,0))
    if(home.open){
     const afterSpin=member,notice=clubNotice
     if(extra&&afterSpin.extra_spin&&afterSpin.prize){member=beforeSpin;clubNotice=''}
     try{select(6)}finally{member=afterSpin;clubNotice=notice}
     if(extra){
      const w=root.querySelector('.wheel')
      w?.scrollIntoView({block:'center'})
      if(member.extra_spin)await animate34(w,first)
     }
    }
   }
  }else if(key.startsWith('frame')){
    let i=Number(key.slice(-1)),cost=[0,30,75,150,90,120][i]
    if(!cost||member.owned&(1<<i)||confirm(skinNames90()[i]+' · '+cost+' G-Coins?'))await updateClub('frame',{frame:i})
  }
  else{
   await updateClub(key==='refresh'?'status':key)
   if(key==='wheel')await animate34(wheel,0)
  }
 }catch{clubError=t('Не удалось получить бонус.','Reward unavailable.')}
 finally{clubBusy=false;paintClub()}
}

const esc37=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const flags37=['🐲','🐺','🦊','🦅','🐯','🦁']
const btn37=(op,label,code='')=>'<button data-op37="'+op+'" data-val="'+esc37(code)+'">'+label+'</button>'
const date37=d=>new Date(d*86400000).toISOString().slice(0,10)
const field37=(name,label,max=20,value='',numeric=false)=>'<label>'+label+'<input name="'+name+'" maxlength="'+max+'" autocomplete="off" '+(numeric?'inputmode="numeric"':'')+' value="'+value+'"></label>'
const tile37=(v,l)=>'<div><strong>'+v+'</strong><small>'+l+'</small></div>'
function clans37(d){
 const m=d.mine,me=d.players.find(x=>x.me),flag=x=>flags37[x.icon]+' '+esc37(x.title)
 let out='<section><small>'+t('Недельный кубок','Weekly cup')+' · '+date37(d.week+7)+' UTC</small>'
 if(m){
  out+='<h2>'+flag(m)+'</h2><div class="nums">'+tile37(m.n+'/20',t('Участники','Members'))+tile37(m.xp,'XP')+tile37(m.score+'/12',t('Задания','Quests'))+'</div><progress max="12" value="'+m.score+'"></progress><p>'+t('Выполните вместе 12 ежедневных заданий, хотя бы по одному в каждой игре. За задание клан получает 10 XP.','Complete 12 daily quests together, at least one per game. Each earns 10 clan XP.')+'</p>'
  out+=clubGames().map((v,j)=>'<div class="row37">'+v+'<b>'+(d.pts.find(x=>x.game===j)?.n||0)+'</b></div>').join('')
  out+=d.claimed?'<p>✓ '+t('Получено','Claimed')+' · 30 G-Coins</p>':me?.score&&m.score>=12&&d.pts.length===3?btn37('claim',t('Забрать','Claim')+' 30 G-Coins',d.week):'<p>'+t('Награда за участие · 30 G-Coins. Забери до сброса в понедельник.','Contributors earn 30 G-Coins. Claim before Monday reset.')+'</p>'
  out+='</section><section><h2>'+t('Команда','Roster')+'</h2>'+d.players.map(x=>'<div class="row37"><span>'+(x.leader?'👑 ':'')+'#'+x.player+(x.me?t(' · Ты',' · You'):'')+'</span><b>'+x.score+'</b></div>'+(m.leader&&!x.me?'<details><summary>'+t('Управление','Manage')+'</summary>'+btn37('transfer',t('Передать лидерство','Transfer leadership'),x.player)+btn37('kick',t('Исключить','Remove'),x.player)+'</details>':'')).join('')
  out+=m.leader&&m.n>1?'<p>'+t('Перед выходом передай лидерство.','Transfer leadership before leaving.')+'</p>':btn37('leave',m.leader?t('Распустить клан','Dissolve clan'):t('Выйти из клана','Leave clan'))
 }else{
  out+='<h2>'+t('Собери команду','Build a team')+'</h2><p>'+t('Вступай бесплатно или создай свой клан. До 20 игроков. Вместе выполняйте задания трёх игр и получайте по 30 G-Coins в неделю.','Join for free or start a clan. Up to 20 members. Finish quests across all games together for 30 G-Coins per week.')+'</p><details><summary>'+t('Создать клан · 500 G-Coins','Start a clan · 500 G-Coins')+'</summary>'+field37('title',t('Название · 3–20 символов','Name · 3–20 characters'))+'<div class="flags">'+flags37.map((v,i)=>'<label><input type="radio" name="icon" value="'+i+'" '+(!i?'checked':'')+'><span>'+v+'</span></label>').join('')+'</div><p>'+t('Баланс','Balance')+' · '+(member?.coins||0)+' G-Coins</p>'+btn37('create',t('Создать за 500 G-Coins','Create for 500 G-Coins'))+'</details>'
 }
 return out+'</section><section><h2>'+t('Кланы недели','Weekly standings')+'</h2>'+field37('search',t('Поиск по названию','Search by name'),20,esc37(d.query||''))+btn37('search',t('Найти','Find'))+d.board.map((v,i)=>'<div class="row37"><span>'+(d.query?'':i+1+'. ')+flag(v)+'<small>'+v.n+'/20 · '+v.score+' '+t('зад.','quests')+'</small></span>'+(!m&&v.n<20?btn37('join',t('Вступить','Join'),v.id):'')+'</div>').join('')+(!d.board.length?'<p>'+t('Кланов не найдено','No clans found')+'</p>':'')+'</section>'
}
function personal37(d){
 const s=d.stats
 return plus90(d)+'<section><small>GromShift · #'+d.player+'</small><h2>'+t('Мои подарки','My rewards')+'</h2>'+d.offers.map(o=>'<p>'+((o.title||'').startsWith('AD:')?t('Реклама · выполни задание дня · ','Ad · complete a daily quest · '):'')+esc37((o.title||'').replace(/^AD:/,'')||t('Подарок от команды','Team gift'))+' · '+date37(o.until_day)+' UTC</p>'+btn37('redeem','+'+o.amount+' G-Coins',o.code)).join('')+field37('code',t('Промокод','Promo code'),24)+btn37('redeem',t('Активировать','Redeem'))+'</section><section><h2>GromShift PLUS</h2>'+(s?'<small>'+t('Мои задания · 30 дней','My quests · 30 days')+'</small><div class="nums">'+['v','p','c'].map((k,i)=>tile37(s[k]||0,clubGames()[i])).join('')+'</div><p>'+t('Дней в игре','Days played')+' · '+s.days+'</p><h2>'+t('Стиль профиля','Profile style')+'</h2>'+(en?['Solar','Polar','Nebula']:['Солнце','Полярное сияние','Туманность']).map((v,i)=>btn37('style',(d.style37===i?'✓ ':'')+[' ☀ ',' ❄ ',' ✦ '][i]+v,i)).join(''):'<p>'+t('Личная статистика за 30 дней, три оформления профиля и второе вращение без рекламы.','30-day personal stats, three profile styles and an ad-free second spin.')+'</p><button data-tab="3">'+t('В магазин','Shop')+' ›</button>')+'</section>'
}
function admin37(d){
 const num=(k,l,v)=>field37(k,l,10,v,true)
 return retention90(d)+'<div class="nums">'+tile37(d.today,t('Сегодня','Today'))+tile37(d.players,t('Игроки','Players'))+tile37(d.teams,t('Кланы','Clans'))+'</div><section><h2>'+t('Аудитория и Stars','Audience & Stars')+'</h2><div class="pair">'+btn37('period','7 '+t('дней','days'),7)+btn37('period','30 '+t('дней','days'),30)+'</div><p class="report">'+esc37(d.stats)+'</p><details><summary>'+t('Источники трафика','Traffic sources')+'</summary><p class="report">'+esc37(d.promo)+'</p></details></section>'+
 '<section><h2>'+t('События и подарки','Events and gifts')+'</h2>'+field37('code',t('Код · A–Z, 0–9, 4–24 знака','Code · A–Z, 0–9, 4–24 chars'),24)+
 '<div class="pair">'+num('amount','G-Coins · 1–500',10)+num('days',t('Дней UTC · 1–30','UTC days · 1–30'),2)+'</div>'+num('cap',t('Лимит активаций','Claim limit'),100)+btn37('promo',t('Создать промокод','Create promo code'))+
 field37('title',t('Текст в уведомлениях','Inbox message'),90)+btn37('event',t('Запустить событие для всех','Launch public event'))+'<p>'+t('Для рекламы заполни текст выше. Награда доступна за задание дня.','Enter sponsor copy above. A daily play quest unlocks the reward.')+'</p>'+btn37('partner',t('Партнёрская акция','Sponsor campaign'))+'</section>'+
 '<section><h2>'+t('Игрок','Player')+'</h2>'+num('player',t('Игровой номер','Player number'),'')+'<p>'+t('Для подарка укажи сумму и срок выше. Ограничения касаются кланов и подарков.','Set gift value and duration above. Restrictions cover clans and rewards.')+'</p>'+btn37('gift',t('Выдать подарок','Give gift'))+btn37('mute',t('Ограничить','Restrict'))+btn37('unmute',t('Снять ограничение','Restore access'))+'</section>'+
 '<section><h2>'+t('Активные предложения','Active offers')+'</h2>'+d.offers.map(x=>'<div class="row37"><span>'+esc37(x.code)+'<small>'+(x.recipient?'#'+x.recipient:esc37(x.title))+' · '+x.amount+' G-Coins · '+x.used+'/'+x.cap+'</small></span>'+btn37('close',t('Закрыть','Close'),x.code)+'</div>').join('')+'<p>'+t('Обращений за 7 дней','Tickets this week')+' · '+d.tickets+'</p><small>'+t('Ответы игрокам в @GromShiftSupportBot','Reply via @GromShiftSupportBot')+'</small><details><summary>'+t('История действий','Activity log')+'</summary>'+d.log.map(l=>'<p>'+new Date(l.at*1000).toISOString().slice(0,16)+' UTC · '+esc37(l.op)+(l.target?' #'+l.target:'')+'</p>').join('')+'</details></section>'
}
let working37=false
async function load37(b){
 const area=root.querySelector('#desk37')
 if(!area||working37)return
 const mode=tab,op=b?.dataset.op37||'',v=b?.dataset.val||'',val=k=>area.querySelector('[name="'+k+'"]')?.value.trim()||''
 const data={op}
 if(mode===8){
  if(op==='create')Object.assign(data,{title:val('title'),icon:Number(area.querySelector(':checked')?.value)})
  if(op==='join')data.team=+v
  if(op==='search')Object.assign(data,{op:'',search:val('search')})
  if(op==='claim')data.week=+v
  if(['transfer','kick'].includes(op))data.player=+v
 }else if(mode===9){
  if(op==='style')data.style=+v
  if(op==='redeem')data.code=v||val('code').toUpperCase()
 }else if(op==='period'){data.op='';data.period=+v}
 else if(op){
  data.code=v||val('code').toUpperCase()
  if(['mute','unmute','gift'].includes(op)){data.player=+val('player');data.code=(b.dataset.key||=crypto.randomUUID().replaceAll('-','').slice(0,16).toUpperCase())}
  if(['gift','promo','event'].includes(op))Object.assign(data,{title:val('title'),amount:+val('amount'),days:+val('days'),cap:op==='gift'?1:+val('cap')})
 }
 if(op==='partner'){
  if(!val('title')||val('title').length>87){root.querySelector('#msg37').textContent=t('Текст от 1 до 87 символов','Use 1 to 87 characters');return}
  Object.assign(data,{op:'event',title:'AD:'+val('title'),amount:+val('amount'),days:+val('days'),cap:+val('cap'),code:val('code').toUpperCase()})
 }
 const msg=root.querySelector('#msg37')
 if(['leave','create','transfer','kick','partner','event','gift','promo','mute','unmute','close'].includes(op)){
  if(b.dataset.confirm!==JSON.stringify(data)){
   b.dataset.confirm=JSON.stringify(data);b.dataset.label||=b.textContent
   b.textContent=t('Подтвердить · ','Confirm · ')+b.dataset.label+(data.player?' #'+data.player:'')+(data.amount?' · '+data.amount+' × '+data.cap:'')
   setTimeout(()=>{b.dataset.confirm='';b.textContent=b.dataset.label},7000);return
  }
  b.dataset.confirm='';b.textContent=b.dataset.label
 }
 working37=true;area.inert=true;msg.textContent=t('Загрузка…','Loading…')
 try{
  if(!member)await updateClub()
  const d=await clubCall(['team37','personal37','admin37'][mode-8],data)
  if(d.ok&&(mode!==10||op==='partner'||op==='close'))await updateClub()
  if(!area.isConnected)return
  d.query=data.search
  msg.textContent=d.ok==null?'':d.ok?t('✓ Готово','✓ Done'):t('Не выполнено. Проверь баланс, условия или повторное использование.','Not applied. Check balance, requirements or prior use.')
  if(d.ok!==false||!area.children.length)area.innerHTML=[clans37,personal37,admin37][mode-8](d)
 }catch{msg.textContent=t('Проверь данные и подключение. Обнови страницу перед повтором.','Check details and connection. Refresh before retrying.')}
 finally{area.inert=false;working37=false;if(area.isConnected)root.querySelector('.scroll').scrollTop=0;else if(tab>=8)load37()}
}

function render(){
 en=document.documentElement.lang.startsWith('en')
 const s=gameState(), user=window.Telegram?.WebApp?.initDataUnsafe?.user
 const playing=!!(s.started||s.level||s.exp||s.phase)
 const phase=Math.max(0,Math.min(100,Number(s.phase)||0)),story=s.exp>=7&&s.shipped>0
 const xp=Number(s.journal?.xp)||0,level=1+Math.floor(xp/100)
 const title=t('Золотая долина','Golden Valley'),labels=en?['Games','Rank','Friends','Shop','Profile']:['Игры','Рейтинг','Друзья','Магазин','Профиль']
 const complete38=phase+(s.civic39?.done||0)+(s.freight38?.events||0)+Object.values(s.frontier?.up||{}).reduce((sum,n)=>sum+Number(n),0)
 const status=story?(complete38>=200?t('Все 200 этапов пройдены','All 200 stages complete'):t('Этап ','Stage ')+(complete38+1)+t(' из 200',' of 200')):playing?t('Уровень ','Level ')+level+' · '+Number(s.cash||0)+' $':t('Начни с первой шахты','Start with your first mine')
 const action=(id,label)=>'<button class="action" data-action="'+id+'">'+label+'</button>'
 const screens=[
 `<h1>${t('Мои игры','My games')}<button hidden id="giftBtn"></button></h1>
 <button id="clubBar" data-club="goals"></button><button id="clubResume" hidden></button>
 ${[11,0].includes(new Date().getMonth())?'<div style="display:flex;align-items:center;justify-content:center;gap:16px;margin:6px 0 12px;padding:9px;background:linear-gradient(90deg,transparent,#113e58,transparent);color:#ffdf87;font-weight:900"><span style="color:#9bf6ff">❄</span>'+t('С Новым годом!','Happy New Year!')+'<span style="color:#9bf6ff">❄</span></div><style>.hero .cover:after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 10px 6px,#ffe47a 2px,transparent 4px) 0 0/30px 15px repeat-x,radial-gradient(circle,#fffc 1px,transparent 2px) 0 0/51px 67px,radial-gradient(circle,#ffff 1px,transparent 2px) 13px 4px/89px 59px}</style>':''}
 <button class="hero" data-action="play"><span class="cover" style="${sprite(650,199,582,308)}"></span>
 <span class="info"><strong>${title}</strong><span class="sub">${status}</span>
 <span class="progress"><i style="width:${story?100*complete38/200:xp%100}%"></i></span>
 <span class="cta"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4Q5 1 8 3L21 11Q23 12 21 13L8 21Q5 23 5 20Z"/></svg>${playing?t('Продолжить','Continue'):t('Играть','Play')}</span></span></button>
 <section hidden id="spot90"></section><h2>${t('Ещё игры','More games')}</h2>
 <div class="cards"><button data-action="parcel"><div style="${sprite(651,814,277,227)}"></div><b>${t('Империя ПВЗ','Parcel Pickup Empire')}</b><strong>▶ ${arcade.started('parcel')?t('Продолжить','Continue'):t('Играть','Play')}</strong></button>
 <button data-action="candy"><div style="${sprite(956,814,275,202)}"></div><b>${t('От конфеты до ракеты','From Candy to Rocket')}</b><strong>▶ ${arcade.started('candy')?t('Продолжить','Continue'):t('Играть','Play')}</strong></button></div>`,
 `<h1>${labels[1]}</h1><button class="clubNav" data-club="week">${t('🏆 Турнир недели','🏆 Weekly cup')} ›</button><section class="rank"><div class="choices">${['valley','parcel','candy'].map((g,i)=>'<button aria-pressed="'+(g===game)+'" data-game="'+g+'">'+[t('Долина','Valley'),t('ПВЗ','Parcels'),t('Конфеты','Candy')][i]+'</button>').join('')}</div><h2>${game==='parcel'?t('Империя ПВЗ','Parcel Pickup Empire'):game==='candy'?t('От конфеты до ракеты','From Candy to Rocket'):t('Золотая долина','Golden Valley')} · ${t('Топ','Top')} 20</h2><p>${game==='parcel'?t('Правильные операции за завершённые смены','Correct tasks in completed shifts'):game==='candy'?t('Лучший счёт за объединения и заказы','Best score for merges and orders'):t('Строительство, улучшения и этапы','Builds, upgrades and stages')}</p><div id="board" aria-live="polite"></div>${action('refresh',t('Обновить','Refresh'))}</section><section ${game==='valley'?'':'hidden'}><h2>${t('Уровень ','Level ')+level}</h2><p>${xp%100} / 100 XP</p>${action('awards',t('Достижения','Achievements'))}</section>`,
 `<h1>${labels[2]}</h1><button class="clubNav sky37" data-tab="8">${t('⚔ Кланы · Кубок недели','⚔ Clans · Weekly cup')} ›</button><button class="clubNav" data-club="circle">${t('Рейтинг друзей','Friends leaderboard')} ›</button><section class="prizes">${icon(2)}<h2>${t('Пригласи друзей','Invite friends')}</h2><div id="timer" hidden></div><div id="gifts"></div></section><section id="friends31" hidden></section>`,
 `<h1>${labels[3]}</h1><section class="prizes"><h2>${t('Бонус дня','Daily gift')}</h2><div id="timer" hidden></div><div id="gifts"></div></section>${perks.enabled?'<section class="prizes market"><div id="purchaseStatus" aria-live="polite"></div><div id="store"></div></section>':''}<section>${icon(3)}<h2>${t('Бонусы и костюмы','Rewards & outfits')}</h2><p>${t('Забирай бесплатные бонусы и открывай костюмы за уровни в «Золотой долине».','Claim free rewards and unlock outfits by leveling up in Golden Valley.')}</p>${action('openExtras',t('Посмотреть','View rewards'))}</section>`,
 `<h1>${labels[4]}</h1><button hidden id="manage37" class="clubNav sky37" data-tab="10">${t('Панель владельца','Owner dashboard')} ›</button><button class="clubNav" data-tab="9">${t('Подарки, промокоды и Plus','Gifts, promo codes & Plus')} ›</button><button id="clubBar" data-club="goals"></button><section id="profile90"></section><button class="clubNav" data-club="wardrobe">${t('Мой стиль','My style')} ›</button><button class="clubNav" data-club="style">${t('Достижения клуба','Club achievements')} ›</button><section><div class="avatar" style="${sprite(1130,22,90,90)}"></div><h2 id="name"></h2><div id="myID22"></div><p id="stats"></p>${action('awards',t('Достижения','Achievements'))}${action('learn',t('Как играть','How to play'))}${action('lang',t('Язык · English','Language · Русский'))}</section><p id="cloud" aria-live="polite"></p>${action("sync","")}`
 ]
 screens[7]='<button class="clubNav" data-tab="0">‹ '+t('Мои игры','Games')+'</button><h1>'+t('Уведомления','Notifications')+'</h1><section id="inbox31"></section>'
 screens[6]='<button class="clubNav" data-tab="0">‹ '+t('Мои игры','Games')+'</button><h1>'+t('Клуб GromShift','GromShift Club')+'</h1><div id="club"></div>'
 if(tab>=8)screens[tab]='<button class="clubNav" data-tab="'+(tab===8?2:4)+'">‹ '+labels[tab===8?2:4]+'</button><h1>'+[t('Кланы','Clans'),t('Мои бонусы','My perks'),t('Управление','Dashboard')][tab-8]+'</h1><div id="msg37" role="status"></div><div id="desk37"></div><button class="clubNav" data-op37="">'+t('Обновить','Refresh')+'</button>'
 if(tab===5)assistant();else root.querySelector('main').innerHTML=screens[tab]
 root.querySelector('nav').innerHTML=labels.map((v,i)=>'<button data-tab="'+i+'" aria-pressed="'+(i===tab)+'">'+icon(i)+v+'</button>').join('')
 if(tab>=8)load37()
 if(tab===0&&returning){
  const note=document.createElement('button')
  note.className='welcomeG';note.dataset.tab='5'
  note.textContent=greet(true)+' '+t('Открыть совет Grom →','Ask Grom →')
  root.querySelector('main h1').after(note)
 }
 paintClub()
 root.querySelector('.profile').ariaLabel=labels[4]
 rewardUI()
 if([2,3,7].includes(tab))perks.rewards();if(tab===7||tab===2||tab===4)updateClub()
 if(tab===3&&perks.enabled){shopNote(message);paintStore();loadShop()}
 if(tab===1)board()
 display90();if(tab===4){
  showCloud()
  root.querySelector('#name').textContent=user?.first_name||t('Игрок','Player')
  root.querySelector('#stats').textContent=$('stats').textContent
 }
 if(user?.photo_url?.startsWith('https://'))for(const av of root.querySelectorAll('.avatar:not(.mark22):not(:has(img))')){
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
 const link='https://t.me/GromShiftGamesBot/games?startapp=gv_'+perks.info.code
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
 mounted=true;notify=cb;returning=recall().choice!=null
 root.innerHTML='<link rel="stylesheet" href="catalog.css?v=release90"><div class="layout"><div class="scroll"><header><div class="brand" role="img" aria-label="GromShift Games" style="'+sprite(659,9,378,113)+'"></div><button class="grom" data-tab="5">'+face+'Grom</button><button hidden id="bell31" data-tab="7"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 11a7 7 0 0 1 14 0v3l2 4H3l2-4zM10 21h4M12 2v2"/></svg><b></b></button><button class="profile avatar"  data-tab="4" style="'+sprite(1130,22,90,90)+'"></button></header><aside></aside><main></main></div><nav></nav></div>'
 home.append(container)
 home.classList.add('hub')
 home.setAttribute('aria-label','GromShift Games')
 home.oncancel=e=>{e.preventDefault();if(tab)select(0)}
 root.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b||b.closest('.guide')&&b.dataset.tab===undefined)return
   if(b.dataset.op37!==undefined)return load37(b)
   if(b.dataset.tab!==undefined){if(b.dataset.tab==='5')returning=false;return select(+b.dataset.tab)}
   if(b.dataset.club)return clubClick(b.dataset.club)
   const id=b.dataset.action
   if(tab===6&&clubIds.includes(id))select(0)
   if(['play','parcel','candy'].includes(id)){returning=false;playingNow(['play','parcel','candy'].indexOf(id))}
   if(b.dataset.game){game=b.dataset.game;render();return}
   if(id==='parcel'||id==='candy')return arcade.open(id,en)
   if(id?.startsWith('plus'))return plusClick(id)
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
 if(perks.enabled)updateClub()
 if(boot.isConnected)home.appendChild(boot)
 ready=true
 const campaign=/^gs_(ig|tt|yt|tg|threads|share)_(valley|parcel|candy)$/.exec(window.Telegram?.WebApp?.initDataUnsafe?.start_param||'')
 if(campaign&&perks.enabled){
  const launch=()=>{
   if(!home.open||tab!==0||arcade.active)return
   const key=campaign[2]==='valley'?'play':campaign[2]
   root.querySelector('button[data-action="'+key+'"]:not(#clubResume)')?.click()
  }
  const obs=new MutationObserver(()=>{if(!boot.isConnected){obs.disconnect();launch()}})
  if(boot.isConnected)obs.observe(home,{childList:true});else launch()
 }
}
window.hub={init,refresh(){if(mounted)render()},nested:()=>tab!==0,back(){if(tab){select(0);return true}return false}}
})()
