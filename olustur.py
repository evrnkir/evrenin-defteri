"""Evren’in Defteri | Python 3.9+ ile çevrimdışı statik site üretimi."""
import json
import os
import shutil
from email.utils import format_datetime
from datetime import datetime, timezone, timedelta
import re
import math
from datetime import date
from pathlib import Path
from html import escape as esc
from urllib.parse import quote
from xml.etree import ElementTree as ET

BASE = Path(__file__).resolve().parent
OUT = BASE / "docs"
if not OUT.is_dir() and (BASE / "dist").is_dir() and not (BASE / "iskele.html").is_file():
    OUT = BASE / "dist"
OUT.mkdir(exist_ok=True)

def site_url():
    url = os.environ.get('SITE_URL', '').strip()
    if url:
        return url.rstrip('/') + '/'
    repo = os.environ.get('GITHUB_REPOSITORY', 'evrnkir/evrenin-defteri')
    owner, _, project = repo.partition('/')
    domain = owner.lower() + '.github.io'
    return 'https://' + domain + '/' + (project + '/' if project and project.lower() != domain else '')

SITE = site_url()

# Bu deponun iş akışı yalnızca docs dizinini dağıtır. Kök dizine tek tek
# yüklenmiş oyun dosyalarını sayfalar üretilmeden önce doğru yerlere koy.
# İzin verilenler dışında hiçbir kök dosyasını dağıtıma kopyalama.
FILES = {
    '': ('altin-toplayici.html', 'iskele.html'),
    'assets': ('arma.svg','icons.svg','iskele.css','iskele.js','kesif.js','motor.js',
               'rihtim.js','sekme.js','site.css','site.js','theme.js'),
    'assets/img': ('bogaz.webp','tramvay.webp','defter.webp','felsefe.webp','fotograf.webp',
                   'gemi.webp','gitar.webp','kosu.webp','manzara.webp','satranc.webp','tiyatro.webp','veri.webp'),
    'assets/vendor': ('peerjs-LICENSE.txt','peerjs.min.js'),
    'assets/fonts': ('DMSans_400Regular.woff','DMSans_700Bold.woff','Fraunces_400Regular.woff',
                     'Fraunces_400Regular_Italic.woff','Fraunces_700Bold.woff','dm-sans-OFL.txt','fraunces-OFL.txt')
}
def prepare_assets():
    loose = (BASE/'iskele.html').is_file() and (BASE/'motor.js').is_file()
    for folder, names in FILES.items():
        for name in names:
            dest = OUT / folder / name
            src = BASE / name
            if loose and src.is_file() and not src.is_symlink():
                if dest.resolve() != dest or not dest.resolve().is_relative_to(OUT.resolve()):
                    raise ValueError(f'Beklenmedik dosya yolu {dest}')
                dest.parent.mkdir(parents=True, exist_ok=True)
                if not dest.is_file() or dest.read_bytes() != src.read_bytes():
                    shutil.copyfile(src, dest)
    for key in ('iskele.html','assets/iskele.js','assets/iskele.css','assets/kesif.js','assets/motor.js',
                'assets/sekme.js','assets/rihtim.js','assets/vendor/peerjs.min.js','assets/img/bogaz.webp',
                'assets/img/tramvay.webp','altin-toplayici.html'):
        if not (OUT/key).is_file():
            raise FileNotFoundError(f'Yayın için eksik dosya {key}')
    (OUT / '.nojekyll').touch()
prepare_assets()

# V5. Yalnızca doğrulanmış tarayıcı ayarları yayımlanır.
local_preview=(BASE/'.openai/hosting.json').is_file() and OUT.name=='public'
cfg = {'mode':'site'} if local_preview else {'mode':'guest'}
if not local_preview and (BASE/'hesap.json').exists():
    settings=json.loads((BASE/'hesap.json').read_text(encoding='utf-8-sig'))
    url=str(settings.get('url','')).rstrip('/')
    key=str(settings.get('publishableKey','')).strip()
    if url or key:
        if not re.fullmatch(r'https://[a-z0-9-]+\.supabase\.co',url) or not re.fullmatch(r'sb_publishable_[A-Za-z0-9_-]{12,}',key):
            raise ValueError('hesap.json için Supabase proje adresi ve yalnızca sb_publishable_ ile başlayan anahtar kullanın.')
        cfg=dict(mode='cloud',url=url,key=key,github=settings.get('github') is True,eposta=settings.get('eposta') is True)
        if not (cfg['github'] or cfg['eposta']):
            raise ValueError('Bir giriş yöntemi seçin.')
        shutil.copyfile(BASE/'supabase.js',OUT/'assets/supabase.js')
