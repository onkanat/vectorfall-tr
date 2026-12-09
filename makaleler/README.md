# Makale dizisi — VectorFall Türkçe

Her dosya bir uygulamayı anlatır: ne işe yarar · neden GPU/CPU · VectorFall içinde nasıl kullanılır · **bu kartta koşturulmuş** kod örnekleri · sınırlar · bilinen eksikler.

Sıra, okuma sırasıdır. "Durum" sütunu: **hazır** = kapı geçti, yayına alınabilir · **eksik var** = sonda "Bilinen eksikler" bölümü okunmalı.

| # | Makale | Uygulama | Model | GPU / CPU / karma | Durum | Dosya |
|---|---|---|---|---|---|---|
| 1 | Ses Lab | `sound` | 43 | 31 / 11 / 1 | hazır | `2026-12-ses-lab.md` |
| 2 | Text Engine | `text` | 63 | 19 / 23 / 21 | hazır | `2026-12-text-engine.md` |
| 3 | Parçacık Lab | `particles` | 20 | 1 / 14 / 5 | eksik var | `2026-12-parcacik-lab.md` |
| 4 | Veri (Data Desk) | `data` | 16 | 5 / 10 / 1 | eksik var | `2026-12-veri-data-desk.md` |
| 5 | Planner | `plan` | 11 | 0 / 7 / 4 | eksik var | `2026-12-planlayici.md` |
| 6 | Fotoğraf Lab | `photo` | 26 | 9 / 17 / 0 | eksik var | `2026-12-fotograf-lab.md` |
| 7 | Rezervuar Lab | `reservoir` | 18 | 4 / 10 / 4 | eksik var | `2026-12-rezervuar-lab.md` |
| 8 | Fractal Lab | `fractal` | 20 | 7 / 13 / 0 | eksik var | `2026-12-fractal-lab.md` |
| 9 | Desenler (Benzetim) | `life` | 8 | 7 / 1 / 0 | eksik var | `2026-12-benzetim.md` |
| 10 | VectorLM | `vlm` | 9 | 0 / 7 / 2 | eksik var | `2026-12-vectorlm.md` |
| 11 | Makine | `machine` | 7 | 2 / 5 / 0 | eksik var | `2026-12-makine.md` |
| 12 | Konsol | `console` | 6 | 2 / 4 / 0 | eksik var | `2026-12-konsol.md` |
| 13 | Lineage | `lineage` | 5 | 1 / 4 / 0 | yazılacak | — |

Toplam: **14 uygulama · 252 model** (uygulaması olmayan `forecast`, `models`, `home` model taşımıyor).

## Yayın öncesi ortak kontrol

1. Ekran görüntüleri `TR/ekran/` altında; yayına giderken WebP'ye çevrilir.
2. Her makaledeki `curl` örneği yeniden koşturulur (sürüm değiştiyse sayılar güncellenir).
3. "Bilinen eksikler" bölümü ya kapatılır ya da yayın metninde açıkça bırakılır.
4. Ekranda kalan İngilizce varsa önce sözlüğe eklenir (`bin/ui-yamala.py` + `TR/ui/parca-*.json`), görüntü sonra yenilenir.

## Ölçüm defteri

Yerel taslak üretimi: `qwen4-35b-a3b-q4km` (`.107:8080`), `chat_template_kwargs.enable_thinking=false` → **17-23 s / ~700-920 kelime**. Doğrulama + kod + görsel + commit: makale başına **8-12 dk**. Ayrıntı: skill `urun-belge-serisi-uretimi`.
