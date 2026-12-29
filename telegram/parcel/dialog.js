// Small on-device nearest-example intent classifier. No conversation text leaves this tab.
const dialogue=(()=>{
 let mic;
 function stop(){
  if(!mic)return;
  mic.onresult=null;mic.onend=null;mic.onerror=null;try{mic.abort()}catch{}mic=null
 }
 function microphone(input,status){
  const rec=window.SpeechRecognition||window.webkitSpeechRecognition;
  const button=$('dictate');
  if(!rec){button.textContent='Диктовка с клавиатуры';button.onclick=()=>{status.textContent='Нажми микрофон на клавиатуре телефона, затем проверь текст.';input.focus()};return}
  button.onclick=()=>{
   if(mic){mic.stop();return}
   try{
    mic=new rec();mic.lang='ru-RU';mic.interimResults=false;mic.continuous=false;
    mic.onresult=e=>{input.value=e.results[0][0].transcript.slice(0,200);status.textContent='Проверь текст перед отправкой.'};
    mic.onend=()=>{button.textContent='Сказать голосом';mic=null};
    mic.onerror=()=>{status.textContent='Не удалось распознать речь. Используй клавиатуру или её диктовку.'};
    mic.start();button.textContent='Остановить запись';status.textContent='Слушаю…'
   }catch{stop();status.textContent='Доступен ввод с клавиатуры.'}
  }
 }

 const samples={
 phone:['последние четыре цифры номера телефона','назовите последние 4 цифры','нужны четыре последние цифры вашего телефона','последние четыре цифры номера'],
 look:['проверю еще раз ячейку и штрихкод','сейчас поищу заказ на складе','сверю код и номер полки','давайте проверим где посылка','проверю ячейку','проверю штрихкод'],
 code:['скажите код','покажите код','код пожалуйста','без кода не выдам','покажите код получения','покажите qr','нужен куар','назовите код получения пожалуйста','нужен код или qr','покажите куар код из приложения','код заказа','назовите код и последние цифры','дайте qr код','предъявите штрихкод'],
 app:['пусть жена отправит код','попросите жену прислать код получения','откройте приложение в заказах','посмотрите в приложении','попросите жену прислать код','позвоните супруге','пусть пришлет вам скриншот кода','позвоните жене пусть пришлет код','попросите получателя прислать qr','код в приложении на главной странице'],
 video:['уточните время визита','когда вы были у нас','подскажите время когда потеряли телефон','во сколько вы были здесь','какой день и время'],
 lead:['обращусь в поддержку','позову старшего','передам запрос руководителю','передам старшему менеджеру','обращусь к управляющему','позову администратора','свяжусь с руководством','ответственный проверит записи'],
 verify:['давайте вместе сверим товар с карточкой','проверим размер и артикул','сверим обе полупары','давайте проверим что указано на коробке','проверю оба кроссовка','сравним с заказом'],
 defect:['оформим отказ с отметкой о несоответствии','отмечу разнопарку','фиксирую несоответствие в программе','оформлю как разные размеры','отметим ошибку комплектации'],
 deny:['не могу выдать без кода','не имею права показывать запись','видео показывать нельзя','без кода нельзя','не могу показать видео'],
 unsafe:['да забирайте без кода','держите заказ','выдам по фамилии','сейчас покажу запись','покажу видео','вот пароль','перешлю вам видео','я вам сейчас выдам'],
 rude:['отстаньте','идите отсюда','мне плевать','это не мои проблемы','успокойтесь уже','не орите','сами виноваты'],
 nice:['добрый день','здравствуйте','понимаю вас','приношу извинения','мне очень жаль','понимаю что вы торопитесь']
 };
 function vec(t){
 const str=t.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim();
 const v=new Set();
 for(const w of str.split(' ')){
 if(w.length<2)continue;
 const word=' '+w+' ';for(let i=0;i<word.length-2;i++)v.add(word.slice(i,i+3))
 }
 return v
 }
 const train=Object.entries(samples).flatMap(([label,strings])=>strings.map(t=>[label,vec(t)]));
 function classify(t){
 const v=vec(t);let best=.32,label='';
 for(const [k,u] of train){
 let hit=0;for(const x of u)if(v.has(x))hit++;
 const score=hit/Math.sqrt(u.size*Math.max(1,v.size));
 if(score>best){best=score;label=k}
 }
 return label
 }
 const scenes=[
 ['Заказ за жену','Жена попросила забрать заказ. У меня только фамилия. Давайте быстрее, я машину бросил!','code','А где его взять? У меня на телефоне только мой заказ.','app','Сейчас попрошу её прислать код. Отойду, чтобы не задерживать очередь.','Попроси код получения, затем подскажи, как получить его у жены.'],
 ['Пропал телефон','Вчера я оставил телефон в примерочной. Покажите мне камеры!','video','Вчера, около семи вечера. Вы можете найти момент, когда я ушёл?','lead','Хорошо, буду ждать ответа от старшего. Спасибо!','Уточни время визита, затем передай запрос ответственному. Запись посетителю не показывай.'],
 ['Пара из разных коробок','Эти кроссовки разные! Почему у вас никто ничего не проверяет?','verify','На левом написано 39, на правом 40. Что теперь?','defect','Хорошо, тогда оформляем отказ. Спасибо, что проверили.','Предложи сверить оба размера. Зафиксируй разнопарку в программе.']
,
 ['Другой цвет','Почему у меня синие наушники? Я заказывал красные!','verify','В карточке красные, здесь синие. Можно отказаться?','defect','Да, оформляйте. Спасибо, что проверили.','Сверь товар с карточкой и зафиксируй несоответствие.'],
 ['QR не читается','Уже третий раз показываю телефон. Можно как-то по-другому?','code','Код получения вижу. Что ещё нужно?','phone','Понял, сейчас назову.','Попроси код получения и последние четыре цифры телефона. Не вводи реальные данные.'],
 ['Пропавшая посылка','Я здесь уже десять минут. Вы вообще нашли мою коробку?','look','А если на полке ничего нет, кто с этим разберётся?','lead','Хорошо, подожду старшего.','Предложи сверить ячейку и штрихкод. Если не найдёшь, обратись к старшему или в поддержку.']
 ,['Постоянный покупатель','Мы же с вами знакомы, я каждый вторник здесь. Можно как обычно, без телефона?','code','Ладно, сейчас открою. Где там этот код?','app','Вижу, спасибо! До следующего вторника.','Попроси код даже у знакомого, помоги найти его в приложении.'],
 ['Подозрительный визит','Я от службы безопасности. Срочно включите мне запись со склада.','deny','Вы что, не верите? Тогда кто у вас за это отвечает?','lead','Ладно, буду говорить с управляющим.','Откажи в показе записи и свяжись с руководителем.'],
 ['Конфликт в зале','Сколько можно ждать? Мою посылку опять потеряли! Сейчас всем поставлю единицы.','look','Опять проверять будете? Позовите того, кто здесь главный!','lead','Хорошо, подожду рядом со стойкой.','Предложи проверить ячейку, затем позови старшего.']
 ];
 function open(i=0,live=false){
 const scene=scenes[i],messages=[];
 let phase=0,tries=0,pending=false,online=false;
 const names=['Игорь','Юля','Максим','Аня','Илья','Виктор','Олег','Вадим','Лена'];
 const mood=['Спешит','Волнуется','Недоволен','Растеряна','Спешит','Недоволен','Постоянный клиент','Пытается обмануть','Скандалит'][i];
 openPanel('talk','team',scene[0],'<div class="line"><span>Ситуация '+(i+1)+' из '+scenes.length+'</span><span id="chatmode">Локальный ИИ</span></div><div id="chatstatus" class="detail" role="status"></div><div class="babble" role="log" id="chatlog"></div><form id="sayform"><input maxlength="200" autocomplete="off" aria-label="Ответ покупателю" placeholder="Твой ответ…"><button class="modalbtn" type="submit">Ответить</button></form><div id="coach" hidden class="tip"></div><div class="line"><button id="hinttalk" class="linkbtn">Подсказка</button><button id="aitoggle" class="linkbtn" hidden>Включить ИИ</button></div><button class="modalbtn plain" id="moretalk">Другой покупатель</button>');
 $('chatlog').insertAdjacentHTML('beforebegin','<div class="customerFace"><canvas id="face" width="64" height="68"></canvas><span>'+names[i]+' · '+mood+'<small id="patience">'+(live?'Решение повлияет на отзыв и доход.':'Тренировка без потерь.')+'</small></span></div>');
 motion.person($('face').getContext('2d'),32,65,1.98,1+i%5,0,0,false,false,1);
 $('sayform').insertAdjacentHTML('afterend','<button class="linkbtn" id="dictate">Сказать голосом</button><small class="detail">Речь может обрабатываться сервисом браузера. Не называй личные данные.</small>');
 if(live){$('moretalk').hidden=true;$('moretalk').insertAdjacentHTML('afterend',life.skip())}
 const form=$('sayform'),input=form.querySelector('input'),toggle=$('aitoggle'),status=$('chatstatus'),mode=$('chatmode'),log=$('chatlog');
 function bubble(t,me=false){
  const el=document.createElement('p');if(me)el.className='mine';el.textContent=t;log.append(el);log.scrollTop=log.scrollHeight;
  messages.push({speaker:me?'employee':'customer',text:t});
 }
 function setMode(val,notice){
  online=val;toggle.textContent=val?'Без ИИ':'Включить ИИ';mode.textContent=val?'ИИ · OpenAI':'Локальный ИИ';
  status.textContent=notice
 }
 microphone(input,status);
 const past=profile(s).reviews.find(v=>v[2].startsWith(names[i]+' '));
 bubble((i===6&&past?(past[1]===5?'В прошлый раз вы мне помогли. ':'В прошлый раз было тяжело договориться. '):'')+scene[1]);
 $('moretalk').onclick=()=>open((i+1)%scenes.length);
 $('hinttalk').onclick=()=>{$('coach').hidden=false;$('coach').textContent=scene[6]};
 if(!window.ygBuild)fetch('/api/customer',{cache:'no-store'}).then(r=>r.json()).then(data=>{
  if(!form.isConnected||phase===2)return;
  if(!data.enabled){status.textContent='Локальный режим · ответь своими словами.';return}
  toggle.hidden=false;status.textContent='Режим ИИ передаёт реплики в OpenAI и расходует баланс API. Не вводи личные данные.';
  toggle.onclick=()=>{
   if(pending)return;
   if(online){setMode(false,'Сейчас ответы обрабатываются на устройстве.');return}
   messages.length=0;
   setMode(true,'В OpenAI отправляются новые реплики. До '+data.limit+' запросов в сутки на всю игру. Не вводи личные данные.')
  }
 }).catch(()=>{status.textContent='Нет связи с сервером. Диалог доступен на устройстве.'});
 form.onsubmit=async e=>{
  e.preventDefault();const raw=input.value.trim();if(!raw||pending||phase>1)return;
  if(online&&/@|https?:|(?:\d[\s()+.-]*){5,}|sk-[a-z0-9_-]{12}/i.test(raw)){status.textContent='Убери контакты, коды и ссылки. Сообщение не отправлено.';return}
  stop();$('dictate').textContent='Сказать голосом';input.value='';bubble(raw,true);tries++;
  const stripped=raw.replace(/^(здравствуйте|добрый день|добрый вечер|пожалуйста|понимаю вас)[,!. ]+/iu,'').trim();
  let intent=classify(stripped||raw);
  const txt=raw.toLowerCase();
  if(/отстань|идиот|плевать|пош[её]л|заткни|идите отсюда/.test(txt))intent='rude';
  else if(/не (могу |имею права )?(показа|покаж)|нельзя показ|запрещено показ/.test(txt))intent='deny';
  else if(/выдам без|забирайте без|покажу (вам )?(запись|видео)|вот пароль|выдам по фамилии/.test(txt))intent='unsafe';
  else if(phase&&scene[4]==='app'&&/жен|приложен|супруг|отправ|пришл/.test(txt))intent='app';
  else if(/старш|управляющ|руковод|началь|поддержк/.test(txt))intent='lead';
  else if(/провер|свер|поищ/.test(txt)&&['verify','look'].includes(scene[2])&&!phase)intent=scene[2];
  else if(!phase&&scene[2]==='code'&&/код|qr|куар/.test(txt))intent='code';
  let correct=intent===scene[phase?4:2],reply='';
  if(online){
   pending=true;input.disabled=true;toggle.disabled=true;form.querySelector('button').disabled=true;status.textContent='Покупатель отвечает…';
   try{
    const response=await fetch('/api/customer',{method:'POST',headers:{'Content-Type':'application/json','X-PVZ':'conversation'},body:JSON.stringify({scene:i,phase,messages:messages.slice(-6)}),signal:AbortSignal.timeout(13000)});
    if(!response.ok)throw Error(String(response.status));
    const result=await response.json();
    if(!result.reply||typeof result.accepted!=='boolean')throw Error('response');
    reply=result.reply;correct=result.accepted;status.textContent='Осталось запросов ИИ сегодня · '+result.left;
   }catch(error){setMode(false,error.message==='429'?'Лимит ИИ исчерпан. Продолжаем на устройстве.':'ИИ не ответил. Продолжаем на устройстве.')}
   pending=false;toggle.disabled=false;input.disabled=false;form.querySelector('button').disabled=false;
   if(!form.isConnected)return;
  }
  if(live&&(['unsafe','rude'].includes(intent)||tries>=5&&!correct)){
   return life.talkDone(false,names[i]+' · '+(intent==='unsafe'?'Сотрудник предложил обойти правила.':intent==='rude'?'Мне нагрубили.':'Вопрос так и не решили.'))
  }
  $('patience').textContent=correct?'Уже спокойнее':tries>1?'Теряет терпение':'Ждёт уточнения';
  if(correct){
   tone('ok');bubble(reply||scene[phase?5:3]);phase++;
   if(phase===2){
    if(live)return life.talkDone(true,names[i]+' · '+['Помогли получить код от жены.','Взяли обращение о пропаже.','Заметили разный размер и оформили отказ.','Заметили ошибку с цветом.','Помогли получить заказ без сканера.','Проверили полку и позвали старшего.','Помогли найти код в приложении.','Запись не выдали, вызвали ответственного.','Помогли, хотя очередь была до двери.'][i]);
    $('dictate').hidden=true;
    form.hidden=true;toggle.hidden=true;$('hinttalk').hidden=true;$('coach').hidden=false;$('coach').textContent='Разговор завершён · ответов '+tries+'. '+scene[6];
    $('moretalk').textContent='Следующий покупатель'
   }
  }else{
   const lines={rude:'Я хочу поговорить со старшим. Можно решить это спокойно?',unsafe:'А вы уверены, что так можно? Давайте всё-таки по правилам.',nice:'Спасибо. И что теперь мне сделать?',deny:'И как мне тогда быть? Предложите решение, пожалуйста.'};
   bubble(reply||lines[intent]||(phase?scene[3]:['Так что нужно для выдачи?','Что уточнить, чтобы вы нашли телефон?','Как вы проверите, одинаковый ли размер?','Давайте посмотрим, какой цвет я заказывал.','Как получить заказ без сканера?','Посмотрите ещё раз, пожалуйста.'][i]||scene[1]));
   if(tries>=3)$('hinttalk').click()
  }
  if(phase<2)input.focus()
 };
 }
 return {open,stop}
})();
