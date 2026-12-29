// One daily round per signed-in account. The server checks each label and computes the time bonus.
const league=(()=>{
let q=null,answers=[],practice=false,timer=0,base=0,request=0;
const copy='<span class="detail">Найди 8 точных совпадений по ячейке и ШК. За каждое — 100 очков. За скорость даём до 60 дополнительных очков. Каждая секунда уменьшает бонус на одно очко.</span>';
const button=(act,title,alt=false)=>'<button class="modalbtn '+(alt?'plain':'')+'" data-league="'+act+'">'+title+'</button>';
function page(html){openPanel('league','cup','Сборка на скорость',html)}
async function api(body){
 const res=await fetch('/api/league',{method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,headers:{'Content-Type':'application/json','X-PVZ':'league'},cache:'no-store',signal:AbortSignal.timeout(9000)});
 if(!res.ok)throw Error(String(res.status));
 return res.json()
}
function offline(){
 page(note('В рейтинге GromShift учитываются правильные операции за завершённые смены. Здесь можно потренироваться.')+copy+button('practice','Тренироваться'))
}
function note(t){return '<div class="tip">'+t+'</div>'}
async function open(){
 const id=++request;
 if(window.ygBuild)return offline();
 page('Обновляем таблицу…'+button('practice','Тренироваться',true));
 try{
  const {rows,mine,day}=await api();
  if(modal!=='league'||id!==request)return;
  page(row('Турнир дня',day)+copy+
   (mine?.points!=null?note(mine.nickname+' · '+mine.hits+' из 8 · '+mine.points+' очков'):button('start',mine?'Продолжить турнир':'Войти в турнир'))+
   '<small class="detail">Одна попытка до 00:00 UTC. Отсчёт идёт даже при выходе. После финиша участникам видны игровой псевдоним и очки.</small>'+
   '<h3>Лучшие результаты</h3>'+(rows.map((r,i)=>row((i+1)+'. '+r.nickname,r.points+' очк.',r.me?'me':'')).join('')||note('Пока никто не финишировал.'))+
   button('practice','Тренироваться',true)+button('open','Обновить',true))
 }catch{if(modal==='league'&&request===id)offline()}
}
function puzzle(){
 const n=10000+rand(80000),target='Б–12 · '+n;
 return {target,labels:shuffle([target,'Б–12 · '+(n+1),'Б–12 · '+(n+10),'Б–13 · '+n])}
}
function clock(){
 const el=$('roundTime');if(!el)return clearInterval(timer);
 el.textContent=Math.floor((performance.now()-base)/1000)+' с'
}
async function start(local){
 const id=++request;practice=local;answers=[];q=null;
 page('Готовим полки…');
 try{
  const data=local?{questions:Array.from({length:8},puzzle),elapsed:0}:await api({action:'start'});
  if(request!==id||modal!=='league')return;
  q=data;base=performance.now()-q.elapsed;clearInterval(timer);turn();timer=setInterval(clock,200)
 }catch(err){if(id===request&&modal==='league'){if(err.message==='409')return open();offline()}}
}
async function finish(){
 clearInterval(timer);
 const id=++request;
 page('Проверяем накладную…');
 try{
  const n=q.questions.filter((x,i)=>x.target===x.labels[answers[i]]).length;
  const result=practice?{hits:n,points:n*100+(n?Math.max(0,60-Math.floor((performance.now()-base)/1000)):0)}:await api({action:'finish',answers,day:q.day});
  if(!practice&&result.hits===8){medal(s,'Быстрая сборка');save()}
  if(request!==id||modal!=='league')return;
  tone(result.hits===8?'win':'ok');
  page(note((practice?'Тренировка':'Турнир')+' · '+result.hits+' из 8 · '+result.points+' очков')+
   (practice?'':button('open','Таблица игроков'))+button('practice','Ещё тренировка',true))
 }catch(err){
  if(id!==request||modal!=='league')return;
  if(err.message==='409')return open();
  page(note('Не удалось подтвердить результат.')+button('retry','Повторить отправку')+button('open','Проверить таблицу',true))
 }
}
function turn(){
 const item=q.questions[answers.length];
 page('<div class="line">'+(practice?'Тренировка':'Турнир')+' · '+(answers.length+1)+' / 8<span id="roundTime"></span></div>'+
 '<div class="targetCode">Найди этикетку<b>'+item.target+'</b></div><div class="codeGrid">'+item.labels.map((label,i)=>'<button class="label" data-league="answer:'+i+'"><i></i>'+label+'</button>').join('')+'</div>');clock()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-league]');if(!el||modal!=='league'||!el.isConnected)return;
 const [a,k]=el.dataset.league.split(':');
 if(a==='practice'||a==='start')return start(a==='practice');
 if(a==='open')return open();
 if(a==='retry')return finish();
 if(a==='answer'){
  answers.push(+k);sound.fx('scan');
  if(answers.length===8)finish();else turn()
 }
});
return {open}
})();
