# Evren’in Defteri

Türkçe bir kişisel blog. Ana sayfa, konu ve uzunluk filtreli arşiv, okuma listesi, kısa notlar, hakkımda bölümü ve ayrı yazı sayfaları içerir. Arama, açık ve koyu tema, metin boyutu, okuma ilerlemesi ve yer imleri tarayıcıda çalışır.

## İlk yayın

1. ZIP dosyasını bilgisayarında bir klasöre çıkar. `docs/index.html` dosyasını tarayıcıda açıp yazıları ve tarihleri gözden geçir. Başlangıç metinleri ve tarihleri düzenlenebilir örneklerdir.
2. [GitHub’da yeni bir depo oluştur](https://github.com/new). Örneğin `evrenin-defteri` adını seçebilirsin. Ücretsiz hesap için **Public** seç. Deponun varsayılan dalının `main` olduğunu kontrol et.
3. Bilgisayarındaki **docs** klasörünü içindekilerle birlikte deponun köküne yükle. GitHub’da **uploading an existing file** veya **Add file → Upload files** ile klasörü sürükleyip **Commit changes** seçeneğini kullan. GitHub’da yolun tam olarak `docs/index.html` olduğunu kontrol et.
4. Depoda **Settings → Pages** sayfasını aç. **Source** alanından **Deploy from a branch**, dal olarak **main**, klasör olarak **/docs** seç ve **Save** ile kaydet.
5. Yayın işlemi tamamlanınca yine **Settings → Pages** içindeki site bağlantısını aç. Adresi genellikle `https://KULLANICI.github.io/evrenin-defteri/` biçimindedir. GitHub Pages ayarında gösterilen bağlantı geçerlidir.

İlk yayın için Python kurulumu gerekmez. Tüm görseller, yazı tipleri ve kod dosyaları `docs` klasöründedir. Bağlantılar göreli olduğu için depo adını seçmekte özgürsün. Özel taslakları, hesap bilgilerini ve kişisel dosyaları herkese açık bir depoya ekleme. Kaynak klasörü `icerik` ve oluşturma aracı `olustur.py` bilgisayarında kalabilir. Tam proje yedeği için ZIP dosyasını sakla.

## Yazı eklemek ve düzenlemek

1. Bilgisayarında `icerik/yazilar` içindeki bir Markdown dosyasını kopyala. Dosya adında küçük İngilizce harf, rakam ve tire kullan. Örnek dosya adı `yeni-bir-bakis.md`. Mevcut bir yazıyı düzenlerken bağlantısının değişmemesi için dosya adını koru.
2. İlk beş satırı doldur. Başlıklarla ilk paragraf arasında ve her paragraftan sonra boş satır bırak. Örnekteki başlığı, tarihi ve metni kendine göre düzenle.

```md
Başlık: Yeni bir bakış
Tarih: 2026-12-20
Konu: Sanat
Görsel: fotograf.webp
Özet: Aynı pencereye farklı saatlerde bakınca neleri fark ederiz?

Sabah ışığını düşünerek başladım.

## İlk kare

Pencerenin kenarında küçük bir gölge vardı.

> Bir fotoğrafın saati, gölgesinde saklı.
```

3. Mevcut kapakları kullanabilir veya `docs/assets/img` içine kendi JPG, WebP ya da PNG dosyanı koyabilirsin. Görsel satırına dosyanın yalnızca tam adını uzantısıyla birlikte yaz. Dosya adı boşluk içermesin. Yatay, ana konusu ortada olan bir görsel tercih et.
4. `icerik/notlar.txt` içinde her satır bir kısa nottur. Alanları boşluklu dik çizgiyle ayır. Tarih, konu, başlık ve metin sırasını koru. Biyografi için `icerik/hakkimda.md` dosyasını düzenle.
5. [Python 3](https://www.python.org/downloads/) yüklü bir bilgisayarda ZIP’i çıkardığın ana klasörde terminal aç. Windows’ta `py olustur.py`, macOS veya Linux’ta `python3 olustur.py` çalıştır. Python 3.9 veya daha yeni bir sürüm yeterli. Ek paket gerekmez.
6. `docs/index.html` dosyasını yeniden aç. Güncel **docs** klasörünü GitHub’a yükle. Varsa yayından kaldırdığın eski yazının HTML dosyasını GitHub’dan da kaldır. Tarayıcıyla yüklerken önceden var olan ve artık yüklemediğin bir dosya depoda kalabilir.

Üretim aracı tüm Markdown yazılarını arşive ekler. İleri tarihli olanlar da hemen görünür. Henüz paylaşmayacağın taslakları içerik klasöründen ayrı tut. Arşiv, arama, tahmini okuma süresi ve son yazılar otomatik güncellenir. Otomatik üretilen HTML sayfalarında elle yaptığın değişiklikler bir sonraki üretimde kaybolur.

## Oyun

`docs/oyun/index.html` Altın Toplayıcı oyununun tek başına çalışan sürümüdür. Menüdeki **Oyun** sayfası onu sayfa içinde açar, “Tam ekran aç” bağlantısı ise doğrudan açar. Oyunun içinde gerçek kişi fotoğrafı ya da kayıtlı insan sesi yoktur. Karakterler bölümünden eklenen yüz ve ses kayıtları siteye yüklenmez, yalnızca o kişinin tarayıcısında kalır. Oyunu güncellemek için yeni dosyayı aynı adla `docs/oyun` klasörüne koy.

## Otomatik yayın (isteğe bağlı)

Bu ayarla yazıyı bilgisayarında Python çalıştırmadan, doğrudan GitHub’ın web sayfasından ekleyebilirsin. Site kendiliğinden yenilenir.

1. Depoya yalnızca `docs` değil projenin tamamını yükle: `icerik`, `docs`, `olustur.py` ve `README.md`.
2. **Settings → Pages** sayfasında **Source** alanını **GitHub Actions** olarak değiştir.
3. Depoda **Add file → Create new file** seç. Dosya adı kutusuna `.github/workflows/yayinla.yml` yaz ve `yayinla.yml` dosyasının içeriğini yapıştır. **Commit changes** seç.
4. Yeni yazı için `icerik/yazilar` klasöründe **Add file → Create new file** seç, `yeni-yazi.md` adıyla yazıyı yapıştır ve **Commit changes** seç. **Actions** sekmesinde yeşil tik çıkınca, yaklaşık bir dakika sonra, site güncellenmiştir.

Kapak görselini `docs/assets/img` klasörüne **Add file → Upload files** ile yükle. Başlık satırlarına `Taslak: evet` eklersen yazı yayına çıkmaz. Siteyi istersen yine bilgisayarından `olustur.py` ile de güncelleyebilirsin.

## RSS, site haritası, 404 ve adres

`olustur.py` her çalıştığında `feed.xml` (RSS), `sitemap.xml` ve `robots.txt` dosyalarını da üretir. Yazı sayfalarının sonunda önceki ve sonraki yazıya bağlantılar bulunur. `404.html` yanlış adrese gelenleri ana sayfaya yönlendirir. Mutlak adresler GitHub Actions içinde depo adından otomatik bulunur. Bilgisayarında çalıştırırken adres `olustur.py` içindeki varsayılan değerden gelir. Adresin farklıysa `SITE_URL` ortam değişkenini ayarla ya da o satırı değiştir. `robots.txt` yalnızca site bir alan adının kökünde yayınlanıyorsa arama motorlarınca okunur.

## Kullanım ve özelleştirme

- Aramayı büyüteçle veya Ctrl+K ile açabilirsin. Mac’te ⌘+K kullan. Esc pencereyi kapatır. Örneğin “aksam isigi” ile “Akşam ışığı” notunu bulabilirsin.
- Okuma listesi ve görünüm tercihleri aynı tarayıcıda, aynı site adresi için saklanır. Site verilerini temizlemek bu kayıtları da temizler. Bilgisayarda dosyaya çift tıklayarak açıldığında bazı tarayıcılar yer imlerini sayfalar arasında paylaşmayabilir. Yayında tüm sayfalar aynı site adresini kullanır.
- Ana sayfa metnini değiştirmek için `olustur.py` içinde “Dünya ticaretinden” ifadesini ara. Görünüm `docs/assets/site.css`, etkileşimler `docs/assets/site.js` dosyasındadır.
- Kendi bilgisayarında bağlantı davranışını sınamak istersen `py -m http.server 8000 --bind 127.0.0.1 --directory docs` komutunu kullan. Ardından [yerel önizlemeyi](http://127.0.0.1:8000/) aç. Mac veya Linux’ta `py` yerine `python3` yaz. Durdurmak için Ctrl+C kullan.
- Çizimler bu proje için oluşturuldu. Fraunces ve DM Sans yazı tiplerinin lisans metinleri `docs/assets/fonts` içindedir. Site harici analiz, reklam veya ziyaretçi hesabı kullanmaz.

[GitHub Pages yayın kaynağı kılavuzu](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [GitHub dosya yükleme kılavuzu](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)
