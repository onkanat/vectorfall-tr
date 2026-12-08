#!/usr/bin/env python3
"""Üçüncü geçiş: tarayıcı tabanlı çıkarma (P4 · geçiş C).

Önceki iki geçiş regex ile tırnak eşleştiriyordu; iç içe tırnaklar yüzünden
(`q: "Something odd in my numbers?"` gibi) bazı metinler hiç görülmedi. Bu betik
JS'i tek geçişte tarar, string/şablon literal sınırlarını doğru bulur ve:

  A) düz literal  → anahtar = literal içeriği
  B) HTML bloğu   → satır içi etiketlerle (b, kbd, span, i, em, strong, a, code, br)
                    bölünmüş metni TEK paragraf olarak birleştirip anahtar yapar;
                    böylece cümle karışık dilde kalmaz.

Var olan sözlükte bulunan anahtarlar atlanır (yeniden çeviri yok).

Yazar: TR/ui-sozluk-kaynak-3.json · TR/ui/parca-13..N.json (--bol ile)
"""
import json, re, sys, pathlib, collections

KOK = pathlib.Path(__file__).resolve().parents[1]
UI = pathlib.Path.home() / "Git" / "vectorfall" / "ui" / "js"
TR = KOK / "TR"

ALLOW = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789çğıöşüÇĞİÖŞÜ .,;:!?'’\"-—–()%/+&$°×·…²№")
SATIR_ICI = re.compile(r"^</?(b|kbd|span|i|em|strong|a|code|small|sup|sub|br)(\s[^>]*)?/?>$", re.I)
ETIKET = re.compile(r"<[^>]+>")
COP = re.compile(r"(=>|\.log\(|else if|return |function |monospace|===|!==|\|\||&&)")


def literaller(s: str):
    """(içerik, tırnak) listesi — kaçışları ve // yorumlarını atlayarak."""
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
            out.append(("".join(buf), q))
            i = j + 1
            continue
        i += 1
    return out


def uygun_metin(t: str) -> bool:
    if len(t) < 4 or " " not in t:
        return False
    if any(ch not in ALLOW for ch in t):
        return False
    if not re.search(r"[A-Za-z]{2,} [A-Za-z]{2,}", t):
        return False
    if COP.search(t):
        return False
    return True


def paragraflar(html: str) -> list[str]:
    """HTML bloğundan satır içi etiketleri koruyan metin blokları çıkarır."""
    parcalar = ETIKET.split(html)
    etiketler = ETIKET.findall(html)
    bloklar, tampon = [], ""
    for idx, p in enumerate(parcalar):
        tampon += p
        arasi = etiketler[idx] if idx < len(etiketler) else None
        if arasi and SATIR_ICI.match(arasi.strip()):
            tampon += arasi
            continue
        t = tampon.strip()
        if len(t) >= 4 and re.search(r"[A-Za-zçğıöşü]{2}", t):
            bloklar.append(t)
        tampon = ""
    return bloklar


def main():
    mevcut = set()
    for ad in ("ui-sozluk.json", "ui-sozluk-kaynak.json", "ui-sozluk-kaynak-2.json"):
        p = TR / ad
        if p.exists():
            mevcut |= set(json.loads(p.read_text(encoding="utf-8")))

    bulunan = collections.defaultdict(set)
    for p in sorted(UI.glob("*.js")):
        s = p.read_text(encoding="utf-8", errors="replace")
        for icerik, _q in literaller(s):
            if "<" in icerik and ">" in icerik:
                adaylar = paragraflar(icerik)
            else:
                adaylar = [icerik.strip()]
            for t in adaylar:
                if t in mevcut or not uygun_metin(t):
                    continue
                bulunan[p.name].add(t)

    kaynak = {t: {"dosyalar": sorted(f for f, st in bulunan.items() if t in st)} for st in [] }  # noqa: F841
    kaynak = {}
    for t in sorted({t for st in bulunan.values() for t in st}):
        kaynak[t] = {"dosyalar": sorted(f for f, st in bulunan.items() if t in st)}
    (TR / "ui-sozluk-kaynak-3.json").write_text(json.dumps(kaynak, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"geçiş C: {len(kaynak)} yeni metin · {sum(len(k) for k in kaynak)} karakter")
    for k in list(kaynak)[:6]:
        print("  •", k[:100].replace("\n", " "))

    if "--bol" in sys.argv:
        parti_say = max(1, -(-sum(len(k) for k in kaynak) // 9000))
        ilk = 13
        dosyalar = sorted(((f, sorted(st)) for f, st in bulunan.items()), key=lambda x: -sum(len(t) for t in x[1]))
        parti = [{"dosyalar": [], "metinler": {}, "kr": 0} for _ in range(parti_say)]
        for dosya, metinler in dosyalar:
            h = min(parti, key=lambda p: p["kr"])
            h["dosyalar"].append(dosya)
            for t in metinler:
                if t in kaynak:
                    h["metinler"][t] = ""
                    h["kr"] += len(t)
        for i, p in enumerate(parti, 1):
            yol = TR / "ui" / f"parca-{ilk + i - 1}.json"
            if not yol.exists():
                yol.write_text(json.dumps(p["metinler"], ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
            print(f"parça {ilk + i - 1}: {len(p['metinler']):4d} metin · {p['kr']:6d} kr · {', '.join(p['dosyalar'])[:70]}")


if __name__ == "__main__":
    main()
