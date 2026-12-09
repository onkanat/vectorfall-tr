# Benzetim: bir milyon gelecek, tek cümlelik hüküm

**09.12.2026 · makale taslağı (yayın öncesi)**

![Benzetim ana ekran](../TR/ekran/benzetim-ana.png)

Benzetim (simulate), VectorFall'ın olasılık uygulaması: seri, durum makinesi, fiyat, kısıt çözücü, bütçe ve geçmiş — altı motor, tek çıktı biçimi: **bir yüzde, tek cümle, bir grafik.** **14 model** — 13'ü GPU, 1'i CPU.

## Ne işe yarar

"Ya şöyle olursa" sorusunu sayıya çevirir: bir milyon gelecek üretir, sonucu tek satırda söyler ("Projenin 30 günde bitme olasılığı **%63,8**"), yanına dağılımı çizer. Karar verirken "olur mu olmaz mı" yerine "hangi olasılıkla" sorusuna geçmenin en kısa yolu.

## Altı motor

| Motor | Ne yapar |
|---|---|
| `series` — Seri öngör | Sayı dizisini kutulara ayrılmış Markov zinciri olarak öğrenir, binlerce gelecek üretir |
| `states` — Durum makinesi | Etiketli durumlar + geçiş olasılıkları; zincirin Monte Carlo koşumu |
| `finance` — Hisse / finansal | Görgül Monte Carlo: sonuç konisi, VaR, düşüşler, hedefe ulaşma olasılığı |
| `solve` — Yürüyüş çözücüsü | Problemi değişken/kısıt olarak yazar; binlerce GPU yürüyücüsü kısıtlar tutana kadar yürür |
| `budget` — Bütçe ve tahminler | Kalemler düşük/olası/yüksek; toplamın bütçeyi aşma olasılığı |
| `history` — Tarihten | Kendi geçmişinden blok bootstrap; kendisi üzerinde geri test |

Yanında 15 hazır problem şablonu var (hastane vardiyası, teslimat rotası, çağrı merkezi kadrosu, proje bütçesi, satış geçmişi…).

## Neden GPU, neden CPU

Tek CPU modeli `sim.engines`: motor listesini ve alan şemalarını okur. Geri kalan 13'ü GPU+CPU karışık değil, **doğrudan GPU**: çünkü iş "binlerce yolu aynı anda yürütmek". Bir milyon senaryo, tek tek değil paralel üretilir; dağılımın kuyruğu (VaR, %80 güven) ancak yeterli sayıda yolla oturur.

## VectorFall içinde nasıl kullanılır

1. **Motor seç.** Soldan bir motor (seri, durum, finans, çözücü, bütçe, geçmiş) ya da hazır problem şablonu.
2. **Veriyi gir.** Tablo sütunu seç, sayıları yapıştır veya şablonun örnek verisini kullan.
3. **Koştur.** Sonuç: **yüzde**, tek cümlelik hüküm ve dağılım grafiği (histogram, koni, çizgi).
4. **Eşiği değiştir.** "30 gün" yerine "25 gün" yaz; olasılık anında yeniden hesaplanır.
5. **Karşılaştır.** İki senaryoyu yan yana koy (ör. 9 kişi vs 12 kişi çağrı merkezi) ve farkı oku.

## Kodla kullanmak

Altı çağrı **bu kartta koşturuldu**; JSON'lar kısaltıldı, cümleler sunucudan geldiği gibi (arayüzde Türkçeleşiyor).

### Motorlar (CPU, 0,02 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/sim.engines \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"sim.engines","result":{"engines":[{"id":"series","name":"Project a series",
 "fields":[{"k":"series","type":"text","label":"Your numbers (one per line or comma-separated)"}]}]}}
```

### Proje bitiş tarihi (GPU, 0,42 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/forecast.project \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"forecast.project","result":{"headline":"63.8%",
 "sentence":"There is a 63.8% chance that the project is complete in 30 days or less. Half the time it takes 29 days or less; to be 80% sure, plan for 32. The task that drives the uncertainty most is Build.",
 "tone":"warn","chart":{"type":"hist"}}}
```

### Emeklilik (GPU, 0,14 s)

```json
{"headline":"42.7%",
 "sentence":"In 42.7% of a million simulated futures your money lasts until 95. In the median future it runs out before then.",
 "tone":"bad","chart":{"type":"fan"}}
```

### Kuyruk (GPU, 0,12 s)

```json
{"headline":"6.8 min",
 "sentence":"On average people wait 6.8 minutes; 1 in 10 waits more than 17.2. The counters are busy 92% of the time.",
 "tone":"bad","chart":{"type":"hist"}}
```

### Doğum günü (GPU, 0,09 s)

```json
{"headline":"23 people","sentence":"With only 23 people in a room, it is more probable than not that two have the same birthday.","tone":"good","chart":{"type":"lines"}}
```

### Durum makinesi (GPU, 0,16 s)

```json
{"headline":"Recovered","sentence":"After 40 steps, most paths are in “Recovered” (76%). On average a path spends 18.4 steps in “Recovered”.","tone":"good","chart":{"type":"lines"}}
```

## Ölçülen özet

| Soru | Model | Süre | Hüküm |
|---|---|---|---|
| Proje 30 günde biter mi? | `forecast.project` | 0,42 s | %63,8 · medyan 29 gün · %80 için 32 |
| Birikim 95'e yeter mi? | `forecast.retirement` | 0,14 s | %42,7 (1 milyon senaryo) |
| Kuyrukta ne kadar beklerim? | `forecast.queue` | 0,12 s | ortalama 6,8 dk · %10 dilim 17,2 dk · gişeler %92 dolu |
| Kaç kişide doğum günü çakışır? | `forecast.birthday` | 0,09 s | 23 kişi |
| 40 adım sonra nerede? | `sim.states` | 0,16 s | %76 "Recovered" · ortalama 18,4 adım |
| Motor listesi | `sim.engines` | 0,02 s | 6 motor + alan şeması |

## Sınırlar

- **Sayı modelin varsayımlarına bağlı.** Bir milyon yol, girdiğin dağılımlar kadar iyi; "gerçek" değil "senin varsayımının sonucu".
- **Tek cümlelik hüküm kuyruğu gizler.** %80 güven için 32 gün der ama en kötü %5'lik dilim grafikte kalır; karar verirken grafiğe bakmak gerekir.
- **Şablon metinleri Türkçe.** 15 hazır şablonun başlıkları **ve** açıklama satırları sunucu sözlüğünden Türkçe geliyor. Kalan İngilizce: uygulama sayacı (`+ 2 other programs`).

## Bilinen eksikler

- `sim.counts`, `sim.custom`, `sim.budget`, `sim.formula`, `sim.history`, `sim.series`, `sim.solve`, `sim.finance` tek tek koşturulmadı; varsayılan senaryolarla dört örnek (`project`, `retirement`, `queue`, `birthday`) ve bir durum makinesi ölçüldü.
- Şablon açıklamaları tamam; kalan tek kalem uygulama sayacı (`+ 2 other programs`).
- `forecast.project` çıktısındaki "en çok belirsizliği sürükleyen görev: Build" ifadesi varsayılan veriye ait; kendi verinle değişir.
