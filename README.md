# Um dia numa startup

Série de vídeos verticais (1080×1920) que explica os modelos do Claude (Haiku, Sonnet, Opus, Fable e Mythos) com cartas colecionáveis, desenho à mão em stop-motion e trilha 100% sintetizada. Feito com **Claude Code**: animações em React + [Remotion](https://remotion.dev), música e efeitos em Python.

## Começar
```bash
./scripts/setup.sh             # dependências, trilhas e type-check
./scripts/instalar-skills.sh   # skills de terceiros (Remotion, video-shotcraft)
npx remotion studio            # editor visual
./scripts/render-tudo.sh       # todos os vídeos, capas e carrossel em out/
```
Requisitos: Node 20.19+/22.13+, Python 3 (numpy e scipy), ffmpeg.

## Mapa
| Pasta | O que tem |
|---|---|
| `src/` | cenas, componentes e composições (veja `src/Root.tsx`) |
| `music/` | `make_music.py` (trilha e efeitos), `normalize.sh` (-14 LUFS) |
| `legendas/` | legendas e posts de cada vídeo |
| `docs/` | pedidos prontos, checklist de perguntas, fontes |
| `scripts/` | setup, skills, trilhas, render e utilitários |
| `.claude/skills/serie-startup/` | skill que ensina o Claude a criar novos episódios |
| `GUIA.md` / `CLAUDE.md` | guia técnico completo e regras do projeto |

## Vídeos
Principal (~64s), 5 cortes por modelo (~20s), Parte 6 (o time completo), Bastidores (modo terminal), carrossel 1080×1350 e capas.

Os exemplos e barras nos vídeos são ilustrativos. O acesso ao Mythos é restrito a organizações verificadas.
