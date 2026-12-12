import { continueRender, delayRender, staticFile } from "remotion";

const fontHandle = delayRender("Carregando fontes locais");
const faces = [
  new FontFace("Fraunces", `url(${staticFile("fonts/Fraunces.woff2")}) format("woff2")`, { weight: "100 900" }),
  new FontFace("Inter", `url(${staticFile("fonts/Inter.woff2")}) format("woff2")`, { weight: "100 900" }),
  new FontFace("Caveat", `url(${staticFile("fonts/Caveat.woff2")}) format("woff2")`, { weight: "400 700" }),
  new FontFace("JetBrains Mono", `url(${staticFile("fonts/JetBrainsMono.woff2")}) format("woff2")`, { weight: "400" }),
  new FontFace("JetBrains Mono", `url(${staticFile("fonts/JetBrainsMono-Bold.woff2")}) format("woff2")`, { weight: "700" }),
];
Promise.all(faces.map((f) => f.load().then((l) => document.fonts.add(l))))
  .then(() => continueRender(fontHandle))
  .catch((e) => {
    console.error(e);
    continueRender(fontHandle);
  });

export const serif = "Fraunces, serif";
export const sans = "Inter, sans-serif";
export const hand = "Caveat, cursive";
export const mono = "'JetBrains Mono', monospace";

export const C = {
  paper: "#F4EFE6",
  paperDeep: "#EAE2D3",
  card: "#FFFDF8",
  ink: "#1F1E1D",
  muted: "#7D766B",
  line: "#D9CFBE",
  accent: "#D97757",
  accentDeep: "#B8573A",
  accentSoft: "#F2D4C4",
};

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export type Level = 1 | 2 | 3 | 4 | 5;

export type ModelInfo = {
  id: string;
  name: string;
  version: string;
  step: number; // posição na escada (1..5)
  tag: string; // analogia
  desc: string;
  speed: Level;
  smarts: Level;
  cost: Level;
  doodle: "bolt" | "code" | "target" | "mountain" | "star";
  ask: string;
  reply: { kind: "text" | "code" | "list" | "steps"; lines: string[] };
  warning?: string;
};

export const MODELS: ModelInfo[] = [
  {
    id: "haiku",
    name: "Haiku",
    version: "Claude Haiku 5.5",
    step: 1,
    tag: "O rascunhista",
    desc: "Rapidíssimo e baratinho. Resume, traduz e escreve funções simples.",
    speed: 5,
    smarts: 2,
    cost: 1,
    doodle: "bolt",
    ask: "Classifique: “Meu pedido ainda não chegou.”",
    reply: {
      kind: "steps",
      lines: ["1.000 separadas por assunto", "Urgentes no topo da fila"],
    },
  },
  {
    id: "sonnet",
    name: "Sonnet",
    version: "Claude Sonnet 5.5",
    step: 2,
    tag: "O designer",
    desc: "Constrói sites e apps completos, com capricho.",
    speed: 4,
    smarts: 3,
    cost: 2,
    doodle: "code",
    ask: "Crie uma função que valida e-mail.",
    reply: {
      kind: "code",
      lines: [
        "function validaEmail(e) {",
        "  return /^\\S+@\\S+\\.\\S+$/",
        "    .test(e);",
        "}",
      ],
    },
  },
  {
    id: "opus",
    name: "Opus",
    version: "Claude Opus 5.5",
    step: 3,
    tag: "O diretor",
    desc: "Projeta e cria coisas complexas, pensando em cada detalhe.",
    speed: 3,
    smarts: 4,
    cost: 3,
    doodle: "target",
    ask: "Planeje o lançamento do app em 4 semanas.",
    reply: {
      kind: "list",
      lines: [
        "Sem. 1 · Pesquisa e metas",
        "Sem. 2 · Beta com usuários",
        "Sem. 3 · Ajustes e divulgação",
        "Sem. 4 · Lançamento!",
      ],
    },
  },
  {
    id: "fable",
    name: "Fable",
    version: "Claude Fable 5.2",
    step: 4,
    tag: "O gênio criativo",
    desc: "O mais capaz aberto a todos. Cria coisas incríveis sozinho, por horas.",
    speed: 2,
    smarts: 5,
    cost: 4,
    doodle: "mountain",
    ask: "Encontre e corrija o bug neste projeto inteiro.",
    reply: {
      kind: "steps",
      lines: [
        "Li 1.240 arquivos",
        "Causa achada em pagamento.ts",
        "Correção aplicada",
        "Todos os testes passando",
      ],
    },
  },
  {
    id: "mythos",
    name: "Mythos",
    version: "Claude Mythos 5.2",
    step: 5,
    tag: "O detetive",
    desc: "Mesmo nível do Fable, com acesso reservado para missões sensíveis.",
    speed: 2,
    smarts: 5,
    cost: 4,
    doodle: "star",
    ask: "Audite a segurança deste sistema crítico.",
    reply: {
      kind: "steps",
      lines: [
        "Mapeei toda a arquitetura",
        "3 falhas críticas encontradas",
        "Correções priorizadas",
      ],
    },
    warning: "Acesso restrito: só para organizações verificadas",
  },
];

// Duração de cada cena (frames). Fable e Mythos ganham destaque.
export const DUR = {
  hook: 60,
  intro: 180,
  haiku: 270,
  sonnet: 295,
  opus: 305,
  fable: 340,
  mythos: 350,
  recap: 140,
  outro: 150,
  transition: 20,
};
