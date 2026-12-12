#!/bin/bash
# Prepara uma máquina nova para trabalhar neste projeto.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "→ Dependências do Node"
npm install --loglevel=error

echo "→ Dependências do Python (trilha sintetizada)"
python3 -m pip install -q -r requirements.txt

echo "→ Conferindo ferramentas"
command -v ffmpeg >/dev/null || { echo "FALTA: ffmpeg (sudo apt install ffmpeg)"; exit 1; }
command -v python3 >/dev/null || { echo "FALTA: python3"; exit 1; }
[ -f public/fonts/Fraunces.woff2 ] || echo "AVISO: fontes ausentes em public/fonts (veja docs/FONTES.md)"

echo "→ Gerando todas as trilhas (precisa antes de renderizar)"
./scripts/trilhas.sh

echo "→ Type-check"
npx tsc --noEmit
echo "Tudo certo. Veja GUIA.md para renderizar."
