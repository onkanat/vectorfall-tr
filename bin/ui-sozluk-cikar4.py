#!/usr/bin/env python3
"""Geçiş C: paragrafları (satır içi etiketleriyle) sözlük partilerine böler.

Kaynak: ~/Git/vectorfall/ui/js/*.js
  • tarayıcı tabanlı düz literal'ler (iç içe tırnak hatasını düzelten yol)
  • etiketler arası metin blokları; <b> <kbd> <code> gibi satır içi etiketler
    korunur, blok TEK paragraf olarak çevrilir

Mevcut sözlükte (ui-sozluk.json + kaynak 1..3) olan anahtarlar atlanır.
Yazar: TR/ui-sozluk-kaynak-4.json · TR/ui/parca-13..N.json
"""
import json, re, pathlib, collections

KOK = pathlib.Path(__file__).resolve().parents[1]
UI = pathlib.Path.home() / "Git" / "vectorfall" / "ui" / "js"
TR = KOK / "TR"
ILK_PARTI = 13
PARTI_KR = 9000

SATIR_ICI_AD = "b|kbd|span|i|em|strong|a|code|small|sup|sub|br"
SATIR_ICI = re.compile(rf"</?(?:{SATIR_ICI_AD})(?:\s[^>]*)?/?>", re.I)
RUN = re.compile(rf">((?:[^<>]|{SATIR_ICI.pattern}){{8,400}})<")
ETIKET = re.compile(r"<[^>]+>")
KOD_IZI = re.compile(r"(\$\{|`|\bR\(|\(\"|\.js\b|=>|\|\||&&|\bconst |\breturn |\bfunction\b|\{[^}]*\})")


def prose(t: str) -> bool:
    duz = ETIKET.sub(" ", t)
    kelime = re.findall(r"[A-Za-zçğıöşüÇĞİÖŞÜ]{2,}", duz)
    if len(kelime) < 4:
        return False
    if not re.search(r"[a-zçğıöşü]", duz):
        return False
    if KOD_IZI.search(t):
        return False
    if t.count("<") != t.count(">"):
        return False
    return True


def literaller(s: str):
    out, i, n = [], 0, len(s)
    while i < n:
        if s.startswith("//", i):
            j = s.find("\n", i)
            i = n if j < 0 else j
            continue
        c = s[i]
        if c in "'\"`":
            q, j, buf = c, i + 1, []
            while j < n:
                if s[j] == "\\" and j + 1 < n:
                    buf.append(s[j:j + 2])
                    j += 2
                    continue
                if s[j] == q:
                    break
                buf.append(s[j])
                j += 1
            out.append("".join(buf))
            i = j + 1
            continue
        i += 1
    return out


def duz_uygun(t: str) -> bool:
    if len(t) < 6 or " " not in t:
        return False
    if "<" in t or ">" in t or "{" in t or "}" in t or "`" in t:
        return False
    if not re.search(r"[A-Za-zçğıöşü]{2,} [A-Za-zçğıöşü]{2,}", t):
        return False
    if KOD_IZI.search(t):
        return False
    return True


def main():
    mevcut = set()
    for a in ("ui-sozluk.json", "ui-sozluk-kaynak.json", "ui-sozluk-kaynak-2.json", "ui-sozluk-kaynak-3.json"):
        p = TR / a
        if p.exists():
            mevcut |= set(json.loads(p.read_text(encoding="utf-8")))

    bulunan = collections.defaultdict(set)
    for p in sorted(UI.glob("*.js")):
        s = p.read_text(encoding="utf-8", errors="replace")
        for icerik in literaller(s):
            t = icerik.strip()
            if t and t not in mevcut and duz_uygun(t):
                bulunan[p.name].add(t)
        for m in RUN.finditer(s):
            t = m.group(1).strip()
            if t and t not in mevcut and prose(t):
                bulunan[p.name].add(t)

    kaynak = {t: {"dosyalar": sorted(f for f, st in bulunan.items() if t in st)}
              for t in sorted({t for st in bulunan.values() for t in st})}
    (TR / "ui-sozluk-kaynak-4.json").write_text(json.dumps(kaynak, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    toplam_kr = sum(len(k) for k in kaynak)
    etiketli = sum(1 for k in kaynak if "<" in k)
    print(f"geçiş C: {len(kaynak)} metin · {toplam_kr} kr · ~{toplam_kr // 6} kelime · etiketli blok {etiketli}")

    dosyalar = sorted(((f, sorted(st)) for f, st in bulunan.items()), key=lambda x: -sum(len(t) for t in x[1]))
    parti_say = max(1, -(-toplam_kr // PARTI_KR))
    parti = [{"dosyalar": [], "metinler": {}, "kr": 0} for _ in range(parti_say)]
    for dosya, metinler in dosyalar:
        h = min(parti, key=lambda p: p["kr"])
        h["dosyalar"].append(dosya)
        for t in metinler:
            if t in kaynak and t not in h["metinler"]:
                h["metinler"][t] = ""
                h["kr"] += len(t)
    for i, p in enumerate(parti):
        yol = TR / "ui" / f"parca-{ILK_PARTI + i}.json"
        if yol.exists():
            print(f"parça {ILK_PARTI + i}: ZATEN VAR — atlandı")
            continue
        yol.write_text(json.dumps(p["metinler"], ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(f"parça {ILK_PARTI + i}: {len(p['metinler']):4d} metin · {p['kr']:6d} kr · {', '.join(p['dosyalar'])[:66]}")
    print(f"parti sayısı: {parti_say} (parça {ILK_PARTI}..{ILK_PARTI + parti_say - 1})")


if __name__ == "__main__":
    main()
