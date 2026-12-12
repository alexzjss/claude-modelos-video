#!/bin/bash
# Renderiza todos os vídeos, capas e o carrossel para out/ (leva um bom tempo).
set -euo pipefail
cd "$(dirname "$0")/.."
BX="${BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}"
OPT=(); [ -x "$BX" ] && OPT=(--browser-executable="$BX")
mkdir -p out/cortes out/carrossel
npx remotion render RoteiroMix out/claude-modelos-65s.mp4 "${OPT[@]}"
n=1; for id in haiku sonnet opus fable mythos; do
  npx remotion render "Corte-$id" "out/cortes/corte-$n-$id.mp4" "${OPT[@]}"
  npx remotion still "Capa-$id" "out/cortes/capa-$n-$id.png" "${OPT[@]}"
  n=$((n+1))
done
npx remotion render Parte6 out/parte6-time-completo.mp4 "${OPT[@]}"
npx remotion render Bastidores out/bastidores.mp4 "${OPT[@]}"
npx remotion still Capa out/capa.png "${OPT[@]}"
npx remotion still Capa-parte6 out/capa-parte6.png "${OPT[@]}"
npx remotion still Capa-bastidores out/capa-bastidores.png "${OPT[@]}"
npx remotion still Capa-bastidores-ab out/capa-bastidores-antes-depois.png "${OPT[@]}"
for i in 0 1 2 3 4 5 6; do npx remotion still "Carrossel-$i" "out/carrossel/slide-$((i+1)).png" "${OPT[@]}"; done
echo "Tudo em out/"
