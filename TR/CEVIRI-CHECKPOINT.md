# Çeviri checkpoint — geri dönüş noktası

**Tarih:** 10.12.2026 (+03) · **Karar:** kullanıcı "kontrol noktası bulalım, geri gidelim" dedi → çalışma bu commit'e geri alındı.

## Checkpoint

| alan | değer |
|---|---|
| commit | `59ff80b` (vectorfall-tr, uzak ile aynı) |
| UI kuralı | 278 |
| sunucu kuralı | 58 |
| sözlük | UI 3.420 · sunucu 204 |
| yamalı JS | 44 / 44 dosya (2'si aynen kopya) |
| `node --check` | 0 kırık |
| kanvas | 33 `fillText` · 23 literal (22 çevrildi, 1 `JPEG`) |
| proxy | `:8093` → `:8092`, ikisi de 200 |

## Neyin geri alındığı

`59ff80b` sonrası eklenen **164 kural** (339 → 442) geri alındı. Gerekçesi: tek tek ölçülmeden, aynı turda üç ayrı toplu yama olarak yazıldı; ikisi canlıya hiç uygulanmadı, biri uygulandı ama doğrulanmadı. Kural stoğu büyüdükçe hangi yamanın neyi bozduğu izlenemez hale geldi.

Geri alım sonrası ölçüm: `node --check` 0 kırık, 44 dosya, proxy 200, plan paneli 59 KB ve Türkçe.

## Bundan sonra kural (tekrar etmemek için)

1. **Tek tur = tek dosya.** Bir turda yalnız bir panelin (ör. `plan-check.js`) metinleri çevrilir.
2. Her turda **sıra sabit**: kural yaz → `ui-yamala` → `node --check` (44 dosya) → proxy restart → **canlı ölçüm** (o panelin DOM'u) → commit.
3. Ölçüm olmadan "bitti" denmez; ölçüm yapılmadan kural eklenmez.
4. Toplu yama yok: aynı turda 20'den fazla kural eklenmez.
5. Geri dönüş her zaman bu dosyadaki commit'e yapılır.

## Doğrulama komutu (tek blok)

```sh
cd ~/Git/vectorfall && python3 bin/ui-yamala.py | tail -1
for f in TR/ui-dist/js/*.js; do node --check "$f" || echo "BOZUK $f"; done
pkill -f 'ceviri-proxy.py --port 8093'; sleep 1
python3 bin/ceviri-proxy.py --port 8093 --upstream 8092 &
sleep 2; curl -s -o /dev/null -w 'proxy %{http_code}\n' http://127.0.0.1:8093/
```

## Bilinen açık iş (ölçülmüş)

- Şablon içi (`${...}` arası) kapsam içi metin: **131 parça** — `TR/KABUL.md` "Kapsam düzeltmesi" bölümü.
- Tek sözcüklü etiketler (fotoğraf sürgüleri, bölge adları, birim ekleri) sözlük çıkarıcısının "en az iki sözcük" süzgecine takıldığı için hiç girmemiş — ayrı iş kalemi.
