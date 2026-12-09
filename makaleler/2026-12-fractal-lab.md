# Fractal Lab: fraktal işle, 4K duvar kâğıdı, metnin kaos oyunu

**09.12.2026 · makale taslağı (yayın öncesi)**

![Fractal Lab ana ekran](../TR/ekran/fractal-lab-ana.png)

Fractal Lab, VectorFall'ın fraktal uygulaması: fraktal render, 4K duvar kâğıdı, fraktal sıkıştırma deneyi, fotoğrafta fraktal boyut ölçümü, metinde kaos oyunu (CGR) ve LZ77 karşılaştırması. **20 model** — 7'si GPU, 13'ü CPU.

## Ne işe yarar

Dört ayrı iş tek çatı altında:

- **Görüntü**: `fractal.render` ve `fractal.wallpaper` (palet seçimi: `rosso`, `inferno`, `ocean`, `electric`).
- **Ölçüm**: `fractal.dimension` — bir fotoğrafın kenar yapısının fraktal boyutu, rastgele kontrolüyle birlikte.
- **Metin**: `fractal.cgr` (kaos oyunu), `fractal.lz` (LZ77), `fractal.twins` (sıkıştırma ikizleri).
- **Arşiv**: `fractal.places` / `fractal.place.add` / `fractal.place.edit` — "bu nerede?" diye kaydedilen yerler, `fractal.region` ve `fractal.visit` ile.

## Fraktal boyut ne ölçer, kontrolü neden var

Fraktal boyut, kenar yapısının ölçekle nasıl değiştiğini tek sayıya indirir. Tek başına yorumlanmaz; yanında **kontrol** gerekir. Derawar Fort fotoğrafında ölçüm:

| Ölçüm | Değer |
|---|---|
| Fraktal boyut (gerçek kenarlar) | **1,794** (r² 0,99) |
| Ölçekler | 2, 4, 8, 12, 18, 27, 40, 60, 90 |
| Kenar payı | 0,092 |
| Kontrol (aynı sayıda kenar pikseli, rastgele dağıtılmış) | **1,863** (r² 0,982) |

Kontrol değeri **daha yüksek** çıktı. Yani bu ölçüm, "gerçek karmaşıklık" ile "yapay karmaşıklık"ı tek başına ayırmıyor. Aracın bunu açıkça yazması, sonucu karar dayanağı yapmadan önce iki kez düşünmen gerektiğini söylüyor.

## Neden GPU, neden CPU

| Sınıf | Sayı | Modeller |
|---|---|---|
| GPU | **7** | `fractal.render`, `fractal.wallpaper`, `fractal.compress`, `fractal.guided`, `fractal.place.add`, `fractal.search`, `fractal.similar` |
| CPU | **13** | `fractal.places`, `fractal.place.edit`, `fractal.place.delete`, `fractal.palettes`, `fractal.dimension`, `fractal.cgr`, `fractal.lz`, `fractal.twins`, `fractal.kfr`, `fractal.kfr.read`, `fractal.region`, `fractal.visit`, `fractal.visits` |

Piksel başına iş kartta; metin, palet ve arşiv işlemcide. Ölçüldü: `fractal.render` 0,06 s (800×600) → 0,13 s (varsayılan), `fractal.wallpaper` 4K **0,38 s**, `fractal.cgr` 6 MB metinde 1,07 s, `fractal.lz` 0,12 s, `fractal.dimension` 0,10 s.

## VectorFall içinde nasıl kullanılır

1. **Palet seç.** Dört palet var; renk durakları hazır.
2. **İşle.** `İşle` düğmesi `fractal.render` çağırır; görüntü ekranda büyür, fareyle yakınlaşınca ayrıntı yeniden hesaplanır.
3. **Duvar kâğıdı.** `4K` düğmesi `fractal.wallpaper` ile JPEG indirir.
4. **Ölç.** Bir fotoğraf seç, `fractal.dimension` fraktal boyutu **kontrolüyle** birlikte verir; grafikte iki eğri yan yana çizilir.
5. **Metin.** Sekmeyi "Metin"e al: `fractal.cgr` kaos oyunu görüntüsünü, `fractal.lz` LZ77 deneyini çalıştırır; `fractal.twins` iki metnin sıkıştırma ikizliğini gösterir.

