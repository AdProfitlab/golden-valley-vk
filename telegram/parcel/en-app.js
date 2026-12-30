const $=id=>document.getElementById(id),key='pvz.empire.v2';
const money=n=>Math.round(n).toLocaleString('en-GB').replaceAll(' ',' ')+' ₽',signed=n=>(n>0?'+':'')+money(n||0),rating=n=>(n/100).toFixed(2),delta=n=>(n>0?'+':'')+rating(n);
let s=fresh(),storage=true,modal='',returnFocus,ac;
try{const old=JSON.parse(parcelStorage.getItem(key));if(old&&old.day)s=old;else{const prev=JSON.parse(parcelStorage.getItem('pvz.empire.v1'));if(prev&&prev.day){for(let k of ['day','cash','rating','n','items','correct','wins','staff','upgrades','task','sound'])s[k]=prev[k];if(prev.phase==='work')s.cash=prev.shift.before;if(prev.phase==='summary')s.day++;s.migrated=true}}}catch{storage=false}
if(s.phase==='work'&&s.shift&&!s.shift.side)setupShift(s);
function save(){try{parcelStorage.setItem(key,JSON.stringify(s))}catch{storage=false}}
const btn=(a,t,c='')=>'<button class="modalbtn '+c+'" data-act="'+a+'">'+t+'</button>';
const row=(text,value,c='')=>'<div class="moneyrow '+c+'"><span>'+text+'</span><b>'+value+'</b></div>';
const entry=(icon,title,txt,action)=>'<div class="entry">'+ico(icon)+'<div><h3>'+title+'</h3><span class="detail">'+txt+'</span></div>'+action+'</div>';
const nav=(a,i,t)=>'<button class="navbtn" data-act="'+a+'">'+ico(i)+t+'</button>';
function tone(type='tap'){
 if(!s.sound||s.effects===false||document.hidden||window.gamePaused)return;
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
 $('panel').innerHTML='<div class="title">'+ico(icon)+'<h2 id="heading">'+title+'</h2>'+(lock?'':'<button class="close" aria-label="Close" data-act="close">×</button>')+'</div><div class="content">'+html+'</div>';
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
 $('day').innerHTML=ico('sun')+'<span>Day '+s.day+'<time class="walltime"></time></span>';
 motion.stamp();$('cash').innerHTML=ico('coin')+money(s.cash);
 $('rating').innerHTML=ico('star')+rating(s.rating);
 $('stores').innerHTML=ico('store')+s.n+' / 5';
 $('audio').innerHTML=ico(s.sound?'on':'off');$('audio').setAttribute('aria-pressed',s.sound);
 $('menu').innerHTML=ico('gear');
 const val=m?Math.min(m[1],s[m[2]]):s.n,goal=m?m[1]:5;
 $('quest').innerHTML='<button class="mission '+(m&&val===goal?'ready':'')+'" data-act="task">'+ico('clip')+'<span>'+(m?m[0]:'All stores')+'<span class="progress"><i><b style="width:'+val/goal*100+'%"></b></i>'+val+'/'+goal+'</span></span></button><button class="mission mode" data-act="modes">'+ico(s.exam?'cup':'team')+(s.exam?'Exam':'Training')+'</button>';
 life.idle();
 $('hint').innerHTML='<button class="bubble" data-act="investigate">'+ico('box')+'<strong>Cost of a Mistake</strong></button>';
 $('actions').innerHTML='<nav class="dock">'+nav('team','team','Staff')+nav('up','up','Upgrades')+'<button class="primary" data-act="start">'+ico('play')+(s.exam?'Start exam':'Start shift')+'</button>'+nav('map','map','Map')+nav('rank','cup','Rank')+'</nav>';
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
 const top='<div class="worktop"><span class="hud">'+ico('sun')+'Day '+s.day+'<em>'+j.time+'</em></span><button class="tile" data-act="menu" aria-label="Menu">'+ico('gear')+'</button></div>';
 let body='';
 if(fb){
 let ok=r.ok;
 body=f.exam?'<div class="notice"><h3>Answer recorded</h3>Review all decisions after closing.</div>':'<div class="notice '+(ok?'right':'wrong')+'"><h3>'+(ok?'Correct!':(j.critical?'Critical error':'Mistake')+' · −'+money(r.minus))+'</h3>'+j.note+'</div>'+(!ok?solution(j):'');
 body+=btn('advance',s.step===f.jobs.length-1?'Close shift':'Next');
 }else{
 body='<p class="question">'+j.question+'</p>';
 if(j.kind==='multi')body+='<div class="tip">Tap ▶ to watch. Tap a row to add it to your case.</div>';
 if(special)body+='<div class="touchguide">'+ico(j.kind==='scan'?'box':'clip')+(j.kind==='scan'?'Tap the code in the yellow frame':'Tap the matching bin')+'</div>';
 else {
 body+='<div class="answers">'+j.options.map((opt,i)=>{
 const selected=f.chosen.indexOf(i);return (j.kind==='multi'?'<div class="cliprow"><button class="preview" aria-label="Watch '+opt+'" data-act="watch:'+i+'">▶</button>':'')+'<button class="answer '+(selected>=0?'chosen':'')+'" data-act="pick:'+i+'" aria-pressed="'+(selected>=0)+'"><span>'+(set?selected>=0?j.kind==='sequence'?selected+1:'✓':'':i+1)+'</span>'+opt+'</button>'+(j.kind==='multi'?'</div>':'')
 }).join('')+'</div>';
 if(set)body+='<button class="modalbtn submit" data-act="submit" '+((j.kind==='sequence'?f.chosen.length!==3:!f.chosen.length)?'disabled':'')+'>'+(j.kind==='sequence'?'Confirm order · '+f.chosen.length+'/3':'Attach clips · '+f.chosen.length)+'</button>';
 }
 if(!f.exam&&!special)body+=f.usedHint?'<div class="tip">'+j.note+'</div>':'<button data-act="tip" class="linkbtn">Mentor hint</button>';
 }
 const markup='<div class="deskhead"><div><strong>'+j.place+'</strong><span>'+(f.exam?'Exam':'Training')+' · '+(s.step+1)+' / '+f.jobs.length+'</span></div><time class="walltime"></time><div class="pips">'+pips+'</div></div><div class="paper"><h2>'+j.title+'</h2>'+body+'</div>';
 if($('sim').dataset.step!==String(s.step)||!$('desk')){
 $('sim').dataset.step=s.step;
 if(!fb)sound.shift(s.step);
 $('sim').innerHTML=stage(j.scene,sceneControls(j))+'<div class="desk" id="desk"></div>'+top;
 }
 $('desk').innerHTML=markup;motion.stamp();
 if(j.kind==='multi')watch(f.watching??0);
 else motion.artwork($('sim'),j.scene);
 if(j.scene===8&&!$('sim').querySelector('.viewcameras'))$('sim').querySelector('.stage').insertAdjacentHTML('beforeend','<button class="viewcameras" data-act="camera:0">▶ Cameras</button>');
 $('sim').classList.toggle('answered',fb);
 $('sim').querySelectorAll('.scan,.label').forEach(el=>{el.disabled=fb});
 if(fb)$('desk').scrollTop=0;
}
function watch(i){
 const f=s.shift,j=f.jobs[s.step];if(j.kind!=='multi'||!j.options[i])return;
 f.watching=i;const label=j.options[i],item=['hat','shoes','clothes','clothes'][(f.variant||0)%4];
 const type=label.includes('Intake')?'receive':label.includes('handoff')?'send':label.includes('into box')?'pack':label.includes('12:10')?'verify':item;
 motion.archive($('sim'),type,label);
 $('desk').querySelectorAll('.preview').forEach((el,n)=>el.classList.toggle('active',n===i))
}
function solution(j){return '<div class="sol"><b>Best move</b>'+j.correct.map((c,i)=>'<div>'+(j.kind==='sequence'?(i+1)+'. ':'')+j.options[c]+'</div>').join('')+'</div>'}
function scorecard(f){
 return '<div class="score">'+ico(f.pass?'cup':'clip')+'<div><h3>'+(f.exam?(f.pass?'Exam passed':'Exam failed'):(f.pass?'Training passed':'Keep practicing'))+'</h3>'+f.good+' of '+f.jobs.length+' correct · '+f.score+'%</div></div>'+row('Critical errors',f.critical)+(!f.exam?row('Hints',f.hints):'')+'<span class="detail">Score at least 90% with no critical mistakes to pass.</span>'
}
function ledger(f){
 return '<div class="moneybook">'+row('Sales / returns',f.volume+' / '+f.returns)+row('Net sales',money(f.turnover))+row('Store income · 4%',money(f.fee))+(f.branches?row('Branch income before rent',signed(f.branches)):'')+row('Total rent',signed(-f.rent))+row('Staff',signed(-f.pay))+row('Internet and supplies',signed(-f.other))+row('Mistake costs',signed(-f.loss))+(f.event?row(f.event[0],signed(-f.event[3])):'')+(f.payment?row('Loan payment',signed(-f.payment)):'')+life.accounts(f)+row('Net change',signed(f.net),'total '+(f.net<0?'negative':'positive'))+row('Closing balance',money(f.closing??s.cash))+'</div>'
}
function showSummary(){
 let f=s.last;
 openPanel('summary','coin','Day report '+f.day,(s.failed?'<div class="notice wrong"><h3>Bankruptcy</h3>Three shifts in the red. You can read your final report until you start again.</div>':s.red?'<div class="notice wrong">Negative balance · '+s.red+' of 3 days until bankruptcy. Check expenses and loan options before your next shift.</div>':'')+(f.promoted?'<div class="notice right">Promotion · '+f.promoted+'</div>':'')+scorecard(f)+ledger(f)+life.report(f)+btn('review','Shift review','plain')+(s.failed?btn('newnetwork','Start a new chain'):btn('next','Next day'))+'<span class="detail">All money is fictional. Sales include regular visits between tasks.</span>',true)
}
function review(){
 let f=s.last;
 openPanel('review','clip','Shift review',f.jobs.map((j,i)=>{
 const r=f.results[i];return '<details '+(!r.ok?'open':'')+'><summary class="'+(r.ok?'positive':'negative')+'">'+j.time+' · '+j.title+' · '+(r.ok?'Correct':signed(-r.minus))+'</summary><p>'+j.question+'</p><p><b>Your choice</b> · '+r.choice.map(c=>j.options[c]).join(' / ')+'</p>'+(!r.ok?solution(j):'')+'<p>'+j.note+'</p></details>'
 }).join('')+btn('close','Back to report'),s.phase==='summary')
}
function showReport(){
 if(s.phase==='work'){let f=s.shift;return openPanel('report','clip','Day '+s.day,row('Done',f.results.length+' of '+f.jobs.length)+row('Cash',money(s.cash))+(!s.exam?row('Shift losses',money(f.loss)):'')+btn('close','Continue'))}
 openPanel('report','box','Plan for day '+s.day,'<p>Take deliveries, check pickups and returns, then collect video evidence. Play at your own pace.</p>'+row('Mode',s.exam?'Exam':'Training')+row('Daily costs',money(fixed(s).rent+fixed(s).pay+370))+btn('start','Start shift')+btn('modes','Change mode','plain')+(s.last?btn('last','Last report','plain'):''))
}
function career(){
 const lv=s.level||0;
 openPanel('career','cup','Career',row('Your role',ranks[lv],'total')+'<div class="tip">'+goals[lv]+'. Promotions are awarded at the end of a shift.</div>'+row('Correct decisions',s.correct)+row('Exams passed',s.passes)+ranks.map((t,i)=>row((i+1)+'. '+t,i<lv?'Completed':i===lv?'Current':'',i<=lv?'positive':'')).join('')+'<div class="detail">Ranks show your experience. You can run the business from day one.</div>'+btn('close','Got it'))
}
function showFinance(){
 let f=fixed(s);
 openPanel('finance','coin','Finances',row('Cash',money(s.cash))+row('Wallet',money(profile(s).wallet))+life.forecast()+row('Loan balance',money(s.due||0))+(s.due?row('Payment per shift',money(Math.min(s.due,1100)))+(s.cash>=s.due?btn('repay','Repay loan · '+money(s.due),'plain'):''):btn('bank','Game loan · 15 000 ₽','plain'))+'<div class="detail">Three negative closing balances in a row mean bankruptcy. These are fictional rates.</div>'+row('Rent per shift',signed(-f.rent))+row('Payroll',signed(-f.pay))+row('Internet and supplies',signed(-f.other))+row('Branch income before rent',signed(f.branches))+'<p>The main store earns 4% of net sales. Game tax is 4.5% of income including branches. Location, fatigue and ratings affect traffic. Mistakes can turn a profit into a loss.</p><span class="detail">All rates, costs and daily earnings are fictional.</span>'+(s.last?btn('last','Last report'):''))
}
function showShop(which){
 const team=which==='team';let html=(team?btn('career','Career · '+ranks[s.level||0],'plain'):'')+row('Cash',money(s.cash))+(s.phase==='idle'?'':'<div class="panelnote">Shop between shifts.</div>');
 for(const [k,[name,description,cost,icon]] of Object.entries(shop).slice(team?0:3,team?3:6)){
 let owned=has(s,k),locked=s.phase!=='idle'||s.cash<cost;
 html+=entry(icon,name,description,owned?(team&&s.phase==='idle'?btn('dismiss:'+k,'Dismiss','plain small'):ico('check')):'<button class="modalbtn small" '+(locked?'disabled ':'')+'data-act="buy:'+k+'">'+money(cost)+'</button>')
 }
 html+=team?life.staff():btn('decor','Design store','plain');
 html+='<span class="detail">'+(team?'Pay a hiring fee once. One clerk already works each shift for 2 100 ₽.':'Upgrades last for the entire game.')+'</span>';
 openPanel(which,team?'team':'up',team?'Staff':'Upgrades',html)
}
function showMap(){
 let html=btn('sites','Main store · '+venues[profile(s).site][0],'plain')+row('Stores open',s.n+' of 5')+row('Cash',money(s.cash));
 zones.forEach(([name,cost,rent,inc],i)=>{
 const unlocked=i===s.n&&s.phase==='idle'&&s.cash>=cost;
 html+=entry('store',name,i?'Per shift +'+money(inc-rent+(has(s,'manager')?350:0))+' after rent':venues[profile(s).site][0]+' · rent '+money(rent+venues[profile(s).site][2]),i<s.n?ico('check'):'<button class="modalbtn small" '+(unlocked?'':'disabled ')+'data-act="buy:branch">'+money(cost)+'</button>')
 });
 html+='<span class="detail">Open districts in order between shifts. Branches run automatically.</span>';
 openPanel('map','map','District map',html)
}
function showRank(){
 let table=standings(s);
 openPanel('rank','cup','Chain rankings',btn('league','Speed sorting')+btn('daily','Daily goals and rewards','plain')+table.map(([name,val],i)=>row((i+1)+'. '+name,money(val),name==='Your chain'?'me':'')).join('')+'<span class="detail">Capital is cash plus investments in branches, staff and upgrades, minus debt. Your rivals are virtual.</span>')
}
function showTask(){
 const m=missions[s.task];
 let html='<p>Open all 5 stores and reach first place in the rankings.</p>';
 if(m){
 html+=row(m[0],Math.min(m[1],s[m[2]])+' / '+m[1],'total')+row('Reward',money(m[3]),'positive');
 if(s[m[2]]>=m[1]&&s.phase==='idle')html+=btn('claim','Claim reward');
 else html+='<p class="panelnote">'+['Avoid mistakes to protect your profits.','Open “Staff” and hire an assistant.','Open “Map” once you have 36 000 ₽.','Pick clips that support your case.','Buy two different upgrades.','New branches pay out at closing.'][s.task]+'</p>'
 }else html+=row('All goals complete','6 / 6','positive');
 openPanel('task','clip','Goals',html)
}
function cameras(idx=0){
 const clips=[['receive','09:10','Receiving'],['blue','12:12','Unboxing'],['pack','16:20','Packing'],['send','17:35','Handoff']];
 if(modal!=='cameras'){
  openPanel('cameras','clip','Store cameras','<div class="stage replay"></div><div class="cliplist">'+clips.map(([,time,title],i)=>btn('camera:'+i,time+' · '+title,'small plain')).join('')+'</div><span class="detail">Simulated CCTV footage. Timestamps refer to your in-game shift.</span>')
 }
 const [type,time,title]=clips[idx];
 motion.archive($('panel'),type,time+' · '+title);
 $('panel').querySelectorAll('.cliplist button').forEach((b,i)=>{b.classList.toggle('plain',i!==idx);b.setAttribute('aria-pressed',i===idx)})
}
function showMenu(){
 let idle=s.phase==='idle';
 openPanel('menu','store','Parcel Pickup Empire',btn('close',idle?'Resume game':'Resume shift')+btn('life','My character','plain')+btn('events','Practice','plain')+btn('camera:0','Store cameras','plain')+(idle?btn('modes','Shift mode','plain')+btn('investigate','Cost of a Mistake','plain'):btn('report','Progress','plain')+btn('investigate','Cost of a Mistake','plain'))+(s.shift&&!s.shift.feedback&&!$('room')?btn('floor','Back to the floor','plain'):'')+btn('career','Career · '+ranks[s.level||0],'plain')+btn('talk','Customer chat','plain')+btn('help','How to play','plain')+btn('rank','Chain rankings','plain')+btn('audio',s.sound?'Sound · on':'Sound · off','plain')+btn('effects',s.effects===false?'Effects · off':'Effects · on','plain')+btn('reset','Start over','plain')+'<span class="detail">'+(storage?'Progress saves automatically in this browser.':'Browser storage unavailable.')+'</span>')
}
function help(){
 openPanel('help','clip','How to play','<p>Run your chain and work the counter. Open five stores and lead the rankings by capital.</p><p>Tap the floor or use arrow keys to move. Pick the yellow marker to start a task. Tap codes and bins in the scene. For sequences, select the steps in order. Tap again to deselect.</p><p>Review mistakes and earnings at closing. Individual tasks do not pay wages. Goals on the left give one-time bonuses.</p><div class="panelnote">A fictional simulation. Check each return prompt carefully. All fees, consequences and exam rules are part of the game.</div>'+ btn('close','Got it'))
}
function modes(){
 openPanel('modes','team','Shift mode',entry('clip','Training','Customer chats, stock checks and a late delivery. Hints available.',btn('mode:0',s.exam?'Select':'Selected','small'))+entry('cup','Exam','No hints or retries. Results at closing.',btn('mode:1',s.exam?'Selected':'Select','small'))+row('Exams passed',s.passes)+'<p class="detail">Get at least 90% right and avoid critical mistakes. Both modes affect your balance.</p>')
}
function checkWin(){
 if(s.phase==='idle'&&!s.done&&s.n===5&&standings(s)[0][0]==='Your chain'){
 s.done=true;save();tone('win');openPanel('victory','cup','Empire built!','<p>Five districts, first place and '+money(standings(s)[0][1])+' in capital. Your chain took the lead on day '+s.day+'!</p>'+row('Correct calls',s.correct)+row('Disputes won',s.wins)+btn('close','Resume game')+btn('reset','New game','plain'))
 }
}
let busy=false;
function act(action){
 if(busy||!$('story').hidden)return;
 const [a,k]=action.split(':');
 if(!['audio','pick','submit'].includes(a))tone();
 switch(a){

 case 'career':career();break;
 case 'bank':openPanel('bank','coin','Game loan','<p>Borrow 15.000 game rubles. Repay 16,500 ₽ across 15 shifts at 1,100 ₽ per shift. Early repayment costs the same.</p><div class="notice">Only in the game. No real money or debt.</div>'+btn('borrow','Borrow')+btn('finance','Cancel','plain'));break;
 case 'borrow':if(borrow(s)){render();showFinance()}break;
 case 'repay':if(repay(s)){render();showFinance()}break;
 case 'dismiss':openPanel('dismiss','team',shop[k][0],'<p>Dismiss this employee? Salary and perks end next shift. Hiring again costs extra.</p>'+btn('team','Keep')+btn('fire:'+k,'Dismiss','plain'));break;
 case 'fire':if(dismiss(s,k)){render();showShop('team')}break;
 case 'newnetwork':if(s.failed){closePanel();s={...fresh(),sound:s.sound,voices:s.voices,effects:s.effects};render()}break;
 case 'investigate':story.lobby();break;
 case 'modes':modes();break;
 case 'mode':if(s.phase==='idle'){s.exam=k==='1';closePanel();render()}break;
 case 'start':closePanel();sound.fx('bell');start(s);render();break;
 case 'talk':dialogue.open();break;
 case 'floor':if(s.shift){closePanel();s.shift.entered=-1;render()}break;

 case 'camera':cameras(+k);break;
 case 'watch':watch(+k);break;
 case 'pick':case 'submit':{
 if(s.phase!=='work'||modal||s.shift.feedback)return;
 let op=a==='pick'?choose(s,+k):mark(s);if(!op)return;
 if(op==='retry'){tone('bad');toast('Scanner caught a mistake. Try again.');save();return}
 if(op==='selected'){
 if(s.shift.jobs[s.step].kind==='sequence')sound.fx('parcel');
 if(s.shift.jobs[s.step].kind==='multi'){
  s.shift.watching=+k;

 }
 const y=$('desk').scrollTop;tone();render();$('desk').scrollTop=y;
 if(s.shift.jobs[s.step].kind==='multi')motion.effect($('sim'),s.shift.chosen.includes(+k)?'Clip added':'Clip removed');
 $('desk').querySelector('[data-act="'+action+'"]')?.focus({preventScroll:true});return}
 const j=s.shift.jobs[s.step];
 tone(s.exam?'tap':op==='ok'?'ok':'bad');save();
 if(j.kind==='scan'){
 busy=true;motion.scan($('sim').querySelector('.scan'));$('sim').classList.add('reading');setTimeout(()=>{$('sim').classList.remove('reading');busy=false;advance(s);render()},770)
 }else if(j.kind==='shelf'||j.kind==='multi'||j.kind==='sequence'){
 busy=true;
 const chosen=$('sim').querySelector('.label[data-act="pick:'+k+'"]');
 motion.effect($('sim'),j.kind==='shelf'?'Collecting parcel':j.kind==='multi'?'Sending evidence…':'Processing item…',chosen);
 setTimeout(()=>{busy=false;render()},720)
 }else render();
 break}
 case 'tip':s.shift.usedHint=true;s.shift.hints++;render();$('desk').scrollTop=$('desk').scrollHeight;break;
 case 'advance':sound.hush();advance(s);render();if(s.phase==='summary')tone(s.last.pass?'win':'bad');break;
 case 'review':review();break;
 case 'next':closePanel();nextDay(s);render();checkWin();break;
 case 'buy':if(purchase(s,k)){tone('ok');render();if(k==='branch')showMap();else showShop(modal);checkWin()}break;
 case 'claim':{let val=claim(s);if(val){closePanel();render();tone('win');toast('Goal complete! '+signed(val));checkWin()}break}
 case 'team':case 'up':showShop(a);break;
 case 'task':showTask();break;
 case 'map':showMap();break;
 case 'rank':showRank();break;
 case 'menu':showMenu();break;
 case 'report':showReport();break;
 case 'last':openPanel('last','coin','Daily report '+s.last.day,scorecard(s.last)+ledger(s.last)+btn('review','Shift review'));break;
 case 'finance':showFinance();break;
 case 'rep':openPanel('rep','star','Reputation',btn('reviews','Reviews','plain')+row('Chain rating',rating(s.rating)+' / 5.00')+'<p>A perfect shift adds 0.03. A mistake costs 0.03, a critical one 0.06. Higher ratings bring more orders.</p>');break;
 case 'effects':
  s[a]=s[a]===false;if(s[a])s.sound=true;save();sound.hush(true);showMenu();
  if(s[a]){sound.unlock();sound.fx('bell')}break;
 case 'audio':
  s.sound=!s.sound;if(s.sound&&s.effects===false)s.effects=s.voices=true;
  save();sound.hush(true);if(s.phase==='idle')render();
  if(modal==='menu')showMenu();else toast(s.sound?'Sound on':'Sound off');
  if(s.sound){sound.unlock();sound.fx('bell')}break;
 case 'help':help();break;
 case 'reset':openPanel('reset','store','Start over?','<p>Your chain will be reset. Your “Cost of a Mistake” story will be kept.</p>'+btn('close','Keep playing')+btn('restart','Reset progress','plain'));break;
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

motion.start();render();checkWin();
for(const name of sheets){const bg=new Image();bg.src=name+'.webp'}

window.gamePause=v=>{
 window.gamePaused=v;document.getElementById("app").inert=v
 if(v){sound.hush(true);ac?.suspend();document.querySelectorAll('video').forEach(el=>{if(!el.paused){el.dataset.suspended='1';el.pause()}})}
 else {
  if(s.sound)ac?.resume()
  document.querySelectorAll('video[data-suspended]').forEach(el=>{delete el.dataset.suspended;el.play().catch(()=>{})})
 }
}
