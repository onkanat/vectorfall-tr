#!/usr/bin/env python3
"""UI metinlerini JS kaynağından çıkarır (P4 sözlük girdisi).

Okur : ~/Git/vectorfall/ui/js/*.js + ui/index.html
Yazar: TR/ui-sozluk-kaynak.json  — {"metin": {"dosyalar": [...], "adet": n}}
       TR/ui-sozluk.json         — {"metin": ""}   (çeviri hedefi, boş)

Süzgeç (yanlış eşleşmeyi önler):
  - en az 4 karakter, içinde boşluk var
  - yalnız harf/rakam/boşluk ve . , ' ’ - — : ; ( ) % ? ! … / + & " $ karakterleri
  - en az iki sözcük, her biri en az 2 harf
  - CSS/URL/şablon artığı içerenler ({, }, <, >, \\, _) atlanır
  - "px|em|rgba|http|www|json|svg|true|false|null" içerenler atlanır
"""
import json, re, pathlib, collections

KOK = pathlib.Path(__file__).resolve().parents[1]
UI = pathlib.Path.home() / "Git" / "vectorfall" / "ui"
CIKTI_D = KOK / "TR"

LIT = re.compile(r"""(['"`])((?:\\.|(?!\1).){4,}?)\1""")
OK = re.compile(r"""^[A-Za-z0-9 ,.'’\-—:;()%?!…/+&"$]*$""")
IKI = re.compile(r"[A-Za-z]{2,} [A-Za-z]{2,}")
AT = re.compile(r"[{}<>\\_]")


def uygun(t: str) -> bool:
    if " " not in t or len(t) < 4:
        return False
    if not OK.match(t) or not IKI.search(t) or AT.search(t):
        return False
    if re.search(r"\b(px|em|rgba|http|www\.|json|svg|true|false|null)\b", t, re.I):
        return False
    return True


def main():
    bulunan = collections.defaultdict(lambda: {"dosyalar": set(), "adet": 0})
    for p in sorted((UI / "js").glob("*.js")):
        s = p.read_text(encoding="utf-8", errors="replace")
        for m in LIT.finditer(s):
            t = m.group(2)
            if uygun(t):
                k = t.strip()
                bulunan[k]["dosyalar"].add(p.name)
                bulunan[k]["adet"] += 1

    kaynak = {k: {"dosyalar": sorted(v["dosyalar"]), "adet": v["adet"]} for k, v in sorted(bulunan.items())}
    (CIKTI_D / "ui-sozluk-kaynak.json").write_text(json.dumps(kaynak, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")

    hedef = CIKTI_D / "ui-sozluk.json"
    if not hedef.exists():
        hedef.write_text(json.dumps({k: "" for k in kaynak}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print("ui-sozluk.json oluşturuldu (boş çeviriler)")
    else:
        print("ui-sozluk.json zaten var — üzerine yazılmadı")

    kr = sum(len(k) for k in kaynak)
    print(f"metin: {len(kaynak)} · karakter: {kr} · ~kelime: {kr // 6}")
    en = sorted(kaynak.items(), key=lambda x: -len(x[0]))[:3]
    for k, v in en:
        print(f"  {len(k):5d} kr · {','.join(v['dosyalar'])[:60]} · {k[:70]}...")


if __name__ == "__main__":
    main()
