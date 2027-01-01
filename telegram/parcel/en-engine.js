// Financial parameters belong to the fictional network.
const zones=[['Sunnyvale',0,1350,0],['Campus',36000,1400,2210],['Station',64000,1900,3080],['Waterfront',94000,2250,3870],['Downtown',155000,2900,5550]];
const shop={
helper:['Assistant','Handles 14 extra sales per day. Pay: 600 ₽ per shift.',5000,'team'],
manager:['Branch manager','+350 ₽ per branch, 450 ₽ daily salary. Pays off at three locations.',9000,'team'],
lawyer:['Mentor','Cuts training losses by 35%. Pay: 220 ₽ per shift.',3400,'clip'],
shelves:['Shelves','Room for 8 extra sales a day.',9500,'box'],
scanner:['Backup scanner','Catches one stockroom mistake per practice shift. Off in exams.',4900,'check'],
cam:['CCTV backup','Keeps spare footage. Halves dispute losses in training.',6500,'store']
};
const missions=[['Complete 10 tasks',10,'correct',150],['Hire an employee',1,'staff',250],['Open a second store',2,'n',500],['Win 3 disputes',3,'wins',500],['Buy 2 upgrades',2,'upgrades',700],['Open 5 stores',5,'n',1000]];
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
const cell=['A','B','C'][rand(3)]+'–'+(12+rand(13)),near=cell.slice(0,2)+(+cell.slice(2)+1),other=(cell[0]==='C'?'A':'C')+cell.slice(1);
const locs=[cell,near,other].flatMap(b=>[b+' · '+batch,b+' · '+(batch+10)]);
const dest=cell+' · '+batch;
let jobs=[];
const add=(...args)=>jobs.push(card(...args));
add(8,'08:55','Opening',...pick([
['Five minutes to opening','The receiving camera is offline. The courier is at the door.',['Tell the supervisor and restore the feed before sorting','Film the unboxing on your phone','Sort the boxes and count later'],'Keep sorting in view of the store camera. A phone recording will not count.'],
['Set up your station','Boxes block the returns camera. What do you do first?',['Clear the view and check the feed','Only keep the scanner visible','Film the room after packing'],'Keep the item in view while packing and sealing the box.'],
['Taking over','Your coworker left two similar packages with different statuses.',['Check each barcode against its status','Put both on the pickup shelf','Add both to returns'],'Sort by barcode and status. Looks can be misleading.']
]),650,true);
add(0,'09:10','Receiving','Courier delivery','“Morning! Here is your box”. Check the label and scan the box on camera.',['Scan box'],'Shipment open. Check each item separately.',0,false,'scan');
if(n%3!==2){
 add(9,'09:15','Receiving','An empty bag','A bag with a barcode has a torn seam and nothing inside. Pick the steps in order.',['Show the empty bag on camera. Do not accept it','Finish sorting and show the empty box on camera','Save one clip from delivery to the end of sorting','Accept the barcode and flag a defect'],'An empty bag is not stock. Show the bag and the empty box on camera. Save one continuous clip from delivery onward.',1450,true,'sequence',3)
}else{
 add(10,'09:15','Receiving','Damaged label','The barcode is unreadable. The app suggests “Unable to accept item”.',['Follow the prompt and check the details','Copy the code from an identical bag','Mark the item missing'],'Use the instructions on screen. Borrowing a label ruins the stock count.',1100,true)
}
add(4,'10:20','Pickup desk','Customer with a QR','“Hi! I am here for my order”. Scan the code on the phone.',['Scan QR'],'Order found. Collect it from the assigned bin.',0,false,'scan');
add(1,'10:23','Stockroom','Find the parcel','Bin '+cell+', last barcode digits '+batch+'. Tap the right shelf label.',[dest,...locs.filter(x=>x!==dest)],'Match both numbers. Lookalike orders may be next to each other.',850,true,'shelf');
const back=sku+1,chosen=rand(2)?sku:back;
add(10,'10:26','Scanning','Two similar items','The barcodes on the counter are '+sku+' and '+back+'. The customer keeps '+chosen+', and leaves the other. Which code should you '+(n%2?'return?':'mark as sold?'),(n%2?chosen===sku:chosen===back)?['Code '+back,'Code '+sku,'Both barcodes']:['Code '+sku,'Code '+back,'Both barcodes'],'A sale and a return go with different items. Double-check the exact label.',1650,true);
const footwear=pick([
['Two sizes','“These shoes do not match”. Ordered size '+size+'. Left '+size+', right '+(size+1)+'. What do you see?',['Mismatch. Record the different sizes','Standard return for fit','Damaged packaging'],'Two sizes in one pair count as a mismatch. Check both shoes and follow the prompts.'],
['Color and model','Order: blue sneakers K'+brand+', size '+size+'. Box: blue K'+(brand+10)+', size '+size+'.',['Wrong model','Everything matches. Offer a fitting','Manufacturing defect'],'Color and size can match even if the model is wrong. Record the difference.'],
['Check the pair','Listing: blue sneakers K'+brand+', size '+size+'. Both shoes match and have no defects. They feel tight.',['Process a return for fit','Report a swap','Mark the size as a defect'],'If both shoes match the listing, a poor fit does not mean a defect or a swap.'],
['Missing laces','The listing includes two pairs of laces. You open the box on camera and find one.',['Record the missing pair','Report packaging damage','Ignore the spare laces'],'Check the accessories too. This set is incomplete.']
]);
add(5,'12:40','Fitting',...footwear,1250);
add(6,'14:35','Customer return',...pick([
['Wrong sweater size','“It did not fit”. The request says M, the bag says L. No mismatch claim has been approved.',['Show the difference and suggest a claim to the seller','Process a standard size return M','Edit the size in the listing'],'A mismatch needs a separate claim. Explain the difference to the customer.'],
['Special instruction','The prompt says “Check for swaps only”. A sweater sold here yesterday matches in size and model but has a snag.',['Accept and note the snag as instructed','Refuse until a defect claim is approved','Report a swap because of the snag'],'This special return only calls for a swap check. Follow the prompt for this order.'],
['Return by QR','The customer shows a return QR code. The listing opens. What do you check?',['Model, color, size, contents and condition','Only the request number and date','Only the packaging against the photo'],'The code finds the request. Check the actual item against the listing and read the terms.'],
['Special instruction','The prompt says “Check for swaps only”. You got a “North” sweater instead of “Northerly”.',['Decline a standard return and suggest a claim','Accept because of the prompt','Accept as a seam defect'],'Even with a simpler process, check the brand. A different brand means a mismatch.']
]),1400,true);
let code=sku+30;
add(2,'16:15','Packing','Pack the returns box','Return for code '+code+' is registered. Choose three steps in order on camera.',['Match the item and bag to code '+code,'Scan code '+code+' into the returns box','Put it in that box and seal when full','Scan a similar bag with code '+(code+10)],'Match the item to its bag. Scan it into the box it goes in and seal on camera.',780,true,'sequence',3);
add(7,'18:30','Queue',...pick([
['In a hurry','“I forgot my code. Here is my name and number. Just give me my order!”',['Ask for a QR or last 4 digits and pickup code','Match the name and hand it over','Read the order out for confirmation'],'Verify the pickup code in the system. Keep order details private.'],
['Show me the tape','“I left my phone here last time. Show me the footage of all your customers!”',['Ask when and pass it to a supervisor','Forward the clip by chat','Show the video to the whole line'],'Our stores never show footage to visitors. Log the request and alert the supervisor.'],
['Two orders','“I need my wife’s parcel too. Same last name”. He only has his own QR.',['Process his order and ask for her code','Hand over both based on last name','Show him his wife’s orders to check'],'Each order needs its own code. Ask him to get the other code while you serve the next person.'],
['Scanner cannot read the QR','“I showed you three times!” The system allows manual pickup.',['Ask for the last 4 digits and pickup code','Enter just the last 4 digits','Ask for the account password'],'Use the pickup code and last four digits of the phone number. Never ask for passwords.']
]),1150,true);
const topic=pick(['Beanie without a cuff','Sneaker color','Towel set','Two identical sweaters']);
const desc=pick(['The warehouse expects a cuff. The listing and inspection both show a hat without one.','Reported color mismatch. The video matches the listing.','Shortage charge. Footage shows a full set.','Disputed swap. Match the exact barcode of the returned sweater.']);
const target=sku+30,wrong=target+(rand(2)?10:1),box='K'+batch;
add(3,'21:10','Video archive',topic,desc+' Find all clips for code '+target+' up to the handoff of box '+box+' to the courier.', [
 '09:12 · Intake · Code '+target,
 '12:08 · Check and return · Code '+target,
 '16:15 · Code '+target+' into box '+box,
 '16:30 · Box handoff '+box,
 '12:10 · Check and return · Code '+wrong,
 '16:31 · Box handoff K'+(batch+1)
 ],'Trace the return from intake to packing. Match the barcode to the box, find its handoff and note the times.',1900,false,'multi',4);
