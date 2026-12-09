# Sapma raporu — plan, adımlar, sapma noktası

**Tarih:** 10.12.2026 (+03) · **Soru:** "makale yazmakla başladık, sonra kodu bozduk — nerede saptık?"
**Hüküm:** Sapma **`10639fa` (09.12 21:45)**, kök kusur **`524b599` (09.12 02:28)**. Kod örnekleri artık upstream ile birebir (fark **0**).

## 1. Plan dosyaları (geriye doğru bulunanlar)

| dosya | ne diyor |
|---|---|
| `~/Git/vectorfall/TR-PLAN-20261208.md` | ana plan P0–P5; **Sınır (değişmez)**: upstream klonuna yazılmaz, çıktı yalnız `TR/`, konteynere dokunulmaz |
| aynı dosya, P2 kabulü | "**kod blokları çevrilmemiş** (diff'te aynı)" |
| aynı dosya, §2 | "Proxy tasarımı (P4) — **kod dokunmadan**" |
| `~/Git/vectorfall/TR-CEVIRI-ANALIZ-20261208.md` | kapsam analizi (1.525 UI metni, 266 künye) |
| `makaleler/README.md` | 14 makale, yayın kapısı, ortak kontrol listesi |
| `TR/KABUL.md` · `TR/CEVIRI-CHECKPOINT.md` | kabul rakamları · geri dönüş noktası |

## 2. Adımlar — en küçükten büyüğe

| ölçek | adım | ölçüm |
|---|---|---|
| **en küçük** (tek sözlük girdisi) | kod örneği metni sözlüğe girmiş | `ui-sozluk.json` içinde **50 anahtar** kod bloğu taşıyor (`"""`, `print(`, `import`, `np.`…) |
| küçük (dosya) | yamalı sürümde kod blokları farklı | `console-assist.js` **6**, `console-help.js` **32**, `console.js` **1** blok — toplam **39** |
| orta (commit) | çeviri katmanı büyüdükçe kural sayısı | 22 → 87 → 133 → 164 kural (bir turda ölçümsüz) |
| **büyük** (faz) | **makale işi bitti → UI taramasına dönüş** | `075f852` 21:28 (makale son) → `10639fa` **21:45** (UI taraması) |

## 3. Sapma noktası ve kök kusur

- **Sapma: `10639fa` 09.12 21:45** — "14 panelde arayüz İngilizcesi 0". 14 makale 21:28'de bitmişti; iş **yayına kapatmak** iken yeniden arayüz taramasına girildi. Sonraki 3 saat (22:32 → 00:33) bu sapmanın devamı.
- **Kök kusur: `524b599` 09.12 02:28** — ilk commit. Arayüz çevirisi doğarken **çalıştırılabilir Python örnekleri de sözlüğe alınmıştı** (`Design, 18000, 24000` → `Tasarım, …`, örneklere Türkçe yorum satırı eklenmiş). Plan bunu açıkça yasaklıyor: "kod blokları çevrilmemiş".

## 4. Onarım (bu turda yapıldı)

`bin/ui-yamala.py`'ye **kod koruması** eklendi: yamadan sonra örnek-kod blokları ve kod satırları upstream'den geri konur (`kod_koru`).

| doğrulama | önce | sonra |
|---|---|---|
| saf kod bloklarında fark | 39 | **0** |
| `node --check` (44 dosya) | 0 kırık | 0 kırık |
| upstream klon `git status` | temiz | temiz (`TR/`, `bin/` hariç tutulmuş → `git pull` etkilenmez) |

Not: koruma 80+ blok/satırı geri aldı; bunların hepsi kod örneğiydi. Arayüz metinleri (ör. "Çalıştır" ×13, "Ses Yüksekliği", "TOP500" ×17) yerinde.

## 5. Kural (tekrar etmemek için)

1. **Kod = ölçüm.** Değişiklik yalnız tırnak içi arayüz metninde; kod bloğu, örnek veri, yorum satırı çevrilmez.
2. Bir iş bitince **o iş kapanır**; başka katmana geçmek yeni talimat ister.
3. Tur başına tek dosya, en çok 20 kural, ölçüm yapılmadan commit yok (bkz. `TR/CEVIRI-CHECKPOINT.md`).
