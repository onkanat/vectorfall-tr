#!/usr/bin/env python3
"""İkinci geçiş: şablon HTML'lerin metin düğümlerini (`>metin<`) çıkarır (P4 ek).

Birinci geçiş (ui-sozluk-cikar.py) yalnız tırnaklı literal'leri alır; arayüzde
görünen çoğu başlık/etiket ise şablon içinde `<div class="t">Models</div>` gibi
düz metin olarak durur. Bu betik onları bulur, birinci geçişte zaten olanları atar
ve 4 partiye böler.

Yazar: TR/ui-sozluk-kaynak-2.json · TR/ui/parca-{5,6,7,8}.json
"""
import json, re, pathlib, collections

KOK = pathlib.Path(__file__).resolve().parents[1]
UI = pathlib.Path.home() / "Git" / "vectorfall" / "ui" / "js"
TR = KOK / "TR"

ALLOW = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789çğıöşüÇĞİÖŞÜ .,;:!?'’\"-—–()%/+&$°×·…²")
DUGUM = re.compile(r">([^<>{}]{2,120})<")
CODE = re.compile(r"(=>|\.log\(|else if|return |function |monospace|=|\|)")
PARTI = 4
ILK_PARTI = 9


def uygun(t: str) -> bool:
    if any(c not in ALLOW for c in t) or CODE.search(t):
        return False
    if " " in t:
        return bool(re.search(r"[A-Za-z]{2,} [A-Za-z]{2,}", t))
    return len(t) >= 3 and t[0].isupper() and t[1:].islower()


def main():
    ilk = json.loads((TR / "ui-sozluk-kaynak.json").read_text(encoding="utf-8"))
    bulunan = collections.defaultdict(set)
    for p in sorted(UI.glob("*.js")):
        s = p.read_text(encoding="utf-8", errors="replace")
        for m in DUGUM.finditer(s):
            t = m.group(1).strip()
            if t in ilk or not uygun(t):
                continue
            bulunan[p.name].add(t)

    kaynak = {t: {"dosyalar": sorted(f for f, st in bulunan.items() if t in st), "adet": sum(1 for st in bulunan.values() if t in st)}
              for t in sorted({t for st in bulunan.values() for t in st})}
    (TR / "ui-sozluk-kaynak-2.json").write_text(json.dumps(kaynak, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    dosyalar = sorted(((f, sorted(st)) for f, st in bulunan.items()), key=lambda x: -sum(len(t) for t in x[1]))
    parti = [{"dosyalar": [], "metinler": {}, "kr": 0} for _ in range(PARTI)]
    for dosya, metinler in dosyalar:
        h = min(parti, key=lambda p: p["kr"])
        h["dosyalar"].append(dosya)
        for t in metinler:
            h["metinler"][t] = ""
        h["kr"] += sum(len(t) for t in metinler)

    for i, p in enumerate(parti):
        yol = TR / "ui" / f"parca-{ILK_PARTI + i}.json"
        if not yol.exists():
            yol.write_text(json.dumps(p["metinler"], ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(f"parça {ILK_PARTI + i}: {len(p['metinler']):4d} metin · {p['kr']:6d} kr · {', '.join(p['dosyalar'])[:80]}")
    print(f"yeni toplam: {len(kaynak)} metin")


if __name__ == "__main__":
    main()
