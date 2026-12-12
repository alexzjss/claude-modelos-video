import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { wipe } from "@remotion/transitions/wipe";
import { ease, usePop } from "./components";
import { STEMS } from "./stems";
import { C, DUR, mono, sans } from "./theme";

/* Bônus: bastidores, em modo terminal. Espelha BTS em music/make_music.py. */
export const BTS = { intro: 100, p1: 130, p2: 130, p3: 130, code: 170, trilha: 200, nums: 140, cta: 100 };
const T = DUR.transition;
export const BTS_TOTAL = Object.values(BTS).reduce((a, b) => a + b, 0) - 7 * T;

// Números reais, contados no projeto (ver resposta da sessão).
export const NUMS = { perguntas: 43, linhas: 4951, frames: 6845, horas: "2h30" };

const K = {
  bg: "#16120F",
  win: "#211B17",
  bar: "#2C241F",
  text: "#F2E9DD",
  dim: "#8C8178",
  str: "#E9C46A",
  kw: C.accent,
  num: "#F2D4C4",
  fn: "#9CC9B4",
};

const Term: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: K.bg }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 0%, rgba(217,119,87,0.16), rgba(0,0,0,0) 55%), radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)`,
      }}
    />
    <AbsoluteFill
      style={{
        opacity: 0.07,
        backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.5) 0 1px, rgba(0,0,0,0) 1px 4px)",
      }}
    />
    {children}
  </AbsoluteFill>
);

const Window: React.FC<{ title: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ title, children, style }) => (
  <div
    style={{
      background: K.win,
      borderRadius: 24,
      border: "2px solid #3A2F28",
      boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
      overflow: "hidden",
      ...style,
    }}
  >
    <div style={{ height: 56, background: K.bar, display: "flex", alignItems: "center", gap: 12, padding: "0 22px" }}>
      {["#E06C5A", "#E9C46A", "#8DBF8B"].map((c) => (
        <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
      ))}
      <div style={{ fontFamily: mono, fontSize: 24, color: K.dim, marginLeft: 14 }}>{title}</div>
    </div>
    <div style={{ padding: "26px 30px" }}>{children}</div>
  </div>
);

const typed = (text: string, frame: number, start: number, cps = 3) =>
  text.slice(0, Math.max(0, Math.floor((frame - start) * cps)));

const Cursor: React.FC<{ on?: boolean }> = ({ on = true }) => {
  const frame = useCurrentFrame();
  return <span style={{ opacity: on && Math.floor(frame / 10) % 2 === 0 ? 1 : 0, color: K.kw }}>▌</span>;
};

const Chip: React.FC<{ children: React.ReactNode; p?: number; style?: React.CSSProperties }> = ({ children, p = 1, style }) => (
  <div
    style={{
      display: "inline-block",
      fontFamily: mono,
      fontSize: 28,
      fontWeight: 700,
      color: K.bg,
      background: K.kw,
      borderRadius: 12,
      padding: "8px 18px",
      opacity: p,
      transform: `translateY(${(1 - p) * 16}px)`,
      ...style,
    }}
  >
    {children}
  </div>
);

/* ---------- 1. Abertura */
const REQ0 =
  "Instale skills de animação, design e visual pra criar um vídeo completo mostrando os modelos da Anthropic…";
const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const t = usePop(62);
  return (
    <Term>
      <AbsoluteFill style={{ padding: "0 60px", justifyContent: "center" }}>
        <Window title="~/claude-modelos-video">
          <div style={{ fontFamily: mono, fontSize: 36, color: K.text, lineHeight: 1.5 }}>
            <span style={{ color: K.kw }}>$ </span>
            {typed("claude", frame, 4, 1)}
            {frame >= 12 ? (
              <div style={{ marginTop: 14, color: K.str }}>
                {"> "}
                {typed(REQ0, frame, 14, 3)}
                <Cursor on={frame > 14} />
              </div>
            ) : (
              <Cursor />
            )}
          </div>
        </Window>
        <div style={{ marginTop: 110, opacity: t, transform: `translateY(${(1 - t) * 50}px)` }}>
          <div style={{ fontFamily: mono, fontSize: 34, color: K.kw, letterSpacing: 6 }}>BASTIDORES</div>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 108, color: K.text, lineHeight: 1.05, marginTop: 20, letterSpacing: -2 }}>
            Essa série inteira foi feita com <span style={{ color: K.kw }}>Claude Code.</span>
          </div>
        </div>
      </AbsoluteFill>
    </Term>
  );
};

/* ---------- 2. Pedido -> resultado */
type Pane = { img?: string; clip?: number; zoom?: { s: number; x: number; y: number } };
const PANE_W = 470;
const PANE_H = 836;
const PaneView: React.FC<{ pane: Pane; label: string; p: number; accent?: boolean }> = ({ pane, label, p, accent }) => {
  const z = pane.zoom ?? { s: 1, x: 0, y: 0 };
  const inner: React.CSSProperties = {
    position: "absolute",
    width: PANE_W * z.s,
    height: PANE_H * z.s,
    left: z.x,
    top: z.y,
  };
  return (
    <div style={{ opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
      <div
        style={{
          width: PANE_W,
          height: PANE_H,
          borderRadius: 22,
          overflow: "hidden",
          position: "relative",
          border: `4px solid ${accent ? K.kw : "#3A2F28"}`,
          background: C.paper,
        }}
      >
        {pane.img ? (
          <Img src={staticFile(pane.img)} style={inner} />
        ) : (
          <div style={inner}>
            <Video src={staticFile("bastidores/serie.mp4")} trimBefore={pane.clip} muted style={{ width: "100%", height: "100%" }} />
          </div>
        )}
      </div>
      <div style={{ fontFamily: mono, fontSize: 30, color: accent ? K.kw : K.dim, marginTop: 14, textAlign: "center" }}>{label}</div>
    </div>
  );
};

const PEDIDOS: { req: string; before: Pane; after: Pane; summary: string }[] = [
  {
    req: "hoje o Sonnet consegue fazer muito mais do que funções simples",
    before: { img: "bastidores/antes-sonnet.png" },
    after: { clip: 535 },
    summary: "tarefas atualizadas: o Sonnet agora cria um site completo",
  },
  {
    req: "ao invés de colocar a demonstração na carta… mostrar ela girando e o resultado",
    before: { img: "bastidores/antes-opus.png" },
    after: { clip: 765 },
    summary: "a carta vira de novo e o resultado aparece grande",
  },
  {
    req: "faltou aquele efeito do Life is Strange. E ele tá meio rápido demais",
    before: { img: "bastidores/antes-haiku.png", zoom: { s: 1.8, x: -163, y: -34 } },
    after: { clip: 182, zoom: { s: 1.8, x: -164, y: -68 } },
    summary: "ícones em stop-motion a 12fps · vídeo de 45s → 64s",
  },
];

const Pedido: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const P = PEDIDOS[i];
  const a = ease(frame, 58, 72);
  const b = ease(frame, 70, 84);
  const s = ease(frame, 88, 100);
  return (
    <Term>
      <AbsoluteFill style={{ padding: "190px 50px 0" }}>
        <div style={{ fontFamily: mono, fontSize: 30, color: K.dim }}>
          pedido {i + 1}/3 <span style={{ color: K.kw }}>·</span> você → Claude
        </div>
        <Window title="pedido" style={{ marginTop: 20, minHeight: 250 }}>
          <div style={{ fontFamily: mono, fontSize: 38, color: K.str, lineHeight: 1.45 }}>
            {"> "}
            {typed(P.req, frame, 8, 2.2)}
            <Cursor on={frame < 70} />
          </div>
        </Window>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 40 }}>
          <PaneView pane={P.before} label="antes" p={a} />
          <PaneView pane={P.after} label="depois" p={b} accent />
        </div>
        <div style={{ marginTop: 30, fontFamily: mono, fontSize: 32, color: K.text, opacity: s }}>
          <span style={{ color: "#8DBF8B" }}>✓ </span>
          {P.summary}
        </div>
      </AbsoluteFill>
    </Term>
  );
};

/* ---------- 3. Código de verdade (trechos copiados do projeto) */
type Tok = [string, string?];
const tokenize = (line: string): Tok[] => {
  const re = /(\/\/.*$|#.*$|"[^"]*"|`[^`]*`|'[^']*'|\b(?:const|return|def|for|in|import|export|if|else)\b|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*(?=\())/g;
  const out: Tok[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push([line.slice(last, m.index)]);
    const t = m[0];
    const col = t.startsWith("//") || t.startsWith("#")
      ? K.dim
      : /^["'`]/.test(t)
        ? K.str
        : /^\d/.test(t)
          ? K.num
          : /^(const|return|def|for|in|import|export|if|else)$/.test(t)
            ? K.kw
            : K.fn;
    out.push([t, col]);
    last = m.index + t.length;
  }
  if (last < line.length) out.push([line.slice(last)]);
  return out;
};

