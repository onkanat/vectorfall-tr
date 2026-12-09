#!/usr/bin/env python3
"""Kanvas (fillText) yazılarını sayar: çevrilmiş / İngilizce kalan.

Kullanım: kanvas-denetim.py [--md]   → TR/KANVAS.md üretir, ekrana özet basar.

Ölçüt: yamalı sürümdeki fillText/strokeText argümanlarında geçen düz literal
(şablon `${...}` olanlar ayrı sayılır, çevrilemez). Türkçe karakter ya da
Türkçe sözlük karşılığı varsa "çevrilmiş", değilse "İngilizce" sayılır.
"""
import json
import pathlib
import re
import sys

KOK = pathlib.Path(__file__).resolve().parents[1]
JS_UP = KOK / "ui" / "js"
JS_TR = KOK / "TR" / "ui-dist" / "js"
SOZLUK = KOK / "TR" / "ui-sozluk.json"

TURKCE = re.compile(r"[çğıöşüÇĞİÖŞÜ]")
CAGRI = re.compile(r"(?:fillText|strokeText)\(\s*(['\"`])((?:\\\\.|(?!\1).){1,140})\1")
KELIME = re.compile(r"[A-Za-z]{3,}")


def litreler(kok):
    out = []
    for f in sorted(kok.glob("*.js")):
        t = f.read_text(encoding="utf-8", errors="ignore")
        for m in CAGRI.finditer(t):
            out.append((f.name, m.group(2)))
    return out


def main():
    sozluk = json.load(open(SOZLUK, encoding="utf-8")) if SOZLUK.exists() else {}
    up = litreler(JS_UP)
    tr = litreler(JS_TR)
    # Çağrı sayısı değişmediyse sırayla eşleştir: metin değiştiyse çevrilmiş sayılır.
    ayni_sayi = len(up) == len(tr)
    dolu = []      # şablon / değişken içeren — çevrilemez
    cevrili = []   # Türkçe
    ing = []       # İngilizce kalmış
    for i, (dosya, s) in enumerate(tr):
        if "${" in s or "+" in s:
            dolu.append((dosya, s))
            continue
        degisti = ayni_sayi and up[i][1] != s
        if degisti or TURKCE.search(s) or s in sozluk.values():
            cevrili.append((dosya, s))
        elif KELIME.search(s):
            ing.append((dosya, s))

    print(f"fillText çağrısı   : upstream {len(up)} · yamalı {len(tr)}")
    print(f"düz literal        : {len(cevrili) + len(ing)} (çevrilmiş {len(cevrili)} · İngilizce {len(ing)})")
    print(f"şablon/değişken    : {len(dolu)} (çevrilemez — değer çalışma anında gelir)")

    if "--md" in sys.argv:
        yol = KOK / "TR" / "KANVAS.md"
        satir = [
            "# Kanvas yazıları — kapsam kaydı",
            "",
            "`bin/kanvas-denetim.py --md` ile üretilir. Grafiklerdeki yazılar DOM'da",
            "görünmez; bu yüzden ayrı ölçülür.",
            "",
            "| ölçüm | sayı |",
            "|---|---|",
            f"| fillText çağrısı (upstream / yamalı) | {len(up)} / {len(tr)} |",
            f"| düz literal — çevrilmiş | {len(cevrili)} |",
            f"| düz literal — İngilizce kalan | {len(ing)} |",
            f"| şablon/değişken argüman (çevrilemez) | {len(dolu)} |",
            "",
        ]
        if ing:
            satir += ["## İngilizce kalan literaller", "", "| dosya | metin |", "|---|---|"]
            satir += [f"| `{d}` | `{s}` |" for d, s in sorted(set(ing))]
            satir += [""]
        if dolu:
            satir += ["## Şablon argümanlar (bilinçli kapsam dışı)", "", "| dosya | argüman |", "|---|---|"]
            satir += [f"| `{d}` | `{s[:70]}` |" for d, s in sorted(set(dolu))]
            satir += [""]
        yol.write_text("\n".join(satir), encoding="utf-8")
        print(f"yazıldı: {yol.relative_to(KOK)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
