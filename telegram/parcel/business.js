const network79=(()=>{
const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
zones.push([t('Новый ЖК','New estate'),185000,3150,5800],[t('Пригород','Suburbs'),228000,2600,6700],[t('Владимир','Vladimir'),305000,4200,10100],[t('Казань','Kazan'),418000,5100,13200],[t('Москва','Moscow'),580000,8200,20400]);
const people=[
 ['Маша','Masha',9,7,260],['Тимур','Timur',6,10,240],['Лена','Lena',7,8,215],['Марк','Mark',10,6,265],
 ['Яна','Yana',8,9,260],['Артём','Artem',7,7,190],['Ирина','Irina',9,9,290],['Лев','Lev',6,9,210]
];
const name=i=>people[i][+en],shift=i=>[t('Утро','AM'),t('Вечер','PM'),t('Выходной','Rest')][i];
function get(g){
 return g.business79??={log:[],team:[],build:null,renov:[],age:{},wear:0,spend:0}
}
function sale(g){return g.day%7===0||g.day%30===0}
function terms(g){
 const a=get(g);let staff=0,bonus=0,am=0,pm=0,penalty=0,transport=0,branches=0,risks=[],lines=[];
 for(let e of a.team){
  const [, ,speed,quality,wage]=people[e.i];
  staff+=e.premium||0;
  if(e.sick){staff+=Math.round(wage*.5);continue}
  if(e.slot===2)continue;
  staff+=wage+e.lv*30+(e.boss?170:0);
  let cap=Math.max(1,speed+e.lv*2-Math.floor(e.tired/25));
  if(e.slot===0)am+=cap;else pm+=cap;
  if(e.boss)bonus+=Math.min(1350,270*(g.n-1));
  risks.push([e.i,Math.max(0,(10-quality)*.028+Math.max(0,e.tired-45)/200-e.lv*.04)])
 }
 for(let i=1;i<g.n;i++){
  let amount=zones[i][3];
  if(i===5)amount+=Math.min(1800,(a.age[i]||0)*180);
  if(i===6)transport+=540;
  if(i>=7){transport+=820;if(!a.team.some(e=>e.boss&&e.slot!==2&&!e.sick)&&!has(g,'manager'))amount=Math.floor(amount*.65)}
  if(a.renov.includes(i))amount=Math.round(amount*1.16);
  if(a.build?.id===i)amount=0;
  lines.push(amount);branches+=amount
 }
 if(g.n>1)branches+=bonus+350*(g.n-1)*has(g,'manager');
 let peak=sale(g)?30:16;
 const orders=Math.min(14,am)+Math.min(peak,pm)+(sale(g)?24:0)+(a.renov.includes(0)?12:0)-(a.build?.id===0?20:0)-(a.wear>=80?10:0);
 return {staff,orders,transport,branches,am,pm,peak,risks,lines}
}
function begin(g,f){
 let a=get(g),q=terms(g);
 f.volume+=q.orders;
 f.biz={sale:sale(g),am:q.am,pm:q.pm,transport:q.transport,lines:q.lines,risks:q.risks,utilities:150+45*(g.n-1),wear:a.wear};
}
function settle79(g,f){
 let a=get(g),b=f.biz;if(!b)return;
 let cancelled=b.cancelled=Math.min(f.volume-f.returns-1,1+rand(3)+(b.sale?2:0));
 let lost=b.lost=+(Math.random()<(b.wear>=80?.24:.035));
 b.errors=b.risks.filter(([,risk])=>Math.random()<risk).map(([i])=>i);
 b.fine=lost*410+b.errors.length*240;
 f.loss+=b.fine;
 b.units=f.volume-f.returns-cancelled-lost;
 b.large=Math.floor(b.units*(.14+rand(12)/100));
 b.supplies=b.units+2*b.large;
 f.other=90+b.utilities+b.supplies+b.transport;
 f.turnover=b.units*f.average;
 f.fee=Math.round(f.turnover*.04)+b.large*9;
}
function end(g,f){
 let a=get(g),b=f.biz;if(!b)return;
 let cash=f.net+f.tax+f.rent+f.pay+f.other+f.loss+f.payment+(f.event?.[3]||0);
 a.log.push([g.day,cash,f.net,f.tax,f.rent,f.pay,f.other,f.loss,f.payment+(f.event?.[3]||0),a.spend,b.units,b.cancelled,f.returns,b.lost]);
 if(a.log.length>30)a.log.shift();a.spend=0;
 a.wear=Math.min(100,a.wear+Math.ceil(f.volume/14));
 for(let i=1;i<g.n;i++)a.age[i]=(a.age[i]||0)+1;
 for(let e of a.team){
  if(e.sick||e.slot===2){e.premium=0;e.tired=Math.max(0,e.tired-48);e.sick=false;e.slot=e.last??0;continue}
  e.days++;e.premium=0;e.tired=Math.min(100,e.tired+(e.slot?19:14));
  e.sick=e.tired>=96||e.tired>=70&&Math.random()<.28
 }
 if(a.build&&--a.build.left<=0){
  let id=a.build.id;
  if(id===g.n){g.n++;a.age[id]=0}else a.renov.push(id);
  b.opened=id;a.build=null
 }
}
function detail(f){
 let b=f.biz;if(!b)return '';
 return '<div class="bizdetail">'+(b.sale?t('Сезонная распродажа','Seasonal sale')+' · +24<br>':'')+
 (b.opened!=null?'✓ '+zones[b.opened][0]+' · '+t('работы завершены','work complete')+'<br>':'')+
 row(t('Выдано / крупные','Issued / large'),b.units+' / '+b.large)+row(t('Отмены / потери','Cancelled / lost'),b.cancelled+' / '+b.lost)+
 row(t('Доплата за габарит','Oversize premium'),money(9*b.large))+
 row(t('Коммунальные услуги','Utilities'),money(b.utilities))+row(t('Упаковка','Supplies'),money(b.supplies))+
 row(t('Доставка','Freight'),money(b.transport))+row(t('Штрафы','Fines'),money(b.fine))+
 (b.errors.length?t('Ошибки в смене · ','Staff errors · ')+b.errors.map(name).join(', '):'')+'</div>'
}
const button=(a,label,off=false)=>'<button class="modalbtn small" data-act="biz:'+a+'" '+(off?'disabled':'')+'>'+label+'</button>';
const tabs=()=>'<div class="biztabs">'+[t('Сеть','Stores'),t('Команда','Team'),t('Отчёт','Report'),'Grom'].map((v,i)=>button(['map','team','log7','grom'][i],v)).join('')+'</div>';
const card=(title,desc,controls='')=>'<article class="bizcard"><strong>'+title+'</strong><p>'+desc+'</p><div>'+controls+'</div></article>';
function screen(title,body,icon='store'){
 openPanel('biz',icon,title,'<div class="biz">'+tabs()+row(t('Касса','Cash'),money(s.cash))+body+'</div>')
}
function map(){
 let a=get(s),q=terms(s);
 let svg='<svg class="city79" viewBox="0 0 340 163" role="img" aria-label="'+t('Карта сети','Network map')+'"><rect width="340" height="163" fill="#e1edd7"/><path d="M-10 30Q120 160 182 82T360 72" stroke="#8ed4e7" stroke-width="24" fill="none"/>';
 const xy=[[26,35],[84,47],[111,108],[54,132],[165,125],[156,33],[218,48],[237,133],[303,114],[305,34]];
 svg+='<polyline points="'+xy.join(' ')+'" stroke="white" stroke-width="11" stroke-linejoin="round" fill="none"/><polyline points="'+xy.join(' ')+'" stroke="#8c9ca8" stroke-dasharray="4 4" fill="none"/>';
 xy.forEach(([x,y],i)=>svg+='<g transform="translate('+x+' '+y+')"><circle r="16" fill="'+(a.build?.id===i?'#e39725':i<s.n?'#087c71':'#617489')+'" stroke="white" stroke-width="2"/><text y="5" text-anchor="middle" fill="white" font-size="14" font-weight="bold">'+(i+1)+'</text></g>');
 let out=svg+'</svg>'+btn('sites',t('Выбор помещения','Main store premises'),'plain')+'<p>'+t('Стройка идёт в игровых сменах. Ремонт временно останавливает филиал или снижает поток головного пункта.','Construction takes game shifts. Renovations pause a branch or reduce main store traffic.')+'</p>';
 zones.forEach(([label,cost,rent,inc],i)=>{
 let ready=i<s.n,building=a.build?.id===i,boss=i>=7&&!has(s,'manager')&&!a.team.some(e=>e.boss),upgrade=a.renov.includes(i),price=ready?5000+i*1800:cost;
 let desc=[t('Жилой район','Residential'),t('Студенческий район','Student district'),t('У вокзала','Transit hub'),t('У реки','Riverside'),t('Деловой район','Business district'),t('Рост дохода до +1 800 ₽','Income grows up to +1,800 ₽'),t('Доставка 540 ₽','Freight 540 ₽')][i]||t('Межгород · доставка 820 ₽. Без управляющего −35%','Intercity · 820 ₽ freight. −35% without a manager');
 out+=card((i+1)+'. '+label+(ready?' ✓':''),desc+'<br>'+t('Аренда ','Rent ')+money(rent+(i?0:venues[profile(s).site][2]))+(i?' · '+t('Доход ','Income ')+money(ready?q.lines[i-1]:inc):''),
 building?t('Осталось смен · ','Shifts left · ')+a.build.left:upgrade?t('После ремонта','Renovated'):i>s.n?t('Открой предыдущую точку','Open previous location'):boss&&!ready?t('Нужен управляющий','Hire a manager'):button('site'+i,(ready?t('Ремонт','Renovate')+(i?' +16%':' +12'):t('Строить','Build'))+' · '+(ready?1:i>=7?3:2)+t(' см. · ',' shifts · ')+money(price),!!a.build||s.cash<price))
 });
 screen(t('Сеть ПВЗ','Store network'),out,'map')
}
function team(){
 let a=get(s),q=terms(s);
 let out=card(t('Заказы по сменам','Staff coverage'),t('Утро ','AM ')+q.am+'/14 · '+t('Вечер ','PM ')+q.pm+'/'+q.peak+'<br>'+t('Дополнительные заказы. Обучение даёт +2 к скорости и уменьшает риск ошибки. Больничный — полставки. Выходной — одна смена.','Extra orders. Training adds 2 capacity and reduces mistakes. Sick leave pays half wages. Rest lasts one shift.'),btn('team',t('Основной штат','Core team'),'plain'));
 for(let e of a.team){
 let i=e.i,p=people[i];
 out+=card(name(i)+' · '+(e.boss?t('Управляющий','Manager'):t('Оператор','Clerk'))+' '+(e.lv+1), (e.sick?t('Больничный','Sick leave'):shift(e.slot))+' · '+money(p[4]+30*e.lv+(e.boss?170:0))+' · '+t('Усталость ','Fatigue ')+e.tired+'%<br>'+t('Отработано смен · ','Shifts worked · ')+e.days,
 [0,1,2].map(j=>button('shift'+i+j,shift(j),e.sick||e.slot===j)).join('')+
 (e.lv<2?button('learn'+i,t('Обучить','Train')+' · 900 ₽',s.cash<900):!e.boss?button('lead'+i,t('Повысить после 3 смен','Promote after 3 shifts')+' · 1 800 ₽',s.cash<1800||e.days<3||a.team.some(r=>r.boss)):'')+
 button('reward'+i,e.premium?t('Премия назначена','Bonus set'):t('Премия 180 ₽ · −20% усталости','Bonus ₽180 · −20 fatigue'),!!e.premium||e.tired<20||e.sick||e.slot===2)+button('fire'+i,t('Уволить','Dismiss')))
 }
 out+='<h3>'+t('Кандидаты','Applicants')+'</h3>';
 people.forEach((p,i)=>{if(!a.team.some(e=>e.i===i))out+=card(name(i),t('За смену ','Per shift ')+money(p[4]),button('meet'+i,t('Собеседование','Interview')))});
 screen(t('Команда','Team'),out,'team')
}
function report(n){
 let a=get(s),log=a.log.slice(-n),sum=i=>log.reduce((v,r)=>v+r[i],0);
 let out='<div class="biztabs">'+[1,7,30].map((v,i)=>button('log'+v,[t('День','Day'),t('Неделя','Week'),t('Месяц','Month')][i]+(n===v?' ✓':''))).join('')+'</div>';
 if(log.length){
 out+=card(t('Смены ','Shifts ')+log[0][0]+' – '+log.at(-1)[0],t('Выдано ','Issued ')+sum(10)+' · '+t('Возвраты ','Returns ')+sum(12)+'<br>'+t('Отмены ','Cancelled ')+sum(11)+' · '+t('Потери ','Lost ')+sum(13));
 out+='<div class="bars79">'+log.map(r=>'<i style="height:'+Math.max(4,Math.round(100*Math.abs(r[2])/Math.max(1,...log.map(x=>Math.abs(x[2])))))+'%;background:'+(r[2]<0?'#d36657':'#13867c')+'"></i>').join('')+'</div>';
 [t('Поступления и события','Receipts incl. events'),t('Налоги','Tax'),t('Аренда','Rent'),t('Персонал','Payroll'),t('Обслуживание','Operations'),t('Ошибки и штрафы','Losses'),t('Кредит и события','Loan and events')].forEach((v,i)=>out+=row(v,signed(i?-sum(i+2):sum(1))));
 out+=row(t('Итог смен','Shift total'),signed(sum(2)))+row(t('Стройки, найм и сервис сети','Network investments'),signed(-sum(9)))+row(t('После вложений','After investment'),signed(sum(2)-sum(9)),'total')
 }else out+=card(t('История смен','Shift history'),t('Закрой первую смену после обновления.','Finish one shift after this update.'));
 let cost=a.wear*9;
 out+=card(t('Оборудование · износ ','Equipment wear · ')+a.wear+'%',t('При 80% теряется 10 заказов и растёт риск потерь. Вложения текущего дня · ','At 80% lose 10 orders and risk more losses. Invested today · ')+money(a.spend),button('repair',t('Ремонт','Repair')+' · '+money(cost),!cost||s.cash<cost));
 screen(t('Финансы','Finances'),out,'coin')
}
function advisor(){
 let a=get(s),q=terms(s),out='',n=0;
 function tip(text,go,label){out+=card('Grom · '+(++n),text,button(go,label))}
 if(a.wear>=70)tip(t('Износ уже ','Equipment wear is ')+a.wear+t('%. При 80% потеряем 10 заказов за смену.','%. At 80% we lose 10 orders per shift.'),'log7',t('Сервис','Service'));
 let tired=a.team.find(e=>e.tired>=65&&!e.sick&&e.slot!==2);
 if(tired)tip(name(tired.i)+t(' · усталость ',' · fatigue ')+tired.tired+t('%. Дай выходной до больничного.','%. Schedule rest before sick leave.'),'team',t('График','Schedule'));
 if(sale(s)||sale({day:s.day+1}))tip((sale(s)?t('Сегодня','Today'):t('Завтра','Tomorrow'))+t(' распродажа. Вечером можно обработать до 30 дополнительных заказов.',' is sale day. Schedule up to 30 extra evening orders.'),'team',t('Смены','Shifts'));
 if(a.log.at(-1)?.[2]<0)tip(t('Последняя смена принесла ','Last shift returned ')+signed(a.log.at(-1)[2])+t('. Проверь штрафы и фонд оплаты до новой стройки.','. Check fines and payroll before expanding.'),'log7',t('Отчёт','Report'));
 if(q.pm<q.peak&&q.am>14)tip(t('Утром избыток мощности. Свободных заказов вечером · ','Move morning staff to cover evening demand · ')+(q.peak-q.pm),'team',t('График','Schedule'));
 if(!a.team.length)tip(t('Вечером есть место для оператора. При среднем чеке 1 200 ₽ девять дополнительных выкупов дадут около 432 ₽ до расходов.','Try an evening hire. At a ₽1,200 average ticket, nine extra sales earn about ₽432 before expenses.'),'team',t('Подбор','Hire'));
 if(!a.build&&s.n<zones.length)tip(zones[s.n][0]+(s.cash<zones[s.n][1]?t(' · осталось накопить ',' · still needed ')+money(zones[s.n][1]-s.cash):t(' · денег на стройку хватает. Оставь запас на зарплату и аренду.',' · affordable. Set aside rent and payroll.')),'map',t('Карта','Map'));
 if(!n)tip(t('Сравни последние семь смен перед следующим наймом.','Check the last seven shifts before hiring.'),'log7',t('Отчёт','Report'));
 screen('Grom',out,'star')
}
function act79(k){
 if(s.phase!=='idle'||s.failed)return;
 let a=get(s),i=Number(k.match(/\d+/)?.[0]),p=people[i],e=a.team.find(v=>v.i===i),cost=0,go=team;
 if(k==='map')return map();
 if(k==='team')return team();
 if(k==='grom')return advisor();
 if(k.startsWith('log'))return report(i);
 if(k.startsWith('meet')&&p&&!e)return screen(name(i),card(t('Собеседование','Interview'),t('Заказов за смену · ','Orders per shift · ')+p[2]+t('<br>Точность · ','<br>Accuracy · ')+p[3]+'/10<br>'+t('Зарплата · ','Wage · ')+money(p[4])+'<br>'+(p[2]>p[3]?t('«Быстро разбираю очередь. В сложных случаях прошу перепроверку».','“I clear queues quickly and ask for a second check on complex orders.”'):t('«Всегда сверяю код и упаковку перед выдачей».','“I always match the code and packaging before handover.”')),button('hire'+i,t('Нанять','Hire')+' · '+money(p[4]*5),s.cash<p[4]*5)),'team');
 if(k.startsWith('hire')&&p&&!e){
 cost=p[4]*5;if(s.cash<cost)return;
 a.team.push({i,slot:1,last:1,days:0,tired:0,lv:0,sick:false,boss:false});s.staff++
 }else if(k.startsWith('shift')){
 e=a.team.find(v=>v.i===Math.floor(i/10));if(!e||e.sick||i%10>2)return;
 e.slot=i%10;if(e.slot!==2)e.last=e.slot
 }else if(k.startsWith('learn')&&e&&e.lv<2&&s.cash>=900){cost=900;e.lv++}
 else if(k.startsWith('lead')&&e&&e.days>=3&&e.lv===2&&!a.team.some(v=>v.boss)&&s.cash>=1800){cost=1800;e.boss=true}
 else if(k.startsWith('reward')&&e&&!e.sick&&!e.premium&&e.slot!==2&&e.tired>=20){e.premium=180;e.tired-=20}
 else if(k.startsWith('fire')&&e)return screen(name(i),card(t('Завершить договор?','End contract?'),t('Обучение и стаж будут потеряны.','Training and tenure will be lost.'),button('remove'+i,t('Подтвердить','Confirm'))),'team');
 else if(k.startsWith('remove')&&e){a.team.splice(a.team.indexOf(e),1);s.staff=Math.max(0,s.staff-1)}
 else if(k.startsWith('site')&&!a.build&&zones[i]&&i<=s.n&&!a.renov.includes(i)){
 if(i===s.n&&i>=7&&!has(s,'manager')&&!a.team.some(v=>v.boss))return;
 cost=i<s.n?5000+i*1800:zones[i][1];if(s.cash<cost)return;
 a.build={id:i,left:i<s.n?1:i>=7?3:2};go=map
 }else if(k==='repair'&&a.wear&&s.cash>=9*a.wear){cost=9*a.wear;a.wear=0;go=()=>report(7)}
 else return;
 s.cash-=cost;a.spend+=cost;render();go()
}
function floor(c,t0,sprite,k,still){
 const a=get(s),e=a.team.find(x=>x.slot!==2&&!x.sick);
 if(a.renov.includes(0)||has(s,'shelves')){
 c.fillStyle='#5b3c4a';c.fillRect(8,120,143,83);
 for(let i=0;i<8;i++)motion.parcel(c,26+i%4*34,148+Math.floor(i/4)*36,1.85)
 }
 if(k===6){
 c.fillStyle='#633875';c.fillRect(650,100,178,86);
 for(let i=0;i<11;i++){c.fillStyle=i%2?'#a07bc1':'#b992d7';c.fillRect(650+i*16,100,15,86)}
 }
 if(e||has(s,'helper')){
 let u=still?.25:(t0%9)/9,x=u<.5?u*2:2-2*u;
 sprite(24+20*Math.max(0,x*2-1),69-29*Math.min(1,x*2),e?1+e.i%4:2,u<.5?1:-1,!still,u<.5)
 }
 if(a.build?.id===0){c.fillStyle='#ffac39';c.fillRect(0,110,136,80);c.fillStyle='#3a3040';c.font='bold 22px sans-serif';c.fillText(en?'REMODEL':'РЕМОНТ',14,156)}
}
function street(c,u,feet,z){
 let phase=(u%96)/96;
 c.save();
 c.globalAlpha=.43*Math.max(0,Math.sin(phase*6.283-2.8));
 c.fillStyle='#061040';c.fillRect(0,0,1024,feet*1.8);c.restore();
 let cycle=u%20,x=cycle<4?-320+cycle*120:cycle<11?160:160+(cycle-11)*155;
 if(x<1150){
 c.save();c.translate(x,feet+z*7);c.scale(z*.24,z*.24);
 function box(x,y,w,h,v){c.fillStyle=v;c.fillRect(x,y,w,h)}
 box(0,-113,173,107,'#453456');box(6,-107,162,88,'#fff4dc');box(6,-46,162,25,'#ffb02e');
 box(170,-85,63,75,'#146f79');box(180,-77,46,35,'#b2edfe');box(223,-44,24,34,'#146f79');
 c.font='bold 25px sans-serif';c.fillStyle='#41365a';c.fillText('GromShift',20,-64);
 for(let i of [35,197])for(let r of [21,10]){c.fillStyle=r===21?'#30283f':'#afbbcc';c.beginPath();c.arc(i,-8,r,0,7);c.fill()}
 if(cycle>=4&&cycle<11){
 let v=(cycle-4)/7,m=1-Math.abs(2*v-1);
 box(0,-106,20,88,'#754f47');motion.person(c,-28-m*94,-5-50*m,3,4,u*8,v<.5?-1:1,v<.5,true,u);
 if(v>=.5)motion.parcel(c,-134,-53,2.8)
 }
 c.restore()
 }
}
return {get,sale,terms,begin,settle79,end,detail,act79,map,tabs,street,floor,t}
})();
