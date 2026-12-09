# Fotoğraf Lab: 40 kare, 9 görünüm, gerekçeli otomatik ayar

**09.12.2026 · makale taslağı (yayın öncesi)**

![Fotoğraf Lab ana ekran](../TR/ekran/fotograf-lab-ana.png)

Fotoğraf Lab, VectorFall'ın fotoğraf uygulaması: kareyi geliştir, görünüm uygula, otomatik ayarın **neden** o değeri seçtiğini oku, arşivde benzerini bul. **26 model** — 9'u GPU, 17'si CPU.

## Ne işe yarar

Üç iş: **geliştirme** (pozlama, beyaz nokta, kontrast, netlik, tahıl, kırpma, döndürme), **otomatik ayar** (her kaydırıcı için gerekçe yazan bir öneri), **arşiv** (benzer/kopya bulma, CLIP kurulduysa kelimeyle arama). Demo arşivde **40 fotoğraf**, **9 hazır görünüm** (`none` dâhil 10 kayıt) hazır geliyor.

## Neden GPU, neden CPU

| Sınıf | Sayı | Modeller |
|---|---|---|
| GPU | **9** | `photo.auto`, `photo.straighten`, `photo.develop`, `photo.similar`, `photo.batch`, `photo.clip.index`, `photo.clip.search`, `photo.clip.dupes`, `photo.clip.selftest` |
| CPU | **17** | `photo.list`, `photo.upload`, `photo.delete`, `photo.rate`, `photo.looks`, `photo.look.save/delete/list`, `photo.edit`, `photo.edit.set/go/undo/redo/paste`, `photo.clip.install`, `photo.clip.like`, `photo.clip.status` |

Piksel işi kartta, **düzenleme geçmişi ve dosya** işlemcide. Ölçüldü: `photo.develop` tam kalitede **0,19 s** (766 KB JPEG), taslakta 0,09 s (258 KB); `photo.similar` 181 ms (176,9 ms GPU); `photo.auto` 0,58 s; `photo.straighten` 0,60 s. Dosya/meta tarafı: `photo.list` 0,12 s (40 fotoğraf), `photo.looks` 0,02 s, `photo.clip.status` 0,02 s.

## VectorFall içinde nasıl kullanılır

1. **Fotoğrafı seç.** Film şeridinden bir kare seç; sağda temel kaydırıcılar, altta geliştirme önizlemesi açılır.
2. **Otomatik ayar.** `Otomatik` düğmesi `photo.auto` koşar: pozlama, beyaz, siyah, sıcaklık, renk tonu için değer **ve gerekçe** gelir.
3. **Görünüm uygula.** `Görünümler` panelinden `vivid`, `film`, `noir`, `cinema`, `warm`, `cool` gibi hazır setlerden birini seç; kaydırıcılar setin değerleriyle dolar, sonra elle ince ayar yaparsın.
4. **Geliştir.** `photo.develop` önizleme (taslak) ya da tam kalite üretir; sonuç JPEG olarak döner. Kırpma, döndürme, maske de aynı çağrının parametresi.
5. **Arşivde ara.** `photo.similar` algısal hash ile kopyaya yakınları bulur; CLIP kuruluysa `photo.clip.search` ile "kum üstünde kale" gibi kelimelerle arayabilirsin.

## Otomatik ayar neden gerekçe yazıyor

`photo.auto` yalnız değer döndürmüyor, her kaydırıcı için **ölçüme dayalı cümle** yazıyor. Derawar Fort karesinde (1600×936):

```json
{"model":"photo.auto","result":{"photo":"8a3c864747",
 "adj":{"exposure":-0.05,"whites":0.46,"blacks":-0.16,"warmth":0.09,"tint":-0.06},
 "why":[{"slider":"whites","value":0.46,
         "because":"brightest 1% at 0.88: move the white point to 0.97"},
        {"slider":"exposure","value":-0.05,
         "because":"median brightness 0.69, brightest 1% 0.95: half way to mid-grey without clipping"}]}}
```

