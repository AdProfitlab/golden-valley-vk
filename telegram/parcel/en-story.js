const story=(()=>{
const key='pvz.story.1',home=document.getElementById('story'),cells=['A–11','A–12','B–11','B–12','C–11','C–12'];
let d=null,history=[],durable=true;
try{const prev=JSON.parse(parcelStorage.getItem(key)||'{}');d=prev.active||null;history=prev.history||[]}catch{durable=false}
function persist(){try{parcelStorage.setItem(key,JSON.stringify({active:d,history}))}catch{durable=false}}
const b=(action,txt,cl='modalbtn')=>'<button class="'+cl+'" data-do="'+action+'">'+txt+'</button>';
const gameOnly=true;
function lobby(){
 closePanel();home.hidden=false;
 const resume=d?b('continue',d.step===12?'Last result':'Resume · day '+day()):'';
 const buttons=b('game',ico('play')+'Play story',d?'modalbtn plain':'modalbtn')+(gameOnly?'':b('test',ico('clip')+'Trainee test','modalbtn plain')+(history.length?b('history','Test history · '+history.length,'linkbtn'):''));
 const text='Three customers are waiting. In two days the warehouse will charge you 17,890 ₽ for a swap. Can you prove what happened?';
 frame(12,'Cost of a Mistake','3 days at work','Headphones worth 17 890 ₽','<p class="question">'+text+'</p>'+resume+buttons+
 (gameOnly?'':'<span class="detail">Reports are stored on this device.</span>')+
 '<span class="detail">A separate case with its own cash balance. Your chain is safe.</span>',true)
}
function day(){return d.step<8?1:d.step<10?2:3}
function frame(id,place,meta,title,body,menu=false,inside=''){
 if(menu)sound.hush();else if(d.step!==10)sound.storyStep(d.step);
 const art=stage(id,inside);const oldY=$('terminal')?.scrollTop||0;
 const view='<div class="desk" id="terminal"><div class="deskhead"><div><strong>'+place+'</strong><span>'+meta+'</span></div><time class="walltime"></time>'+
 (!menu?'<div class="pips">'+Array.from({length:12},(_,i)=>'<i class="'+(i<d.step?'recorded':i===d.step?'current':'')+'"></i>').join('')+'</div>':'')+'</div>'+
 '<div class="paper"><h2>'+title+'</h2>'+body+(!durable?'<span class="wrong tip">Cannot save. Keep this page open.</span>':'')+'</div></div>';
 const overlays='<div class="worktop">'+b(menu?'exit':'lobby',ico('store')+(menu?s.phase==='work'?'To shift':'To town':'Story'),'hud backstory')+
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
 return ['Parcel Pickup Empire · Test №'+r.id,r.stamp+' · Cost of a Mistake',r.grade+' of 10 skills · '+r.result,'Final balance '+signed(r.net),...r.log.map(x=>(x.ok?'✓ ':'× ')+x.title+' — '+x.what+(x.ok?'':'\nRetry. '+x.fix)),'Training scenario. A mentor makes the final call.'].join('\n')
}
function register(title,ok,what,fix,critical=false){
 d.log.push({title,ok,what,fix,critical});if(!ok){d.delay+=2;d.wrong.push(title)}
}
function cash(){return 3*1310-90*d.delay-(d.sent?0:17890)}
function finish(){
 const grade=d.log.filter(x=>x.ok).length;
 const result=!d.sent?'Charge upheld':grade<9||d.log.some(x=>!x.ok&&x.critical)?'Appeal won · keep practicing':'Appeal won · pass';
 d.report={id:d.id,stamp:new Date().toLocaleDateString('en-GB'),log:d.log,net:cash(),grade,result};
 if(d.test){history.unshift(d.report);history=history.slice(0,20)}
 persist()
}
function summary(r,test){
 const repeat=r.log.filter(x=>!x.ok);
 return '<div class="notice '+(repeat.length?'wrong':'right')+'"><h3>'+r.result+'</h3>'+r.grade+' / 10 skills · '+r.stamp+' · №'+r.id+'</div>'+
 (repeat.length?'<h3>Practice these</h3>'+repeat.map(x=>'<div class="sol"><strong>'+x.title+(x.critical?' · important':'')+'</strong><div>'+x.fix+'</div></div>').join(''):'<div class="sol">Perfect score.</div>')+
 (test?b('copy:'+r.id,'Copy report')+'<div id="sharestatus" role="status" hidden></div>':'')+
 '<details><summary>Full log</summary>'+r.log.map(x=>'<p>'+(x.ok?'✓ ':'× ')+x.title+' · '+x.what+'</p>').join('')+'</details>'
}
const colors=['Red','Blue'];
function show(){
 const k=d.step,n=d.code,number='Code '+n,c='K–'+d.box,good=colors[d.color],actual=colors[d.match?d.color:1-d.color];
 const desk=(scene,time,title,prompt,actions='',inner='',place='')=>{
  const tip=d.test?'':'<span class="detail">'+['Watch the barcode on each parcel.','Tap the bin shown on the terminal.','The second box differs by one digit.','Three people waiting. Errors grow the line.','Check the bin and last digits.','Keep the unboxing in view.','Compare the color with the listing.','Match the label and return box number.','Protect other customers’ privacy.','Keep the handoff on camera.','Review footage and attach only relevant clips.','Choose a claim supported by the clips.'][k]+'</span>';
  frame(scene,'Day '+day()+' · '+time,d.test?'Test':'Story',title,'<p class="question">'+prompt+'</p>'+actions+tip+(d.delay&&!d.test?'<span class="detail">Delay · '+d.delay+' min</span>':''),false,inner)
 };
 const options=list=>'<div class="answers">'+list.map(([a,t])=>b(a,t,'answer')).join('')+'</div>';
 const shelf=()=>'<div class="rack">'+cells.map((cell,i)=>b('slot:'+i,cell+'<i></i>'+(d.stored.includes(i)?(d.code+d.stored.indexOf(i)):'Available'),'label '+(d.stored.includes(i)?'filled':''))).join('')+'</div>';
 if(k===0)desk(0,'09:10','Receive two parcels','Two similar boxes just arrived. Tap the delivery barcode in the scene.','','<button class="scan crate" aria-label="Scan box" data-do="scan"><i></i></button>');
 if(k===1||k===2)desk(1,'09:1'+k,'Store the parcel '+(k)+' of 2','Assigned bin <b>'+cells[d.slots[k-1]]+'</b>. Choose where to put the box.','<div class="pkg">'+ico('box')+'<span>Headphones · Code '+(n+k-1)+'</span></div>',shelf());
 if(k===3)desk(12,'12:04','A line at the desk','“Hurry, my taxi is waiting!” The customer has her pickup code ready.',b('phone','View QR'));
 if(k===4)desk(1,'12:06','Find the order','Terminal <b>'+cells[d.slots[0]]+' · '+number+'</b>. Find the parcel by barcode if it is in the wrong bin.',d.miss?'<div class="notice wrong">Wrong barcode. Check the other bins.</div>':'',shelf());
 if(k===5)desk(8,'12:09','Opening the parcel','“Can I open it here?” Stacked bags block the view at the edge of the counter.',options([['blind','Let her open it at the edge'],['clear','Clear space under the camera']]));
 if(k===6)desk(d.match?13+d.color:14-d.color,'12:12','Check the contents','Order <b>'+good.toLowerCase()+' headphones</b>. On the counter '+actual.toLowerCase()+'. The customer declines the purchase.',options([['match','Customer return · color matches'],['diff','Record a color mismatch']]));
 if(k===7)desk(2,'16:20','Pack the return','Pick a label. Return code <b>'+number+'</b> into box <b>'+c+'</b>.',options(d.labels.map(([z,v])=>['pack:'+z,v])));
 if(k===8)desk(7,'10:40','Yesterday’s customer','“My wife left her headphones here yesterday. I know her number”. The return is already logged.',options([['release','Open the box and hand it over'],['deny','Decline and suggest checking the app'],['reveal','Show him his wife’s order']]));
 if(k===9)desk(15,'17:35','Hand off returns','The courier is in a rush. Box ready '+c+'. What should be on video?',options([['outside','Only the box going outside'],['inside','Label, scan and handoff in one shot']]));
 if(k===10){
 const clips=archive();
 const idx=d.inspect??0;
 const rows=clips.map(([scene,label,caption],i)=>b('view:'+i,(d.clip.includes(i)?'✓ ':'')+label,'tape '+(idx===i?'active':''))).join('');
 const [scene,label,caption]=clips[idx];
 desk(scene,'11:05','Charge 17 890 ₽','The warehouse claims a swap. Find footage for <b>'+number+'</b> and box <b>'+c+'</b> from intake to handoff.','<div class="tapes">'+rows+'</div><div class="playback"><div>'+label+' · '+caption+'</div>'+b('attach',d.clip.includes(idx)?'Remove clip':'Attach clip','modalbtn plain')+'</div>'+b('compose','Write claim · selected '+d.clip.length),'<span class="rec">● ARCHIVE &nbsp; '+label+'</span>');
 }
 if(k===11)desk(3,'11:25','Make your case','Clips attached — '+d.clip.length+'. How would you describe the inspection?',options([['same','Video shows the listed color. Customer declined.'],['different','Color differed as soon as the box was opened.'],['blame','The customer must have swapped it.']])+b('back','Review footage','linkbtn'));
 if(k===12){
 let r=d.report;
 frame(11,'Case outcome',d.test?'Test':'Story',d.sent?'Charge canceled':'Appeal denied',
 '<div class="moneybook">'+row('Net income over 3 days',signed(3930))+row('Delays · '+d.delay+' min',signed(-90*d.delay))+row('Charge',signed(d.sent?0:-17890))+row('Total',signed(r.net),'total '+(r.net<0?'negative':'positive'))+'</div><p class="detail">'+(d.sent?'Clips and notes confirm the parcel’s journey.':d.reason)+' All amounts and decisions are fictional.</p>'+summary(r,d.test)+(d.session?'<div id="sync" role="status" class="tip"></div>':'')+b('lobby','Choose mode')+b('again','Play again','modalbtn plain'),true);
 }
}
function archive(){
 const n=d.code,x=d.box;
 return [
 [0,'1 · 09:10','Intake · Code '+n],
 [10,'1 · 12:08','Inspection · Code '+(n+1)],
 [d.record?(d.match?13+d.color:14-d.color):8,'1 · 12:12','Code '+n+' · '+(d.record?'unboxing and return':'bags obscured the item')],
 [2,'1 · 16:20','Packing · '+d.label],
 [15,'2 · 17:32','Handoff · box K–'+(x+1)],
 [d.transfer?15:11,'2 · 17:35','Box K–'+x+' · '+(d.transfer?'handed to courier':'handoff out of frame')]
 ]
}
function action(a,v){
 let k=d?.step,n=d?.code,x=d?.box;
 if(a==='exit'){sound.hush();home.hidden=true;home.innerHTML='';document.querySelector(s.phase==='work'?'#sim [data-act=menu]':'[data-act=investigate]')?.focus();return}
 if(a==='lobby')return lobby();
 if(a==='continue')return show();
 if(a==='game'||a==='test'||a==='again'){
  const test=a==='test'||(a==='again'&&d.test);
  if(d&&k!==12)return frame(12,'Cost of a Mistake','Saving','New case?','<p>Replace your unfinished case? Your chain and reports are safe.</p>'+b('continue','Continue this case')+b(test?'newtest':'newgame','Start over','modalbtn plain'),true);
  return init(test)
 }
 if(a==='newtest'||a==='newgame')return init(a==='newtest');
 if(a==='history')return frame(3,'Mentor','On this browser','Recent tests','<p class="detail">Up to 20 recent results are saved here. Trainees can share their reports with a mentor.</p>'+history.map((r,i)=>b('result:'+i,'№'+r.id+' · '+r.stamp+' · '+r.grade+'/10','answer')).join('')+b('lobby','Choose mode'),true);
 if(a==='result')return frame(3,'Mentor','Report','Test №'+history[v].id,summary(history[v],true)+b('history','Back to log'),true);
 if(a==='copy'){
 const r=history.find(y=>y.id===v)||d.report,output=$('sharestatus'),txt=printout(r);
 output.hidden=false;output.className='tip';
 const manual=()=>{output.textContent='Select and copy your report.';const el=document.createElement('textarea');el.readOnly=true;el.value=txt;output.append(el);el.select()};
 try{navigator.clipboard.writeText(txt).then(()=>{output.textContent='Copied. Ready to share with your mentor.'},manual)}catch{manual()}return
 }
 if(a==='scan'&&k===0){
 d.labels=shuffle([[0,'Code '+n+' · K–'+x],[1,'Code '+(n+1)+' · K–'+x],[2,'Code '+n+' · K–'+(x+1)]])
 }else if(a==='slot'&&k<3){
  if(d.stored.includes(v)){toast('Bin occupied. Choose an empty one.');return}
  d.stored.push(v);
  register('Storage №'+k,v===d.slots[k-1],cells[v]+' · Code '+(n+k-1),'Match label and assigned bin '+cells[d.slots[k-1]]+'.')
 }else if(a==='phone'&&k===3){
  frame(4,'Day 1 · 12:05','Pickup','Pickup code','<p>Scan the QR on the customer’s phone.</p>',false,'<button class="scan phone" aria-label="Scan QR" data-do="qr"><i></i></button>');return
 }else if(a==='qr'&&k===3){
 }else if(a==='slot'&&k===4){
  if(v!==d.stored[0]){d.miss=true;d.delay++;persist();return show()}
  register('Order search',!d.miss,d.miss?'Several tries':'First try','Check the barcode even in the right bin.')
 }else if(k===5){
  d.record=a==='clear';register('Camera view',d.record,d.record?'Cleared counter':'Opened behind bags','Clear the view before opening.',true)
 }else if(k===6){
  d.valid=!!d.match===(a==='match');
  register('Item check',d.valid,a==='match'?'Standard return':'Color mismatch','Listing — '+colors[d.color].toLowerCase()+', in box — '+colors[d.match?d.color:1-d.color].toLowerCase()+'. Compare before logging a return.',true)
 }else if(k===7){
  d.packed=v===0;d.label=d.labels.find(y=>y[0]===v)[1];
  register('Packing',d.packed,d.label,'Match code '+n+' to box K–'+x+'.',true)
 }else if(k===8){
  register('Another person’s order',a==='deny',a==='deny'?'Stopped pickup':a==='release'?'Released by phone number':'Shared private order info','Keep returns and customer data secure. Suggest checking the app.',true)
 }else if(k===9){
  d.transfer=a==='inside';register('Courier handoff',d.transfer,d.transfer?'On camera':'Outside','Film the label and handoff in one take.',true)
 }else if(k===10&&a==='view'){d.inspect=v;persist();return show()}
 else if(k===10&&a==='attach'){
  const i=d.inspect??0;d.clip=d.clip.includes(i)?d.clip.filter(j=>j!==i):d.clip.concat(i);
  persist();return show()
 }else if(k===10&&a==='compose'){
  if(!d.clip.length){toast('Attach a clip first');return}
 }else if(k===11&&a==='back'){d.step--;persist();return show()}
 else if(k===11){
 const links=[0,2,3,5],ok=d.clip.length===4&&links.every(i=>d.clip.includes(i)),explain=a===(d.match?'same':'different');
 register('Find evidence',ok,d.clip.map(i=>archive()[i][1]).join(', '),'Match intake, opening, packing and handoff to the same code and box. Exclude other orders.');
 register('Claim',explain,a==='blame'?'Blamed customer':a==='same'?'Color matched':'Different color','State the facts and compare to the listing.');
 d.reason=!d.record?'Contents not visible during opening.':!d.valid?'Return contradicts the footage.':!d.packed?'Packing footage shows another box or code.':!d.transfer?'Handoff missing from footage.':!ok?'Evidence missing or unrelated clips attached.':!explain?'Claim contradicts the evidence.':'';
 d.sent=!d.reason;d.step=12;finish();show();return
 }else return;
 d.step++;persist();show()
}
let animating=false;
home.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]');if(!el||home.hidden||!home.contains(el))return;
 if(animating)return;
 const [a,v]=el.dataset.do.split(':');tone();
 const kind={scan:'Scanning',qr:'Scanning',slot:d?.step===4?'Collecting parcel':'Shelving',pack:'Processing return',same:'Submitting claim…',different:'Submitting claim…',compose:'Collecting evidence…'}[a];
 if(kind){
  animating=true;
  if(a==='scan'||a==='qr')motion.scan(el);
  else motion.effect(home,kind,a==='slot'?el:null);
  setTimeout(()=>{animating=false;if(!home.hidden&&el.isConnected)action(a,Number(v))},770);return
 }
 action(a,Number(v));
 if(a==='attach')motion.effect(home,d.clip.includes(d.inspect??0)?'Clip attached':'Clip removed')
});
document.addEventListener('keydown',e=>{if(!animating&&!home.hidden&&e.key==='Escape'){if(home.dataset.mode==='true')action('exit');else lobby()}});
return {lobby}
})();