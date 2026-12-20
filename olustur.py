"""Evren’in Defteri | Python 3.9+ ile çevrimdışı statik site üretimi."""
import json
import os
import re
import math
from datetime import date
from pathlib import Path
from html import escape as esc
from urllib.parse import quote
from xml.etree import ElementTree as ET

BASE = Path(__file__).resolve().parent
OUT = BASE / ("docs" if (BASE / "docs").is_dir() else "dist")
SRC = BASE / "icerik"
NAME = "Evren’in Defteri"
def site_url():
    """Yayın adresi. Önce SITE_URL, sonra GitHub deposu adı, yoksa varsayılan."""
    env = os.environ.get('SITE_URL')
    if env:
        return env.rstrip('/') + '/'
    repo = os.environ.get('GITHUB_REPOSITORY', '')
    if '/' in repo:
        owner, name = repo.split('/', 1)
        return f'https://{owner.lower()}.github.io/' + ('' if name.lower() == owner.lower() + '.github.io' else name + '/')
    return 'https://evrnkir.github.io/evrenin-defteri/'
SITE = site_url()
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
    if meta.get('Taslak', '').strip().lower() in ('evet', 'true', '1'):
        return None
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

posts = sorted([x for x in (read_post(p) for p in (SRC / 'yazilar').glob('*.md')) if x],key=lambda a:(a['day'],a['id']),reverse=True)
if not posts:
    raise ValueError('En az bir yazı gerekli.')
