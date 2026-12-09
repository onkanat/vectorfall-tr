# Çeviri durumu — 10.12.2026 00:20 (+03)

## Son durum (10.12 00:5x) — geniş ölçümle 14 panelde **0** gerçek kalem

Ölçüm: `--dump-dom` metin düğümleri **+ `title=`/`aria-label=`/`alt=`/`placeholder=`** nitelikleri; 2+ sözcüklü ve en az bir İngilizce işlev sözcüğü içeren satırlar. Veri dizeleri (fotoğraf başlıkları, korpus örnekleri, konsol kod yorumları, tablo kalem adları, URL'ler) kapsam dışı — **49 dize bilinçli İngilizce**.

| Tur | Gerçek kalan |
|---|---|
| Geniş tarama başlangıcı | 133 |
| Sözlük + ilk kurallar | 66 |
| Şablon kuralları (JS `${...}`) | 14 |
| Son (iş etiketi + fotoğraf ipuçları) | **0** |

### Neden bu kadar turladı — üç ölçüm hatası

1. **Dar filtre**: ilk tarama `title`/`aria-label` ipuçlarını hiç görmedi → "0" yanlış pozitifti.
2. **Ölü host**: `.107` reboot yiyince sayfalar boş kabuk (3 KB) döndü; tarama "0 kalan" sandı. Ders: ölçümden önce **sayfa boyutu** kontrol edilir (≥30 KB değilse panel yüklenmemiştir).
3. **Şablon körlüğü**: metinlerin bir kısmı JS'te `$\{...\}` ile kuruluyor (`${pct}% of peak`, `Lesson ${i} of ${n}`, `Drop ${k==="audio"?"audio":"image"} files here`). Sözlük tam eşleşmesi bunları tutmaz; kural motoru (regex, `${}` korunarak) gerekir.

### Kural yazma dersleri

- Kural yerine **kaçış karakteri (`"`) yazmak JS'i bozar** → `node --check` her turda koşulur (bir kez `reservoir.js` kırıldı, yakalandı).
- `^...$` çapalı sunucu kuralı, değer uzun bir metnin parçasıysa tutmaz → çapasız yaz.
- Kural, **kaynak JS'i** hedeflemeli (render edilmiş metni değil): `% of peak` → `% (tepe)` gibi ifade içi değişimler rakam eşleştirmesiyle değil, şablon parçasıyla yapılır.

## Ölçüm düzeltmesi (10.12 01:10) — önceki "0" eksik ölçümdü

İlk tarama yalnız **görünen metin düğümlerini** ve dar bir işlev-sözcüğü listesini sayıyordu. `title=` / `aria-label=` / `alt=` **ipuçları** ve tek işlev sözcüklü başlıklar kaçtı. Geniş tarama 133 metin buldu; **123'ü .107 ile çevrildi** (6 grup, 28 s), 10'u veri (fotoğraf/korpus adları, `cp.*` kod satırları) bilinçli atlandı.

Doğrulama **yarıda kaldı**: 192.168.1.107 (VectorFall konteyneri) 01:00'da ağdan düştü (`ping` %100 kayıp, SSH zaman aşımı). Bu yüzden son tarama boş sayfa gördü ve "0" sonucu geçersizdir. Statik doğrulama yapıldı: 111/123 metin sözlükte, 6 ipucu yamalı JS'te Türkçe (`Öğren ve bul`, `Ne bulduğunu gör`, `İmleç konumunda`, `Bu klipte çalıştır`, `rafa ekle`), İngilizce karşılıkları 0.

Host dönünce tek iş: 14 paneli yeniden taramak (komut `CEVIRI-DURUMU.md` §Yöntem) ve ekran görüntülerini yenilemek.

## Sonuç (ilk tur, dar ölçüm): 14 panelde görünen metin İngilizcesi 0

Ölçüm: her panel `--dump-dom` ile alındı, metin düğümleri çıkarıldı, 2+ İngilizce işlev sözcüğü içeren satırlar sayıldı. Kalan tek İngilizce **Konsol'daki kod yorumları** (3 satır) — kod çevrilmiyor, bilinçli.

| Aşama | Kalan metin |
|---|---|
| İlk tarama | 39 |
| `/api/simulate` sözlüğü sonrası | 32 |
| Sunucu sözlüğü + kurallar sonrası | 19 |
| UI sözlüğü + şablon kuralları sonrası | 4 |
| **Son** | **0** (kod hariç) |

## Bu turda eklenenler

- `TR/sunucu-sozluk.json` 118 → **151** tam eşleme · `TR/sunucu-kurallar.json` 13 → **30** kural (TOP500 "#1" cümlesi, kuvvet tahmini, bütçe sonucu, **ay adları**, "kW each…").
- `TR/ui/parca-40.json` 10 yeni dize · `TR/ui-kurallar.json` **22 kural** (JS şablonlarında `${...}` taşıyan cümleler). `bin/ui-yamala.py` artık bu dosyayı da uygular.

## Motor düzeltmeleri

1. **Kurallar sırayla birikiyor** (önce ilk eşleşen dönüyordu; ay adları ikinci geçiş ister).
2. **Sözlük birleştirme**: `ui-sozluk-birlestir.py` yalnız `parca-1..22` okuyordu → artık `parca-*.json`.
3. **Kimlik girdileri** (`s → s`, 19 adet) "çevrildi" sayılıp metni İngilizce bırakıyordu; silindi.
4. **Parça tuzağı**: `"of world real GDP (constant US$)"` cümle ortasına giriyordu → `"dünya reel GSYİH payı (sabit ABD$)"` + komşu şablon kuralı.

## Yerel model kullanımı

- `.107` (`qwen4-35b-a3b-q4km`): 16 uzun metin **7,8 s** — varsayılan çevirmen.
- `.105` (`qwen3.8-flash-next-iq3_s`, anahtarlı): aynı 16 metin **84,4 s** — ikinci görüş; 4 cümlede daha iyi ifade seçildi ("rezervuarda", "tek çalışmada", imperatif kipler).

## Eski notlar (09.12)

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
