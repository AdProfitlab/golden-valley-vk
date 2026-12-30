// Decode each sound bank once. A user gesture unlocks Web Audio on phones.
const sound=(()=>{
const effects={bell:[.23,1.65,.54],left:[2.26,.36,.4],right:[3.23,.38,.44],parcel:[5.2,.76,.36],scan:[7.5,.32,.82]};
const banks={},playing=new Set();let unlocked=false,serial=0,pending='',step=0;
function bank(id){
 return banks[id]??=fetch(id+'.mp3').then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a)).catch(()=>{delete banks[id];return null})
}
function enabled(voice){return s.sound&&(voice?s.voices!==false:s.effects!==false)&&!window.gamePaused&&!document.hidden}
function unlock(){
 if(!s.sound)return;
 try{
  ac??=new (window.AudioContext||window.webkitAudioContext)();
  if(ac.state!=='running')ac.resume().catch(()=>{});
  if(unlocked)return;unlocked=true;
  for(const id of ['shop'])bank(id);
  if(pending)say(pending)
 }catch{}
}
async function play(id,at,length,gain,voice=false){
 if(!unlocked||!enabled(voice))return;
 const current=serial,buf=await bank(id);
 if(!buf||!enabled(voice)||voice&&current!==serial)return;
 const src=ac.createBufferSource(),g=ac.createGain(),t=ac.currentTime;src.buffer=buf;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.012);
 g.gain.setValueAtTime(gain,t+length-.06);g.gain.linearRampToValueAtTime(0,t+length);
 src.connect(g).connect(ac.destination);src.role=voice;playing.add(src);
 src.onended=()=>playing.delete(src);src.start(t,at,length)
}
function hush(all=false){
 serial++;pending='';for(const src of playing)if(all||src.role)src.stop()
}
function fx(k){if(effects[k])play('shop',...effects[k])}
function foot(){fx(step++%2?'left':'right')}
function say(){} function shift(){} function storyStep(){}
for(const event of ['pointerdown','touchend','keydown','click'])document.addEventListener(event,unlock,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush(true)});
return {unlock,fx,foot,hush,say,shift,storyStep}
})();
