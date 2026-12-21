'use strict';
function IskeleCiz(canvas){
 const sea='#107688',ink='#172840',still=document.createElement('canvas');
 const resolution=Math.min(2,devicePixelRatio||1);
 canvas.width=still.width=960*resolution;canvas.height=still.height=600*resolution;
 let c=still.getContext('2d');c.scale(resolution,resolution);
 const box=(x,y,w,h,f,r=0)=>{
  c.fillStyle=f;
  if(!r)return c.fillRect(x,y,w,h);
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 };
 const oval=(x,y,r,f,ry=r)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,ry,0,0,2*Math.PI);c.fill()};
 function star(x,y,r,f){
  c.beginPath();
  for(let i=0;i<10;i++){const k=i%2?r*.48:r;c.lineTo(x+k*Math.sin(i*Math.PI/5),y-k*Math.cos(i*Math.PI/5))}
  c.closePath();c.fillStyle=f;c.fill()
 }
 function label(s,x,y,n=13,f='white'){
  c.fillStyle=f;c.font='bold '+n+'px DM, sans-serif';c.textAlign='center';c.fillText(s,x,y)
 }
 function water(){
  box(0,0,960,600,sea);
  for(let i=0;i<1650;i++)box(Math.random()*960,Math.random()*600,Math.random()*22,2,i%2?'#9bfcf637':'#06497357',1);
  for(let j=4;j>=1;j--)box(29-j*5,80-j*5,902+j*10,480+j*10,'#70ede531',7+j*4);
  box(29,92,902,480,'#154051',7);box(28,79,904,482,'#99533b',7);
  box(28,76,904,482,'#edb970',7);
  for(let i=0;i<32;i++){
   const y=79+i*15;
   box(32,y,896,1.5,'#a3533d99');
   for(let j=32;j<926;){
    const w=Math.floor(Math.random()*114+48);
    if(w+j<926)box(w+j,y,1.8,15,'#8c61479c');
    box(j,y+2,Math.min(w,926-j),12,i%2?'#fecb8736':'#b74c2821');
    box(j+1,y+2,Math.min(w-1,925-j),1.3,'#fff3c06e');j+=w;
   }
  }
  for(let x=38;x<937;x+=67)for(const y of [82,553]){
   oval(x+2,y+3,8,'#67402994');oval(x,y,8,'#5c3527');oval(x,y-2,7,'#fac780');oval(x,y-2,4,'#a06437')
  }
  for(const x of [35,925])for(let y=139;y<=505;y+=73){
   oval(x,y,9,'#7a4a32');oval(x-2,y-3,7,'#fff1b6');oval(x-2,y-3,4,'#dd6044')
  }
  box(28,294,904,52,'#7b523a60');
  for(let i=35;i<927;i+=17)box(i,300,8,40,'#774737',2);
  for(let y of [305,332]){box(28,y,904,6,'#354459');box(28,y,904,2,'#eee5bd')}
  for(const b of IskeleMotor.blocks){
   const {x,y,w,h}=b;
   box(x-w/2+6,y-h/2+9,w+3,h,'#612d2754',10);
   if(b.kind==='tree'){
    box(x-w/2,y-h/2,w,h,'#815139',9);box(x-w/2,y-h/2-6,w,h,'#fff4c9',9);
    box(x-w/2+4,y-h/2-2,w-8,h-8,'#765336',5);
    for(const [u,v,r] of [[-11,-3,16],[11,-4,16],[2,-17,19]]){
     oval(x+u,y+v,r+2,'#134944');oval(x+u-2,y+v-4,r,'#18816a');oval(x+u-4,y+v-7,r*.78,'#5dab58');oval(x+u-8,y+v-11,6,'#a4d557')
    }
   }else{
    box(x-49,y-32,98,66,'#683521',6);box(x-47,y-28,94,58,'#b65c37',5);
    box(x-40,y-16,80,37,ink,5);
    for(let i=-2;i<=2;i++)oval(x+i*15,y+12,7,i%2?'#fd705c':'#ffc459');
    box(x-46,y+17,92,9,'#ffdf9a',3);
    for(let i=-4;i<=4;i++){
     const a=i%2?'#fff4d5':(x<500?'#e73e3a':'#08849d');
     box(x+i*11-5.6,y-39,11.5,42,a,3);oval(x+i*11,y+1,5.6,a)
    }
    box(x-49,y-34,98,5,'#fff9d044',2);box(x-26,y-27,52,18,ink,5);
    label(x<500?'SİMİT':'ÇAY',x,y-14,12,'#ffdc79')
   }
  }
 }
 water();c=canvas.getContext('2d',{alpha:false});c.scale(resolution,resolution);
 function ferry(x,t){
  c.save();c.translate(x,41+Math.sin(t*2)*1.6);
  for(let i=0;i<5;i++)box(-93-i*9,12-i*6,36+9*i,2,'#aff7f7ab',2);
  box(-72,-10,145,36,'#09374899',18);box(-76,-12,152,33,'#123548',15);
  box(-75,-15,146,30,'#fff4df',14);box(-67,9,131,5,'#dd5a33',2);
  box(-55,-21,108,24,'#ffc352',9);box(-52,-18,102,19,'#fff7df',5);
  for(let i=-4;i<=4;i++)box(i*10-3,-13,7,9,'#1e485d',2);
  box(-23,-30,17,14,'#ee9638',2);box(-23,-31,17,5,'#163444',1);
  label('İ S T A N B U L',0,8,8,ink);c.restore()
 }
 function tram(x){
  if(x< -90||x>1050)return;
  c.save();c.translate(x,318);
  box(-71,-25,153,59,'#5a352859',12);box(-75,-31,150,55,'#6a282c',8);box(-73,-32,146,51,'#dc3528',8);
  box(-73,6,146,4,'#fff6be');
  for(let j=-4;j<=4;j++){box(j*15-6,-13,12,16,'#082b45',2);box(j*15-5,-12,10,11,'#8acadb',1)}
  box(-73,-39,145,30,'#f7eee0',9);box(-54,-36,108,21,'#adbdc7',5);box(-47,-35,94,15,'#dfe6e0',4);
  oval(71,9,5,'#ffec80');c.restore()
 }
 const particles=[],past=new Map();
 function player(p,t,me){
  const color=IskeleMotor.colors[p.id],x=p.x,y=p.y,bob=p.moving?Math.sin(t*20)*2:0;
  const last=past.get(p.id);
  if(last&&last.score!==p.score){
   const delta=p.score-last.score;
   particles.push({x,y,t,s:(delta>0?'+':'')+delta,f:delta>0?'#ffdf52':'#ff7a66'});
  }
  if(p.moving&&(p.dash||p.gold)&&(!last||t-last.at>.04)){
   particles.push({x:x-12*Math.cos(p.dir),y:y-12*Math.sin(p.dir),t,f:p.gold?'#fff358':color});past.set(p.id,{score:p.score,at:t})
  }else past.set(p.id,{score:p.score,at:last?.at||0});
  c.save();c.translate(x,y);
  oval(2,6,20,'#431d3266',10);
  if(p.guard&&Math.sin(t*30)>0)c.globalAlpha=.57;
  c.rotate(p.dir);let walk=p.moving?Math.sin(t*24)*5:0;
  for(const j of [-1,1]){
   oval(-9+walk*j,7*j,7,ink,5);oval(1+walk*j,15*j,6,ink);oval(2+walk*j,15*j,4,color)
  }
  oval(bob,-1,17.6,ink);oval(bob-1,-2,15,color);oval(bob+5,-1,8,ink,13);box(bob+6,-9,2.6,15,'#a4faff',2);
  oval(bob-6,-8,4,'#ffffffa8',2);
  c.beginPath();c.moveTo(21,0);c.lineTo(16,6);c.lineTo(16,-6);c.closePath();c.fillStyle=ink;c.fill();
  c.restore();
  box(x-19,y-45,38,18,ink,7);label(p.stun?'−1':p.id===me?'SEN':'P'+(p.id+1),x,y-32,12,p.stun?'#ff8976':color);
  box(x-15,y+21,30,4,ink,2);box(x-15,y+21,30*(1-p.cool/3.1),4,color,2)
 }
 return function draw(g,t,me){
  c.drawImage(still,0,0,960,600);ferry((t*37)%1420-170,t);
  for(const [x,y,v] of g.coins){
   const z=y+Math.sin(x+t*4)*2.6,r=v===3?15:11;
   oval(x,y+5,r,'#723f2a77',r*.61);oval(x,z+1.5,r+1.7,v===3?'#972969':'#99521a');
   oval(x,z,r,v===3?'#ff57a7':'#ffc524');oval(x-1,z-1,r-2,v===3?'#f7348e':'#ef9912');
   star(x-1,z-1,r-2,'#fffaca');if(v===3)label('3',x-1,z+3,11,'#9b185d')
  }
  tram(g.tram);g.players.forEach(p=>player(p,t,me));
  for(let j=particles.length-1;j>=0;j--){
   const b=particles[j],age=t-b.t;
   if(age>.56||age<0){particles.splice(j,1);continue}
   c.globalAlpha=1-age/.56;
   if(b.s){oval(b.x,b.y-42-age*67,17,ink,12);label(b.s,b.x,b.y-36-age*67,17,b.f)}
   else star(b.x,b.y-age*19,7-age*9,b.f);
   c.globalAlpha=1
  }
 }
}
