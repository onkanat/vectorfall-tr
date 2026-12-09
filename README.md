Required Notice: Copyright (c) 2026 Amir Husain (https://www.amirhusain.com)

# VectorFall — Turkish interface (unofficial)

Turkish localisation of the [VectorFall](https://github.com/ahtx/vectorfall) web UI. **Unofficial: not
affiliated with, endorsed by, or supported by Amir Husain or the VectorFall project.**

The algorithms, the models, the HTTP API and the container image are untouched. What changes is the
text: the whole DOM/JS user-interface layer is served in Turkish from a small proxy that sits in front
of your unchanged container.

| measured | value |
|---|---|
| translated strings | **3,283** unique (3,373 slot fills across 22 batches) |
| patched JS files | **42 of 44** (`ui/js/*.js`) |
| DOM text nodes in Turkish | **96.1 %** (73 Turkish / 3 English on the landing view) |
| syntax gate | `node --check` on every patched file: **0 broken** |
| model cards | 266 / 266 titles translated |
| canvas labels left English | 90 (`fillText` axis and scene text — see *Limits*) |

The three text nodes that stay English are deliberate: one canvas label (`LINPACK on the card`) and two
sample prompts that are sent to the model (`a dog on a beach`, `it was the`). Translating a prompt
changes what the demo asks the model, so it is left alone.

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

* **Canvas text stays English.** 90 `fillText` calls draw axis labels, scales and 3D scene text inside
  `<canvas>`; the DOM/JS string layer never sees them. Covering them needs code changes (an i18n layer
  with `t()` and a `tr.json`), which is the only path to a *supported* translation. See
  [`TR/KABUL.md`](TR/KABUL.md).
* Template strings with variables (`Card memory · ${a} of ${b} MB`) cannot be dictionary keys; they are
  handled as pattern rules in `bin/ui-yamala.py` (`SABLON`).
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
dokunulmaz; yamalı JS katmanı küçük bir proxy'den servis edilir. Ölçüm: **3.283 dize**, **42/44 JS
dosyası**, DOM'da **%96,1** Türkçe, `node --check` kırık 0. Kanvas etiketleri (90 `fillText`) kapsam
dışında — onlar için kod katmanı gerekir. Lisans: PolyForm Noncommercial 1.0.0; ticari kullanım için
yukarı akıştan ticari lisans gerekir. Bu depo ticari değildir ve hiçbir onay iddiası taşımaz.
