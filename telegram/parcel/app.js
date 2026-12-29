const $=id=>document.getElementById(id),key='pvz.empire.v2';
const money=n=>Math.round(n).toLocaleString('ru-RU').replaceAll(' ',' ')+' ₽',signed=n=>(n>0?'+':'')+money(n||0),rating=n=>(n/100).toFixed(2).replace('.',','),delta=n=>(n>0?'+':'')+rating(n);
let s=fresh(),storage=true,modal='',returnFocus,ac;
try{const old=JSON.parse(parent.arcade.storage.getItem(key));if(old&&old.day)s=old;else{const prev=JSON.parse(parent.arcade.storage.getItem('pvz.empire.v1'));if(prev&&prev.day){for(let k of ['day','cash','rating','n','items','correct','wins','staff','upgrades','task','sound'])s[k]=prev[k];if(prev.phase==='work')s.cash=prev.shift.before;if(prev.phase==='summary')s.day++;s.migrated=true}}}catch{storage=false}
if(s.phase==='work'&&s.shift&&!s.shift.side)setupShift(s);
function save(){try{parent.arcade.storage.setItem(key,JSON.stringify(s))}catch{storage=false}}
const btn=(a,t,c='')=>'<button class="modalbtn '+c+'" data-act="'+a+'">'+t+'</button>';
const row=(text,value,c='')=>'<div class="moneyrow '+c+'"><span>'+text+'</span><b>'+value+'</b></div>';
const entry=(icon,title,txt,action)=>'<div class="entry">'+ico(icon)+'<div><h3>'+title+'</h3><span class="detail">'+txt+'</span></div>'+action+'</div>';
const nav=(a,i,t)=>'<button class="navbtn" data-act="'+a+'">'+ico(i)+t+'</button>';
function tone(type='tap'){
 if(!s.sound||s.effects===false||document.hidden||window.ygPaused)return;
 try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
 const notes=type==='win'?[523,659,784,1047]:type==='ok'?[660,988]:type==='bad'?[280,166]:[450];
 notes.forEach((f,i)=>{const osc=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.085;
 osc.type='square';osc.frequency.value=f;g.gain.setValueAtTime(.028,t);g.gain.exponentialRampToValueAtTime(.0001,t+.13);osc.connect(g);g.connect(ac.destination);osc.start(t);osc.stop(t+.14)})}catch{}
}
function toast(t){let el=$('toast');el.textContent=t;el.className='';void el.offsetWidth;el.className='show'}
function openPanel(name,icon,title,html,lock=false){
 dialogue.stop();
 if($('pop').hidden)returnFocus=document.activeElement?.dataset?.act;
 sound.hush();modal=name;$('pop').hidden=false;
 $('panel').innerHTML='<div class="title">'+ico(icon)+'<h2 id="heading">'+title+'</h2>'+(lock?'':'<button class="close" aria-label="Закрыть" data-act="close">×</button>')+'</div><div class="content">'+html+'</div>';
 $('panel').scrollTop=0;$('panel').querySelector('button:not(:disabled)')?.focus({preventScroll:true})
}
function closePanel(){
 dialogue.stop();
 modal='';$('pop').hidden=true;$('panel').innerHTML='';if(returnFocus)document.querySelector('[data-act="'+returnFocus+'"]')?.focus({preventScroll:true});returnFocus=null
}
function render(){
 profile(s);save();
 const work=s.phase==='work',idle=s.phase==='idle',m=missions[s.task];
 $('app').classList.toggle('inside',!idle);$('sim').hidden=idle;
 for(let id of ['scene','quest','hint','actions'])$(id).hidden=!idle;
 document.querySelector('header').hidden=!idle;
 if(work){
 const f=s.shift;
 if(!f.feedback&&f.entered!==s.step&&f.walk!==false)hall.renderHall();
 else station();return
 }
 if(!idle){$('sim').innerHTML=stage(11);motion.artwork($('sim'),11);showSummary();return}
 $('sim').innerHTML='';
 $('day').innerHTML=ico('sun')+'<span>День '+s.day+'<time class="walltime"></time></span>';
 motion.stamp();$('cash').innerHTML=ico('coin')+money(s.cash);
 $('rating').innerHTML=ico('star')+rating(s.rating);
 $('stores').innerHTML=ico('store')+s.n+' / 5';
 $('audio').innerHTML=ico(s.sound?'on':'off');$('audio').setAttribute('aria-pressed',s.sound);
 $('menu').innerHTML=ico('gear');
 const val=m?Math.min(m[1],s[m[2]]):s.n,goal=m?m[1]:5;
 $('quest').innerHTML='<button class="mission '+(m&&val===goal?'ready':'')+'" data-act="task">'+ico('clip')+'<span>'+(m?m[0]:'Вся сеть')+'<span class="progress"><i><b style="width:'+val/goal*100+'%"></b></i>'+val+'/'+goal+'</span></span></button><button class="mission mode" data-act="modes">'+ico(s.exam?'cup':'team')+(s.exam?'Экзамен':'Стажировка')+'</button>';
 life.idle();
 $('hint').innerHTML='<button class="bubble" data-act="investigate">'+ico('box')+'<strong>Цена ошибки</strong></button>';
 $('actions').innerHTML='<nav class="dock">'+nav('team','team','Персонал')+nav('up','up','Улучшения')+'<button class="primary" data-act="start">'+ico('play')+(s.exam?'Начать экзамен':'Начать смену')+'</button>'+nav('map','map','Карта')+nav('rank','cup','Рейтинг')+'</nav>';
}
const sheets=['work','clients','extra','incident'];
function stage(id,inner=''){
 const style='background-image:url('+sheets[id>>2]+'.webp);background-position:'+(id%2?'right':'left')+' '+(id%4>=2?'bottom':'top');
 return '<div class="stage"><div class="artframe"><div class="world" style="'+style+'">'+(id===0||id===4?inner:'')+'</div></div>'+(id!==0&&id!==4?inner:'')+'</div>'
}
function sceneControls(j){
 if(j.kind==='scan')return '<button aria-label="'+j.options[0]+'" class="scan '+(j.scene===0?'crate':'phone')+'" data-act="pick:0"><i></i></button>';
 if(j.kind==='shelf')return '<div class="rack">'+j.options.map((v,i)=>'<button class="label" data-act="pick:'+i+'"><i></i>'+v+'</button>').join('')+'</div>';
 return ''
}
function station(){
 const f=s.shift,j=f.jobs[s.step],fb=f.feedback,r=f.results[s.step];
 const special=['scan','shelf'].includes(j.kind),set=['sequence','multi'].includes(j.kind);
 const pips=f.jobs.map((q,i)=>'<i class="'+(i===s.step&&!fb?'current':i<f.results.length?f.exam?'recorded':f.results[i].ok?'good':'bad':'')+'"></i>').join('');
 const top='<div class="worktop"><span class="hud">'+ico('sun')+'День '+s.day+'<em>'+j.time+'</em></span><button class="tile" data-act="menu" aria-label="Меню">'+ico('gear')+'</button></div>';
 let body='';
 if(fb){
 let ok=r.ok;
 body=f.exam?'<div class="notice"><h3>Ответ записан</h3>Разбор всех действий будет после закрытия.</div>':'<div class="notice '+(ok?'right':'wrong')+'"><h3>'+(ok?'Верно!':(j.critical?'Критическая ошибка':'Ошибка')+' · −'+money(r.minus))+'</h3>'+j.note+'</div>'+(!ok?solution(j):'');
 body+=btn('advance',s.step===f.jobs.length-1?'Закрыть смену':'Дальше');
 }else{
 body='<p class="question">'+j.question+'</p>';
 if(j.kind==='multi')body+='<div class="tip">Нажми ▶ для просмотра. Нажми на строку, чтобы добавить запись в дело.</div>';
 if(special)body+='<div class="touchguide">'+ico(j.kind==='scan'?'box':'clip')+(j.kind==='scan'?'Нажми на код в жёлтой рамке':'Нажми на нужную ячейку на складе')+'</div>';
 else {
 body+='<div class="answers">'+j.options.map((opt,i)=>{
 const selected=f.chosen.indexOf(i);return (j.kind==='multi'?'<div class="cliprow"><button class="preview" aria-label="Смотреть '+opt+'" data-act="watch:'+i+'">▶</button>':'')+'<button class="answer '+(selected>=0?'chosen':'')+'" data-act="pick:'+i+'" aria-pressed="'+(selected>=0)+'"><span>'+(set?selected>=0?j.kind==='sequence'?selected+1:'✓':'':i+1)+'</span>'+opt+'</button>'+(j.kind==='multi'?'</div>':'')
 }).join('')+'</div>';
 if(set)body+='<button class="modalbtn submit" data-act="submit" '+((j.kind==='sequence'?f.chosen.length!==3:!f.chosen.length)?'disabled':'')+'>'+(j.kind==='sequence'?'Подтвердить порядок · '+f.chosen.length+'/3':'Приложить записи · '+f.chosen.length)+'</button>';
 }
 if(!f.exam&&!special)body+=f.usedHint?'<div class="tip">'+j.note+'</div>':'<button data-act="tip" class="linkbtn">Подсказка наставника</button>';
 }
 const markup='<div class="deskhead"><div><strong>'+j.place+'</strong><span>'+(f.exam?'Экзамен':'Стажировка')+' · '+(s.step+1)+' / '+f.jobs.length+'</span></div><time class="walltime"></time><div class="pips">'+pips+'</div></div><div class="paper"><h2>'+j.title+'</h2>'+body+'</div>';
 if($('sim').dataset.step!==String(s.step)||!$('desk')){
 $('sim').dataset.step=s.step;
 if(!fb)sound.shift(s.step);
 $('sim').innerHTML=stage(j.scene,sceneControls(j))+'<div class="desk" id="desk"></div>'+top;
 }
 $('desk').innerHTML=markup;motion.stamp();
 if(j.kind==='multi')watch(f.watching??0);
 else motion.artwork($('sim'),j.scene);
 if(j.scene===8&&!$('sim').querySelector('.viewcameras'))$('sim').querySelector('.stage').insertAdjacentHTML('beforeend','<button class="viewcameras" data-act="camera:0">▶ Камеры</button>');
 $('sim').classList.toggle('answered',fb);
 $('sim').querySelectorAll('.scan,.label').forEach(el=>{el.disabled=fb});
 if(fb)$('desk').scrollTop=0;
}
function watch(i){
 const f=s.shift,j=f.jobs[s.step];if(j.kind!=='multi'||!j.options[i])return;
 f.watching=i;const label=j.options[i],item=['hat','shoes','clothes','clothes'][(f.variant||0)%4];
 const type=label.includes('Приёмка')?'receive':label.includes('Передача')?'send':label.includes('в короб')?'pack':label.includes('12:10')?'verify':item;
 motion.archive($('sim'),type,label);
 $('desk').querySelectorAll('.preview').forEach((el,n)=>el.classList.toggle('active',n===i))
}
function solution(j){return '<div class="sol"><b>Правильное действие</b>'+j.correct.map((c,i)=>'<div>'+(j.kind==='sequence'?(i+1)+'. ':'')+j.options[c]+'</div>').join('')+'</div>'}
function scorecard(f){
 return '<div class="score">'+ico(f.pass?'cup':'clip')+'<div><h3>'+(f.exam?(f.pass?'Экзамен сдан':'Экзамен не сдан'):(f.pass?'Стажировка пройдена':'Нужна практика'))+'</h3>'+f.good+' из '+f.jobs.length+' верно · '+f.score+'%</div></div>'+row('Критические ошибки',f.critical)+(!f.exam?row('Подсказки',f.hints):'')+'<span class="detail">Для зачёта нужно от 90% верных ответов без критических ошибок.</span>'
}
function ledger(f){
 return '<div class="moneybook">'+row('Выкуплено / возвращено',f.volume+' / '+f.returns)+row('Оборот после возвратов',money(f.turnover))+row('Доход пункта · 4%',money(f.fee))+(f.branches?row('Филиалы до аренды',signed(f.branches)):'')+row('Аренда сети',signed(-f.rent))+row('Персонал',signed(-f.pay))+row('Связь и расходники',signed(-f.other))+row('Потери из-за ошибок',signed(-f.loss))+(f.event?row(f.event[0],signed(-f.event[3])):'')+(f.payment?row('Платёж по кредиту',signed(-f.payment)):'')+life.accounts(f)+row('Изменение кассы',signed(f.net),'total '+(f.net<0?'negative':'positive'))+row('Баланс на закрытии',money(f.closing??s.cash))+'</div>'
}
function showSummary(){
 let f=s.last;
 openPanel('summary','coin','Итоги дня '+f.day,(s.failed?'<div class="notice wrong"><h3>Банкротство</h3>Три закрытия подряд с отрицательной кассой. Последний отчёт доступен до начала новой игры.</div>':s.red?'<div class="notice wrong">Касса в минусе · '+s.red+' из 3 смен до банкротства. Проверь расходы и варианты кредита перед следующей сменой.</div>':'')+(f.promoted?'<div class="notice right">Повышение · '+f.promoted+'</div>':'')+scorecard(f)+ledger(f)+life.report(f)+btn('review','Разбор смены','plain')+(s.failed?btn('newnetwork','Начать новую сеть'):btn('next','К следующему дню'))+'<span class="detail">Все суммы игровые. В оборот входит и обычный поток покупателей между заданиями.</span>',true)
}
function review(){
 let f=s.last;
 openPanel('review','clip','Разбор смены',f.jobs.map((j,i)=>{
 const r=f.results[i];return '<details '+(!r.ok?'open':'')+'><summary class="'+(r.ok?'positive':'negative')+'">'+j.time+' · '+j.title+' · '+(r.ok?'Верно':signed(-r.minus))+'</summary><p>'+j.question+'</p><p><b>Твой выбор</b> · '+r.choice.map(c=>j.options[c]).join(' / ')+'</p>'+(!r.ok?solution(j):'')+'<p>'+j.note+'</p></details>'
 }).join('')+btn('close','К отчёту'),s.phase==='summary')
}
function showReport(){
 if(s.phase==='work'){let f=s.shift;return openPanel('report','clip','День '+s.day,row('Выполнено',f.results.length+' из '+f.jobs.length)+row('В кассе',money(s.cash))+(!s.exam?row('Потери за смену',money(f.loss)):'')+btn('close','Продолжить'))}
 openPanel('report','box','План на день '+s.day,'<p>Прими поставку, проверь выдачи и возвраты, собери записи для спора. Смена идёт в твоём темпе.</p>'+row('Режим',s.exam?'Экзамен':'Стажировка')+row('Расходы за день',money(fixed(s).rent+fixed(s).pay+370))+btn('start','Начать смену')+btn('modes','Сменить режим','plain')+(s.last?btn('last','Вчерашний отчёт','plain'):''))
}
function career(){
 const lv=s.level||0;
 openPanel('career','cup','Карьера',row('Твоя должность',ranks[lv],'total')+'<div class="tip">'+goals[lv]+'. Повышения подводятся по итогам смены.</div>'+row('Верные действия',s.correct)+row('Сдано экзаменов',s.passes)+ranks.map((t,i)=>row((i+1)+'. '+t,i<lv?'Пройдено':i===lv?'Сейчас':'',i<=lv?'positive':'')).join('')+'<div class="detail">Карьера отражает опыт в игре. Управление бизнесом доступно с первого дня.</div>'+btn('close','Понятно'))
}
function showFinance(){
 let f=fixed(s);
 openPanel('finance','coin','Финансы',row('В кассе',money(s.cash))+row('В кошельке',money(profile(s).wallet))+life.forecast()+row('Игровой долг',money(s.due||0))+(s.due?row('Платёж за смену',money(Math.min(s.due,1100)))+(s.cash>=s.due?btn('repay','Закрыть долг · '+money(s.due),'plain'):''):btn('bank','Игровой кредит · 15 000 ₽','plain'))+'<div class="detail">Три закрытия подряд с отрицательной кассой означают банкротство. Тарифы и кредит вымышлены.</div>'+row('Аренда за смену',signed(-f.rent))+row('Зарплаты',signed(-f.pay))+row('Связь и расходники',signed(-f.other))+row('Филиалы до аренды',signed(f.branches))+'<p>Доход головного пункта — 4% от выкупов за вычетом возвратов. Игровой налог — 4,5% с дохода и поступлений филиалов. Поток зависит от места, усталости и репутации. Ошибки уменьшают оборот и могут сделать смену убыточной.</p><span class="detail">Условная игровая модель. Тарифы, расходы, потери и дневной расчёт придуманы для игры.</span>'+(s.last?btn('last','Последний отчёт'):''))
}
function showShop(which){
 const team=which==='team';let html=(team?btn('career','Карьера · '+ranks[s.level||0],'plain'):'')+row('В кассе',money(s.cash))+(s.phase==='idle'?'':'<div class="panelnote">Покупки доступны между сменами.</div>');
 for(const [k,[name,description,cost,icon]] of Object.entries(shop).slice(team?0:3,team?3:6)){
 let owned=has(s,k),locked=s.phase!=='idle'||s.cash<cost;
 html+=entry(icon,name,description,owned?(team&&s.phase==='idle'?btn('dismiss:'+k,'Уволить','plain small'):ico('check')):'<button class="modalbtn small" '+(locked?'disabled ':'')+'data-act="buy:'+k+'">'+money(cost)+'</button>')
 }
 html+=team?life.staff():btn('decor','Ремонт и расстановка','plain');
 html+='<span class="detail">'+(team?'Цена на кнопке — разовый найм. В смену уже выходит один оператор за 2 100 ₽.':'Купленные улучшения действуют до конца игры.')+'</span>';
 openPanel(which,team?'team':'up',team?'Персонал':'Улучшения',html)
}
function showMap(){
 let html=btn('sites','Головной пункт · '+venues[profile(s).site][0],'plain')+row('Пунктов открыто',s.n+' из 5')+row('В кассе',money(s.cash));
 zones.forEach(([name,cost,rent,inc],i)=>{
 const unlocked=i===s.n&&s.phase==='idle'&&s.cash>=cost;
 html+=entry('store',name,i?'За смену +'+money(inc-rent+(has(s,'manager')?350:0))+' после аренды':venues[profile(s).site][0]+' · аренда '+money(rent+venues[profile(s).site][2]),i<s.n?ico('check'):'<button class="modalbtn small" '+(unlocked?'':'disabled ')+'data-act="buy:branch">'+money(cost)+'</button>')
 });
 html+='<span class="detail">Открывай районы по порядку перед сменой. Филиалы работают автоматически.</span>';
 openPanel('map','map','Карта районов',html)
}
function showRank(){
 let table=standings(s);
 openPanel('rank','cup','Рейтинг сетей',btn('league','Турнир игроков')+btn('daily','Задачи дня и награды','plain')+table.map(([name,val],i)=>row((i+1)+'. '+name,money(val),name==='Твоя сеть'?'me':'')).join('')+'<span class="detail">Считаем капитал — деньги в кассе плюс вложения в филиалы, персонал и улучшения за вычетом долга. Здесь показаны виртуальные соперники. Результаты других игроков смотри в турнире.</span>')
}
function showTask(){
 const m=missions[s.task];
 let html='<p>Открой все 5 пунктов и займи первое место в рейтинге сетей.</p>';
 if(m){
 html+=row(m[0],Math.min(m[1],s[m[2]])+' / '+m[1],'total')+row('Награда',money(m[3]),'positive');
 if(s[m[2]]>=m[1]&&s.phase==='idle')html+=btn('claim','Забрать награду');
 else html+='<p class="panelnote">'+['Выполняй задания без ошибок, чтобы сохранить прибыль.','Открой «Персонал» и выбери помощника.','Загляни в «Карту», когда накопишь 36 000 ₽.','Выбирай доказательства, которые подтверждают факты.','Выбери два разных улучшения для пункта.','Доход от новых точек начисляется в конце смены.'][s.task]+'</p>'
 }else html+=row('Все задания выполнены','6 / 6','positive');
 openPanel('task','clip','Задания',html)
}
function cameras(idx=0){
 const clips=[['receive','09:10','Приёмка'],['blue','12:12','Вскрытие'],['pack','16:20','Упаковка'],['send','17:35','Передача']];
 if(modal!=='cameras'){
  openPanel('cameras','clip','Камеры ПВЗ','<div class="stage replay"></div><div class="cliplist">'+clips.map(([,time,title],i)=>btn('camera:'+i,time+' · '+title,'small plain')).join('')+'</div><span class="detail">Учебные записи из архива ПВЗ. Время на видео относится к игровой смене.</span>')
 }
 const [type,time,title]=clips[idx];
 motion.archive($('panel'),type,time+' · '+title);
 $('panel').querySelectorAll('.cliplist button').forEach((b,i)=>{b.classList.toggle('plain',i!==idx);b.setAttribute('aria-pressed',i===idx)})
}
function showMenu(){
 let idle=s.phase==='idle';
 openPanel('menu','store','Империя ПВЗ',btn('close',idle?'Продолжить игру':'Вернуться к смене')+btn('life','Мой персонаж','plain')+btn('events','Практикум','plain')+btn('camera:0','Камеры ПВЗ','plain')+(idle?btn('modes','Выбор режима','plain')+btn('investigate','Цена ошибки','plain'):btn('report','Ход смены','plain')+btn('investigate','Цена ошибки','plain'))+(s.shift&&!s.shift.feedback&&!$('room')?btn('floor','Вернуться в зал','plain'):'')+btn('career','Карьера · '+ranks[s.level||0],'plain')+btn('talk','Диалог с покупателем','plain')+(window.ygBuild?'':btn('office','Кабинет владельца','plain'))+btn('help','Правила игры','plain')+btn('rank','Рейтинг сетей','plain')+btn('audio',s.sound?'Весь звук · вкл':'Весь звук · выкл','plain')+btn('voices',s.voices===false?'Голоса · выкл':'Голоса · вкл','plain')+btn('effects',s.effects===false?'Эффекты · выкл':'Эффекты · вкл','plain')+btn('reset','Начать заново','plain')+'<span class="detail">'+(storage?'Прогресс автоматически сохраняется в этом браузере.':'Нет доступа к хранилищу браузера.')+'</span>')
}
function help(){
 openPanel('help','clip','Правила игры','<p>Управляй сетью и проходи практику за стойкой. Цель — пять пунктов и первое место по капиталу.</p><p>Нажми на пол или перемещайся стрелками. Выбери жёлтую метку, чтобы начать задание. Нажимай на коды и ячейки прямо в сцене. В заданиях на порядок отмечай шаги последовательно. Повторное нажатие снимает выбор.</p><p>В конце смены увидишь ошибки и отчёт по всей сети. За операции отдельно не платят. Задания слева дают разовые игровые бонусы.</p><div class="panelnote">Неофициальный тренажёр. Перед реальной сменой сверься с программой и актуальным регламентом своего ПВЗ. Условия возврата зависят от отметок в карточке. Тарифы, последствия и критерии экзамена игровые.</div>'+ btn('close','Понятно'))
}
function modes(){
 openPanel('modes','team','Режим смены',entry('clip','Стажировка','Диалоги, инвентаризация и доставка перед закрытием. Есть подсказки.',btn('mode:0',s.exam?'Выбрать':'Выбрано','small'))+entry('cup','Экзамен','Без подсказок и повторов. Результат после смены.',btn('mode:1',s.exam?'Выбрано':'Выбрать','small'))+row('Сдано экзаменов',s.passes)+'<p class="detail">Для зачёта нужно не менее 90% верных решений без критических ошибок. Оба режима влияют на игровую кассу.</p>')
}
function checkWin(){
 if(s.phase==='idle'&&!s.done&&s.n===5&&standings(s)[0][0]==='Твоя сеть'){
 s.done=true;save();tone('win');openPanel('victory','cup','Империя построена!','<p>Пять районов, первое место и '+money(standings(s)[0][1])+' капитала. Сеть стала лидером на '+s.day+'-й день!</p>'+row('Верных решений',s.correct)+row('Споров собрано',s.wins)+btn('close','Продолжить игру')+btn('reset','Новая игра','plain'))
 }
}
let busy=false;
function act(action){
 if(busy||!$('story').hidden)return;
 const [a,k]=action.split(':');
 if(!['audio','pick','submit'].includes(a))tone();
 switch(a){
 case 'adInfo':if(modal==='summary'){profile(s).flags.push('ads');save();showSummary()}break;
 case 'career':career();break;
 case 'bank':openPanel('bank','coin','Игровой кредит','<p>В кассу поступит 15 000 игровых рублей. За 15 смен нужно вернуть 16 500 ₽, по 1 100 ₽ в конце каждой смены. При досрочном погашении сумма не меняется.</p><div class="notice">Только в игре. Реальных денег и обязательств нет.</div>'+btn('borrow','Взять в игре')+btn('finance','Отмена','plain'));break;
 case 'borrow':if(borrow(s)){render();showFinance()}break;
 case 'repay':if(repay(s)){render();showFinance()}break;
 case 'dismiss':openPanel('dismiss','team',shop[k][0],'<p>Уволить сотрудника? Со следующей смены зарплата и бонус исчезнут. Повторный найм оплачивается заново.</p>'+btn('team','Оставить')+btn('fire:'+k,'Уволить','plain'));break;
 case 'fire':if(dismiss(s,k)){render();showShop('team')}break;
 case 'newnetwork':if(s.failed){closePanel();s={...fresh(),sound:s.sound,voices:s.voices,effects:s.effects};render()}break;
 case 'investigate':story.lobby();break;
 case 'modes':modes();break;
 case 'mode':if(s.phase==='idle'){s.exam=k==='1';closePanel();render()}break;
 case 'start':closePanel();sound.fx('bell');start(s);render();break;
 case 'talk':dialogue.open();break;
 case 'floor':if(s.shift){closePanel();s.shift.entered=-1;render()}break;
 case 'office':office.open();break;
 case 'camera':cameras(+k);break;
 case 'watch':watch(+k);break;
 case 'pick':case 'submit':{
 if(s.phase!=='work'||modal||s.shift.feedback)return;
 let op=a==='pick'?choose(s,+k):mark(s);if(!op)return;
 if(op==='retry'){tone('bad');toast('Сканер заметил ошибку. Проверь ещё раз.');save();return}
 if(op==='selected'){
 if(s.shift.jobs[s.step].kind==='sequence')sound.fx('parcel');
 if(s.shift.jobs[s.step].kind==='multi'){
  s.shift.watching=+k;

 }
 const y=$('desk').scrollTop;tone();render();$('desk').scrollTop=y;
 if(s.shift.jobs[s.step].kind==='multi')motion.effect($('sim'),s.shift.chosen.includes(+k)?'Запись добавлена в дело':'Запись убрана');
 $('desk').querySelector('[data-act="'+action+'"]')?.focus({preventScroll:true});return}
 const j=s.shift.jobs[s.step];
 tone(s.exam?'tap':op==='ok'?'ok':'bad');save();
 if(j.kind==='scan'){
 busy=true;motion.scan($('sim').querySelector('.scan'));$('sim').classList.add('reading');setTimeout(()=>{$('sim').classList.remove('reading');busy=false;advance(s);render()},770)
 }else if(j.kind==='shelf'||j.kind==='multi'||j.kind==='sequence'){
 busy=true;
 const chosen=$('sim').querySelector('.label[data-act="pick:'+k+'"]');
 motion.effect($('sim'),j.kind==='shelf'?'Выдача со склада':j.kind==='multi'?'Отправка материалов…':'Оформление товара…',chosen);
 setTimeout(()=>{busy=false;render()},720)
 }else render();
 break}
 case 'tip':s.shift.usedHint=true;s.shift.hints++;render();$('desk').scrollTop=$('desk').scrollHeight;break;
 case 'advance':sound.hush();advance(s);render();if(s.phase==='summary')tone(s.last.pass?'win':'bad');break;
 case 'review':review();break;
 case 'next':closePanel();nextDay(s);render();checkWin();window.ygBreak?.();break;
 case 'buy':if(purchase(s,k)){tone('ok');render();if(k==='branch')showMap();else showShop(modal);checkWin()}break;
 case 'claim':{let val=claim(s);if(val){closePanel();render();tone('win');toast('Задание выполнено! '+signed(val));checkWin()}break}
 case 'team':case 'up':showShop(a);break;
 case 'task':showTask();break;
 case 'map':showMap();break;
 case 'rank':showRank();break;
 case 'menu':showMenu();break;
 case 'report':showReport();break;
 case 'last':openPanel('last','coin','Отчёт за день '+s.last.day,scorecard(s.last)+ledger(s.last)+btn('review','Разбор смены'));break;
 case 'finance':showFinance();break;
 case 'rep':openPanel('rep','star','Репутация',btn('reviews','Отзывы покупателей','plain')+row('Оценка сети',rating(s.rating)+' / 5,00')+'<p>За безошибочную смену +0,03. Обычная ошибка снижает оценку на 0,03, критическая — на 0,06. Чем выше оценка, тем больше заказов.</p>');break;
 case 'voices':case 'effects':
  s[a]=s[a]===false;if(s[a])s.sound=true;save();sound.hush(true);showMenu();
  if(s[a]){sound.unlock();if(a==='voices')sound.say('order');else sound.fx('bell')}break;
 case 'audio':
  s.sound=!s.sound;if(s.sound&&s.voices===false&&s.effects===false)s.effects=s.voices=true;
  save();sound.hush(true);if(s.phase==='idle')render();
  if(modal==='menu')showMenu();else toast(s.sound?'Звук включён':'Звук выключен');
  if(s.sound){sound.unlock();sound.fx('bell')}break;
 case 'help':help();break;
 case 'reset':openPanel('reset','store','Начать заново?','<p>Прогресс основной сети будет удалён. Сюжет «Цена ошибки» сохранится.</p>'+btn('close','Оставить текущую игру')+btn('restart','Сбросить прогресс','plain'));break;
 case 'restart':closePanel();s={...fresh(),sound:s.sound,voices:s.voices,effects:s.effects};render();break;
 default:life.handle(a,k);break;
 case 'close':if(modal==='review'){if(s.phase==='summary')showSummary();else act('last')}else if(modal!=='summary')closePanel();break
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(b&&!b.disabled&&(!modal||$('panel').contains(b)))act(b.dataset.act);else if(e.target===$('pop'))act('close')});
document.addEventListener('keydown',e=>{
 if(!$('story').hidden)return;
 if(e.key==='Escape'){act(modal?'close':'menu');return}
 if(modal&&e.key==='Tab'){const bs=[...$('panel').querySelectorAll('button:not(:disabled),input:not(:disabled),a,summary')],i=bs.indexOf(document.activeElement);e.preventDefault();bs[(i+(e.shiftKey?-1:1)+bs.length)%bs.length]?.focus()}
});
$('leaves').innerHTML=Array.from({length:13},(_,i)=>'<i style="left:'+(i%2?i*1.3:99-i*1.4)+'%;animation-delay:-'+i*1.83+'s;animation-duration:'+(6+i%6)+'s"></i>').join('');
if(!window.ygBuild)$('app').insertAdjacentHTML('beforeend','<button id="office" data-act="office">'+ico('clip')+'Кабинет</button>');
motion.start();render();checkWin();
for(const name of sheets){const bg=new Image();bg.src=name+'.webp'}

window.gamePause=v=>{
 window.ygPaused=v
 if(v){sound.hush(true);ac?.suspend();document.querySelectorAll('video').forEach(el=>{if(!el.paused){el.dataset.suspended='1';el.pause()}})}
 else {
  if(s.sound)ac?.resume()
  document.querySelectorAll('video[data-suspended]').forEach(el=>{delete el.dataset.suspended;el.play().catch(()=>{})})
 }
}
