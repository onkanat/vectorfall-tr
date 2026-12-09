# Çeviri durumu — 09.12.2026 22:40 (+03)

## Biten

- 14 makale yazıldı (`makaleler/`), README sırayı tutuyor, 266 model doğrulandı.
- `#simulate` paneli: `/api/simulate` içindeki **69/71** metin Türkçe (2'si bilinçli: `Model`, `Problem`).
- 14 ekran görüntüsü `TR/ekran/` altında yenilendi; `desenler-ana.png` ayrıldı (Desenler ≠ Benzetim).

## Ölçüm dersi (makalelere işlendi)

Tek koşu yayınlanmaz. Aynı model, kartın `P8` boşta durumundan kalkışına göre iki katına kadar farklı sonuç veriyor:

| Model | İlk koşu | Isınmış |
|---|---|---|
| `machine.benchmark` (sgemm) | 356 · 538 GFLOP/s | **691,5–696,7** (medyan 694,1) |
| `machine.pcie` (H2D) | 1,63 GB/s | **6,32–6,33 GB/s** |
| `lineage.linpack` | 62,8 s | 37–38,5 s (FP64 hep 124–128 GFLOP/s) |
| `reservoir.demo` | 17,2 s | 5,8–7,7 s (GPU payı hep 398–430 ms) |

Kural `makaleler/README.md` madde 0'a yazıldı.

## Kalan iş: ekranlarda İngilizce

DOM taraması (14 panel, `--dump-dom`) — kod/örnek/roman alıntısı hariç kalan gerçek arayüz metinleri:

| Panel | Kalan metin | Örnek |
|---|---|---|
| `plan` | ~9 | "Start from a template", 15 problem şablonu açıklaması |
| `simulate` | ~8 | 15 şablon açıklaması + sonuç cümlesi ("There is a 22% chance…") |
| `reservoir` | ~6 | "Drop audio files here (up to 5,000), or click to choose" |
| `lineage` | ~6 | "#1 on every TOP500 list from June 1993…", NWT/Cray künyeleri |
| `particles` | ~8 | "The map uses real GDP growth (constant US$), so it shows…" |
| `vlm` | ~3 | "Continue with the LM", BM25 açıklaması |
| `photo` | ~2 | "Near-identical photos (bursts, re-saves, crops) grouped by…" |
| `sound` | ~2 | "Run on that clip" |
| `text` | ~2 | "Answers come from the documents in …" |

Toplam ≈ **40 uzun paragraf**. Çoğu JS'te **parça parça** (concatenation) duruyor: bir cümle birden çok literal'e bölünmüş.

## Bilinen tuzak: parça çevirisi dilbilgisi bozuyor

`TR/ui/parca-4.json` içinde `"of world real GDP (constant US$)" → "dünya reel GSYİH'sinden (sabit ABD$)"` girdisi var. Cümle iki literal'e bölündüğü için sonuç:

> "…which countries will gain share **dünya reel GSYİH'sinden (sabit ABD$)**?"

Yani parçayı çevirmek yetmiyor: **komşu literal de çevrilmeli**, yoksa cümle yarı İngilizce kalıyor. Kural: bir literal'i çevirirken cümleyi `TR/ui-dist/js` içinde `grep` ile bul, parçaları birlikte çevir.

Çakışma taraması: 3.355 sözlük girdisinden 223'ü başka bir literal'in içinde geçiyor; çoğu zararsız (HTML/şablon kalıntısı), ama yukarıdaki gibi cümle ortası parçalar tek tek gözden geçirilmeli.

## Sıradaki tur

1. `plan` + `simulate` şablon açıklamaları (23 metin) — kullanıcı onayına sunulacak.
2. `reservoir`, `lineage`, `particles`, `vlm`, `photo`, `sound`, `text` (~17 metin).
3. Parça çevirisi kuralına göre komşu literal taraması; yarı İngilizce cümle avı (`grep` ile "gain share", "so it shows" gibi kalıplar).
4. Yeniden ekran görüntüsü + DOM taraması: hedef **0** İngilizce arayüz metni.
