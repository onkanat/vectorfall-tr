# P4 — Türkçe arayüz proxy'si · kullanım (08.12.2026)

## Ne yapar
`127.0.0.1:8093` → `127.0.0.1:8092` (VectorFall konteynerine SSH tüneli).
Üç iş: yamalı JS servis eder · HTML `lang="tr"` yapar · `/v1/models` başlık/özetlerini Türkçe künyeden verir.
İmaja, konteynere ve upstream'e **dokunmaz**; `~/Git/vectorfall` içindeki `TR/` yamalarını okur.

## Çalıştırma
```bash
ssh -f -N -L 8092:127.0.0.1:8092 precision-lab          # tünel (bir kez)
cd ~/Git/vectorfall && python3 bin/ceviri-proxy.py       # proxy (8093)
python3 bin/p4-denetim.py                                # kabul: 5 ölçüm, GEÇTİ
```

## Yeniden üretim zinciri (sözlük değişirse)
```bash
python3 bin/ui-sozluk-birlestir.py        # 22 partiyi birleştir (hepsi dolu olmalı)
python3 bin/ui-yamala.py                  # yamala + node --check + güvenli kip
# proxy dosyaları her istekte diskten okur; yeniden başlatma gerekmez
```

## Sınırlar (ölçülmüş, karar verilmiş)
- **Kanvas etiketleri İngilizce kalır**: 90 `fillText` çağrısı (eksen, ölçek, 3B sahne yazıları). DOM/JS katmanı bunlara ulaşmaz; koda dokunmadan çözümü yok (karar: A).
- **Değişkenli şablonlar** sabit anahtar olamaz; `ui-yamala.py` içindeki `SABLON` listesinde kalıp kuralı olarak durur (ör. `Kart belleği · ${a} / ${b} MB`).
- **`<code>` içeriği, ürün adları, sayı/birim/parametre adları** çevrilmez.
- Motor (`.105` strata) ayarlarına **dokunulmaz**: bu uç tüm Hermes'in fallback'i. Çeviri yavaşlığı istemci tarafında çözülür — çocukları sıraya diz, istek başına işi küçült.

## Durum (08.12 22:30)
3.283 çeviri · 42/44 dosya yamalı · sözdizimi kırık 0 · DOM oranı **%96,1** · künye 266/266.
Kalan İngilizce 3: `LINPACK on the card` (kanvas), `a dog on a beach` + `it was the` (örnek istem metni).
Sayısal taşma denetimi: 8092 ve 8093'te kırpılan öğe sayısı **0**.
