# Sunucu metinleri katmanı (P4d) — "kullandıkça öğreniyoruz" (09.12.2026)

Arayüz metinleri JS/HTML katmanında yamalanır (`ui-dist`). Ama ekranda görünen bazı metinler
**sunucudan** gelir: iş etiketleri (`starting: samples and the last corpus`), iş durumu (`done`,
`interrupted by a VectorFall restart…`), model başlıkları. UI yaması bunlara ulaşmaz.
Bu katman upstream koda dokunmadan, **proxy'de** çevirir.

## Nasıl çalışır

`bin/ceviri-proxy.py`, JSON yanıtlarını gezer (kod/örnek alanları hariç) ve şu sırayla çevirir:

1. **Tam eşleme** — `TR/sunucu-sozluk.json` (`{"done": "bitti", …}`).
2. **Başlık eşlemesi** — `/v1/models`'in İngilizce `title`/`summary` değeri → `TR/model-kunye.json`'daki Türkçe karşılığı.
3. **İş etiketi** — `"Başlık (rest)"` → `"Başlık (sunucu)"`; kaynak etiketleri: rest→sunucu, ui→arayüz, api→API, mcp→MCP.
4. **Kalıp kuralları** — `TR/sunucu-kurallar.json`: `[{"desen": "^loading (.+)$", "yer": "yükleniyor: \\1"}]`.
5. **Eşleşmeyen** arayüz metni `TR/sunucu-gorulmeyen.log`'a **bir kez** yazılır (en çok 4.000 satır).

Günlüğe yalnız `message, label, status, state, detail, hint, caption` alanları girer;
kitap/albüm/cihaz adları (`Moby Dick`, `GeForce RTX 3050`) böylece gürültü yapmaz.

## Öğrenme döngüsü (her turda)

```bash
# 1. Kullan, günlüğe bak
grep -vE '^(done|working)$' TR/sunucu-gorulmeyen.log | head -20

# 2. Tek seferlik metin  → sunucu-sozluk.json'a ekle
#    Değişkenli metin   → sunucu-kurallar.json'a kalıp ekle  (\\1 = yakalanan grup)

# 3. Proxy'yi yeniden başlat (sözlük açılışta okunur)
pkill -f ceviri-proxy.py; (cd ~/Git/vectorfall && python3 bin/ceviri-proxy.py &)

# 4. Ölç
python3 bin/p4-denetim.py
```

## Ölçüm (09.12, aynı yöntem)

| Aşama | DOM Türkçe |
|---|---|
| başlangıç (yalnız JS yaması) | %66,4 |
| + HTML katmanı (index.html) | %73,0 |
| + sunucu metinleri (bu katman) | **%88,9 – 89,6** |

Kalan 13–14 satır: kanvas/grafik etiketleri (`last 1 min`, kart üzerindeki yazılar) ve model adları
(`Photo.Search`) — K3 gereği dokunulmaz.
