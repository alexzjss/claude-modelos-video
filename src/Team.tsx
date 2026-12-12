import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { BoilFilter, Check, Doodle, ease, HandNote, Paper, Scribble, Serif, usePop } from "./components";
import { CardFan } from "./CardScene";
import { TaskHeader } from "./ModelScene";
import { pageTurn } from "./PageTurn";
import { C, DUR, MODELS, hand, sans } from "./theme";

/* Parte 6: os 5 trabalham juntos no lançamento. Espelha TEAM em music/make_music.py. */
export const TEAM = { hook: 75, board: 640, hand: 130, cta: 110 };
const T = DUR.transition;
export const TEAM_TOTAL = TEAM.hook + TEAM.board + TEAM.hand + TEAM.cta - 3 * T;
// Quando cada etapa entra no quadro (frames locais da cena "board").
export const BOARD_T = { opus: 24, arrows: 62, haiku: 100, sonnet: 180, fable: 260, mythos: 340, merge: 425, launch: 460 };

const DOODLE: Record<string, "bolt" | "code" | "target" | "mountain" | "star"> = {
  haiku: "bolt",
  sonnet: "code",
  opus: "target",
  fable: "mountain",
  mythos: "star",
};

const JOBS: Record<string, { task: string; result: string }> = {
  opus: { task: "planeja e divide o trabalho", result: "4 frentes, 1 prazo" },
  haiku: { task: "tria 2.000 comentários do beta", result: "top 10 pedidos" },
  sonnet: { task: "constrói o app e a landing", result: "app no ar" },
  fable: { task: "cria o trailer interativo", result: "mundo do trailer pronto" },
  mythos: { task: "revisa toda a segurança", result: "0 falhas abertas" },
};

const CAPTIONS: [number, number, string][] = [
  [10, BOARD_T.haiku - 6, "O Opus divide o projeto"],
  [BOARD_T.haiku, BOARD_T.sonnet - 6, "Haiku cuida do volume"],
  [BOARD_T.sonnet, BOARD_T.fable - 6, "Sonnet constrói"],
  [BOARD_T.fable, BOARD_T.mythos - 6, "Fable faz o ambicioso"],
  [BOARD_T.mythos, BOARD_T.merge - 6, "Mythos protege (só verificadas)"],
  [BOARD_T.merge + 10, 9999, "Tudo junto, no prazo."],
];

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const a = ease(frame, 0, 12);
  const b = usePop(12, 11);
  const c = ease(frame, 34, 46);
  return (
    <Paper light="night">
      <BoilFilter id="boil" />
      <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px" }}>
        <div style={{ fontFamily: sans, fontSize: 42, color: C.muted, fontWeight: 500, opacity: a }}>
          Parte 6 de 6 · Um dia numa startup
        </div>
        <div style={{ fontFamily: hand, fontSize: 150, color: C.accentDeep, opacity: a, marginTop: 20 }}>00h</div>
        <Serif size={140} style={{ opacity: a, transform: `translateY(${(1 - a) * 40}px)` }}>
          O grande
        </Serif>
        <Serif size={140} style={{ color: C.accentDeep, fontStyle: "italic", opacity: b, transform: `scale(${0.75 + b * 0.25})`, transformOrigin: "0% 50%" }}>
          lançamento.
        </Serif>
        <div style={{ marginTop: 16 }}>
          <Scribble delay={24} width={640} stroke={10} />
        </div>
        <HandNote size={70} style={{ marginTop: 50, opacity: c, transform: "rotate(-2deg)" }}>
          e se os 5 trabalhassem juntos?
        </HandNote>
      </AbsoluteFill>
    </Paper>
  );
};

