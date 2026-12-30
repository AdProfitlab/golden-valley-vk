const league=(()=>{
let q=null,answers=[],practice=false,timer=0,base=0,request=0;
const copy='<span class="detail">Find 8 exact matches by bin and code. Score 100 each, plus up to 60 for speed. Each second costs one bonus point.</span>';
const button=(act,title,alt=false)=>'<button class="modalbtn '+(alt?'plain':'')+'" data-league="'+act+'">'+title+'</button>';
function page(html){openPanel('league','cup','Speed sorting',html)}
function note(t){return '<div class="tip">'+t+'</div>'}
function open(){page(copy+button('practice','Start sorting'))}
function puzzle(){
 const n=10000+rand(80000),target='B–12 · '+n;
 return {target,labels:shuffle([target,'B–12 · '+(n+1),'B–12 · '+(n+10),'B–13 · '+n])}
}
function clock(){
 const el=$('roundTime');if(!el)return clearInterval(timer);
 el.textContent=Math.floor((performance.now()-base)/1000)+' s'
}
async function start(local){
 const id=++request;practice=true;answers=[];q=null;
 page('Stocking shelves…');
 try{
  const data={questions:Array.from({length:8},puzzle),elapsed:0};
  if(request!==id||modal!=='league')return;
  q=data;base=performance.now()-q.elapsed;clearInterval(timer);turn();timer=setInterval(clock,200)
 }catch(err){if(id===request&&modal==='league'){if(err.message==='409')return open();open()}}
}
async function finish(){
 clearInterval(timer);
 const id=++request;
 page('Checking the manifest…');
 try{
  const n=q.questions.filter((x,i)=>x.target===x.labels[answers[i]]).length;
  const result={hits:n,points:n*100+(n?Math.max(0,60-Math.floor((performance.now()-base)/1000)):0)};
  if(result.hits===8){medal(s,'Speed sorter');save()}
  if(request!==id||modal!=='league')return;
  tone(result.hits===8?'win':'ok');
  page(note((practice?'Practice':'Contest')+' · '+result.hits+' of 8 · '+result.points+' points')+
   (practice?'':button('open','Scores'))+button('practice','Play again',true))
 }catch(err){
  if(id!==request||modal!=='league')return;
  if(err.message==='409')return open();
  page(note('Unable to confirm.')+button('retry','Retry')+button('open','Check scores',true))
 }
}
function turn(){
 const item=q.questions[answers.length];
 page('<div class="line">'+(practice?'Practice':'Contest')+' · '+(answers.length+1)+' / 8<span id="roundTime"></span></div>'+
 '<div class="targetCode">Find the label<b>'+item.target+'</b></div><div class="codeGrid">'+item.labels.map((label,i)=>'<button class="label" data-league="answer:'+i+'"><i></i>'+label+'</button>').join('')+'</div>');clock()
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
