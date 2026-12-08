#!/usr/bin/env python3
"""UI JS dosyalarına Türkçe sözlüğü uygular ve doğrular (P4b).

Okur : TR/ui-sozluk.json  ({"İngilizce": "Türkçe"})
       ~/Git/vectorfall/ui/js/*.js  (değiştirilmez)
Yazar: TR/ui-dist/js/<dosya>.js  (yalnız yamalanmış dosyalar)
Doğrulama: node --check. Dosya kırılırsa **güvenli kip** devreye girer: anahtarlar
ikili bölünerek denenir, kırılmana yol açan anahtar(lar) atlanır, kalanlar uygulanır.
Böylece tek bir kötü çeviri yüzünden dosyanın tamamı İngilizce'ye düşmez.

Kullanım: ui-yamala.py [--kuru]
"""
import json, re, subprocess, sys, pathlib

KOK = pathlib.Path(__file__).resolve().parents[1]
KAYNAK = pathlib.Path.home() / "Git" / "vectorfall" / "ui"
HEDEF = KOK / "TR" / "ui-dist"
SOZLUK = KOK / "TR" / "ui-sozluk.json"

# sözlüğe hiç girmemesi gereken (kod/CSS artığı) kalıplar
COP = re.compile(r"(monospace|=>|\.log\(|else if|return |function |\)\s*;|;\s*\()")
UZUN_ESIK = 40  # bu uzunluktaki anahtarlar cümle ortasında durur → düz metin değişimi


def temizle(deger: str) -> str:
    """Sözlük değerini koda gömülebilir hâle getirir: ters tırnak (markdown) ve
    sarmalayıcı tırnaklar atılır."""
    d = deger.replace("`", "").strip()
    if len(d) >= 2 and d[0] == d[-1] and d[0] in "'\"":
        d = d[1:-1].strip()
    return d


def kacis(metin: str, tirnak: str) -> str:
    metin = metin.replace("\\", "\\\\")
    if tirnak == "`":
        return metin.replace("`", "\\`").replace("${", "\\${")
    return metin.replace(tirnak, "\\" + tirnak)


def duz_degistir(s: str, sozluk: dict) -> tuple[str, int]:
    """Cümle ortasında duran (tırnaksız) anahtarları değiştirir."""
    if not sozluk:
        return s, 0
    desen = re.compile("|".join(re.escape(k) for k in sorted(sozluk, key=len, reverse=True)))
    parca, son, sayac = [], 0, 0
    for m in desen.finditer(s):
        # yalnız kesme işareti kaçırılır: \' her string bağlamında geçerlidir ve
        # Türkçe ek ('Derle'ye') yüzünden tek tırnaklı dizeleri kıran asıl sorundur
        tr = sozluk[m.group(0)].replace("'", "\\'")
        parca.append(s[son:m.start()])
        parca.append(tr)
        son = m.end()
        sayac += 1
    parca.append(s[son:])
    return "".join(parca), sayac


# Değişkenli şablonlar sabit anahtar olamaz (ör. "Card memory · ${a} of ${b} MB").
# Bunlar için dosya düzeyinde kalıp kuralı: (düzenli ifade, değiştirme).
SABLON = [
    (r"Card memory · (\$\{[^}]+\}) of (\$\{[^}]+\}) MB", r"Kart belleği · \1 / \2 MB"),
]


def sablon_uygula(s: str) -> tuple[str, int]:
    n = 0
    for desen, yer in SABLON:
        s, k = re.subn(desen, yer, s)
        n += k
    return s, n


# m.start() açılış tırnağının konumudur → desen tırnaktan ÖNCE bitmeli
NITELIK = re.compile(r"""(class|id|style|data-[a-z-]+)\s*=\s*$""")


def nitelik_ici(s: str, i: int) -> bool:
    """Konum bir HTML niteliğinin değeri mi (class="btn sm")? — sınıf adları çevrilmez."""
    return bool(NITELIK.search(s[max(0, i - 30):i]))