const SNIPPETS: { file: string; chip: string; lines: string[] }[] = [
  {
    file: "src/components.tsx",
    chip: "stop-motion a 12fps",
    lines: [
      "// Stop-motion: o desenho só muda 12 vezes por segundo,",
      "// como animação feita à mão.",
      "const raw = useCurrentFrame();",
      "const stepN = Math.floor((raw * 12) / 30);",
      "const frame = (stepN * 30) / 12;",
      "const jr = (k) => random(`${kind}-${k}-${stepN}`) * 2 - 1;",
    ],
  },
  {
    file: "src/CardScene.tsx",
    chip: "a carta virando duas vezes",
    lines: [
      "const a1 = interpolate(frame, [...CARD_T.flip1], [180, 0]);",
      "const a2 = interpolate(frame, [...CARD_T.flip2], [0, -180]);",
      "const angle = a1 + a2;",
      "const showFront = Math.cos((angle * Math.PI) / 180) > 0;",
    ],
  },
  {
    file: "music/make_music.py",
    chip: "a harpa do Fable, sintetizada",
    lines: [
      "def sig_fable():  # glissando de harpa subindo",
      "    out = np.zeros(int(2.0 * SR))",
      "    for i, n in enumerate((60, 64, 67, 71, 74, 76, 79, 83, 86)):",
      "        h = tone(midi(n), 1.4, 0.002, 3.2, ...)",
      "        o = int(i * 0.045 * SR)",
    ],
  },
];

