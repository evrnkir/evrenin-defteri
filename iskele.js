'use strict';
(()=>{
 const $=s=>document.querySelector(s),M=IskeleMotor;
 const letters='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 const randomWord=()=>[...crypto.getRandomValues(new Uint8Array(8))].map(v=>letters[v%32]).join('');
 const valid=code=>/^[A-HJ-NP-Z2-9]{8}$/.test(code);
 const pid=code=>'evren-iskele-v1-'+code;
 const invited=location.hash.slice(1).toUpperCase();
 if(valid(invited)){$('#code').value=invited;$('#notice').textContent='Davet kodun hazır. Odaya girmek için Katıl’a bas.'}
 let gold=false;
 try{const s=JSON.parse(localStorage.getItem('evren-damga-v1')||'[]');gold=Array.isArray(s)&&['galata','karakoy','sirkeci','uskudar','kadikoy'].every(k=>s.includes(k))}catch{}
 if(gold)$('#goldInfo').textContent='★ Altın izin açık · Haritaya dön';
 const self=id=>({id,gold});
 let epoch=0,peer,localBus,upstream,roster=[],mode='',phase='entry',code='',me=-1,frame=0,deadline=0,waiting,watchdog;
 let game,draw,previous,network,lastMessage=0,lastSent=0,roundId=0;
 const clients=new Map(),controls=[],keys=new Set(),sticks=[],inputs=[],downAt=[];
 let audio,muted=false;
 function unlock(){
  if(muted)return;
  try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{})}catch{}
 }
 function blip(freq){
  if(muted||!audio)return;
  const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
  tone.frequency.setValueAtTime(freq,t);tone.frequency.exponentialRampToValueAtTime(freq*1.3,t+.11);
  gain.gain.setValueAtTime(.055,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.16);
  tone.connect(gain).connect(audio.destination);tone.start(t);tone.stop(t+.16)
 }
 $('#sound').onclick=()=>{muted=!muted;$('#sound').blur();$('#sound').textContent=muted?'Ses kapalı':'Ses açık';unlock()};
 function clearInput(){
  keys.clear();controls.length=sticks.length=inputs.length=downAt.length=0;
  document.querySelectorAll('.stick i').forEach(i=>i.style.transform='');
 }
 function showStage(yes){
  $('#exit').hidden=true;$('#stage').hidden=!yes;$('#menu').hidden=yes;
  document.body.classList.toggle('racing',yes);window.scrollTo(0,0)
 }
 function leave(message=''){
  epoch++;clearTimeout(waiting);clearInterval(watchdog);cancelAnimationFrame(frame);
  phase='entry';mode='';me=-1;roster=[];game=network=null;
  clients.clear();upstream=null;localBus?.close();localBus=null;peer?.destroy();peer=null;clearInput();showStage(false);
  $('#room').hidden=true;$('#enter').hidden=false;$('#notice').textContent=message;
  $('#host').disabled=$('#join button').disabled=false;
  $('#share').textContent='Davet bağlantısını kopyala';$('#manual').hidden=true;
  if(valid(location.hash.slice(1).toUpperCase()))try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
 }
 document.querySelectorAll('.leave').forEach(b=>b.onclick=()=>leave());
 $('#quit').onclick=()=>{
  $('#exit').hidden=false;clearInput();
  $('#exitAdvice').textContent=mode==='host'?'Ayrılırsan herkesin bağlantısı kesilir. Süre işlemeye devam ediyor.':'Süre işlemeye devam ediyor.';
  $('#resume').focus({preventScroll:true})
 };
 $('#resume').onclick=()=>{$('#exit').hidden=true;$('#resume').blur()};
 window.addEventListener('pagehide',()=>leave());
 window.addEventListener('blur',clearInput);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput()});
 function send(c,p){
  try{
   if(c?.open&&(!['state','input'].includes(p.t)||(c.dataChannel?.bufferedAmount||0)<16000))c.send(p)
  }catch{}
 }
 function cast(payload){for(const c of clients.values())send(c,payload)}
 const names=id=>M.teams[id]+(mode!=='local'&&me===id?' · Sen':'');
 function pin(id){return '<i class="bead" style="--team:'+M.colors[id]+'"></i>'}
 const announcement=(result)=>{
   const best=Math.max(...result.map(p=>p[1])),top=result.filter(p=>p[1]===best);
   return top.length>1?'Berabere!':M.teams[top[0][0]]+' kazandı!'
 };
 const signals=[...document.querySelectorAll('#signals button')];
 const sentAt=new Map();
 let lastSignal=-Infinity;
 function react(id,k){
  if(phase!=='room'||!Number.isInteger(k)||k<0||k>=signals.length||!roster.some(r=>r.id===id))return;
  const now=performance.now();
  if(now-(sentAt.get(id)??-Infinity)<850)return;
  sentAt.set(id,now);
  $('#reaction').textContent=M.teams[id]+' · '+signals[k].textContent;
  if(mode==='host')cast({t:'react',id,k})
 }
 signals.forEach((button,k)=>button.onclick=()=>{
  if(phase!=='room'||performance.now()-lastSignal<900)return;
  lastSignal=performance.now();
  if(mode==='host')react(0,k);else send(upstream,{t:'react',k})
 });
 function lobby(result){
  sentAt.clear();lastSignal=-Infinity;
  $('#signals').hidden=mode==='local'||roster.length<2;
  $('#reaction').textContent='';
  clearTimeout(waiting);cancelAnimationFrame(frame);clearInput();showStage(false);phase='room';game=null;
  const local=mode==='local',guest=mode==='guest';
  $('#enter').hidden=true;$('#room').hidden=false;$('#manual').hidden=true;
  $('#share').hidden=local||guest;
  $('#role').textContent=result?(local?'TUR SONU':'TUR SONU · '+code):local?'AYNI CİHAZ':guest?'KONUK · ODA KODU':'ODA SAHİBİ · ODA KODU';
  $('#roomId').textContent=result?announcement(result):local?'İki kişilik yarış':code;
  $('#seats').innerHTML=roster.map(p=>{
   const side=!local&&(mode==='host'?clients.get(p.id)?.local:upstream?.local&&p.id===me)?'Bu tarayıcı':local?(p.id===0?'WASD · Boşluk':'Oklar · Enter'):p.id===0?'Oda sahibi':'Hazır';
   const score=result?.find(a=>a[0]===p.id);
   return '<li>'+pin(p.id)+names(p.id)+'<strong>'+(score?score[1]+' altın':side)+'</strong></li>'
  }).join('');
  $('#begin').disabled=roster.length<2;$('#begin').hidden=guest;
  $('#begin').textContent=result?'Tekrar yarış':'Yarışı başlat';
  $('#room .leave').textContent=local?'Menüye dön':'Odadan ayrıl';
  $('#status').textContent=guest?'Yarışı oda sahibi başlatacak. WASD veya yön tuşlarını kullan.':
    local?'Dokunmatik ekranda iki ayrı yön kolu var. Yıldırım kısa bir hızlanma sağlar.':
    roster.length<2?'Arkadaşın kodu girince burada görünecek. Bu sekmeyi açık tut.':roster.length+' / 4 oyuncu hazır. Herkes katılınca başlat.';
 }
 function updateLobby(){lobby();cast({t:'roster',roster})}
 $('#share').onclick=async()=>{
  const input=$('#manual'),web=/^https?:$/.test(location.protocol),msg=web?location.href.split('#')[0]+'#'+code:code;
  input.hidden=false;input.value=msg;
  try{await navigator.clipboard.writeText(msg);$('#share').textContent=web?'Davet bağlantısı kopyalandı':'Oda kodu kopyalandı'}
  catch{input.hidden=false;input.value=msg;input.select()}
 };
 $('#local').onclick=()=>{leave();unlock();mode='local';roster=[self(0),{id:1,gold}];lobby()};
 function validRoster(a){
  return Array.isArray(a)&&a.length>=2&&a.length<=4&&a.every(p=>p&&Number.isInteger(p.id)&&p.id>=0&&p.id<=3&&typeof p.gold==='boolean')&&a[0].id===0&&new Set(a.map(p=>p.id)).size===a.length
 }
 function hostConnection(conn,token){
  let id=-1;
  const active=()=>epoch===token&&clients.get(id)===conn;
  const reject=why=>{send(conn,{t:why});setTimeout(()=>conn.close(),400)};
  conn.on('open',()=>{
   if(epoch!==token)return conn.close();
   if(phase!=='room'||roster.length>=4)return reject(phase==='race'?'busy':'full');
   id=[1,2,3].find(i=>!clients.has(i));
   clients.set(id,conn);
   roster.push({id,gold:conn.metadata?.gold===true});
   send(conn,{t:'welcome',id});updateLobby()
  });
  conn.on('data',p=>{
   if(active()&&p?.t==='react')return react(id,p.k);
   if(!active()||p?.t!=='input'||phase!=='race'||p.round!==roundId)return;
   const v=p.v;
   if(!Array.isArray(v)||v.length!==3||!Number.isFinite(v[0])||!Number.isFinite(v[1])||Math.max(Math.abs(v[0]),Math.abs(v[1]))>1||typeof v[2]!=='boolean')return;
   inputs[id]=v;downAt[id]=performance.now()
  });
  function drop(){
   if(!active())return;
   clients.delete(id);roster=roster.filter(p=>p.id!==id);
   if(phase==='race'&&roster.length>1){
    game.players=game.players.filter(p=>p.id!==id);cast({t:'left',id});scorebar();
   }else{updateLobby();if(roster.length===1)$('#status').textContent='Diğer oyuncu ayrıldı. Tekrar katılması için oda kodunu gönder.'}
  }
  conn.on('error',drop);conn.on('close',drop)
 }
 function incoming(p){
  if(!p||typeof p!=='object')return;
  if(p.t==='react')return react(p.id,p.k);
  if(p.t==='full'||p.t==='busy')return leave(p.t==='full'?'Oda dolu.':'Yarış devam ediyor. Tur bitince tekrar katıl.');
  if(p.t==='welcome'&&[1,2,3].includes(p.id)&&phase==='connecting'){me=p.id;return}
  if(p.t==='roster'&&validRoster(p.roster)&&p.roster.some(x=>x.id===me)){roster=p.roster;return lobby()}
  if(p.t==='left'&&phase==='race'&&[1,2,3].includes(p.id)&&p.id!==me){
   roster=roster.filter(x=>x.id!==p.id);game.players=game.players.filter(x=>x.id!==p.id);network=null;scorebar();return
  }
  if(p.t==='start'&&phase==='room'&&Number.isSafeInteger(p.round)){
   const initial=M.decode(p.s,roster);if(!initial)return;
   roundId=p.round;return begin(initial,p.s[0])
  }
  if(phase!=='race'||p.round!==roundId)return;
  if(p.t==='state'){
   const g=M.decode(p.s,roster);if(!g)return;
   network=g;lastMessage=performance.now();deadline=lastMessage+p.s[0];
  }
  if(p.t==='end'&&Array.isArray(p.points)&&p.points.length===roster.length&&p.points.every(a=>Array.isArray(a)&&roster.some(r=>r.id===a[0])&&Number.isInteger(a[1])&&a[1]>=0&&a[1]<10000)){
   blip(660);lobby(p.points)
  }
 }
 function loadPeer(){
  if(window.Peer)return Promise.resolve();
  return new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='assets/vendor/peerjs.min.js';script.onload=resolve;script.onerror=reject;document.head.append(script)
  })
 }
 async function connect(make){
  const input=$('#code').value.toUpperCase().replace(/[\s-]/g,'');
  if(!make&&!valid(input)){$('#notice').textContent='Sekiz karakterli oda kodunu kontrol et.';return}
  leave();unlock();
  const token=epoch,ok=()=>epoch===token;
  mode=make?'host':'guest';phase='connecting';code=make?randomWord():input;
  $('#notice').textContent=make?'Oda kuruluyor…':'Odaya bağlanılıyor…';
  $('#host').disabled=$('#join button').disabled=true;
  const fail=msg=>{if(ok())leave(msg||'Bağlantı kurulamadı. Ağı ve oda kodunu kontrol et ya da aynı cihazda oyna.')};
  function monitor(){
    upstream.on('data',p=>{if(ok())incoming(p)});
    upstream.on('close',()=>fail('Oda kapandı veya bağlantı kesildi.'));
    upstream.on('error',()=>fail());
    watchdog=setInterval(()=>{if(ok()&&phase==='race'&&performance.now()-lastMessage>12500)fail('Oda sahibinden yanıt alınamadı.')},2250)
  }
  waiting=setTimeout(()=>fail(!make&&upstream?'Oyun bağlantısı kurulamadı. Oda sahibinin sekmesi açıkken farklı bir ağda tekrar dene.':'Oda sunucusuna ulaşılamadı. Tekrar dene veya aynı cihazda oyna.'),22000);
  try{
   if(!make){
    localBus=IskeleSekmesi(code,false,null,gold);
    if(localBus){
     const nearby=await Promise.race([localBus.answer,new Promise(r=>setTimeout(()=>r(null),370))]);
     if(!ok())return;
     if(nearby){upstream=nearby;monitor();return}
     localBus.close();localBus=null
    }
   }
   await loadPeer();if(!ok())return;
   peer=new window.Peer(make?pid(code):'iskele-p-'+randomWord()+randomWord(),{debug:0,secure:true});
   peer.on('error',e=>{
    if(!ok())return;
    if(e.type==='peer-unavailable'&&!make)return fail('Oda bulunamadı. Kodu ve oda sahibinin bağlı olduğunu kontrol et.');
    if(make&&e.type==='unavailable-id')return fail('Bu kod kullanımda. Yeniden oda kur.');
    if(phase==='connecting'||peer.destroyed)fail();
   });
   peer.on('disconnected',()=>{
    if(!ok())return;
    if(phase==='connecting')return fail();
    if(make)$('#status').textContent='Oda sunucusu ile bağlantı kesildi. Yeni katılım için odayı tekrar kur.';
   });
   peer.on('connection',c=>{if(ok()&&make)hostConnection(c,token);else c.close()});
   peer.on('open',()=>{
    if(!ok())return;
    if(make){me=0;roster=[self(0)];localBus=IskeleSekmesi(code,true,c=>hostConnection(c,token));lobby();return}
    upstream=peer.connect(pid(code),{serialization:'json',reliable:true,metadata:{gold}});
    monitor()
   });
  }catch{fail()}
 }
 $('#host').onclick=()=>connect(true);$('#join').onsubmit=e=>{e.preventDefault();connect(false)};

 const moveKeys=['KeyW','KeyS','KeyA','KeyD','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'];
 for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
  if(type==='keyup')keys.delete(e.code);
  if(phase!=='race'||!moveKeys.includes(e.code)||e.altKey||e.ctrlKey||e.metaKey)return;
  if(!$('#exit').hidden)return;
  if(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(e.code))return;
  e.preventDefault();
  if(type==='keydown')keys.add(e.code);else keys.delete(e.code);
 });
 function read(id){
  const a=mode!=='local'||id===0,b=mode!=='local'||id===1;
  const key=(m,n)=>Number((a&&keys.has(m))||(b&&keys.has(n)));
  const x=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),y=key('KeyS','ArrowDown')-key('KeyW','ArrowUp');
  return [x||sticks[id]?.[0]||0,y||sticks[id]?.[1]||0,!!(key('Space','Enter')||controls[id])]
 }
 function pad(id){
  const p=document.createElement('div');
  p.className='pad';p.style.setProperty('--team',M.colors[id]);
  p.innerHTML='<div class="stick"><i></i></div><button class="dash" aria-label="'+M.teams[id]+' hızlan">ϟ</button>';
  $('#pads').appendChild(p);
  const knob=p.firstChild,b=p.lastChild;
  function move(e){
   if(!knob.hasPointerCapture(e.pointerId))return;
   const r=knob.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2;
   const k=Math.max(r.width*.28,Math.hypot(x,y));
   sticks[id]=[x/k,y/k];knob.firstChild.style.transform='translate('+(50*x/k)+'%,'+(50*y/k)+'%)'
  }
  knob.onpointerdown=e=>{e.preventDefault();knob.setPointerCapture(e.pointerId);move(e)};
  knob.onpointermove=move;knob.onlostpointercapture=()=>{sticks[id]=null;knob.firstChild.style.transform=''};
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);controls[id]=true};
  b.onlostpointercapture=()=>controls[id]=false
 }
 function scorebar(){
  $('#score').innerHTML=roster.map(p=>'<span>'+pin(p.id)+'<span class="label">'+(p.id===me?'Sen':M.teams[p.id])+'</span><b aria-label="'+M.teams[p.id]+' altın" id="score'+p.id+'">0</b></span>').join('')
 }
 function begin(state,time){
  clearInput();phase='race';game=state;network=null;
  showStage(true);document.activeElement?.blur();draw=IskeleCiz($('canvas'));
  scorebar();$('#pads').replaceChildren();$('#pads').classList.toggle('one',mode!=='local');
  if(mode==='local'){pad(0);pad(1)}else pad(me);
  $('#tip').textContent=mode==='local'?'P1 · WASD + Boşluk   /   P2 · Oklar + Enter    •    Pembe altın 3 puan. Tramvaydan kaç!':'WASD veya oklar · Boşluk ile hızlan · Pembe altın 3 puan · Tramvaya dikkat!';
  $('#count').textContent='3';$('#count').hidden=false;$('#clock').textContent='1:00';
  previous=lastMessage=performance.now();deadline=previous+time;lastSent=0;
  frame=requestAnimationFrame(tick)
 }
 $('#begin').onclick=()=>{
  if(phase!=='room'||mode==='guest'||roster.length<2)return;
  unlock();roundId++;const g=M.create(roster);cast({t:'start',round:roundId,s:M.pack(g,63000)});begin(g,63000)
 };
 function tick(now){
  if(phase!=='race')return;
  const ms=Math.max(0,deadline-now),sec=Math.max(0,(60000-ms)/1000);
  let dt=Math.min(.2,Math.max(0,(now-previous)/1000),sec);
  previous=now;
  if(mode==='guest'){
   if(now-lastSent>=34){send(upstream,{t:'input',round:roundId,v:read(me)});lastSent=now}
   if(network){
    const alpha=Math.min(1,dt*26);
    const players=network.players.map(p=>{
     const prev=game.players.find(b=>b.id===p.id);
     if(!prev||Math.abs(p.x-prev.x)>100||Math.abs(p.y-prev.y)>100)return p;
     return {...p,x:prev.x+(p.x-prev.x)*alpha,y:prev.y+(p.y-prev.y)*alpha}
    });
    game={...network,players,tram:Math.abs(game.tram-network.tram)>100?network.tram:game.tram+(network.tram-game.tram)*alpha}
   }
  }else{
   inputs[0]=read(0);
   if(mode==='local')inputs[1]=read(1);
   else for(const id of clients.keys())if(now-downAt[id]>450)inputs[id]=[0,0,false];
   const n=Math.ceil(dt*90);
   for(let k=0;k<n;k++)M.step(game,inputs,dt/n,sec-dt+dt*(k+1)/n);
   if(mode==='host'&&now-lastSent>49){
    cast({t:'state',round:roundId,s:M.pack(game,ms)});lastSent=now
   }
  }
  for(const p of game.players){
   const badge=$('#score'+p.id);if(!badge||Number(badge.textContent)===p.score)continue;
   if(p.id===me||mode==='local')blip(p.score>Number(badge.textContent)?750:190);
   badge.textContent=p.score
  }
  const count=$('#count');
  if(ms>60000){
   const val=Math.ceil((ms-60000)/1000);
   if(count.textContent!==String(val)){count.textContent=val;blip(400)}
  }else if(!count.hidden){blip(550);count.hidden=true}
  const seconds=Math.min(60,Math.ceil(ms/1000)),clock=seconds===60?'1:00':'0:'+String(seconds).padStart(2,'0');
  if($('#clock').textContent!==clock)$('#clock').textContent=clock;
  draw(game,now/1000,me);
  if(!ms&&mode!=='guest'){
   const points=game.players.map(p=>[p.id,p.score]);cast({t:'end',round:roundId,points});
   blip(660);lobby(points);return
  }
  frame=requestAnimationFrame(tick)
 }
})();
