# Makale dizisi — VectorFall Türkçe

Her dosya bir uygulamayı anlatır: ne işe yarar · neden GPU/CPU · VectorFall içinde nasıl kullanılır · **bu kartta koşturulmuş** kod örnekleri · sınırlar · bilinen eksikler.

Sıra, okuma sırasıdır. "Durum" sütunu: **hazır** = kapı geçti, yayına alınabilir · **eksik var** = sonda "Bilinen eksikler" bölümü okunmalı.

| # | Makale | Uygulama | Model | GPU / CPU / karma | Durum | Dosya |
|---|---|---|---|---|---|---|
| 1 | Ses Lab | `sound` | 43 | 31 / 11 / 1 | hazır | `2026-12-ses-lab.md` |
| 2 | Metin Motoru (Text Engine) | `text` | 63 | 19 / 23 / 21 | hazır | `2026-12-text-engine.md` |
| 3 | Parçacık Lab | `particles` | 20 | 1 / 14 / 5 | eksik var | `2026-12-parcacik-lab.md` |
| 4 | Veri Masası (Data Desk) | `data` | 16 | 5 / 10 / 1 | eksik var | `2026-12-veri-data-desk.md` |
| 5 | Planlayıcı (Planner) | `plan` | 11 | 0 / 7 / 4 | eksik var | `2026-12-planlayici.md` |
| 6 | Fotoğraf Lab | `photo` | 26 | 9 / 17 / 0 | eksik var | `2026-12-fotograf-lab.md` |
| 7 | Rezervuar Lab | `reservoir` | 18 | 4 / 10 / 4 | eksik var | `2026-12-rezervuar-lab.md` |
| 8 | Fraktallar (Fractal Lab) | `fractal` | 20 | 7 / 13 / 0 | eksik var | `2026-12-fractal-lab.md` |
| 9 | Desenler | `life` | 8 | 7 / 1 / 0 | eksik var | `2026-12-desenler.md` |
| 10 | VectorLM | `vlm` | 9 | 0 / 7 / 2 | eksik var | `2026-12-vectorlm.md` |
| 11 | Makine | `machine` | 7 | 2 / 5 / 0 | eksik var | `2026-12-makine.md` |
| 12 | Konsol | `console` | 6 | 2 / 4 / 0 | eksik var | `2026-12-konsol.md` |
| 13 | Soy ağacı (Lineage) | `lineage` | 5 | 1 / 4 / 0 | eksik var | `2026-12-soyagaci.md` |
| 14 | Benzetim (Olasılık) | `simulate` | 14 | 13 / 1 / 0 | eksik var | `2026-12-benzetim-olasi.md` |

Toplam: **14 uygulama · 266 model** (`home` ve `models` uygulaması kendi modelini taşımıyor; her uygulamanın modelleri `GET /v1/models` toplamıyla doğrulandı).

## Yayın öncesi ortak kontrol

0. **Tek koşu yayınlanmaz.** Süre ve hız sayıları koşudan koşuya değişiyor (kartın boşta `P8`'den kalkması, çekirdek önbelleği). Kural: en az 3 koşu → ilki ısınma → **aralık** yazılır. Ölçülen örnekler: `machine.benchmark` 356–697 GFLOP/s · `machine.pcie` H2D 1,63–6,33 GB/s · `lineage.linpack` 37–63 s · `reservoir.demo` 5,8–17,2 s.
1. Ekran görüntüleri `TR/ekran/` altında; yayına giderken WebP'ye çevrilir.
2. Her makaledeki `curl` örneği yeniden koşturulur (sürüm değiştiyse sayılar güncellenir).
3. "Bilinen eksikler" bölümü ya kapatılır ya da yayın metninde açıkça bırakılır.
4. Ekranda kalan İngilizce varsa önce sözlüğe/kurala eklenir (şu an yalnız `#simulate` panelinde 15 şablon açıklaması + birkaç grafik alt yazısı kaldı) (`bin/ui-yamala.py` + `TR/ui/parca-*.json`), görüntü sonra yenilenir.

## Ölçüm defteri

Yerel taslak üretimi: `qwen4-35b-a3b-q4km` (`.107:8080`), `chat_template_kwargs.enable_thinking=false` → **17-23 s / ~700-920 kelime**. Doğrulama + kod + görsel + commit: makale başına **8-12 dk**. Ayrıntı: skill `urun-belge-serisi-uretimi`.
