'use strict';
// Yalnızca odayı kuran cihaz fizik, altınlar, süre ve skoru hesaplar.
const IskeleMotor=(()=>{
 const teams=['Mavi','Mercan','Nane','Mor'], colors=['#37baff','#ff6057','#36dfa5','#c388ff'];
 const blocks=[];
 for(const x of [0,1])for(const y of [0,1]){
  const mirror=(a,b,w,h,kind)=>blocks.push({x:x?960-a:a,y:y?640-b:b,w,h,kind});
  mirror(245,208,98,68,'shop');mirror(385,137,62,46,'tree');
  mirror(90,245,50,42,'tree');
 }
 const spawns=[[90,132],[870,508],[870,132],[90,508]];
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const touch=(x,y,r)=>blocks.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(y-b.y)<b.h/2+r);
 function coin(state,initial=false){
  for(let k=0;k<100;k++){
   const x=74+Math.floor(Math.random()*812),y=113+Math.floor(Math.random()*414);
   if(touch(x,y,28)||state.coins.some(c=>Math.hypot(c[0]-x,c[1]-y)<49)||
       state.players.some(p=>Math.hypot(p.x-x,p.y-y)<(initial?53:86)))continue;
   return [x,y,Math.random()<.13?3:1]
  }
 }
 function create(roster){
  const players=roster.map(({id,gold})=>({id,gold:!!gold,x:spawns[id][0],y:spawns[id][1],score:0,dir:0,moving:false,cool:0,dash:0,stun:0,guard:0}));
  const state={players,coins:[[148,132,1],[812,508,1],[812,132,1],[148,508,1],[480,320,3]],tram:-120};
  for(let n=0;n<24;n++){const point=coin(state,true);if(point)state.coins.push(point)}
  return state;
 }
 function step(g,inputs,dt,sec){
  g.tram=(sec*174)%1440-262;
  for(const p of g.players){
   let [x,y,boost]=inputs[p.id]||[0,0,false];
   const v=Math.hypot(x,y);
   if(v>1){x/=v;y/=v}
   for(const k of ['stun','guard','cool','dash'])p[k]=Math.max(0,p[k]-dt);
   if(boost&&v>.1&&!p.cool&&!p.stun){p.dash=.21;p.cool=3.1}
   p.moving=v>.1&&!p.stun;
   if(p.moving){
    p.dir=Math.atan2(y,x);
    const speed=(p.dash?486:193)*dt,xx=clamp(p.x+x*speed,52,908),yy=clamp(p.y+y*speed,103,537);
    if(!touch(xx,p.y,13))p.x=xx;
    if(!touch(p.x,yy,13))p.y=yy;
   }
   if(!p.guard&&!p.dash&&Math.abs(p.y-320)<29&&Math.abs(p.x-g.tram)<79){
    p.stun=.5;p.guard=1.5;p.score=Math.max(0,p.score-1);p.y=p.y<320?272:368
   }
  }
  for(let k=g.coins.length-1;k>=0;k--){
   const [x,y,value]=g.coins[k];let nearest=30,who=null;
   for(const p of g.players){
    if(p.stun)continue;
    const d=Math.hypot(p.x-x,p.y-y);
    if(d<nearest){nearest=d;who=p}
   }
   if(who){who.score+=value;g.coins.splice(k,1)}
  }
  if(g.coins.length<29){const pt=coin(g);if(pt)g.coins.push(pt)}
 }
 const pack=(g,ms)=>[Math.round(ms),Math.round(g.tram),g.players.map(p=>[p.id,Math.round(p.x),Math.round(p.y),p.score,Math.round(p.dir*100),+p.moving,Math.round(p.cool*10),+!!p.dash,+!!p.stun,+!!p.guard]),g.coins.map(c=>c.slice())];
 function decode(a,roster){
  if(!Array.isArray(a)||a.length!==4)return;
  const [ms,tram,players,coins]=a;
  const ints=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(x=>Number.isSafeInteger(x)&&Math.abs(x)<10000);
  if(!Number.isInteger(ms)||ms<0||ms>64000||!Number.isInteger(tram)||Math.abs(tram)>1300||!Array.isArray(players)||players.length!==roster.length||!Array.isArray(coins)||coins.length>32)return;
  if(!players.every(p=>ints(p,10)&&roster.some(r=>r.id===p[0])&&p[3]>=0)||!coins.every(c=>ints(c,3)&&[1,3].includes(c[2])))return;
  return {tram,coins,players:players.map(([id,x,y,score,angle,moving,cool,dash,stun,guard])=>({id,x,y,score,dir:angle/100,moving,cool:cool/10,dash,stun,guard,gold:roster.find(r=>r.id===id).gold}))}
 }
 return {teams,colors,blocks,create,step,pack,decode}
})();

