// Extra activities use the same wallet, shift ledger and save slot as the main game.
const life=(()=>{
const tile=(a,icon,label,sub='')=>'<button class="lifeTile" data-act="'+a+'">'+ico(icon)+'<span>'+label+(sub?'<small>'+sub+'</small>':'')+'</span></button>';
const back=()=>btn('life','К персонажу','linkbtn');
const note=t=>'<div class="tip">'+t+'</div>';
const pace=(n)=>'<div class="gauge"><i style="width:'+n+'%"></i></div>';
const funds=()=>row('Личные деньги',money(profile(s).wallet));
const limit=(action,label,disabled=false)=>'<button class="modalbtn small" data-act="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const slotAt={1:'incident',4:'audit',7:'talk',10:'late'};

const jobs=['Закрыть смену','Сверить весь склад без ошибок','Решить вопрос покупателя'];
const dailyKeys=['shift','audit','talk'];
const extraVenues=[3,4];
const hasItem=k=>profile(s).owned.includes(k);
function sprite(id,size=2.4){
 const el=$(id);if(!el)return;
 const c=el.getContext('2d');c.clearRect(0,0,el.width,el.height);
 motion.person(c,el.width/2,el.height-7,size,0,0,0,false,false,1)
}
function idle(){
 const l=profile(s);
 $('quest').insertAdjacentHTML('beforeend','<button id="avatar" class="mission" data-act="life" aria-label="Мой персонаж"><canvas id="minihero" width="56" height="68"></canvas><span>'+ranks[s.level||0]+'<small>Энергия · '+l.energy+'</small></span></button>');
 sprite('minihero',1.58)
}
function badge(){
 const l=profile(s);
 return '<div class="heroCard"><canvas width="90" height="102" id="portrait"></canvas><div><small>День '+s.day+' · '+venues[l.site][0]+'</small><h2>'+ranks[s.level||0]+'</h2><b>'+money(l.wallet)+' · энергия '+l.energy+'%</b>'+pace(l.energy)+'</div></div>'
}
function home(){
 const l=profile(s),d=challenge(s);
 openPanel('life','team','Мой персонаж',badge()+'<div class="lifeGrid">'+
 tile('living','store','После смены',l.owned.includes('home')?'Своя квартира':'Еда и отдых')+
 tile('look','team','Гардероб','Одежда и волосы')+
 tile('decor','up','Интерьер',l.decor.length+' из 3 мест')+
 tile('sites','map','Помещение',venues[l.site][0])+
 tile('daily','cup','Задачи дня',dailyKeys.filter(k=>d.completed.includes(k)).length+' / 3')+
 tile('league','star','Турнир','Скорость сборки')+
 tile('events','box','Практикум','Склад и ЧП')+
 tile('reviews','clip','Отзывы','Жалоб · '+l.complaints)+
 '</div>'+btn('career','Карьера и повышения','plain')+(!window.ygBuild&&s.phase==='idle'?btn('passes','Тарифы · демо','linkbtn'):''));
 sprite('portrait')
}
function living(){
 const l=profile(s),lock=s.phase!=='idle';
 const view='<div class="property '+(hasItem('home')?'owner':'')+'"><div class="house"></div>'+(hasItem('car')?'<div class="mycar"></div>':'')+'<b>'+(hasItem('home')?'Своя квартира':'Съёмная комната')+'</b></div>';
 openPanel('living','store','После смены',badge()+view+(lock?note('Покупки и отдых доступны между сменами.'):'')+
 entry('sun','Обед','+25 энергии',limit('consume:meal','120 ₽',lock||l.energy===100||l.wallet<120))+
 entry('sun','Прогулка','+15 энергии один раз в день',limit('consume:walk',l.breakDay===s.day?'Готово':'Отдохнуть',lock||l.breakDay===s.day||l.energy===100))+
 entry('store','Квартира','Восстановление за ночь до 36 единиц вместо 10.',hasItem('home')?ico('check'):limit('consume:home','26 000 ₽',lock||l.wallet<26000))+
 entry('map','Автомобиль','Экономит 9 энергии за смену.',hasItem('car')?ico('check'):limit('consume:car','14 000 ₽',lock||l.wallet<14000))+
 '<span class="detail">При энергии ниже 35% поток падает на 9 заказов. Личный доход уже включён в расходы пункта на персонал.</span>'+back());sprite('portrait')
}
function consume(k){
 const l=profile(s),cost=({home:26000,car:14000,walk:0,meal:120})[k];
 if(s.phase!=='idle'||cost==null||l.wallet<cost||hasItem(k))return;
 if(k==='meal'||k==='walk'){
  if(l.energy===100||k==='walk'&&l.breakDay===s.day)return;
  if(k==='walk')l.breakDay=s.day;energy(s,k==='walk'?15:25)
 }else l.owned.push(k);
 l.wallet-=cost;save();render();living()
}
function look(){
 const l=profile(s);
 openPanel('look','team','Гардероб',badge()+'<h3>Форма</h3><div class="chips">'+['Фиолет','Мята','Коралл','Индиго'].map((name,i)=>btn('coat:'+i,name,l.coat===i?'small':'plain small')).join('')+'</div><h3>Цвет волос</h3><div class="chips">'+['Каштан','Чёрный','Рыжий','Русый'].map((name,i)=>btn('hair:'+i,name,l.hair===i?'small':'plain small')).join('')+'</div>'+btn('hat',l.hat?'Снять кепку':'Надеть кепку','plain')+back());sprite('portrait')
}
function daily(){
 const l=profile(s),d=challenge(s),done=dailyKeys.every(k=>d.completed.includes(k));
 openPanel('daily','cup','Задачи дня',funds()+jobs.map((name,i)=>row(name,d.completed.includes(dailyKeys[i])?'✓':'—')).join('')+limit('dailyPay',d.claimed?'Награда получена':'Забрать 750 ₽',!done||d.claimed)+
 '<small class="detail">Обновляются в полночь по времени устройства. Засчитываются задания основной смены.</small><h3>Достижения · '+l.stars.length+'</h3>'+
 (l.stars.length?l.stars.map(star=>row(star,ico('cup'))).join(''):note('Закрой первую смену, чтобы заработать награду.'))+back())
}
function reviews(){
 const l=profile(s);
 openPanel('reviews','star','Отзывы и жалобы',row('Оценка сети',rating(s.rating))+row('Жалобы за всё время',l.complaints)+(l.reviews.map(([day,n,what])=>'<div class="review"><b>День '+day+' · '+'★'.repeat(n)+'</b><p>'+what+'</p></div>').join('')||note('Отзывы появятся после общения с клиентом в основной смене.'))+back())
}
function sites(){
 const l=profile(s);
 openPanel('sites','map','Выбери помещение',row('Касса',money(s.cash))+note('Переезд головного пункта. Цена на кнопке оплачивается один раз. Высокая оценка помогает вернуть покупателей от конкурента.')+
 venues.map(([name,cost,rent,flow,loss,desc],i)=>{
  const own=l.sites.includes(i),locked=extraVenues.includes(i)&&!l.flags.includes('places');
  return entry('store',name,desc+' Аренда '+money(1350+rent)+' за смену. Поток +'+flow+', отток до '+loss+'.',i===l.site?ico('check'):locked?btn('passes','Демо','plain small'):limit('move:'+i,own?'Выбрать':money(cost),s.phase!=='idle'||!own&&s.cash<cost))
 }).join('')+btn('map','К сети филиалов','plain')+back())
}
const furniture=['Кресло','Растение','Столик'];
const positions=[[8,47],[89,48],[32,86]];
function roomDecor(){
 const l=profile(s);
 return (hasItem('paint')?'<i class="painted"></i>':'')+l.decor.map(([id,place])=>'<i class="prop prop'+id+'" style="left:'+positions[place][0]+'%;top:'+positions[place][1]+'%"></i>').join('')
}
let placing=0;
function decor(){
 const l=profile(s),locked=s.phase!=='idle';
 openPanel('decor','up','Ремонт и мебель',row('Касса',money(s.cash))+'<div class="design">'+roomDecor()+positions.map(([x,y],i)=>'<button class="spot" style="left:'+x+'%;top:'+y+'%" data-act="place:'+i+'" '+(locked?'disabled':'')+'>'+ (i+1)+'</button>').join('')+'</div>'+
 '<div class="chips">'+furniture.map((v,i)=>btn('furn:'+i,v+(l.decor.some(([id])=>id===i)?' ✓':''),placing===i?'small':'plain small')).join('')+'</div>'+
 note(locked?'Менять зал можно между сменами.':'Выбери предмет и нажми номер места. Новый предмет стоит 650 ₽ и даёт один заказ за смену. Перестановка бесплатна.')+
 limit('paint',hasItem('paint')?'Ремонт выполнен':'Ремонт · 2 100 ₽ · +4 заказа',locked||hasItem('paint')||s.cash<2100)+back())
}
function place(index){
 const l=profile(s),old=l.decor.find(([id])=>id===placing),other=l.decor.find(([,slot])=>slot===index);
 if(s.phase!=='idle'||!positions[index])return;
 if(!old&&other)return toast('Сначала переставь предмет с этого места');
 if(!old&&s.cash<650)return toast('В кассе не хватает денег');
 if(!old){s.cash-=650;l.decor.push([placing,index])}
 else {if(other)other[1]=old[1];old[1]=index}
 save();render();decor()
}
function staff(){
 const l=profile(s);
 return ['helper','manager','lawyer'].filter(k=>has(s,k)).map(k=>entry('team',shop[k][0]+' · усталость '+(l.wear[k]||0)+'%','При 70% теряет 4 заказа. При 100% увольняется.',limit('relief:'+k,'Выходной · 350 ₽',s.phase!=='idle'||!l.wear[k]||s.cash<350))).join('')
}
function passes(){
 const l=profile(s);
 openPanel('passes','coin','Тарифы · демо',note('Тест без оплаты и продлений. Тарифы можно отключить здесь же.')+
 [['ads','Без рекламы · 199 ₽','Скрывает тестовый баннер после смены.'],['plus','Премиум · 299 ₽/мес.','Открывает подробный прогноз дохода в финансах и убирает баннер.'],['places','Новые районы · 149 ₽','Открывает помещения у вокзала и на набережной.']].map(([k,name,desc])=>entry('star',name,desc,btn('pass:'+k,l.flags.includes(k)?'Отключить':'Проба','small plain'))).join('')+entry('clip','Для ПВЗ · 1 990 ₽/мес.','Проверки сотрудников и журнал навыков.',btn('office','Кабинет','small'))+back())
}
function forecast(){
 const l=profile(s);if(!l.flags.includes('plus'))return '';
 const f=fixed(s),v=venues[l.site],units=network79.terms(s).orders+94+9+(s.exam?6:0)+Math.floor((s.rating-450)/5)+14*has(s,'helper')+8*has(s,'shelves')+v[3]-Math.max(0,v[4]-Math.floor((s.rating-450)/10))+l.decor.length+(hasItem('paint')?4:0)-(l.energy<35?9:0)-Object.keys(l.wear).filter(k=>l.wear[k]>=70&&has(s,k)).length*4;
 const before=(units-8)*(1215*.04+1.7)+f.branches;
 return note('Прогноз премиум · около '+units+' покупок, результат '+signed(Math.round(before*.955-f.rent-f.pay-f.other-Math.min(s.due||0,1100)))+'. Без ошибок и случайных событий.')
}
let session;
function events(){
 session=null;
 openPanel('events','box','Практикум',note('Тренируйся без потерь для кассы. В обычной смене те же решения влияют на доход и отзывы.')+
 btn('practice:audit','Инвентаризация')+btn('practice:late','200 товаров перед закрытием')+
 btn('talk','Диалоги с покупателями','plain')+incidents.map(([name],i)=>btn('practice:'+i,name,'plain small')).join('')+back())
}
function sideNeeded(){
 const f=s.shift,id=slotAt[s.step];
 return f&&!f.exam&&f.side&&id&&!f.side[id]?id:null
}
function arrive(){
 const id=sideNeeded();
 if(!id)return station();
 s.shift.entered=-1;save();
 session={id,f:s.shift};
 if(id==='incident')return eventView(s.shift.incident);
 if(id==='talk')return dialogue.open((s.day-1)%9,true);
 if(!s.shift.inventory||s.shift.inventory.late!==(id==='late'))s.shift.inventory=stockTask(id==='late');
 session.task=s.shift.inventory;save();inventory()
}
function resume(){
 closePanel();
 if(session?.f===s.shift&&s.shift){if(session.id==="late"){s.shift.entered=-1;render()}else{s.shift.entered=s.step;save();station()}}
 else events()
}
function closeTask(ok,amount,rep,label){
 const active=session?.f&&session.f===s.shift;
 if(active){sideResult(s,session.id,ok,amount,rep,label);save()}
 tone(ok?'ok':'bad');
 openPanel('sideDone',ok?'check':'clip',ok?'Готово':'Разбор операции',
 '<div class="notice '+(ok?'right':'wrong')+'">'+label+'</div>'+
 (active?row('К расчёту смены',signed(amount))+row('Оценка',signedRep(rep)):'<span class="detail">Тренировка · касса не меняется.</span>')+
 btn('resumeSide',active?'Продолжить смену':'К практикуму'))
}
function signedRep(r){return (r>0?'+':'')+(r/100).toFixed(2).replace('.',',')}
function delegate(){
 if(!session?.f||session.f!==s.shift||sideNeeded()!==session.id)return;
 closeTask(false,-240,0,'Сменщик завершил задание. Доплата за подмену.')
}
const skip=()=>session?.f?btn('delegate','Передать сменщику · 240 ₽','linkbtn'):btn('events','К практикуму','linkbtn');
function eventView(i){
 session.index=i;
 const [title,question,yes,no]=incidents[i];
 openPanel('event','sun',title,'<div class="sceneStrip scene'+i+'"></div><p>'+question+'</p>'+shuffle([btn('resolve:1',yes,'plain'),btn('resolve:0',no,'plain')]).join('')+skip())
}
function inventory(){
 const task=session.task,{boxes,late,minutes}=task,n=boxes.filter(b=>b.result!==null).length;
 const finish=n===boxes.length,fast=!!session.f&&has(s,'helper');
 const bar=late?row('20:30 · '+n*20+' / 200 товаров',minutes>30?'Задержка '+(minutes-30)+' мин':(30-minutes)+' мин')+(n?'':note('Курьер привёз 10 коробов по 20 товаров. До закрытия 30 игровых минут. На проверку короба уходит '+(fast?'2 минуты с помощником.':'3 минуты.')+' Ошибка добавляет ещё 3 минуты.')):row('Сверено ячеек',n+' / '+boxes.length);
 const grid=boxes.map((box,i)=>'<button class="slot '+(box.result===null?'':box.result?'verified':'mismatch')+'" data-act="box:'+i+'" '+(box.result===null?'':'disabled')+'>'+ico(box.result?'check':'box')+box.label+'</button>').join('');
 openPanel('inventory','box',late?'Поздняя поставка':'Инвентаризация',bar+pace(n/boxes.length*100)+'<div class="shelfgrid">'+grid+'</div>'+
 (n?note(task.status):'')+(finish?btn('stockEnd','Сдать отчёт'):'<p class="detail">Выбери '+(late?'короб':'ячейку')+' и сравни фактический штрихкод с накладной.</p>'+skip()))
}
function inspectBox(index){
 const task=session.task,box=task.boxes[index];
 if(!box||box.result!==null)return;
 session.index=index;const empty=box.actual===null;
 openPanel('scanbox','box',box.label,row('ШК в накладной',box.code)+
 '<div class="tray"><button id="parcel" '+(empty?'disabled':'')+'>'+ (empty?'Пусто':ico('box')+'<b>'+box.actual+'</b>')+'</button><button id="beam" '+(empty?'disabled':'')+'>Сканер</button></div>'+
 '<p id="scanned" class="detail" aria-live="polite">'+(empty?'В ячейке нет посылки.':'Перетащи коробку на сканер или нажми на неё.')+'</p>'+
 '<div id="verdict" '+(empty?'':'hidden')+'>'+btn('verdict:ok','Принять')+btn('verdict:swap','Другой ШК','plain')+(!task.late?btn('verdict:missing','Недостача','plain'):'')+'</div>'+btn('inventory','Назад','linkbtn'));
 if(empty)return;
 const el=$('parcel'),target=$('beam');let pt=null,done=false;
 const scan=()=>{
  if(done)return;done=true;sound.fx('scan');target.classList.add('laser');
  $('scanned').textContent='Считан ШК '+box.actual;$('verdict').hidden=false;
  el.style.transform='translateX('+(target.offsetLeft-el.offsetLeft)+'px) scale(.72)'
 };
 el.onpointerdown=e=>{pt=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(pt&&!done)el.style.transform='translate('+(e.clientX-pt[0])+'px,'+(e.clientY-pt[1])+'px)'};
 el.onpointercancel=()=>{pt=null;if(!done)el.style.transform=''};
 el.onpointerup=e=>{
  if(!pt||done)return;const b=target.getBoundingClientRect();
  if(Math.hypot(e.clientX-pt[0],e.clientY-pt[1])<10||e.clientX>=b.left-20&&e.clientX<=b.right+20&&e.clientY>=b.top-20&&e.clientY<=b.bottom+20)scan();else el.style.transform='';
  pt=null
 };
 el.onclick=e=>{if(!e.detail)scan()};target.onclick=scan
}
function verdict(choice){
 const task=session.task,box=task.boxes[session.index];
 if(!inspect(task,session.index,choice,!!session.f&&has(s,'helper')))return;
 task.status=box.label+' · '+(box.result?'Верно. ':'Ошибка. ')+(box.actual===null?'Нужна отметка о недостаче.':box.code===box.actual?'Коды совпадают.':'ШК различаются, нужна сверка.');
 sound.fx('parcel');save();inventory();const el=$('panel').querySelector('.slot:not([disabled])')||$('panel').querySelector('[data-act=stockEnd]');el?.scrollIntoView({block:'nearest'})
}
function stockEnd(){
 const task=session.task;if(task.boxes.some(b=>b.result===null))return;
 const ok=!task.error;
 const late=Math.max(0,task.minutes-30);
 const delta=(ok?(task.late?430:240):-task.error*180)-late*20;
 closeTask(ok,delta,ok?1:-1,(task.late?'Сверены 10 коробов · 200 товаров. ':'Сверено 6 ячеек. ')+'Ошибок — '+task.error+'. '+(late?'Переработка '+late+' мин. ':'')+(ok?'Расхождения отмечены.':'Проверь отчёт со старшим.'))
}
function talkDone(ok,label){
 if(session?.id!=='talk'||session.f!==s.shift)return;
 closeTask(ok,ok?280:-460,ok?3:-6,label.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'))
}
function handle(a,k){
 const l=profile(s);
 switch(a){
 case 'life':home();break;
 case 'living':living();break;
 case 'consume':consume(k);break;
 case 'look':look();break;
 case 'coat':case 'hair':case 'hat':
  if(a==='hat')l.hat=!l.hat;else l[a]=+k;
  save();render();look();break;
 case 'daily':daily();break;
 case 'dailyPay':{
  const d=challenge(s);if(!d.claimed&&dailyKeys.every(v=>d.completed.includes(v))){l.wallet+=750;d.claimed=true;save();tone('win')}daily();break}
 case 'reviews':reviews();break;
 case 'sites':sites();break;
 case 'move':{
  const i=+k;if(!venues[i]||s.phase!=='idle'||extraVenues.includes(i)&&!l.flags.includes('places'))break;
  if(!l.sites.includes(i)){if(s.cash<venues[i][1])break;s.cash-=venues[i][1];l.sites.push(i)}
  l.site=i;save();render();sites();break}
 case 'decor':decor();break;
 case 'furn':placing=+k;decor();break;
 case 'place':place(+k);break;
 case 'paint':if(s.phase==='idle'&&!hasItem('paint')&&s.cash>=2100){l.owned.push('paint');s.cash-=2100;save();render();decor()}break;
 case 'relief':if(s.phase==='idle'&&l.wear[k]&&has(s,k)&&s.cash>=350){s.cash-=350;l.wear[k]=Math.max(0,l.wear[k]-60);save();render();showShop('team')}break;
 case 'passes':passes();break;
 case 'pass':
  if(l.flags.includes(k)){l.flags=l.flags.filter(x=>x!==k);if(k==='places'&&extraVenues.includes(l.site))l.site=0}
  else l.flags.push(k);save();render();passes();break;
 case 'events':events();break;
 case 'practice':
  session={id:k};
  if(k==='audit'||k==='late'){session.task=stockTask(k==='late');inventory()}else eventView(+k);
  break;
 case 'resolve':{
  const v=incidents[session.index],ok=k==='1';
  closeTask(ok,v[ok?5:6],ok?1:-3,ok?v[4]:'Нарушение. Правильное действие — '+v[2].toLowerCase()+'.');break}
 case 'inventory':inventory();break;
 case 'box':inspectBox(+k);break;
 case 'verdict':verdict(k);break;
 case 'stockEnd':stockEnd();break;
 case 'resumeSide':resume();break;
 case 'delegate':delegate();break;
 case 'league':league.open();break;
 default:return false
 }
 return true
}
function accounts(f){
 return (f.tax!=null?row('Игровой налог · 4,5%',signed(-f.tax))+row('События и проверки',signed(f.extra||0)):'')
}
function report(f){
 if(!f.personal)return '';
 return '<div class="paystub"><b>Зарплата в кошелёк · '+money(f.personal)+'</b>'+(f.journal||[]).map(t=>'<p>'+t+'</p>').join('')+
 (f.departures?.length?'<p>Ушли из-за усталости · '+f.departures.join(', ')+'</p>':'')+'</div>'+(!window.ygBuild&&!hasPass('ads')&&!hasPass('plus')?'<button class="demoad" data-act="adInfo">Демо баннера · Скрыть без оплаты</button>':'')
}
function hasPass(k){return profile(s).flags.includes(k)}
return {handle,arrive,staff,accounts,report,idle,roomDecor,forecast,talkDone,skip,sideNeeded}
})();
