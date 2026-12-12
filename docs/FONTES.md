# Fontes

Ficam em `public/fonts` e são carregadas por `src/theme.ts` com `FontFace` + `staticFile` (o Google Fonts falha na renderização em nuvem).

| Arquivo | Uso | Origem |
|---|---|---|
| Fraunces.woff2 | títulos (serif) | Google Fonts, SIL OFL |
| Inter.woff2 | texto (sans) | Google Fonts, SIL OFL |
| Caveat.woff2 | escrita à mão | Google Fonts, SIL OFL |
| JetBrainsMono.woff2 / -Bold | modo terminal | `@fontsource/jetbrains-mono`, SIL OFL |

Para trocar: coloque o `.woff2` em `public/fonts`, registre em `theme.ts` e atualize as constantes `serif`, `sans`, `hand`, `mono`.
