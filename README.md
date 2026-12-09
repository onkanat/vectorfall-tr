Required Notice: Copyright (c) 2026 Amir Husain (https://www.amirhusain.com)

# VectorFall — Turkish interface (unofficial)

Turkish localisation of the [VectorFall](https://github.com/ahtx/vectorfall) web UI. **Unofficial: not
affiliated with, endorsed by, or supported by Amir Husain or the VectorFall project.**

The algorithms, the models, the HTTP API and the container image are untouched. What changes is the
text: the whole DOM/JS user-interface layer is served in Turkish from a small proxy that sits in front
of your unchanged container.

| measured | value |
|---|---|
| translated strings | **3,420** UI + **204** server-side unique (**3,624**) |
| template/pattern rules | **169** UI + **56** server (`$\{...\}` templates, counts, hints) |
| patched JS files | **44 of 44** (`ui/js/*.js`; 42 carry replaced text, 2 copied unchanged) |
| plain JS literals not translated | **4** — all technical names (`cuBLAS SGEMM`, `Burning Ship`, `.dw-cols input`, `" are months"`) |
| template-internal English fragments (`${...}` chunks) | **~400 outstanding** — counted by `bin/sablon-denetim.py`, see *Limits* |
| syntax gate | `node --check` on every patched file: **0 broken** |
| model cards | 266 / 266 titles translated |
| canvas (`fillText`) literals | 23 — **22 translated**, 1 format name (`JPEG`); 8 template args by design |

"0 English" means *interface* text. **49 strings stay English on purpose** and are data, not chrome:
19 photo titles, 10 console code comments, corpus sample prompts (`a dog on a beach`, `it was the`),
table row labels typed by the user, and two URLs. Translating a prompt changes what the demo asks the
model, so it is left alone.

## How it works

No fork of the application, no patched image, no changed container:

1. `TR/ui-sozluk.json` — `{"English string": "Turkish string"}`, extracted from the UI source
   (`bin/ui-sozluk-cikar*.py`) and translated in batches.
2. `TR/ui-dist/js/*.js` — the same JS files with the strings replaced (`bin/ui-yamala.py`). The patcher
   respects the quoting context, never touches `class`/`id`/`style`/`data-*` attribute values, keeps
   `<b>`, `<kbd>`, `<code>` tags in place, strips markdown backticks that would break JS, and runs
   `node --check` on every file — a file that fails is bisected until the offending key is found and
   dropped, so one bad entry cannot cost a whole file.
3. `bin/ceviri-proxy.py` — a stdlib-only proxy: `:8093 → :8092`. It serves the patched JS for `/js/*.js`,
   sets `<html lang="tr">`, and answers `/v1/models` with Turkish titles and summaries. Everything else
   is passed through unchanged.

```bash
# the container keeps its own port/tunnel; the proxy sits in front of it
ssh -f -N -L 8092:127.0.0.1:8092 <your-host>     # as usual
python3 bin/ceviri-proxy.py --port 8093 --upstream 8092
python3 bin/p4-denetim.py                        # 5 checks: upstream, proxy, lang, file count, cards
```

`bin/8092-tek-gecis.sh` is an optional, reversible swap that moves the tunnel to `:8094` and lets the
Turkish proxy own `:8092`, so the interface is Turkish at the address everything already uses.
`--kuru` previews, `--geri-al` rolls back.

## Reproduce

```bash
python3 bin/ui-sozluk-birlestir.py     # 22 batches → TR/ui-sozluk.json (refuses to merge a half-full batch)
python3 bin/ui-yamala.py               # patch + node --check + safe bisect  → TR/ui-dist/
python3 bin/ui-sozluk-denetim.py       # per-batch checks: empty, unchanged, 'siz', ratio outliers
python3 bin/ui-sozluk-denetim2.py      # tags, code, backticks, register
```

Measured on 08.12.2026 against VectorFall 0.1.0 (`revision 8593f78`), macOS client + an RTX 2080 Ti and
RTX 4060 Ti host. Screenshot: `TR/ekran-8093-final.png`.

## Limits

* **Canvas text is measured, not guessed.** 33 `fillText` calls sit in the JS layer and are reachable;
  23 plain literals are translated (22) or are format names (`JPEG`); 8 args are templates whose value
  only exists at runtime (`${n}%`, `${am.name}, ${am.year}`). Inventory: [`TR/KANVAS.md`](TR/KANVAS.md),
  produced by `bin/kanvas-denetim.py --md`.
* **Canvas coverage depends on the file being present.** A module with no replaced string used to be
  skipped, and the proxy then served the upstream file in English — that is how `charts.js` and
  `fractal-map.js` stayed English for a while. `bin/ui-yamala.py` now writes every file, translated or
  not, so `TR/ui-dist/js` is always a complete 44-file set.
* Template strings with variables (`Card memory · ${a} of ${b} MB`) cannot be dictionary keys; they are
  handled as pattern rules in `TR/ui-kurallar.json` (278 rules).
* **What is still English:** text that lives *inside* a template literal between `${...}` chunks —
  `Add a table`, `Card reset — `, `% of one core`, `. Use 07:00, 7 or 7pm.`, `title="Delete this mask"`.
  The dictionary extractor skips any literal containing `${`, so these never became entries, and a DOM
  scan only sees them when that empty/error/hint state is on screen. `bin/sablon-denetim.py` counts them:
  **401 candidates**, ~a third of which are URL/code noise. This is the remaining work, per pane.
* A few dozen UI strings are produced by JavaScript at runtime from fragments; they are translated where
  the fragment is a stable string and left alone where it is assembled from data.

## Licence and compliance

VectorFall is Copyright (c) 2026 Amir Husain and is licensed under the **PolyForm Noncommercial License
1.0.0** ([`LICENSE`](LICENSE)); commercial use needs a commercial licence from the copyright holder
(see [`COMMERCIAL-LICENSE.md`](https://github.com/ahtx/vectorfall/blob/main/COMMERCIAL-LICENSE.md) in the
upstream repository).

* The licence lets you distribute the software **with changes and new works for permitted (noncommercial)
  purposes**, provided every recipient also gets the licence terms and the `Required Notice:` lines —
  both are in this repository, and the notice line is repeated at the top of this file.
* This repository is a **noncommercial, unofficial** work. It is not a product, not a service, and it
  claims no endorsement.
* If you use VectorFall in a business, in a product you sell, or in a hosted service for customers, you
  need a commercial licence from Amir Husain — the localisation does not change that.
* Third-party components of the upstream image (CodeMirror MIT, Inter/Saira/JetBrains Mono OFL, CuPy and
  friends) keep their own licences; see [`NOTICE`](NOTICE).
* The Turkish strings in `TR/` are our own translation work, published under the same PolyForm
  Noncommercial terms so that the whole overlay can be copied, changed and shared as one.

## Credits

VectorFall is written and published by **Amir Husain** — [amirhusain.com](https://amirhusain.com/) ·
[about](https://amirhusain.com/about/) · the product page
[VectorFall 0.1 — Personal Supercomputing](https://amirhusain.com/software/vectorfall/) and its
[notes](https://amirhusain.com/software/vectorfall/notes/) · his books, *The Sentient Machine*,
*Generative AI for Leaders* and six more, on [books-by-amir](https://amirhusain.com/books-by-amir/) ·
the code at [github.com/ahtx/vectorfall](https://github.com/ahtx/vectorfall) ·
[github.com/ahtx](https://github.com/ahtx) · other work and biography on
[Wikipedia](https://en.wikipedia.org/wiki/Amir_Husain).

Term glossary, method notes and the acceptance table are in [`TR/SOZLUK.md`](TR/SOZLUK.md),
[`TR/KABUL.md`](TR/KABUL.md) and [`TR/P4-KULLANIM.md`](TR/P4-KULLANIM.md).

---

# Türkçe özet

VectorFall arayüzünün **resmî olmayan** Türkçe yerelleştirmesi. Konteynere, imaja ve HTTP API'ye
dokunulmaz; yamalı JS katmanı küçük bir proxy'den servis edilir. Ölçüm: **3.420 UI + 204 sunucu dizesi** (3.624), **225 şablon kuralı**, **44/44 JS dosyası**,
14 panelde çevrilmemiş arayüz dizesi **0**, `node --check` kırık 0. Kanvas: 33 `fillText`, 23 düz
literal (22 çevrildi, 1 biçim adı), 8 şablon argümanı — kayıt `TR/KANVAS.md`. Lisans: PolyForm Noncommercial 1.0.0; ticari kullanım için
yukarı akıştan ticari lisans gerekir. Bu depo ticari değildir ve hiçbir onay iddiası taşımaz.
