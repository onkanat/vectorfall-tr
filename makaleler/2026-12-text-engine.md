# Text Engine: 63 model, 17,6 MB korpus — ara, incele, öğren

**09.12.2026 · makale taslağı (yayın öncesi)**

![Text Engine ana ekran](../TR/ekran/text-engine-ana.png)

Text Engine, VectorFall'ın metin uygulaması: klasik roman külliyatını yükle, içinde ara, sözcük dağarcığını çıkar, gömme vektörleriyle benzerlik kur, n-gram ve sinir dil modeli eğit, üret. **63 model** — 19'u GPU, 23'ü CPU, 21'i GPU+CPU.

## Ne işe yarar

Üç iş tek ekranda: **arama** (tam sözcük ve BM25 pasaj sıralaması), **inceleme** (sözcük dağarcığı, bigram, konu, anlam haritası, ilişki testleri), **üretim** (Markov, n-gram LM, sinir LM, hat/pipeline). Örnek korpus "Twenty classic novels": 20 belge, 17.575.289 bayt, 3.950.131 token, 56.721 sözcük türü; indeks **0,8 saniyede** kuruluyor.

## Neden GPU, neden CPU

Vektör işi kartta, yapısal iş işlemcide:

- **19 GPU modeli**: `text.search`, `text.similar`, `text.embedmap`, `text.meaning`, `text.topics`, `text.pairs`, `text.table`, `text.bigrams`, `text.lm.build`, `text.lm.train`, `text.corpus.activate`, `text.corpus.paste`, `text.rel.*` (analoji, sözcük matematiği, eksen, arada, uyumsuz, çiftler, test), `text.undo`, `text.transform`.
- **23 CPU modeli**: `text.corpus.list/blank/delete/active`, `text.stats`, `text.vocab*`, `text.filter.*`, `text.read`, `text.source`, `text.extract`, `text.lm.status`, `text.tokens.merges`, `text.tokens.score`, `text.pipeline.save/list/check/delete`, `text.recipe.*`.
- **21 karma model**: `text.search` benzeri aramalarda vektör eşleştirme GPU'da, parça biçimlendirme CPU'da; `text.corpus.add/file/url/gutenberg`, `text.retrieve`, `text.trace`, `text.predict`, `text.generate`, `text.generate2`, `text.continue`, `text.pipeline.run/score/compare`, `text.transform.preview`, `text.tokens`, `text.near`, `text.embed.explain`, `text.rel.*` (bazıları).

Kural: **her token'a dokunan** iş GPU'ya, **kataloğa bakan** iş CPU'ya. Ölçüldü: `text.search` 6,63 ms (GPU), aynı sorgunun parça çıkarma adımı 6,2 ms; `text.similar` 44,9 ms; `text.bigrams` 0,37 s; `text.stats` 0,14 s (CPU).

## VectorFall içinde nasıl kullanılır

1. **Korpus seç.** Üst çubuktaki Korpus sekmesinden bir küme seç ya da yeni yükle (dosya, yapıştırma, URL, Gutenberg). Korpus karta alınmadan arama yapılmaz — `text.corpus.activate`.
2. **Ara (Bul).** "Sor" kutusuna sözcük yaz: isabet sayısı ve parça önizlemeleri gelir. Doğal dil sorusu için BM25 hattı (`text.retrieve`) devreye girer; her terimin ağırlığı (idf) ekranda görünür.
3. **İncele.** Sözcük listesinde eşiği kaydır, bir sözcüğe tıkla: sağındaki inceleme paneli önce/sonra bağlamını, eşdizimleri ve benzer sözcükleri gösterir.
4. **Model kur.** Dil modeli panelinde `text.lm.build` ile n-gram iskeletini kur, `text.lm.train` ile GPU'da eğit, `text.lm.status` ile izle; üretimi `text.generate2` ya da `text.pipeline.run` yapar.
5. **Üret ve kıyasla.** Hat (pipeline) kaydet, aynı istemi iki hatla koştur, `text.pipeline.score` ile puanla; dönüşümleri `text.transform` ile uygula, `text.undo` ile geri al.

