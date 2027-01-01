// Financial parameters belong to the fictional network.
const zones=[['Солнечный',0,1350,0],['Университет',36000,1400,2210],['Вокзал',64000,1900,3080],['Набережная',94000,2250,3870],['Центр',155000,2900,5550]];
const shop={
helper:['Помощник','Разгружает очередь. Плюс 14 покупок в день, зарплата 600 ₽ за смену.',5000,'team'],
manager:['Управляющая','+350 ₽ за каждый филиал, зарплата 450 ₽ в день. Выгодно с трёх точек.',9000,'team'],
lawyer:['Наставник','В стажировке уменьшает потери от ошибок на 35%. Зарплата 220 ₽ за смену.',3400,'clip'],
shelves:['Стеллажи','Вмещают ещё 8 покупок за день.',9500,'box'],
scanner:['Запасной сканер','Предупредит об одной ошибке на складе за стажировку. На экзамене отключён.',4900,'check'],
cam:['Архив камер','Дублирует записи. В стажировке вдвое снижает потери по спору.',6500,'store']
};
const missions=[['Выполни 10 операций',10,'correct',150],['Найми сотрудника',1,'staff',250],['Открой второй ПВЗ',2,'n',500],['Собери 3 спора',3,'wins',500],['Купи 2 улучшения',2,'upgrades',700],['Открой 5 пунктов',5,'n',1000]];
function fresh(){return {day:1,cash:12500,rating:480,n:1,items:[],correct:0,wins:0,staff:0,upgrades:0,task:0,phase:'idle',step:0,shift:null,last:null,done:false,sound:true,exam:false,passes:0,lessons:0}}
const has=(s,name)=>s.items.includes(name),rand=n=>Math.floor(Math.random()*n);
function shuffle(list){const a=list.slice();for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function fixed(s){
 let rent=zones.slice(0,s.n).reduce((n,z)=>n+z[2],0),pay=2100+600*has(s,'helper')+450*has(s,'manager')+220*has(s,'lawyer'),branches=zones.slice(0,s.n).reduce((n,z)=>n+z[3],0)+(s.n-1)*350*has(s,'manager');
 rent+=venues[s.life?.site||0][2];const q=network79.terms(s);return {rent,pay:pay+q.staff,branches:q.branches,other:370+45*(s.n-1)+q.transport}
}
function card(scene,time,place,title,question,choices,note,cost=500,critical=false,kind='one',count=1){
 const options=shuffle(choices),correct=choices.slice(0,count).map(x=>options.indexOf(x));
 return {scene,time,place,title,question,options,correct,note,cost,critical,kind};
}
function cases(s){
const n=s.last?.variant!=null?s.last.variant+1:s.lessons+(s.exam?1:0),pick=a=>a[n%a.length],batch=1000+rand(8400),brand=2000+rand(7000),sku=50000+rand(39000),size=38+rand(6);
const cell=['А','Б','В'][rand(3)]+'–'+(12+rand(13)),near=cell.slice(0,2)+(+cell.slice(2)+1),other=(cell[0]==='В'?'А':'В')+cell.slice(1);
const locs=[cell,near,other].flatMap(b=>[b+' · '+batch,b+' · '+(batch+10)]);
const dest=cell+' · '+batch;
let jobs=[];
const add=(...args)=>jobs.push(card(...args));
add(8,'08:55','Открытие',...pick([
['До открытия пять минут','На мониторе нет изображения с камеры над приёмкой. Курьер уже у входа.',['Сообщить старшему и восстановить обзор до разбора','Снять распаковку на свой телефон','Разобрать груз, потом сверить остатки'],'В этой смене разбор должен быть виден на камере. Личное видео не заменит запись рабочего места.'],
['Подготовь рабочее место','Коробки заслоняют камеру над столом возвратов. С чего начнёшь?',['Освободить обзор и проверить изображение','Оставить видимым только сканер','Снять общий план после упаковки'],'Нужна видимость самого товара и действий при сборке и закрытии короба.'],
['Заступаешь на смену','На столе две похожие посылки с разными статусами. Коллега ушёл.',['Сверить каждый ШК со статусом в системе','Обе убрать на полку выдачи','Обе добавить к возвратам'],'Разделяй товары по их индивидуальным штрихкодам и статусам. Похожий вид ничего не доказывает.']
]),650,true);
add(0,'09:10','Приёмка','Поставка от курьера','«Доброе утро! Вот ваш короб». Проверь наклейку и отсканируй короб в кадре.',['Сканировать короб'],'Открыл поставку. Теперь проверь каждое вложение отдельно.',0,false,'scan');
if(n%3!==2){
 add(9,'09:15','Приёмка','Пакет без товара','У пакета со штрихкодом разорван шов, внутри пусто. Выбери действия по порядку.',['Показать пустой пакет камере, не принимая товар','Закончить разбор и показать камере пустой короб','Сохранить запись от передачи до конца разбора','Принять ШК и оформить брак'],'Пустой пакет нельзя оприходовать как товар. Покажи его, затем дно пустого короба. Сохрани единый фрагмент от прибытия курьера.',1450,true,'sequence',3)
}else{
 add(10,'09:15','Приёмка','Повреждённый стикер','Код не читается. Программа предлагает «Не могу принять товар».',['Открыть предложенную процедуру и проверить данные','Взять ШК с соседней такой же упаковки','Отметить, что товара в коробе нет'],'Проблемный код разбирают по подсказке программы. Замена стикера на чужой нарушит учёт.',1100,true)
}
add(4,'10:20','Стойка выдачи','Покупательница с QR','«Здравствуйте! Я за заказом». Считай код с экрана телефона.',['Сканировать QR'],'Заказ найден. Забери товар из указанной ячейки.',0,false,'scan');
add(1,'10:23','Склад','Найди посылку','В терминале ячейка '+cell+', последние цифры ШК '+batch+'. Нажми на нужную этикетку на стеллаже.',[dest,...locs.filter(x=>x!==dest)],'Проверь оба значения. Рядом могут храниться очень похожие заказы.',850,true,'shelf');
const back=sku+1,chosen=rand(2)?sku:back;
add(10,'10:26','Сканирование','Две похожие вещи','На стойке две вещи с ШК '+sku+' и '+back+'. Клиентка забирает '+chosen+', вторую оставляет. Какой ШК '+(n%2?'отправить в возврат?':'отметить выкупленным?'),(n%2?chosen===sku:chosen===back)?['ШК '+back,'ШК '+sku,'Оба штрихкода']:['ШК '+sku,'ШК '+back,'Оба штрихкода'],'Выкуп и отказ привязаны к разным экземплярам. Проверь стикер именно той вещи, которую оформляешь.',1650,true);
const footwear=pick([
['Два размера','«В коробке разные кроссовки». В заказе размер '+size+'. Слева '+size+', справа '+(size+1)+'. Что видишь?',['Разнопарка · зафиксировать несоответствие','Обычный отказ по размеру','Брак упаковки'],'Разные размеры в одной паре — несоответствие вложения. Сверяй обе полупары и следуй отметкам программы.'],
['Цвет и модель','В заказе синие кеды K'+brand+', размер '+size+'. В коробке синие K'+(brand+10)+', размер '+size+'.',['Модель не совпадает с заказом','Всё совпадает, предложить примерку','У товара производственный дефект'],'Сходство цвета и размера не компенсирует другую модель. Проверь артикул, зафиксируй расхождение.'],
['Проверка пары','В карточке синие кеды K'+brand+', размер '+size+'. На обеих полупарах те же данные, дефектов нет. Клиенту тесно.',['Оформить отказ по выбору клиента','Поставить отметку о подмене','Указать брак из-за размера'],'Если товар соответствует карточке, неудобная посадка сама по себе не говорит о браке или подмене.'],
['Не хватает шнурков','В комплекте по карточке две пары шнурков. При вскрытии под камерой оказалась одна.',['Зафиксировать неполный комплект','Оформить как повреждение упаковки','Не учитывать запасные шнурки'],'Сверяй и дополнительные части из комплектации. Вложение неполное.']
]);
add(5,'12:40','Примерка',...footwear,1250);
add(6,'14:35','Возврат из дома',...pick([
['Свитер другого размера','«Хочу вернуть, не подошёл». В заявке свитер M, в пакете L. Одобренной заявки на несоответствие нет.',['Показать расхождение и предложить заявку продавцу','Оформить обычный возврат размера M','Изменить размер в карточке вручную'],'Не проводи обычный возврат при несовпадении. Объясни, что отличается, и предложи оформить заявку.'],
['Особая отметка','В программе «Проверить только на подмену». Возвратный свитер куплен здесь вчера. Модель и размер совпали, есть затяжка.',['Принять и отметить недостаток по подсказке','Отказать до одобрения заявки по браку','Оформить как подмену из-за затяжки'],'Здесь действует специальный сценарий простого возврата. Проверяем подмену и следуем указаниям программы. На другие случаи его не переносим.'],
['Возврат с QR','Клиентка показывает QR из заявки на возврат. Программа открыла карточку. Что проверить до подтверждения?',['Модель, цвет, размер, комплект и состояние','Только номер заявки и дату','Только совпадение упаковки с фотографией'],'Код находит заявку. До подтверждения сравни реальную вещь с карточкой и проверь условия на экране.'],
['Особая отметка','На экране «Проверить только на подмену». Вместо свитера марки «Север» принесли «Северок».',['Не принимать как обычный возврат, предложить заявку','Принять, раз есть особая отметка','Принять как брак шва'],'Упрощённые условия не отменяют проверку на подмену. Вещь другого бренда не совпадает с заказом.']
]),1400,true);
let code=sku+30;
add(2,'16:15','Упаковка','Собери возвратный короб','Отказ по ШК '+code+' уже оформлен. Под камерой выбери три действия по порядку.',['Сверить товар и упаковку с ШК '+code,'Сканировать ШК '+code+' в возвратный короб','Положить товар в этот короб и закрыть после сборки','Сканировать похожий пакет с ШК '+(code+10)],'Свяжи товар с нужной упаковкой. Сканируй в тот короб, куда он попадёт, и закрой его под камерой.',780,true,'sequence',3);
add(7,'18:30','Очередь',...pick([
['Покупатель торопится','«Код не помню, вот фамилия и номер телефона. Выдавайте уже!»',['Попросить QR либо последние 4 цифры и код','Выдать после сверки фамилии','Назвать состав заказа для подтверждения'],'Для обычной выдачи проверь код получения в системе. Не раскрывай содержимое заказа постороннему.'],
['Покажите запись','«В прошлый раз я оставил телефон. Покажите мне видео всех клиентов!»',['Уточнить время и передать запрос ответственному','Переслать запись в мессенджер','Показать архив на экране перед очередью'],'По правилам этой сети записи не показывают посетителям. Зафиксируй запрос и передай ответственному.'],
['Два заказа','«Дайте ещё посылку за жену. У нас одна фамилия». У клиента есть только собственный QR.',['Оформить его заказ и запросить код второго','Выдать оба по совпадению фамилии','Показать список заказов супруги для сверки'],'Для каждого заказа нужен соответствующий код. Предложи дождаться второго кода, не задерживая очередь.'],
['Сканер не видит QR','«Я уже три раза показывал экран!» В программе доступна ручная выдача по коду.',['Попросить последние 4 цифры и код получения','Ввести только последние 4 цифры','Попросить пароль от личного кабинета'],'Код получения можно использовать с последними четырьмя цифрами телефона. Пароль от аккаунта не нужен.']
]),1150,true);
const topic=pick(['Шапка без подворота','Цвет кед','Комплект полотенец','Два одинаковых свитера']);
const desc=pick(['На складе ждут подворот. На фото карточки и при проверке шапка без него.','Заявили другой цвет. По записи цвет совпадает с карточкой.','Удержание за недостачу. На записи комплект полный.','Оспариваем подмену. Важен ШК именно возвращённого экземпляра.']);
const target=sku+30,wrong=target+(rand(2)?10:1),box='К'+batch;
add(3,'21:10','Видеоархив',topic,desc+' Нужны все записи по ШК '+target+' до передачи короба '+box+' курьеру.', [
 '09:12 · Приёмка · ШК '+target,
 '12:08 · Сверка и отказ · ШК '+target,
 '16:15 · ШК '+target+' в короб '+box,
 '16:30 · Передача короба '+box,
 '12:10 · Сверка и отказ · ШК '+wrong,
 '16:31 · Передача короба К'+(batch+1)
 ],'Для спора проследи путь товара от приёмки до отказа и упаковки. Свяжи ШК с номером короба, затем найди передачу именно этого короба. Укажи время каждого события.',1900,false,'multi',4);
return jobs
}
const ranks=['Стажёр','Оператор','Старший смены','Управляющий','Владелец ПВЗ','Владелец сети'];
const goals=['Заверши смену с зачётом','Сдай экзамен и выполни 30 верных действий','Выполни 55 верных действий и найми сотрудника','Доведи число верных действий до 90 и сохрани оценку 4,60','Открой второй пункт','Все ступени пройдены'];
function progress(s){
 let level=s.level||0;
 const gates=[s.last?.pass,s.passes>0&&s.correct>=30,s.correct>=55&&s.staff>0,s.correct>=90&&s.rating>=460,s.n>=2];
 while(gates[level])level++;
 return level
}
function borrow(s){
 if(s.phase!=='idle'||s.failed||s.due>0)return false;
 s.cash+=15000;s.due=16500;return true
}
function repay(s){
 if(s.phase!=='idle'||!s.due||s.cash<s.due)return false;
 s.cash-=s.due;s.due=0;return true
}
function dismiss(s,id){
 if(s.phase!=='idle'||!['manager','helper','lawyer'].includes(id)||!has(s,id))return false;
 profile(s).wear[id]=0;s.items=s.items.filter(x=>x!==id);s.staff=Math.max(0,s.staff-1);return true
}
function incident(s){
 if(s.day===1||s.exam)return null;
 const events=[
 ['Ливень','Меньше посетителей. На 12 покупок меньше.',-12,0],
 ['Распродажа','Очередь до двери. Дополнительные покупки зависят от помощника.',has(s,'helper')?23:9,0],
 ['Сломался сканер',has(s,'scanner')?'Выручает запасной сканер.':'Вызов мастера стоит 700 ₽.',0,has(s,'scanner')?0:700],
 ['Поставка задержалась','Восемь клиентов перенесли визит.',-8,0],
 ['Соседи на ремонте','К тебе перенесли часть выдач. Плюс 15 покупок.',15,0]
 ];
 const pool=events.filter(e=>e[0]!==s.last?.event?.[0]);
 return pool[rand(pool.length)]
}
function start(s){
 if(s.phase!=='idle'||s.failed)return;
 s.phase='work';s.step=0;
 const jobs=cases(s),event=incident(s);
 s.shift={...fixed(s),event,variant:(s.last?.variant!=null?s.last.variant+1:s.lessons+(s.exam?1:0)),day:s.day,jobs,exam:s.exam,loss:0,results:[],chosen:[],feedback:false,guard:false,hints:0,usedHint:false,
   volume:94+(event?.[2]||0)+rand(19)+Math.floor((s.rating-450)/5)+14*has(s,'helper')+8*has(s,'shelves'),average:1070+rand(290),returns:2+rand(9)};
 setupShift(s);
}
function choose(s,i){
 if(s.phase!=='work'||s.shift.feedback)return;
 const f=s.shift,j=f.jobs[s.step];if(!j.options[i])return;
 if(['sequence','multi'].includes(j.kind)){
 f.chosen=f.chosen.includes(i)?f.chosen.filter(x=>x!==i):f.chosen.concat(i);return 'selected'
 }
 f.chosen=[i];return mark(s)
}
function mark(s){
 const f=s.shift;if(s.phase!=='work'||f.feedback||!f.chosen.length)return;
 const j=f.jobs[s.step],ok=j.correct.length===f.chosen.length&&j.correct.every((v,i)=>j.kind==='multi'?f.chosen.includes(v):f.chosen[i]===v);
 if(!ok&&!f.exam&&j.kind==='shelf'&&has(s,'scanner')&&!f.guard){f.guard=true;f.chosen=[];return 'retry'}
 let minus=ok?0:j.cost;
 if(!f.exam&&has(s,'lawyer'))minus*=.65;
 if(!f.exam&&j.kind==='multi'&&has(s,'cam'))minus*=.5;
 minus=Math.round(minus);f.loss+=minus;
 f.results.push({ok,minus,choice:[...f.chosen],hint:f.usedHint});
 f.feedback=true;
 return ok?'ok':'error'
}
function advance(s){
 const f=s.shift;if(s.phase!=='work'||!f.feedback)return;
 f.feedback=false;f.chosen=[];f.usedHint=false;
 if(++s.step===f.jobs.length)settle(s)
}
function settle(s){
 const f=s.shift;
 f.good=f.results.filter(r=>r.ok).length;
 f.critical=f.results.filter((r,i)=>!r.ok&&f.jobs[i].critical).length;
 f.score=Math.round(f.good/f.jobs.length*100);
 f.pass=f.score>=90&&!f.critical;
 let errors=f.jobs.length-f.good;
 f.volume=Math.max(50,f.volume-3*errors);
 f.turnover=(f.volume-f.returns)*f.average;
 f.fee=Math.round(f.turnover*.04);
 network79.settle79(s,f);f.payment=Math.min(s.due||0,1100);
 s.due=(s.due||0)-f.payment;
 f.tax=Math.round((f.fee+f.branches)*.045);
 f.net=f.fee+f.branches+(f.extra||0)-f.tax-f.rent-f.pay-f.other-f.loss-f.payment-(f.event?.[3]||0);
 f.change=Math.min(500,Math.max(350,s.rating+(f.rep||0)+(errors? -3*errors-3*f.critical:3)))-s.rating;
 s.rating+=f.change;s.cash+=f.net;f.closing=s.cash;s.correct+=f.good;s.lessons++;
 if(f.results.at(-1).ok)s.wins++;
 if(f.pass&&f.exam)s.passes++;
 s.last=f;s.shift=null;s.phase='summary';
 const level=progress(s);if(level>(s.level||0))f.promoted=ranks[level];
 s.level=level;finishLife(s,f);network79.end(s,f);
 s.red=s.cash<0?(s.red||0)+1:0;
 s.failed=s.red>=3;
}
function nextDay(s){if(s.phase!=='summary'||s.failed)return;s.phase='idle';s.day++;s.step=0;const l=profile(s);energy(s,l.owned.includes('home')?36:10);l.breakDay=0}
function purchase(s,key){
 if(s.phase!=='idle')return false;
 if(key==='branch'){
 if(s.n>=zones.length||s.cash<zones[s.n][1])return false;
 return false;
 }else{
 const p=shop[key];if(!p||s.cash<p[2]||has(s,key))return false;
 network79.get(s).spend+=p[2];s.cash-=p[2];s.items.push(key);s[p[3]==='team'||key==='lawyer'?'staff':'upgrades']++;
 }
 return true
}
function claim(s){let m=missions[s.task];if(!m||s.phase!=='idle'||s[m[2]]<m[1])return 0;s.cash+=m[3];s.task++;return m[3]}
function standings(s){
 let val=s.cash-(s.due||0)+zones.slice(0,s.n).reduce((a,z)=>a+z[1],0)+s.items.reduce((a,i)=>a+shop[i][2],0);
 let days=s.day-(s.phase==='summary'?0:1);
 return [['Твоя сеть',val],['Посылкин',13000+days*500],['Пакет & Ко',44000+days*920],['Коробус',90000+days*1550],['Экспресс',170000+days*2600]].sort((a,b)=>b[1]-a[1])
}

// The employee's wallet and the business account are separate. Amounts are game units.
const venues=[
 ['Двор',0,0,0,0,'Тихий двор. Стабильный поток соседей.'],
 ['У метро',1800,470,19,6,'Большой поток, напротив работает «Пакет & Ко».'],
 ['Университет',1150,270,12,4,'Студенты и общежития. Рядом «Посылкин».'],
 ['Набережная',1400,325,16,5,'Вечерний поток. Конкурент «Экспресс».'],
 ['Вокзал',1900,510,23,9,'Пассажиры и курьеры. Рядом «Коробус».']
];
const incidents=[
 ['Пропал интернет','Сканер отключился, очередь растёт. Как продолжишь смену?','Перейти на резервный канал','Выдать по скриншоту без проверки','Восстановили связь. Поток сохранён.',-120,-880],
 ['Следы кражи','Вскрыта упаковка, покупателя в зале уже нет.','Сохранить запись и передать старшему','Списать пропажу на сменщика','Архив помог установить время пропажи.',0,-1200],
 ['Тайный покупатель','Гость просит показать чужой заказ, чтобы сравнить цвет.','Отказать и предложить открыть каталог','Показать вещь под присмотром','Проверка сервиса пройдена.',260,-680],
 ['Новогодний ажиотаж','В очереди 14 человек, примерочные заняты.','Разделить выдачи и примерки','Сложить все выдачи на общий стол','Успели обслужить дополнительный поток.',530,-720],
 ['Сотрудник не вышел','Оператор заболел до открытия. Очередь уже у двери.','Найти замену на полдня','Оставить пункт без присмотра','Сменщик вышел за доплату.',-290,-1050],
 ['Проверка руководства','Управляющая сверяет возвраты, два пакета без этикеток.','Отложить и сверить по журналу','Распечатать любые похожие коды','Неучтённые позиции зафиксированы.',210,-950]
];
function profile(s){
 if(!s.life)s.life={wallet:1700,energy:95,coat:0,hair:0,hat:true,owned:[],wear:{},site:0,sites:[0],decor:[],stars:[],reviews:[],flags:[],daily:{},tasks:0,perfect:0,complaints:0};
 return s.life
}
function energy(s,delta){
 const l=profile(s);l.energy=Math.min(100,Math.max(0,l.energy+delta))
}
function challenge(s){
 const date=new Date(),day=[date.getFullYear(),date.getMonth()+1,date.getDate()].join('-'),l=profile(s);
 if(l.daily.day!==day)l.daily={day,completed:[],claimed:false};
 return l.daily
}
function medal(s,key,amount=300){
 const l=profile(s);if(l.stars.includes(key))return;
 l.stars.push(key);l.wallet+=amount
}
function dailyWin(s,key){
 const d=challenge(s);if(!d.completed.includes(key))d.completed.push(key)
}
function setupShift(s){
 const l=profile(s),f=s.shift,v=venues[l.site];
 f.side={};f.journal=[];f.extra=0;f.rep=0;f.fatigue=0;
 f.rate=1100+150*(s.level||0);
 if(!l.deck?.length)l.deck=shuffle(incidents.map((_,i)=>i));
 if(s.day===1&&!s.exam)l.deck.push(...l.deck.splice(l.deck.indexOf(0),1));
 f.incident=s.exam?0:l.deck.pop();
 f.volume+=v[3]-Math.max(0,v[4]-Math.floor((s.rating-450)/10))+(l.owned.includes('paint')?4:0)+l.decor.length;
 const tired=Object.keys(l.wear).filter(k=>has(s,k)&&l.wear[k]>=70);
 f.fatigue=(l.energy<35?9:0)+tired.length*4;
 f.volume-=f.fatigue;network79.begin(s,f);
 if(s.exam)f.volume+=6; // extra orders in the shorter exam format
 if(f.fatigue)f.journal.push('Усталость · потеряно заказов '+f.fatigue);
 if(s.exam)f.side.incident=true
}
function sideResult(s,id,ok,delta,rep,label){
 const f=s.shift;if(!f||f.side?.[id])return false;
 f.side??={};f.side[id]=true;
 f.extra=(f.extra||0)+delta;f.rep=(f.rep||0)+rep;
 (f.journal??=[]).push(label+' · '+(delta>0?'+':'')+delta+' ₽');
 const l=profile(s);l.tasks++;energy(s,-3);
 if(ok){dailyWin(s,id);if(id==='audit')medal(s,'Зоркий глаз');if(id==='late')medal(s,'Последний короб')}
 if(id==='talk'&&rep!==0){
  if(!ok)l.complaints++;
  l.reviews.unshift([s.day,ok?5:1,label]);l.reviews=l.reviews.slice(0,12);
  if(ok)medal(s,'Дипломат')
 }
 return true
}
function finishLife(s,f){
 const l=profile(s);
 f.personal=f.rate||1100;l.wallet+=f.personal;
 energy(s,-(l.owned.includes('car')?12:21)-f.critical*2);
 f.departures=[];
 for(const k of ['helper','manager','lawyer']){
  if(!has(s,k))continue;
  l.wear[k]=Math.min(100,(l.wear[k]||0)+10+Math.min(12,f.critical*3));
  if(l.wear[k]>=70&&l.wear[k]<100)(f.journal??=[]).push(shop[k][0]+' · усталость '+l.wear[k]+'%, нужен выходной');
  if(l.wear[k]>=100){
   s.items=s.items.filter(x=>x!==k);s.staff--;l.wear[k]=0;f.departures.push(shop[k][0])
  }
 }
 dailyWin(s,'shift');medal(s,'Первая зарплата');
 if(f.good===f.jobs.length){l.perfect++;medal(s,'Без ошибок',600)}
 if(s.n>1)medal(s,'Владелец сети',700);
 if(f.promoted)medal(s,f.promoted,400)
}
function stockTask(late=false){
 const count=late?10:6,base=10000+rand(70000),start=rand(count),other=(start+1+rand(count-1))%count;
 const boxes=Array.from({length:count},(_,i)=>{
  const code=base+17*i,label=late?'К–'+(i+1):'А–'+(11+i);
  return {label,code,actual:i===start?code+1:(!late&&i===other?null:code),result:null}
 });
 return {boxes,late,minutes:0,error:0}
}
function inspect(task,index,choice,fast=false){
 const box=task.boxes[index];if(!box||box.result!==null)return false;
 const right=box.actual===null?'missing':box.code!==box.actual?'swap':'ok';
 box.result=choice===right;task.minutes+=task.late?(fast?2:3):1;
 if(!box.result){task.error++;task.minutes+=3}
 return true
}
