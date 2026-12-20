Başlık: Python’a bir soruyla başlamak
Tarih: 2026-11-27
Konu: Teknoloji
Görsel: veri.webp
Özet: Bir kargo tablosu, bir ortalama ve ilk bakışta fark etmediğim bir ayrıntı. Kod öğrenirken kullanmak istediğim küçük bir örnek.

Python öğrenirken karşıma sürekli aynı karar çıkıyor. Bir sonraki dersi mi açayım, yoksa öğrendiğim kadarıyla kendi merak ettiğim bir şeyi mi kurcalayayım? İkinci seçeneği denemek için lojistikten küçük bir soru seçtim. Bir kargo şirketi için ortalama teslim süresi ne kadar şey anlatır?

## Beş paketin hikâyesi

Tamamen hayalî iki teslimat listesi oluşturalım. İlkinde beş paketin beşi de üç günde ulaşıyor. İkincisinde dört paket birer günde, sonuncusu ise on bir günde teslim ediliyor. İki listenin de toplamı on beş gün. Beşe bölünce sonuç üç.

Aşağıdaki birkaç satır, her listenin ortalamasını ve en uzun teslimatını yan yana yazdırıyor.

```
rotalar = [[3, 3, 3, 3, 3], [1, 1, 1, 1, 11]]
for gunler in rotalar:
    ortalama = sum(gunler) / len(gunler)
    print(ortalama, max(gunler))
```

Sonuçlar ilk satırda 3.0 ve 3, ikinci satırda 3.0 ve 11. İki rota arasında seçim yapmam gerekse artık müşterinin ne beklediğini sormak isterdim. Bir açılışa yetişmesi gereken ürün mü taşıyorum? Yoksa çoğu paketin bir günde gelmesi benim için yeterince iyi mi?

## Tabloya geri dönmek

İlk başta kodu çalıştırdığım anda işin biteceğini düşünmek kolay. Oysa burada asıl ilgimi çeken kısım, on bir gün süren teslimatın arkasında ne olduğunu bilmemem. Belki yanlış girilmiş bir tarih var. Belki araç farklı bir güzergâh izledi. Belki de paketi teslim alacak kimse yoktu.

Bir sonraki denememde tabloya bir sütun eklerdim. Gecikmenin nedenini yazmak için. O sütunu doldurabilmek de muhtemelen bilgisayardan kalkıp birileriyle konuşmayı gerektirirdi. Kod öğrenmenin beni en çok heyecanlandıran taraflarından biri bu.
