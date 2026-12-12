#!/bin/bash
# Instala as skills de terceiros usadas na série, em ~/.claude/skills (ou na pasta passada como 1º argumento).
# Elas não ficam neste repositório porque pertencem a outros autores (um deles sem licença declarada);
# o script baixa direto da fonte oficial.
#   ./scripts/instalar-skills.sh            -> instala para o usuário
#   ./scripts/instalar-skills.sh .claude/skills  -> instala só neste projeto
set -euo pipefail
DEST="${1:-$HOME/.claude/skills}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$DEST"

echo "→ Skills oficiais do Remotion (remotion-dev/skills)"
git clone -q --depth 1 https://github.com/remotion-dev/skills "$TMP/remotion"
cp -R "$TMP"/remotion/skills/* "$DEST"/

echo "→ video-shotcraft (Vincentwei1021/video-shotcraft, Apache-2.0)"
git clone -q --depth 1 https://github.com/Vincentwei1021/video-shotcraft "$TMP/shotcraft"
rm -rf "$DEST/video-shotcraft"
mkdir -p "$DEST/video-shotcraft"
# sem demos, galeria e assets pesados (~50 MB): só o que a skill precisa para funcionar
for item in SKILL.md LICENSE README.md agents references shot-polish template publish; do
  [ -e "$TMP/shotcraft/$item" ] && cp -R "$TMP/shotcraft/$item" "$DEST/video-shotcraft/"
done

echo "Pronto. Skills em: $DEST"
ls "$DEST"
