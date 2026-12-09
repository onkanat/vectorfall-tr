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
KURALLAR = KOK / "TR" / "ui-kurallar.json"


def kurallari_yukle() -> list:
    """Şablon metinleri için düzenli ifade kuralları: [{"desen": ..., "yer": ...}]."""
    try:
        return [(re.compile(k["desen"]), k["yer"]) for k in
                json.loads(KURALLAR.read_text(encoding="utf-8"))]
    except Exception:
        return []


def kural_uygula(metin: str, kurallar: list) -> tuple[str, int]:
    n = 0
    for desen, yer in kurallar:
        yeni, c = desen.subn(yer, metin)
        if c:
            metin, n = yeni, n + c
    return metin, n


# --- kod koruması -----------------------------------------------------------
# KURAL: uygulama kodu ve ÇALIŞTIRILABİLİR örnek kod (Python/CUDA) çevrilmez.
# Sözlük/kural bir örnek kod bloğunun içine düşerse burada upstream'den geri konur.
ONCE_KOD = re.compile(r"^\s*(#|import |from |print\(|for |while |if |def |return |with |class |np\.|cp\.|vf\.)", re.M)
IC_KOD = re.compile(r"print\(|\bnp\.|\bcp\.|\bvf\.|\bdtype|=\s*\"\"\"|=\s*\[|""")


TPL = re.compile(r"`((?:\\.|[^`\\])*)`", re.S)


def kod_mu(blok: str) -> bool:
    """Saf ÖRNEK KOD bloğu mu? (Python/CUDA örneği)

    JS şablonu (${...}) veya HTML içeren blok örnek kod sayılmaz — bunlar arayüz metnidir.
    """
    if "${" in blok or "<" in blok:
        return False
    return bool(re.search(r'"""|^\s*(import|from|print|def|for|while|if|return|with|class|#)\b|print\(|\bnp\.|\bcp\.|\bvf\.', blok, re.M))


def satir_kod_mu(s: str) -> bool:
    return bool(ONCE_KOD.match(s)) or "print(" in s


def kod_koru(orijinal: str, yeni: str) -> tuple[str, int]:
    """Yamalı metindeki örnek-kod parçalarını upstream hâline döndürür."""
    duz = 0
    ao = TPL.findall(orijinal)
    ay = TPL.findall(yeni)
    if len(ao) == len(ay):
        for a, b in zip(ao, ay):
            if a == b:
                continue
            if kod_mu(a):
                yeni = yeni.replace(b, a, 1); duz += 1
            elif "<" in a:                      # HTML yardım bloğu: yalnız kod satırlarını geri koy
                al, bl = a.splitlines(), b.splitlines()
                for i, sat in enumerate(al):
                    if i < len(bl) and sat != bl[i] and satir_kod_mu(sat):
                        yeni = yeni.replace(bl[i], sat, 1); duz += 1
    return yeni, duz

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
    # sayaç şablonları: "3 photos" → "3 fotoğraf" (Türkçede çoğul eki gerekmez, §4.1.10)
    (r"(\$\{[^}]+\}) photos", r"\1 fotoğraf"),
    (r"(\$\{[^}]+\}) clips", r"\1 klip"),
    (r"(\$\{[^}]+\}) tables", r"\1 tablo"),
    (r"(\$\{[^}]+\}) projects", r"\1 proje"),
    (r"(\$\{[^}]+\}) events", r"\1 olay"),
    (r"(\$\{[^}]+\}) models", r"\1 model"),
    (r"(\$\{[^}]+\}) items", r"\1 öğe"),
    (r"· idle\b", r"· boşta"),
    (r"last (\$\{[^}]+\}) min", r"son \1 dk"),
    (r"(\$\{[^}]*\}) effects\b", r"\1 efekt"),
    (r"Apply (\$\{[^}]*\})", r"\1 uygula"),
    (r"\bBatch: ", r"Toplu iş: "),
    (r"(\d+) effects\b", r"\1 efekt"),
    (r"whole clip · EBU R128", r"tüm klip · EBU R128"),
    (r"selection · EBU R128", r"seçim · EBU R128"),
    (r"\s*match loudness", r" ses düzeyini eşleştir"),
    (r"No selection · edits apply to the whole clip", r"Seçim yok · düzenlemeler tüm klibe uygulanır"),
    (r"to the whole clip", r"tüm klibe"),
    (r"to the selection", r"seçime"),
    (r"the rack to the whole clip", r"rafı tüm klibe"),
    (r"The rack is empty\. Add effects below, or choose a preset\. Press ",
     r"Raf boş. Aşağıdan efekt ekle ya da bir hazır ayar seç. Bas: "),
    (r"\+ (\d+) other programs?", r"+ \1 program daha"),
    (r"added (\d+) d ago", r"\1 gün önce eklendi"),
    (r"(\d+) clips", r"\1 klip"),
    (r"Ask a question about (\$\{[^}]+\}), or paste a quote to find where it came from…",
     r"\1 hakkında soru sor ya da nereden geldiğini bulmak için bir alıntı yapıştır…"),
    (r"Ask a question about (\$\{[^}]+\})", r"\1 hakkında soru sor"),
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


HTML_KAYNAK = KAYNAK / "index.html"
HTML_HEDEF = HEDEF / "index.html"


def html_yamala(sozluk: dict) -> tuple[int, int]:
    """index.html metin düğümlerini ve title/alt/placeholder niteliklerini yamalar.

    HTML'de kaçış yok (\\' gömmek markup'ı bozar) → düz replace.
    class/id/style/data-* değerlerine dokunulmaz: yalnız >metin< ve title/alt/placeholder.
    """
    if not HTML_KAYNAK.exists():
        return 0, 0
    s = HTML_KAYNAK.read_text(encoding="utf-8")
    n = 0
    for ing, tr in sozluk.items():
        if not ing or not tr or ing == tr or "<" in ing or ">" in ing:
            continue
        for kali in (">%s<", 'title="%s"', 'alt="%s"', 'placeholder="%s"'):
            eski = kali % ing
            if eski in s:
                n += s.count(eski)
                s = s.replace(eski, kali % tr)
    s = s.replace('<html lang="en"', '<html lang="tr"', 1)
    HTML_HEDEF.parent.mkdir(parents=True, exist_ok=True)
    HTML_HEDEF.write_text(s, encoding="utf-8")
    return n, len(s)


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

    kurallar = kurallari_yukle()
    if kurallar:
        print(f"şablon kuralı: {len(kurallar)}")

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
        yeni, kn = kural_uygula(yeni, kurallar)
        n += kn
        yeni, kd = kod_koru(metin, yeni)   # örnek kod upstream'den geri konur
        if kd:
            print(f"  kod korundu: {p.name} · {kd} blok/satır")
        toplam += n
        atlanan_toplam += len(atlanan)
        # n == 0 olsa da dosya yazılır: eksik dosya proxy'de upstream'e düşer ve o modül
        # İngilizce kalır (charts.js, fractal-map.js böyle kaçmıştı).
        if n == 0:
            if not kuru:
                (hedef_js / p.name).write_text(metin, encoding="utf-8")
                yazilan.add(p.name)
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
        hn, hboy = html_yamala(sozluk)
        print(f"index.html          {hn:7d}  {'OK' if hn else 'değişen yok'} ({hboy} bayt)")
        print(f"yamalı dosyalar: {HEDEF}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