for src in ('uyelik.css','uyelik.js','dunya.js','dunya.css','oda3d.js','atolye.js'):
    shutil.copyfile(BASE/src, OUT/'assets'/src)
setup='<script defer src="assets/hesap.js"></script>'
if cfg['mode']=='cloud':
    setup+='<script defer src="assets/supabase.js"></script>'
setup+='<script defer src="assets/uyelik.js"></script>'
styles='<link rel="stylesheet" href="assets/uyelik.css">'
usericon='<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/></svg>'
def patch(name,old,new):
    path=OUT/name
    page=path.read_text(encoding='utf-8')
    if new in page:return
    if page.count(old)!=1:raise ValueError(f'{name} V10 ile eşleşmiyor. Bu dosyayı kontrol edin.')
    path.write_text(page.replace(old,new),encoding='utf-8')
for game in ('iskele.html','altin-toplayici.html'):
    page=(OUT/game).read_text(encoding='utf-8')
    if '<!-- V5-start -->' in page:
        page=re.sub('<!-- V5-start -->.*?<!-- V5-end -->','',page,flags=re.S)
    marker='<!-- V5-start -->'+setup+'<!-- V5-end -->'
    (OUT/game).write_text(page.replace('</head>',marker+'</head>',1),encoding='utf-8')
patch('assets/kesif.js','function win(i){',"""function win(i,solved=true){
  if(solved)window.dispatchEvent(new CustomEvent('defter-xp',{detail:'damga/'+stops[i].id}));""")
patch('assets/kesif.js','if(bag.has(s.id)&&!replay)return win(i);','if(bag.has(s.id)&&!replay)return win(i,false);')
patch('assets/kesif.js','if(direct>=0)pins[direct].click();',"if(direct>=0){source=pins[direct];visit(direct,new URLSearchParams(location.search).has('gorev'))}")
patch('assets/iskele.js','function lobby(result){',"""function lobby(result){
  if(Array.isArray(result)&&result.length>=2)window.dispatchEvent(new CustomEvent('defter-xp',{detail:'oyun/iskele'}));""")
patch('altin-toplayici.html',"function finish(title,quit=false){", """function finish(title,quit=false){
 if(!quit&&state!=='result'&&game)window.dispatchEvent(new CustomEvent('defter-xp',{detail:'oyun/altin'}));""")
if "input,textarea,select,[contenteditable]" not in (OUT/"assets/site.js").read_text():patch('assets/site.js',"document.addEventListener('keydown',e=>{","""document.addEventListener('keydown',e=>{
    if(e.target.closest?.('#ed-form,#ed-login'))return;""")

patch('assets/site.js', "if(e.target.closest?.('#ed-form,#ed-login'))return;", "if(e.target.closest?.('input,textarea,select,[contenteditable]'))return; if(e.target.closest?.('#ed-form,#ed-login'))return;")
SRC = BASE / "icerik"
NAME = "Evren’in Defteri"
MONTHS = "Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split()
ICON = {el.attrib["id"]:el.attrib["viewBox"] for el in ET.parse(OUT / "assets/icons.svg").getroot()}

def icon(key):
    return f'<svg class="icon i-{key}" viewBox="{ICON[key]}" aria-hidden="true"><use href="#{key}"/></svg>'

def fmt(day):
    d = date.fromisoformat(day)
    return f'<time datetime="{day}">{d.day} {MONTHS[d.month-1]} {d.year}</time>'

def md_blocks(body):
    result = []
    for p in re.split(r'\n\s*\n',body.strip()):
        if p.startswith('~~~') or p.startswith(chr(96)*3):
            result.append('<pre><code>' + esc('\n'.join(p.splitlines()[1:-1])) + '</code></pre>')
        elif p.startswith('## '):
            result.append('<h2>'+esc(p[3:])+'</h2>')
        elif p.startswith('> '):
            result.append('<blockquote>'+esc(p[2:])+'</blockquote>')
        else:
            result.append('<p>'+esc(p)+'</p>')
    return '\n'.join(result)

