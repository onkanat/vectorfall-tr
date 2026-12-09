# P1 kabul kaydı — doküman çevirisi (README · MODELLER · KURULUM · VFCTL)

**Tarih:** 08.12.2026 13:25 (+03) · **Durum:** GEÇTİ (otomatik denetim + gözle okuma)
**Kaynak:** `~/Git/vectorfall` @ `8e8904b` (v0.1.0) · **Çeviri:** `~/MacAir/vectorfall/TR/`
**Sözlük:** `TR/SOZLUK.md` (08.12 13:10'da dondu)

## Otomatik denetim (komut tekrarlanabilir)

```sh
cd ~/MacAir/vectorfall && S=~/Git/vectorfall
for p in "README.md README.md" "MODELS.md MODELLER.md" "docs/INSTALL.md KURULUM.md" "docs/VFCTL.md VFCTL.md"; do
  set -- $p; python3 bin/tr-denetim.py "$S/$1" "TR/$2" TR/SOZLUK.md; echo "EXIT=$?"
done
```

| dosya | başlık (kaynak=çeviri) | kod bloğu | komutu değişen blok | tablo satırı | çevrilmemiş uzun satır | sonuç |
|---|---|---|---|---|---|---|
| README.md → TR/README.md | 10 = 10 | 3 = 3 | 0 | 30 = 30 | 0 | GEÇTİ |
| MODELS.md → TR/MODELLER.md | 5 = 5 | 1 = 1 | 0 | 18 = 18 | 0 | GEÇTİ |
| docs/INSTALL.md → TR/KURULUM.md | 13 = 13 | 7 = 7 | 0 | 28 = 28 | 0 | GEÇTİ |
| docs/VFCTL.md → TR/VFCTL.md | 5 = 5 | 0 = 0 | 0 | 40 = 40 | 0 | GEÇTİ |

**Komut korunumu:** kod bloklarında yalnız satır sonu `#` yorumları çevrildi; komutlar birebir aynı (`bin/tr-denetim.py` satır bazında komut kısmını karşılaştırır).
**Sözlük uyarısı:** yalnız satır içi kod/dosya adı (`install.sh`, `container-toolkit` URL'si) eşleşti — metinde İngilizce terim yok.

## Hacim

| ölçüm | kaynak | çeviri |
|---|---:|---:|
| kelime | 4.191 | 3.581 |
| dosya | 4 | 4 |

Türkçe kelime sayısının düşük olması beklenir (eklemeli dil); içerik kaybı yapısal denetimle (başlık/tablo/kod) dışlandı, ayrıca 4 dosya baştan sona okundu.

## Bilinçli kararlar

- **Bağlantılar:** çeviri içi bağlar TR dosyalarına (`[KURULUM.md](KURULUM.md)`, `[MODELLER.md](MODELLER.md)`, `[VFCTL.md](VFCTL.md)`); çevrilmemiş üst düzey dosyalar (`LICENSE`, `NOTICE`, `CREDITS.md`, `.env.example`) `~/Git/vectorfall/...` tam yoluyla verildi — kırık bağ oluşmaz.
- **README'deki ekran görüntüsü** `~/Git/vectorfall/docs/images/vectorfall-0.1.png` yoluyla anıldı; resim kopyalanmadı (upstream'de güncel kalır).
- **`MODELLER.md` kod örneği** birebir korundu; İngilizce kod yorumlarına dokunulmadı.
- **Başlık çapaları:** `README.md#desteklenen-kartlar` çeviri içinde Türkçe başlığa bağlandı.

## P2 — rehber (52 sayfa) · 08.12.2026 14:20

| ölçüm | değer |
|---|---|
| bölüm | **13/13** (`TR/rehber/ch01…ch13.md`) |
| kelime | bölüm toplamı **10.312** · birleşik dosya **10.441** (`TR/rehber/tum-metin.md`) |
| kelime oranı | 0,84 – 1,00 (13 bölümün hepsi ≥ 0,70) |
| çevrilmemiş İngilizce paragraf | **0** (13/13) |
| yapı denetimi | her bölümde tek `#` başlık; `rehber-birlestir.py` GEÇTİ |

Üretici: `.107` (qwen4) 6 çocuk + pilot; süre ~20 dk. Çocukların bıraktığı 8 üslup hatası ana ajan tarafından düzeltildi (yürüycü→yürüyücü, siz→sen, "levels gerilimi"→"seviye germe", bir yanlış çeviri).

## P3 — model künyeleri · 08.12.2026 14:35

| ölçüm | değer |
|---|---|
| kapsam | **266 / 266** model (17 grup) |
| dosya | `TR/model-kunye.json` (name → {title, summary}) |
| denetim | 16 grup dosyasının tamamı `kunye-denetim.py` GEÇTİ (oran 0,75–1,03) |
| 6+ kelimelik başlık | 0 · İngilizce kalmış kayıt: 0 · "siz" hitabı: 0 · tekrarlı summary: 0 |
| ortalama summary | 120 karakter |

**Bilinçli sapma:** kaynakta `summary` alanı boş olan **13 model** (silme/örnek uçları) için başlıktan türeyen tek cümle yazıldı ("Bir fotoğrafı siler." gibi). Başka bilgi eklenmedi; denetimin "boş summary ihlal" kuralı bunu zorunlu kıldı.

Üretici: `.105` (qwen3.8-flash-next-iq3_s) 9 çocuk, motor `--parallel 2` olduğu için sıralı; süre ~31 dk.

## Sıradaki

- **P4:** çeviri proxy'si (`:8093` → `:8092`) + UI sözlüğü (1.525 metin). `model-kunye.json` proxy'nin `/v1/models` yanıtını çevirmesini sağlayacak girdi.
- Sözlüğe eklenmesi önerilen terimler (çocuk raporlarından): `readout` → okuma katmanı · `leak` → sızma · `pipeline` → hat · `stopwords` → durağan sözcükler · `collocation` → eşdizim.

## P4 — arayüz (çeviri proxy'si) · 08.12.2026 19:05

| ölçüm | değer |
|---|---|
| proxy | `127.0.0.1:8093` → `127.0.0.1:8092` (SSH tüneli) · `bin/ceviri-proxy.py` |
| HTML `lang` | `tr` |
| model künyesi | **266/266** başlık çevrildi (262'sinde Türkçe karakter) |
| yamalı JS | **43/43** dosya · `node --check` **kırık 0** |
| değişen metin | **2.487** |
| sözlük | **2.580 çeviri** (12 parti, `.105` + `.107`) |
| canlı DOM | 58 Türkçe / 14 İngilizce metin düğümü (kalan: bölünmüş uzun paragraflar + kasıtlı ürün adları) |

**Düzeltilen üç hata:** (1) çeviriler ters tırnakla geldiği için 22 dosyada JS kırıldı — `ui-yamala.py` değerleri temizliyor; (2) HTML metnine kaçışsız kesme işareti tek tırnaklı JS dizesini kırıyordu — bağlama duyarlı kaçış eklendi; (3) JS durum tarayıcısındaki uzunluk hatası bağlamı yanlış ölçüyordu.

**Kapsam dışı (karar: A):** 90 `fillText` canvas etiketi — koda dokunmadan erişilemez.

**Açık kalem:** iç etiketle bölünmüş uzun paragraflar (ör. `New here? … have <b>Try with a sample</b>`). Geçiş C adayı: **532 blok / 85.889 karakter** (~14.000 kelime) — `bin/ui-sozluk-cikar3.py` + paragraf tarayıcısı hazır.

## P4 kapanış · 08.12.2026 22:30

| ölçüm | değer |
|---|---|
| sözlük | **3.283 çeviri** (22 parti; 15'i `.105`, 7'si `.107`) |
| yamalı JS | **42 / 44 dosya** · `node --check` kırık **0** |
| uygulanan çeviri | **3.592** metin değişimi · atlanan anahtar **3** (`text.js`, güvenli kip) |
| model künyesi | 266/266 başlık Türkçe |
| DOM çeviri oranı | **%96,1** (73 Türkçe / 3 İngilizce metin düğümü) |
| HTML | `lang="tr"` |

**Kalan 3 İngilizce:** `LINPACK on the card` (kanvas etiketi — karar A gereği kapsam dışı) · `a dog on a beach`, `it was the` (modele giren örnek istem metni, çevrilmez).

**Ek düzeltmeler:** `Card memory · ${a} of ${b} MB` şablonu için `ui-yamala.py` içine kalıp kuralı eklendi (`Kart belleği · ${a} / ${b} MB`). `Kod:` önekli 404 uydurma kayıt birleştirici tarafından elendi. Kırılan dosyalarda anahtar seti ikili bölünerek suçlu ayıklandı; 3 anahtar atlandı, 235 çeviri korundu.

---

# P4/P5 kabul kaydı — arayüz çevirisi (yenilendi: 10.12.2026 00:17 +03)

**Komut (tekrarlanabilir):** `python3 bin/p4-denetim.py` · `python3 bin/kanvas-denetim.py --md`

| ölçüm | değer | nasıl |
|---|---|---|
| :8092 upstream / :8093 proxy | 200 / 200 | `curl` |
| `<html lang>` | `tr` | proxy `<html lang="en">` değişimi |
| model künyesi | 266 / 266 başlık | `bin/p4-denetim.py` |
| yamalı JS | 44 / 44 dosya (42 metin değişti, 2 aynen kopya) | `ls TR/ui-dist/js/*.js \| wc -l` |
| `node --check` | kırık 0 | 44 dosya |
| 14 panelde çevrilmemiş arayüz dizesi | **0** | DOM metni + `title`/`aria-label`/`alt`/`placeholder` |
| veri olarak İngilizce kalan | 49 dize | fotoğraf başlıkları, kod yorumları, korpus, URL |
| kanvas (`fillText`) | 33 çağrı · 23 literal (22 çevrildi, 1 `JPEG`) · 8 şablon | `TR/KANVAS.md` |
| kural stoğu | UI 169 · sunucu 56 | `TR/ui-kurallar.json`, `TR/sunucu-kurallar.json` |

**Ölçüm tuzağı (kayda geçti):** ilk tarama yalnız metin düğümlerini saydı ve ipuçlarını
(`title=`) görmedi → "0 kalan" yanlış pozitifti (gerçek 133). Ayrıca host reboot sonrası
paneller 3 KB'lık boş kabuk döndü; **sayfa boyutu (≥35 KB) kontrol edilmeden** tarama sonucu
raporlanmaz.

---

## Ek: kapsam ölçümü — üç katman (10.12.2026 00:23 +03)

Arayüz çevirisini "bitti" saymak için üç ayrı katman ölçülür; ilk ikisi kapalı, üçüncüsü açık.

| katman | ne ölçer | betik | sonuç |
|---|---|---|---|
| 1. düz literal (JS'te tırnak içinde, `$Ellipsis` yok) | sabit metinler | `ui-sozluk-cikar.py` sözlüğü + yamalı/upstream farkı | **çevrilmemiş 4** — hepsi teknik ad (`cuBLAS SGEMM`, `Burning Ship`, `.dw-cols input`, `" are months"`) |
| 2. kanvas (`fillText`) | grafik yazıları | `bin/kanvas-denetim.py --md` | 23 literal · **22 çevrildi** · 1 biçim adı (`JPEG`) |
| 3. şablon içi parçalar (`$Ellipsis` arası düz metin) | cümle kırıntıları, `title=` ipuçları, birim ekleri | `bin/sablon-denetim.py` | **401 ham aday → 131 kapsam içi** (URL, kod, seçici, sınıf adı dışlandı) — AÇIK |

**3. katman neden önemli:** `Add a table`, `Card reset — `, `% of one core`, `. Use 07:00, 7 or 7pm.` gibi metinler
şablon literal'inin içinde durur; `$Ellipsis` taşıdıkları için sözlük çıkarıcısı onları hiç görmez. DOM taraması da
görmez, çünkü o metinler ancak belirli bir durumda (boş panel, hata, ipucu) ekrana gelir.

**Ölçüm dersi (bu dosyaya yazıldı):** aynı arayüz için üç kez "0 kalan" dedim, üçü de yanlıştı — sırasıyla
dar filtre (ipuçları), ölü host (3 KB boş sayfa) ve şablon körlüğü. Doğru yöntem: **upstream ile fark** +
katman ayrımı; "gördüğüm ekran" değil.

### Kapsam düzeltmesi (10.12.2026 00:27 +03)

"401" rakamı ham sayımdı; **kapsam dışı** kalemleri de içeriyordu. Kullanıcının gördüğü arayüz metni
ölçütü uygulanınca gerçek sayı **131**:

- **Kapsam dışı (çevrilmez):** konsol kod örnekleri (`cp.float32`, `# GPU: …`), yardım metnindeki Python
  parçaları, URL/parametre (`&before=8000`, `/api/photos/`), CSS seçici ve sınıf adları (`.dw-cols input`),
  `title=`/`loading=` gibi teknik nitelik parçaları, `=>`, `join("")` gibi JS kırıntıları.
- **Kapsam içi (131):** düğme/sekme etiketleri, ipuçları (`title="…"`), boş-hata bildirimleri, toast'lar.

**Teknik sınır:** bu 131 metin, cümlenin `$Ellipsis` ile bölünmüş **parçası**. Parça bazlı çeviri bozuk cümle
üretir (`Each body keeps 40 %'ini başlangıçta korur.` gibi). Doğru yol, template literal'in **tamamını**
yer tutucuları koruyarak yeniden yazmak — yani panel panel, cümle cümle. Bu yüzden kalem tek oturumda
kapanmıyor; sıra: `text.js` (59) → `particles*.js` (54) → `plan-check.js` (34) → `reservoir.js` (29) → `photo.js` (24).
