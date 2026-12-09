#!/usr/bin/env python3
"""VectorFall çeviri proxy'si — 127.0.0.1:8093 → 127.0.0.1:8092 (P4c).

Yaptığı üç şey (imaja ve diske dokunmaz):
 1. /js/*.js  → TR/ui-dist/js altındaki yamalı sürümü servis eder (yoksa upstream).
 2. HTML      → <html lang="en"> → lang="tr" (CSS büyük harf kuralı Türkçe i/İ için).
 3. /v1/models JSON → title/summary alanlarını TR/model-kunye.json ile değiştirir.

Güvenlik: model adı kümesi kunye ile birebir eşleşmezse (sürüm değişti) JSON çevirisi
kapanır, istek olduğu gibi geçer ve günlüğe WARN yazılır. Bozuk yama asla servis edilmez.

Kullanım: ceviri-proxy.py [--port 8093] [--upstream 8092] [--ayrinti]
Günlük  : TR/ceviri-proxy-log.jsonl
"""
import argparse, http.client, http.server, json, pathlib, re, socketserver, sys, time

KOK = pathlib.Path(__file__).resolve().parents[1]
DIST = KOK / "TR" / "ui-dist"
KUNYE = KOK / "TR" / "model-kunye.json"
LOG = KOK / "TR" / "ceviri-proxy-log.jsonl"

ATLA_BASLIK = {"connection", "keep-alive", "transfer-encoding", "content-length", "content-encoding", "host"}


def cek(yol: str, port: int, method: str = "GET", govde=None, basliklar=None):
    basliklar = dict(basliklar or {})
    basliklar["Accept-Encoding"] = "identity"
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=300)
    try:
        conn.request(method, yol, body=govde, headers=basliklar)
        yanit = conn.getresponse()
        return yanit.status, dict(yanit.getheaders()), yanit.read()
    finally:
        conn.close()