def uygula(s: str, sozluk: dict) -> tuple[str, int]:
    """Bir metne sözlüğün tamamını uygular."""
    s, sablon_n = sablon_uygula(s)
    uzun = {k: v for k, v in sozluk.items() if len(k) >= UZUN_ESIK or "<" in k}
    s, sayac = duz_degistir(s, uzun)
    kisa = {k: v for k, v in sozluk.items() if k not in uzun}
    for ing, tr in kisa.items():
        if not ing or not tr or ing == tr:
            continue
        if "'" in ing or '"' in ing or "`" in ing:
            continue
        for tirnak in ('"', "'"):
            desen = re.compile(tirnak + re.escape(ing) + tirnak)

            def degistir(m, t=tirnak, _tr=tr):
                if nitelik_ici(m.string, m.start()):
                    return m.group(0)          # class="btn sm" olduğu gibi kalır
                return t + kacis(_tr, t) + t

            yeni, n = desen.subn(degistir, s)
            if n:
                s, sayac = yeni, sayac + n
        desen = re.compile(">" + re.escape(ing) + "<")
        if desen.search(s):
            def yer(m, _tr=tr):
                return ">" + _tr.replace("'", "\\'") + "<"

            s, n = desen.subn(yer, s)
            sayac += n
    return s, sayac + sablon_n


def kontrol(metin: str) -> bool:
    r = subprocess.run(["node", "--input-type=module", "--check"], input=metin,
                       capture_output=True, text=True)
    return r.returncode == 0


def guvenli(metin: str, sozluk: dict) -> tuple[str, int, list[str]]:
    """Tüm sözlüğü dener; kırılırsa anahtarları ikili bölerek suçluyu ayıklar."""
    yeni, n = uygula(metin, sozluk)
    if kontrol(yeni):
        return yeni, n, []

    anahtarlar = list(sozluk)

    def bol(t: str, ks: list[str]):
        if not ks:
            return t, 0, []
        alt = {k: sozluk[k] for k in ks}
        t2, n2 = uygula(t, alt)
        if kontrol(t2):
            return t2, n2, []
        if len(ks) == 1:
            return t, 0, ks
        orta = len(ks) // 2
        t1, n1, a1 = bol(t, ks[:orta])
        t3, n3, a3 = bol(t1, ks[orta:])
        return t3, n1 + n3, a1 + a3

    return bol(metin, anahtarlar)


def main():
    kuru = "--kuru" in sys.argv
    ham = json.loads(SOZLUK.read_text(encoding="utf-8")) if SOZLUK.exists() else {}
    sozluk, temizlenen = {}, 0
    for k, v in ham.items():
        if not v or v == k or COP.search(k):
            continue
        t = temizle(v)
        if t != v:
            temizlenen += 1
        if t:
            sozluk[k] = t
    if temizlenen:
        print(f"{temizlenen} değerde ters tırnak/sarmal tırnak temizlendi")
    atilan = len(ham) - len(sozluk)
    print(f"sözlük: {len(sozluk)} kullanılabilir çeviri" + (f" ({atilan} boş/artık atlandı)" if atilan else ""))
    if not sozluk:
        print("sözlük boş — yamalanacak dosya yok (proxy upstream'i servis eder)")

    hedef_js = HEDEF / "js"
    if not kuru:
        hedef_js.mkdir(parents=True, exist_ok=True)

    print(f"{'dosya':22s} {'değişen':>7s}  durum")
    toplam, atlanan_toplam = 0, 0
    yazilan = set()
    for p in sorted((KAYNAK / "js").glob("*.js")):
        metin = p.read_text(encoding="utf-8", errors="surrogateescape")
        if kuru:
            yeni, n = uygula(metin, sozluk)
            atlanan = []
        else:
            yeni, n, atlanan = guvenli(metin, sozluk)
        toplam += n
        atlanan_toplam += len(atlanan)
        if n == 0:
            continue
        yazilan.add(p.name)
        if kuru:
            print(f"{p.name:22s} {n:7d}  (kuru — yazılmadı)")
            continue
        (hedef_js / p.name).write_text(yeni, encoding="utf-8")
        durum = "OK" if not atlanan else f"OK (atlanan {len(atlanan)} anahtar)"
        print(f"{p.name:22s} {n:7d}  {durum}")
    if not kuru:
        bayat = [f for f in hedef_js.glob("*.js") if f.name not in yazilan]
        for f in bayat:
            f.unlink()
        if bayat:
            print(f"bayat yama silindi: {len(bayat)} dosya")
    print(f"toplam değişen metin: {toplam}" + (f" · atlanan anahtar: {atlanan_toplam}" if atlanan_toplam else ""))
    if not kuru:
        print(f"yamalı dosyalar: {HEDEF}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
