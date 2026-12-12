# Guia: como criar mais vídeos desta série em novas sessões

Este projeto gera, por código, todos os vídeos da série "Um dia numa startup": animações em React + Remotion, trilha e efeitos sintetizados em Python. Este guia explica como retomar o trabalho numa sessão futura.

---

## 1. Começando numa máquina ou sessão nova

O projeto está no GitHub (`alexzjss/claude-modelos-video`). Abra a sessão com esse repositório e rode:

```bash
./scripts/setup.sh            # npm install, dependências Python, trilhas e type-check
./scripts/instalar-skills.sh  # skills do Remotion e video-shotcraft (de terceiros, baixadas da fonte)
```

Os vídeos finais (`out/`) não ficam no repositório (são pesados); gere de novo com `./scripts/render-tudo.sh`. Outra opção: o zip do projeto, descompactado numa sessão nova.

Antes de pedir algo, leia `docs/PEDIDOS.md` (pedidos prontos e a checklist de perguntas) e a skill do projeto em `.claude/skills/serie-startup/SKILL.md`.

---

## 2. Como pedir numa sessão nova

Cole um destes pedidos, adaptando (mais opções em `docs/PEDIDOS.md`):

**Novo episódio no mesmo estilo**
> Lê o GUIA.md e o CLAUDE.md do projeto. Quero um novo vídeo da série sobre [TEMA]. Antes de criar, me dá opções de roteiro, duração, visual e final pra eu escolher. Mantém o estilo de cartas, papel e stop-motion.

**Nova série com outro tema, mesma "fábrica"**
> Lê o GUIA.md. Quero reaproveitar a estrutura (cartas, trilha sintetizada, cortes, carrossel e capas) pra uma série sobre [TEMA]. Me dá opções de formato, paleta, roteiro e entregas antes de começar.

**Atualizar dados (ex.: saiu um modelo novo)**
> Lê o GUIA.md. Saiu o [MODELO/VERSÃO]. Atualiza o vídeo principal, os cortes, o carrossel e as legendas. Antes de mudar, me mostra o que vai mudar e confere a informação oficial.

**Só uma peça**
> Cria a capa / a legenda / um corte de 20s sobre [X], no mesmo estilo dos outros.

Dica: o que mais funcionou nesta série foi **pedir opções antes de criar** e dar **feedback do seu jeito** ("tá rápido demais", "faltou aquele efeito do Life is Strange"). Depois de cada rodada, peça o storyboard (quadros soltos) antes do vídeo final: é mais rápido de ajustar.

---

## 3. O que tem no projeto

```
src/
  theme.ts          paleta, fontes, dados dos modelos (MODELS) e durações (DUR)
  components.tsx    papel, luz do dia, ícones em stop-motion (DOODLES), medidores, check...
  CardScene.tsx     a cena da carta: vira, mostra atributos, vira de novo e mostra o resultado
  Previews.tsx      as mini demonstrações (documentos, site, jogo, mundo 3D, rede de falhas)
  PageTurn.tsx      transição de página virando
  IntroOutro.tsx    abertura (ficha técnica) e encerramento (Siga...)
  Extras.tsx        gancho e resumo em escada (também com modo "destaque" de um modelo)
  Videos.tsx        vídeo principal (RoteiroMix)
  Cuts.tsx          cortes de ~20s por modelo, carrossel 1080x1350 e capas dos cortes
  Team.tsx          Parte 6 (o time completo) e a capa dela
  Bastidores.tsx    bônus em modo terminal e capas
  stems.ts          dados reais das camadas da trilha (gerado pelo Python)
  Root.tsx          lista de todas as composições
legendas/           legendas e posts (Instagram/TikTok e LinkedIn) de cada vídeo
docs/               PEDIDOS.md (pedidos prontos e checklist) e FONTES.md
scripts/            setup, instalar-skills, trilhas, render-tudo e negrito-unicode (LinkedIn)
.claude/skills/     skill do projeto: serie-startup
music/
  make_music.py     sintetiza a trilha principal e as trilhas de cada corte/vídeo extra
  normalize.sh      ajusta o volume para -14 LUFS (padrão de redes sociais)
public/             fontes locais, trilhas .wav e imagens usadas nos vídeos
stills.mjs          renderiza quadros soltos para conferência (storyboard)
out/                vídeos, capas, carrossel e legendas finais
```

