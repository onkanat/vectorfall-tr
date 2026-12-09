# Rezervuar Lab: yankılı durum ağıyla sınıflandırma ve öngörü

**09.12.2026 · makale taslağı (yayın öncesi)**

![Rezervuar Lab ana ekran](../TR/ekran/rezervuar-lab-ana.png)

Rezervuar Lab, VectorFall'ın yankılı durum ağı (echo state network) uygulaması: sesten, görüntüden ve sayısal veriden sınıflandırma; seride yön tahmini. **18 model** — 4'ü GPU, 10'u CPU, 4'ü GPU+CPU.

## Ne işe yarar

Girdi akışını yüksek boyutlu, rastgele ama sabit bir nöron kümesine verir; kümenin dinamiği hafıza gibi çalışır. Yalnızca **çıkış katmanı** eğitilir (Ridge, `lam 0,01`). Sonuç: geriye yayılım yok, eğitim saniyenin altında. Varsayılan ağ: **400 birim · leak 0,35 · radius 0,9 · input_scale 0,8 · density 0,1 · 6 snapshot · seed 7 · ripple_grid 64 · substeps 3**.

## Rezervuar nedir, neyi eğitmez

İç bağlantılar başlangıçta rastgele atanır ve **sabit kalır**. Bu, "öğrenmeyen ama hatırlayan" bir yapı demek: ağın işi girdiyi zengin bir durum uzayına açmak, karar vermek değil. Karar çıkış katmanında verilir; bu yüzden aynı ağ hem sesi hem sayıyı hem görüntüyü işleyebilir, yalnız çıkış katmanı göreve göre değişir.

## Neden GPU, neden CPU

| Sınıf | Sayı | Modeller |
|---|---|---|
| GPU | **4** | `reservoir.train`, `reservoir.test`, `reservoir.forecast`, `reservoir.example.peek` |
| CPU | **10** | `reservoir.list`, `.get`, `.create`, `.update`, `.delete`, `.example.delete`, `.example.relabel`, `.from_photos`, `.series.get`, `.series.set` |
| GPU+CPU | **4** | `reservoir.demo`, `.example.add`, `.classify`, `.updown` |

Durum vektörü hesabı (matris çarpımı + snapshot) kartta; proje/örnek yönetimi işlemcide. Ölçüldü: 240 örneklik demo yüklemesi **5,8–17,2 s** (240 GPU koşumu, toplam GPU süresi 429,7 ms), eğitim **0,49 s** (390,9 ms) — yani örnek başına durum hesabı ~1,8 ms, karar 0,4 s.

## VectorFall içinde nasıl kullanılır

1. **Proje kur.** `reservoir.create` ile tür seç (`audio`, `image`, `numbers`, `series`); varsayılan ağ ayarları hazır gelir.
2. **Örnek ekle.** Dosya sürükle ya da demo veri kümesini yükle (`reservoir.demo`); her örnek bir etiket taşır.
3. **Ayarları gözden geçir.** Birim sayısı, sızıntı, yarıçap, yoğunluk, snapshot — çoğu görevde varsayılan yeterli; büyük veride birim artırılır.
4. **Eğit.** `reservoir.train` çıkış katmanını 5 katlı çapraz doğrulamayla çözer; karışma matrisi ve sınıf başına doğruluk aynı yanıtta gelir.
5. **Sına.** Yeni bir kayıt/dosya ile `reservoir.test`, ya da seri projesinde `reservoir.updown` ("çıkacak mı, inecek mi?").

## Kodla kullanmak

Üç çağrı **bu kartta koşturuldu**; JSON'lar kısaltıldı.

### Demo veri kümesini yükle (karma, 5,8–17,2 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/reservoir.demo \
     -H 'Content-Type: application/json' -d '{"which":"digits-spoken"}'
```

```json
{"model":"reservoir.demo","result":{"id":"b76f9fdf22","n":240},
 "timing":{"wall_ms":16150.3,"gpu_ms":429.7,"gpu_runs":240}}
```

Geçerli kümeler: `digits-spoken`, `digits-written`, `spy` (şema hatası bunları listeliyor).

### Projeyi oku (CPU, 0,02 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/reservoir.get \
     -H 'Content-Type: application/json' -d '{"project":"b76f9fdf22"}'
```

```json
{"model":"reservoir.get","result":{"name":"Spoken digits (FSDD)","kind":"audio","task":"classify",
 "reservoir":{"units":400,"leak":0.35,"radius":0.9,"input_scale":0.8,"density":0.1,"snapshots":6,"seed":7}}}
```

### Eğit (GPU, 0,49 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/reservoir.train \
     -H 'Content-Type: application/json' -d '{"project":"b76f9fdf22"}'
```

```json
{"model":"reservoir.train","result":{"classes":["0","1","2","3","4","5","6","7","8","9"],
 "counts":[24,24,24,24,24,24,24,24,24,24],"n":240,"folds":5,"features":2592,
 "train_acc":1.0,"chance":0.1,"ms":390.9,"cv":{"acc":0.95,"lam":0.01},
 "raw":{"acc":0.9167}}}
```

## Ölçülen örnek: konuşulan rakamlar

Demo küme "Spoken digits (FSDD)": **240 örnek**, 0–9 arası her rakamdan 24, hepsi wav. Yükleme 5,8–17,2 s (ilk koşu en yavaş); GPU payı sabit **398–430 ms / 240 koşum**; eğitim 0,49 s; **2.592 özellik**.

| Ölçüt | Değer |
|---|---|
| Çapraz doğrulama doğruluğu (rezervuar) | **%95,0** (5 kat, lam 0,01) |
| Aynı görev, ham özellikler | %91,67 |
| Eğitim doğruluğu | %100 |
| Şans düzeyi (10 sınıf) | %10 |

Karışma matrisindeki gerçek örüntü:

- **6 sınıfı en zayıf**: 24 örnekten 19'u doğru (%79,2); iki örnek 3'e, iki örnek 7'ye, bir örnek 8'e gitti.
- **2 sınıfı**: 21/24 doğru; bir örnek 4'e, iki örnek 6'ya.
- **3 sınıfı**: 23/24 doğru; bir örnek 2'ye.
- **Tek örnekli kaymalar**: 7→6, 8→6, 9→5.
- 0, 1, 4, 5 sınıfları tam doğru (24/24).

Yorum: rezervuar, ham özelliklere göre **3,3 puan** kazandırıyor; kayıpların tamamı akustik olarak birbirine yakın rakamlarda (6↔3, 6↔7, 2↔6).

## Sınırlar

- **Rezervuar ağırlıkları eğitilmez.** İç bağlantılar sabit; yalnız çıkış katmanı Ridge ile çözülür. Bu hız kazandırır ama ağın girdiye tam uyarlanmasını engeller.
- **Demo küçük.** 240 örnek laboratuvar doğrulaması için yeterli; gerçek uygulamada binlerce örnek gerekir.
- **Doğruluk tek başına yanıltıcı.** Sınıf dengesi tam (24/24) olduğu için yüksek oran kolay; karışma matrisine bakmadan karar verilmez.

## Bilinen eksikler

- `reservoir.test` ve `reservoir.classify` denenmedi: ikisi de **girdi dosyası** istiyor (`file`, `numbers`, `pcm16k`), demo küme içe gömülü olduğu için yol verilemedi; makalede yalnız eğitim/çapraz doğrulama sayıları var.
- `reservoir.forecast` / `reservoir.updown` (seri öngörüsü) hiç koşturulmadı; sınıflandırma tarafı anlatıldı.
- Görüntü ve sayısal proje türleri (`image`, `numbers`) denenmedi.
