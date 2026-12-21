'use strict';
// Aynı tarayıcıdaki sekmeler doğrudan haberleşir. Farklı cihazlarda PeerJS kullanılır.
function IskeleSekmesi(code,make,receive,gold){
 if(!window.BroadcastChannel)return;
 let bus;
 try{bus=new BroadcastChannel('evren-iskele-v1-'+code)}catch{return}
 const id=make?'oda':Array.from(crypto.getRandomValues(new Uint32Array(3))).join('-');
 const channel=new Map();
 let finish,done=false;
 const answer=new Promise(resolve=>finish=resolve);
 function post(to,type,data){if(!done)bus.postMessage({to,from:id,type,data})}
 function link(other,mark){
  const actions={};
  const c={open:true,local:true,metadata:{gold:mark===true},last:Date.now(),
   on:(key,fn)=>{actions[key]=fn},
   send:data=>{if(c.open)post(other,'data',data)},
   emit:(key,data)=>actions[key]?.(data),
   close:()=>{
    if(!c.open)return;
    c.open=false;post(other,'bye');channel.delete(other);c.emit('close')
   }
  };
  channel.set(other,c);return c
 }
 bus.onmessage=({data:p})=>{
  if(done||p?.to!==id||typeof p.from!=='string')return;
  let c=channel.get(p.from);
  if(!c&&make&&p.type==='ask'){
   c=link(p.from,p.data);receive(c);post(p.from,'ok');c.emit('open');return
  }
  if(!c&&!make&&p.from==='oda'&&p.type==='ok'){c=link(p.from,false);finish(c);return}
  if(!c)return;
  c.last=Date.now();
  if(p.type==='bye')c.close();
  if(p.type==='data')c.emit('data',p.data)
 };
 const pulse=setInterval(()=>{
  for(const [other,c] of channel){
   if(Date.now()-c.last>24000)c.close();else post(other,'ping')
  }
 },3000);
 if(!make)post('oda','ask',gold);
 return {answer,close(){
   if(done)return;
   clearInterval(pulse);for(const c of channel.values())c.close();
   bus.close();done=true;finish(null)
 }}
}
