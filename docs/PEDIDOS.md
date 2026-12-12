# Pedidos prontos e checklist de perguntas

## Como abrir uma sessão nova
1. Escolha este repositório ao abrir a sessão (ou envie o zip do projeto).
2. Rode `./scripts/setup.sh` (instala dependências e gera as trilhas) e `./scripts/instalar-skills.sh` (skills do Remotion e video-shotcraft).
3. Cole um dos pedidos abaixo.

## Pedidos para colar
**Novo episódio da série**
> Lê o GUIA.md, o CLAUDE.md e a skill serie-startup. Quero um novo vídeo da série sobre [TEMA]. Antes de criar, me dá opções de roteiro, duração, visual, som e final pra eu escolher.

**Nova série (outro tema, mesma fábrica)**
> Lê o GUIA.md e a skill serie-startup. Quero reaproveitar a estrutura (cartas, trilha sintetizada, cortes, carrossel, capas) pra uma série sobre [TEMA]. Me dá opções de formato, paleta, roteiro e entregas antes de começar.

**Modelo novo ou versão nova**
> Saiu o [MODELO/VERSÃO]. Atualiza vídeo principal, cortes, carrossel, capas e legendas. Confere a informação oficial e me mostra o que vai mudar antes de mudar.

**Só uma peça**
> Cria [a capa / a legenda do LinkedIn / um corte de 20s] sobre [X], no mesmo estilo dos outros.

**Bastidores de uma nova sessão**
> Faz um vídeo de bastidores como o src/Bastidores.tsx, mas com os pedidos, números e trechos de código desta sessão. Use só dados reais e me diga o que é aproximado.

## Checklist de perguntas (o que foi decidido, e vale perguntar de novo)
- **Formato:** 9:16 (1080×1920), 1:1, 4:5, 16:9? (a série usa 9:16; carrossel em 1080×1350)
- **Duração:** principal ~60s; cortes por modelo 20–30s; quanto agora?
- **Estilo:** minimalista + desenho à mão + cartas (atual); outras opções?
- **Voz:** sem narração, só texto na tela (atual). Legendas dinâmicas por cena.
- **Música:** eletrônica suave que cresce, sintetizada (0 samples). Mixagem -14 LUFS para celular.
- **Paleta:** tons quentes tipo Claude, sem logo oficial. Modo terminal escuro para bônus técnico.
- **Didática:** ficha técnica no início + analogia/tarefa por modelo + escada de potência no fim.
- **Dados mostrados:** nome + versão, barras comparativas, aviso do Mythos. Sem preços.
- **Final:** "Siga @alex.jsz e @claude.usp" + teaser do próximo episódio.
- **Entregas:** MP4, capa, legenda (Instagram/TikTok e LinkedIn), carrossel, cortes.
- **Antes de renderizar:** storyboard com quadros soltos.

## Decisões de design que funcionaram (histórico)
- A demonstração **não** fica na frente da carta: a carta vira de novo e mostra o resultado grande no verso.
- Ícones em stop-motion a 12fps ("efeito Life is Strange"): troca de pose a cada 2–3 frames, borda tremida.
- Som por ponto de cada atributo: risco de lápis; "pop" ao fechar cada barra.
- Cada modelo tem um acorde próprio quando a carta vira (Haiku pluck agudo, Sonnet marimba, Opus metais suaves, Fable harpa, Mythos drone + sino).
- Ritmo mais lento que o primeiro rascunho (o pedido foi "tá meio rápido demais"): ~60–65s.
- Feedback pode ser vago ("faltou aquele efeito de X"); transforme em opções concretas e pergunte.
