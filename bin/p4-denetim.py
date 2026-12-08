#!/usr/bin/env python3
"""P4 kabul denetimi: çeviri proxy'si gerçekten çeviriyor mu?

Ölçtüğü beş şey (hiçbiri iddia değil, canlı istek):
 1. upstream 8092 ve proxy 8093 ayakta
 2. HTML `lang="tr"`
 3. /v1/models başlıkları upstream'den farklı ve Türkçe karakter içeriyor
 4. yamalı JS sayısı ve her birinin `node --check` sonucu
 5. proxy günlüğünde yama/JSON değişim kaydı var

Kullanım: p4-denetim.py [--port 8093] [--upstream 8092]
Çıkış kodu 0 = geçti.
"""
import argparse, json, pathlib, re, subprocess, sys, urllib.request

KOK = pathlib.Path(__file__).resolve().parents[1]
DIST = KOK / "TR" / "ui-dist" / "js"
LOG = KOK / "TR" / "ceviri-proxy-log.jsonl"
TR_HARF = re.compile(r"[çğıöşüÇĞİÖŞÜ]")


def al(url: str) -> tuple[int, bytes]:
    with urllib.request.urlopen(url, timeout=20) as r:
        return r.status, r.read()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8093)
    ap.add_argument("--upstream", type=int, default=8092)
    a = ap.parse_args()
    hata = []

    # 1
    for ad, port in (("upstream", a.upstream), ("proxy", a.port)):
        try:
            d, _ = al(f"http://127.0.0.1:{port}/api/version")
            print(f"1. {ad} :{port} → HTTP {d}")
        except Exception as e:  # noqa: BLE001
            hata.append(f"{ad} :{port} yanıt vermiyor ({e})")

    # 2
    try:
        _, v = al(f"http://127.0.0.1:{a.port}/")
        ok = b'<html lang="tr"' in v
        print(f"2. HTML lang=tr : {'EVET' if ok else 'HAYIR'}")
        if not ok:
            hata.append("HTML lang=tr değil")
    except Exception as e:  # noqa: BLE001
        hata.append(f"HTML alınamadı ({e})")

    # 3
    try:
        _, up = al(f"http://127.0.0.1:{a.upstream}/v1/models")
        _, px = al(f"http://127.0.0.1:{a.port}/v1/models")
        u = {m["name"]: m for m in json.loads(up)["models"]}
        p = {m["name"]: m for m in json.loads(px)["models"]}
        fark = sum(1 for k in u if u[k].get("title") != p[k].get("title"))
        trl = sum(1 for k in p if TR_HARF.search(p[k].get("title", "") + p[k].get("summary", "")))
        print(f"3. künye: {fark}/{len(u)} başlık değişti · Türkçe karakterli: {trl}/{len(p)}")
        if fark == 0:
            hata.append("model künyesi çevrilmiyor (kunye uyumsuz ya da dosya yok)")
    except Exception as e:  # noqa: BLE001
        hata.append(f"/v1/models karşılaştırılamadı ({e})")

    # 4
    dosyalar = sorted(DIST.glob("*.js")) if DIST.exists() else []
    kirik = []
    for p_ in dosyalar:
        r = subprocess.run(["node", "--input-type=module", "--check"], input=p_.read_text(encoding="utf-8"),
                           capture_output=True, text=True)
        if r.returncode:
            kirik.append(p_.name)
    print(f"4. yamalı JS: {len(dosyalar)} · node --check kırık: {len(kirik)}")
    if kirik:
        hata.append(f"kırık yamalı dosya: {kirik[:5]}")
    if not dosyalar:
        hata.append("hiç yamalı JS yok (sözlük boş ya da yamalama koşmadı)")

    # 5
    satir = 0
    if LOG.exists():
        for s in LOG.read_text(encoding="utf-8").splitlines():
            if '"kaynak": "yama"' in s or '"degisen"' in s:
                satir += 1
    print(f"5. günlük kaydı: {satir}")
    if satir == 0:
        hata.append("proxy günlüğünde değişim kaydı yok")

    print()
    if hata:
        print("İHLAL:")
        for h in hata:
            print("  -", h)
        return 1
    print("GEÇTİ")
    return 0


if __name__ == "__main__":
    sys.exit(main())
