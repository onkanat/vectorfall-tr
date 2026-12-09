# Parçacık Lab: ülkelerin büyümesini kuvvetlerle öngörmek

**09.12.2026 · makale taslağı (yayın öncesi)**

![Parçacık Lab ana ekran](../TR/ekran/parcacik-lab-ana.png)

Parçacık Lab, VectorFall'ın "kuvvetler" uygulaması: her ülke (ya da şirket) bir gövde, büyümesi o gövdeye etki eden kuvvetlerin toplamı. Model geçmiş veriyle kuvvetleri öğrenir, sonra "ya şu olursa" sorusunu yanıtlar. **20 model** — 1'i GPU, 14'ü CPU, 5'i GPU+CPU.

## Ne işe yarar

Tek bir "doğru sayı" vermez; **hangi kuvvetin hangi yönde ittiğini** gösterir. Ülke dünyası hazır gelir: gerçek GSYH (sabit 2015 US$), 1960–2025 arası 66 yıllık adım, **213 gövde** (186'sının verisi tam). Yanında 1960'tan bugüne kırılmaların defteri durur: darbe 415, iç savaş 112, ayaklanma 176, para krizi 340, savaş 95, birleşme 2, dağılma 9.

## Nasıl çalışır: parçacık + kuvvet

İki ana katsayı var:

- **beta — "büyüme sürer"** (momentum, 0–1,5, varsayılan **0,5**). Bir gövdenin dünyanın gerisinde ya da önünde olma hızının ne kadarının devam ettiği. 0 = herkes aynı hızda büyür.
- **kappa — "büyüme söner"** (0–0,2, varsayılan **0,0278**). Gövdenin hızının dünya hızına ne kadar çabuk döndüğü.

Yanında `alpha` (0,004), `h` (0,35) ve `fric` (0,15) var. Hepsi elle ayarlanır ya da `fit` ile geçmiş seriye uydurulur — model en iyi katsayıları kendisi arar.

## Neden GPU, neden CPU

| Sınıf | Sayı | Modeller |
|---|---|---|
| GPU | **1** | `forces.learn` (kuvvetleri öğrenme) |
| CPU | **14** | `particles.sources`, `particles.rules`, `particles.refresh`, `forces.world`, `forces.series`, `forces.events`, `forces.result`, `forces.model`, `forces.why`, `forces.outlook`, `forces.predictors`, `forces.futures`, `forces.futures_check`, `forces.scenario` |
| GPU+CPU | **5** | `particles.run`, `particles.group`, `particles.backtest`, `forces.test`, `forces.project` |

Kural: **parametre araması** kartta (`fit` yüzlerce kez tüm seriyi yeniden koşar), **veri ve defter** işlemcide. Ölçüldü: `forces.world` 2,05 s (213 gövde, 66 adım indirme/derleme), `particles.group` 1,13 s, `forces.outlook` **5,54 s** (dış tahmin hatlarıyla karşılaştırma), `forces.why` 0,10 s, `forces.scenario` 0,05 s.

## VectorFall içinde nasıl kullanılır

1. **Dünya seç.** Üstteki kaynak listesinden "Countries by GDP" hazır; şirket dünyası (S&P 500) bu makinede **yok** — bir kez `vf run particles.refresh --source sp500` ile iner (Wikipedia + SEC + Yahoo, birkaç dakika).
2. **Gövde seç.** Haritada bir ülkeye tıkla; sağ panelde seri, olay geçmişi ve son projeksiyon açılır.
3. **Kuralları uyumla.** Kural panelinde beta/kappa'yı kaydır ya da "fit" ile geçmişe uydur; uyum kalitesi aynı ekranda görünür.
4. **Projeksiyon.** `Öngör` düğmesi `forces.project` koşar: yıllık hız + kuvvet kırılımı (`forces.why`) gelir. Dış referanslar (IMF, Dünya Bankası) `forces.outlook` ile yan yana çizilir.
5. **Senaryo.** `forces.scenario` ile beta/kappa değişimini dene; 10 yıllık yol, başlangıç değeri ve toplam fark tabloda çıkar.

## Kodla kullanmak

Aşağıdaki beş çağrı **bu kartta koşturuldu**; JSON'lar kısaltıldı, sayılar gerçek.

### Dünyayı oku (CPU, 2,05 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/forces.world \
     -H 'Content-Type: application/json' -d '{}'
```

```json
{"model":"forces.world","result":{"world":"countries","what":"real GDP (constant 2015 US$)",
 "step":"year","first":"1960-12-31","last":"2025-12-31","steps":66,"bodies":213,"now":186,
 "events":{"coup":415,"civilwar":112,"uprising":176,"currency":340,"war":95,"union":2,"breakup":9}}}
```

### Bir gövdenin kuvvet kırılımı (CPU, 0,10 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/forces.why \
     -H 'Content-Type: application/json' -d '{"id":"TUR"}'
```

```json
{"model":"forces.why","result":{"id":"TUR","name":"Turkiye","kind":"project",
 "parts":[{"k":"catchup","per_year":-0.0084},{"k":"momentum","per_year":0.00713},
          {"k":"lead","per_year":0.00471},{"k":"size","per_year":0.00141}],
 "total":0.00446}}
```

### Dış tahminlerle karşılaştır (CPU, 5,54 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/forces.outlook \
     -H 'Content-Type: application/json' -d '{"id":"TUR"}'
```

```json
{"model":"forces.outlook","result":{"id":"TUR","lines":[
  {"key":"imf","name":"IMF, World Economic Outlook","what":"real GDP growth (total, not per person)",
   "points":[["2026-12-31",16216.1],["2031-12-31",19082.8]],
   "note":"total growth less population growth (+0.6% a year, its last 5 years)"},
  {"key":"wb","name":"World Bank, Global Economic Prospects","points":[["2026-12-31",16231.9]]}]}}
```

### Senaryo (CPU, 0,05 s)

```bash
curl -s -X POST http://127.0.0.1:8092/v1/models/forces.scenario \
     -H 'Content-Type: application/json' -d '{"target":"TUR","horizon":10}'
```

```json
{"model":"forces.scenario","result":{"world":"countries","target":"TUR","name":"Turkiye",
 "what":"total real GDP (constant 2015 US$)","start":{"date":"2025-12-31","value":1364019302183.26},
 "horizon":10,"dates":["2026-12-31","2027-12-31"]}}
```

Python tarafında:

```python
import vf
r = vf.run("forces.why", id="TUR")
print(r["total"], [p["k"] for p in r["parts"][:3]])
```

## Türkiye örneği (ölçülen)

- 2025 gerçek GSYH: **1.364.019.302.183 $** (sabit 2015 US$).
- Dış referanslar kişi başına çevrilmiş (toplam büyümeden nüfus artışı **+%0,6/yıl** düşülerek): IMF 2026 **16.216,1 $**, Dünya Bankası 2026 **16.231,9 $** — iki kurum arasındaki fark **%0,1**. IMF hattı 2031'de **19.082,8 $**.
- Kuvvet kırılımı (`forces.why`): yakalama **−0,84 %/yıl**, momentum **+0,71**, komşu liderliği **+0,47**, büyüklük **+0,14**, bulaşma −0,047, kalabalıklaşma +0,043, yakın çatışma −0,036 → **toplam +0,45 %/yıl**.

Yorum: Türkiye'de momentum ve komşu etkisi pozitif, yakalama (dünya ortalamasına yaklaşma) negatif — yani model "hızlı yakınsama" değil, ılımlı ve dengeli bir patika öngörüyor.

## Sınırlar

- **Şirket dünyası varsayılan olarak yok.** S&P 500 geçmişi indirilmeden `particles.run` `409 refused` döner (denendi); ülke dünyası çalışır.
- **Olay defteri geçmişe bakar.** Model gelecekteki darbeyi/savaşı öngörmez; geçmiş kırılmaların momentum üzerindeki etkisini taşır.
- **Fit tek döneme bağlı.** Yapısal kırılma (kur reformu, yeni ticaret bloğu) sonrası katsayılar yeniden uydurulmazsa projeksiyon sapar.

## Bilinen eksikler

- `particles.run` bu makinede yalnızca kaynak eksikliği yüzünden denenemedi; parametre listesi (`source, table, value_col, entity_col, group_col, groups, cols, horizon, t0, ens, fit, rules, layout, text`) şemadan okundu, **koşturulmadı**.
- Harita ekranındaki renk ölçeği ve parçacık yoğunluğu ayarları bu makalede anlatılmadı; ayrı bir "görselleştirme" yazısının konusu.
