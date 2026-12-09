# Desenler: yedi deney, tek kural — kartta hesapla, PNG döndür

**09.12.2026 · makale taslağı (yayın öncesi)**

![Desenler ana ekran](../TR/ekran/desenler-ana.png)

Benzetim (life), VectorFall'ın deney uygulaması: Gray-Scott tepkime-difüzyon, Hayat Oyunu, N cisim çekimi, Mandelbrot yakınlaştırma, Ising mıknatısı, Monte Carlo π, rastgele yürüyüşler. **8 model** — 7'si GPU, 1'i CPU.

## Ne işe yarar

Hepsi aynı sözleşmeyle çalışır: parametre al, kartta hesapla, **tek PNG kare** döndür. Animasyon istiyorsan döngüyü istemcide kurarsın; uygulama kare üretmekle sorumlu. Yedi deney, tek arayüz, tek çıktı biçimi — "hangi benzetimi denesem" sorusunu kurulum işine çevirmeden yanıtlar.

## Yedi benzetim, tek kural

| Kimlik | Ad | Parametre |
|---|---|---|
| `reaction` | Reaction–diffusion (Gray-Scott) | 4 — `size` 320 (128–512), `feed` 0,039, `kill` 0,058, `cmap` inferno |
| `life` | Hayat Oyunu | 2 |
| `nbody` | N cisim çekimi | 1 |
| `mandelbrot` | Mandelbrot yakınlaştırma | 2 |
| `ising` | Ising mıknatısı | 2 |
| `montecarlo` | Monte Carlo π | 1 |
| `walks` | Rastgele yürüyüşler | 3 |

Parametre şeması `life.list` içinde tanımlı; her model kendi aralığını taşıyor (örneğin ızgara 128–512 arası, varsayılan 320).

## Neden GPU, neden CPU

Yedi modelin hepsi **piksel/ızgara başına bağımsız hesap** yapıyor: stencil güncellemesi (tepkime-difüzyon, Ising), piksel başına iterasyon (Mandelbrot), çift etkileşimi (N cisim), nokta atışı (Monte Carlo), adım simülasyonu (yürüyüşler). Bu, kartın tam işi.

Tek CPU modeli `life.list`: hesaplama değil, **şema okuma**. Kural: yoğun sayısal iş karta, hafif erişim işlemciye.

## VectorFall içinde nasıl kullanılır

1. **Deneyi seç.** Soldaki listeden bir benzetim; parametre paneli şemasıyla birlikte açılır.
2. **Parametreleri ayarla.** Kaydırıcılar şemadaki aralıklara kilitli — olmayan bir değer giremezsin.
3. **Çalıştır.** `Çalıştır` tek kare üretir; görüntü karttan doğrudan gelir.
4. **Karşılaştır.** İki parametre setini yan yana kaydet, aynı ızgarada farkı gör.
5. **Döngü kur.** Animasyon için istemci tarafında adım 3'ü tekrarla (uygulama video/GIF üretmez).

## Kodla kullanmak

Dört çağrı **bu kartta koşturuldu**; hepsi `image/png` döndü.

### Şemayı oku (CPU, 0,02 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/life.list \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"life.list","result":[{"id":"reaction","name":"Reaction–diffusion",
 "params":[{"k":"size","default":320,"min":128,"max":512},{"k":"feed","default":0.039},
           {"k":"kill","default":0.058},{"k":"cmap","default":"inferno"}]}]}
```

### Hayat Oyunu (GPU, 0,87 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/life.game_of_life \
     -H 'Content-Type: application/json' -d '{}' -o hayat.png
```

### Mandelbrot yakınlaştırma (GPU, 1,96 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/life.mandelbrot_zoom \
     -H 'Content-Type: application/json' -d '{}' -o mandelbrot.png
```

### Monte Carlo π (GPU, 2,05 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/life.monte_carlo_pi \
     -H 'Content-Type: application/json' -d '{}' -o pi.png
```

## Ölçülen özet

| Model | Süre | Çıktı |
|---|---|---|
| `life.list` (CPU) | 0,02 s | 7 benzetim + parametre şeması |
| `life.nbody` | 0,70 s | 31.165 bayt PNG |
| `life.game_of_life` | 0,87 s | 27.774 bayt PNG |
| `life.mandelbrot_zoom` | 1,96 s | 175.222 bayt PNG |
| `life.monte_carlo_pi` | 2,05 s | 21.416 bayt PNG |

İlginç karşıtlık: **en uzun süren Monte Carlo π (2,05 s), en küçük çıktıyı üretiyor (21 KB)**. Nedeni basit — ızgara değil nokta dağılımı çiziyor; süre örnek sayısından geliyor. Mandelbrot ise 1,96 s'de 175 KB'lık yoğun bir desen üretiyor: aynı süre, çok farklı bilgi yoğunluğu.

## Sınırlar

- **Tek kare.** Video/GIF yok; animasyon istemcide döngüyle kurulur.
- **Ising ve rastgele yürüyüş ölçülmedi.** Tabloda yoklar; süreleri bu makalede doğrulanmadı.
- **Parametre aralıkları şemadan.** Değerler `life.list` tanımından okundu; uç değerlerin davranışı deneyle sınanmadı.

## Bilinen eksikler

- Kare çıktıları ikili (PNG); `-o` vermeden çıktı bozuk görünür.
- `life.reaction_diffusion` ve `life.random_walks` koşturulmadı (şema okundu).
- Kare boyutu (piksel) her model için ayrı ayrı not edilmedi; yalnız dosya boyutu ölçüldü.