/* Seta desenhada à mão entre dois pontos (coordenadas da área do quadro). */
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; bend?: number }> = ({ x1, y1, x2, y2, p, bend = 0 }) => {
  const mx = (x1 + x2) / 2 + bend;
  const my = (y1 + y2) / 2;
  const ang = Math.atan2(y2 - my, x2 - mx);
  const h = 22;
  const a1 = ang + Math.PI * 0.82;
  const a2 = ang - Math.PI * 0.82;
  return (
    <g>
      <path
        d={`M${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
        pathLength={1}
        fill="none"
        stroke={C.accent}
        strokeWidth={7}
        strokeLinecap="round"
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
      <path
        d={`M${x2 + h * Math.cos(a1)} ${y2 + h * Math.sin(a1)} L${x2} ${y2} L${x2 + h * Math.cos(a2)} ${y2 + h * Math.sin(a2)}`}
        fill="none"
        stroke={C.accent}
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={p > 0.95 ? 1 : 0}
      />
    </g>
  );
};

const Job: React.FC<{ id: string; start: number; w: number; h: number; wide?: boolean }> = ({ id, start, w, h, wide }) => {
  const frame = useCurrentFrame();
  const m = MODELS.find((x) => x.id === id)!;
  const t = Math.max(0, frame - start);
  const p = ease(frame, start, start + 14);
  const pop = 1 - Math.exp(-t / 5) * Math.cos(t / 3);
  const bar = ease(frame, start + 12, start + 50);
  const done = ease(frame, start + 50, start + 58);
  const legendary = id === "mythos";
  const rare = m.step >= 4;
  return (
    <div
      style={{
        width: w,
        height: h,
        opacity: p,
        transform: `translateY(${(1 - p) * 60}px) scale(${0.9 + 0.1 * pop})`,
        background: legendary ? C.ink : C.card,
        color: legendary ? C.card : C.ink,
        border: `4px solid ${rare ? C.accent : C.line}`,
        borderRadius: 34,
        boxShadow: "0 16px 40px rgba(20,12,8,0.25)",
        padding: wide ? "24px 34px" : "26px 28px",
        display: "flex",
        flexDirection: wide ? "row" : "column",
        alignItems: wide ? "center" : "flex-start",
        gap: wide ? 28 : 6,
        position: "relative",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Doodle kind={DOODLE[id]} delay={start} size={wide ? 140 : 100} color={legendary ? C.card : C.ink} />
        {!wide ? (
          <Serif size={66} style={{ color: legendary ? C.card : C.ink }}>
            {m.name}
          </Serif>
        ) : null}
      </div>
      <div style={{ flex: 1, width: "100%" }}>
        {wide ? (
          <Serif size={76} style={{ color: C.ink }}>
            {m.name}
          </Serif>
        ) : null}
        <div style={{ fontFamily: sans, fontSize: 32, lineHeight: 1.25, color: legendary ? C.accentSoft : C.muted, marginTop: 4 }}>
          {JOBS[id].task}
        </div>
        <div style={{ height: 12, borderRadius: 6, background: legendary ? "#3A3634" : C.paperDeep, marginTop: 16, overflow: "hidden" }}>
          <div style={{ width: `${bar * 100}%`, height: "100%", background: C.accent, borderRadius: 6 }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14, opacity: done }}>
          <Check p={done} />
          <div style={{ fontFamily: sans, fontSize: 32, fontWeight: 600 }}>{JOBS[id].result}</div>
        </div>
      </div>
      {legendary ? (
        <div style={{ position: "absolute", right: 22, top: 22, fontFamily: sans, fontSize: 22, color: C.accentSoft, opacity: done }}>
          só verificadas
        </div>
      ) : null}
    </div>
  );
};

const Board: React.FC = () => {
  const frame = useCurrentFrame();
  const B = BOARD_T;
  const launchP = usePop(B.launch, 10);
  // posições (px) dentro do quadro de 940 x 1360
  const grid = [
    { id: "haiku", x: 50, y: 380 },
    { id: "sonnet", x: 470, y: 380 },
    { id: "fable", x: 50, y: 760 },
    { id: "mythos", x: 470, y: 760 },
  ];
  const CW = 420;
  const CH = 340;
  const cap = CAPTIONS.find(([a, b]) => frame >= a && frame < b);
  return (
    <Paper light="night" glow={0.5}>
      <BoilFilter id="boil" />
      <AbsoluteFill style={{ padding: "110px 70px 0" }}>
        <div style={{ marginTop: -20 }}>
          <TaskHeader t={{ time: "00h", task: "O grande lançamento" }} name="time todo" />
        </div>
        <div style={{ position: "relative", width: 940, height: 1300, marginTop: 10 }}>
          <svg width={940} height={1300} style={{ position: "absolute", inset: 0, overflow: "visible", filter: "url(#boil)" }}>
            {/* Opus -> linha de cima (direto) e linha de baixo (por fora) */}
            <Arrow x1={400} y1={250} x2={grid[0].x + CW / 2} y2={grid[0].y - 12} bend={-30} p={ease(frame, B.arrows, B.arrows + 24)} />
            <Arrow x1={540} y1={250} x2={grid[1].x + CW / 2} y2={grid[1].y - 12} bend={30} p={ease(frame, B.arrows + 6, B.arrows + 30)} />
            <Arrow x1={100} y1={200} x2={44} y2={grid[2].y + CH / 2} bend={-150} p={ease(frame, B.arrows + 12, B.arrows + 40)} />
            <Arrow x1={840} y1={200} x2={896} y2={grid[3].y + CH / 2} bend={150} p={ease(frame, B.arrows + 18, B.arrows + 46)} />
            {grid.slice(2).map((g, k) => (
              <Arrow
                key={`m-${g.id}`}
                x1={g.x + CW / 2}
                y1={g.y + CH + 4}
                x2={470}
                y2={1172}
                bend={(k ? 1 : -1) * 30}
                p={ease(frame, B.merge + k * 6, B.merge + k * 6 + 26)}
              />
            ))}
          </svg>
          <div style={{ position: "absolute", left: 90, top: 0 }}>
            <Job id="opus" start={B.opus} w={760} h={240} wide />
          </div>
          {grid.map((g) => (
            <div key={g.id} style={{ position: "absolute", left: g.x, top: g.y }}>
              <Job id={g.id} start={B[g.id as keyof typeof B]} w={CW} h={CH} />
            </div>
          ))}
          {/* lançamento */}
          <div
            style={{
              position: "absolute",
              left: 150,
              top: 1180,
              width: 640,
              height: 120,
              borderRadius: 60,
              background: C.accentDeep,
              color: C.card,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 18,
              fontFamily: sans,
              fontSize: 48,
              fontWeight: 700,
              opacity: launchP,
              transform: `scale(${0.6 + launchP * 0.4})`,
              boxShadow: `0 0 ${60 * launchP}px ${C.accent}`,
            }}
          >
            <Check p={1} /> Lançamento no ar
          </div>
          {/* confete */}
          {Array.from({ length: 26 }).map((_, k) => {
            const t = frame - B.launch - 4;
            if (t < 0) return null;
            const ang = (k / 26) * Math.PI * 2 + k;
            const v = 9 + (k % 5) * 3;
            const x = 470 + Math.cos(ang) * v * t * 0.9;
            const y = 1240 + Math.sin(ang) * v * t * 0.6 + 0.35 * t * t * 0.5;
            const o = interpolate(t, [0, 10, 50], [1, 1, 0], { extrapolateRight: "clamp" });
            return (
              <div
                key={k}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  width: 16,
                  height: 10,
                  borderRadius: 3,
                  background: [C.accent, C.accentSoft, "#E9C46A", C.card][k % 4],
                  opacity: o,
                  transform: `rotate(${t * (k % 2 ? 12 : -9)}deg)`,
                }}
              />
            );
          })}
        </div>
      </AbsoluteFill>
      {cap ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, display: "flex", justifyContent: "center" }}>
          <div
            key={cap[2]}
            style={{
              background: cap[0] > B.merge ? C.accentDeep : C.ink,
              color: C.card,
              borderRadius: 28,
              padding: "16px 30px",
              fontFamily: sans,
              fontSize: 44,
              fontWeight: 600,
              opacity: ease(frame, cap[0], cap[0] + 8) * (1 - ease(frame, cap[1] - 6, cap[1])),
            }}
          >
            {cap[2]}
          </div>
        </div>
      ) : null}
    </Paper>
  );
};

const Hand: React.FC = () => {
  const frame = useCurrentFrame();
  const a = usePop(30);
  const b = usePop(48);
  return (
    <Paper glow={0.8} light="night">
      <BoilFilter id="boil" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 80 }}>
        <div style={{ transform: `scale(1.15) translateY(${(1 - ease(frame, 0, 24)) * 120}px)` }}>
          <CardFan faceUp w={170} delay={0} />
        </div>
        <Serif size={100} style={{ marginTop: 150, textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 40}px)` }}>
          Não é escolher um.
        </Serif>
        <Serif size={130} style={{ textAlign: "center", color: C.accentDeep, fontStyle: "italic", opacity: b, transform: `scale(${0.8 + b * 0.2})` }}>
          É combinar.
        </Serif>
        <Scribble delay={60} width={520} stroke={10} />
        <div style={{ fontFamily: sans, fontSize: 40, color: C.muted, marginTop: 30, opacity: ease(frame, 70, 84) }}>
          Cada Claude no que faz de melhor.
        </div>
      </AbsoluteFill>
    </Paper>
  );
};

