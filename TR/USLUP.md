# EN→TR arayüz yerelleştirme üslubu — "orta yol" (09.12.2026)

> Dayanak: **Microsoft Turkish Localization Style Guide** (§2.1.1 Esneklik · §2.1.4 Kelime kelime çeviri yasak ·
> §4.1.5 Büyük harf · §4.1.10 Adlar/çoğul) ve **Windows Yazma stili** (learn.microsoft.com/tr-tr/windows/apps/design/style/writing-style).
> Karar: kullanıcı "katı olmayalım, orta yol" dedi (09.12.2026). Aşağıdaki üç kademe bu orta yolun kuralıdır.

## Neden katı çeviri yanlış

Microsoft kendi kılavuzunda iki şeyi açıkça yasaklıyor:

- **§2.1.4:** "To achieve a fluent translation, avoid word-for-word translation… the tone will sound stiff and
  unnatural and the result may even be ridiculous." Yani kaynak cümleyi kelime kelime taşımak değil,
  **niyeti** Türkçe yeniden yazmak.
- **§2.1.1:** "…modify or re-write translated strings so that they are more appropriate and natural to Turkish
  customers… Sometimes, you may need to remove any unnecessary content." Yani **kısaltmak serbest**, hatta bazen şart.

Bu yüzden `Reset card` → "Kartı sıfırla" (kelime kelime "Sıfırla kart" değil), `queue empty` → "Kuyruk boş"
(uzun "İş kuyruğu şu anda boş durumdadır" değil).

## Üç kademe (hangi metne hangi kural)

| Kademe | Ne girer | Kural | Örnek |
|---|---|---|---|
| **K1 · Komut** | düğme, menü öğesi, sekme | MS sözlük karşılığı · **emir kipi, tekil** ("siz" yok) · 1–2 kelime · sonunda nokta yok · üç nokta **yalnız** iletişim kutusu açılıyorsa | `Save`→**Kaydet** · `Reset card`→**Kartı sıfırla** · `Apply`→**Uygula** |
| **K2 · Durum/etiket** | sayaç, durum pili, alan etiketi, boş durum metni | isim/isim tamlaması, kısa, cümle büyük harfi; fiil çekimi yok | `Memory`→**Bellek** · `GPU idle`→**GPU boşta** · `queue empty`→**Kuyruk boş** · `1 events`→**1 olay** |
| **K3 · Özel ad/teknik** | GPU, CUDA, PCIe, GFLOPs, model adları, dosya biçimleri | **dokunulmaz**; Türkçesi yerleşmişse çevrilir; ek kesme ile | `PCIe host → card`→**PCIe ana makine → kart** · `GPU'yu` · `Model: qwen3-…` |

**Sınır çizgisi (orta yolun özü):** teknik *ad* İngilizce kalır, teknik *kavram*ın Türkçesi varsa Türkçe olur.
`GPU` kalır ama `GPU usage` → "GPU kullanımı"; `kernel` → "çekirdek" (MS), `queue` → "kuyruk", `host` → "ana makine"
(teknik metinde "konak" da geçerli — arayüzde kısa olanı seç).

## Microsoft'un diğer somut kuralları (uygulanacak)

- **Büyük harf (§4.1.5):** yalnız özel ad ve cümle başı büyür. Kaynaktaki ALL CAPS yalnız *tasarım öğesiyse* korunur.
  Otomatik büyük/küçük harf dönüşümü **yasak** — Türkçede `i→İ`, `ı→I` bozulur.
- **Çoğul (§4.1.10):** gereksiz çoğul eklenmez; İngilizce çoğul Türkçede tekille karşılanabilir
  (`1 events` → "1 olay", `2 events` → "2 olay").
- **Ek uyumu:** kısaltmaya gelen çekim eki kesme ile ve ses uyumuna göre (`GPU'yu`, `PCIe'den`).
- **Kısaltma:** düğmede yer yetmiyorsa harf atmak değil, **daha kısa eşanlamlı** seç (`Kaydet` yerine `Sakla` değil;
  `Yapılandır` yerine `Ayarla`).
- **Ton:** sıcak ve net; kullanıcıyı suçlama; çözümü söyle (`Hata: geçersiz değer` değil → `Bu değer geçersiz — 1–10 arası bir sayı gir`).

## Bu üründeki uygulama (VectorFall TR)

| Kaynak | Karar | Gerekçe |
|---|---|---|
| `Reset card` | **Kartı sıfırla** | K1; MS `Reset`=Sıfırla |
| `Reset card: terminate everything…` (title) | **Kartı sıfırla: GPU'daki her şeyi sonlandır ve GPU hizmetini yeniden başlat (yaklaşık 20 sn)** | K1 + K3 (GPU korunur) |
| `Memory` | **Bellek** | K2; MS `memory`=bellek |
| `GPU idle` | **GPU boşta** | K2; K3 gereği GPU korunur |
| `queue empty` | **Kuyruk boş** | K2; MS `queue`=kuyruk |
| `1 events` | **1 olay** (şablon: `${n} olay`) | §4.1.10 çoğul |
| `host → card` / `card → host` | **ana makine → kart** / **kart → ana makine** | K3; PCIe yönü |
| `Empty corpus. Drop files, paste text or fetch a URL to fill it.` | **Korpus boş. Dosya bırak, metin yapıştır ya da doldurmak için bir URL getir.** | K2 cümle; K3 URL korunur |
| `Loading the corpus onto the card…` | **Korpus karta yükleniyor…** | K2; üç nokta süreklilik |
| `Temp` | **Sıcaklık** | K2; birim (°C) korunur |
| `Run` / `Run …` | **Çalıştır** (`Başlat`/`koştur` yasak) | K1; MS `Run`=Çalıştır — 10.12.2026'da düzeltildi |

## Kapı (her turda ölçülür)

1. `node --check` — yamalı her JS dosyası; kırık **0**.
2 . DOM oranı — tam yükleme + cache-bust; hedef: gerçek eksik **0** (kanvas etiketleri ve örnek veri kapsam dışı, sayısıyla raporlanır).
3. K1 metinlerinde **"siz" yok**, sonunda nokta yok, 2 kelimeyi geçen düğme sayısı **0**.
