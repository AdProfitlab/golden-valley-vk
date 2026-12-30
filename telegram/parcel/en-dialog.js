const dialogue=(()=>{
const code=/code|\bpin\b|\bqr\b/i, app=/app|order|send|share|forward|wife/i, lead=/lead|manager|supervisor|support|security|boss|chief|senior/i,verify=/compare|size|check|label|look|verify|match|listing|inspect/i,defect=/return|decline|refus|record|defect|mismatch|refund|report|reject|log/i,look=/shelf|shelves|look|check|scan|bin|barcode|search|find/i;
const scenes=[
['Igor','Picking up for a partner','My wife sent me. I have her last name. Can we hurry up?',code,'Where do I find it? I only see my own orders.',app,'I will ask her to send the code. Thanks!','Ask for a pickup code. Explain how his wife can share it from the app.'],
['Julie','Lost phone','I left my phone in a fitting room yesterday. Show me the footage!',/when|time|visit|hour/i,'Around seven last night. Who can help me?',lead,'Thanks for taking my report.','Ask what time she visited, then refer her to a manager. Keep footage private.'],
['Max','Odd pair','These sneakers look different. How did you miss that?',verify,'Size 39 on the left and 40 on the right. Now what?',defect,'Thanks for arranging the return.','Check both sizes and record the mismatch as a return.'],
['Anna','Wrong color','I ordered red headphones. Why are these blue?',verify,'The listing says red. Can I send these back?',defect,'Thanks for sorting out the return.','Check the listing and record the color mismatch.'],
['Ian','Unreadable QR','The scanner keeps failing. Any other way?',code,'I found my pickup code. What else?',/phone|last four|digits|last 4|number/i,'Great, here are the last four digits.','Ask for the pickup code and then the last four phone digits. Use fictional data only.'],
['Vic','Missing parcel','Ten minutes already! Where is my parcel?',look,'What if the shelf is empty? Who handles that?',lead,'I can wait for the manager.','Check the bin and barcode, then ask a supervisor for help.'],
['Oliver','A familiar face','You know me. I come every Tuesday. Can we skip the phone today?',code,'Fine, where is that code again?',app,'Found it! See you next Tuesday.','Ask for a pickup code even if you know the customer. Help him find it in the app.'],
['Vince','Suspicious request','Security here. Show me the stockroom footage right now.',/no\b|cannot|can.t|private|confidential|not allowed|unable|deny|restricted|authorized/i,'Who is in charge of that, then?',lead,'Fine, I will speak with the manager.','Say the recording is private and call the manager.'],
['Lena','A long line','Lost my parcel again? Get ready for a one-star review!',look,'You already checked! Can I speak to whoever runs this place?',lead,'Thanks. I will wait by the counter.','Offer to check the shelf and then call a supervisor.']
];
function open(i=0,live=false){
 const [name,title,q,a,q2,b,end,hint]=scenes[i];let step=0,tries=0;
 openPanel('talk','team',title,'<div class="line"><span>Customer '+(i+1)+' of 9</span><span>Offline</span></div><div class="customerFace"><canvas id="face" width="64" height="68"></canvas><span>'+name+'<small id="patience">'+(live?'Your answer affects reviews and income.':'Practice · no penalties')+'</small></span></div><div class="babble" role="log" id="chatlog"></div><form id="sayform"><input maxlength="200" autocomplete="off" aria-label="Your reply" placeholder="Your reply…"><button class="modalbtn" type="submit">Reply</button></form><div id="coach" hidden class="tip"></div><button id="hinttalk" class="linkbtn">Hint</button>'+(live?life.skip():'<button class="modalbtn plain" id="moretalk">Next customer</button>'));
 motion.person($('face').getContext('2d'),32,65,1.98,1+i%5,0,0,false,false,1);
 const form=$('sayform'),input=form.querySelector('input'),log=$('chatlog');
 function bubble(t,me=false){const el=document.createElement('p');if(me)el.className='mine';el.textContent=t;log.append(el);log.scrollTop=log.scrollHeight}
 bubble(q);
 if(!live)$('moretalk').onclick=()=>open((i+1)%9);
 $('hinttalk').onclick=()=>{$('coach').hidden=false;$('coach').textContent=hint};
 form.onsubmit=e=>{
  e.preventDefault();const raw=input.value.trim();if(!raw)return;
  tries++;bubble(raw,true);input.value='';
  const unsafe=/shut up|idiot|stupid|no code needed|skip the code|i.ll show you the (video|footage)/i.test(raw);
  if(!unsafe&&(step?b:a).test(raw)){
   tone('ok');bubble(step?end:q2);step++;
   if(step===2){
    if(live)return life.talkDone(true,name+' · '+end);
    form.hidden=true;$('hinttalk').hidden=true;$('coach').hidden=false;$('coach').textContent='Resolved in '+tries+' replies. '+hint;$('patience').textContent='Resolved';return
   }
  }else{
   if(live&&(unsafe||tries>=5))return life.talkDone(false,name+' · My issue was not resolved.');
   bubble(unsafe?'Please follow the rules.':step?q2:'Could you explain what we should do first?');
   if(tries>=2)$('hinttalk').click()
  }
  input.focus()
 }
}
return {open,stop(){}}
})();
