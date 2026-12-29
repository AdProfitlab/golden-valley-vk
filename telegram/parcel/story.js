// A named assessment saves only its ten binary marks to the private office.
const story=(()=>{
const key='pvz.story.1',home=document.getElementById('story'),cells=['А–11','А–12','Б–11','Б–12','В–11','В–12'];
let d=null,history=[],durable=true;
try{const prev=JSON.parse(parent.arcade.storage.getItem(key)||'{}');d=prev.active||null;history=prev.history||[]}catch{durable=false}
function persist(){try{parent.arcade.storage.setItem(key,JSON.stringify({active:d,history}))}catch{durable=false}}
const b=(action,txt,cl='modalbtn')=>'<button class="'+cl+'" data-do="'+action+'">'+txt+'</button>';
const gameOnly=!!window.ygBuild;
function lobby(){
 closePanel();home.hidden=false;
 const resume=d?b('continue',d.step===12?'Последний результат':'Продолжить · день '+day()):'';
 const buttons=b('game',ico('play')+'Играть сюжет',d?'modalbtn plain':'modalbtn')+(gameOnly?'':b('test',ico('clip')+'Проверка стажёра','modalbtn plain')+(history.length?b('history','Журнал проверок · '+history.length,'linkbtn'):''));
 const text='В очереди три человека. Через два дня склад потребует 17 890 ₽ за подмену. Сможешь доказать, что произошло?';
 frame(12,'Цена ошибки','3 дня в ПВЗ','Наушники за 17 890 ₽','<p class="question">'+text+'</p>'+resume+buttons+
 (gameOnly?'':'<span class="detail">Проверки отсюда сохраняются на устройстве. Чтобы записать баллы в аккаунт, запускай проверку из кабинета.</span>')+
 '<span class="detail">Отдельный сюжет с игровой кассой. Баланс основной сети сохранится.</span>',true)
}
function day(){return d.step<8?1:d.step<10?2:3}
function frame(id,place,meta,title,body,menu=false,inside=''){
 if(menu)sound.hush();else if(d.step!==10)sound.storyStep(d.step);
 const art=stage(id,inside);const oldY=$('terminal')?.scrollTop||0;
 const view='<div class="desk" id="terminal"><div class="deskhead"><div><strong>'+place+'</strong><span>'+meta+'</span></div><time class="walltime"></time>'+
 (!menu?'<div class="pips">'+Array.from({length:12},(_,i)=>'<i class="'+(i<d.step?'recorded':i===d.step?'current':'')+'"></i>').join('')+'</div>':'')+'</div>'+
 '<div class="paper"><h2>'+title+'</h2>'+body+(!durable?'<span class="wrong tip">Сохранение недоступно. Не закрывай страницу.</span>':'')+'</div></div>';
 const overlays='<div class="worktop">'+b(menu?'exit':'lobby',ico('store')+(menu?s.phase==='work'?'К смене':'В город':'К сюжету'),'hud backstory')+
 (!menu?'<span class="hud linecount">'+ico('team')+Math.max(0,(d.step<3?0:d.step<8?3:d.step===8?1:0)+(d.step>=3&&d.step<9?Math.floor(d.delay/3):0))+'</span>':'')+'</div>';
 const keepClip=!menu&&d.step===10&&home.dataset.onArchive==='true'&&home.querySelector('.footage');
 if(keepClip){$('terminal').outerHTML=view;home.querySelector('.worktop').outerHTML=overlays}
 else if(home.dataset.art!==String(id)||!home.querySelector('.stage')||home.dataset.mode!==String(menu)){
  home.innerHTML=art+view+overlays;home.dataset.art=id;home.dataset.mode=menu;
 }else{
  home.querySelector('.stage').outerHTML=art;
  $('terminal').outerHTML=view;home.querySelector('.worktop').outerHTML=overlays;
 }
 motion.stamp();
 if(!menu&&d.step===10){
  const index=d.inspect??0,clip=archive()[index];
  const kind=['receive','verify',d.record?(clip[0]===13?'red':'blue'):'blocked','pack','send',d.transfer?'send':'outside'][index];
  motion.archive(home,kind,clip[1]+' · '+clip[2])
 }else motion.artwork(home,id);
 if(!menu&&d.step===10&&home.dataset.onArchive==='true')$('terminal').scrollTop=oldY;
 home.dataset.onArchive=String(!menu&&d.step===10);
}
function nextId(){let id=1000+rand(9000);while(history.some(r=>r.id===id))id=1000+(id-999)%9000;return id}
function init(test,session=null){
 const code=10000+rand(88000),slots=shuffle([0,1,2,3,4,5]);
 d={id:nextId(),session,step:0,test,code,slots:slots.slice(0,2),stored:[],delay:0,wrong:[],log:[],color:rand(2),match:rand(2),record:true,valid:true,box:100+rand(899),clip:[],sent:false,inspected:[],pause:false};
 persist();show()
}
function printout(r){
 return ['Империя ПВЗ · Проверка №'+r.id,r.stamp+' · Цена ошибки',r.grade+' из 10 навыков · '+r.result,'Игровой итог '+signed(r.net),...r.log.map(x=>(x.ok?'✓ ':'× ')+x.title+' — '+x.what+(x.ok?'':'\nПовторить. '+x.fix)),'Учебный сценарий. Решение о допуске принимает наставник.'].join('\n')
}
function register(title,ok,what,fix,critical=false){
 d.log.push({title,ok,what,fix,critical});if(!ok){d.delay+=2;d.wrong.push(title)}
}
function cash(){return 3*1310-90*d.delay-(d.sent?0:17890)}
function finish(){
 const grade=d.log.filter(x=>x.ok).length;
 const result=!d.sent?'Удержание осталось':grade<9||d.log.some(x=>!x.ok&&x.critical)?'Спор выигран · нужна практика':'Спор выигран · зачёт';
 d.report={id:d.id,stamp:new Date().toLocaleDateString('ru-RU'),log:d.log,net:cash(),grade,result};
 if(d.test){history.unshift(d.report);history=history.slice(0,20)}
 persist()
}
function summary(r,test){
 const repeat=r.log.filter(x=>!x.ok);
 return '<div class="notice '+(repeat.length?'wrong':'right')+'"><h3>'+r.result+'</h3>'+r.grade+' / 10 навыков · '+r.stamp+' · №'+r.id+'</div>'+
 (repeat.length?'<h3>Что потренировать</h3>'+repeat.map(x=>'<div class="sol"><strong>'+x.title+(x.critical?' · важно':'')+'</strong><div>'+x.fix+'</div></div>').join(''):'<div class="sol">Все этапы пройдены без ошибок.</div>')+
 (test?b('copy:'+r.id,'Скопировать отчёт')+'<div id="sharestatus" role="status" hidden></div>':'')+
 '<details><summary>Все действия</summary>'+r.log.map(x=>'<p>'+(x.ok?'✓ ':'× ')+x.title+' · '+x.what+'</p>').join('')+'</details>'
}
const colors=['Красные','Синие'];
function show(){
 const k=d.step,n=d.code,number='ШК '+n,c='К–'+d.box,good=colors[d.color],actual=colors[d.match?d.color:1-d.color];
 const desk=(scene,time,title,prompt,actions='',inner='',place='')=>{
  const tip=d.test?'':'<span class="detail">'+['Следи за штрихкодом на каждой посылке.','Нажми на ячейку, указанную терминалом.','У второй коробки номер отличается на одну цифру.','Три человека ждут. Ошибки увеличивают очередь.','Проверь ячейку и последние цифры кода.','Распаковка должна попасть в кадр.','Сравни цвет товара с карточкой.','Сверь этикетку и номер возвратного короба.','Не раскрывай содержимое чужого заказа.','У камеры должен быть виден момент передачи.','Открой записи и прикрепи только относящиеся к делу.','Выбери текст, который подтверждают записи.'][k]+'</span>';
  frame(scene,'День '+day()+' · '+time,d.test?'Проверка':'Сюжет',title,'<p class="question">'+prompt+'</p>'+actions+tip+(d.delay&&!d.test?'<span class="detail">Задержка · '+d.delay+' мин</span>':''),false,inner)
 };
 const options=list=>'<div class="answers">'+list.map(([a,t])=>b(a,t,'answer')).join('')+'</div>';
 const shelf=()=>'<div class="rack">'+cells.map((cell,i)=>b('slot:'+i,cell+'<i></i>'+(d.stored.includes(i)?(d.code+d.stored.indexOf(i)):'Свободно'),'label '+(d.stored.includes(i)?'filled':''))).join('')+'</div>';
 if(k===0)desk(0,'09:10','Прими две посылки','Курьер привёз две похожие коробки. Нажми на штрихкод поставки на картинке.','','<button class="scan crate" aria-label="Сканировать короб" data-do="scan"><i></i></button>');
 if(k===1||k===2)desk(1,'09:1'+k,'Размести посылку '+(k)+' из 2','Терминал назначил ячейку <b>'+cells[d.slots[k-1]]+'</b>. Выбери, куда поставить коробку.','<div class="pkg">'+ico('box')+'<span>Наушники · ШК '+(n+k-1)+'</span></div>',shelf());
 if(k===3)desk(12,'12:04','У стойки очередь','«Можно побыстрее? У меня такси ждёт!» Покупательница открыла код выдачи.',b('phone','Посмотреть QR'));
 if(k===4)desk(1,'12:06','Найди заказ','На терминале <b>'+cells[d.slots[0]]+' · '+number+'</b>. Выбери посылку. Если коробка стоит не на месте, найди её по штрихкоду.',d.miss?'<div class="notice wrong">Штрихкод не совпал. Проверь оставшиеся ячейки.</div>':'',shelf());
 if(k===5)desk(8,'12:09','Вскрытие заказа','«Можно я сама открою тут, сбоку?» На краю стойки обзор камеры закрывает стопка пакетов.',options([['blind','Разрешить открыть у края'],['clear','Освободить место под камерой']]));
 if(k===6)desk(d.match?13+d.color:14-d.color,'12:12','Проверь вложение','В заказе <b>'+good.toLowerCase()+' наушники</b>. На столе '+actual.toLowerCase()+'. Покупательница отказывается от покупки.',options([['match','Отказ клиента · цвет совпал'],['diff','Зафиксировать расхождение по цвету']]));
 if(k===7)desk(2,'16:20','Собери возврат','Выбери одну наклейку. В системе возврат по <b>'+number+'</b> в короб <b>'+c+'</b>.',options(d.labels.map(([z,v])=>['pack:'+z,v])));
 if(k===8)desk(7,'10:40','Вчерашний клиент','«Жена вчера не забрала наушники. Отдайте мне, я её номер назову». В системе уже оформлен отказ.',options([['release','Открыть короб и выдать по номеру'],['deny','Не выдавать. Предложить проверить заказ в приложении'],['reveal','Показать мужчине карточку заказа жены']]));
 if(k===9)desk(15,'17:35','Передай возвраты','Курьер торопится. На выдачу поставлен короб '+c+'. Что попадёт на запись?',options([['outside','Только вынос короба за дверь'],['inside','Код, сканирование и передача курьеру в кадре']]));
 if(k===10){
 const clips=archive();
 const idx=d.inspect??0;
 const rows=clips.map(([scene,label,caption],i)=>b('view:'+i,(d.clip.includes(i)?'✓ ':'')+label,'tape '+(idx===i?'active':''))).join('');
 const [scene,label,caption]=clips[idx];
 desk(scene,'11:05','Удержание 17 890 ₽','Склад заявил подмену. Собери записи по <b>'+number+'</b> и коробу <b>'+c+'</b> от приёмки до передачи.','<div class="tapes">'+rows+'</div><div class="playback"><div>'+label+' · '+caption+'</div>'+b('attach',d.clip.includes(idx)?'Убрать из спора':'Приложить запись','modalbtn plain')+'</div>'+b('compose','К заявлению · выбрано '+d.clip.length),'<span class="rec">● АРХИВ &nbsp; '+label+'</span>');
 }
 if(k===11)desk(3,'11:25','Обоснуй спор','Записей приложено — '+d.clip.length+'. Как объяснишь результат проверки?',options([['same','На видео цвет совпал с карточкой. Клиент отказался.'],['different','Уже при вскрытии цвет отличался от карточки.'],['blame','Уверен, покупательница подменила товар.']])+b('back','Проверить записи','linkbtn'));
 if(k===12){
 let r=d.report;
 frame(11,'Итоги дела',d.test?'Проверка':'Сюжет',d.sent?'Удержание отменено':'В споре отказано',
 '<div class="moneybook">'+row('Доход за 3 дня после расходов',signed(3930))+row('Задержки · '+d.delay+' мин',signed(-90*d.delay))+row('Удержание',signed(d.sent?0:-17890))+row('Итого',signed(r.net),'total '+(r.net<0?'negative':'positive'))+'</div><p class="detail">'+(d.sent?'Записи и описание подтверждают движение заказа.':d.reason)+' Все суммы и решение по спору игровые.</p>'+summary(r,d.test)+(d.session?'<div id="sync" role="status" class="tip"></div>':'')+b('lobby','К выбору режима')+b('again','Пройти ещё раз','modalbtn plain'),true);if(d.session)office.storeReport(d.session,d.report)
 }
}
function archive(){
 const n=d.code,x=d.box;
 return [
 [0,'1 · 09:10','Приёмка · ШК '+n],
 [10,'1 · 12:08','Проверка · ШК '+(n+1)],
 [d.record?(d.match?13+d.color:14-d.color):8,'1 · 12:12','ШК '+n+' · '+(d.record?'вскрытие и отказ':'стопка пакетов закрывает товар')],
 [2,'1 · 16:20','Упаковка · '+d.label],
 [15,'2 · 17:32','Передача · короб К–'+(x+1)],
 [d.transfer?15:11,'2 · 17:35','Короб К–'+x+' · '+(d.transfer?'передан курьеру':'передача за пределами кадра')]
 ]
}
function action(a,v){
 let k=d?.step,n=d?.code,x=d?.box;
 if(a==='exit'){sound.hush();home.hidden=true;home.innerHTML='';document.querySelector(s.phase==='work'?'#sim [data-act=menu]':'[data-act=investigate]')?.focus();return}
 if(a==='lobby')return lobby();
 if(a==='continue')return show();
 if(a==='game'||a==='test'||a==='again'){
  const test=a==='test'||(a==='again'&&d.test);
  if(d&&k!==12)return frame(12,'Цена ошибки','Сохранение','Начать новое дело?','<p>Незавершённое дело заменится. Сеть пунктов и готовые отчёты сохранятся.</p>'+b('continue','Продолжить текущее дело')+b(test?'newtest':'newgame','Начать заново','modalbtn plain'),true);
  return init(test)
 }
 if(a==='newtest'||a==='newgame')return init(a==='newtest');
 if(a==='history')return frame(3,'Наставник','В этом браузере','Последние проверки','<p class="detail">Здесь хранятся до 20 последних результатов. Это учебный журнал, стажёр сам передаёт отчёт наставнику.</p>'+history.map((r,i)=>b('result:'+i,'№'+r.id+' · '+r.stamp+' · '+r.grade+'/10','answer')).join('')+b('lobby','К выбору режима'),true);
 if(a==='result')return frame(3,'Наставник','Отчёт','Проверка №'+history[v].id,summary(history[v],true)+b('history','К журналу'),true);
 if(a==='copy'){
 const r=history.find(y=>y.id===v)||d.report,output=$('sharestatus'),txt=printout(r);
 output.hidden=false;output.className='tip';
 const manual=()=>{output.textContent='Выдели и скопируй текст отчёта.';const el=document.createElement('textarea');el.readOnly=true;el.value=txt;output.append(el);el.select()};
 try{navigator.clipboard.writeText(txt).then(()=>{output.textContent='Отчёт скопирован. Теперь его можно отправить наставнику.'},manual)}catch{manual()}return
 }
 if(a==='scan'&&k===0){
 d.labels=shuffle([[0,'ШК '+n+' · К–'+x],[1,'ШК '+(n+1)+' · К–'+x],[2,'ШК '+n+' · К–'+(x+1)]])
 }else if(a==='slot'&&k<3){
  if(d.stored.includes(v)){toast('Ячейка уже занята. Выбери свободную.');return}
  d.stored.push(v);
  register('Размещение №'+k,v===d.slots[k-1],cells[v]+' · ШК '+(n+k-1),'Сверить этикетку с назначенной ячейкой '+cells[d.slots[k-1]]+'.')
 }else if(a==='phone'&&k===3){
  frame(4,'День 1 · 12:05','Выдача','Код получения','<p>Считай QR на экране покупательницы.</p>',false,'<button class="scan phone" aria-label="Сканировать QR" data-do="qr"><i></i></button>');return
 }else if(a==='qr'&&k===3){
 }else if(a==='slot'&&k===4){
  if(v!==d.stored[0]){d.miss=true;d.delay++;persist();return show()}
  register('Поиск заказа',!d.miss,d.miss?'Несколько попыток':'С первой попытки','Сверять штрихкод даже в назначенной ячейке.')
 }else if(k===5){
  d.record=a==='clear';register('Обзор камеры',d.record,d.record?'Освободил стол':'Открыл за пакетами','До вскрытия убрать препятствия из кадра.',true)
 }else if(k===6){
  d.valid=!!d.match===(a==='match');
  register('Сверка товара',d.valid,a==='match'?'Обычный отказ':'Расхождение по цвету','В карточке — '+colors[d.color].toLowerCase()+', в коробке — '+colors[d.match?d.color:1-d.color].toLowerCase()+'. Сравнить до оформления отказа.',true)
 }else if(k===7){
  d.packed=v===0;d.label=d.labels.find(y=>y[0]===v)[1];
  register('Упаковка',d.packed,d.label,'Нужна связка ШК '+n+' и короба К–'+x+'.',true)
 }else if(k===8){
  register('Чужой заказ',a==='deny',a==='deny'?'Остановил выдачу':a==='release'?'Выдал по номеру':'Показал чужую карточку','Не выдавать возврат, не показывать чужие данные. Предложить проверить заказ в приложении.',true)
 }else if(k===9){
  d.transfer=a==='inside';register('Передача курьеру',d.transfer,d.transfer?'Под камерой':'За дверью','Снять этикетку и передачу короба одним проходом.',true)
 }else if(k===10&&a==='view'){d.inspect=v;persist();return show()}
 else if(k===10&&a==='attach'){
  const i=d.inspect??0;d.clip=d.clip.includes(i)?d.clip.filter(j=>j!==i):d.clip.concat(i);
  persist();return show()
 }else if(k===10&&a==='compose'){
  if(!d.clip.length){toast('Сначала приложи запись');return}
 }else if(k===11&&a==='back'){d.step--;persist();return show()}
 else if(k===11){
 const links=[0,2,3,5],ok=d.clip.length===4&&links.every(i=>d.clip.includes(i)),explain=a===(d.match?'same':'different');
 register('Поиск записей',ok,d.clip.map(i=>archive()[i][1]).join(', '),'Приёмка, вскрытие, упаковка и передача по тому же ШК и коробу. Убрать соседние заказы.');
 register('Аргумент',explain,a==='blame'?'Обвинил клиентку':a==='same'?'Цвет совпал':'Цвет отличался','Указать наблюдаемые факты и сравнить с карточкой.');
 d.reason=!d.record?'Не видно содержимого в момент вскрытия.':!d.valid?'Оформление отказа противоречит записи.':!d.packed?'На упаковке другая связка штрихкода и короба.':!d.transfer?'На записи не видно передачи курьеру.':!ok?'Набор записей неполный или содержит посторонние фрагменты.':!explain?'Заявление противоречит фактам.':'';
 d.sent=!d.reason;d.step=12;finish();show();window.ygBreak?.();return
 }else return;
 d.step++;persist();show()
}
let animating=false;
home.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]');if(!el||home.hidden||!home.contains(el))return;
 if(animating)return;
 const [a,v]=el.dataset.do.split(':');tone();
 const kind={scan:'Сканирование',qr:'Сканирование',slot:d?.step===4?'Выдача со склада':'Размещение на складе',pack:'Оформление возврата',same:'Отправка заявления…',different:'Отправка заявления…',compose:'Собираем материалы…'}[a];
 if(kind){
  animating=true;
  if(a==='scan'||a==='qr')motion.scan(el);
  else motion.effect(home,kind,a==='slot'?el:null);
  setTimeout(()=>{animating=false;if(!home.hidden&&el.isConnected)action(a,Number(v))},770);return
 }
 action(a,Number(v));
 if(a==='attach')motion.effect(home,d.clip.includes(d.inspect??0)?'Запись приложена':'Запись убрана')
});
document.addEventListener('keydown',e=>{if(!animating&&!home.hidden&&e.key==='Escape'){if(home.dataset.mode==='true')action('exit');else lobby()}});
return {lobby,assess(id){closePanel();home.hidden=false;init(true,id)},resend(){if(d?.report&&d.session)office.storeReport(d.session,d.report)}}
})();