## Kodla kullanmak

Aşağıdaki dört çağrı **bu kartta koşturuldu**; JSON'lar yer kazanmak için kısaltıldı, sayılar ve alan adları gerçek.

### Korpusu listele (CPU, 0,02 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/text.corpus.list \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"text.corpus.list","result":[{"id":"78cab5d462","name":"Twenty classic novels",
  "bytes":17575289,"docs":20,"active":true,
  "index":{"tokens":3950131,"vocab":56721,"built_s":0.8}}]}
```

### Ara (GPU, 6,63 ms · 1.117 isabet)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/text.search \
     -H 'Content-Type: application/json' \
     -d '{"corpus":"78cab5d462","q":"whale"}'
```

```json
{"model":"text.search","result":{"query":"whale","count":1117,"gpu_ms":6.63,"snippet_ms":6.2,
 "hits":[{"match":"WHALE","left":"or, THE ","right":".","doc":"Moby Dick; Or, The Whale"}]}}
```

### Benzer sözcükler (GPU, 44,9 ms)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/text.similar \
     -H 'Content-Type: application/json' \
     -d '{"corpus":"78cab5d462","word":"whale","k":5}'
```

```json
{"model":"text.similar","result":{"word":"whale","known":true,
 "items":[{"w":"sperm","sim":0.855},{"w":"ship","sim":0.752},{"w":"boat","sim":0.718},
          {"w":"stubb","sim":0.7},{"w":"whales","sim":0.698}]}}
```

### İstatistik (CPU, 0,14 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/text.stats \
     -H 'Content-Type: application/json' -d '{"corpus":"78cab5d462"}'
```

```json
{"model":"text.stats","result":{"words":3183355,"vocab":56721,"sentences":202648,
 "paragraphs":69841,"hapax":17255,"type_token":0.0154,"words_per_sentence":15.7,
 "reading_ease":72.2,"grade_level":7.1}}
```

Python tarafında (VectorFall'ın kendi istemcisi):

```python
import vf
r = vf.run("text.search", corpus="78cab5d462", q="whale")
print(r["count"], r["hits"][0]["doc"])
```

## Sınırlar

- **Her şey kart belleğinde.** 17,6 MB korpus + 3,95 M token birlikte durur; daha büyük külliyat için ayrı mimari gerekir.
- **Kanvas etiketleri çizim katmanında.** t-SNE haritası ve eksen yazıları veriye yazılmaz; ekran görüntüsünde görünür, dışa aktarılan veride görünmez.
- **Dil modeli eğitimi GPU'da ve uzun.** `text.lm.train` süresi korpus boyuyla artar; eğitim ortasında kart sıfırlanırsa iş kesilir (`text.lm.status` bunu söyler).

## Ölçülen örnekler (özet)

| İşlem | Model | Süre | Sonuç |
|---|---|---|---|
| Sözcük araması | `text.search` | 6,63 ms | 1.117 isabet ("whale") |
| Parça sıralaması | `text.retrieve` | 0,02 s | "hunting" idf 5,91 (53 pasaj) vs "man" idf 1,39 (4.905 pasaj) |
| Benzerlik | `text.similar` | 44,9 ms | sperm 0,855 · ship 0,752 · boat 0,718 |
| Bigram | `text.bigrams` | 0,37 s | "monte cristo" 1.099 · "jean valjean" 1.043 |
| İstatistik | `text.stats` | 0,14 s | 3.183.355 sözcük · 202.648 cümle · TTR 0,0154 |

## Bilinen eksikler

- Ekran görüntüsündeki t-SNE haritası yüklenene kadar panel boş görünür; makale görseli bu yüzden ana görünüm.
- `text.retrieve` yanıtı ölçüldü (0,02 s) ama **pasaj puanlarının** içeriden nasıl hesaplandığı (BM25 katsayıları) belgelenmedi; bu makalede yalnız gözlenen idf değerleri var.