def read_post(path):
    raw = path.read_text(encoding="utf-8-sig").strip()
    info, body = re.split(r"\n\s*\n", raw, maxsplit=1)
    meta = dict(line.split(': ',1) for line in info.splitlines())
    pid = path.stem
    if not re.fullmatch('[a-z0-9]+(?:-[a-z0-9]+)*', pid):
        raise ValueError(f"Dosya adında küçük İngilizce harf, rakam ve tire kullanın → {pid}")
    title, day, cat, img, desc = [meta[k].strip() for k in ('Başlık','Tarih','Konu','Görsel','Özet')]
    if not all([title,cat,img,desc,body.strip()]):
        raise ValueError(f"Eksik bilgi → {pid}")
    if not re.fullmatch(r'[\w-]+\.(webp|png|jpg|jpeg)',img) or not (OUT / 'assets/img' / img).is_file():
        raise ValueError(f"Kapak bulunamadı → {img}")
    date.fromisoformat(day)
    return dict(id=pid, title=title, href=f'yazi-{pid}.html', day=day, cat=cat, img=f'assets/img/{img}', desc=desc,
                body=body, minutes=max(1, math.ceil(len(body.split())/185)))

posts = sorted([read_post(p) for p in (SRC / 'yazilar').glob('*.md')],key=lambda a:a['day'],reverse=True)
if not posts:
    raise ValueError('En az bir yazı gerekli.')
tasks={'oku/'+p['id']:15 for p in posts}
tasks.update({'damga/'+k:20 for k in ['galata','karakoy','sirkeci','uskudar','kadikoy']})
tasks.update({'oyun/altin':20,'oyun/iskele':30})
tasks.update({'zihin/'+t:25 for t in ['sudoku','satranc','hafiza','refleks','mantik','kultur','kelime']})
tasks.update({'defter/'+str(i):10 for i in range(7)})
tasks.update({'hatira/'+str(i):5 for i in range(7)})
tasks.update({'rota/hafta':25,'rota/ikili':30,'rota/hikaye':20,'rota/gece':15,'rota/oda':10})
cfg['tasks']=tasks
# Galeriye yalnızca yayın için seçilmiş dosyaları ekle.
cfg['gallery']=[]
for photo in sorted(BASE.glob('galeri-*.webp'))[:24]:
    if re.fullmatch('galeri-[a-z0-9-]+[.]webp',photo.name) and not photo.is_symlink() and photo.stat().st_size<=4000000:
        raw=photo.read_bytes()
        if raw[:4]==b'RIFF' and raw[8:12]==b'WEBP' and b'EXIF' not in raw and b'XMP ' not in raw:
            (OUT/'assets/img'/photo.name).write_bytes(raw)
            cfg['gallery'].append(photo.name)

(OUT/'assets/hesap.js').write_text('window.EVREN_V5='+json.dumps(cfg,separators=(',',':'))+';',encoding='utf-8')
if local_preview:
    (BASE/'db/gorevler.ts').write_text('export const tasks: Record<string,number>='+json.dumps(tasks)+';')
