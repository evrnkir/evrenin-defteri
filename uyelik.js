/* Evren’in Defteri · V10 */
'use strict';
(()=>{
const C=window.EVREN_V5, $=s=>document.querySelector(s), root=$('#ed-root'), dialog=$('#ed-dlg');
if(!C)return;
const esc=x=>String(x).replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[t]);
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul'}).format(new Date());
const key='evren-profil-v5',guest={name:'Gezgin',avatar:0,listed:false};
let account=false,db=null,data,period='week',temporary=false,cache={},rankRequest=0;
const validName=x=>typeof x==='string' && /^[A-Za-zÇĞİÖŞÜçğıöşü0-9 _.-]{2,20}$/u.test(x) && x.trim()===x;
function fromDisk(){
 let raw=cache;
 try{raw=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{temporary=true}
 const a=raw.profile,profile=a&&validName(a.name)&&Number.isInteger(a.avatar)&&a.avatar>=0&&a.avatar<6?{...a,listed:false}:null;
 return {profile,log:Array.isArray(raw.log)?raw.log.filter(t=>typeof t==='string'&&/^\d{4}-\d{2}-\d{2}\|/.test(t)&&Object.hasOwn(C.tasks,t.slice(11))):[]};
}
function local(op,payload){
 const history=fromDisk(),d=day(),rows=new Set(history.log);
 if(op==='year'){
   const year=String(payload);
   return Array.from(rows).filter(t=>t.startsWith(year+'-')).map(t=>({day:t.slice(0,10),task:t.slice(11),points:C.tasks[t.slice(11)]}));
 }
 let added=0;
 if(op==='save')history.profile={...payload,listed:false};
 if(op==='earn'&&Object.hasOwn(C.tasks,payload)&&!rows.has(d+'|'+payload)){
   added=C.tasks[payload];rows.add(d+'|'+payload);
 }
 if(op==='save'||op==='earn'){
   history.log=[...rows];cache=history;
   try{localStorage.setItem(key,JSON.stringify(history))}catch{temporary=true}
 }
 const today=[],done=new Set(),days=new Set();
 let xp=0;
 for(const r of rows){const t=r.slice(11);days.add(r.slice(0,10));done.add(t);xp+=C.tasks[t];if(r.startsWith(d+'|'))today.push(t)}
 return {xp,day:d,profile:history.profile,today,added,days:[...days].sort().reverse(),done:[...done]};
}
async function connect(){
 if(C.mode==='site'){account=true;return}
 if(C.mode!=='cloud')return;
 if(!window.supabase)throw Error('auth');
 db=window.supabase.createClient(C.url,C.key,{auth:{flowType:'pkce',storageKey:'evren-uyelik-v5',detectSessionInUrl:true}});
 const {data:s,error}=await db.auth.getSession();
 if(error)throw error;
 account=!!s.session;
 db.auth.onAuthStateChange((event,session)=>{
  if((event==='SIGNED_IN'||event==='SIGNED_OUT')&&!!session!==account)location.replace('profil.html');
 });
}
async function ask(op='me',payload=null){
 if(!account){
  if(navigator.locks && (op==='save'||op==='earn'))return navigator.locks.request(key,()=>local(op,payload));
  return local(op,payload);
 }
 if(C.mode==='site'){
  const res=await fetch('/api/defter',{method:'POST',headers:{'Content-Type':'application/json','X-Defter':'5'},body:JSON.stringify({op,payload}),cache:'no-store',signal:AbortSignal.timeout(12000)});
  if(!res.ok)throw Error('site');
  return res.json();
 }
 const result=await db.rpc('defter_v5',{op,payload});
 if(result.error)throw result.error;
 return result.data;
}
const authReturn=C.mode==='cloud' && (/[?&](error|code)=/.test(location.search)||/error=/.test(location.hash));
const ready=connect().then(()=>true,()=>false);
let timer;
function notice(message){
 $('#ed-toast')?.remove();clearTimeout(timer);
 const n=document.createElement('a');
 n.id='ed-toast';n.href='profil.html';n.setAttribute('role','status');n.textContent=message;
 n.style.cssText='pointer-events:auto;display:block;position:fixed;inset:auto 50% 24px auto;translate:50% 0;width:max-content;max-width:90%;padding:13px 20px;background:#124e45;color:#fffbea;font:bold 15px/1.45 Arial,sans-serif;letter-spacing:0;border:1px solid #fffbdf70;box-shadow:0 5px 25px #082b2444;border-radius:16px;z-index:2147483640;text-align:center;text-decoration:none;cursor:pointer';
 const clue=$('#station[open] #clue');
 if(clue){n.style.cssText+=';position:static;translate:none;margin:15px 0 0';clue.append(n)}
 else (document.fullscreenElement||document.body).append(n);
 timer=setTimeout(()=>n.remove(),4700);
}
const levels=['Gezgin','Meraklı','Kaşif','Şehir rehberi','Hikâye avcısı','Defter ustası'];
const steps=[0,50,150,300,500,800];
function level(x){
 const i=x>=800?5+Math.floor((x-800)/400):steps.filter(t=>t<=x).length-1;
 return {no:i+1,name:levels[Math.min(5,i)],lo:steps[i]??800+(i-5)*400,hi:steps[i+1]??800+(i-4)*400};
}
async function earn(t){
 if(typeof t!=='string'||!Object.hasOwn(C.tasks,t))return;
 try{
  if(!await ready)throw Error();
  const s=await ask('earn',t);
  const l=level(s.xp);
  if(s.added){
   const reward=l.no>level(s.xp-s.added).no?'Seviye '+l.no+' · '+l.name:'Defterim →';
   notice('+'+s.added+' XP  ·  '+reward);
  }
  if(t.startsWith('oku/'))readStatus(s.added?'Okudun · +15 XP':'Bugünün okuma puanını aldın');
  return s;
 }catch{notice('XP kaydedilemedi · Tekrar dene');readStatus('Bağlantıyı kontrol edip yeniden dene',t)}
}
window.addEventListener('defter-xp',e=>earn(e.detail));
function readStatus(msg,retry){
 const p=$('#ed-read');if(!p)return;
 p.innerHTML='<span>'+esc(msg)+'</span>'+(retry?'<button type="button">Yeniden dene</button>':'<a href="profil.html">Defterim →</a>');
 if(retry)p.querySelector('button').onclick=()=>earn(retry);
}
const article=$('[data-reading]');
if(article){
 const t='oku/'+article.dataset.reading;
 const sign=$('.article .signature');
 let end=false,visible=0,last=performance.now();
 sign.insertAdjacentHTML('afterend','<div id="ed-read"></div>');
 function check(){const b=sign.getBoundingClientRect();if(b.top<=innerHeight&&b.bottom>=0&&!document.hidden)end=true}
 check();addEventListener('scroll',check,{passive:true});addEventListener('resize',check);
 const tick=setInterval(()=>{
  const now=performance.now();
  if(!document.hidden)visible+=Math.min(1100,now-last);
  last=now;check();
  if(visible>=15000&&end){clearInterval(tick);removeEventListener('scroll',check);removeEventListener('resize',check);earn(t)}
  else readStatus(visible<15000?'Okuma puanına '+Math.ceil((15000-visible)/1000)+' sn kaldı':'Yazının sonuna gelince +15 XP');
 },500);
}
const tease=$('#ed-tease');

const places=[['galata','Galata'],['karakoy','Karaköy'],['sirkeci','Sirkeci'],['uskudar','Üsküdar'],['kadikoy','Kadıköy']];
function tasks(s){
 const d=Math.floor(Date.parse(s.day+'T00:00Z')/86400000), posts=DEFTER.posts;
 const article=posts[d%posts.length], [id,place]=places[d%5],has=k=>s.today.includes(k);
 return [
  ['book','Günün yazısını oku',article.title,article.href,15,has('oku/'+article.id)],
  ['compass',place+' bilmecesini çöz','İstanbul’u keşfet','kesfet.html?gorev=1#'+id,20,has('damga/'+id)],
  ['gamepad','Bir tur tamamla','Altın Toplayıcı veya İskele Yarışı','oyun.html',has('oyun/iskele')?30:has('oyun/altin')?20:'20–30',has('oyun/altin')||has('oyun/iskele')]
 ];
}
const art=[
 ['Yelken','#a7d8da','<path d="M46 12v56H15Z" fill="#fff6d9"/><path d="M53 21v47h27Z" fill="#cf582d"/><path d="M11 72H87L73 86H25Z" fill="#194f50"/><path d="M0 88Q20 79 36 88T68 88T110 86V110H0" fill="#247e86"/>'],
 ['Dağ','#f6dda0','<path d="M-5 88 32 25 49 51 67 14 107 88V105H-5Z" fill="#296363"/><path d="m50 48 17-34 17 32-14-6-6 8-5-6Z" fill="#fff8e7"/><path d="M-4 92Q35 54 104 79V109H-4Z" fill="#659365"/>'],
 ['Fener','#f2c5a7','<path d="M0 81Q25 64 61 84L100 77V104H0Z" fill="#246673"/><path d="M30 87 40 32H60L70 87Z" fill="#fff5da"/><path d="M36 52H64L67 66H33Z M32 25 50 11 68 25Z" fill="#c34e32"/><path d="M36 25H64V39H36Z" fill="#233f44"/><path d="M43 27H57V36H43Z" fill="#ffce52"/>'],
 ['Vapur','#bcd6eb','<path d="M0 75H100V100H0Z" fill="#478699"/><path fill="#b8492b" d="M43 28H56V53H43Z"/><path d="M23 68V49H33V39H67V49H77V68Z" fill="#fff8e7"/><path fill="#243f4b" d="M6 67H94L78 84H22Z M29 54H72V60H29Z M42 25H57V31H42Z"/><path stroke="#fff" stroke-width="4" d="M49 18Q56 10 68 14T85 8" fill="none"/>'],
 ['Kamera','#bcc9a7','<path d="M14 33H31L38 22H63L70 33H86V77H14Z" fill="#193f3d"/><path d="M14 40H86V67H14Z" fill="#be5932"/><circle cx="50" cy="53" r="22" fill="#fff7df"/><circle cx="50" cy="53" r="17" fill="#30636c"/><circle cx="44" cy="48" r="6" fill="#a7dee2"/>'],
 ['Kırlangıç','#ffba7c','<circle cx="55" cy="50" r="32" fill="#fae8b9"/><path d="M12 21Q55 35 54 49Q69 29 95 35L65 56Q66 65 39 86L46 68 26 78 44 53Q23 47 12 21" fill="#19404a"/>']
];
function avatar(i){
 const [title,sky,drawing]=art[i]||art[0];
 return '<svg class="ed-avatar" viewBox="0 0 100 100" role="img" aria-label="'+title+'"><path d="M0 0H100V100H0Z" fill="'+sky+'"/><circle cx="28" cy="24" r="10" fill="#fff3c2"/>'+drawing+'</svg>'
}
const icon=name=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><use href="#'+name+'"/></svg>';
window.DunyaAPI={ready,ask,earn,level,avatar,day,esc,signed:()=>account,notice,mode:C.mode};
if(!root&&!tease)return;
function profile(){return data.profile||guest}
function streak(){
 let d=Date.parse(data.day+'T00:00Z'),n=0;
 if(!data.days.includes(data.day))d-=86400000;
 while(data.days.includes(new Date(d).toISOString().slice(0,10))){n++;d-=86400000}
 return n;
}
function badges(){
 const reads=data.done.filter(t=>t.startsWith('oku/')).length;
 const stops=data.done.filter(t=>t.startsWith('damga/')).length;
 return [
 ['İlk sayfa','Bir yazıyı bitir',reads,1,'book','#286d60'],
 ['Pusula','Üç farklı bilmeceyi çöz',stops,3,'compass','#b45532'],
 ['Altın peşinde','Tek kişilik bir turu bitir',+data.done.includes('oyun/altin'),1,'gamepad','#946209'],
 ['İskele ekibi','İki veya daha çok kişiyle yarış',+data.done.includes('oyun/iskele'),1,'dice','#416c9c'],
 ['Kitap kurdu','Beş farklı yazı oku',reads,5,'mark','#955877'],
 ['Bulmaca ustası','Yedi zihin oyununu bitir',data.done.filter(t=>t.startsWith('zihin/')).length,7,'dice','#884758'],
 ['Ciltçi','Yedi defteri oku',data.done.filter(t=>t.startsWith('defter/')).length,7,'book','#225e8b'],
 ['Gece kuşu','Gece sayfasını keşfet',+data.done.includes('rota/gece'),1,'moon','#564aa2'],
 ['İki kıyı','Ortak gizemi çöz',+data.done.includes('rota/ikili'),1,'compass','#277165'],
 ['Koleksiyoncu','Yedi hatırayı bul',data.done.filter(t=>t.startsWith('hatira/')).length,7,'mark','#ac5e12'],
 ['Anlatıcı','Hikâyenin sonunu bul',+data.done.includes('rota/hikaye'),1,'feather','#934535'],
 ['Boğaz turu','Beş durağın hepsini çöz',stops,5,'compass','#1a706e']
 ];
}
function stamp(b){
 const [name,desc,n,goal,symbol,color]=b,open=n>=goal;
 return '<li class="ed-badge'+(open?' earned':'')+'" style="--badge:'+color+'"><div class="ed-stamp">'+icon(symbol)+'</div><b>'+name+'</b><span>'+desc+'</span><small>'+(open?'✓ Kazanıldı':n+' / '+goal)+'</small></li>';
}
function quest([i,label,subtitle,url,xp,done]){
 return '<a class="ed-quest '+(done?'ed-done':'')+'" href="'+esc(url)+'"><span class="ed-qi">'+icon(done?'check':i)+'</span><span><b>'+label+'</b><small>'+esc(subtitle)+'</small></span><strong>'+(done?'Tamamlandı':'+'+xp+' XP')+'</strong></a>'
}

function render(){
 const p=profile(),l=level(data.xp),q=tasks(data),b=badges();
 const count=q.filter(x=>x[5]).length;
 const status=account?(C.mode==='site'?'Özel önizleme · ChatGPT hesabın':'Üye · Hesabına kaydediliyor'):(temporary?'Geçici profil · Depolama kapalı':'Misafir · Bu tarayıcıya kayıtlı');
 const action=db?(account?'<button data-do="out">Çıkış yap</button>':'<button data-do="login">Giriş yap veya kaydol</button>'):'';
 root.innerHTML=`
 <div class="ed-tools"><h1>Defterim</h1><div><span>${status}</span>${action}</div></div>
 <section class="ed-pass" aria-label="Profil kartı">
  <div class="ed-person"><button type="button" data-do="edit" aria-label="Avatarını değiştir">${avatar(p.avatar)}</button>
  <div><small>SEVİYE ${l.no} &nbsp; / &nbsp; ${l.name.toLocaleUpperCase('tr')}</small><h2>${esc(p.name)}</h2><button type="button" data-do="edit" class="ed-link">${data.profile?'Profili düzenle':'Takma ad ve avatar seç'} ↗</button></div></div>
  <div class="ed-meter"><div><b>${data.xp} XP</b><span>Seviye ${l.no+1} için ${l.hi-data.xp} XP kaldı</span></div><progress max="${l.hi-l.lo}" value="${data.xp-l.lo}" aria-label="Seviye ilerlemesi"></progress></div>
  <div class="ed-stats"><span><b>${streak()}${streak()===365?'+':''}</b> günlük seri</span><span><b>${data.done.filter(k=>k.startsWith('oku/')).length}</b> yazı</span><span><b>${data.done.filter(k=>k.startsWith('damga/')).length}/5</b> durak</span></div>
 </section>
 <div class="ed-columns">
 <section class="ed-block"><div class="ed-title"><h2>Günün görevleri</h2><span>${count}/3</span></div>
 ${q.map(quest).join('')}
 <details class="ed-rules"><summary>${count===3?'Hepsi tamam! ':''}XP nasıl kazanılır?</summary><p>Bir yazıda en az 15 saniye kalıp sonuna ulaşınca 15 XP, doğru çözdüğün her bilmeceyle 20 XP alırsın. Tek kişilik oyunu bitirmek 20 XP, İskele Yarışı’nı bitirmek 30 XP kazandırır. Menüye dönerek çıktığın tur sayılmaz.</p><p>Zihin oyunları 25 XP, defterler 10 XP, hatıralar 5 XP verir. Her yazı, durak ve oyun türü günde bir kez puan verir. Buradaki üç öneriyle sınırlı değilsin. Görevler İstanbul saatine göre gece yarısında yenilenir. Her gün en az bir kez XP alarak serini koru.</p></details>
 </section>
 <section class="ed-block"><div class="ed-title"><h2>Rozetlerim</h2><span>${b.filter(x=>x[2]>=x[3]).length}/${b.length}</span></div>
 <ul class="ed-badges">${b.map(stamp).join('')}</ul></section>
 </div>
 <a class="ed-entry" href="sandik.html">Hatıra sandığım · Yıllık özetim ve zaman kapsülüm</a><section class="ed-rank"><div class="ed-title"><h2>Liderlik tablosu</h2>
 ${account?'<div class="ed-tabs"><button data-period="week">Bu hafta</button><button data-period="month">Bu ay</button></div>':''}</div>
 <div id="ed-scores" aria-live="polite"></div></section>
 <p class="ed-foot">${account?'Takma adın, avatarın ve dönem puanın yalnızca izin verirsen sıralamada görünür. Kayıtlı yazılar, harita damgaları ve oyun envanteri bu tarayıcıda kalır.':'Misafir ilerlemen yalnızca bu tarayıcıda saklanır. Tarayıcı verilerini silersen puanların da silinir. Üye ve misafir puanları ayrı tutulur.'}</p>`;
 root.setAttribute('aria-busy','false');ranks();
}
async function ranks(){
 const list=$('#ed-scores'),token=++rankRequest;
 if(!account){
  list.innerHTML=db?'<p>Haftalık ve aylık sıralamayı görmek için <button class="ed-link" data-do="login">giriş yap</button>.</p>':'<p>Misafir modundasın. Üyelik açıldığında haftalık ve aylık sıralamaya katılabilirsin.</p>';return;
 }
 root.querySelectorAll('[data-period]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.period===period)));
 list.textContent='Puanlar yükleniyor…';
 try{
  const rows=await ask('rank',period);if(token!==rankRequest)return;
  const start=period==='week'?'Pazartesiden bu yana':'Ayın başından bu yana';
  const info=profile().listed?'Sıralamaya katılıyorsun.':'Profilin gizli. <button data-do="edit" class="ed-link">Görünürlüğü düzenle</button>';
  list.innerHTML='<p>'+start+' kazanılan XP · İlk 20. '+info+'</p>'+(rows.length?'<ol>'+rows.map((r,i)=>'<li><span>'+(i+1)+'</span>'+avatar(r.avatar)+'<b>'+esc(r.name)+(r.self?' (sen)':'')+'</b><strong>'+Number(r.xp)+' XP</strong></li>').join('')+'</ol>':'<p>Bu dönemde henüz sıralamaya katılan kimse yok.</p>');
 }catch{if(token===rankRequest)list.innerHTML='<p>Sıralama alınamadı. <button class="ed-link" data-do="retry">Tekrar dene</button></p>'}
}
function openDialog(title,content){
 dialog.innerHTML='<div class="ed-title"><h2 id="ed-title">'+title+'</h2><button data-do="close" class="round" aria-label="Kapat">'+icon('close')+'</button></div>'+content;
 dialog.showModal();
}
function edit(){
 const p=profile();
 openDialog('Profilini düzenle',`<form id="ed-form"><label for="ed-name">Takma ad</label>
 <input id="ed-name" name="nickname" type="text" minlength="2" maxlength="20" required autocomplete="off" value="${esc(p.name)}">
 <small>2–20 karakter. Herkesin görebileceği bir takma ad seç.</small>
 <fieldset><legend>Avatar</legend><div>${art.map(([title],i)=>'<label title="'+title+'"><input type="radio" name="avatar" value="'+i+'" '+(i===p.avatar?'checked':'')+'>'+avatar(i)+'</label>').join('')}</div></fieldset>
 ${account?'<label class="ed-check"><input type="checkbox" name="listed" '+(p.listed?'checked':'')+'><span>Sıralamaya katılıyorum. Üyeler takma adımı, avatarımı ve puanlarımı görebilir.</span></label>':'<p>Misafir profilin bu cihazda kalır.</p>'}
 <p role="alert"></p><button class="button" type="submit">Değişiklikleri kaydet</button></form>`);
 const form=$('#ed-form');$('#ed-name').focus();
 form.onsubmit=async e=>{
  e.preventDefault();
  const name=form.nickname.value.trim().normalize('NFC'),error=form.querySelector('[role=alert]'),btn=form.querySelector('button');
  if(!validName(name)){error.textContent='Türkçe veya İngilizce harf, sayı, boşluk, nokta, tire ve alt çizgi kullanabilirsin.';return}
  btn.disabled=true;
  try{
   data=await ask('save',{name,avatar:Number(form.avatar.value),listed:!!form.listed?.checked});
   dialog.close();render();notice(temporary?'Depolama kapalı. Profilin bu sayfa kapanana kadar geçerli.':'Profilin güncellendi');
  }catch{error.textContent='Kaydedilemedi. Bağlantını kontrol edip tekrar dene.'}finally{btn.disabled=false}
 }
}
function login(){
 if(!db||account)return;
 openDialog('Defterine giriş yap',`<div id="ed-login"><p>İlk girişinde hesabın açılır. Misafir puanların bu tarayıcıda kalır.</p><details><summary>Hesabımda neler saklanır?</summary><p>Giriş yaptığında hesap kimliğin, profil seçimlerin, tarihli görevlerin, oyların, son etkinlik zamanın, mesajların ve bildirimlerin sitedeki üyelik hizmetinde saklanır. Son 90 saniyede etkin üyelerin toplamı Meydan’da görünür. Profilini gizli tutarsan mesajların diğer üyelere Okur adıyla görünür. Paylaştığın mesajları silebilir ve oylarını geri çekebilirsin. Zaman kapsülün ve gitar kaydın yalnızca bu tarayıcıda kalır.</p></details>
 ${C.github?'<button class="button" id="ed-gh">GitHub ile devam et</button>':''}
 ${C.eposta?'<form><label for="ed-mail">E-posta adresin</label><input type="email" required autocomplete="email" id="ed-mail" placeholder="ornek@adres.com"><button class="button" type="submit">Giriş bağlantısı gönder</button></form>':''}
 <p role="status"></p></div>`);
 const redirectTo=new URL('profil.html',location.href).href,warning=$('#ed-login [role=status]');
 if(C.github)$('#ed-gh').onclick=async()=>{
  const {error}=await db.auth.signInWithOAuth({provider:'github',options:{redirectTo}});
  if(error)warning.textContent='GitHub bağlantısı açılamadı. Lütfen tekrar dene.';
 };
 if(C.eposta)$('#ed-login form').onsubmit=async e=>{
  e.preventDefault();
  const btn=e.target.querySelector('button');btn.disabled=true;
  try{
   const {error}=await db.auth.signInWithOtp({email:$('#ed-mail').value.trim(),options:{emailRedirectTo:redirectTo}});
   if(error)throw error;
   warning.textContent='Giriş bağlantısı için gelen kutunu ve spam klasörünü kontrol et. Bağlantıyı bu tarayıcıda aç.';
   setTimeout(()=>btn.disabled=false,60000);
  }catch{warning.textContent='Bağlantı gönderilemedi. Adresini kontrol et ve biraz sonra tekrar dene.';btn.disabled=false}
 };
}
if(root){
 root.parentElement.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.period){period=b.dataset.period;return ranks()}
  switch(b.dataset.do){
   case 'close':dialog.close();break;
   case 'edit':edit();break;
   case 'login':login();break;
   case 'out':
    b.disabled=true;
    try{const {error}=await db.auth.signOut({scope:'local'});if(error)throw error;location.replace('profil.html')}catch{b.disabled=false;notice('Çıkış yapılamadı. Tekrar dene.')}break;
   case 'retry':ranks();break;
   case 'reload':location.reload();break;
  }
 });
}
async function refresh(){
 try{
  if(!await ready)throw Error();
  data=await ask();
  if(tease)tease.textContent=level(data.xp).name+' · '+data.xp+' XP · Bugün '+tasks(data).filter(q=>q[5]).length+'/3 görev';
  if(root&&!dialog.open){
    render();
    if(authReturn && !account && !document.getElementById('ed-warning')){
      root.querySelector('.ed-tools').insertAdjacentHTML('afterend','<p id="ed-warning" role="alert">Giriş tamamlanamadı. Yeni bir bağlantı iste ve aynı tarayıcıda aç.</p>');
    }
  }
 }catch{
  if(root){root.setAttribute('aria-busy','false');root.innerHTML='<h1>Defterim</h1><p>Profiline ulaşılamadı. Oturumunu ve bağlantını kontrol et.</p><button class="button" data-do="reload">Yeniden dene</button>'}
 }
}
refresh();
addEventListener('pageshow',e=>{if(e.persisted)refresh()});
addEventListener('storage',e=>{if(e.key===key&&!account)refresh()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&account&&!dialog?.open)refresh()});
if(root&&location.hash==='#giris')ready.then(()=>{if(db&&!account)login()});
if(root)setInterval(()=>{if(!document.hidden&&data&&data.day!==day()&&!dialog.open)refresh()},60000);
})();
