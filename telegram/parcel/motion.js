// Local animation clock. Positions in the artwork are expressed on a 500 × 280 grid.
const motion=(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const {sin,cos,PI}=Math,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
const ink='#291a40',skin='#ffc38d';
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function oval(c,x,y,rx,ry,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);c.fill()
}
function line(c,x,y,u,v,color,width=1){
 c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function shape(c,points,color){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
 c.closePath();if(color){c.fillStyle=color;c.fill()}else c.clip()
}
function light(c,x,y,r,tint){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,tint);g.addColorStop(1,'transparent');
 rect(c,x-r,y-r,2*r,2*r,g)
}
function parcel(c,x,y,size=1){
 c.save();c.translate(x,y);c.scale(size,size);rect(c,-7,-5,14,10,ink);
 rect(c,-6,-4,12,8,'#c07946');rect(c,-6,-4,12,2,'#ffcd7a');rect(c,-6,-2,10,6,'#efa255');
 rect(c,-2,-4,3,8,'#ffe399');rect(c,1,0,4,3,'#fff9e4');rect(c,2,1,2,1,ink);c.restore()
}
// Feet, shins, arms and forearms are posed independently. Hands follow the parcel.
const styles=[
 ['#873beb','#bc83ff','#432345','#874447'],['#ffae23','#ffe367','#6a3231','#c66b3c'],
 ['#0f989a','#67e8bd','#253458','#456581'],['#e74b61','#ff9888','#9f4f28','#ef9d41'],
 ['#7353cc','#b594ff','#342641','#73454b'],['#4876ca','#82caff','#703934','#b96b45']
];
function person(c,x,y,size,i,phase,face,carrying=false,walking=true,t=0,reach=0){
 const look=i===0?s.life:null;
 const [coat,trim]=styles[look?[0,2,3,5][look.coat]:i];
 const [hair,glint]=look?[[styles[0][2],styles[0][3]],['#25233c','#473654'],['#ae4e1c','#ed9440'],['#ba873f','#ffc86a']][look.hair]:styles[i].slice(2);
 const side=Math.abs(face)===1,back=face===2;
 const stride=walking?sin(phase):0,bob=walking?Math.abs(stride)*1.6:sin(t*3+i)*.46;
 const box=carrying&&(!back||side);
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(face===-1?-size:size,size);
 oval(c,0,0,9,2,'#361c5147');
 if(!i){oval(c,0,0,10,2.4,'#00f7ea');oval(c,0,0,7.5,1.5,'#4a537b')}
 c.lineCap='round';
 for(const sign of [-1,1]){
  const lift=walking?Math.max(0,sign*cos(phase))*2.8:0;
  const foot=(side?sign*stride*4:sign*2.6),fy=-2-lift+(side?0:stride*sign*1.6);
  const knee=side?foot*.55+lift*.6:foot;
  for(const w of [5,3]){
   const col=w===5?ink:sign===-1?'#393560':'#535684';
   line(c,sign*1.7,-10-bob,knee,-6-lift*.55,col,w);line(c,knee,-6-lift*.55,foot,fy,col,w)
  }
  rect(c,foot-2,fy-1.6,5.7,3.4,ink);rect(c,foot-1,fy-1,4,1.6,'#fff9ec')
 }
 c.translate(0,-bob);
 function arm(sign){
  let hand=side?-sign*stride*4.8:sign*(6.6+reach*1.7),hy=-10+Math.abs(stride)-reach*6;
  if(box){hand=side?8+sign*3:sign*6;hy=-11}
  const shoulder=side?0:sign*4,elbow=side?hand*.4:sign*6.7;
  for(const w of [5.4,3.5]){
   const col=w>5?ink:coat;
   line(c,shoulder,-16,elbow,-12,col,w);line(c,elbow,-12,hand,hy,col,w)
  }
  oval(c,hand,hy,2.25,2.45,ink);oval(c,hand,hy,1.5,1.6,skin)
 }
 arm(-1);
 rect(c,-5.8,-18,11.6,11,ink);rect(c,-4.8,-17,9.6,8.5,coat);rect(c,-4.5,-17,9,2,trim);
 rect(c,-4,-9,8,1,'#48256477');
 if(!side&&!back){rect(c,0,-16,1,7,trim);rect(c,2,-14,2,2,'#fff1ae')}
 if(back&&i===4)parcel(c,0,-12,.75);
 if(box)parcel(c,side?9:0,-12,.93);
 arm(1);
 // Hair, ears, fringe, cap and separate blinking eyes.
 const dx=side?2:0;
 if(i===1||i===3){oval(c,-3,-28,4.5,4,ink);oval(c,-3,-28,3.6,3,hair)}
 rect(c,-7,-27,14,9,ink);rect(c,-6,-29,12,12,ink);rect(c,-4,-30,8,14,ink);
 rect(c,-6,-26,12,7,hair);rect(c,-5,-28,10,9,hair);rect(c,-3,-29,6,4,hair);
 if(!back){
  rect(c,dx-5,-24,10,6,skin);rect(c,dx-4,-21,8,4,skin);
  rect(c,dx-5,-25,8,2,hair);rect(c,dx-5,-24,2,2,hair);
  for(const ex of side?[4]:[-2.6,2.6]){
   const h=(t+i*.36)%3.5<.14?.6:2.6;
   rect(c,ex-.8,-20-h,1.7,h,ink);rect(c,ex-1,-20,2,1,'#f08d70')
  }
  rect(c,side?5:-1,-19,2,1,'#884043')
 }else rect(c,-5,-20,10,2,hair);
 rect(c,-4,-27,5,1.4,glint);rect(c,2,-27,2,1,glint);
 if(i===4||i===0&&look?.hat!==false){
  rect(c,-7,-28,14,4,ink);rect(c,-6,-30,12,5,ink);rect(c,-5,-29,10,4,coat);
  rect(c,-6,-27,12,2,coat);rect(c,side?1:-5,-26,10,1.6,trim);
  rect(c,side?2:-1,-29,2,2,'#ffe878')
 }
 if(!i)shape(c,[[-3.5,-37+sin(4*t)],[3.5,-37+sin(4*t)],[0,-33+sin(4*t)]],'#0ffff6');
 c.restore()
}
function surface(root,w,h){
 const el=document.createElement('canvas');el.width=w;el.height=h;el.className='motion';el.setAttribute('aria-hidden','true');root.prepend(el);
 return el.getContext('2d')
}
function loop(root,paint){
 let last=0,elapsed=0;
 function draw(now){
  if(!root.isConnected||root.id==="scene"&&root!==$("scene"))return;
  if(document.hidden||window.ygPaused||modal||(!document.getElementById('story').hidden&&!root.closest('#story'))||root.closest('[hidden]')){last=0;setTimeout(()=>{if(root.isConnected)requestAnimationFrame(draw)},150);return}
  requestAnimationFrame(draw);
  if(now-last<(root.id==="scene"&&innerWidth<600?41:32))return;
  const dt=last?Math.min(.065,(now-last)/1000):0;last=now;elapsed+=dt;
  paint(elapsed,dt)
 }
 requestAnimationFrame(draw)
}
function street(){
 const root=$('scene'),c=surface(root,1024,576);root.append(c.canvas);
 loop(root,(t)=>{
  const w=root.clientWidth,h=root.clientHeight;
  if(!w||!h)return;
  const height=1024*h/w,ratio=w<600?Math.min(1,Math.max(.55,w*1.65/1024)):1;
  if(c.canvas.width!==Math.round(1024*ratio))c.canvas.width=Math.round(1024*ratio);
  if(c.canvas.height!==Math.round(height*ratio))c.canvas.height=Math.round(height*ratio);
  c.setTransform(ratio,0,0,ratio,0,0);
  c.clearRect(0,0,1024,height);
  if(reduced.matches)return;
  const portrait=w/h<=.8,feet=portrait?height*.72:height/2+Math.max(height,576)*.29;
  const z=portrait?5:Math.min(3.5,height/160);
  network79.street(c,t,feet,z);person(c,((t*67+820)%1230)-100,feet,z,4,t*7,1,true,true,t);
  person(c,1124-((t*52+835)%1260),feet-z*7,z*.87,1,t*6,-1,false,true,t);
 })
}
const sources=new Map();
function source(name){
 if(!sources.has(name)){const img=new Image();img.src=name+'.webp';sources.set(name,img)}
 return sources.get(name)
}
function picture(id,c){
 const img=source(sheets[id>>2]);
 if(!img.naturalWidth)return false;
 c.drawImage(img,id%2*836,Math.floor(id%4/2)*470.5,836,470.5,0,0,500,280);return true
}
const scanner=[[307,125],[311,114],[326,103],[351,93],[381,84],[400,85],[411,93],[414,110],[404,127],[409,140],[422,141],[439,148],[452,160],[475,201],[486,211],[488,224],[500,229],[500,280],[428,280],[430,265],[421,253],[419,245],[408,247],[389,246],[383,241],[386,224],[371,221],[367,213],[368,207],[360,203],[357,197],[359,189],[352,187],[351,165],[361,153],[352,149],[323,154],[314,150]];
function cut(c,img,points,x,y,r=0,ax=0,ay=0,scale=1){
 c.save();c.translate(x+ax,y+ay);c.rotate(r);c.scale(scale,scale);c.translate(-ax,-ay);shape(c,points);c.drawImage(img,0,0,500,280);c.restore()
}
function beam(c,x,y,u,v,size){
 shape(c,[[x,y],[u-size,v+4],[u+size,v-4]],'#ff294f46');
 line(c,u-size,v+4,u+size,v-4,'#ff2848',3);line(c,u-size,v+4,u+size,v-4,'#ffeead',.85);
 light(c,x,y,11,'#ff543d')
}
function steam(c,x,y,t){
 for(let i=0;i<7;i++){const f=(t*.46+i/7)%1;oval(c,x+3*sin(7*f+t*3),y-39*f,1+3*f,4,'rgba(255,248,217,'+(.44*(1-f))+')')}
}
const faces={
 4:[253,123,287,116,9,276,138,9],5:[240,120,268,116,8,258,136,3],
 6:[247,113,277,103,8,269,129,5],7:[240,98,268,89,8,0,0,0],
 12:[180,100,213,93,9,201,119,10]
};
function talk(c,id,t){
 const [x,y,x2,y2,r,m,n,w]=faces[id];
 // Short, asynchronous blinks and syllables, in the plane of the face.
 const a=Math.atan2(y2-y,x2-x);
 if((t+.9)%3.18<.155||t%7.55>7.43){
  for(const [u,v] of [[x,y],[x2,y2]]){
   c.save();c.translate(u,v);c.rotate(a);oval(c,0,-.5,r+1,r+1,'#ffc18e');
   c.strokeStyle='#411931';c.lineWidth=2.2;c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,5,r,0);c.stroke();c.restore()
  }
 }
 const h=t%5;
 if(w&&(h>2.1||sin(16*h)+cos(10*h)>.35)){
  c.save();c.translate(m,n);c.rotate(a);oval(c,0,.9,w+1,w*.82+1,'#ffc494');
  c.beginPath();c.moveTo(-w*.85,0);c.quadraticCurveTo(0,id===6?-4:5,w*.85,0);c.strokeStyle='#9b3f38';c.lineWidth=1.65;c.stroke();c.restore()
 }
}
const phone=[[200,159],[200,139],[203,134],[229,132],[235,136],[237,153],[244,158],[243,173],[238,180],[239,192],[234,196],[231,202],[215,207],[204,198],[200,193],[196,188],[196,176],[193,164]];
const courier=[[149,212],[155,195],[167,184],[177,181],[195,184],[201,189],[208,184],[333,184],[339,190],[354,181],[367,182],[381,195],[393,226],[387,258],[369,276],[370,280],[170,280],[150,252]];
const bag=[[501,280],[439,194],[413,186],[393,174],[366,137],[365,110],[344,91],[360,10],[129,65],[137,100],[118,101],[82,125],[69,176],[55,202],[0,268],[0,280],[91,280],[113,227],[134,185],[145,173],[146,202],[249,185],[369,180],[378,155],[399,191],[423,256],[430,280]];
const wrap=[[88,280],[114,250],[139,225],[161,181],[178,168],[195,163],[209,166],[220,171],[219,182],[302,181],[316,174],[329,173],[358,183],[382,219],[404,248],[449,280],[351,280],[339,253],[304,225],[219,225],[176,244],[180,280]];
function artwork(root,id){
 const w=root.querySelector('.world');
 if(!w||w.querySelector('canvas')||reduced.matches)return;
 const c=surface(w,1000,560),el=c.canvas;
 el.style.inset=(id%4>=2?'auto ':'0 ')+(id%2?'0 ':'auto ')+(id%4>=2?'0 ':'auto ')+(id%2?'auto':'0');
 c.scale(2,2);c.imageSmoothingEnabled=false;
 function layer(){const l=document.createElement('canvas');l.width=1000;l.height=560;const v=l.getContext('2d');v.scale(2,2);return v}
 const base=layer(),tool=layer();let ready=false,hasTool=false;
 const hit=w.querySelector('.scan');
 loop(w,(t)=>{
  if(!ready){ready=picture(id,base);if(!ready)return}
  if(!hasTool&&[0,4,10].includes(id))hasTool=picture(10,tool);
  const img=base.canvas,a=1-ease(t/1.1),wave=sin(t*2.7);
  c.drawImage(img,0,0,500,280);
  if(faces[id])talk(c,id,t);
  if(id===0){
   // The delivery box moves between the two sleeves, keeping both thumbs in contact.
   const dy=-5*a+.75*wave,dx=.85*sin(t*2);
   cut(c,img,courier,dx,dy,0,270,184,1.017+.13*a);
   if(hit)hit.style.translate=((dx+64*.13*a)/57*100)+'% '+((dy+71*.13*a)/33*100)+'%';
   if(t%4<2.6&&sin(t*16)>.28){
    c.save();c.translate(266,99);c.rotate(-.19);oval(c,0,0,21,11,'#431d22');oval(c,0,-3,16,4,'#fff2d9');oval(c,1,6,10,3,'#f97467');
    c.beginPath();c.arc(0,-16,23,.82,2.32);c.lineWidth=5;c.strokeStyle='#4c2228';c.stroke();c.restore()
   }
  }
  if(id===4||id===12){
   const p=id===4?phone:[[151,181],[148,157],[185,149],[199,206],[189,213],[172,216],[159,227],[151,220]];
   const dx=id===4?-4*a+1.25*wave:1+1.8*wave,dy=16*a+2.1*wave,r=-.1*a+.027*wave;
   const x=id===4?220:174,y=id===4?167:190;
   if(id===4){rect(c,201,136,33,46,'#e3d9dc');rect(c,209,135,22,20,'#a1a8be')}
   cut(c,img,p,dx,dy,r,x,y);
   if(hit){hit.style.translate=(dx/39*100)+'% '+(dy/52*100)+'%';hit.style.rotate=r+'rad'}
  }
  if(id===0||id===4){
   const scan=+(w.dataset.scanned||0),q=scan?clamp((performance.now()-scan)/740):0;
   const reach=scan?ease(q*3)*(1-ease((q-.76)*4.2)):0;
   if(hasTool&&reach){
    const x=id===4?296:392,y=id===4?199:222;
    const ax=x+52*(1-reach),ay=y+115*(1-reach);
    cut(c,tool.canvas,scanner,ax-320,ay-131,-.14*(1-reach),320,131,.88);
    if(q>.29&&q<.8)beam(c,ax,ay,id===4?220:334,(id===4?159:255)+sin(q*12)*8,id===4?17:24)
   }
  }
  if(id===1){
   const pos=(t*.185)%1,xx=48+400*pos;
   c.save();c.globalAlpha=.22;shape(c,[[xx,54],[xx+21,54],[xx-35,248],[xx-60,248]],'#fff4a4');c.restore();
   for(let n=0;n<4;n++)light(c,[125,170,331,375][n],[20,50,50,20][n],47+wave*6,'#fffaab70')
  }
  if(id===2){
   cut(c,img,wrap,0,5*cos(2.8*t)+7*a,.01*wave,252,221);
   const y=(t*13)%18;
   c.drawImage(img,840,202,92,66,420,101+y,46,33);
   line(c,218,191+wave*5,290,204+wave*5,'#fff4fa9c',1.5)
  }
  if(id===3){
   steam(c,400,170,t);
   for(let i=0;i<4;i++){
    const x=160+(i%2)*100,y=59+(i>>1)*58;rect(c,x+3,y+3,3,3,t%1<.65?'#ff4660':'#713665');
    rect(c,x,y+(t*18)%50,94,2,'#fff3');
    if(i%2)person(c,x+10+(t*16+i*18)%74,y+46,.76,i,t*6,1,i===1,true,t)
   }
   light(c,413,98,57+wave*4,'#ffc44c70')
  }
  if(id===5){
   const b=(1+sin(t*2.2))*.5;
   cut(c,img,[[257,208],[277,166],[300,169],[309,161],[319,159],[333,167],[337,179],[353,186],[338,232],[318,229],[310,215],[287,211]],0,0,-.085*b,258,210);
   for(let j=0;j<3;j++)line(c,290+j*6,95-j*2,294+j*8,88-j*3,'#fff4b3',2*ease(b))
  }
  if(id===6){
   cut(c,img,[[143,239],[176,161],[183,149],[201,143],[218,164],[247,181],[224,258]],0,-5*a,.072*sin(t*2.8),191,164)
  }
  if(id===7){
   const turn=Math.max(0,sin(t*3));
   cut(c,img,[[214,180],[220,165],[236,166],[253,175],[273,173],[298,177],[310,207],[296,224],[257,210],[246,215],[231,218]],0,-turn*5,turn*.05,242,194);
   if(turn>.2){c.save();c.globalAlpha=turn;c.translate(308,76);c.rotate(.15*wave);for(let j=0;j<4;j++){c.rotate(PI/2);line(c,2,10,4,4,'#921e40',4);line(c,4,4,10,2,'#921e40',4);line(c,2,10,4,4,'#ff634b',2);line(c,4,4,10,2,'#ff634b',2)}c.restore()}
  }
  if(id===8){
   const p=t%8;
   if(p<5.8){c.save();c.beginPath();c.rect(156,49,199,119);c.clip();
    person(c,166+p*30,131+p*5,.94+p*.13,4,t*7,p<2.9?1:0,true,true,t);
    for(const u of [205,251,299])rect(c,u,61,5,94,'#544272');c.restore()}
   steam(c,382,225,t);
   const room=source('room');
   if(room.naturalWidth){
    c.save();c.beginPath();c.rect(202,179,136,62);c.clip();c.drawImage(room,202,171,136,75);
    person(c,256+25*sin(t*1.3),205,.68,4,t*9,cos(t*1.3)>0?1:-1,true,true,t);
    person(c,269,236,.74,1,t*6,2,false,false,t);
    rect(c,202,179,136,62,'#55348845');rect(c,202,179+t*16%61,136,2,'#cff5');rect(c,206,183,4,4,t%1<.5?'#ff4b52':'#843864');c.restore()
   }
   light(c,149,53,35+wave*7,'#fffad7ee');
   c.drawImage(img,262,472,72,52,131,236,36,26+Math.floor(t*4%5)*2);
  }
  if(id===9){
   cut(c,img,bag,1.4*wave,6*a+2*wave,.033*sin(t*2.2),257,140);
   const u=t*85%230;line(c,156+u,139-u*.28,168+u,115-u*.28,'#fff9',2)
  }
  if(id===10){
   const dx=2+3*wave+3*a,dy=1+4*sin(t*3.4)+4*a;
   cut(c,img,scanner,dx,dy,-.045*wave,388,178,1.09);
   if(t%3.1>.4)beam(c,320+dx,131+dy,256,159+wave*10,49)
  }
  if(id===11){person(c,555-(t*48+98)%620,244,1.65,4,t*7,-1,true,true,t);light(c,460,113,42+6*wave,'#ffdc7790')}
  if(id===13||id===14){
   const y=14*a+1.25*wave;
   cut(c,img,[[16,280],[78,219],[79,172],[92,155],[86,147],[111,43],[159,54],[155,1],[371,1],[365,52],[416,43],[442,152],[429,157],[441,188],[440,216],[500,267],[500,280]],0,y,.012*wave,262,152);
   const u=t*130%380;
   if(u<180){c.save();c.globalAlpha=.65*sin(u/180*PI);light(c,174+u,136-Math.sqrt(90**2-(90-u)**2)+14,26,'#fff');c.restore()}
  }
  if(id===15){
   const u=sin(t*2)*4;
   cut(c,img,[[263,134],[292,113],[319,127],[320,144],[295,166],[266,159]],u,-Math.abs(u));
   rect(c,0,t*36%280,500,3,'#aceaff2b')
  }
 })
}
function archive(root,type,label){
 const area=root.querySelector('.stage'),key=type+label;
 if(area.dataset.clip===key)return;
 area.dataset.clip=key;
 const stamp=label.match(/\d\d:\d\d/)?.[0]||'00:00',cam=['receive','send','outside'].includes(type)?'01':'02';
 area.innerHTML='<div class="footage"><video playsinline loop muted preload="auto" aria-label="Камера '+cam+' · '+label+'"></video><div class="caption"></div><div class="track"><button class="playclip" type="button">▶</button><input type="range" value="0" min="0" max="6" step="0.05" aria-label="Позиция записи"><output></output></div></div>';
 const v=area.querySelector('video'),title=area.querySelector('.caption'),toggle=area.querySelector('button'),seek=area.querySelector('input'),out=area.querySelector('output');
 const play=()=>v.play().catch(()=>{});
 v.muted=true;v.src='cctv-'+type+'.mp4';
 title.textContent='КАМ '+cam+'  •  '+label;
 function sync(){
  toggle.textContent=v.paused?'▶':'Ⅱ';toggle.setAttribute('aria-label',v.paused?'Воспроизвести':'Пауза');
  seek.value=v.currentTime;out.textContent=stamp+':'+String(Math.floor(v.currentTime)).padStart(2,'0')
 }
 v.onplay=v.onpause=v.ontimeupdate=sync;
 v.onclick=toggle.onclick=()=>v.paused?play():v.pause();
 seek.oninput=()=>{v.pause();v.currentTime=+seek.value};
 v.onerror=()=>{title.textContent='Запись не загрузилась. Нажми ▶ для повтора.';toggle.onclick=()=>{title.textContent=label;v.load();play()}};
 sync();if(!reduced.matches)play();

}
function effect(root,txt,el){
 const stage=root.querySelector('.stage');if(!stage)return;
 stage.querySelector('.actionstamp')?.remove();
 const note=document.createElement('div');note.className='actionstamp';note.textContent=txt;stage.append(note);
 if(el||txt.includes("товара")||txt.includes("возврата"))setTimeout(()=>sound.fx("parcel"),430);
 if(!el&&!reduced.matches){
  const icon=document.createElement('span');
  icon.className='stampicon';icon.innerHTML=ico(txt.includes('товара')||txt.includes('возврата')?'box':'clip');note.prepend(icon)
 }
 if(el&&!reduced.matches){
  const r=el.getBoundingClientRect(),b=stage.getBoundingClientRect();
  const pkg=document.createElement('div');pkg.className='flyingbox';pkg.innerHTML=ico('box');stage.append(pkg);
  const opt=[{transform:'translate(0,0) scale(1.5)'},{transform:'translate('+((r.x+r.width/2-b.x-b.width*.5)/2)+'px,-110px) scale(1.2)',offset:.48},{transform:'translate('+(r.x+r.width/2-b.x-b.width*.5)+'px,'+(r.y+r.height/2-b.y-b.height*.86)+'px) scale(.65)'}];
  
  pkg.animate(opt,{duration:610,easing:'ease-in-out',direction:txt.startsWith('Выдача')?'reverse':'normal'}).onfinish=()=>pkg.remove()
 }
 setTimeout(()=>note.remove(),1200)
}
function scan(btn){
 setTimeout(()=>sound.fx("scan"),275);
 const w=btn.closest('.world');if(w)w.dataset.scanned=performance.now();
}
function stamp(){
 if(document.hidden||window.ygPaused||!document.querySelector(".walltime"))return
 const now=new Date(),str=now.toLocaleDateString('ru-RU')+' · '+now.toLocaleTimeString('ru-RU',{hour12:false});
 for(const clock of document.querySelectorAll('.walltime'))if(clock.textContent!==str)clock.textContent=str
}
function start(){
 street();stamp();setInterval(stamp,1000)
}
return {artwork,archive,effect,scan,start,stamp,person,surface,loop,parcel,reduced}
})();