Aynı mantık doğrultmada da var: `photo.straighten` kadrajda güçlü çizgi bulamazsa **dokunmuyor** — "no clear horizon or vertical lines (best 1.7× and 1.9× the average; needs 2.5×): left alone". Yani araç "bir şey yapmış olmak için" döndürmüyor; eşiği geçmeyen sinyali açıkça raporluyor.

## Kodla kullanmak

Dört çağrı **bu kartta koşturuldu**.

### Arşivi listele (CPU, 0,12 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/photo.list \
     -H 'Content-Type: application/json' -d '{}' | head -c 200
```

```json
{"model":"photo.list","result":[{"id":"8a3c864747",
 "name":"Pakistan ancient site - Derawar Fort side view","w":1600,"h":936,
 "credit":{"author":"Rohaan Bhatti","licence":"CC BY-SA 3.0"}}]}
```

### Otomatik ayar (GPU, 0,58 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/photo.auto \
     -H 'Content-Type: application/json' -d '{"photo":"8a3c864747"}'
```

```json
{"model":"photo.auto","result":{"photo":"8a3c864747","adj":{"exposure":-0.05,"whites":0.46}}}
```

### Geliştir — JPEG olarak iner (GPU)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/photo.develop \
     -H 'Content-Type: application/json' \
     -d '{"photo":"8a3c864747","look":"film","full":true}' -o film.jpg
```

Ölçüm: `full:true` → **0,19 s · 765.683 bayt**; `draft:true` → 0,09 s · 257.873 bayt; `auto:true` → 0,18 s · 407.891 bayt. Üçü de `image/jpeg` (`ff d8 ff`) döndü — yani model metin değil, **doğrudan görüntü** üretiyor.

### Benzerini bul (GPU, 0,18 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/photo.similar \
     -H 'Content-Type: application/json' -d '{"photos":["8a3c864747"]}'
```

```json
{"model":"photo.similar","result":[],"timing":{"wall_ms":181.2,"gpu_ms":176.9,"gpu_runs":1}}
```

Boş liste bir hata değil: demo arşivde bu karenin kopyası yok.

## Ölçülen özet

| İş | Model | Süre | Çıktı |
|---|---|---|---|
| Arşiv listesi | `photo.list` | 0,12 s | 40 fotoğraf |
| Görünümler | `photo.looks` | 0,02 s | 9 hazır set + `none` |
| Otomatik ayar | `photo.auto` | 0,58 s | 5 kaydırıcı + gerekçe |
| Doğrultma | `photo.straighten` | 0,60 s | çizgi yoksa 0,00° |
| Geliştirme (tam) | `photo.develop` | 0,19 s | 766 KB JPEG |
| Benzerlik | `photo.similar` | 0,18 s | kopya yok |
| CLIP durumu | `photo.clip.status` | 0,02 s | model kurulu değil (0/40 indeksli) |

## Sınırlar

- **CLIP kurulu değil.** `photo.clip.status` → `{"model":false,"photos":40,"indexed":0}`. Kelimeyle arama (`photo.clip.search`) ancak `photo.clip.install` çalıştıktan sonra anlamlı; bu makinede kurulmadı.
- **Arşiv demo ile sınırlı.** 40 karelik paket; kendi arşivini `photo.upload` ile eklemen gerekir.
- **Geliştirme çıktısı ikili (binary).** `photo.develop` JSON değil JPEG döndürür; betikte `-o dosya.jpg` yazmayı unutursan çıktı bozuk görünür.

## Bilinen eksikler

- `photo.batch` (toplu dışa aktarma) ve `photo.clip.dupes` denenmedi.
- `photo.edit.*` geçmiş adımları (undo/redo/paste) arayüzden çalışıyor; bu makalede API'den koşturulmadı.
- Görünüm sayısı `photo.looks` çıktısından sayıldı (10 kayıt: `none, vivid, film, noir, cinema, warm, cool, faded, sepia, punch`); `photo.look.list` tür bazlı listesi denenmedi.