## Kodla kullanmak

Beş çağrı **bu kartta koşturuldu**.

### İşle — PNG döner (GPU, 0,06 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/fractal.render \
     -H 'Content-Type: application/json' \
     -d '{"w":800,"h":600}' -o fraktal.png
```

Ölçüm: `w:800,h:600` → **0,06 s · 194.157 bayt PNG**; parametresiz → 0,13 s · 247.416 bayt. Çıktı `image/png` (`89 50 4e 47`).

### Duvar kâğıdı (GPU, 0,38 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/fractal.wallpaper \
     -H 'Content-Type: application/json' -d '{}' -o duvarkagidi.jpg
```

**0,38 s · 665.272 bayt · `image/jpeg`**.

### Fraktal boyut + kontrol (CPU, 0,10 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/fractal.dimension \
     -H 'Content-Type: application/json' -d '{"photo":"8a3c864747"}'
```

```json
{"model":"fractal.dimension","result":{"dimension":1.794,"r2":0.99,
 "sizes":[2,4,8,12,18,27,40,60,90],"counts":[8656,3254,1138,566,263,128,63,27,8],
 "edge_share":0.092,"shuffled_dimension":1.863,"shuffled_r2":0.982,
 "note":"Edges = the strongest 10% of brightness changes…"}}
```

### Metnin kaos oyunu (CPU, 1,07 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/fractal.cgr \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"fractal.cgr","result":{"occurrences":5999999,"bytes":6000000,"depth":2,
 "over":[{"char":" ","count":1007020,"share":0.1678},
         {"char":"e","count":573024,"share":0.0955},
         {"char":"t","count":407560,"share":0.0679}]}}
```

### LZ77 deneyi (CPU, 0,12 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/fractal.lz \
     -H 'Content-Type: application/json' -d '{}'
```

Yanıt, sıkıştırma deneyinin üzerinde çalıştığı metni döndürür (kitap sayfası örneği).

## Ölçülen özet

| İş | Model | Süre | Çıktı |
|---|---|---|---|
| Render 800×600 | `fractal.render` | 0,06 s | 194.157 bayt PNG |
| Render (varsayılan) | `fractal.render` | 0,13 s | 247.416 bayt PNG |
| 4K duvar kâğıdı | `fractal.wallpaper` | 0,38 s | 665.272 bayt JPEG |
| Fraktal boyut | `fractal.dimension` | 0,10 s | 1,794 (kontrol 1,863) |
| Kaos oyunu | `fractal.cgr` | 1,07 s | 6.000.000 bayt, derinlik 2 |
| LZ77 | `fractal.lz` | 0,12 s | örnek metin |

## Sınırlar

- **Yer arşivi boş.** `fractal.places` → `{"places":[]}`; ekleme/silme modelleri hazır ama kayıt yok.
- **`fractal.compress` ve `fractal.guided` denenmedi.** Fraktal sıkıştırma laboratuvarı ile "sıkıştırmaya dayalı yazma" bu makalede ölçüm dışı.
- **Fraktal boyut ayırt etmiyor.** Gerçek kenar 1,794, rastgele kontrol 1,863 — karşılaştırma olmadan tek sayı anlamsız.

## Bilinen eksikler

- Render/duvar kâğıdı çıktıları ikili (PNG/JPEG); betikte `-o` vermeden çıktı bozuk görünür.
- `fractal.search` (kelimeyle yer bul) ve `fractal.similar` denenmedi — arşiv boş olduğu için anlamlı sonuç üretemezdi.
- `.kfr` biçimi (`fractal.kfr`, `fractal.kfr.read`) hiç denenmedi.
