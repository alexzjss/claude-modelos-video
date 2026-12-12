---
name: serie-startup
description: Cria novos vídeos, cortes, capas, carrosséis e legendas da série "Um dia numa startup" (Remotion + trilha sintetizada em Python), no estilo de papel, cartas e stop-motion. Use quando o pedido for um novo episódio, uma nova série no mesmo estilo, atualizar um modelo, ou gerar capa/legenda/corte.
---

# Série "Um dia numa startup"

Fábrica de vídeos verticais (1080×1920) com cartas colecionáveis, papel quente, ícones em stop-motion a 12fps e trilha 100% sintetizada. Leia `GUIA.md` (estrutura e comandos) e `CLAUDE.md` (regras) antes de mexer.

## Fluxo obrigatório (o dono do projeto exige)
1. **Pergunte antes de criar.** Use AskUserQuestion com opções, a recomendada primeiro. Cubra: tema, formato/duração, roteiro, visual, som, final/CTA, entregas. Checklist completo em `docs/PEDIDOS.md`.
2. **Storyboard antes do vídeo.** Renderize quadros soltos (`node stills.mjs . 30,300,600 <ComposiçãoId>`), confira com um contact sheet (`ffmpeg ... tile`) e só então renderize o vídeo.
3. **Trilha e vídeo andam juntos.** Tempos são espelhados em `music/make_music.py` (veja a tabela abaixo). Mudou um, mude o outro, rode `./scripts/trilhas.sh`.
4. **Confira de verdade:** `npx tsc --noEmit`, quadros renderizados, duração (`ffprobe`), volume (`ffmpeg -af ebur128`, alvo -14 LUFS, pico ≤ -1 dBTP). Você não ouve áudio: diga isso ao usuário.
5. **Entregue** com SendUserFile (caminho absoluto) e legenda(s) em `legendas/`.

## Onde cada coisa mora
| Quero... | Arquivo |
|---|---|
| Dados/versões dos modelos, paleta, durações | `src/theme.ts` (`MODELS`, `C`, `DUR`) |
| Ícones desenhados, papel, luz, medidores | `src/components.tsx` (`DOODLES`, `Paper`, `Doodle`) |
| Cena da carta (vira, atributos, resultado) | `src/CardScene.tsx` (`CARD_T`, `SKILL`, `CAPTIONS`) |
| Mini demonstrações | `src/Previews.tsx` |
| Vídeo principal | `src/Videos.tsx` |
| Cortes por modelo, carrossel, capas dos cortes | `src/Cuts.tsx` (`HOOKS`, `EXAMPLES`, `LADDER_NOTE`, `CUT`) |
| Episódio do time / bastidores (modo terminal) | `src/Team.tsx`, `src/Bastidores.tsx` |
| Registrar composição nova | `src/Root.tsx` |
| Trilha e efeitos | `music/make_music.py` |

## Tempos espelhados (Python ↔ TS)
`DUR` (theme.ts) · `CUT`/`EX_T` (Cuts.tsx) · `TEAM`/`BOARD_T` (Team.tsx) · `BTS` (Bastidores.tsx). Transições de página: `DUR.transition = 20` frames, descontadas do total (`- N * T`).

## Armadilhas já resolvidas
- Fontes ficam locais (`public/fonts`, carregadas em `theme.ts`); o Google Fonts falha na renderização em nuvem.
- Remotion não baixa o Chrome na nuvem: sempre `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
- `<Freeze>` só funciona em `Composition` com duração > 1 (por isso os slides do carrossel são Compositions renderizadas com `still`).
- Em transições, `z-index` não atravessa `Sequence`: a página que entra é recortada com `clipPath` (`PageTurn.tsx`).
- `usePop` é hook: não chame dentro de `map` (use o cálculo `usePopAt` em `Extras.tsx`).
- Emoji não renderiza bem no Chrome da nuvem: use SVG (`Check`, `Lock`) em vez de emoji nas cenas.
- Seta/linha entre cartões: roteie por fora dos cartões, nunca atravessando.

## Conteúdo (regras)
- Modelos: Haiku 5.5, Sonnet 5.5, Opus 5.5, Fable 5.2, Mythos 5.2. Mythos = mesmo nível do Fable, acesso restrito a organizações verificadas. Confirme versões oficiais antes de atualizar.
- Exemplos, barras e números dentro das cenas são **ilustrativos** e devem estar marcados assim.
- Final padrão: "Siga @alex.jsz e @claude.usp". Sem logos oficiais.
- Legendas: Instagram/TikTok (didática, tópicos, 5 hashtags) e LinkedIn (profissional, negrito unicode nas palavras-chave, ~900–1.200 caracteres). Modelos em `legendas/`.
