'use strict';
(() => {
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  const {posts, notes} = DEFTER;
  const html = document.documentElement;
  const read = key => { try { return localStorage.getItem('evren-'+key); } catch { return null; } };
  const write = (key,value) => {
    try { localStorage.setItem('evren-'+key, value); return true; } catch { return false; }
  };
  let dismiss;
  function toast(message) {
    clearTimeout(dismiss);
    $('#toast').textContent = message;
    $('#toast').classList.add('visible');
    dismiss = setTimeout(() => $('#toast').classList.remove('visible'), 2600);
  }
  function themeTitle() {
    const dark = html.dataset.theme === 'dark';
    const label = (dark ? 'Açık' : 'Koyu')+' temaya geç';
    $('#theme').title = label;
    $('#theme').setAttribute('aria-label', label);
    $('meta[name=theme-color]').content = dark ? '#141f20' : '#fcfaf4';
  }
  themeTitle();
  $('#theme').onclick = () => {
    const dark = html.dataset.theme !== 'dark';
    html.dataset.theme = dark ? 'dark' : 'light';
    write('tema', dark ? 'gece' : 'gunduz');
    themeTitle();
  };
  function menu(show) {
    $('#mobile').setAttribute('aria-expanded', String(show));
    $('#navigation').classList.toggle('open', show);
  }
  $('#mobile').onclick = e => {
    const show=!$('#navigation').classList.contains('open');
    menu(show);
    if (show && e.detail===0) $('#navigation a').focus();
  };
  document.addEventListener('click', e => {
    if (!e.target.closest('#mobile, #navigation')) menu(false);
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.header')) menu(false);
  });
  function loadSaved() {
    let ids;
    try { ids=JSON.parse(read('yer-imleri')); } catch { ids=[]; }
    return new Set(Array.isArray(ids) ? ids.filter(id => posts.some(p=>p.id===id)) : []);
  }
  let saved = loadSaved();
  const isList = document.body.classList.contains('kaydedilenler');
  function updateMarks() {
    $$('.bookmark').forEach(b => {
      const yes = saved.has(b.dataset.id);
      const title = posts.find(p=>p.id===b.dataset.id).title;
      b.title = yes ? 'Kaydedilenlerden çıkar' : 'Kaydet';
      b.setAttribute('aria-label', b.title+', '+title);
      b.setAttribute('aria-pressed', String(yes));
      if ($('span',b)) $('span',b).textContent = yes ? 'Kaydedildi' : 'Kaydet';
    });
    $('.saved-link').classList.toggle('has-saved',saved.size>0);
    $('.saved-link').setAttribute('aria-label','Kaydedilenler ('+saved.size+')');
    if (isList) {
      const list = [...saved].reverse();
      $$('.card').sort((a,b)=>list.indexOf(a.dataset.post)-list.indexOf(b.dataset.post)).forEach(card=>{
        card.hidden = !saved.has(card.dataset.post);
        $('.grid').append(card);
      });
      $('.empty').hidden = saved.size > 0;
      $('#count').textContent = saved.size+' yazı';
    }
    document.body.classList.add('ready');
  }
  $$('.bookmark').forEach(b => b.addEventListener('click', () => {
    const pid=b.dataset.id;
    const remove=saved.has(pid);
    if (remove) saved.delete(pid); else saved.add(pid);
    const ok = write('yer-imleri',JSON.stringify([...saved]));
    updateMarks();
    if (isList && remove) ($('.card:not([hidden]) .bookmark') || $('.empty a')).focus({preventScroll:true});
    toast(ok ? (remove ? 'Yazı listenden çıkarıldı' : 'Yazı kaydedildi') : 'Kalıcı kayıt için tarayıcı depolamasına izin ver.');
  }));
  updateMarks();
  window.addEventListener('storage', e => {
    if (!e.key || e.key === 'evren-yer-imleri') { saved=loadSaved(); updateMarks(); }
  });
  window.addEventListener('pageshow', e => {
    if (e.persisted) {
      saved=loadSaved(); updateMarks();
      html.dataset.theme=read('tema')==='gece' ? 'dark':'light';
      themeTitle();
    }
  });
  // Filtre ve sıralama bağlantıyla birlikte paylaşılabilir.
  if ($('.filters')) {
    const cards = $$('.card'), tags = $$('[data-cat]');
    const select = $('.sort select');
    let active='';
    function renderArchive() {
      tags.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cat===active)));
      const sorted = [...cards];
      const dateDesc = (a,b)=>b.dataset.day.localeCompare(a.dataset.day);
      const compare = {
        latest:dateDesc,oldest:(a,b)=>dateDesc(b,a),
        short:(a,b)=>a.dataset.time-b.dataset.time || dateDesc(a,b),
        long:(a,b)=>b.dataset.time-a.dataset.time || dateDesc(a,b)
      };
      sorted.sort(compare[select.value]).forEach(card=>{
        card.hidden=!!active && card.dataset.topic!==active;
        $('.grid').append(card);
      });
      $('#count').textContent=sorted.filter(c=>!c.hidden).length+' yazı';
    }
    function syncArchive() {
      const params = new URLSearchParams(location.search);
      active=tags.find(t=>t.dataset.cat===params.get('konu'))?.dataset.cat||'';
      select.value=Array.from(select.options).some(o=>o.value===params.get('sira')) ? params.get('sira') : 'latest';
      renderArchive();
    }
    function change() {
      renderArchive();
      const url=new URL(location.href);
      url.search='';
      if (active) url.searchParams.set('konu',active);
      if (select.value!=='latest') url.searchParams.set('sira',select.value);
      if (url.href!==location.href) {
        try { history.pushState(null,'',url.href); } catch {}
      }
    }
    tags.forEach(b=>b.onclick=()=>{active=b.dataset.cat; change();});
    select.onchange=change;
    syncArchive();
    window.addEventListener('popstate',syncArchive);
  }
  const random = $('.random');
  if (random) {
    const pick=()=>{
      const candidates = posts.filter(p=>p.href!==read('son-rastgele'));
      const pool=candidates.length?candidates:posts;
      random.href=pool[Math.floor(Math.random()*pool.length)].href;
    };
    pick();
    window.addEventListener('pageshow',pick);
    random.onclick=()=>write('son-rastgele',random.getAttribute('href'));
  }
  // Türkçe karakterleri hem Türkçe hem İngilizce klavye ile bul.
  const normal = text=>text.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const search = posts.map(p=>({href:p.href,img:p.img,title:p.title,tag:'Yazı · '+p.cat,full:normal([p.title,p.cat,p.desc,p.body].join(' '))}));
  search.push({href:'altin-toplayici.html',img:'assets/img/tramvay.webp',title:'Altın Toplayıcı',tag:'Oyun',full:normal('Altın Toplayıcı oyun oyna aksiyon 3D Son Vapur İstanbul')});
  search.push({href:'kesfet.html',img:'assets/img/bogaz.webp',title:'İstanbul’u keşfet',tag:'Harita',full:normal('İstanbul keşfet bulmaca istanbul pasaport vapur harita kule Galata Karaköy Kadıköy Üsküdar Sirkeci')},
    {href:'iskele.html',img:'assets/img/tramvay.webp',title:'İskele Yarışı',tag:'Altın Toplayıcı · 2–4 kişi',full:normal('Altın Toplayıcı çok oyunculu multiplayer iskele yarışı arkadaşınla oyna çevrimiçi oda iki kişilik')});
  const counts = new Map();
  notes.forEach(([day,tag,title,body])=>{
    counts.set(day,1+(counts.get(day)||0));
    search.push({title,tag:'Kısa not · '+tag,href:'notlar.html#not-'+day+'-'+counts.get(day),full:normal([title,tag,body].join(' '))});
  });
  const finder=$('#finder'), input=$('#query'), hits=$('#hits');
  function node(tag,text) {
    const el=document.createElement(tag);
    if (text) el.textContent=text;
    return el;
  }
  function drawHits() {
    const q=normal(input.value);
    const found=q ? search.filter(v=>q.split(' ').every(t=>v.full.includes(t))).sort((a,b)=>Number(normal(b.title).includes(q))-Number(normal(a.title).includes(q))) : search.slice(0,4);
    const status = node('p',q ? (found.length ? found.length+' sonuç' : 'Sonuç bulunamadı. Başka bir kelime dene.') : 'Son yazılar');
    status.setAttribute('role','status');
    hits.replaceChildren(status);
    found.forEach(v=>{
      const a=node('a');
      a.className='hit';
      a.href=v.href;
      if (v.img) {
        const img=node('img');
        img.src=v.img;
        img.alt='';
        a.append(img);
      } else a.append($('.footer .brand img').cloneNode());
      const info=node('div');
      info.append(node('small',v.tag), node('strong',v.title));
      a.append(info);
      a.addEventListener('click',()=>finder.close());
      hits.append(a);
    });
    finder.scrollTop=0;
  }
  function openSearch(){
    menu(false);
    input.value='';
    drawHits();
    finder.showModal();
    input.focus();
  }
  $('#open-search').onclick=openSearch;
  $('#close-search').onclick=()=>finder.close();
  input.oninput=drawHits;
  input.onkeydown=e=>{
    if (e.key==='Enter') $('.hit',hits)?.click();
    if (e.key==='ArrowDown') { e.preventDefault(); $('.hit',hits)?.focus(); }
  };
  hits.onkeydown=e=>{
    if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const link=e.target.closest('a');
    if (link) (e.key==='ArrowDown' ? link.nextElementSibling : link.previousElementSibling?.closest('a') || input)?.focus();
  };
  finder.addEventListener('click',e=>{
    if (e.target!==finder) return;
    const b=finder.getBoundingClientRect();
    if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) finder.close();
  });
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && $('#navigation').classList.contains('open')) {menu(false);$('#mobile').focus();}
    if ((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k' || (e.key==='/' && !finder.open && !e.ctrlKey && !e.metaKey && !e.altKey)) {
      e.preventDefault();
      if (!finder.open) openSearch(); else input.focus();
    }
  });
  async function copy(value,button,message){
    let ok=false;
    try { await navigator.clipboard.writeText(value); ok=true; } catch {
      const field=node('textarea');
      field.value=value;
      field.style.cssText='position:fixed;top:0;left:0;opacity:0';
      document.body.append(field);
      field.select();
      try { ok=document.execCommand('copy'); } catch {}
      field.remove();
      button.focus({preventScroll:true});
    }
    if (!ok) { window.prompt('Kopyalamak için metni seç',value);return; }
    const svg=$('use',button);
    const prev=button.dataset.icon || svg.getAttribute('href');
    button.dataset.icon=prev;
    svg.setAttribute('href','#check');
    setTimeout(()=>svg.setAttribute('href',prev),1700);
    toast(message);
  }
  $$('.copy-note').forEach(btn=>btn.onclick=()=>{
    const note=btn.closest('.note');
    copy($('h3',note).textContent+'\n\n'+$('p',note).textContent,btn,'Not kopyalandı');
  });
  if ($('.article')) {
    const article=$('.article');
    $('#copy-url').onclick=e=>copy(location.href.split('#')[0],e.currentTarget,'Bağlantı kopyalandı');
    function progress() {
      const rect=article.getBoundingClientRect();
      const start=$('.header').offsetHeight;
      const range=Math.max(1, rect.height-window.innerHeight+start);
      const ratio=Math.max(0,Math.min(1,(start-rect.top)/range));
      $('.progress').style.transform='scaleX('+ratio+')';
    }
    let scale=Number(read('yazi-boyutu'))||0;
    function reader() {
      scale=Math.max(-2,Math.min(4,scale));
      $('.prose').style.setProperty('--reading','calc(clamp(1.125rem, 1rem + .32vw, 1.23rem) + '+(scale*.1)+'rem)');
      $('#smaller').disabled=scale<=-2;
      $('#larger').disabled=scale>=4;
      progress();
    }
    $('#smaller').onclick=()=>{scale--;reader();write('yazi-boyutu',scale);};
    $('#larger').onclick=()=>{scale++;reader();write('yazi-boyutu',scale);};
    reader();
    window.addEventListener('scroll', progress, {passive:true});
    window.addEventListener('resize',progress);
    document.fonts.ready.then(progress);
  }
})();
