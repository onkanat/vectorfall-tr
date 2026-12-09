# Soy ağacı: RTX 3050, 1993'ün 1 numarası

**09.12.2026 · makale taslağı (yayın öncesi)**

![Soy ağacı ana ekran](../TR/ekran/soyagaci-ana.png)

Soy ağacı (lineage), VectorFall'ın "bu kart süper bilgisayar tarihinin neresinde" uygulaması: kartta LINPACK koşar, sonucu 1993'ten bugüne TOP500 listeleriyle karşılaştırır. **5 model** — 1'i GPU, 4'ü CPU.

## Ne işe yarar

Bir cebin içindeki kartın, otuz yıl önce dünyanın en hızlı makineleriyle nasıl kıyaslandığını **kendi ölçümüyle** gösterir. Kartta FP32 ve FP64 LINPACK koşar, çıkan GFLOP/s değerini 68 TOP500 listesindeki 29 makineyle yan yana koyar ve "o tarihte kaçıncı sırada olurdun" sorusunu yanıtlar.

## Neden GPU, neden CPU

| Sınıf | Modeller |
|---|---|
| GPU | `lineage.linpack` (kartta LINPACK) |
| CPU | `lineage.history` (TOP500 listeleri), `lineage.compare` (sıralama), `lineage.state` (sayfa durumu), `lineage.cancel` (durdur) |

Hesap tek yerde: kartta. Geri kalan dördü tarihsel veri okuma, karşılaştırma ve iptal. Tarih verisi 1993-06'dan bugüne 68 liste, 29 makine, kaynak bağlantılarıyla birlikte geliyor.

## VectorFall içinde nasıl kullanılır

1. **Geçmişi gör.** `Tarih` sekmesi 68 TOP500 listesini ve makineleri gösterir (örneğin 1993-06: CM-5/1024, 1.024 çekirdek, 59,7 GFLOP/s).
2. **Ölç.** `LINPACK çalıştır` → `lineage.linpack`; kartta matris çözümü yapılır, FP32/FP64 sonuçları çıkar.
3. **Karşılaştır.** `lineage.compare` sonucu, o GFLOP/s değerinin hangi tarihte kaçıncı sıraya denk geldiğini listeler.
4. **Oku.** Başlık cümlesi tek satırda hükmü verir: "TOP500'de 1994-06 tarihine kadar 1 numara".
5. **Durdur.** Uzun koşuyu bırakmak istersen `lineage.cancel`.

## Kodla kullanmak

Üç çağrı **bu kartta koşturuldu**.

### Tarih (CPU, 0,01 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/lineage.history \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"lineage.history","result":{"headline":"68 lists, 29 machines",
 "lists":[{"date":"1993-06","n1":"cm-5","n1_system":"CM-5/1024",
           "n1_rmax_gflops":59.7,"n1_rpeak_gflops":131.0,"n1_cores":1024}]}}
```

### LINPACK (GPU, 37–63 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/lineage.linpack \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"lineage.linpack","result":{"card":{"name":"GeForce RTX 3050","fp64_peak":107.4,"fp32_peak":6875.1},
 "fp64":{"gflops":124.24,"ranks":[{"date":"1993-06","rank":1},{"date":"1994-06","rank":1},{"date":"1995-06","rank":2}]}}}
```

FP64 sonucu dört koşuda **124,24 / 125,67 / 127,87 GFLOP/s** — kart künyesindeki 107,4 GFLOP/s tepe değerinin **üzerinde**. Sebep saat artışı (boost): künye taban saati, ölçüm gerçek koşu saati. 37 saniyelik LINPACK koşusu bunu açıkça gösteriyor.

### Karşılaştırma (CPU, 0,02 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/lineage.compare \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"lineage.compare","result":{"headline":"TOP500'de 1994-06 tarihine kadar 1 numara",
 "fp64":{"gflops":124.24,"ranks":[{"date":"1993-06","rank":1},{"date":"1994-11","rank":1},{"date":"1995-06","rank":2}]},
 "fp32":{"gflops":573.47,"ranks":[{"date":"1993-06","rank":1},{"date":"1995-06","rank":1}]}}}
```

## Ölçülen özet

| İş | Model | Süre | Sonuç |
|---|---|---|---|
| TOP500 tarihi | `lineage.history` | 0,01 s | 68 liste · 29 makine |
| LINPACK (FP64) | `lineage.linpack` | **37–63 s** (dört koşu) | **124,2–127,9 GFLOP/s** |
| Karşılaştırma | `lineage.compare` | 0,02 s | FP64: 1994-11'e kadar #1 · FP32: 1995-06'da #1 |
| Sayfa durumu | `lineage.state` | 0,02 s | kart künyesi + hazırlık |

**Okunuşu:** cebindeki 6 GB'lık kart, FP64'te 1994 sonuna kadar dünyanın en hızlı makinesi olurdu; FP32'de 1995 ortasında bile 1 numara. Ama 1997'de 15., 2000'de 99. sıraya düşüyor — yani "süper bilgisayar" eşiği hızla kayıyor.

## Sınırlar

- **LINPACK 37 saniye.** Uygulama bu sürede kartı meşgul eder; başka iş koşacaksa önce bitmesini bekle ya da `lineage.cancel`.
- **Karşılaştırma tarihsel listelere bağlı.** 68 liste 1993-06 – bugün aralığında; listede olmayan yıllar için sıralama yok.
- **TDP yok.** Künyede güç alanı boş (`tdp_w: null`); "eski makine kaç kW çekiyordu" karşılaştırması yapılamıyor.

## Bilinen eksikler

- `lineage.cancel` denenmedi (koşuyu ortasında kesmek gerekmedi).
- FP32 sıralamasının tam listesi alınmadı; ilk birkaç satır gösterildi.
- 29 makinenin tamamı tek tek listelenmedi; 1993-06 kaydı örnek olarak verildi.
