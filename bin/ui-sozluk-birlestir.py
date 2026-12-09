#!/usr/bin/env python3
"""UI sözlük partilerini birleştirir (P4).

Okur : TR/ui/parca-1..8.json
Yazar: TR/ui-sozluk.json  ({"İngilizce": "Türkçe"})

Kural: bütün partiler %100 dolmadan yazmaz (yarım sözlükle UI'yı yarım Türkçe
bırakmamak için). --zor ile eksik partiler atlanır (geliştirme için).

Kullanım: ui-sozluk-birlestir.py [--zor]
"""
import json, pathlib, re, sys

KOK = pathlib.Path(__file__).resolve().parents[1]
TR = KOK / "TR"
PARTILER = [p for p in sorted((TR / "ui").glob("parca-*.json"))
            if p.name != "parca-dagilim.json"]


def main():
    zor = "--zor" in sys.argv
    birlesik, eksik_parti = {}, []
    print(f"{'parti':8s} {'dolu':>6s} {'toplam':>7s}  durum")
    for p in PARTILER:
        if not p.exists():
            eksik_parti.append((p.name, 0, 0))
            print(f"{p.name:8s} {0:6d} {0:7d}  YOK")
            continue
        d = json.loads(p.read_text(encoding="utf-8"))
        dolu = {k: v for k, v in d.items() if (v or "").strip()}
        # 'Kod: …' / anahtarı tekrarlayan değerler çeviri değil, kod parçası işaretidir
        cop = {k for k, v in dolu.items()
               if re.match(r"^(Kod|Code)\s*:", v) or (k in v and len(v) <= len(k) + 12)}
        for k in cop:
            dolu.pop(k)
        if cop:
            print(f"  {p.name}: {len(cop)} kod-parçası değeri atıldı")
        durum = "tam" if len(dolu) == len(d) else f"EKSİK ({len(d) - len(dolu)} boş)"
        print(f"{p.name:8s} {len(dolu):6d} {len(d):7d}  {durum}")
        if len(dolu) != len(d):
            eksik_parti.append((p.name, len(dolu), len(d)))
        birlesik.update(dolu)

    if eksik_parti and not zor:
        print("\nYAZILMADI: eksik parti var — sözlük yarım kalır.")
        for ad, dolu, top in eksik_parti:
            print(f"  - {ad}: {dolu}/{top}")
        return 1

    hedef = TR / "ui-sozluk.json"
    hedef.write_text(json.dumps(dict(sorted(birlesik.items())), ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"\nyazıldı: {hedef} ({len(birlesik)} çeviri)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