const Code: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Term>
      <AbsoluteFill style={{ padding: "0 50px", justifyContent: "center" }}>
        <div style={{ fontFamily: mono, fontSize: 30, color: K.dim }}>código de verdade, direto do projeto</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 34, marginTop: 30 }}>
          {SNIPPETS.map((sn, k) => {
            const st = 8 + k * 46;
            const p = ease(frame, st, st + 12);
            return (
              <div key={sn.file} style={{ opacity: p, transform: `translateX(${(1 - p) * 80}px)` }}>
                <Window title={sn.file}>
                  <div style={{ fontFamily: mono, fontSize: 25, lineHeight: 1.55, color: K.text, whiteSpace: "pre" }}>
                    {sn.lines.map((ln, j) => {
                      const show = ease(frame, st + 6 + j * 3, st + 10 + j * 3);
                      return (
                        <div key={j} style={{ opacity: show }}>
                          {tokenize(ln).map(([t, col], q) => (
                            <span key={q} style={{ color: col ?? K.text }}>
                              {t}
                            </span>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                </Window>
                <Chip p={ease(frame, st + 24, st + 34)} style={{ marginTop: -22, marginLeft: 30, position: "relative" }}>
                  {sn.chip}
                </Chip>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Term>
  );
};

/* ---------- 4. Trilha sintetizada: picos reais de cada camada, entrando como no áudio */
const Trilha: React.FC = () => {
  const frame = useCurrentFrame();
  const names = Object.keys(STEMS);
  const head = usePop(2);
  const play = interpolate(frame, [20, 190], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Term>
      <AbsoluteFill style={{ padding: "0 60px", justifyContent: "center" }}>
        <div style={{ opacity: head }}>
          <div style={{ fontFamily: mono, fontSize: 30, color: K.dim }}>music/make_music.py</div>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 84, color: K.text, lineHeight: 1.05, marginTop: 16, letterSpacing: -2 }}>
            A trilha também é <span style={{ color: K.kw }}>código.</span>
          </div>
          <div style={{ fontFamily: mono, fontSize: 32, color: K.str, marginTop: 20 }}>0 samples · tudo sintetizado em Python</div>
        </div>
        <div style={{ marginTop: 70, display: "flex", flexDirection: "column", gap: 34 }}>
          {names.map((nm, k) => {
            const st = 20 + k * 28;
            const on = ease(frame, st, st + 8);
            const vals = STEMS[nm];
            return (
              <div key={nm} style={{ display: "flex", alignItems: "center", gap: 24, opacity: 0.25 + 0.75 * on }}>
                <div style={{ width: 170, fontFamily: mono, fontSize: 32, color: on > 0.5 ? K.kw : K.dim }}>{nm}</div>
                <div style={{ flex: 1, height: 150, position: "relative", display: "flex", alignItems: "center", gap: 2 }}>
                  {vals.map((v, j) => {
                    const drawn = ease(frame, st + (j / vals.length) * 16, st + (j / vals.length) * 16 + 4);
                    const past = j / vals.length < play;
                    return (
                      <div
                        key={j}
                        style={{
                          flex: 1,
                          height: `${Math.max(2, v * 100 * drawn)}%`,
                          borderRadius: 2,
                          background: past && on > 0.5 ? K.kw : "#5A4A40",
                        }}
                      />
                    );
                  })}
                  <div style={{ position: "absolute", top: -6, bottom: -6, left: `${play * 100}%`, width: 3, background: K.text, opacity: frame > 20 ? 0.8 : 0 }} />
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Term>
  );
};

/* ---------- 5. Números */
const Numeros: React.FC = () => {
  const frame = useCurrentFrame();
  const fmt = (n: number) => Math.round(n).toLocaleString("pt-BR");
  const items: [string, string][] = [
    [fmt(NUMS.perguntas * ease(frame, 16, 46)), "perguntas com opções pra você escolher"],
    [fmt(NUMS.linhas * ease(frame, 30, 60)), "linhas de código"],
    [fmt(NUMS.frames * ease(frame, 44, 74)), "frames renderizados nos 8 vídeos"],
    [frame > 58 ? NUMS.horas : "—", "de conversa, do pedido ao último vídeo"],
  ];
  return (
    <Term>
      <AbsoluteFill style={{ padding: "0 60px", justifyContent: "center" }}>
        <div style={{ fontFamily: mono, fontSize: 30, color: K.dim }}>em números</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 44, marginTop: 50 }}>
          {items.map(([v, l], k) => {
            const p = ease(frame, 10 + k * 14, 24 + k * 14);
            return (
              <div key={l} style={{ opacity: p, transform: `translateX(${(1 - p) * -60}px)`, borderLeft: `8px solid ${K.kw}`, paddingLeft: 34 }}>
                <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 130, color: K.text, lineHeight: 1 }}>{v}</div>
                <div style={{ fontFamily: sans, fontSize: 40, color: K.dim, marginTop: 10 }}>{l}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Term>
  );
};

/* ---------- 6. Final */
const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const a = usePop(4);
  const b = usePop(26);
  return (
    <Term>
      <AbsoluteFill style={{ justifyContent: "center", padding: "0 70px" }}>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 110, color: K.text, lineHeight: 1.02, letterSpacing: -3, opacity: a }}>
          Você pediu.
          <br />
          <span style={{ color: K.kw }}>O Claude criou.</span>
        </div>
        <div style={{ fontFamily: mono, fontSize: 38, color: K.str, marginTop: 40, opacity: ease(frame, 16, 28) }}>
          feito com Claude Code <Cursor />
        </div>
        <div style={{ marginTop: 120, opacity: b, transform: `translateY(${(1 - b) * 40}px)` }}>
          <div style={{ fontFamily: sans, fontSize: 44, color: K.dim }}>Siga pra ver mais</div>
          <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 70, color: K.text, marginTop: 14 }}>
            @alex.jsz <span style={{ color: K.dim, fontWeight: 400 }}>e</span> <span style={{ color: K.kw }}>@claude.usp</span>
          </div>
        </div>
      </AbsoluteFill>
    </Term>
  );
};

const tr = (k: string) => (
  <TransitionSeries.Transition
    key={`t-${k}`}
    presentation={wipe({ direction: "from-right" })}
    timing={linearTiming({ durationInFrames: T, easing: Easing.inOut(Easing.cubic) })}
  />
);

export const Bastidores: React.FC = () => (
  <AbsoluteFill style={{ background: K.bg }}>
    <Audio
      src={staticFile("bastidores.wav")}
      volume={(f) => interpolate(f, [BTS_TOTAL - 20, BTS_TOTAL], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
    <TransitionSeries>
      <TransitionSeries.Sequence name="Abertura" durationInFrames={BTS.intro}>
        <Intro />
      </TransitionSeries.Sequence>
      {[0, 1, 2].map((i) => (
        <React.Fragment key={i}>
          {tr(`p${i}`)}
          <TransitionSeries.Sequence name={`Pedido ${i + 1}`} durationInFrames={BTS.p1}>
            <Pedido i={i} />
          </TransitionSeries.Sequence>
        </React.Fragment>
      ))}
      {tr("code")}
      <TransitionSeries.Sequence name="Código" durationInFrames={BTS.code}>
        <Code />
      </TransitionSeries.Sequence>
      {tr("trilha")}
      <TransitionSeries.Sequence name="Trilha" durationInFrames={BTS.trilha}>
        <Trilha />
      </TransitionSeries.Sequence>
      {tr("nums")}
      <TransitionSeries.Sequence name="Números" durationInFrames={BTS.nums}>
        <Numeros />
      </TransitionSeries.Sequence>
      {tr("cta")}
      <TransitionSeries.Sequence name="Final" durationInFrames={BTS.cta}>
        <Cta />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);

export const BastidoresCover: React.FC = () => (
  <Term>
    <AbsoluteFill style={{ justifyContent: "center", padding: "0 70px" }}>
      <div style={{ fontFamily: mono, fontSize: 40, color: K.kw, letterSpacing: 8 }}>BÔNUS · BASTIDORES</div>
      <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 124, color: K.text, lineHeight: 1.02, letterSpacing: -3, marginTop: 30 }}>
        Como essa série foi feita
      </div>
      <Window title="~/claude-modelos-video" style={{ marginTop: 70 }}>
        <div style={{ fontFamily: mono, fontSize: 36, color: K.text, lineHeight: 1.6 }}>
          <span style={{ color: K.kw }}>$ </span>claude
          <div style={{ color: K.str }}>{"> cria um vídeo dos modelos…"}</div>
          <div style={{ color: "#8DBF8B" }}>✓ 8 vídeos · {NUMS.linhas.toLocaleString("pt-BR")} linhas · 0 samples</div>
        </div>
      </Window>
      <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 52, color: K.text, marginTop: 80 }}>
        feito com <span style={{ color: K.kw }}>Claude Code</span>
      </div>
    </AbsoluteFill>
  </Term>
);

/* Capa alternativa: antes -> depois, o gancho mais forte dos bastidores. */
export const BastidoresCoverAB: React.FC = () => {
  const shot = (src: string, rot: number, label: string, accent: boolean) => (
    <div style={{ transform: `rotate(${rot}deg)`, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{
          width: 400,
          height: 711,
          borderRadius: 24,
          overflow: "hidden",
          border: `5px solid ${accent ? K.kw : "#3A2F28"}`,
          boxShadow: accent ? `0 0 70px rgba(217,119,87,0.45)` : "0 30px 60px rgba(0,0,0,0.5)",
        }}
      >
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 38, color: accent ? K.kw : K.dim, marginTop: 20 }}>{label}</div>
    </div>
  );
  return (
    <Term>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 230 }}>
        <div style={{ fontFamily: mono, fontSize: 36, color: K.kw, letterSpacing: 8 }}>BASTIDORES</div>
        <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 116, color: K.text, lineHeight: 1.02, letterSpacing: -3, marginTop: 24, textAlign: "center" }}>
          Eu pedi.
          <br />
          <span style={{ color: K.kw }}>O Claude criou.</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 70 }}>
          {shot("bastidores/antes-sonnet.png", -4, "antes", false)}
          <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 90, color: K.kw, marginTop: -60 }}>→</div>
          {shot("bastidores/depois-sonnet.png", 4, "depois", true)}
        </div>
        <div style={{ fontFamily: mono, fontSize: 40, color: K.str, marginTop: 50 }}>
          <span style={{ color: K.kw }}>$ </span>feito com Claude Code
        </div>
      </AbsoluteFill>
    </Term>
  );
};