const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const a = usePop(4);
  const b = usePop(30);
  const blink = Math.floor(frame / 12) % 2 === 0 ? 1 : 0;
  return (
    <Paper glow={0.6}>
      <BoilFilter id="boil" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 80 }}>
        <HandNote size={84} style={{ opacity: a }}>
          Fim da série
        </HandNote>
        <Serif size={116} style={{ marginTop: 20, textAlign: "center", opacity: a }}>
          Siga <span style={{ color: C.ink }}>@alex.jsz</span>
          <br />e <span style={{ color: C.accentDeep }}>@claude.usp</span>
        </Serif>
        <div
          style={{
            marginTop: 110,
            background: "#16120F",
            color: "#F2E9DD",
            borderRadius: 30,
            padding: "36px 44px",
            fontFamily: "ui-monospace, Menlo, monospace",
            fontSize: 54,
            opacity: b,
            transform: `translateY(${(1 - b) * 60}px) rotate(-1.5deg)`,
            boxShadow: "0 24px 60px rgba(20,12,8,0.35)",
          }}
        >
          <div style={{ color: "#8C8178", fontSize: 36 }}>bônus →</div>
          <div style={{ marginTop: 10 }}>
            <span style={{ color: C.accent }}>$</span> bastidores
            <span style={{ opacity: blink }}>▌</span>
          </div>
          <div style={{ fontFamily: sans, fontSize: 42, color: "#BFB3A6", marginTop: 14 }}>como essa série foi feita</div>
        </div>
      </AbsoluteFill>
    </Paper>
  );
};