---

## 4. Comandos

```bash
npm install                                   # depois de abrir o projeto numa máquina nova

# navegador para renderizar (na nuvem do Claude Code ele já existe neste caminho)
BX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell

# trilhas: gera tudo e normaliza
mkdir -p /tmp/trilhas && cd music && python3 make_music.py raw.wav /tmp/trilhas && \
  ./normalize.sh raw.wav ../public/trilha.wav && \
  for k in haiku sonnet opus fable mythos; do ./normalize.sh /tmp/trilhas/corte-$k.raw.wav ../public/corte-$k.wav; done && \
  ./normalize.sh /tmp/trilhas/parte6.raw.wav ../public/parte6.wav && \
  ./normalize.sh /tmp/trilhas/bastidores.raw.wav ../public/bastidores.wav && \
  cp /tmp/trilhas/stems.ts ../src/stems.ts && cd ..

# vídeos
npx remotion render RoteiroMix out/claude-modelos-65s.mp4 --browser-executable=$BX
npx remotion render Corte-haiku out/cortes/corte-1-haiku.mp4 --browser-executable=$BX
npx remotion render Parte6 out/parte6-time-completo.mp4 --browser-executable=$BX
npx remotion render Bastidores out/bastidores.mp4 --browser-executable=$BX

# imagens (capas e carrossel)
npx remotion still Capa out/capa.png --browser-executable=$BX
npx remotion still Capa-haiku out/cortes/capa-1-haiku.png --browser-executable=$BX
npx remotion still Capa-bastidores-ab out/capa-bastidores-antes-depois.png --browser-executable=$BX
npx remotion still Carrossel-0 out/carrossel/slide-1.png --browser-executable=$BX   # 0 a 6

# conferir quadros soltos antes de renderizar tudo
node stills.mjs . 30,300,600 RoteiroMix

# abrir o editor visual (no seu computador)
npx remotion studio
```

---

## 5. Cuidados técnicos (para o Claude e para você)

- **Tempos espelhados:** as durações ficam em `src/theme.ts` (`DUR`), `src/Cuts.tsx` (`CUT`), `src/Team.tsx` (`TEAM`) e `src/Bastidores.tsx` (`BTS`), e são **repetidas** em `music/make_music.py`. Mudou um tempo no vídeo? Mude no Python também e gere as trilhas de novo, senão os sons saem fora de sincronia.
- **Fontes locais:** as fontes ficam em `public/fonts` e são carregadas em `theme.ts`. Na nuvem, o Google Fonts falha no navegador de renderização.
- **Navegador:** o Remotion não consegue baixar o Chrome na nuvem. Sempre passe `--browser-executable`.
- **Imagens congeladas** (carrossel) usam `<Freeze>` dentro de uma `Composition` com duração maior que 1. Num `Still`, o congelamento não funciona.
- **Página virando:** a cena que entra é recortada (`clipPath`), porque `z-index` não atravessa as `Sequence`s.
- **Volume:** tudo é normalizado em -14 LUFS, com pico de -1 dBTP. O Claude não consegue ouvir, só medir, então **sempre escute antes de postar**.
- **Informação dos modelos:** nomes e versões ficam em `MODELS` (`theme.ts`). Os exemplos e barras são ilustrativos e estão marcados assim nos vídeos. Confira as informações oficiais antes de atualizar.

---

## 6. Receitas rápidas

- **Novo modelo:** adicione em `MODELS` (theme.ts), um ícone em `DOODLES` (components.tsx), uma prévia em `Previews.tsx`, a tarefa em `TASKS` (Videos.tsx), as legendas em `CAPTIONS` (CardScene.tsx) e o acorde em `SIGS` (make_music.py).
- **Novo corte:** os textos ficam em `HOOKS`, `EXAMPLES` e `LADDER_NOTE` (Cuts.tsx). Os ícones disponíveis estão em `DOODLES`.
- **Nova capa:** copie `CutCover` (Cuts.tsx) ou `BastidoresCoverAB` (Bastidores.tsx) e registre um `<Still>` em `Root.tsx`.
- **Outra paleta:** troque `C` em `theme.ts`. O modo terminal tem a paleta própria `K` em `Bastidores.tsx`.
