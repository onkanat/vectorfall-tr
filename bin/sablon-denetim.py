#!/usr/bin/env python3
"""Şablon (`${...}`) içindeki düz İngilizce parçaları sayar.

Kullanım: sablon-denetim.py [--liste]

Neden ayrı ölçüm: `ui-sozluk-cikar.py` süzgeci `${...}` taşıyan literal'leri
atlar, bu yüzden şablon içindeki cümleler ("Add a table", "Card reset — ",
"+ N other programs") hiçbir taramada görünmez. Bu betik yalnız o katmana bakar:
her template literal'i `${...}` sınırlarından böler, düz parçaları İngilizce
sözcük içeriyorsa sayar. `ui-kurallar.json` ile çevrilmiş olanlar düşer.
"""
import json
import pathlib
import re
import sys

KOK = pathlib.Path(__file__).resolve().parents[1]
JS = KOK / "TR" / "ui-dist" / "js"
KURAL = KOK / "TR" / "ui-kurallar.json"

TPL = re.compile(r"`((?:\\.|[^`\\])*)`")
TRK = re.compile(r"[çğıöşüÇĞİÖŞÜ]")
ENG = re.compile(r"\b(the|and|or|of|to|in|for|with|from|is|are|was|were|this|that|yours|your|you|it|its|not|no|if|then|than|more|less|all|any|each|per|into|over|under|after|before|between|about|can|will|would|should|may|might|must|do|does|did|add|press|run|start|stop|load|open|close|show|hide|new|other|program|reset|failed|ready|idle|busy|words|photos|table|files?)\b", re.I)
KOD = re.compile(r"^\s*$|=>|[{};]|\b(function|return|const|let|var|else|class|style)\b")


def parcalar(metin):
    """Template literal'i `${...}` sınırlarından böler; düz parçaları verir."""
    out, i, n, son = [], 0, len(metin), 0
    while i < n:
        if metin.startswith("${", i):
            if i > son:
                out.append(metin[son:i])
            derin, j = 1, i + 2
            while j < n and derin:
                if metin[j] == "{":
                    derin += 1
                elif metin[j] == "}":
                    derin -= 1
                j += 1
            i = son = j
        elif metin[i] == "\\":
            i += 2
        else:
            i += 1
    if son < n:
        out.append(metin[son:])
    return out


def main():
    kurallar = json.load(open(KURAL, encoding="utf-8")) if KURAL.exists() else []
    desenler = [re.compile(k["desen"]) for k in kurallar]
    bulunan = {}
    for f in sorted(JS.glob("*.js")):
        t = f.read_text(encoding="utf-8", errors="ignore")
        for m in TPL.finditer(t):
            for p in parcalar(m.group(1)):
                s = p.strip(" \n\t·—-")
                if len(s) < 6 or TRK.search(s) or KOD.search(s):
                    continue
                if not ENG.search(s):
                    continue
                if any(d.search(s) for d in desenler):
                    continue  # kural yakalıyor, çevrilecek
                bulunan.setdefault(s, set()).add(f.name)

    print(f"şablon içinde düz İngilizce parça: {len(bulunan)}")
    if "--liste" in sys.argv or bulunan:
        for s in sorted(bulunan)[:40]:
            print(f"   [{','.join(sorted(bulunan[s]))[:18]}] {s[:90]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
