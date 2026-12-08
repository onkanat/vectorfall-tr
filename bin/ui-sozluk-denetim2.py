#!/usr/bin/env python3
"""Geçiş C parti denetimi — paragraf çevirileri için.

Kullanım: ui-sozluk-denetim2.py <parti.json>   (dosya yerinde denetlenir)
Denetimler
  1. boş değer yok
  2. değer anahtarla birebir aynı değil (çevrilmemiş)
  3. satır içi etiket dizisi KORUNMUŞ (<b>…</b>, <kbd>…</kbd>, <code>…</code> aynı sırada, aynı sayıda)
  4. değerde ters tırnak yok (koda gömülünce JS bozulur)
  5. 'siz' hitabı yok
  6. <code> içindeki metin değişmemiş (kod parçaları çevrilmez)
Çıkış 0 = geçti.
"""
import json, re, sys, pathlib

ETIKET = re.compile(r"<(/?)(b|kbd|span|i|em|strong|a|code|small|sup|sub|br)\b[^>]*>", re.I)
KOD = re.compile(r"<code[^>]*>(.*?)</code>", re.S | re.I)


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    yol = pathlib.Path(sys.argv[1])
    d = json.loads(yol.read_text(encoding="utf-8"))
    hata = []

    bos = [k for k, v in d.items() if not (v or "").strip()]
    if bos:
        hata.append(f"boş {len(bos)}: {bos[:2]}")

    ayni = [k for k, v in d.items() if (v or "").strip() == k.strip()]
    if ayni:
        hata.append(f"çevrilmemiş {len(ayni)}: {ayni[:2]}")

    etiket = []
    kod = []
    ters = []
    siz = []
    for k, v in d.items():
        v = v or ""
        e1 = [(m.group(1), m.group(2).lower()) for m in ETIKET.finditer(k)]
        e2 = [(m.group(1), m.group(2).lower()) for m in ETIKET.finditer(v)]
        if e1 != e2:
            etiket.append(k[:40])
        if KOD.findall(k) != KOD.findall(v):
            kod.append(k[:40])
        if "`" in v:
            ters.append(k[:40])
        if re.search(r"\b(verin|görün|seçin|yapın|kullanın|bakın|açın|deneyin|[a-z]+siniz|[a-z]+sınız)\b", v):
            siz.append(k[:40])

    if etiket:
        hata.append(f"etiket dizisi bozuk {len(etiket)}: {etiket[:3]}")
    if kod:
        hata.append(f"<code> içeriği değişmiş {len(kod)}: {kod[:3]}")
    if ters:
        hata.append(f"ters tırnaklı değer {len(ters)}: {ters[:3]}")
    if siz:
        hata.append(f"'siz' {len(siz)}: {siz[:3]}")

    print(f"metin      : {len(d)}")
    print(f"boş / aynı : {len(bos)} / {len(ayni)}")
    print(f"etiket     : bozuk {len(etiket)} · kod değişen {len(kod)}")
    print(f"ters tırnak: {len(ters)} · siz: {len(siz)}")
    if hata:
        print("\nİHLAL:")
        for h in hata:
            print("  -", h)
        return 1
    print("\nGEÇTİ")
    return 0


if __name__ == "__main__":
    sys.exit(main())
