#!/bin/bash
# 8092 tek geçiş — Türkçe proxy'yi asıl portun sahibi yapar.
# Bugünkü düzen:  tünel 8092→konteyner · proxy 8093→8092 (yan yana, İngilizce asıl)
# Geçiş sonrası :  tünel 8094→konteyner · proxy 8092→8094 (tek adres, Türkçe)
#
# Kullanım: 8092-tek-gecis.sh [--kuru] [--geri-al]
#   --kuru     : yalnız ön koşulları ölçer, hiçbir şeyi durdurmaz/başlatmaz
#   --geri-al  : Türkçe proxy'yi kaldırır, tüneli 8092'ye, proxy'yi 8093'e döndürür
set -u
VF="$HOME/Git/vectorfall"
LOG="$VF/TR/8092-gecis.log"
TUNEL_HOST="precision-lab"
TUNEL_ESKI="-L 8092:127.0.0.1:8092 -L 8493:127.0.0.1:8493"
TUNEL_YENI="-L 8094:127.0.0.1:8092 -L 8493:127.0.0.1:8493"
SAAT=$(date "+%Y-%m-%d %H:%M:%S %z")
KURU=0; GERI=0
for a in "$@"; do
  case "$a" in
    --kuru) KURU=1 ;;
    --geri-al) GERI=1 ;;
  esac
done

log() { echo "[$SAAT] $*" | tee -a "$LOG"; }
olc() { curl -s -m 5 -o /dev/null -w "%{http_code}" "$1"; }
proxy_sur() { pgrep -f "ceviri-proxy.py" | head -1; }
tunel_durdur() { pkill -f "ssh .*-L 809[24]:127.0.0.1:8092" ; sleep 1; }
tunel_kur() {
  # shellcheck disable=SC2086
  ssh -f -N -o BatchMode=yes -o ExitOnForwardFailure=yes -o ServerAliveInterval=30 \
      -o ServerAliveCountMax=3 $1 "$TUNEL_HOST"
}

# ── ön koşullar ───────────────────────────────────────────────────────────────
if [ "$KURU" = 1 ]; then
  echo "kuru koşum — hiçbir şey değişmez"
  echo "  tünel 8092 : $(olc http://127.0.0.1:8092/)"
  echo "  proxy 8093 : $(olc http://127.0.0.1:8093/)"
  echo "  proxy süreç: $(proxy_sur || echo yok)"
  echo "  yamalı JS  : $(ls "$VF/TR/ui-dist/js" 2>/dev/null | wc -l | tr -d ' ')"
  echo "  sözlük     : $(python3 -c "import json;print(len(json.load(open('$VF/TR/ui-sozluk.json'))))" 2>/dev/null)"
  exit 0
fi

# ── geri alma ────────────────────────────────────────────────────────────────
if [ "$GERI" = 1 ]; then
  log "geri alma: Türkçe proxy kaldırılıyor"
  pkill -f "ceviri-proxy.py --port 8092" ; sleep 1
  tunel_durdur; tunel_kur "$TUNEL_ESKI"
  sleep 2
  log "tünel 8092 → $(olc http://127.0.0.1:8092/)"
  echo 8092 > "$VF/TR/.tunel-port"      # tünel yeniden 8092'de
  ( cd "$VF" && nohup python3 -u bin/ceviri-proxy.py --port 8093 > TR/proxy-cikti.log 2>&1 & )
  sleep 3
  log "proxy 8093 → $(olc http://127.0.0.1:8093/)"
  exit 0
fi

# ── geçiş ─────────────────────────────────────────────────────────────────────
log "=== 8092 tek geçiş başladı ==="
log "ön koşul: tünel 8092 → $(olc http://127.0.0.1:8092/) · yamalı JS $(ls "$VF/TR/ui-dist/js" | wc -l | tr -d ' ')"

if [ ! -d "$VF/TR/ui-dist/js" ]; then
  log "HATA: yamalı JS dizini yok ($VF/TR/ui-dist/js) — geçiş yapılmadı"; exit 1
fi

# 1) Türkçe proxy'yi (8093) durdur — 8092'yi o alacak
pkill -f "ceviri-proxy.py" ; sleep 1
log "proxy 8093 durduruldu"

# 2) eski tüneli kaldır, 8094'te yenisini kur
tunel_durdur; tunel_kur "$TUNEL_YENI"
for i in 1 2 3 4 5; do
  kod=$(olc http://127.0.0.1:8094/)
  [ "$kod" = "200" ] && break
  sleep 2
done
log "yeni tünel 8094 → $kod"
if [ "$kod" != "200" ]; then
  log "HATA: tünel 8094 açılmadı — eski düzene dönülüyor"
  tunel_durdur; tunel_kur "$TUNEL_ESKI"; sleep 2
  ( cd "$VF" && nohup python3 -u bin/ceviri-proxy.py --port 8093 > TR/proxy-cikti.log 2>&1 & )
  log "geri dönüş: tünel 8092 $(olc http://127.0.0.1:8092/) · proxy 8093 $(olc http://127.0.0.1:8093/)"
  exit 1
fi

# 3) Türkçe proxy'yi 8092'de başlat
( cd "$VF" && nohup python3 -u bin/ceviri-proxy.py --port 8092 --upstream 8094 > TR/proxy-8092.log 2>&1 & )
sleep 4
kod=$(olc http://127.0.0.1:8092/)
log "proxy 8092 → $kod"
if [ "$kod" != "200" ]; then
  log "HATA: proxy 8092 yanıt vermiyor — log: $(tail -3 "$VF/TR/proxy-8092.log" | tr '\n' ' ')"
  exit 1
fi

# 4) kabul: lang=tr, künye, dosya sayısı, proxy↔upstream karşılaştırması
( cd "$VF" && python3 bin/p4-denetim.py --port 8092 --upstream 8094 ) >> "$LOG" 2>&1
KABUL=$?
log "p4-denetim çıkış kodu: $KABUL"
if [ "$KABUL" != 0 ]; then
  log "HATA: kabul geçmedi — geri almak için: $0 --geri-al"
  exit 1
fi

echo 8094 > "$VF/TR/.tunel-port"      # vf-tunel.sh bu portu canlı tutacak
log "=== geçiş tamam: 8092 = Türkçe (upstream 8094) · tek adres ==="
log "İngilizce'ye dönüş: $0 --geri-al"
exit 0
