# Veri (Data Desk): tabloyu al, özetle, kümele, anomaliyi yakala

**09.12.2026 · makale taslağı (yayın öncesi)**

![Data Desk ana ekran](../TR/ekran/veri-ana.png)

Data Desk, VectorFall'ın tablo uygulaması: CSV/Excel alır, özet istatistik çıkarır, gruplar, PCA ile kümeleri ayırır, anomali tarar. **16 model** — 5'i GPU, 10'u CPU, 1'i GPU+CPU.

## Ne işe yarar

Elindeki sayısal tabloyu tek akışta işler: sütun profili (ortalama, sapma, eksik), korelasyon, gruplama, iki boyuta indirme, anomali listesi ve grafik/tablo çıktısı. Ham veri değişmez; her adım ayrı bir model, her sonuç yeniden üretilebilir.

## Neden GPU, neden CPU

| Sınıf | Sayı | Modeller |
|---|---|---|
| GPU | **5** | `data.summary`, `data.group`, `data.pca`, `data.anomalies`, `data.anomalies.save` |
| CPU | **10** | `data.list`, `data.csv`, `data.dates`, `data.delete`, `data.extract`, `data.paste`, `data.samples.add`, `data.series`, `data.ticker`, `data.upload` |
| GPU+CPU | **1** | `data.rows` |

Sütun istatistiği, korelasyon matrisi, PCA özdeğer ayrışımı ve gruplama **kartta**; dosya okuma/yazma, tarih çözümleme, yapıştırma **işlemcide**. Ölçülen gerçek GPU kullanımı (aynı tablo, 54×10): `data.summary` 36,9 ms (35,2 ms GPU), `data.pca` 64,8 ms (63,0 ms GPU), `data.group` 3,2 ms (2,3 ms GPU). `data.anomalies` ise 0,6 ms'de döndü ve **GPU çekirdeği hiç çalışmadı** (`gpu_runs: 0`) — kayan medyan yolu işlemcide kalıyor.

## VectorFall içinde nasıl kullanılır

1. **Tabloyu al.** CSV/Excel sürükle ya da `data.upload`; kart listesinde satır sayısı, sayısal ve kategorik sütunlar görünür (`data.list`).
2. **Profili çıkar.** Satırda bir tabloya tıkla: sağ panelde sütun profili (ortalama, sapma, çeyrekler, eksik) ve korelasyon ısı haritası açılır (`data.summary`).
3. **Grupla.** Kategorik bir sütun seç, `data.group` grupları ve toplamları verir; sayısal sütunla gruplama **yapılmaz** (önce kategoriye çevir).
4. **Kümele.** `data.pca` noktaları iki boyuta indirir, açıklanan varyansı ve yükleri verir; renkler küme etiketidir.
5. **Anomali tara.** İzlemek istediğin sütunları seç (`--cols` zorunlu), `data.anomalies` sapmaları sıralar; kalıcı kayıt için `data.anomalies.save` sonucu tabloya yazar.

## Kodla kullanmak

Beş çağrı **bu kartta koşturuldu**; JSON'lar kısaltıldı.

### Tabloyu listele (CPU, 0,02 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/data.list \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"data.list","result":[{"id":"82d420d59a","name":"gozlem-genis.csv","rows":54,
 "numeric":["XU100","USDTRY","EURTRY","EURUSD","XAUUSD","GRAMALTIN","DJI","DAX","VIX","US10Y"],
 "categorical":["tarih"]}]}
```

### Özet (GPU, 36,9 ms)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/data.summary \
     -H 'Content-Type: application/json' -d '{"table":"82d420d59a"}'
```

```json
{"model":"data.summary","result":{"numeric":[
  {"name":"XU100","count":54,"missing":0,"mean":11590.8,"std":546.1},
  {"name":"USDTRY","count":54,"missing":0,"mean":50.0,"std":0.6},
  {"name":"EURTRY","count":54,"missing":0,"mean":55.7,"std":0.3}],
 "meta":{"rows":54}},"timing":{"wall_ms":36.9,"gpu_ms":35.2,"gpu_runs":1}}
```

### PCA (GPU, 64,8 ms)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/data.pca \
     -H 'Content-Type: application/json' -d '{"table":"82d420d59a"}'
```

```json
{"model":"data.pca","result":{"explained":[0.5717,0.232,0.0952,0.0622,0.0165,0.0126],
 "points":[[-3.317,-0.640],[-3.250,-0.868]]},"timing":{"wall_ms":64.8,"gpu_ms":63.0}}
```

İlk iki bileşen varyansın **%57,2 + %23,2 = %80,4**'ünü taşıyor; yani 10 sütunluk tablo iki boyutta büyük ölçüde temsil ediliyor.

### Anomali (0,6 ms — GPU'sız)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/data.anomalies \
     -H 'Content-Type: application/json' \
     -d '{"table":"82d420d59a","cols":["XU100","USDTRY","VIX"]}'
```

```json
{"model":"data.anomalies","result":{"headline":"1 unusual moment","detector":"rolling",
 "sentence":"1 stretch of XU100 / USDTRY / VIX break the pattern … at 2026-12-04: USDTRY was 51,
  but the expected value was about 50.31 (36.2x the typical error).",
 "check":"On planted glitches the rolling median caught 0 of 2 at a 1-in-100 alarm rate."}}
```

Python tarafında:

```python
import vf
r = vf.run("data.summary", table="82d420d59a")
print({c["name"]: round(c["mean"], 1) for c in r["numeric"][:3]})
```

## Anomali bekçisi kendini nasıl sınıyor

Bu, ürünün en dürüst tarafı: model yalnız sapma göstermiyor, **kendi testini de yazıyor**. 54 satırlık tabloda tek bir "olağandışı an" buldu — 4 Aralık 2026'da USDTRY 51, beklenen 50,31 (tipik hatanın 36,2 katı). Ama aynı çıktı şunu da söylüyor: yapay olarak yerleştirilen bozukluklarda kayan medyan, binde bir alarm oranında **2 bozukluğun 0'ını** yakaladı. Yani yöntem bu eşikte kırılgan; sonucu karar dayanağı yapmadan önce `detector` alanını ve `check` satırını okumak gerekiyor.

## Sınırlar

- **Grup için metin sütunu şart.** `data.group` sayısal sütunla çalışmaz; `--by` verilmezse `422 bad_params` döner (denendi).
- **Anomali için sütun listesi şart.** `--cols` olmadan çalışmaz (denendi); "tüm sütunları tara" seçeneği yok.
- **Demo medya ekleme bu makinede boş döndü.** `data.samples.add` → "0 photos, 0 music tracks added" (0,12 s); yani Veri tarafında örnek görsel/ses paketi kurulu değil.

## Bilinen eksikler

- Anomali modeli GPU sınıfında kayıtlı ama bu tabloda GPU çekirdeği çalışmadı; kartın hangi eşikten sonra devreye girdiği bu makalede ölçülmedi.
- `data.extract` (web tablosu çıkarma) ve `data.ticker` denenmedi; makalede yalnız adları var.
- Uygulama adı arayüzde "Data Desk" olarak duruyor; sözlükte karşılığı yok (diğer uygulamalarda "Ses Lab" gibi Türkçeleştirildi).
