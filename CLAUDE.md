# Série "Um dia numa startup" (Remotion + Python)

Leia `GUIA.md` antes de mexer (estrutura, comandos, cuidados) e use a skill `serie-startup` (`.claude/skills/serie-startup`). Pedidos prontos e checklist de perguntas: `docs/PEDIDOS.md`. Legendas ficam em `legendas/`.
Primeira vez na máquina: `./scripts/setup.sh` e `./scripts/instalar-skills.sh`.

## Como trabalhar com o dono do projeto
- Fale em português (PT-BR).
- Antes de criar ou mudar algo grande, ofereça opções pra escolher (pergunta com alternativas), com a recomendada primeiro. Não presuma estilo, duração, textos ou entregas.
- Mostre um storyboard (quadros soltos com `node stills.mjs`) antes de renderizar o vídeo inteiro.
- Diga o que não dá pra verificar: você não ouve o áudio, só mede o volume.

## Regras do projeto
- Estilo: papel quente, traço à mão com ícones em stop-motion a 12fps, cartas colecionáveis, página virando. O bônus usa o modo terminal escuro.
- Paleta em `C` (`src/theme.ts`), sem logos oficiais. Fontes locais em `public/fonts`.
- Final de todo vídeo: "Siga @alex.jsz e @claude.usp".
- Exemplos e barras são ilustrativos e devem estar marcados assim. O Mythos sempre aparece com "só para organizações verificadas".
- Tempos dos vídeos são espelhados em `music/make_music.py`. Mudou um, mude o outro e gere as trilhas de novo.
- Volume final: -14 LUFS (`music/normalize.sh`).
- Render sempre com `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
- Entregas vão para `out/` (ignorada pelo git); legendas e posts vão para `legendas/` (versionadas). Rode `npx tsc --noEmit` antes de renderizar.
