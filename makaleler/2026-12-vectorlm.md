# VectorLM: prototip soru-cevap + basit graf — uyarı ekranın en üstünde

**09.12.2026 · makale taslağı (yayın öncesi)**

![VectorLM ana ekran](../TR/ekran/vectorlm-ana.png)

VectorLM, VectorFall'ın prototip metin uygulaması: karttaki korpustan soru sorar (BM25 pasajları + en iyi cümle) ve SQLite arkasında basit bir graf tutar. **9 model** — 7'si CPU, 2'si GPU+CPU.

## Ne işe yarar

Üç sekme:

- **Sor (ASK)** — `text.vectorlm.ask`: soruyu korpusta arar, en yakın pasajları ve (bulursa) tek cümlelik yanıtı verir; yanıtın korpustan mı yoksa dil modelinden mi geldiğini işaretler.
- **Graf (GRAPH)** — `graph.nodes`, `graph.edges`, `graph.neighbours`, `graph.node.add`, `graph.edge.add`, `graph.delete`, `graph.stats`: düğüm/kenar ekle, komşuları gör, say.
- **API** — VectorLM'i betikten, CLI'dan, MCP'den veya OpenAI uyumlu uçtan nasıl çağıracağını gösterir.

## Uyarı neden ekranın en üstünde

Arayüz her açılışta şu uyarıyı taşıyor (Türkçe):

> VectorLM geliştirme aşamasında bir prototiptir. Tam bir LLM değildir. Ciddi iş için kullanma. Ürettiği metin çoğu zaman zayıf, yanıtları sık sık yanlıştır. Çalışan bir LLM değil, laboratuvar aracı olarak kullan.

Aynı metin sunucu her yanıtla birlikte gönderiyor. Bu, üründeki en sağlıklı tasarım kararı: model yeteneğini olduğundan büyük göstermiyor.

## Neden GPU yok

Graf işlemleri ve BM25 sıralaması **indeks okuma**: sözlükten terim ağırlığı, SQLite'tan komşu listesi. Paralel matris işi yok; bu yüzden 7 model CPU'da. Yalnız iki model karma (`text.vectorlm.ask`, `text.vlm100` — ikincisi eski ad, aynı model): pasaj çıkarma CPU'da, dil modeli tarafı gerekirse kartta.

Ölçüldü: `ask` **0,10 s**, `graph.stats` 0,01 s, `graph.node.add` 0,03 s (11,1 ms), `graph.nodes` 0,01 s.

## VectorFall içinde nasıl kullanılır

1. **Korpus seç.** Soru sekmesinde üstteki korpus seçiciden bir küme seç ("Twenty classic novels" gibi); korpus karta alınmış olmalı.
2. **Sor.** Kutuya soruyu yaz, `Sor` düğmesine bas. Yanıtla birlikte **güven** değeri, kaynak belge ve pasaj konumu gelir.
3. **Grafa bak.** Graf sekmesinde düğüm ekle (`graph.node.add`), arasına kenar at (`graph.edge.add`), komşuları listele.
4. **Say.** `graph.stats` düğüm/kenar sayısını ve tür dağılımını verir; boş graf da geçerli bir yanıttır.
5. **API'den çağır.** API sekmesindeki örnekle aynı işi betikten yap; `text.vlm100` eski adıyla da çalışır.

## Kodla kullanmak

Dört çağrı **bu kartta koşturuldu**; JSON'lar kısaltıldı.

### Korpustan soru (karma, 0,10 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/text.vectorlm.ask \
     -H 'Content-Type: application/json' \
     -d '{"prompt":"When did the February winter storm hit Texas?"}'
```

```json
{"model":"text.vectorlm.ask","result":{"kind":"time","found":false,"answer":"","confidence":0.26,
 "sentence":"Bu korpustaki belgeler bunu açıkça yanıtlamıyor. En yakın pasajlar aşağıda.",
 "passages":[{"doc":"A Tale of Two Cities","byte":3077515,"score":11.18}]}}
```

Okunuşu: soru **zaman** tipinde sınıflandı, korpusta yanıt **bulunamadı** (`found:false`, güven 0,26), en yakın pasaj bir roman. Yani model "bilmiyorum" diyor ve elindeki en yakın metni gösteriyor — uydurmuyor.

### Grafa düğüm ekle (CPU, 0,03 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/graph.node.add \
     -H 'Content-Type: application/json' -d '{"kind":"project","label":"VectorFall"}'
```

```json
{"model":"graph.node.add","result":{"id":1,"label":"VectorFall","kind":"project","new":true},
 "timing":{"wall_ms":11.1,"gpu_ms":0.0,"gpu_runs":0}}
```

### Komşular / sayımlar (CPU, 0,01 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/graph.stats \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"graph.stats","result":{"nodes":0,"edges":0,"kinds":{},"relations":{},"backend":"sqlite"}}
```

### Sil (CPU, 0,03 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/graph.delete \
     -H 'Content-Type: application/json' -d '{"what":"node","id":1}'
```

```json
{"model":"graph.delete","result":{"deleted":true,"what":"node","id":1}}
```

## Ölçülen özet

| İş | Model | Süre | Sonuç |
|---|---|---|---|
| Soru | `text.vectorlm.ask` | 0,10 s | found=false, güven 0,26 |
| Düğüm ekle | `graph.node.add` | 0,03 s | id 1, `new:true` |
| Düğümleri listele | `graph.nodes` | 0,01 s | 1 düğüm, derece 0 |
| Sayımlar | `graph.stats` | 0,01 s | nodes/edges/kinds, backend sqlite |
| Sil | `graph.delete` | 0,03 s | `deleted:true` |

## Sınırlar

- **Yanıt üretmez, pasaj bulur.** `found:false` dürüst bir "bilmiyorum"; ama ciddi iş için yeterli değil — uyarı metni de bunu söylüyor.
- **Graf deposu boş başlıyor.** Düğüm/kenar elle eklenir; otomatik çıkarım yok.
- **Korpus sınırı.** "Twenty classic novels" gibi hazır küme; kendi belgeni yüklemek `text.corpus.*` modellerinden geçer (Text Engine makalesi).

## Bilinen eksikler

- `graph.edge.add` ve `graph.neighbours` denenmedi (kenar için ikinci düğüm gerekmesi ve parametre adları yüzünden); şema okundu.
- `text.vlm100` (eski ad) koşturulmadı; aynı modele gittiği model başlığından okundu.
- "API" sekmesindeki OpenAI uyumlu uç ayrıntısı bu makalede denenmedi.