return jobs
}
const ranks=['Trainee','Clerk','Shift lead','Manager','Store owner','Chain owner'];
const goals=['Pass a shift','Pass an exam and make 30 correct calls','Make 55 correct calls and hire staff','Reach 90 correct calls with a rating of 4.60','Open a second store','Top rank achieved'];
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
 ['Downpour','Fewer visitors. Down 12 sales.',-12,0],
 ['Flash sale','A line out the door. Your assistant can bring in extra sales.',has(s,'helper')?23:9,0],
 ['Scanner failure',has(s,'scanner')?'Backup scanner to the rescue.':'Service call costs 700 ₽.',0,has(s,'scanner')?0:700],
 ['Late delivery','Eight customers postponed their visit.',-8,0],
 ['Renovations next door','Extra pickups redirected here. Up 15 sales.',15,0]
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
 return [['Your chain',val],['ParcelPal',13000+days*500],['Pack & Co',44000+days*920],['Boxster',90000+days*1550],['Express',170000+days*2600]].sort((a,b)=>b[1]-a[1])
}

// The employee's wallet and the business account are separate. Amounts are game units.
const venues=[
 ['Courtyard',0,0,0,0,'Quiet courtyard. Steady local business.'],
 ['Subway',1800,470,19,6,'Busy area across from “Pack & Co”.'],
 ['Campus',1150,270,12,4,'Students and dorms. Near “ParcelPal”.'],
 ['Waterfront',1400,325,16,5,'Evening rush. Compete with “Express”.'],
 ['Station',1900,510,23,9,'Commuters and couriers. Near “Boxster”.']
];
const incidents=[
 ['Internet outage','Scanner offline. The line keeps growing. What now?','Switch to backup internet','Accept a screenshot without checking','Online again. No orders lost.',-120,-880],
 ['Signs of theft','The bag is open and the customer has left.','Save the footage and tell the shift lead','Blame the other clerk','Footage helped pinpoint when it went missing.',0,-1200],
 ['Mystery shopper','A visitor wants to see another order to compare colors.','Decline and offer to open the catalog','Show the item under supervision','Service check passed.',260,-680],
 ['Holiday rush','14 people waiting. Every fitting room is full.','Split the lines for pickups and fittings','Put all orders on one table','You handled the rush.',530,-720],
 ['No show','The clerk calls in sick before opening. People are waiting.','Find cover for half a day','Leave the store unattended','A coworker covered for extra pay.',-290,-1050],
 ['Management visit','A manager spots two unlabeled returns.','Set them aside and check the log','Print similar labels','Untracked items logged.',210,-950]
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
 if(f.fatigue)f.journal.push('Fatigue · missed orders '+f.fatigue);
 if(s.exam)f.side.incident=true
}
function sideResult(s,id,ok,delta,rep,label){
 const f=s.shift;if(!f||f.side?.[id])return false;
 f.side??={};f.side[id]=true;
 f.extra=(f.extra||0)+delta;f.rep=(f.rep||0)+rep;
 (f.journal??=[]).push(label+' · '+(delta>0?'+':'')+delta+' ₽');
 const l=profile(s);l.tasks++;energy(s,-3);
 if(ok){dailyWin(s,id);if(id==='audit')medal(s,'Eagle eye');if(id==='late')medal(s,'Last box')}
 if(id==='talk'&&rep!==0){
  if(!ok)l.complaints++;
  l.reviews.unshift([s.day,ok?5:1,label]);l.reviews=l.reviews.slice(0,12);
  if(ok)medal(s,'Diplomat')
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
  if(l.wear[k]>=70&&l.wear[k]<100)(f.journal??=[]).push(shop[k][0]+' · fatigue '+l.wear[k]+'%, needs a day off');
  if(l.wear[k]>=100){
   s.items=s.items.filter(x=>x!==k);s.staff--;l.wear[k]=0;f.departures.push(shop[k][0])
  }
 }
 dailyWin(s,'shift');medal(s,'First paycheck');
 if(f.good===f.jobs.length){l.perfect++;medal(s,'Flawless',600)}
 if(s.n>1)medal(s,'Chain owner',700);
 if(f.promoted)medal(s,f.promoted,400)
}
function stockTask(late=false){
 const count=late?10:6,base=10000+rand(70000),start=rand(count),other=(start+1+rand(count-1))%count;
 const boxes=Array.from({length:count},(_,i)=>{
  const code=base+17*i,label=late?'K–'+(i+1):'A–'+(11+i);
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
