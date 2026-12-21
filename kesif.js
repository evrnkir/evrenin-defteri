'use strict';
(() => {
 const $=s=>document.querySelector(s);
 const stops=[
  {id:'galata',x:18.3,y:28.4,place:'Galata',title:'Sokaktaki ezgi',read:'iki-akor-arasinda',task:'Bir gitarist dört nota çalıyor. Dinle ya da parlayan tuşları izle. Ardından aynı sırayı sen çal.',hint:'İlk ve son notalar aynı. Dördüncü nota için başa dön.',note:'Son nota çalınca gitarist başıyla seni selamlıyor. “Bu şarkıyı biri hatırladığı sürece eve gidebilirim.”'},
  {id:'karakoy',x:33.2,y:54.35,place:'Karaköy',title:'Limandaki üç sandık',read:'bir-konteynerin-yolculugu',task:'Üç sandıkta gitar, fotoğraf makinesi ve kitap var. Gitar, kitapla yan yana. Fotoğraf makinesi solda. Kitap ortada değil. Gitar nerede?',choices:['Solda','Ortada','Sağda'],answer:1,hint:'Solda makine var. Kitap için boş kalan iki yerden yalnızca biri uygun.',note:'Gitarı buldun. Kutuda bir de etiket var. Küçücük bir kâğıt, altı ülke ve on iki yıllık bir yolculuk.'},
  {id:'sirkeci',x:19.1,y:82.4,place:'Sirkeci',title:'Aceleyle yazılmış not',read:'yedi-defter',task:'Defterdeki satırların başına dikkat et. Hangi kelimeyi saklıyorlar?',quote:'Gün, camın ardında söndü.\nEmektar saat sustu.\nCebimde bir bilet.\nEve dönmek için erken.',choices:['Gemi','Gezi','Gece'],answer:2,hint:'Her satırın ilk harfini yukarıdan aşağıya oku.',note:'Sayfanın kıvrılmış köşesinde başka bir cümle buldun. “Bazen bir şehrin en güzel manzarası, son treni kaçırınca görünür.”'},
  {id:'uskudar',x:68,y:33.2,place:'Üsküdar',title:'Kuleyi kim gördü?',read:'ayni-sokak-uc-kare',task:'Fotoğraf arşivinde üç kare var. Kule, martıdan önce çekilmiş. Vapurun fotoğrafı, kuleden önce çekilmiş. Hangi kare en son çekildi?',choices:['Martı','Vapur','Kule'],answer:0,hint:'Kule de vapur da martıdan önce fotoğraflanmış.',note:'Martı kadraja tam zamanında girdi. Fotoğrafın arkasında kurşun kalemle bir saat yazıyor. 19.40.'},
  {id:'kadikoy',x:84.1,y:70.2,place:'Kadıköy',title:'Son perde',read:'sahnede-sessizlik',task:'Oyun 19.40’ta bitecek. İskeleye yürümek 12 dakika. Vapurlar 19.30’dan itibaren 15 dakikada bir kalkıyor. Yetişebileceğin ilk sefer hangisi?',choices:['19.45','20.00','20.15'],answer:1,hint:'İskeleye 19.52’de varıyorsun. Sıradaki kalkışı bul.',note:'Vapurun düdüğünü duydun. İskeledeki görevli, “Üst katta pencere kenarına bak,” diye fısıldıyor.'}
 ];
 const trail=$('[data-reading]');
 if(trail){
  const map={'diyojen-bugun-yasasaydi':2,'ilk-veri-sorum':1,'satranc-tahtasinda':3,'sporda-baslamak':4};
  const s=stops.find(x=>x.read===trail.dataset.reading)||stops[map[trail.dataset.reading]??0];
  trail.innerHTML='<img alt="" src="assets/img/bogaz.webp" loading="lazy"><div><small>HARİTADA BİR DURAK · '+s.place+'</small><h2>'+s.title+'</h2><a class="all-link" href="kesfet.html#'+s.id+'">Bilmeceyi çöz →</a></div>';
  trail.hidden=false;
 }
 if(!$('#chart'))return;
 const key='evren-damga-v1';
 let saved=true, bag=new Set(),source,delay=[],ctx;
 function restore(){
  try{const a=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(a))bag=new Set(stops.filter(s=>a.includes(s.id)).map(s=>s.id))}
  catch{saved=false}
 }
 const box=$('#station'),panel=$('#clue');
 const lantern=(s,i)=>'<button class="pin" style="--x:'+s.x+'%;--y:'+s.y+'%" data-i="'+i+'"><i>'+(i+1)+'</i><span>'+s.place+'</span></button>';
 $('#pins').innerHTML=stops.map(lantern).join('')+'<button class="pin ferry" style="--x:54.2%;--y:48.3%" data-i="5"><i>✉</i><span>Mektup</span></button>';
 const pins=[...document.querySelectorAll('.pin')];
 function refresh(){
  $('#marks').innerHTML=stops.map((s,i)=>'<i class="'+(bag.has(s.id)?'got':'')+'">'+(bag.has(s.id)?'✓':i+1)+'</i>').join('');
  $('#stampCount').textContent=bag.size+' / 5 damga';
  $('#savetext').textContent=saved?'Damgaların bu tarayıcıda kalır.':'Depolama kapalı. Bu sayfayı kapatınca damgalar silinebilir.';
  pins.forEach((p,i)=>{
   const done=i===5?bag.size===5:bag.has(stops[i].id);
   p.classList.toggle('got',done);
   if(i!==5) p.querySelector('i').textContent=done?'✓':i+1;
   p.setAttribute('aria-label',i===5?'Vapurdaki mektup':stops[i].place+(done?', tamamlandı':''));
  });
  $('#letter').textContent=bag.size===5?'Gizli hikâyeyi oku →':'Mektup için '+(5-bag.size)+' damga kaldı';
 }
 function stopSounds(){delay.forEach(clearTimeout);delay=[]}
 function melody(){
  const notes=['Do','Re','Mi','Sol'],seq=[0,2,3,0];
  panel.insertAdjacentHTML('beforeend','<button class="play-note">▷ Ezgiyi dinle</button><div class="answers piano">'+notes.map(n=>'<button>'+n+'</button>').join('')+'</div><p id="tune" role="status">Dört notayı sırayla çal.</p>');
  const pads=[...panel.querySelectorAll('.piano button')], tune=$('#tune');
  let input=[];
  function sound(i){
   try{
    ctx??=new (window.AudioContext||window.webkitAudioContext)();
    ctx.resume().catch(()=>{});
    const a=ctx.createOscillator(),b=ctx.createGain(),t=ctx.currentTime;
    a.type='triangle';a.frequency.value=[261.63,293.66,329.63,392][i];
    b.gain.setValueAtTime(.001,t);b.gain.exponentialRampToValueAtTime(.13,t+.015);b.gain.exponentialRampToValueAtTime(.001,t+.39);
    a.connect(b).connect(ctx.destination);a.start(t);a.stop(t+.4)
   }catch{}
   pads[i].classList.add('lit');delay.push(setTimeout(()=>pads[i].classList.remove('lit'),300))
  }
  const play=$('.play-note');
  play.onclick=()=>{
   input=[];play.disabled=true;pads.forEach(p=>p.disabled=true);
   seq.forEach((i,k)=>{
    const hit=()=>{sound(i);tune.textContent=(k+1)+' · '+notes[i]};
    if(!k)hit();else delay.push(setTimeout(hit,k*570));
   });
   delay.push(setTimeout(()=>{play.disabled=false;pads.forEach(p=>p.disabled=false);tune.textContent='Sıra sende.'},2310));
  };
  pads.forEach((p,i)=>p.onclick=()=>{
    sound(i);input.push(i);tune.textContent=input.map(k=>notes[k]).join(' · ');
    if(input.length===4){
     if(seq.every((n,k)=>n===input[k]))win(0);
     else{input=[];tune.textContent+='  /  Tekrar dene.'}
    }
  });
 }
 function frame(place,title,body){
  stopSounds();
  panel.innerHTML='<small>'+place+'</small><h2 tabindex="-1" id="clue-name">'+title+'</h2>'+body;
  if(!box.open)box.showModal();
  $('#clue-name').focus({preventScroll:true});box.scrollTop=0;
 }
 function win(i){
  const s=stops[i];
  if(!bag.has(s.id)){
   bag.add(s.id);
   try{localStorage.setItem(key,JSON.stringify([...bag]))}catch{saved=false}
  }
  refresh();
  const article=DEFTER.posts.find(p=>p.id===s.read);
  frame('✓ '+s.place+' · '+bag.size+'/5 damga','Damga senin!', '<p>'+s.note+'</p><div class="way"><button class="button" id="forward">'+(bag.size===5?'Mektubu aç':'Sıradaki durak')+' →</button><button class="backmap">Haritaya dön</button></div>'+(article?'<a class="story-link" href="'+article.href+'">Oku · '+article.title.replace(/&/g,'&amp;').replace(/</g,'&lt;')+' ↗</a>':'')+'<button id="revisit">Bilmeceyi yeniden çöz</button>');
  $('#forward').onclick=next;$('.backmap').onclick=()=>box.close();$('#revisit').onclick=()=>visit(i,true);
 }
 function next(){const n=stops.findIndex(s=>!bag.has(s.id));visit(n<0?5:n)}
 function letter(){
  if(bag.size<5){
    frame('Vapur · '+bag.size+'/5 damga','Zarfın mührü kapalı','<p>Üst kattaki masada bir mektup var. Mührü açmak için beş duraktan da birer damga topla.</p><button id="forward" class="button">Bir durak seç →</button>');
    $('#forward').onclick=next;return
  }
  frame('Özel hikâye · 5/5 damga','Boş koltuk','<p>Pencere kenarındaki zarfın üstünde kendi el yazımı tanıdım. Beş yıl önce, her gün aynı vapura binerken yanımdaki boş koltuğa bir mektup bırakmıştım.</p><p>“Bir gün yine yetişirsen, bu defa niye koştuğunu hatırla.”</p><p>Vapur kıyıdan ayrıldı. Karşımda, elinde bir gitar kutusuyla ayakta duran çocuğa yer açtım. İki dakika sonra bütün üst kat aynı ezgiyi mırıldanıyordu.</p><p class="reward">İskele Yarışı’nda altın izini açtın. Koşarken arkandaki yıldızlara bak.</p><a class="button" href="iskele.html">Yarışa git →</a>');
 }
 function visit(i,replay=false){
  if(i===5)return letter();
  const s=stops[i];
  if(bag.has(s.id)&&!replay)return win(i);
  frame('Durak 0'+(i+1)+' · '+s.place,s.title,'<p>'+s.task+'</p>'+(s.quote?'<blockquote>'+s.quote+'</blockquote>':''));
  if(i===0)melody();
  else{
   panel.insertAdjacentHTML('beforeend','<div class="answers">'+s.choices.map(c=>'<button>'+c+'</button>').join('')+'</div><p role="status" id="feedback"></p>');
   panel.querySelectorAll('.answers button').forEach((b,k)=>b.onclick=()=>{
    if(k===s.answer)win(i);
    else{b.classList.add('miss');$('#feedback').textContent='Bir daha düşün. '+s.hint}
   })
  }
  panel.insertAdjacentHTML('beforeend','<details><summary>İpucu</summary><p>'+s.hint+'</p></details>');
 }
 pins.forEach((p,i)=>p.onclick=()=>{source=p;visit(i)});
 box.onclose=()=>{stopSounds();source?.focus({preventScroll:true});if(location.hash)try{history.replaceState(null,'',location.href.split('#')[0])}catch{}};
 $('#exit-station').onclick=()=>box.close();$('#letter').onclick=()=>visit(5);
 const sync=()=>{restore();refresh()};
 window.addEventListener('pageshow',sync);window.addEventListener('storage',sync);sync();
 const direct=stops.findIndex(s=>location.hash==='#'+s.id);if(direct>=0)pins[direct].click();
})();