const turn = (
  <TransitionSeries.Transition
    presentation={pageTurn()}
    timing={linearTiming({ durationInFrames: T, easing: Easing.inOut(Easing.cubic) })}
  />
);

export const TeamVideo: React.FC = () => (
  <AbsoluteFill>
    <Audio
      src={staticFile("parte6.wav")}
      volume={(f) => interpolate(f, [TEAM_TOTAL - 20, TEAM_TOTAL], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
    />
    <TransitionSeries>
      <TransitionSeries.Sequence name="Gancho" durationInFrames={TEAM.hook}>
        <Hook />
      </TransitionSeries.Sequence>
      {turn}
      <TransitionSeries.Sequence name="Quadro" durationInFrames={TEAM.board}>
        <Board />
      </TransitionSeries.Sequence>
      {turn}
      <TransitionSeries.Sequence name="Mão" durationInFrames={TEAM.hand}>
        <Hand />
      </TransitionSeries.Sequence>
      {turn}
      <TransitionSeries.Sequence name="Final" durationInFrames={TEAM.cta}>
        <Cta />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);

export const TeamCover: React.FC = () => (
  <Paper light="night" glow={0.9}>
    <BoilFilter id="boil" />
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
      <div style={{ fontFamily: sans, fontSize: 40, fontWeight: 600, color: C.card, background: C.accentDeep, borderRadius: 40, padding: "12px 30px" }}>
        Parte 6 de 6 · Final da série
      </div>
      <div style={{ fontFamily: hand, fontSize: 120, color: C.accentDeep, marginTop: 30, lineHeight: 1 }}>00h</div>
      <Serif size={120} style={{ textAlign: "center" }}>
        O grande
        <br />
        <span style={{ color: C.accentDeep, fontStyle: "italic" }}>lançamento.</span>
      </Serif>
      <Scribble delay={-100} width={560} stroke={10} />
      <div style={{ marginTop: 120, transform: "scale(1.2)" }}>
        <CardFan faceUp w={170} delay={-100} />
      </div>
      <HandNote size={70} style={{ marginTop: 130, transform: "rotate(-2deg)" }}>
        os 5 Claudes, juntos
      </HandNote>
    </AbsoluteFill>
  </Paper>
);
