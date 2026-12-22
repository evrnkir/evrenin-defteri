/* Evren’in Defteri · V10 */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const A=window.DunyaAPI,{esc,day,earn,notice}=A;
const main=$('#d-stage'),page=main?.dataset.page,dlg=$('#pencere'),today=day(),N=Date.parse(today)/86400000,week=N-(N+3)%7;
const hour=()=>Number(new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',hourCycle:'h23'}).format(new Date()));
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('ed10-'+k))??d}catch{return d}};
function put(k,v){try{localStorage.setItem('ed10-'+k,JSON.stringify(v));return true}catch{notice('Tarayıcı kaydı kapalı.');return false}}
const pick=a=>a[Math.floor(Math.random()*a.length)];
const toDay=n=>new Date(n*86400000).toISOString().slice(0,10);
const img=n=>'assets/img/'+n+'.webp';
const ic=i=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><use href="#${i}"/></svg>`;
const button=(label,fn,cls='d-btn')=>{let b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=fn;return b};
const head=(k,title,desc)=>`<div class="d-intro"><span class="d-over">${k}</span><h1>${title}</h1><p>${desc}</p></div>`;
let cleanup;
function modal(title,html){
 if(cleanup)cleanup();cleanup=null;
 dlg.innerHTML=`<div class="d-row"><h2 id="p-baslik">${esc(title)}</h2><button class="round" aria-label="Kapat" id="d-close">${ic('close')}</button></div>${html}`;
 $('#d-close').onclick=()=>dlg.close();if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
dlg.addEventListener('close',()=>{cleanup?.();cleanup=null});
dlg.addEventListener('click',e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
function route(title,items){return `<div class="d-way"><b>${title}</b>${items.map(([href,label])=>`<a href="${href}.html">${label}</a>`).join('')}</div>`}
const pages=[['oda','Odam','book'],['zihin','Zihin Atölyesi','dice'],['defterler','Yedi Defter','mark'],['kesfet','İstanbul','compass'],['meydan','Meydan','grid'],['hikaye','Kayıp Bilet','feather'],['sandik','Sandık','clock']];
const bar=`<nav class="d-nav" aria-label="Defterin bölümleri">${pages.map(([name,title,i])=>`<a href="${name}.html" ${document.body.classList.contains(name)?'aria-current="page"':''}>${ic(i)}${title}</a>`).join('')}</nav>`;
if(main||$('.atlas')||$('#ed-root')||document.body.classList.contains('oyun'))$('#icerik').insertAdjacentHTML('afterbegin',bar);
if($('#d-home'))$('#d-home').innerHTML=`<div class="d-trip">${[['zihin','satranc','Zihin Atölyesi','Yedi oyun'],['defterler','defter','Yedi Defter','Bir sayfa aç'],['meydan','gitar','Meydan','Günün sorusu'],['hikaye','gemi','Kayıp Bilet','Sonu sen seç']].map(([l,k,t,s])=>`<a href="${l}.html"><img src="${img(k)}" alt=""><span><small>${s}</small>${t}</span></a>`).join('')}</div>`;
const symbols=['Yelken','Anahtar','Tüy','Pusula','Bilet','Kartpostal','Kupa'];
const hints=['Odanın eşiğinde','Bir gece saklı bir kapıda','Yedi Defter’in sonunda','Boğaz’da bir ara sokakta','Hikâyenin son satırında','Ziyaretçi defterinin altında','Bir zihin oyununu kazanınca'];
function collectible(i,target){
 if(!target)return;
 let b=button('✧ '+symbols[i],async()=>{b.disabled=true;const res=await earn('hatira/'+i);if(!res){b.disabled=false;return}b.textContent='✓ '+symbols[i]+' · Sandıkta';b.onclick=()=>location.href='sandik.html';b.disabled=false},'d-find');
 b.title='Hatırayı topla';target.append(b)
}
let taps=0,reset;
$('.header .brand')?.addEventListener('click',e=>{
 if(!document.body.classList.contains('index'))return;
 e.preventDefault();clearTimeout(reset);taps++;reset=setTimeout(()=>taps=0,4500);
 if(taps===4)notice('Kapıyı açmak için üç dokunuş daha…');
 if(taps>=7){taps=0;hiddenRoom()}
});
function hiddenRoom(){
 modal('Çatı katı',`<div class="d-secret"><span class="d-over">KİLİT AÇILDI</span><h3>Deniz fenerinin ışığı</h3><p>Dolabın arkasında küçük bir telgraf var. Kapağında üç çizgi kazılı. Soldan sağa kısa, uzun, kısa bir ışık gönder.</p><div id="mors" class="d-line"></div><p id="morsout" role="status"></p></div>`);
 let code='';for(const [v,l] of [['·','Kısa'],['–','Uzun']])$('#mors').append(button(l,()=>{code+=v;$('#morsout').textContent=code;if(code.length===3){if(code==='·–·'){$('#mors').replaceChildren();$('#morsout').textContent='Karşı kıyıdan bir yanıt geldi. Anahtar senin.';collectible(1,$('#mors'))}else{$('#morsout').textContent+=' · Bir daha dene.';code=''}}}));
}
function night(){
 if(hour()>4)return modal('Gece defteri','<p>Bu sayfa İstanbul saatiyle 00.00–04.59 arasında açılır.</p>');
 modal('Gece defteri',`<div class="d-secret"><span class="d-over">00.00 — 04.59</span><h3>${['Son sefer','Bekçi','Bir pencere'][N%3]}</h3><p>${['Vapurun arkasından suyu bir süre daha aydınlatıyor şehir. Gidenin bıraktığı ışığı, kalanın taşıması gerekiyor.','Sokak lambasının altında iki gölge var. Biri benim. Diğeri, gün boyu söyleyemediğim cümlenin gölgesi.','Karşı kıyıdaki tek ışığı saydım. Biri uyuyamamış. Ben henüz uyumadım. Bir arada olmamız için bazen bu kadar az şey gerekiyor.'][N%3]}</p></div>`);earn('rota/gece')
}
function capsules(){return get('mektup',[]).filter(x=>x&&typeof x.date==='string'&&typeof x.text==='string')}
const due=capsules().filter(x=>x.date<=today).length;
if(due&&!document.body.classList.contains('sandik'))$('#icerik').insertAdjacentHTML('afterbegin',`<a class="d-due" href="sandik.html#mektup">${due} zaman kapsülünü açabilirsin</a>`);
async function chest(){
 main.innerHTML=head('KİŞİSEL ARŞİV','Hatıra sandığı','Şehrin ve defterlerin arasında yedi küçük nesne saklı. Her birinin altında bir ipucu var.')+`<div id="treasure" class="d-items"></div><div class="d-grid"><section class="d-panel"><div class="d-row"><h2>Yılın özeti</h2><select id="year" aria-label="Özet yılı">${Array.from({length:Math.max(1,+today.slice(0,4)-2025)},(_,i)=>'<option>'+ (+today.slice(0,4)-i)+'</option>').join('')}</select></div><div id="yearly"></div><a class="d-link" href="profil.html">Rozetlerim</a></section>
 <section class="d-panel"><h2>Gece defteri</h2><p>İstanbul’da gün dönünce yeni bir sayfa belirir. Sabah beşte yeniden kapanır.</p><button id="night" class="d-btn">${hour()<=4?'Sayfayı oku':'Saatini gör'}</button><p class="d-sub">Bir de ana sayfadaki dağ simgesine art arda yedi kez dokunmayı dene.</p></section></div>
 <section id="mektup" class="d-panel"><h2>Gelecekteki bana</h2><p>Bu cihazda bir mektup bırak. Tarihi geldiğinde siteyi açınca bir bildirim görürsün. Takvim hatırlatıcısı içerik taşımaz.</p><form id="capsule"><textarea aria-label="Geleceğe mektup" placeholder="Bugünden hatırlamak istediğim…" required maxlength="2000"></textarea><div class="d-line"><input type="date" required aria-label="Açılış tarihi" min="${toDay(N+1)}" value="${toDay(N+30)}"><button class="d-btn">Kapsülü kapat</button></div></form><p class="d-sub">Bu tarayıcıya kaydedilir. Şifrelenmez. Ortak bir cihazda özel bilgilerini yazma. Tarayıcı verilerini silersen mektupların da silinir.</p><div id="letters"></div></section>`;
 $('#night').onclick=night;
 function letters(){
 const box=$('#letters');box.replaceChildren();capsules().forEach((x,i)=>{
 const r=document.createElement('div');r.className='d-letter';r.innerHTML='<b>'+esc(x.date.split('-').reverse().join('.'))+'</b> ';
 if(x.date<=today)r.append(button('Mektubu aç',()=>modal('Geçmişten bir mektup','<p class="d-plain">'+esc(x.text)+'</p>')));
 else r.append(button('Takvime ekle',()=>{const a=document.createElement('a');a.download='hatirlatici.ics';const file=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Evren//Defter//TR','BEGIN:VEVENT','UID:'+x.id+'@evrenin-defteri','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d{3}/g,''),'DTSTART;VALUE=DATE:'+x.date.replaceAll('-',''),'SUMMARY:Zaman kapsülünü aç','URL:'+new URL('sandik.html#mektup',location.href).href,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Zaman kapsülü','TRIGGER:PT9H','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');a.href=URL.createObjectURL(new Blob([file],{type:'text/calendar'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)},'d-link'));
 r.append(button('Sil',()=>{if(confirm('Bu mektup silinsin mi?')&&put('mektup',capsules().filter((_,j)=>j!==i)))letters()},'d-link'));box.append(r)
 })}
 letters();$('#capsule').onsubmit=e=>{e.preventDefault();let text=$('textarea',e.target).value.trim(),date=$('input',e.target).value;if(!text||date<=day())return;if(put('mektup',[...capsules(),{id:Date.now(),date,text}])){e.target.reset();letters();notice('Kapsül kapandı.')}};
 async function summary(){
  let y=$('#year').value;
  try{
   let rows=await A.ask('year',y);if($('#year').value!==y)return;
   const n=prefix=>rows.filter(r=>r.task.startsWith(prefix)).length;
   let counts=[[rows.reduce((t,r)=>t+r.points,0),'XP'],[new Set(rows.map(r=>r.day)).size,'aktif gün'],[n('oku/'),'okuma'],[n('oyun/')+n('zihin/'),'puanlı tur']];
   $('#yearly').innerHTML=`<div class="d-counts">${counts.map(([v,l])=>'<span><b>'+v+'</b>'+l+'</span>').join('')}</div><p class="d-sub">Her içerik veya oyun için günün ilk puanlı tamamlaması sayılır.</p>`
  }catch{$('#yearly').textContent='Yıllık özet için bağlantını ve V10 kurulumunu kontrol et.'}
 }
 if(!await A.ready)return;
 $('#year').onchange=summary;summary();
 try{let s=await A.ask();$('#treasure').innerHTML=symbols.map((t,i)=>`<a href="${['oda','index','defterler','kesfet','hikaye','meydan','zihin'][i]}.html" class="${s.done.includes('hatira/'+i)?'got':''}"><b>${['◭','⚿','✎','✥','▥','✉','♜'][i]}</b><strong>${t}</strong><small>${s.done.includes('hatira/'+i)?'Koleksiyonda':hints[i]}</small></a>`).join('')}catch{$('#treasure').textContent='Koleksiyon yüklenemedi.'}
}
const finishQuest=(name,info)=>{modal(name,`<p>${esc(info)}</p><div class="d-line" id="result"></div>`);collectible(6,$('#result'));$('#result').append(button('Yeni oyun seç',()=>{dlg.close();location.hash='';location.reload()}))};
window.ED={$,A,main,head,ic,modal,button,collectible,N,day,earn,finishQuest,notice,esc,dlg,put,get,route};


const books=[
 ['Tarih','Bir rıhtımın hafızası','gemi','#973f32',['Aynı kıyıya ait eski bir kartpostal ve yeni bir fotoğraf yan yana. Önce taş döşemeye bak. Yük arabasının geçeceği kadar geniş o yol, bugünkü masaların tam altından geçiyor.','Fotoğraflardan biri sabah çekilmiş, diğeri akşam. İlkinde çalışanları, ikincisinde gezenleri görüyorsun. İki kareden yola çıkıp bütün bir şehrin değiştiğine karar verebilir misin?','Arşivine bir sokak seç. Aynı noktadan, aynı saatte, birer yıl arayla fotoğraf çek. Değişmemiş gibi duran üç ayrıntıyı not et.'],'bir-konteynerin-yolculugu'],
 ['Bilim','Sesin izi','veri','#1c6578',['Bir lastiği boş bir kutunun etrafına geçir ve hafifçe çekip bırak. Lastik bir süre titreşir. Havadaki basınç değişimleri kulağına ulaşır.','Aynı lastiğin titreşen bölümünü kısalt. Gerginliği aynı kalırsa ses tizleşir. Bir gitarın perdesine bastığında da telin titreşen kısmını kısaltırsın.','Deneyi kaydet. Bu kez kutuyu değiştir, lastiğin uzunluğunu sabit tut. Sesin yüksekliği ile tınısını ayrı ayrı tarif etmeyi dene.'],'ilk-veri-sorum'],
 ['Felsefe','Bir sandalye daha','felsefe','#604d7c',['Bir bankta son boş yer bana ait. Çantamı yanıma koydum. Sonra çantama bakıp düşündüm. Bir boşluğu ne zaman kendime ayırmış oluyorum?','Birinin izin istemesini beklediğim o kısa süreyi düşün. Boş bir yere oturmak için neden benden bir kelime beklesin? Çantayı yere indirdim.','Bugün bir alışkanlığını seç. Onun herkes için geçerli olduğu bir günü gözünde canlandır. Ortaya çıkan şehirde yaşamak ister miydin?'],'diyojen-bugun-yasasaydi'],
 ['Düşünce günlüğü','Beklemek üzerine','defter','#326248',['Vapuru kaçırınca on iki dakikam oldu. Saatin üzerine basıp ileri atlayabilsem yapardım. Sonra fark ettim, ne zamandır cep telefonuma bakmadan on iki dakika geçirmemiştim.','Dakikaları biriktirme isteğimi not ettim. Hepsini bir şişeye doldursam, akşam kapağını açtığımda içinden nasıl bir hayat çıkardı?','Bugünün en sessiz beş dakikasını yaz. Üç cümleden birinde yalnızca gördüklerini anlat.'],'yedi-defter'],
 ['English journal','A sound I took home','gitar','#955825',['At the ferry terminal, a boy was tapping a rhythm on his ticket. His father was reading. Every time the boy stopped, the man turned a page.','On the boat I caught myself tapping the same rhythm against the window. I had borrowed a sound without asking. I wondered how far it would travel.','Write three lines about a sound you heard today. Try starting with “I almost missed it because…”'],'iki-akor-arasinda'],
 ['Hikâye','Yanlış peron','tiyatro','#923c60',['Saatçi, vitrindeki saatlerin her birini bir dakika geriye aldı. Dükkânın önünden geçen tren ilk kez onun için yavaşladı.','Kondüktör camı açtı. “Bir dakika daha verirseniz bu sefer yetişir,” dedi. Peronun ucunda küçük bir çocuk kırmızı bir zarfla koşuyordu.','Saatçi kendi kolundaki saati çıkardı. Akrebi geri çevirirken zarfın arkasındaki o eski adresi gördü. Yirmi yıldır boş duran evlerine yazılmıştı.'],'sahnede-sessizlik'],
 ['Şiir','Akşam provası','fotograf','#3e546f',['Kıyıya bir sandalye çektim\nDenizin eteği ıslandı\nBir martı usulca bıraktı\nGöğün düğmesini masama','Şehir cebinden çıkardı\nBuruşuk bir akşamı\nVapur düdüğüyle düzeltti\nÜtüsüz yakasını','Ve ben eve dönerken\nAvucumda tek bir pul\nHangi mektuba yapıştırsam\nAdresi İstanbul'],'ayni-sokak-uc-kare']
];
function journals(){
 main.innerHTML=head('KİTAPLIK','Yedi Defter','Bir cilt seç. Sayfaları düğmelerle veya klavyenin yön tuşlarıyla çevir.')+'<div class="d-spines"></div><div id="folio"></div><div class="d-line" id="book-end"></div>';
 const row=$('.d-spines');let active=0,n=0,book;
 function draw(delta=1){
  const [label,title,pic,c,body,post]=book;
  $('#folio').innerHTML=`<article class="d-book" style="--cover:${c}"><div class="d-left"><small>${esc(label)}</small><h2>${title}</h2><img alt="" src="${img(pic)}"></div><div class="d-page ${delta<0?'d-rev':''}"><span class="d-over">${n===body.length-1?'SON SAYFA':'SAYFA 0'+(n+1)}</span><p lang="${active===4?'en':'tr'}">${esc(body[n])}</p>${n===2?`<a class="d-link" href="yazi-${post}.html">İlgili yazıya git</a>`:''}<div class="d-row"><button id="prev" ${n?'':'disabled'} aria-label="Önceki sayfa">Önceki</button><small>${n+1} / 3</small><button id="next">${n===2?'Bitir ✓':'Sonraki'}</button></div></div></article>`;
  $('#prev').onclick=()=>{if(n){n--;draw(-1)}};$('#next').onclick=async()=>{
   if(n<2){n++;draw();return}
   const ix=active;$('#next').disabled=true;const s=await earn('defter/'+ix);if(ix!==active||n!==2)return;
   if(!s){$('#next').disabled=false;return}
   $('#next').textContent='Okundu ✓';row.children[ix].classList.add('d-ok');let b=$('#book-end');b.replaceChildren();b.append(button('Sonraki defteri aç',()=>select((ix+1)%7)));if(s.done.filter(t=>t.startsWith('defter/')).length===7)collectible(2,b);
  }
 }
 function select(i){active=i;book=books[i];n=0;$('#book-end').replaceChildren();Array.from(row.children).forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));draw();history.replaceState(null,'','#'+(i+1))}
 books.forEach(([l,,,c],i)=>{let b=button(l,()=>select(i),'');b.style.setProperty('--cover',c);row.append(b)});
 const k=Number(location.hash.slice(1))-1;select(books[k]?k:0);
 document.addEventListener('keydown',e=>{if($('dialog[open]')||e.target.matches('input,textarea'))return;if(e.key==='ArrowLeft')$('#prev').click();if(e.key==='ArrowRight')$('#next').click()});
}
function story(){
 const paths=[
 ['İskelede','Son vapur kalkmak üzere. Cebinde dünün tarihini taşıyan, hâlâ sıcak bir bilet var. Gişedeki kadın seni tanıyor. “Yine mi aynı gece?” diyor.','gemi',['Bileti göster',1],['Vapura koş',2]],
 ['Gişenin ardında','Kadın iki çekmece açıyor. Birinde eski bir fotoğraf, diğerinde üzerinde Kadıköy yazan minik bir anahtar. “Yalnızca birini geri götürebilirsin.”','fotograf',['Fotoğrafı al',3],['Anahtarı seç',4]],
 ['Üst güverte','Bir müzisyen yalnızca üç nota çalıyor. Merdivenlerden bir çocuk sesleniyor. Elindeki defterden senin adını okuyor.','gitar',['Melodiyi tamamla',5],['Çocuğu takip et',6]],
 ['Kayıp kare','Fotoğraftaki yolcu elini sana uzatıyor. Bir an için fotoğrafın içinde duruyorsun. Şimdi şehir her akşam pencerenin önünden geçiyor.','fotograf'],
 ['Sessiz sahne','Anahtarla eski bir tiyatronun kapısını açtın. İçerisi boş. Sahnenin ortasında yepyeni bir bilet var. Üzerinde yarının tarihi yazıyor.','tiyatro'],
 ['Dördüncü nota','Şehir duyduğu son notayla uyandı. Saatler ilerledi, dün yerini bugüne bıraktı. Cebinde küçük bir pena kaldı.','gitar'],
 ['İkinci yazar','Defterin ilk sayfasında çocuğun yazısı var, son sayfasında seninki. Aradaki boşluğa birlikte yeni bir şehir çizdiniz.','defter']];
 let seen=get('sonlar',[]);if(!Array.isArray(seen))seen=[];
 function go(i){
 const [title,txt,pic,...ways]=paths[i];
 if(!ways.length){seen=[...new Set([...seen,i])];put('sonlar',seen);earn('rota/hikaye')}
 main.innerHTML=head('ETKİLEŞİMLİ HİKÂYE','Kayıp Bilet','Bu tarayıcıda keşfettiğin sonlar · '+seen.length+'/4')+`<article class="d-story"><img src="${img(pic)}" alt=""><div><span class="d-over">${ways.length?'İSTANBUL • 23.47':'SON • 0'+(i-2)}</span><h2>${title}</h2><p>${txt}</p><div class="d-line" id="paths"></div></div></article>`;
 for(const [t,j] of ways)$('#paths').append(button(t,()=>go(j)));
 if(!ways.length){$('#paths').append(button('Baştan başla',()=>go(0)));collectible(4,$('#paths'))}
 }
 go(0)
}


function city(){
 const map=$('#chart'),dock=$('.atlas'),motions=matchMedia('(prefers-reduced-motion: reduce)').matches;
 map.insertAdjacentHTML('beforebegin',`<div class="d-weather d-line"><b id="localtime"></b><select id="sky" aria-label="Saat"><option value="auto">İstanbul saati</option><option value="day">Gündüz</option><option value="dusk">Gün batımı</option><option value="night">Gece</option></select><select id="weather" aria-label="Hava efekti"><option value="clear">Açık hava</option><option value="rain">Yağmur</option><option value="snow">Kar</option></select><button class="d-link" id="sound">Şehir sesini aç</button><button class="d-link" id="motion"></button></div>`);
 const canv=document.createElement('canvas');canv.className='d-layer';map.insertBefore(canv,$('#pins'));const c=canv.getContext('2d');
 let paused=motions,style,weather,sound,noise,ambient,fx=0;
 function resize(){canv.width=Math.min(1900,map.clientWidth*1.6);canv.height=Math.max(1,canv.width*map.clientHeight/map.clientWidth)}
 new ResizeObserver(resize).observe(map);resize();
 function climate(){
  style=$('#sky').value;const h=hour();
  if(style==='auto')style=h<6||h>=20?'night':h===6||h>=17?'dusk':'day';
  map.dataset.sky=style;weather=$('#weather').value;
  $('#localtime').textContent='İstanbul · '+new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'}).format(new Date());
  $('#motion').textContent=paused?'Hareketi aç':'Hareketi durdur';
  if(noise)noise.gain.value=weather==='rain'?.09:.031;frame(0,true)
 }
 $('#motion').onclick=()=>{paused=!paused;climate()};$('#weather').onchange=$('#sky').onchange=climate;
 function cry(){
 if(!sound)return;
 const t=sound.currentTime,a=sound.createOscillator(),g=sound.createGain();a.connect(g);g.connect(sound.destination);
 const gull=Math.random()>.5;
 a.frequency.setValueAtTime(gull?900:165,t);a.frequency.linearRampToValueAtTime(gull?1750:169,t+.13);a.frequency.exponentialRampToValueAtTime(gull?800:157,t+.76);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gull?.015:.044,t+.13);g.gain.exponentialRampToValueAtTime(.0001,t+(gull?.65:1.5));a.start();a.stop(t+1.6)
 }
 function quiet(){clearInterval(ambient);sound?.close();sound=noise=null;$('#sound').textContent='Şehir sesini aç'}
 $('#sound').onclick=()=>{
  if(sound)return quiet();
  try{
   const a=sound=new(window.AudioContext||window.webkitAudioContext)();a.resume();const b=a.createBuffer(1,a.sampleRate*4,a.sampleRate),buf=b.getChannelData(0);let v=0;
   for(let i=0;i<buf.length;i++){v=v*.86+.14*(Math.random()*2-1);buf[i]=v+.26*(Math.random()-.5)}
   noise=a.createGain();noise.gain.value=weather==='rain'?.09:.031;noise.connect(a.destination);
   const s=a.createBufferSource();s.buffer=b;s.loop=true;s.connect(noise);s.start();cry();ambient=setInterval(cry,7900);$('#sound').textContent='Sesi kapat'
  }catch{quiet();notice('Ses bu cihazda açılamadı.')}
 };
 const snow=Array.from({length:205},()=>[Math.random()*1000,Math.random()*562,Math.random()+.5]);
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function frame(ms,manual=false){
 if(!manual){requestAnimationFrame(frame);if(paused||document.hidden||ms-fx<40)return;fx=ms}
 c.setTransform(canv.width/1000,0,0,canv.height/562,0,0);c.clearRect(0,0,1000,562);
 const t=(manual?fx:ms)/1000;
 if(style!=='day'){let g=c.createLinearGradient(0,0,300,590);g.addColorStop(0,style==='night'?'#0718368c':'#ef6c2e66');g.addColorStop(1,style==='night'?'#12163950':'#78262837');rect(0,0,1000,562,g)}
 if(style==='night')for(let i=0;i<54;i++){rect(27+i*13%244,62+i*67%380,4,2,'#ffd46d');rect(790+i*49%205,53+i*77%419,4,2,'#ffe5a2')}
 for(let i=0;i<2;i++){
  const f=.5+.5*Math.sin(t*.19+i*3.14);c.save();c.translate(425+195*f,45+447*f);c.rotate(1.06);c.scale(Math.cos(t*.19+i*3.14)>0?1:-1,1);
  c.fillStyle='#f7fcffa6';c.beginPath();c.moveTo(-26,0);c.lineTo(-80,13);c.lineTo(-64,0);c.lineTo(-80,-13);c.fill();
  rect(-25,-8,44,16,'#fff3d5');rect(-21,-7,34,14,'#693c29');rect(-13,-5,20,10,'#faf5ce');rect(-5,-3,7,6,'#ad3a20');c.fillStyle='#fdf3cd';c.beginPath();c.moveTo(19,-8);c.lineTo(30,0);c.lineTo(19,8);c.fill();c.restore()
 }
 c.save();const a=Math.sin(.23*t);c.translate(100+53*a,230+122*a);c.rotate(1.17);rect(-26,-10,52,20,'#572d21');rect(-24,-8,48,16,'#c73925');rect(-20,-6,40,12,'#ffdea4');for(let k=0;k<4;k++)rect(-18+k*10,-4,6,8,'#604335');c.restore();
 if(weather!=='clear')for(const [x,y,s] of snow){
  if(weather==='snow'){c.fillStyle='#fffdf9d6';c.beginPath();c.arc(x+8*Math.sin(t+s*4),(y+t*34*s)%565,2*s,0,2*Math.PI);c.fill()}
  else{const xx=(x+1000-t*50*s%1000)%1000,yy=(y+t*367*s)%582;c.beginPath();c.strokeStyle='#e5f5ffab';c.lineWidth=1.25;c.moveTo(xx,yy);c.lineTo(xx-3,yy+12*s);c.stroke()}
 }
 }
 climate();requestAnimationFrame(frame);setInterval(climate,30000);
 const routes=[
 ['Sahafın zarfı','Zarfın şifresi, 2’den başlayıp her seferinde iki katına çıkan dizinin beşinci sayısı.','32','Eski sahafın kapısında, karşı kıyıdaki bir okurun yolladığı yedi sayfa bekliyor.'],
 ['Saatçi yokuşu','Saat 17.40. Bir sonraki tramvay 18.15’te. Kaç dakika bekleyeceksin?','35','Yokuşun sonundaki saatçinin dükkânı açıldı. İçerideki bütün saatler senin gelişini gösteriyor.'],
 ['Yitik pasaj','Üç dükkânın her birinin iki penceresi, her pencerede üç saksı var. Kaç saksı?','18','Sardunyaların arasına saklanmış bir kartpostal buldun. Arkasında Galata’nın bir krokisi var.'],
 ['Kırmızı fener','Fener 4 saniyede bir yanıyor. İlk yanış 0. saniyede. 40. saniye dahil kaç kez yanar?','11','Kıyıdaki balıkçı teknesi seni gördü. Bir düdük sesiyle bütün sokak uyandı.'],
 ['Köprü altı','İki vapur aynı anda kalkıyor. Biri 6, öteki 9 dakikada bir kalkıyor. Kaç dakika sonra yeniden birlikte kalkarlar?','18','Köprünün gölgesinde eski bir kaptanın seyir defterini buldun.'],
 ['Fotoğrafçılar çıkmazı','24 karelik filmin dörtte biri ışık aldı. İki kare de boş. Kaç sağlam fotoğraf var?','16','Fotoğrafçı geceyi güne çeviren küçük bir karanlık oda gösterdi.'],
 ['Fırın sokağı','İki arkadaş 5 simidi eşit paylaşıyor. Toplam kaç yarım simit eder?','10','Fırıncı kapısını açtı. İçeriden tarçın, susam ve sıcak ekmek kokusu geliyor.'],
 ['Dört merdiven','Birinci merdiven 3 basamak. Sonraki her biri bir öncekinden 2 basamak fazla. Dört merdivende toplam kaç basamak var?','24','Çatıların arkasındaki küçük terasa vardın. İki kıta aynı pencereye sığıyor.']
 ];
 const w=Math.floor(week/7),m=routes[w%routes.length],offset=(w%9)+1;
 const localWeek=toDay(week);
 const side=button('✦',street,'d-alley');side.title='Gizli sokak';side.setAttribute('aria-label','Bu haftanın gizli sokağı');side.style.left=([22,38,75,89][w%4])+'%';side.style.top=([14,73,48,25][w%4])+'%';map.append(side);
 function street(){
 modal(m[0],`<span class="d-over">HAFTANIN GİZEMİ · ${localWeek}</span><p>${m[1]}</p><p>Kapı kodu için bulduğun sayıya ${offset} ekle.</p><form id="street" class="d-line"><input type="number" aria-label="Kapı kodu" required placeholder="Kod"><button class="d-btn">Kapıyı aç</button></form><div id="alley" role="status"></div>`);
 $('#street').onsubmit=e=>{e.preventDefault();if(+$('input',e.target).value!==+m[2]+offset){$('#alley').textContent='Kilit açılmadı. Son toplamı tekrar kontrol et.';return}
 $('#alley').textContent=m[3]+' ';$('#street').remove();collectible(3,$('#alley'));earn('rota/hafta')}
 }
 dock.insertAdjacentHTML('beforeend',`<div class="d-grid"><section class="d-panel"><span class="d-over">HAFTANIN SOKAĞI</span><h2>${m[0]}</h2><p>Haritadaki parıltıyı bul. Sokak ve kapı şifresi her pazartesi değişir.</p><button class="d-link" id="go-street">Sokağa gir</button></section><section class="d-panel"><span class="d-over">İKİ OYUNCU • ORTAK GİZEM</span><h2>İki kıyı, bir şifre</h2><p>Bir arkadaşınla aynı haritada buluş. İkiniz de size verilen farklı ipucunu çözün.</p><div id="joint"></div></section></div>`);
 $('#go-street').onclick=street;
 const joint=$('#joint'),valid=s=>/^[A-HJ-NP-Z2-9]{7}$/.test(s),invite=new URLSearchParams(location.search).get('oda')||'';
 let peer,bus,conn,owner,code,session=0,deadline,watch,me,them,together=false,mine=false,theirs=false,localMode=false;
 const rand=()=>Array.from(crypto.getRandomValues(new Uint8Array(7)),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('');
 function end(msg=''){
  ++session;clearTimeout(deadline);clearTimeout(watch);conn?.close();peer?.destroy();bus?.close();conn=peer=bus=null;
  me?.remove();them?.remove();map.removeEventListener('click',move);mine=theirs=together=localMode=false;
  joint.innerHTML=`<div class="d-line"><button class="d-btn" id="make">Oda kur</button><input placeholder="Oda kodu" maxlength="7" id="joinword" aria-label="Ortak gizem kodu" value="${valid(invite)?invite:''}"><button class="d-link" id="join">Katıl</button></div><button id="tandem" class="d-link">Aynı ekranda iki kişi</button><p id="pair-status" role="status">${esc(msg)}</p><small>İnternet odaları eşler arası bağlantı kullanır. Kodu yalnızca tanıdığın kişiyle paylaş. Bazı ağlarda bağlantı kurulamayabilir.</small>`;
  $('#make').onclick=()=>openPair(true);
  $('#join').onclick=()=>{let k=$('#joinword').value.trim().toUpperCase();if(valid(k))openPair(false,k);else $('#pair-status').textContent='Yedi karakterlik oda kodunu yaz.'};
  $('#tandem').onclick=()=>{owner=true;code=rand();localMode=true;joined()}
 }
 function send(x){if(conn?.open)try{conn.send(x)}catch{}}
 function place(el,x,y){el.style.left=x+'%';el.style.top=y+'%'}
 function move(e){if(e.target.closest('button'))return;const r=map.getBoundingClientRect(),x=Math.min(97,Math.max(3,100*(e.clientX-r.x)/r.width)),y=Math.min(94,Math.max(6,100*(e.clientY-r.y)/r.height));place(localMode&&mine?them:me,x,y);send({x,y})}
 function update(){
  if(!$('#pair-status'))return;
  if(mine&&theirs){
   $('#pair-status').textContent='İki fener de yandı! Vapur sisin içinden çıktı. Birlikte başardınız.';$('#riddle-pair').hidden=true;
   if(!together){together=true;earn('rota/ikili')}
  }else if(mine&&!localMode)$('#pair-status').textContent='Senin fenerin yandı. Arkadaşını bekliyorsun…';
  else if(theirs)$('#pair-status').textContent='Arkadaşının feneri yandı. Şimdi sıra sende.';
 }
 function joined(){
  const a=code.charCodeAt(1)%8+2,b=code.charCodeAt(4)%8+3;
  joint.innerHTML=`<p><b>${localMode?'Aynı ekran':'Bağlandı • '+code}</b> · Haritada boş bir yere dokunarak ilerle.</p><p id="pair-status" role="status"></p><form id="riddle-pair"><label id="team-clue" for="resp"></label><div class="d-line"><input type="number" id="resp" required placeholder="Şifre"><button class="d-btn">Feneri yak</button></div></form><button id="leavejoint" class="d-link">Odadan çık</button>`;
  const render=()=>$('#team-clue').textContent=(owner&&!mine)?'Galata · '+a+' sokakta her birinde 3 lamba var. Toplam kaç lamba?':'Üsküdar · '+b+' vapurun her biri 4 ışık yakmış. İki ışık sönerse kaç ışık kalır?';
  render();me=document.createElement('i');me.className='d-person';me.textContent='G';them=me.cloneNode();them.textContent='Ü';them.classList.add('d-other');map.append(me,them);place(me,26,33);place(them,74,35);
  if(!owner)[me,them]=[them,me];
  map.addEventListener('click',move);$('#leavejoint').onclick=()=>end();
  $('#riddle-pair').onsubmit=e=>{
   e.preventDefault();
   const ans=owner&&!mine?3*a:4*b-2;
   if(+$('#resp').value!==ans){$('#pair-status').textContent='Işık yanmadı. Yeniden dene.';return}
   if(localMode&&mine)theirs=true;else mine=true;
   if(localMode&&!theirs){$('#resp').value='';render();$('#pair-status').textContent='İlk fener yandı! İkinci oyuncuya geç.'}else{$('#riddle-pair').hidden=true;send({lit:true})}
   update()
  }
 }
 function wire(c,t){
  if(t!==session||conn){c.close();return}
  let active=false;
  function use(){
    if(active)return;
    if(t!==session||conn){c.close();return}
    active=true;conn=c;clearTimeout(deadline);joined();
    c.on('data',p=>{if(session!==t||!p)return;
      if(p.lit===true){theirs=true;update()}
      if(Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=100&&p.y>=0&&p.y<=100)place(them,p.x,p.y)
    });
    c.on('close',()=>{if(t===session)end('Diğer oyuncu ayrıldı.')});c.on('error',()=>{if(t===session)end('Bağlantı kesildi.')})
  }
  if(c.open)use();else c.on('open',use)
 }
 async function openPair(make,k=rand()){
  owner=make;code=k;const t=++session;
  joint.innerHTML=`<p>${make?'Oda kodu <b>'+k+'</b>':'Odaya bağlanıyorsun…'}</p><p role="status" id="pair-status">Bağlantı hazırlanıyor…</p><div class="d-line"><button class="d-link" id="quitpair">Vazgeç</button></div>`;
  $('#quitpair').onclick=()=>end();
  if(make)$('#quitpair').parentElement.prepend(button('Daveti kopyala',async()=>{try{await navigator.clipboard.writeText(new URL('kesfet.html?oda='+k,location.href).href);$('#pair-status').textContent='Davet kopyalandı.'}catch{prompt('Davet bağlantısı',new URL('kesfet.html?oda='+k,location.href).href)}}));
  bus=window.IskeleSekmesi?.('dunya-'+k,make,c=>wire(c,t));
  if(!make&&bus){const local=await Promise.race([bus.answer,new Promise(r=>setTimeout(()=>r(null),500))]);if(t!==session)return;if(local)return wire(local,t)}
  if(!make)deadline=setTimeout(()=>{if(t===session&&!conn)end('Bağlantı kurulamadı. Oda kodunu kontrol et.')},16000);
  const fail=()=>{if(t!==session||conn)return;if(!make)return end('Odaya ulaşılamadı. Kodu ve bağlantıyı kontrol et.');$('#pair-status').textContent='Şu an yalnızca aynı tarayıcıdaki ikinci sekmeden katılabilirsin.'};
  try{
   if(!window.Peer)await new Promise((resolve,reject)=>{let s=document.createElement('script');s.src='assets/vendor/peerjs.min.js';s.onload=resolve;s.onerror=reject;document.head.append(s)});
   if(t!==session||conn)return;
   const id='ed-ikikiyi-'+k;
   peer=new Peer(make?id:'ed-yolcu-'+rand()+rand(),{secure:true,debug:0});
   peer.on('error',fail);peer.on('connection',c=>{if(make&&t===session)wire(c,t);else c.close()});
   peer.on('open',()=>{if(t!==session||conn)return;if(make)$('#pair-status').textContent='Oda hazır. Arkadaşını bekliyorsun.';else wire(peer.connect(id,{reliable:true}),t)})
  }catch{fail()}
 }
 end();if(valid(invite))joint.scrollIntoView({block:'center'});addEventListener('pagehide',()=>{end();quiet()});
}


const questions=[
 'Bir şehrin hafızasını tek bir sesle saklayabilsen hangisini seçerdin?',
 'Son zamanlarda hangi konuda fikrini değiştirdin?',
 'Bir gün boyunca hiçbir şey satın alamasan gününü nasıl geçirirdin?',
 'Bir kitap karakteriyle aynı vapura binsen ilk sorun ne olurdu?',
 'Herkesin ücretsiz öğrenebilmesini istediğin bir beceri var mı?',
 'Fotoğraf çekmeden hatırlamayı seçtiğin bir an oldu mu?',
 'Bir fikri savunurken seni en çok hangi kanıt durdurur?',
 'Yolculuğun hangi kısmı sende daha uzun süre kalır?',
 'Bir günlüğüne hangi mesleği denemek isterdin?',
 'Unutulmasın diye tek bir cümleyi nereye yazardın?',
 'Bir sahnede kendini tanıtmak için üç eşya seçsen hangileri olurdu?',
 'Bir arkadaşına İstanbul’u anlatmak için hangi sokağı seçerdin?',
 'Bir hikâyenin sonunu bilmek okumayı nasıl değiştirir?',
 'Her sabah fazladan yarım saatin olsa ne yapardın?'];
const polls=[
 ['Bir sonraki yazı hangi konuda olsun?','Ticaret','Felsefe','Teknoloji','Sanat'],
 ['İstanbul’da buluşmak için bir yer seç.','Karaköy','Kadıköy','Sirkeci','Üsküdar'],
 ['Yeni macera nerede geçsin?','Bir trende','Sahaflarda','Tiyatroda','Bir gemide'],
 ['Atölyeye ne ekleyelim?','Şifreli mektup','Yeni satranç soruları','Kelime avı','Harita oyunu'],
 ['En çok hangi türü okuyorsun?','Öykü','Şiir','Deneme','Araştırma'],
 ['Bir günü neyle başlatmak isterdin?','Yürüyüş','Müzik','Yazı','Sohbet']
];
const ballot=polls[Math.floor(week/7)%polls.length];
function community(){
 main.innerHTML=head('ZİYARETÇİLER','Meydan','Fikir bırak, haftanın anketine katıl veya misafir defterine bir satır yaz.')+`<div id="online" aria-live="polite"></div><div class="d-grid d-top"><section class="d-panel"><span class="d-over">GÜNÜN SORUSU</span><h2>${questions[N%questions.length]}</h2><div id="topic"></div></section><section class="d-panel"><span class="d-over">HAFTALIK ANKET</span><h2>${ballot[0]}</h2><div id="poll"></div></section></div><section class="d-panel"><span class="d-over">BURADAYDIM</span><h2>Ziyaretçi defteri</h2><div id="visitors"></div></section><div id="guest-prize"></div>`;
 feed($('#topic'),'daily',$('#poll'));feed($('#visitors'),'book');collectible(5,$('#guest-prize'))
}
async function presence(){
 if(!await A.ready||!A.signed())return;
 async function run(){if(document.hidden)return;try{const n=await A.ask('pulse');if($('#online'))$('#online').textContent=n+' üye çevrimiçi · Son 90 saniye'}catch{if($('#online'))$('#online').textContent='Çevrimiçi sayısı alınamadı.'}}
 run();setInterval(run,45000)
}
async function feed(el,scope,target){
 const poll=scope==='daily',book=scope==='book',options=poll?ballot.slice(1):['Beğendim','Düşündürdü','İlham verdi','Şaşırttı'];
 const key='draft-'+scope+(poll?today:'');
 const ready=await A.ready,signed=ready&&A.signed();
 const callout=`<a href="profil.html#giris">${A.mode==='cloud'?'Üye girişi yap':'Profilim'}</a>`;
 el.innerHTML=`${!book&&!poll?'<h2>Bu yazı hakkında</h2><div class="reactions"></div>':''}<p class="d-sub">${signed?'Yorumun üyelere açık olur. Profilin gizliyse “Okur” olarak görünürsün. Kişisel bilgi paylaşma.':A.mode==='guest'?'Misafir modunda yazdıkların yalnızca bu tarayıcıda taslak olarak kalır. Ortak paylaşımlar için üyelik kurulumu gerekir.':callout+' · Paylaşmak ve diğer üyeleri görmek için giriş yap.'}</p><form class="say"><div class="replyto"></div><textarea required maxlength="600" aria-label="${book?'Ziyaretçi notu':poll?'Günün sorusuna yanıt':'Yorum'}" placeholder="${book?'Deftere bir not bırak…':'Düşünceni yaz…'}"></textarea><button class="d-btn">${signed?'Paylaş':'Taslağı kaydet'}</button></form><p role="status"></p><div class="msgs"></div>`;
 const form=$('form',el),ta=$('textarea',el),status=$('[role=status]',el),stream=$('.msgs',el),votes=target||$('.reactions',el),replyto=$('.replyto',el);
 let parent='',version=0,locked=false,signature='';
 if(!signed)ta.value=get(key,'');
 function displayVotes(rows){
  if(!votes)return;
  votes.replaceChildren();const total=rows.reduce((s,r)=>s+Number(r.n),0);
  options.forEach((t,i)=>{
   const r=rows.find(x=>x.choice===i+1),on=!!r?.mine,n=r?.n||0;
   const b=button(t,()=>send('vote',{choice:on?0:i+1}),poll?'d-opt':'d-react');
   b.setAttribute('aria-pressed',String(on));if(!signed)b.disabled=true;
   if(signed){b.append(' · '+n+(poll?' ('+Math.round(n*100/(total||1))+'%)':''));if(poll)b.style.setProperty('--percent',n*100/(total||1)+'%')}
   votes.append(b)
  });
  if(poll){votes.insertAdjacentHTML('beforeend',`<p class="d-sub">${signed?total+' oy · Seçimini değiştirebilir ya da aynı seçeneğe tekrar dokunup oyunu geri çekebilirsin.':(A.mode==='guest'?'Anket üyelikle açılır.':callout+' ile oy ver.')}</p>`)}
 }
 if(!signed){
  displayVotes([]);form.onsubmit=e=>{e.preventDefault();if(!ta.value.trim())return;status.textContent=put(key,ta.value)?'Taslağın bu tarayıcıda kaydedildi.':'Kayıt için cihaz depolamasını aç.'};return
 }
 function reply(m){
   parent=m?.id||'';replyto.replaceChildren();
   if(m){replyto.textContent='Yanıt · '+m.body.slice(0,48)+' ';replyto.append(button('Vazgeç',()=>reply(null),'d-link'));ta.focus()}
 }
 function entry(m,sub=false){
   const li=document.createElement('article');li.className='message'+(sub?' sub':'');
   let tag=m.name?esc(m.name):'Okur';
   li.innerHTML=`<div class="d-line member">${m.name?A.avatar(m.avatar):ic('book')}<b>${tag}${m.mine?' · sen':''}</b><small>${new Date(+m.sent).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Istanbul'})}</small></div><p class="d-plain">${esc(m.body)}</p>`;
   const nick=$('.member',li);
   if(m.name)nick.append(button('Profili gör',()=>{const level=A.level(+m.xp);modal(m.name,`<div class="d-profile">${A.avatar(m.avatar)}<strong>Seviye ${level.no} · ${level.name}</strong><p>${Number(m.xp)} XP</p></div>`)},'d-link'));
   if(!sub)li.append(button('Yanıtla',()=>reply(m),'d-link'));
   li.append(button(m.mine?'Sil':'Bildir ve gizle',()=>{if(confirm(m.mine?'Bu mesaj silinsin mi?':'Bu mesaj bildirilsin ve senin ekranından gizlensin mi?'))send(m.mine?'remove':'report',{id:m.id})},'d-link'));
   stream.append(li)
 }
 async function send(action='read',args={}){
  if(locked)return;
  if(poll&&day()!==today){status.textContent='Yeni gün başladı. Günün sorusu ve anket için sayfayı yenile.';return}
  const v=++version;
  if(action!=='read'){locked=true;$('button.d-btn',form).disabled=true}
  try{
   const s=await A.ask('social',{scope,action,...args});if(v!==version)return;
   if(action==='write'){ta.value='';reply(null);status.textContent='Paylaşıldı.'}
   else if(action!=='read'||status.dataset.fail)status.textContent='';
   status.dataset.fail='';
   const key=JSON.stringify(s);if(signature===key)return;signature=key;
   displayVotes(s.totals);stream.replaceChildren();
   const msgs=s.msgs;
   if(!msgs.length)stream.innerHTML='<p class="d-sub">Henüz mesaj yok. İlkini sen yazabilirsin.</p>';
   for(const m of msgs.filter(m=>!m.reply||!msgs.some(x=>x.id===m.reply))){
    entry(m,!!m.reply);for(const r of msgs.filter(x=>x.reply===m.id).reverse())entry(r,true)
   }
  }catch{
   if(v===version){status.dataset.fail='1';status.textContent=action==='write'?'Mesaj kaydedilemedi. İki gönderi arasında en az 6 saniye bekle.':'Bağlantı kurulamadı. Üyelik ayarlarını kontrol et.'}
  }finally{if(action!=='read'){locked=false;$('button.d-btn',form).disabled=false}}
 }
 form.onsubmit=e=>{e.preventDefault();if(ta.value.trim())send('write',{body:ta.value.trim(),reply:parent})};
 send();setInterval(()=>{if(!document.hidden&&document.activeElement!==ta)send()},15000)
}
if(page==='defterler')journals();
if(page==='meydan')community();
if(page==='sandik')chest();
if(page==='hikaye')story();
if($('.atlas'))addEventListener('DOMContentLoaded',city,{once:true});
if($('.d-comments'))feed($('.d-comments'),$('[data-reading]').dataset.reading);
presence();
})();
