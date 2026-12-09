# Rehber (P2) — tek dosya

Rehberin birleşik metni bu klasörde değil, bölümlerin yanında duruyor:

- **Birleşik metin:** [`rehber/tum-metin.md`](rehber/tum-metin.md) (13 bölüm + önsöz, içindekiler bağları çalışsın diye aynı klasörde)
- **Bölümler:** `rehber/ch01.md` … `rehber/ch13.md`, `rehber/00-onsoz.md`
- **Birleştirme:** `python3 bin/rehber-birlestir.py --yaz`
- **Denetim:** `python3 bin/tr-denetim-rehber.py TR/kaynak/rehber-ham.md TR/rehber/tum-metin.md`
  → 10.441 / 11.714 kelime (%89), 73 başlık, çevrilmemiş İngilizce paragraf 0

Bu dosya yalnız yönlendirme; metin burada **kopyalanmaz** (iki kopya ayrışır).
