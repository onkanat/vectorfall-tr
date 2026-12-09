# Kanvas yazıları — kapsam kaydı

`bin/kanvas-denetim.py --md` ile üretilir. Grafiklerdeki yazılar DOM'da
görünmez; bu yüzden ayrı ölçülür.

| ölçüm | sayı |
|---|---|
| fillText çağrısı (upstream / yamalı) | 33 / 33 |
| düz literal — çevrilmiş | 22 |
| düz literal — İngilizce kalan | 1 |
| şablon/değişken argüman (çevrilemez) | 8 |

## İngilizce kalan literaller

| dosya | metin |
|---|---|
| `fractal-data.js` | `JPEG` |

## Şablon argümanlar (bilinçli kapsam dışı)

| dosya | argüman |
|---|---|
| `lineage.js` | `${(S.st.card.name || "card").toUpperCase()} ${k.toUpperCase()} ${gfmt(` |
| `lineage.js` | `${am.name}, ${am.year}` |
| `lineage.js` | `${short(m).toUpperCase()} · ${m.year}` |
| `machine.js` | `${Math.round(memPct * 100)}%` |
| `machine.js` | `MEMORY · ${L.mem_used ?? "—"} MB` |
| `sound.js` | `${e.label} ${Math.round(Math.min(1, e.score) * 100)}%` |
| `sound.js` | `${fHz(S.fsel[0])}–${fHz(S.fsel[1])}` |
| `sound.js` | `L+R · ${SCALES[sp.scale]}${specImg && specImg.N ? " · FFT " + specImg.` |
