# VectorFall Türkçe terim sözlüğü — DONMUŞ

**Karar:** 08.12.2026 13:10 (+03) · kullanıcı onayladı · **kapsam:** tüm çeviri yüzeyleri (doküman, UI, model künyeleri)
**Kural:** bu tablo dondurulmuştur. Yeni terim gerekirse buraya **eklenir**, mevcut karar değiştirilmez; değişiklik gerekirse önce onay alınır ve etkilenen dosyalar yeniden üretilir.

## Üslup kuralları

1. **Butonlar:** emir kipi, tek-iki kelime, sonda nokta yok — "Çalıştır", "Durdur", "Temizle", "Kopyala".
   **Emir kipi TEKİL (sen):** "ver", "gör", "seç", "dene" — "verin / görün / seçin" yazılmaz. "Düşündüğünden" gibi
   ikinci tekil iyelik/hal ekleri serbest, çoğul "siz" hitabı yasak.
2. **Açıklamalar:** "siz" yok; geniş zaman veya edilgen — "veri değişir", "sonuç saklanır".
3. **Cümle başı büyük harf**, terimler küçük harf. Başlıklarda yalnız ilk kelime büyük (İngilizce aslındaki gibi).
4. **Pazarlama tonu yok:** "güçlü", "devrimci", "inanılmaz" kullanılmaz; ölçülen ne ise o yazılır.
5. **Kod, komut, dosya yolu, model adı, parametre adı, enum değeri çevrilmez.** Ters tırnak içinde bırakılır.
6. **Sayı biçimi:** metinde Türkçe (1.234,5); kod/çıktı bloklarında İngilizce aslı korunur.
7. **İngilizce karşılık parantezde** yalnız ilk geçişte ve yalnız terim okurda yanlış çağrışım yapıyorsa verilir.

## Terimler

| İngilizce | Türkçe | not |
|---|---|---|
| bench | tezgâh | ilk geçişte "tezgâh (bench)"; grup adları (`sim`, `text`…) korunur |
| model | model | — |
| tool | araç | 268 araç |
| run / job | koşu / iş | arka planda çalışan = "iş" |
| mutating | veriyi değiştiren | uyarı etiketi |
| local_only | yalnız yerel | — |
| verdict | hüküm | — |
| baseline | referans (baseline) | — |
| corpus | korpus (derlem) | — |
| concordance | konkordans | "dizin" yanıltıcı |
| token | token | korunur |
| sample | örnek | — |
| snippet | kod parçası | — |
| template | şablon | — |
| threshold | eşik | — |
| p-value | p-değeri | — |
| confidence interval | güven aralığı | — |
| drawdown | düşüş (drawdown) | finans bağlamı |
| scenario | senaryo | — |
| sweep | tarama | — |
| workspace | çalışma alanı | Console |
| tunnel | tünel | — |
| install | kurulum | — |
| image | imaj | — |
| version pin | sürüm sabitleme | — |
| forecast | öngörü | — |
| reservoir | rezervuar | — |
| fractal | fraktal | — |
| particles | parçacık | — |
| lineage | soy ağacı (lineage) | — |
| forces | kuvvetler | — |
| plan / problem / sim | plan / problem / benzetim | grup adları |
| sound / photo / text / data | ses / fotoğraf / metin / veri | grup adları |
| machine / console / hub | makine / konsol / merkez | grup adları |
| crop | kırp | UI fiili |
| palette | palet | — |
| mirror | aynala | UI fiili |
| digits-spoken | sesli rakamlar | görünen ad; enum değeri korunur |
| honest results | gerçekçi sonuçlar | — |
| app | uygulama | — |
| card / GPU | kart / GPU | "ekran kartı" yalnız tüketici bağlamında |
| host | makine | "sunucu" ile karışmasın |
| container | konteyner | — |
| build | derleme / derlemek | fiil olarak "derle" |
| self-test | öz test | — |
| watchdog | bekçi | K420 görüntü bekçisi |
| state | durum | — |
| field | alan | form alanı |
| schema | şema | — |
| pipeline | hat | üretim hattı değil (08.12 onay) |
| readout | okuma katmanı | — |
| leak | sızma | — |
| stopwords | durağan sözcükler | — |
| collocation | eşdizim | — |

## Üslup referansı (onaylı örnek)

> `"A weak match: the words of the question are rare in these documents. Read the passages to judge."`
> → **"Zayıf eşleşme: sorudaki sözcükler bu belgelerde seyrek geçiyor. Karar için pasajları oku."**

> `"What the Console editor offers as you type: vf's functions with their signatures and docs…"`
> → **"Konsol düzenleyicisinin yazarken sunduğu: vf fonksiyonları, imzaları ve belgeleriyle…"**
