#!/bin/bash
# Gera e normaliza (-14 LUFS) a trilha principal e as dos cortes, da Parte 6 e dos bastidores.
set -euo pipefail
cd "$(dirname "$0")/../music"
TMP="$(mktemp -d)"
python3 make_music.py raw.wav "$TMP"
./normalize.sh raw.wav ../public/trilha.wav
for k in haiku sonnet opus fable mythos; do ./normalize.sh "$TMP/corte-$k.raw.wav" "../public/corte-$k.wav"; done
./normalize.sh "$TMP/parte6.raw.wav" ../public/parte6.wav
./normalize.sh "$TMP/bastidores.raw.wav" ../public/bastidores.wav
cp "$TMP/stems.ts" ../src/stems.ts
rm -rf "$TMP"
echo "Trilhas geradas em public/*.wav"