notes = [s.split(' | ',3) for s in (SRC/'notlar.txt').read_text(encoding='utf-8-sig').splitlines() if s.strip()]
notes.sort(reverse=True)
data = json.dumps({'posts':posts,'notes':notes},ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
nav = [('index','Ana sayfa'), ('yazilar','Yazılar'), ('notlar','Kısa notlar'), ('oyun','Oyun'), ('hakkimda','Hakkımda')]
brand = f'<a href="index.html" class="brand" aria-label="{NAME}, ana sayfa"><img src="assets/arma.svg" width="57" height="54" alt="">{NAME}</a>'
sprite = (OUT/'assets/icons.svg').read_text(encoding='utf8').replace('<svg ', '<svg width="0" height="0" style="position:absolute" aria-hidden="true" ')
pages = {}

def layout(file,title,desc,body,active='',img='assets/img/manzara.webp',post=None):
    current = active or file
    links = ''.join('<a href="'+path+'.html"'+(' aria-current="page"' if current==path else '')+'>'+label+'</a>' for path,label in nav)
    title = esc(title+' · '+NAME if title else NAME)
    meta = '<meta name="robots" content="noindex">' if file in ('kaydedilenler','404') else ''
    base = f'<base href="{SITE}">' if file == '404' else ''
    if post:
        meta += f'<meta property="article:published_time" content="{post["day"]}"><meta name="author" content="Evren">'
    pre = '<link rel="preload" as="image" href="assets/img/manzara.webp">' if file == 'index' else ''
    pages[file+'.html'] = f"""<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
{base}<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{esc(desc)}">
<meta name="theme-color" content="#fcfaf4">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:locale" content="tr_TR">
<meta property="og:type" content="{'article' if post else 'website'}">
<meta property="og:image" content="{SITE}{img}">
<meta property="og:url" content="{SITE}{file}.html">
{meta}
<link rel="icon" type="image/svg+xml" href="assets/arma.svg">
<link rel="alternate" type="application/rss+xml" title="{NAME}" href="feed.xml">
<link rel="preload" href="assets/fonts/Fraunces_400Regular.woff" as="font" type="font/woff" crossorigin>
{pre}
<script src="assets/theme.js"></script>
<link rel="stylesheet" href="assets/site.css">
<script src="assets/arsiv.js" defer></script>
<script src="assets/site.js" defer></script>
</head>
<body class="{'post' if post else file}">
<a class="skip" href="#icerik">İçeriğe geç</a>
{sprite}
<header class="header">
 <div class="wrap header-inner">
  {brand}
  <nav id="navigation" aria-label="Ana menü">{links}</nav>
  <div class="functions">
   <button class="round" id="open-search" aria-label="Sitede ara" title="Sitede ara (Ctrl K)">{icon('search')}</button>
   <a class="round saved-link" {'aria-current="page"' if file=='kaydedilenler' else ''} href="kaydedilenler.html" aria-label="Kaydedilenler" title="Kaydedilenler">{icon('mark')}</a>
   <span class="separator"></span>
   <button class="round" id="theme" aria-label="Koyu temaya geç" title="Koyu temaya geç">{icon('moon')}{icon('sun')}</button>
   <button class="round" id="mobile" aria-expanded="false" aria-controls="navigation" aria-label="Menü">{icon('menu')}{icon('close')}</button>
  </div>
 </div>
 {'<div class="progress" aria-hidden="true"></div>' if post else ''}
</header>
<main id="icerik" tabindex="-1">{body}</main>
<footer class="footer">
 <div class="wrap footer-inner">
  <div>{brand}<p>© {max(p['day'] for p in posts)[:4]} Evren</p></div>
  <nav aria-label="Alt menü">{links}<a href="kaydedilenler.html">Kaydedilenler</a><a href="feed.xml">RSS</a></nav>
 </div>
</footer>
<dialog id="finder" aria-label="Sitede ara">
 <div class="find-head">{icon('search')}<input type="search" id="query" placeholder="Yazılarda ve notlarda ara…" autocomplete="off" maxlength="160" aria-label="Arama metni"><button class="round" id="close-search" aria-label="Aramayı kapat">{icon('close')}</button></div>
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
   <div class="hero-actions"><a class="button" href="yazilar.html">{icon('book')}Yazıları keşfet</a>
    <a class="button alt random" href="{posts[-1]['href']}">{icon('dice')}Rastgele yazı</a></div>
  </div>
 </div>
 <svg class="edge" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 1440 35"><path d="M0 10L25 12 55 10 79 15 128 19 168 15 182 17 239 12 261 15 291 14 320 17 334 16 362 19 403 15 435 16 470 12 497 14 508 12 565 16 578 14 600 16 649 12 676 14 701 10 755 10 807 15 824 13 850 16 872 15 909 18 935 16 957 20 990 18 1010 20 1077 13 1093 16 1120 12 1175 14 1206 10 1214 12 1266 7 1310 11 1352 5 1394 9 1440 1V35H0Z"/></svg>
</section>
<section class="wrap latest">{head('Son yazılar','Tüm yazılar','yazilar')}{grid(posts[:3])}</section>
<section class="wrap recent">{head('Defterden kısa notlar','Tüm notlar','notlar','feather')}
<div class="note-grid">{''.join(notecard(n,True) for n in notes[:3])}</div></section>"""
layout("index","",intro,home)

def heading(title,desc):
    return f'<div class="page-head"><h1>{title}</h1><p>{esc(desc)}</p></div>'

def archive(saved=False):
    title,desc,file = ("Kaydedilenler","Daha sonra okumak için ayırdığın yazılar bu tarayıcıda saklanır.","kaydedilenler") if saved else ("Yazılar","Üzerinde düşündüğüm sorular, küçük denemeler ve öğrendiklerim.","yazilar")
    topics = list(dict.fromkeys(p['cat'] for p in posts))
    tags = ''.join(f'<button data-cat="{esc(val)}" aria-pressed="false">{esc(val)}</button>' for val in topics)
    filters = f"""<div class="filters"><div class="topics"><button data-cat="" aria-pressed="true">Tümü</button>{tags}</div>
    <label class="sort"><select aria-label="Yazıları sırala"><option value="latest">En yeni</option><option value="oldest">En eski</option><option value="short">En kısa</option><option value="long">En uzun</option></select>{icon('chevron')}</label></div>"""
    empty = f"""<div class="empty" hidden>{icon('mark')}<h2>Henüz kayıtlı bir yazı yok</h2><p>Bir yazının üzerindeki yer imi simgesine dokunarak onu buraya ekleyebilirsin.</p><a href="yazilar.html" class="button">{icon('book')}Yazıları keşfet</a></div>"""
    body = f'<section class="wrap archive">{heading(title,desc)}{empty if saved else filters}<span class="sr" id="count" role="status"></span>{grid(posts)}</section>'
    layout(file,title,desc,body)
archive()
archive(True)

intro = 'Bazen bir fikir tek paragrafa sığar. Bunlar da defterimin kenarında birikenler.'
layout('notlar','Kısa notlar',intro,f"""<section class="wrap">{heading("Kısa notlar",intro)}<div class="note-grid">{''.join(notecard(n) for n in notes)}</div></section>""")
about = (SRC/'hakkimda.md').read_text(encoding='utf-8-sig').strip().split('\n\n',1)
layout('hakkimda','Hakkımda',about[0],f"""<section class="wrap about-page">
<div class="about-top"><div>{heading('Merhaba, ben <em>Evren.</em>',about[0])}</div><div class="about-art"></div></div>
<div class="prose">{md_blocks(about[1])}<a href="yazilar.html" class="button">{icon('book')}Yazıları keşfet</a></div></section>""")

chrono = posts[::-1]
def pn(q, kind, label):
    return f'<a class="pn-{kind}" href="{q["href"]}"><span>{label}</span><strong>{esc(q["title"])}</strong></a>' if q else ''
for p in posts:
    i = chrono.index(p)
    older, newer = (chrono[i-1] if i else None), (chrono[i+1] if i < len(chrono)-1 else None)
    postnav = f'<nav class="post-nav" aria-label="Önceki ve sonraki yazı">{pn(older,"prev","← Önceki yazı")}{pn(newer,"next","Sonraki yazı →")}</nav>' if (older or newer) else ''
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
   <section class="wrap recent">{head('Okumaya devam et','Tüm yazılar','yazilar')}{grid(related)}</section>"""
    layout(p['href'][:-5], p['title'], p['desc'], body, 'yazilar', p['img'], p)
oyun_desc = 'Tarayıcıda oynanan 3D bir altın toplama oyunu. Kurulum gerekmez, istediğin an başlat.'
layout('oyun','Oyun',oyun_desc,f"""<section class="wrap game-page">{heading('Altın <em>Toplayıcı</em>',oyun_desc)}
<div class="game-box"><div class="game-start" id="game-start"><p>Oyun ilk açılışta biraz yer kaplar. Hazır olunca yükle.</p><div class="game-actions"><button class="button" id="game-load" type="button">{icon('dice')}Oyunu yükle</button><a class="button alt" href="oyun/index.html">Tam ekran aç</a></div></div>
<iframe id="game-frame" title="Altın Toplayıcı oyunu" allow="autoplay; fullscreen" allowfullscreen hidden></iframe></div>
<p class="game-note">Bilgisayarda WASD veya ok tuşlarıyla, telefonda ekrana dokunup sürükleyerek oyna. Telefonda en rahat deneyim için “Tam ekran aç” bağlantısını kullan.</p></section>""")
layout('404','Sayfa bulunamadı','Aradığın sayfa bulunamadı. Ana sayfadan devam edebilirsin.',f"""<section class="wrap notfound">{heading('Bu sayfa <em>bulunamadı</em>','Aradığın yazı taşınmış ya da hiç var olmamış olabilir. Ana sayfadan devam edebilirsin.')}
<div class="hero-actions"><a class="button" href="index.html">{icon('book')}Ana sayfa</a><a class="button alt" href="yazilar.html">Tüm yazılar</a></div></section>""")

DAYS = 'Mon Tue Wed Thu Fri Sat Sun'.split(); MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()
def rfc(day):
    d = date.fromisoformat(day)
    return f'{DAYS[d.weekday()]}, {d.day:02d} {MON[d.month-1]} {d.year} 08:00:00 +0300'
def write_xml(root, name):
    tree = ET.ElementTree(root); ET.indent(tree)
    tree.write(OUT / name, encoding='utf-8', xml_declaration=True)
rss = ET.Element('rss', version='2.0')
chan = ET.SubElement(rss, 'channel')
for k, v in (('title', NAME), ('link', SITE), ('description', 'Merak ettiklerim, öğrendiklerim ve kendi bakış açım.'), ('language', 'tr')):
    ET.SubElement(chan, k).text = v
for p in posts[:30]:
    item = ET.SubElement(chan, 'item'); url = SITE + p['href']
    ET.SubElement(item, 'title').text = p['title']
    ET.SubElement(item, 'link').text = url
    ET.SubElement(item, 'guid', isPermaLink='true').text = url
    ET.SubElement(item, 'pubDate').text = rfc(p['day'])
    ET.SubElement(item, 'category').text = p['cat']
    ET.SubElement(item, 'description').text = p['desc']
write_xml(rss, 'feed.xml')
latest = max(p['day'] for p in posts)
smap = ET.Element('urlset', xmlns='http://www.sitemaps.org/schemas/sitemap/0.9')
for loc, day in [(SITE, latest)] + [(SITE + f, latest) for f in ('yazilar.html', 'notlar.html', 'oyun.html', 'hakkimda.html')] + [(SITE + q['href'], q['day']) for q in posts]:
    u = ET.SubElement(smap, 'url'); ET.SubElement(u, 'loc').text = loc; ET.SubElement(u, 'lastmod').text = day
write_xml(smap, 'sitemap.xml')
(OUT / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n', encoding='utf-8')
(OUT / 'assets/arsiv.js').write_text('const DEFTER = '+data+';\n',encoding='utf-8')
for filename, source in pages.items():
    (OUT / filename).write_text(source,encoding='utf-8')
# Yalnızca bu aracın oluşturduğu, artık içeriği bulunmayan eski yazı sayfalarını kaldır.
for path in OUT.glob('yazi-*.html'):
    if path.name not in pages and '<body class="post">' in path.read_text(encoding='utf-8'):
        path.unlink()
print(f"{len(posts)} yazı, {len(notes)} not, {len(pages)} sayfa → {OUT.name}/")

