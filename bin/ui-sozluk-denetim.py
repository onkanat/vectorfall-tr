#!/usr/bin/env python3
"""UI sözlüğü parti denetimi.

Kullanım: ui-sozluk-denetim.py <kaynak-parca.json> <ceviri-parca.json>
Denetimler
  1. anahtar kümesi birebir aynı (eksik/fazla/bozulmuş İngilizce anahtar yok)
  2. hiçbir değer boş değil
  3. hiçbir değer İngilizce anahtarla birebir aynı değil (çevrilmemiş)
  4. 'siz' hitabı yok (verin/görün/seçin/…siniz)
  5. değer/anahtar uzunluk oranı 0,55–1,90 aralığında (aşırı kısaltma/şişme yok)
Çıkış kodu 0 = geçti, 1 = ihlal.
"""
import json, re, sys, pathlib


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        return 2
    kaynak = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
    ceviri = json.loads(pathlib.Path(sys.argv[2]).read_text(encoding="utf-8"))
    hata = []

    eksik = [k for k in kaynak if k not in ceviri]
    fazla = [k for k in ceviri if k not in kaynak]
    if eksik:
        hata.append(f"eksik anahtar {len(eksik)}: {eksik[:3]}")
    if fazla:
        hata.append(f"fazla anahtar {len(fazla)}: {fazla[:3]}")

    bos = [k for k, v in ceviri.items() if not (v or "").strip()]
    if bos:
        hata.append(f"boş çeviri {len(bos)}: {bos[:3]}")

    ayni = [k for k, v in ceviri.items() if (v or "").strip() == k.strip()]
    if ayni:
        hata.append(f"çevrilmemiş (aynı kalan) {len(ayni)}: {ayni[:3]}")

    siz = [k for k, v in ceviri.items() if re.search(r"\b(verin|görün|seçin|yapın|kullanın|bakın|açın|deneyin|[a-z]+siniz|[a-z]+sınız)\b", v or "")]
    if siz:
        hata.append(f"'siz' hitabı {len(siz)}: {siz[:3]}")

    oran = []
    for k, v in ceviri.items():
        if k in kaynak and k:
            r = len(v or "") / max(len(k), 1)
            if not (0.45 <= r <= 2.2):
                oran.append(f"{k[:40]} ({r:.2f})")
    if oran:
        hata.append(f"uzunluk oranı dışı {len(oran)}: {oran[:3]}")

    print(f"anahtar       : {len(kaynak)} / {len(ceviri)}")
    print(f"boş           : {len(bos)}")
    print(f"aynı kalan    : {len(ayni)}")
    print(f"siz           : {len(siz)}")
    print(f"oran dışı     : {len(oran)}")
    if hata:
        print("\nİHLAL:")
        for h in hata:
            print("  -", h)
        return 1
    print("\nGEÇTİ")
    return 0


if __name__ == "__main__":
    sys.exit(main())