notes = [s.split(' | ',3) for s in (SRC/'notlar.txt').read_text(encoding='utf-8-sig').splitlines() if s.strip()]
notes.sort(reverse=True)
data = json.dumps({'posts':posts,'notes':notes},ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
nav = [('index','Ana sayfa'), ('oda','Odam'), ('kesfet','Keşfet'), ('yazilar','Yazılar'), ('notlar','Kısa notlar'), ('oyun',icon('gamepad')+'Oyun'), ('hakkimda','Hakkımda')]
brand = f'<a href="index.html" class="brand" aria-label="{NAME}, ana sayfa"><img src="assets/arma.svg" width="57" height="54" alt="">{NAME}</a>'
sprite = (OUT/'assets/icons.svg').read_text(encoding='utf8').replace('<svg ', '<svg width="0" height="0" style="position:absolute" aria-hidden="true" ')
pages = {}

def layout(file,title,desc,body,active='',img='assets/img/manzara.webp',post=None):
    extra={'oda':'<script defer src="assets/oda3d.js"></script>', 'zihin':'<script defer src="assets/atolye.js"></script>','kesfet':'<script defer src="assets/sekme.js"></script>'}.get(file,'')
    current = active or file
    links = ''.join('<a href="'+path+'.html"'+(' aria-current="page"' if current==path else '')+'>'+label+'</a>' for path,label in nav)
    title = esc(title+' · '+NAME if title else NAME)
    meta = '<meta name="robots" content="noindex">' if file in ('kaydedilenler','404','profil') else ''
    base = f'<base href="{esc(SITE)}">' if file == '404' else ''
    if post:
        meta += f'<meta property="article:published_time" content="{post["day"]}"><meta name="author" content="Evren">'
    pre = '<link rel="preload" as="image" href="assets/img/manzara.webp">' if file == 'index' else ''
    pages[file+'.html'] = f"""<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
{base}
<title>{title}</title>
<link rel="alternate" type="application/rss+xml" title="{NAME}" href="feed.xml">
<meta property="og:url" content="{esc(SITE)}{file}.html">
<meta name="description" content="{esc(desc)}">
<meta name="theme-color" content="#fcfaf4">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:locale" content="tr_TR">
<meta property="og:type" content="{'article' if post else 'website'}">
<meta property="og:image" content="{esc(SITE)}{img}">
{meta}
<link rel="icon" type="image/svg+xml" href="assets/arma.svg">
<link rel="preload" href="assets/fonts/Fraunces_400Regular.woff" as="font" type="font/woff" crossorigin>
{pre}
<script src="assets/theme.js"></script>
<link rel="stylesheet" href="assets/site.css">
<style>
nav a[href="oyun.html"]{{display:inline-flex;gap:6px;align-items:center}}
.oyun .game-feature{{margin-top:clamp(24px,5vw,72px)}}
.oyun .game-feature h1{{font-size:clamp(2.2rem,4vw,3.7rem)}}
.oyun .game-feature>div{{width:55%}}
.oyun .game-feature small{{font-weight:700;letter-spacing:.12em;color:#ffda8d}}
.oyun .game-feature h1{{margin-top:10px}}
.oyun .game-feature .button{{min-width:135px}}
.oyun .all-link{{margin-top:18px;display:inline-flex}}
.post-steps{{display:flex;gap:20px;justify-content:space-between;max-width:720px;margin:32px auto 0;border-top:1px solid var(--line);padding-top:18px}}
.post-steps a{{flex:1;font-weight:700;color:var(--brand);max-width:48%}}
.post-steps .later{{text-align:right;margin-left:auto}}
.post-steps small{{display:block;color:var(--muted);font-weight:400;margin-bottom:5px}}
@media(max-width:860px){{.oyun .game-feature>div{{width:73%}}}}
@media(max-width:690px){{.oyun .game-feature>div{{width:100%}}.oyun .game-feature img{{height:51%}}.oyun .game-feature:before{{background:linear-gradient(0deg,#102c2e 49%,#102c2ed9 58%,transparent 85%)}}}}
</style>
{styles}
<link rel="stylesheet" href="assets/dunya.css">
<script src="assets/arsiv.js" defer></script>
<script src="assets/site.js" defer></script>
{setup}
<script src="assets/kesif.js" defer></script>
<script src="assets/dunya.js" defer></script>
{extra}
</head>
<body class="{'post' if post else file}">
<a class="skip" href="#icerik">İçeriğe geç</a>
{sprite}
<header class="header">
 <div class="wrap header-inner">
  {brand}
  <nav id="navigation" aria-label="Ana menü">{links}<a class="ed-mobile" href="profil.html">Profilim ve görevlerim</a><a class="ed-mobile" href="kaydedilenler.html">Kaydedilenler</a></nav>
  <div class="functions">
   <button class="round" id="open-search" aria-label="Sitede ara" title="Sitede ara (Ctrl K)">{icon('search')}</button>
   <a class="round saved-link" {'aria-current="page"' if file=='kaydedilenler' else ''} href="kaydedilenler.html" aria-label="Kaydedilenler" title="Kaydedilenler">{icon('mark')}</a>
   <span class="separator"></span>
   <a href="profil.html" class="round ed-header" aria-label="Profilim" title="Profilim ve görevlerim" {'aria-current="page"' if file=='profil' else ''}>{usericon}</a>
   <button class="round" id="theme" aria-label="Koyu temaya geç" title="Koyu temaya geç">{icon('moon')}{icon('sun')}</button>
   <button class="round" id="mobile" aria-expanded="false" aria-controls="navigation" aria-label="Menü">{icon('menu')}{icon('close')}</button>
  </div>
 </div>
 {'<div class="progress" aria-hidden="true"></div>' if post else ''}
</header>
<main id="icerik" tabindex="-1">{body}</main>
<dialog id="pencere" aria-labelledby="p-baslik"></dialog>
<footer class="footer">
 <div class="wrap footer-inner">
  <div>{brand}<p>© {max(p['day'] for p in posts)[:4]} Evren</p></div>
  <nav aria-label="Alt menü">{links}<a href="zihin.html">Zihin Atölyesi</a><a href="defterler.html">Yedi Defter</a><a href="meydan.html">Meydan</a><a href="sandik.html">Sandık</a><a href="profil.html">Profilim</a><a href="kaydedilenler.html">Kaydedilenler</a><a href="feed.xml">RSS</a></nav>
 </div>
</footer>
<dialog id="finder" aria-label="Sitede ara">
 <div class="find-head">{icon('search')}<input type="search" id="query" placeholder="Sitede ara…" autocomplete="off" maxlength="160" aria-label="Arama metni"><button class="round" id="close-search" aria-label="Aramayı kapat">{icon('close')}</button></div>
 <div id="hits"></div>
</dialog>
<div id="toast" role="status" aria-live="polite"></div>

</body></html>"""

def mark(p, long=False):
    return f"""<button type="button" class="bookmark {'save' if long else 'round'}" data-id="{p['id']}" aria-label="Kaydet, {esc(p['title'])}" aria-pressed="false" title="Kaydet">{icon('mark')}{'<span>Kaydet</span>' if long else ''}</button>"""

def meta(p):
    return f"""<div class="meta"><a class="category" href="yazilar.html?konu={quote(p["cat"])}">{esc(p['cat'])}</a>
    <span class="dot"></span>{fmt(p['day'])}<span class="dot"></span><span class="time">{icon('clock')}{p['minutes']} dk</span></div>"""

def card(p):
    return f"""<article class="card" data-post="{p['id']}" data-topic="{esc(p['cat'])}" data-time="{len(p['body'].split())}" data-day="{p['day']}">
   <div class="cover"><img src="{p['img']}" loading="lazy" alt="" width="506" height="332">{mark(p)}</div>
   {meta(p)}
   <h3><a href="{p['href']}">{esc(p['title'])}</a></h3>
   <p>{esc(p['desc'])}</p>
   </article>"""

def grid(group):
    return '<div class="grid">'+''.join(card(p) for p in group)+'</div>'

def notecard(n, brief=False):
    day,tag,name,txt=n
    i=notes.index(n)
    noteid = 'not-'+day+'-'+str(sum(1 for x in notes[:i] if x[0]==day)+1)
    h = f'<a href="notlar.html#{noteid}">{esc(name)}</a>' if brief else esc(name)
    return f"""<article class="note" id="{noteid}">
    <div class="meta"><span class="category">{esc(tag)}</span><span class="dot"></span>{fmt(day)}</div>
    <h3>{h}</h3><p>{esc(txt)}</p><button class="copy-note round" title="Notu kopyala" aria-label="Notu kopyala, {esc(name)}">{icon('copy')}</button></article>"""

def head(title,label,href,kind='grid'):
    return f'<div class="section-head"><h2>{title}</h2><a class="all-link" href="{href}.html">{icon(kind)}{label}</a></div>'

def heading(title,desc):
    return f'<div class="page-head"><h1>{title}</h1><p>{esc(desc)}</p></div>'

intro="Dünya ticaretinden felsefeye, teknolojiden sanata… Merak ettiklerimi, öğrendiklerimi ve kendi bakış açımı burada paylaşıyorum."
home=f"""
<section class="hero">
 <div class="vista"></div>
 <div class="wrap hero-inner">
  <div class="hero-copy">
   <h1>Merhaba, ben <em>Evren.<svg viewBox="0 0 210 19" preserveAspectRatio="none" aria-hidden="true">
     <path d="M1 15Q64 -4 158 3Q191 5 209 12L207 13Q102 -1 7 17L0 17Z" fill="currentColor"/>
     <path d="M19 18Q121 0 199 13Q117 3 19 18Z" fill="currentColor"/></svg></em></h1>
   <p>{intro}</p>
   <div class="hero-actions"><a class="button" href="oda.html">{icon('book')}Odama gir</a>
    <a class="button alt" href="kesfet.html">{icon('compass')}Şehri keşfet</a></div>
    <div class="d-kisa"><a href="zihin.html">Zihin Atölyesi</a><a href="meydan.html">Meydan</a><a href="defterler.html">Yedi Defter</a></div>
  </div>
 </div>
 <svg class="edge" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1440 35"><path d="M0 10L25 12 55 10 79 15 128 19 168 15 182 17 239 12 261 15 291 14 320 17 334 16 362 19 403 15 435 16 470 12 497 14 508 12 565 16 578 14 600 16 649 12 676 14 701 10 755 10 807 15 824 13 850 16 872 15 909 18 935 16 957 20 990 18 1010 20 1077 13 1093 16 1120 12 1175 14 1206 10 1214 12 1266 7 1310 11 1352 5 1394 9 1440 1V35H0Z"/></svg>
</section>
<a class="wrap ed-entry" href="profil.html">{usericon}<b>Defterim</b><span id="ed-tease">Bugünün görevlerini gör, ilk rozetini kazan.</span><strong>Profilim →</strong></a>
<div class="wrap" id="d-home"></div><section class="wrap latest">{head('Son yazılar','Tüm yazılar','yazilar')}{grid(posts[:3])}</section>
<section class="wrap game-feature" aria-labelledby="game-title">
 <img src="assets/img/tramvay.webp" width="1672" height="941" loading="lazy" alt="">
 <div>
  <h2 id="game-title">Altın Toplayıcı</h2>
  <p>Tek başına İstanbul sokaklarına çık ya da arkadaşlarını iskeleye çağır. Bir dakikada en çok altını kim toplar?</p>
  <div class="race-buttons"><a class="button" href="iskele.html">{icon('gamepad')}Birlikte oyna</a><a class="button" href="altin-toplayici.html">Tek kişilik</a></div>
 </div>
</section>
<section class="wrap recent">{head('Defterden kısa notlar','Tüm notlar','notlar','feather')}
<div class="note-grid">{''.join(notecard(n,True) for n in notes[:3])}</div></section>"""
layout("index","",intro,home)
# Harita şablonu yeni pakette ayrı durur. Eski icerik klasörüyle de çalışır.
explore_path = SRC / 'kesfet.html'
explore_body = """<section class="wrap atlas">
 <div class="atlas-head"><div><h1>İstanbul’u keşfet</h1>
 <p>Bir durak seç. Beş bilmeceyi çözünce vapurdaki mektup senin.</p></div>
 <div class="passport"><div id="marks" aria-hidden="true"></div><strong id="stampCount" role="status">0 / 5 damga</strong></div>
 </div>
 <div id="chart">
  <img src="assets/img/bogaz.webp" width="1672" height="941" alt="İstanbul Boğazı’nın resimli haritası. İki kıyı arasında bir vapur seyrediyor.">
  <svg viewBox="0 0 1000 563" aria-hidden="true" preserveAspectRatio="none"><path d="M183 160 Q178 258 332 306 T191 464 Q544 517 680 187 Q927 179 841 395 Q628 468 542 272"/></svg>
  <div id="pins"></div>
 </div>
 <div class="atlas-foot">
  <p id="savetext">Damgaların bu tarayıcıda kalır.</p>
  <button id="letter">Mektubu aç</button>
  <a href="iskele.html">Arkadaşınla yarış <span aria-hidden="true">↗</span></a>
 </div>
 <noscript>Haritadaki bilmeceler için JavaScript’i aç.</noscript>
 <dialog id="station" aria-labelledby="clue-name">
  <button class="round" id="exit-station" aria-label="Haritaya dön">×</button>
  <div id="clue"></div>
 </dialog>
</section>"""
if explore_path.is_file():
    source = explore_path.read_text(encoding='utf-8-sig').strip()
    if source.startswith('<section') and 'id="chart"' in source:
        explore_body=source

layout('oyun','Oyun','Birlikte oyna veya tek kişilik oyuna gir.', f"""
<section class="wrap game-feature" aria-labelledby="game-title">
 <img src="assets/img/tramvay.webp" width="1672" height="941" alt="">
 <div>
  <small>İSTANBUL · 1–4 OYUNCU</small>
  <h1 id="game-title">Altın Toplayıcı</h1>
  <p>İskelede 60 saniyelik bir yarışa katıl. Aynı cihazda iki kişi oynayabilir veya arkadaşlarınla 2–4 kişilik bir oda kurabilirsin.</p>
  <div class="race-buttons"><a href="iskele.html" class="button">{icon('gamepad')}Birlikte oyna</a><a href="altin-toplayici.html" class="button">Tek kişilik</a></div>
 </div>
</section>
<div class="wrap"><a class="all-link" href="kesfet.html">{icon('compass')}Haritayı keşfet ve altın izini aç</a></div>
""",img='assets/img/tramvay.webp')
layout('404','Sayfa bulunamadı','Aradığın sayfa bulunamadı.',f"""
<section class="wrap">{heading('Bu sayfa bulunamadı','Ana sayfaya dönebilir veya yarışa katılabilirsin.')}
<div class="race-buttons"><a class="button" href="index.html">Ana sayfa</a><a class="button alt" href="iskele.html">Birlikte oyna</a></div></section>""")
layout('kesfet','İstanbul’u keşfet','Beş durak, beş bilmece ve Boğaz’da yarım kalmış bir hikâye.', explore_body,img='assets/img/bogaz.webp')

def archive(saved=False):
    title,desc,file = ("Kaydedilenler","Daha sonra okumak için ayırdığın yazılar bu tarayıcıda saklanır.","kaydedilenler") if saved else ("Yazılar","Üzerinde düşündüğüm sorular, küçük denemeler ve öğrendiklerim.","yazilar")
    topics = list(dict.fromkeys(p['cat'] for p in posts))
    tags = ''.join(f'<button data-cat="{esc(val)}" aria-pressed="false">{esc(val)}</button>' for val in topics)
    filters = f"""<div class="filters"><div class="topics"><button data-cat="" aria-pressed="true">Tümü</button>{tags}</div>
    <label class="sort"><select aria-label="Yazıları sırala"><option value="latest">En yeni</option><option value="oldest">En eski</option><option value="short">En kısa</option><option value="long">En uzun</option></select>{icon('chevron')}</label></div>"""
    empty = f"""<div class="empty" hidden>{icon('mark')}<h2>Henüz kayıtlı bir yazı yok</h2><p>Bir yazının üzerindeki yer imi simgesine dokunarak onu buraya ekleyebilirsin.</p><a href="yazilar.html" class="button">{icon('book')}Yazıları keşfet</a></div>"""
    body = f'<section class="wrap archive">{heading(title,desc)}{empty if saved else filters}<span class="sr" id="count" role="status"></span>{grid(posts)}</section>'
    if not saved:
        body=body.replace('</h1>',f'</h1><a class="random surprise" href="{posts[-1]["href"]}">{icon("dice")} Rastgele yazı</a>',1)
    layout(file,title,desc,body)
archive()
archive(True)

intro = 'Bazen bir fikir tek paragrafa sığar. Bunlar da defterimin kenarında birikenler.'
layout('notlar','Kısa notlar',intro,f"""<section class="wrap">{heading("Kısa notlar",intro)}<div class="note-grid">{''.join(notecard(n) for n in notes)}</div></section>""")
about = (SRC/'hakkimda.md').read_text(encoding='utf-8-sig').strip().split('\n\n',1)
layout('hakkimda','Hakkımda',about[0],f"""<section class="wrap about-page">
<div class="about-top"><div>{heading('Merhaba, ben <em>Evren.</em>',about[0])}</div><div class="about-art"></div></div>
<div class="prose">{md_blocks(about[1])}<a href="yazilar.html" class="button">{icon('book')}Yazıları keşfet</a></div></section>""")

def post_step(p, label, cls):
    return f'<a class="{cls}" href="{p["href"]}"><small>{label}</small>{esc(p["title"])}</a>'

for order,p in enumerate(posts):
    adjacent=[]
    if order+1<len(posts):
        adjacent.append(post_step(posts[order+1], '← Önceki yazı', 'earlier'))
    if order:
        adjacent.append(post_step(posts[order-1], 'Sonraki yazı →', 'later'))
    postnav='<nav aria-label="Yazılar arasında" class="post-steps">'+''.join(adjacent)+'</nav>' if adjacent else ''
    related = sorted([q for q in posts if q!=p], key=lambda q:q['cat']!=p['cat'])[:3]
    body = f"""<article class="article">
   <div class="article-intro">
    {meta(p)}
    <h1>{esc(p['title'])}</h1><p class="dek">{esc(p['desc'])}</p>
    <div class="controls"><div class="fonts"><button class="round" id="smaller" aria-label="Metni küçült">A−</button><button class="round" id="larger" aria-label="Metni büyüt">A+</button></div>
     {mark(p,True)}<button id="copy-url" title="Bağlantıyı kopyala" aria-label="Bağlantıyı kopyala" class="round">{icon('link')}</button>
    </div>
   </div>
   <img class="article-cover" src="{p['img']}" alt="" width="506" height="332">
   <div class="prose">{md_blocks(p['body'])}<div class="signature">Evren</div></div>
   {postnav}
   </article>
   <section class="d-comments wrap"></section><section class="page-trail wrap" data-reading="{p['id']}" hidden></section>
   <section class="wrap recent">{head('Okumaya devam et','Tüm yazılar','yazilar')}{grid(related)}</section>"""
    layout(p['href'][:-5], p['title'], p['desc'], body, 'yazilar', p['img'], p)
layout('profil','Profilim','Günlük görevlerini, rozetlerini ve seviyeni takip et.', """
<div class="wrap ed-shell">
 <div id="ed-root" aria-busy="true"><p role="status">Defterin açılıyor…</p><noscript>Profil için JavaScript’i etkinleştir.</noscript></div>
 <dialog id="ed-dlg" aria-labelledby="ed-title"></dialog>
</div>""")
for slug,title,sub in [
 ('oda','Evren’in Odası','Bir eşya seç. Pencereden İstanbul’a bak, gitarda birkaç akor çal ya da masadaki defteri aç.'),
 ('zihin','Zihin Atölyesi','Bir oyun seç. Her oyunun ilk başarılı turu sana günde 25 XP kazandırır.'),
 ('defterler','Yedi Defter','Yedi ayrı merak, yedi ayrı defter. Bir kapak seç ve sayfaları çevir.'),
 ('meydan','Meydan','Günün sorusuna katıl, oyunu ver ve ziyaretçi defterine bir iz bırak.'),
 ('sandik','Hatıra sandığı','Koleksiyonuna bak, geçmiş yılı hatırla ya da gelecekteki kendine yaz.'),
 ('hikaye','Kayıp Bilet','Bir vapur, iki kıyı ve her seçimde değişen bir hikâye.')]:
    layout(slug,title,sub,f'<section class="wrap d-main"><div id="d-stage" data-page="{slug}"><h1>{title}</h1><p>{sub}</p><noscript>Bu bölüm için JavaScript’i aç.</noscript></div></section>')
# RSS ve arama motorları için bağlantılar.
def write_xml(name, document):
    tree = ET.ElementTree(document)
    ET.indent(tree)
    tree.write(OUT/name, encoding='utf-8', xml_declaration=True)

feed=ET.Element('rss',version='2.0')
channel=ET.SubElement(feed,'channel')
for tag,value in [('title',NAME),('link',SITE),('description','Merak ettiklerim, öğrendiklerim ve kendi bakış açım.'),('language','tr')]:
    ET.SubElement(channel,tag).text=value
for post in posts[:30]:
    item=ET.SubElement(channel,'item')
    url=SITE+post['href']
    when=datetime.fromisoformat(post['day']).replace(hour=8,tzinfo=timezone(timedelta(hours=3)))
    for tag,value in [('title',post['title']),('link',url),('pubDate',format_datetime(when)),('category',post['cat']),('description',post['desc'])]:
        ET.SubElement(item,tag).text=value
    ET.SubElement(item,'guid',isPermaLink='true').text=url
write_xml('feed.xml',feed)
sitemap=ET.Element('urlset',xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
dates={q['href']:q['day'] for q in posts}
for name in [*pages,'iskele.html','altin-toplayici.html']:
    if name in ('404.html','kaydedilenler.html','profil.html'):
        continue
    entry=ET.SubElement(sitemap,'url')
    ET.SubElement(entry,'loc').text=SITE+('' if name=='index.html' else name)
    if name in dates:
        ET.SubElement(entry,'lastmod').text=dates[name]
write_xml('sitemap.xml',sitemap)
(OUT/'robots.txt').write_text('User-agent: *\nAllow: /\n\nSitemap: '+SITE+'sitemap.xml\n',encoding='utf-8')

(OUT / 'assets/arsiv.js').write_text('const DEFTER = '+data+';\n',encoding='utf-8')
for filename, source in pages.items():
    (OUT / filename).write_text(source,encoding='utf-8')
print(f"{len(posts)} yazı, {len(notes)} not ve V10 bölümleri hazır. Çıktı {OUT.name}/")
