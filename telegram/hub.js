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
 try{return JSON.parse(localStorage.gromShiftTelegram23||localStorage.gromShiftTelegram23_backup||'{}')}catch{return {}}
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
 `<h1>${t('Мои игры','My games')}</h1>
 <button class="hero" data-action="play"><span class="cover" style="${sprite(650,199,582,308)}"></span>
 <span class="info"><strong>${title}</strong><span class="sub">${status}</span>
 <span class="progress"><i style="width:${story?phase:xp%100}%"></i></span>
 <span class="cta"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 4Q5 1 8 3L21 11Q23 12 21 13L8 21Q5 23 5 20Z"/></svg>${playing?t('Продолжить','Continue'):t('Играть','Play')}</span></span></button>
 <h2>${t('Скоро','Coming soon')}</h2>
 <div class="cards"><article><div style="${sprite(651,814,277,227)}"></div><b>${t('Империя ПВЗ','Parcel Pickup Empire')}</b></article>
 <article><div style="${sprite(956,814,275,202)}"></div><b>${t('От конфеты до ракеты','From Candy to Rocket')}</b></article></div>`,
 `<h1>${labels[1]}</h1><section>${icon(1)}<h2>${t('Мой результат','My stats')}</h2><p>${title}</p><strong>${t('Уровень ','Level ')+level}</strong><p>${xp%100} / 100 XP</p>${action('awards',t('Достижения','Achievements'))}</section><p>${t('Общий рейтинг появится позже.','Global leaderboard coming soon.')}</p>`,
 `<h1>${labels[2]}</h1><section>${icon(2)}<h2>${t('Пригласи друзей','Invite friends')}</h2><p>${t('Отправь ссылку на «Золотую долину». Каждый начнёт со своей шахты.','Share Golden Valley. Everyone starts with their own mine.')}</p>${action('share',t('Поделиться игрой','Share game'))}<div id="copy"></div></section>`,
 `<h1>${labels[3]}</h1><section>${icon(3)}<h2>${t('Бонусы и костюмы','Rewards & outfits')}</h2><p>${t('Забирай бесплатные бонусы и открывай костюмы за уровни в «Золотой долине».','Claim free rewards and unlock outfits by leveling up in Golden Valley.')}</p>${action('openExtras',t('Посмотреть','View rewards'))}</section>`,
 `<h1>${labels[4]}</h1><section><div class="avatar" style="${sprite(1130,22,90,90)}"></div><h2 id="name"></h2><p id="stats"></p>${action('awards',t('Достижения','Achievements'))}${action('learn',t('Как играть','How to play'))}${action('lang','Русский / English')}</section><p>${t('Прогресс хранится на этом устройстве.','Progress is saved on this device.')}</p>`
 ]
 root.querySelector('main').innerHTML=screens[tab]
 root.querySelector('nav').innerHTML=labels.map((v,i)=>'<button data-tab="'+i+'" aria-pressed="'+(i===tab)+'">'+icon(i)+v+'</button>').join('')
 root.querySelector('.profile').ariaLabel=labels[4]
 if(tab===4){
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
async function share(){
 const link=new URL('./',location.href).href
 const url='https://t.me/share/url?url='+encodeURIComponent(link)+'&text='+encodeURIComponent(t('Сыграем в «Золотую долину»?','Play Golden Valley!'))
 try{
  if(window.portal.status==='telegram'&&Telegram.WebApp.isVersionAtLeast('6.1'))return Telegram.WebApp.openTelegramLink(url)
  if(navigator.share)return await navigator.share({title:'GromShift Games',url:link})
  await navigator.clipboard.writeText(link)
  root.querySelector('#copy').textContent=t('Ссылка скопирована','Link copied')
 }catch(e){if(e.name!=='AbortError'&&root.querySelector('#copy'))root.querySelector('#copy').textContent=link}
}
function init(cb){
 if(mounted)return
 mounted=true;notify=cb
 root.innerHTML='<link rel="stylesheet" href="catalog.css"><div class="layout"><div class="scroll"><header><div class="brand" role="img" aria-label="GromShift Games" style="'+sprite(659,9,378,113)+'"></div><button class="profile avatar" data-tab="4" style="'+sprite(1130,22,90,90)+'"></button></header><aside></aside><main></main></div><nav></nav></div>'
 home.append(container)
 home.classList.add('hub')
 home.setAttribute('aria-label','GromShift Games')
 home.oncancel=e=>{e.preventDefault();if(tab)select(0)}
 root.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return
   if(b.dataset.tab!==undefined)return select(+b.dataset.tab)
   const id=b.dataset.action
   if(id==='share')return share()
   $(id)?.click()
 })
 new MutationObserver(()=>{if(home.open)select(0)}).observe(home,{attributes:true,attributeFilter:['open']})
 render()
 if(boot.isConnected)home.appendChild(boot)
 ready=true
}
window.hub={init,refresh(){if(mounted)render()},nested:()=>tab!==0,back(){if(tab){select(0);return true}return false}}
})()