def kunye_yukle(port: int, gunluk=print):
    """TR/model-kunye.json + sunucu model listesi uyumunu ölçer. (kunye, uyumlu) döner."""
    if not KUNYE.exists():
        gunluk("kunye: dosya yok — JSON çevirisi kapalı")
        return {}, False
    try:
        kunye = json.loads(KUNYE.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        gunluk("kunye: JSON bozuk — JSON çevirisi kapalı")
        return {}, False
    try:
        d = json.loads(cek("/v1/models", port)[2])
        adlar = {m["name"] for m in (d.get("models") if isinstance(d, dict) else d)}
    except Exception as e:  # noqa: BLE001
        gunluk(f"kunye: /v1/models okunamadı ({e}) — JSON çevirisi kapalı")
        return kunye, False
    if adlar == set(kunye):
        gunluk(f"kunye: UYUMLU ({len(kunye)} model) — JSON çevirisi açık")
        return kunye, True
    gunluk(f"kunye: UYUMSUZ ({len(adlar)} sunucu / {len(kunye)} sözlük) — JSON çevirisi kapalı")
    return kunye, False


class Sunucu(socketserver.ThreadingTCPServer):
    """allow_reuse_address SUNUCU sınıfında olmalı (handler'da yok sayılır) —
    yeniden başlatmada TIME_WAIT yüzünden 'Address already in use' alınmasın."""
    allow_reuse_address = True
    daemon_threads = True


class Proxy(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    upstream_host = "127.0.0.1"
    upstream_port = 8092
    kunye: dict = {}
    kunye_uyumlu: bool = False
    ayrinti = False

    # ---------- yardımcılar ----------
    def log_message(self, format, *args):
        pass  # kendi günlüğümüz var

    def kaydet(self, kayit: dict):
        kayit["ts"] = time.strftime("%Y-%m-%dT%H:%M:%S%z")
        with LOG.open("a", encoding="utf-8") as f:
            f.write(json.dumps(kayit, ensure_ascii=False) + "\n")

    def upstream(self, yol: str):
        govde = None
        if self.command in ("POST", "PUT", "PATCH"):
            n = int(self.headers.get("Content-Length") or 0)
            govde = self.rfile.read(n) if n else b""
        basliklar = {k: v for k, v in self.headers.items() if k.lower() not in ATLA_BASLIK}
        return cek(yol, self.upstream_port, self.command, govde, basliklar)

    def gonder(self, durum: int, basliklar: dict, veri: bytes):
        self.send_response(durum)
        for k, v in basliklar.items():
            if k.lower() in ATLA_BASLIK:
                continue
            self.send_header(k, v)
        self.send_header("Content-Length", str(len(veri)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(veri)

    # ---------- model künyesi ----------
    def json_cevir(self, veri: bytes) -> tuple[bytes, int]:
        if not self.kunye_uyumlu:
            return veri, 0
        try:
            d = json.loads(veri)
        except json.JSONDecodeError:
            return veri, 0
        liste = d.get("models") if isinstance(d, dict) else d
        if not isinstance(liste, list):
            return veri, 0
        n = 0
        for m in liste:
            if not isinstance(m, dict) or m.get("name") not in self.kunye:
                continue
            t = self.kunye[m["name"]]
            for alan in ("title", "summary"):
                if t.get(alan) and m.get(alan) and m[alan] != t[alan]:
                    m[alan] = t[alan]
                    n += 1
        return (json.dumps(d, ensure_ascii=False).encode("utf-8") if n else veri), n

    # ---------- istek ----------
    def isle(self):
        yol = self.path
        dosya_yolu = yol.split("?")[0]

        # 1) yamalı JS
        if self.command == "GET" and dosya_yolu.startswith("/js/") and dosya_yolu.endswith(".js"):
            yamali = DIST / "js" / pathlib.Path(dosya_yolu).name
            if yamali.exists():
                veri = yamali.read_bytes()
                self.gonder(200, {"Content-Type": "application/javascript; charset=utf-8"}, veri)
                self.kaydet({"yol": dosya_yolu, "kaynak": "yama", "bayt": len(veri)})
                return

        # 1b) yamalı index.html
        if self.command == "GET" and dosya_yolu in ("/", "/index.html"):
            hm = DIST / "index.html"
            if hm.exists():
                veri = hm.read_bytes()
                self.gonder(200, {"Content-Type": "text/html; charset=utf-8"}, veri)
                self.kaydet({"yol": dosya_yolu, "kaynak": "html-yama", "bayt": len(veri)})
                return

        durum, basliklar, veri = self.upstream(yol)
        ct = basliklar.get("Content-Type", basliklar.get("content-type", ""))
        degisti = 0

        # 2) HTML lang
        if "text/html" in ct and veri:
            yeni = re.sub(rb'<html lang="en"', b'<html lang="tr"', veri, count=1)
            if yeni != veri:
                veri = yeni
                degisti += 1

        # 3) model künyesi
        if "application/json" in ct and dosya_yolu.startswith("/v1/models") and veri:
            veri, n = self.json_cevir(veri)
            if n:
                degisti += n
                basliklar = {k: v for k, v in basliklar.items() if k.lower() != "content-length"}

        self.gonder(durum, basliklar, veri)
        if degisti or self.ayrinti:
            self.kaydet({"yol": dosya_yolu, "durum": durum, "degisen": degisti, "bayt": len(veri)})

    do_GET = do_POST = do_HEAD = do_PUT = do_DELETE = do_PATCH = isle


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8093)
    ap.add_argument("--upstream", type=int, default=8092)
    ap.add_argument("--ayrinti", action="store_true", help="her isteği günlüğe yaz")
    a = ap.parse_args()

    Proxy.upstream_port = a.upstream
    Proxy.ayrinti = a.ayrinti
    Proxy.kunye, Proxy.kunye_uyumlu = kunye_yukle(a.upstream)
    print(f"yamalı dosya: {len(list((DIST / 'js').glob('*.js'))) if (DIST / 'js').exists() else 0}")

    with Sunucu(("127.0.0.1", a.port), Proxy) as srv:
        print(f"çeviri proxy: http://127.0.0.1:{a.port}  →  http://127.0.0.1:{a.upstream}")
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            print("\ndurdu")


if __name__ == "__main__":
    main()
