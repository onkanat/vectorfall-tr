# Çeviri durumu — 10.12.2026

**Hüküm:** 15 panelin geniş taramasında **gerçek arayüz İngilizcesi 0**. Uygulama kodu ve çalıştırılabilir örnekler dokunulmadı (ölçüldü). Kalan 15 şablon parçası yalnız nadir durumlarda (boş panel, hata) görünür.

Bu dosya **durum**tur, günlük değil. Eski tur günlüğü: `TR/CEVIRI-DURUMU-ARSIV-20261209.md`. Geri dönüş noktası: `TR/CEVIRI-CHECKPOINT.md`. Sapma kaydı: `TR/SAPMA-RAPORU.md`.

## 1. Ölçüm — geniş tarama (15 panel)

`--dump-dom` metin düğümleri **+ `title=` / `aria-label=` / `alt=` / `placeholder=`** nitelikleri, 15 rota, render kapısı yeşil (53–210 KB, 2.982–6.937 etiket).

| ölçüm | sayı |
|---|---|
| ham İngilizce satır | 61 |
| veri (fotoğraf adları, örnek CSV, korpus sözcükleri, müze URL'si) | 38 |
| kod / şablon artığı | 19 |
| kalan 6 satır | yine **veri** (`Arabian horse…`, `Retro computer…`, `Risk: rework after audit, 5000…`, `the, of, and…`, `museum.ipsj.or.jp…`, konsol çıktısı) |
| **gerçek UI kalemi** | **0** |

Sınıflandırma kuralı: veri ve kod satırları çevrilmez; "ham sayı" hüküm değildir, hüküm **gerçek UI** sayısıdır.

## 2. Panel bazında bilinen kalanlar

Bunlar bilinçli bırakıldı: sunucu verisi veya teknik ad.

| panel | kalan |
|---|---|
| Planlayıcı | `Route`, `Roster`, `Reference`, `Copy as...`, `Save as table` |
| Ses Lab | `Tempo`, `Karaoke` (efekt adı) · `18 effects`, `Version`, `Length`, `original`, `added … ago` |
| Konsol | 5 örnek başlığı: `Hello, card`, `CPU vs GPU race`, `Make art: a Julia set`, `A million random walks`, `Edge-detect a photo` |
| Benzetim | `+ 2 other programs` |

## 3. Altyapı (ölçülen)

| katman | sözlük | kural |
|---|---|---|
| arayüz (`ui`) | 3.420 | **399** |
| sunucu (`sunucu`) | 204 | 58 |

Yamalı dosya: **44/44** JS + `index.html`. Çeviri reposu: `~/Git/vectorfall-tr` · kaynak: `~/Git/vectorfall` (upstream klonu temiz, `TR/` ve `bin/` git dışı → `git pull` etkilenmez).

## 4. Kapılar (her turda koşulur)

| kapı | sonuç |
|---|---|
| `node --check` (44 dosya) | **0 kırık** |
| kod dokunulmazlığı (örnek kod bloğu farkı) | **0** — `bin/ui-yamala.py` içindeki `kod_koru` yamadan sonra upstream'den geri koyar |
| `id` / `class` kümesi | upstream ile birebir (1.072 `id`); `class`/`id` değerlerinde Türkçe karakter **0** |
| proxy | `:8093` → `:8092`, ikisi de 200; upstream A/B için açık |

## 5. Kanvas (kapsam dışı, sayıyla)

`TR/KANVAS.md` — `fillText` 33/33, literal 23, çevrilen 22, bilinçli bırakılan 1 (`JPEG`). Grafik yazıları DOM'da görünmez, ayrı ölçülür; kapsam dışı olduğu raporda sayıyla belirtilir.

## 6. Açık işler

1. **15 şablon parçası** sözcük sırası gerektiriyor (`% of one core` → "çekirdeğin %22'si"); yakalama grubuna dayalı kural yazılmalı. Yalnız nadir durumlarda görünür.
2. Sunucu katmanı kalemleri (konsol örnek başlıkları, plan `Route/Roster`) — `sunucu-sozluk.json` / `sunucu-kurallar.json` işi.
3. `TR/ekran/ses-lab-efekt.png` ve `text-engine-inceleme.png` makalelerde referans edilmiyor; yenilenmedi.

## 7. Yöntem (tek blok)

```sh
cd ~/Git/vectorfall && python3 bin/ui-yamala.py | tail -1
for f in TR/ui-dist/js/*.js; do node --check "$f" || echo "BOZUK $f"; done
pkill -f 'ceviri-proxy.py --port 8093'; sleep 1
python3 bin/ceviri-proxy.py --port 8093 --upstream 8092 &
sleep 2; curl -s -o /dev/null -w 'proxy %{http_code}\n' http://127.0.0.1:8093/
python3 ~/.hermes/skills/software-development/arayuz-ve-belge-lokalizasyonu/scripts/genis-tarama.py \
  http://127.0.0.1:8093 home simulate life text sound particles data plan photo reservoir fractal vlm machine console lineage
```

Kurallar proxy açılışında okunur: kural ekledikten sonra **proxy yeniden başlatılmazsa** eski liste servis edilir ve "kural işlemedi" diye yanlış teşhis çıkar.

**Kalıcı düzen (14.12.2026 · kullanıcı kararı):** iki adres yan yana kalır — `8092` tünel (İngilizce asıl), `8093` Türkçe proxy. Tek adres geçişi (`bin/8092-tek-gecis.sh`) **rafa kalktı**: "ağır bir yükü yok". `8093` artık `~/.hermes/scripts/vf-tunel.sh` cron'uyla **gözetleniyor** (10 dk'da bir; düşerse kendisi açar — 14.12'de ölçüldü: proxy öldürüldü → betik 200'e döndürdü, ikinci koşu kopya açmadı).

*Ölçüm notu (karar değişmedi, kayıt için):* 13.12 23:00'te geçişi düşüren iki kapı maddesi bugünkü dist'te sağlanıyor — `index.html` `lang="tr"`, künye **262/266** Türkçe karakterli (`8093/v1/models`); o geceki "HAYIR/0-266" bayat durumdan okunmuş.

## 8. Yerel uçlar (bulut tokenı harcanmaz)

| uç | model | anahtar | ölçülen hız |
|---|---|---|---|
| `.107:8080` | `qwen4-35b-a3b-q4km` | yok | 25 metin **19–27 s** — birincil çevirmen |
| `.105:8080` | `qwen3.8-flash-next-iq3_s` | `strata_api_key` ortam değişkeni (dosyaya yazılmaz) | aynı 25 metin **57–173 s** — ikinci görüş (262K bağlam) |

131 şablon parçası bu iki uçla çevrildi: 130 çeviri, 0 sayı/yer tutucu hatası, 43 metinde iki uç aynı fikirde, 115 güvenli kural uygulandı.
