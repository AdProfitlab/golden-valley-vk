// Walkable coordinates in hundredths of the room. Character origin is at the feet.
const hall=(()=>{
const zones=[
 ['Склад',17,11,17,40,'Найди заказ на полке по номеру ячейки и штрихкоду.'],
 ['Камеры',50,10,50,40,'Проверяй видимость рабочих мест. Здесь же хранятся записи по спорам.'],
 ['Примерочные',82,11,82,40,'Здесь проверяют вещи после примерки и комплектность пары.'],
 ['Стойка',50,56,50,45,'Здесь принимают коды, выдают заказы и оформляют отказы.'],
 ['Приёмка',13,78,23,68,'Здесь курьер передаёт короба. Не закрывай обзор камеры.'],
 ['Очередь',87,79,74,76,'Покупатели ждут выдачи. Можно потренировать ответы на жалобы.']
];
const route=[1,4,4,3,0,3,2,3,4,5,1];
let raf=0;
const free=(x,y)=>x>=6&&x<=94&&y>=36&&y<=91&&!(x>=29&&x<=70&&y>=47&&y<=70)&&!(x<=20&&y>=64)&&!(x>=78&&y>=69);
function path(start,to){
 const [sx,sy]=start,[tx,ty]=to,seed=sy*100+sx;
 const parent=new Map([[seed,null]]),q=[seed];
 let best=seed,dist=Infinity;
 for(let i=0;i<q.length;i++){
 const u=q[i],x=u%100,y=Math.floor(u/100),d=(x-tx)**2+(y-ty)**2;
 if(d<dist){dist=d;best=u}if(!d)break;
 for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]]){
 const v=u+dx+dy*100;
 if(!parent.has(v)&&free(x+dx,y+dy)&&free(x,y+dy)&&free(x+dx,y)){q.push(v);parent.set(v,u)}
 }}
 const out=[];while(best!==seed){out.push([best%100,Math.floor(best/100)]);best=parent.get(best)}
 return out.reverse()
}
function populate(board,f,k,count){
 const c=motion.surface(board,900,600),courier=k<=2||k===8||life.sideNeeded()==='late';
 let delivered79=false;const hero={dir:0,walking:false,phase:0},queue=[],still=motion.reduced.matches;
 const slots=[[50,79],[61,83],[71,89]];let arrival=0,index=0;
 const add=()=>queue.push({type:[1,3,2,5][index++%4],x:55,y:still?80:106,held:false,wait:0});
 if(still)for(let i=0;i<count;i++)add();
 let last=[...f.pos];
 motion.loop(board,(t,dt)=>{
  c.clearRect(0,0,900,600);
  const draw=[];
  const sprite=(x,y,i,dir,walk,box,pose=0,phase=t*9)=>{
   draw.push([y,()=>motion.person(c,x*9,y*6,i?3.02:3.25,i,phase,dir,box,walk,still?0:t,pose)])
  };
  network79.floor(c,t,sprite,k,still);if(courier){
   const p=still?1:Math.min(1,t*.41),x=43-18*p,y=105-22*p;
   if(p===1&&!delivered79&&!still){delivered79=true;sound.fx('parcel')}
   if(p===1)motion.parcel(c,173,480,3.1);
   sprite(x,y,4,p<1?-1:1,p<1,p<1,Math.max(0,Math.sin(t*2)))
  }
  if(queue.filter(q=>!q.leaving).length<count&&t>=arrival){add();arrival=t+1.25}
  let slot=0;
  for(const q of queue){
   let [gx,gy]=q.leaving?(q.x>41?[40,84]:[40,110]):slots[slot++];
   if(still){q.x=gx;q.y=gy}
   const dx=gx-q.x,dy=gy-q.y,dist=Math.hypot(dx*1.5,dy),ratio=Math.min(1,dt*21/(dist||1));
   q.x+=dx*ratio;q.y+=dy*ratio;
   let reach=0;
   if(!q.leaving&&slot===1&&dist<.4&&!still){
    q.wait+=dt;
    if(q.wait>2.25&&q.wait<3.1){
     const p=(q.wait-2.25)/.85;
     motion.parcel(c,526-75*p,316+124*p-40*Math.sin(Math.PI*p),3.2);reach=Math.sin(Math.PI*p)
    }
    if(q.wait>=3.1&&!q.held){q.held=true;sound.fx('parcel')}
    if(q.wait>=3.35)q.leaving=true
   }
   const dir=dist<.4?2:Math.abs(dx)>Math.abs(dy)*.55?Math.sign(dx):dy<0?2:0;
   sprite(q.x,q.y,q.type,dir,dist>.4,q.held,reach)
  }
  while(queue[0]?.leaving&&queue[0].y>=109)queue.shift();
  const dx=f.pos[0]-last[0],dy=f.pos[1]-last[1];
  if(dx||dy){hero.dir=dx?Math.sign(dx):dy<0?2:0;hero.phase+=Math.hypot(dx,dy*.67)*.25}
  last=[...f.pos];
  sprite(...f.pos,0,hero.dir,hero.walking||!!(dx||dy),k===5||k===8,0,hero.phase);
  draw.sort((a,b)=>a[0]-b[0]).forEach(([,paint])=>paint())
 });
 return hero
}
function renderHall(){
 sound.hush();cancelAnimationFrame(raf);
 const f=s.shift,k=s.step,late=life.sideNeeded()==='late';
 const j=late?{time:'20:30',title:'Поздняя поставка'}:f.jobs[k],target=late?4:route[k],area=zones[target];
 f.pos??=[50,88];
 const guests=k<3||k===10?0:Math.min(3,(k===9?3:k===6?2:1)+(f.biz?.sale?1:0));
 $('sim').dataset.step='floor';$('sim').classList.remove('answered');
 $('sim').innerHTML='<section id="field"><div id="room" role="group" aria-label="Помещение ПВЗ">'+zones.map(([name,x,y],i)=>'<button class="pin '+(i===target?'nextspot':'')+'" data-zone="'+i+'" style="left:'+x+'%;top:'+y+'%">'+name+'</button>').join('')+'</div></section><div class="desk" id="desk"><div class="deskhead"><div><strong>День '+s.day+' · '+j.time+'</strong><button class="hallmenu" data-act="menu">'+ico('gear')+' Меню</button></div><time class="walltime"></time><div class="pips">'+f.jobs.map((_,i)=>'<i class="'+(i<k?(f.exam?'recorded':f.results[i].ok?'good':'bad'):i===k?'current':'')+'"></i>').join('')+'</div></div><div class="paper"><div class="line">'+ico('team')+'В очереди · '+guests+'<span>'+(k+1)+' / 11</span></div><h2>'+j.title+'</h2>'+(k===0&&f.event?'<div class="tip">'+f.event[0]+' · '+f.event[1]+'</div>':'')+'<div id="directions" class="question" aria-live="polite">Веди пальцем по полу или выбери зону «'+area[0]+'».</div><button id="toZone" class="modalbtn">'+ico('play')+'Идти · '+area[0]+'</button><button class="linkbtn" data-act="talk">Диалог с покупателем</button></div></div>';
 $('room').insertAdjacentHTML('afterbegin',life.roomDecor());
 const side=life.sideNeeded();
 if(side)$('directions').insertAdjacentHTML('beforebegin','<div class="extraTask">'+ico('clip')+({incident:incidents[f.incident][0],audit:'Инвентаризация · 6 ячеек',talk:'Ответь посетителю своими словами',late:'Курьер привёз 200 товаров'})[side]+'</div>');
 motion.stamp();
 const board=$('room'),player=populate(board,f,k,guests);
 let tracking=false,lastMove=0;
 board.onpointerdown=e=>{
  if(e.target!==board||e.button!==0)return;
  tracking=true;board.setPointerCapture(e.pointerId)
 };
 board.onlostpointercapture=board.onpointercancel=()=>{tracking=false};
 board.onpointermove=e=>{
  if(!tracking||performance.now()-lastMove<145)return;
  lastMove=performance.now();
  const r=board.getBoundingClientRect();
  go([Math.round(100*(e.clientX-r.left)/r.width),Math.round(100*(e.clientY-r.top)/r.height)])
 };
 const go=(coords,choice)=>{
 if(modal||!board.isConnected)return;
 cancelAnimationFrame(raf);
 const track=path(f.pos,coords);let footAt=-1;let base=performance.now(),i=0;
 player.walking=true;
 function step(t){
 if(!board.isConnected||f!==s.shift)return;
 if(modal||!$('story').hidden||window.ygPaused){base=t-i*24;raf=requestAnimationFrame(step);return}
 const end=Math.min(track.length,1+Math.floor((t-base)/24));
 if(i<end&&t>footAt){sound.foot();footAt=t+245}
 while(i<end)f.pos=track[i++];
 if(i<track.length){raf=requestAnimationFrame(step);return}
 player.walking=false;save();
 if(choice===target){f.entered=k;save();tone('ok');life.arrive()}
 else if(choice!=null){$('directions').textContent=zones[choice][4]+' Сейчас нужна зона «'+area[0]+'».'}
 }
 raf=requestAnimationFrame(step)
 };
 board.stopWalk=()=>{player.walking=false};
 board.addEventListener('click',e=>{
 const pin=e.target.closest('[data-zone]');
 if(pin){const i=+pin.dataset.zone;go(zones[i].slice(3,5),i);return}
 const r=board.getBoundingClientRect();go([Math.round(100*(e.clientX-r.left)/r.width),Math.round(100*(e.clientY-r.top)/r.height)])
 });
 $('toZone').onclick=()=>go(area.slice(3,5),target);
}
document.addEventListener('keydown',e=>{
 if(!$('room')||modal||!$('story').hidden||window.ygPaused||!s.shift)return;
 const keys={ArrowUp:[0,-3],ArrowDown:[0,3],ArrowLeft:[-2,0],ArrowRight:[2,0]},dir=keys[e.key]||keys[({KeyA:'ArrowLeft',KeyW:'ArrowUp',KeyD:'ArrowRight',KeyS:'ArrowDown'})[e.code]];
 if(!dir)return;
 e.preventDefault();cancelAnimationFrame(raf);$('room').stopWalk();
 const pt=s.shift.pos.map((num,i)=>num+dir[i]);
 if(free(...pt)){s.shift.pos=pt;sound.foot();save()}
});
return {renderHall}
})();
