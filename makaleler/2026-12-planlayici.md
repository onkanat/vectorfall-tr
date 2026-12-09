# Planner: çizelge, rota, takım — 15 hazır şablon

**09.12.2026 · makale taslağı (yayın öncesi)**

![Planner ana ekran](../TR/ekran/planlayici-ana.png)

Planner, VectorFall'ın planlama uygulaması: vardiya çizelgesi, adil takım dağıtımı, teslimat rotası, iş sırası, bütçe riski, kuyruk personeli. **11 model** — GPU yok, 7'si CPU, 4'ü GPU+CPU.

## Ne işe yarar

Elindeki iki tabloyu (kim/ne, hangi vardiya/durak) alır, kısıtları kurar, çözücüye verir ve **elle düzenlenebilir bir model metni** döndürür. Hazır 15 şablon var: `Hospital shifts`, `Team design and staffing`, `Fair teams or workshop groups`, `Delivery route (map points)`, `Visit order, cost = travel time`, `Visit order, cost = money`, `Visit order, cost = risk`, `Job order, cost = changeover time`, `Project budget risk`, `Project deadline`, `Queue or call-centre staffing`, `Odds from your own history`, `Will my series go up or down?`, `Classify my sound or sensor recordings`, `How will my group change?`

## Neden GPU yok, CPU ve karma yeter

Burada iş **tamsayı/karışık tamsayı programlama**: çözücü dallanıp budaklanır, matris çarpımı yapmaz. Bu yüzden:

| Sınıf | Sayı | Modeller |
|---|---|---|
| GPU | **0** | — |
| CPU | **7** | `plan.check`, `plan.examples`, `plan.save`, `problem.check`, `problem.formats`, `problem.template`, `problem.templates` |
| GPU+CPU | **4** | `plan.roster`, `plan.route`, `plan.teams`, `problem.solve` |

Karma işaretli dördü, tabloyu okuyup (CPU) modeli kurduğu ve çözdüğü (GPU'ya taşınabilen yoğun matris adımları) için iki tarafta görünüyor. Küçük problemlerde çözüm süresi zaten saniye altı.

## VectorFall içinde nasıl kullanılır

1. **Şablon seç.** "Şablonlar" panelinden bir problem seç (hastane vardiyası, teslimat rotası, adil takım…). Şablon, gerekli tabloların biçimini ve kısıtları getirir.
2. **Tabloları doldur.** Kişi/vardiya ya da durak/mesafe tablolarını yükle; `plan.check` (problem türü + tablolar) girdiyi çözümden önce denetler, eksik/yanlış sütunu o adımda söyler.
3. **Çöz.** `plan.roster` / `plan.route` / `plan.teams` modeli kurar ve çözer; sonuç model metni olarak gelir.
4. **Düzenle.** Metindeki katsayıları (örneğin açık bırakılan vardiyanın cezası) değiştirip yeniden çözebilirsin — "edit freely" bunun için.
5. **Tabloya çevir.** `plan.save` modeli tablo olarak kaydeder; çizelge/rota görünümünde takvim ya da harita üzerinde okunur.

## Kodla kullanmak

Beş çağrı **bu kartta koşturuldu**; JSON'lar kısaltıldı.

### Örnek veri (CPU, 0,02 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/plan.examples \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"plan.examples","result":{"roster":{"people":"name,max_shifts,skills,unavailable,prefers\nAna,5,nurse;senior,Sun,Early\nBen,5,nurse,,Night",
 "shifts":"shift,day,start,end,needed,skill\nEarly,Mon,07:00,15:00,2,nurse"}}}
```

Örnek: 10 kişi, 21 vardiya, 35 yuva; beceri (nurse/aide), izin günü ve tercih sütunları.

### Adil takımlar (karma, 0,51 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/plan.teams \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"plan.teams","result":{"kind":"teams",
 "model":"# Teams: 24 people into 4 teams of 6 …\nn = 24\nk = 4\nS = [1.6994,-0.9839,0.6261,…]"}}
```

`S` standardize edilmiş puan (takım toplamlarını dengeler), `C` kategori (departman) — ikisi de model metninde açıkça yazılı.

### Rota (karma, 0,45 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/plan.route \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"plan.route","result":{"kind":"route",
 "model":"# Route: 16 stops, round trip from the first one …\nN = 15\nD = [[0.0,15.712,12.958,…]]"}}
```

### Vardiya çizelgesi (karma, 1,0–1,5 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/plan.roster \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"plan.roster","result":{"kind":"roster",
 "model":"# Roster: 10 people, 21 shifts, 35 slots to fill …\nP = 10\nK = 35\nSHIFT = [0,0,1,1,2,…]"}}
```

`x[k]` = k. yuvada kim çalışıyor; **10 = yuva açık kalır ve 150 ceza yazar**. Yani "kimseyi bulamadım" da bir seçenek, ama bedava değil.

### Şablondan çöz (karma, 0,79 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/problem.solve \
     -H 'Content-Type: application/json' -d '{"id":"hospital-shifts"}'
```

```json
{"model":"problem.solve","result":{"kind":"roster",
 "model":"# Roster: 10 people, 21 shifts, 35 slots to fill …"}}
```

Python tarafında:

```python
import vf
r = vf.run("plan.roster")
print(r["kind"], r["model"].splitlines()[0])
```

## Çıktı neden metin

Çözücü, sonucu **kısıt modeli** olarak döndürür: değişkenler (`P`, `K`, `SHIFT`, `OK`), ağırlıklar ve "edit freely" notu. Bu bilinçli: plandaki her sayı elle değiştirilebilir kalsın, "kara kutu" olmasın. Tabloya çevirme işi `plan.save` ve arayüz görünümünün üzerinde.

## Ölçülen özet

| İş | Model | Süre | Çıktı |
|---|---|---|---|
| Örnek veri | `plan.examples` | 0,02 s | 10 kişi · 21 vardiya · 35 yuva |
| Adil takım | `plan.teams` | 0,51 s | 24 kişi → 4 takım × 6 |
| Rota | `plan.route` | 0,45 s | 16 durak, gidiş-dönüş, km matrisi |
| Vardiya | `plan.roster` | 1,0–1,5 s | 10 kişi · 35 yuva · açık yuva cezası 150 |
| Şablondan çözüm | `problem.solve` | 0,79 s | `hospital-shifts` → aynı çizelge |
| Şablon listesi | `problem.templates` | 0,01 s | 15 şablon |

## Sınırlar

- **Çıktı tablo değil, model metni.** Doğrudan Excel'e yapıştırılacak bir şey bekleme; `plan.save` ya da arayüz adımı gerekir.
- **Girdi tablo ister.** `plan.check` boş/yanlış sütunda çözümü başlatmaz; elle deneme-yanılma yerine önce doğrulama koşar.
- **Süre problem büyüklüğüyle artar.** 35 yuvalık örnek 1,0–1,5 s; yüzlerce yuva ve çoklu kısıtta süre uzar (bu makalede büyük örnek ölçülmedi).

## Bilinen eksikler

- `plan.save` (girdi: `{header, rows}`) ve `problem.formats` denenmedi; ikisi de şema hatasıyla parametre adını verdi, çözüm üretmedi.
- 15 şablonun tamamı tek tek çözülmedi; bir tanesi (`hospital-shifts`) uçtan uca doğrulandı.
- Uygulama adı arayüzde "Planner" olarak duruyor; Türkçe karşılığı sözlükte yok.
