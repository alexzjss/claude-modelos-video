import React from "react";
import { AbsoluteFill, Freeze, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { BoilFilter, Check, Doodle, ease, HandNote, Paper, Scribble, Serif, usePop } from "./components";
import type { Light } from "./components";
import { Recap } from "./Extras";
import { CardBack, CardFan, CardScene, RARITY } from "./CardScene";
import { pageTurn } from "./PageTurn";
import { PREVIEW_END } from "./Previews";
import { TASKS } from "./Videos";
import { C, DUR, MODELS, hand, sans } from "./theme";

/* Onde cada cena começa no vídeo completo (espelha music/make_music.py). */
export const SEQ: Record<string, number> = { haiku: 200, sonnet: 450, opus: 725, fable: 1010, mythos: 1330 };
/* Estrutura de cada corte (~20s). Espelha CUT em music/make_music.py. */
export const CUT = { hook: 60, examples: 130, ladder: 100, teaser: 90 };
const T = DUR.transition;
const sceneDur = (id: string) => DUR[id as keyof typeof DUR];
export const cutDuration = (id: string) =>
  CUT.hook + sceneDur(id) + CUT.examples + CUT.ladder + CUT.teaser - 4 * T;

const DOODLE: Record<string, "bolt" | "code" | "target" | "mountain" | "star"> = { haiku: "bolt", sonnet: "code", opus: "target", fable: "mountain", mythos: "star" };
const LIGHT: Record<string, Light> = { haiku: "morning", sonnet: "day", opus: "afternoon", fable: "sunset", mythos: "night" };

export const HOOKS: Record<string, [string, string]> = {
  haiku: ["Ainda resume", "documento na mão?"],
  sonnet: ["Seu site ainda", "tá só na ideia?"],
  opus: ["Projeto grande", "demais pra começar?"],
  fable: ["E se a IA criasse", "um mundo sozinha?"],
  mythos: ["Quem acha as falhas", "que ninguém viu?"],
};

type Ex = { icon: string; title: string; sub: string };
export const EXAMPLES: Record<string, [Ex, Ex]> = {
  haiku: [
    { icon: "mail", title: "Responde 1.000 e-mails de suporte", sub: "classifica e responde em minutos" },
    { icon: "receipt", title: "Extrai dados de notas fiscais", sub: "planilha pronta, sem digitar nada" },
  ],
  sonnet: [
    { icon: "chart", title: "Painel de dados interativo", sub: "gráficos ligados à sua planilha" },
    { icon: "checklist", title: "App de tarefas com login", sub: "do zero até estar no ar" },
  ],
  opus: [
    { icon: "boxes", title: "Migra um sistema inteiro", sub: "milhares de arquivos, sem quebrar" },
    { icon: "agents", title: "Coordena outros agentes", sub: "divide o trabalho e revisa tudo" },
  ],
  fable: [
    { icon: "book", title: "Livro interativo, do roteiro à arte", sub: "história, ilustração e código" },
    { icon: "flask", title: "Simulação científica do zero", sub: "modelo, gráficos e relatório" },
  ],
  mythos: [
    { icon: "server", title: "Audita infraestrutura crítica", sub: "bancos, energia, saúde" },
    { icon: "shield", title: "Testa defesas antes dos atacantes", sub: "e já sugere as correções" },
  ],
};

export const LADDER_NOTE: Record<string, string> = {
  haiku: "O mais rápido e econômico",
  sonnet: "Equilíbrio entre rapidez e capacidade",
  opus: "Mais fundo, para projetos grandes",
  fable: "O mais capaz aberto a todos",
  mythos: "Nível do Fable, só para verificadas",
};

const CutHook: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const m = MODELS[i];
  const [l1, l2] = HOOKS[m.id];
  const a = ease(frame, 0, 10);
  const b = usePop(12, 11);
  return (
    <Paper light={LIGHT[m.id]}>
      <BoilFilter id="boil" />
      <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px" }}>
        <div style={{ fontFamily: sans, fontSize: 42, color: C.muted, fontWeight: 500, opacity: a }}>
          Parte {i + 1} de 5 · Um dia numa startup
        </div>
        <Serif size={128} style={{ marginTop: 30, opacity: a, transform: `translateY(${(1 - a) * 40}px)` }}>
          {l1}
        </Serif>
        <Serif
          size={128}
          style={{ color: C.accentDeep, fontStyle: "italic", opacity: b, transform: `scale(${0.75 + b * 0.25})`, transformOrigin: "0% 50%" }}
        >
          {l2}
        </Serif>
        <div style={{ marginTop: 20 }}>
          <Scribble delay={22} width={600} stroke={10} />
        </div>
        <div style={{ position: "absolute", right: 90, top: 300 }}>
          <Doodle kind={DOODLE[m.id]} delay={6} size={170} />
        </div>
      </AbsoluteFill>
    </Paper>
  );
};

/* "Ele também faz": 2 cartões com ícone desenhado e check. */
export const EX_T = [14, 44];
const CutExamples: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const m = MODELS[i];
  const head = usePop(2);
  return (
    <Paper light={LIGHT[m.id]} glow={m.step >= 4 ? 0.6 : 0.2}>
      <BoilFilter id="boil" />
      <AbsoluteFill style={{ padding: "260px 70px 0" }}>
        <div style={{ opacity: head, transform: `translateY(${(1 - head) * 40}px)` }}>
          <div style={{ fontFamily: sans, fontSize: 42, color: C.muted, fontWeight: 500 }}>E não para por aí</div>
          <Serif size={112} style={{ marginTop: 10 }}>
            O {m.name} <span style={{ color: C.accentDeep }}>também faz:</span>
          </Serif>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 70, marginTop: 110 }}>
          {EXAMPLES[m.id].map((ex, k) => {
            const d = EX_T[k];
            const p = ease(frame, d, d + 14);
            const pop = 1 - Math.exp(-Math.max(0, frame - d) / 5) * Math.cos(Math.max(0, frame - d) / 3);
            const chk = ease(frame, d + 24, d + 34);
            return (
              <div
                key={k}
                style={{
                  opacity: p,
                  transform: `translateX(${(1 - p) * (k ? 160 : -160)}px) scale(${0.92 + 0.08 * pop}) rotate(${k ? 1.2 : -1.2}deg)`,
                  background: C.card,
                  border: `4px solid ${m.step >= 4 ? C.accent : C.line}`,
                  borderRadius: 40,
                  padding: "60px 48px",
                  display: "flex",
                  alignItems: "center",
                  gap: 36,
                  boxShadow: "0 18px 46px rgba(60,40,20,0.14)",
                }}
              >
                <div style={{ width: 220, height: 220, flexShrink: 0, background: C.paperDeep, borderRadius: 30, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Doodle kind={ex.icon as "bolt"} delay={d + 4} size={180} />
                </div>
                <div style={{ flex: 1 }}>
                  <Serif size={66}>{ex.title}</Serif>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 14 }}>
                    <div style={{ transform: "scale(1.2)" }}>
                      <Check p={chk} />
                    </div>
                    <div style={{ fontFamily: sans, fontSize: 40, color: C.muted, opacity: chk }}>{ex.sub}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 140, textAlign: "center", fontFamily: sans, fontSize: 30, color: C.muted, opacity: ease(frame, 70, 82) }}>
          Exemplos ilustrativos
        </div>
      </AbsoluteFill>
    </Paper>
  );
};

/* Teaser do próximo modelo (ou fim da série, no Mythos). */
const CutTeaser: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const next = MODELS[i + 1];
  const a = usePop(4);
  const b = usePop(26);
  const float = Math.sin(frame / 14) * 10;
  const wobble = Math.sin(frame / 9) * 3;
  return (
    <Paper glow={0.6} light={next ? LIGHT[next.id] : "none"}>
      <BoilFilter id="boil" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 80 }}>
        {next ? (
          <>
            <HandNote size={80} style={{ opacity: a }}>
              Próximo episódio
            </HandNote>
            <div style={{ marginTop: 30, transform: `translateY(${(1 - a) * 200 + float}px) rotate(${wobble}deg) scale(${0.8 + a * 0.2})` }}>
              <CardBack w={400} h={590} />
            </div>
            <Serif size={110} style={{ marginTop: 50, opacity: b, textAlign: "center" }}>
              {next.name}
            </Serif>
            <div style={{ fontFamily: hand, fontSize: 64, color: C.accentDeep, opacity: b }}>{next.tag.toLowerCase()}</div>
          </>
        ) : (
          <>
            <HandNote size={80} style={{ opacity: a }}>
              Fim da série
            </HandNote>
            <div style={{ marginTop: 50, transform: `scale(${1.1 * (0.8 + a * 0.2)})`, opacity: a }}>
              <CardFan faceUp w={160} delay={-100} />
            </div>
            <Serif size={84} style={{ marginTop: 70, opacity: b, textAlign: "center" }}>
              Qual deles você
              <br />
              <span style={{ color: C.accentDeep }}>mais usa?</span>
            </Serif>
          </>
        )}
        <div style={{ marginTop: 70, opacity: ease(frame, 36, 48), textAlign: "center" }}>
          <div style={{ fontFamily: sans, fontSize: 40, color: C.muted }}>Siga pra não perder</div>
          <Serif size={74} style={{ marginTop: 10 }}>
            @alex.jsz <span style={{ fontFamily: sans, fontSize: 40, color: C.muted }}>e</span>{" "}
            <span style={{ color: C.accentDeep }}>@claude.usp</span>
          </Serif>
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

/* Corte de ~20s de um modelo, com trilha própria gerada em music/make_music.py. */
export const Cut: React.FC<{ id: string }> = ({ id }) => {
  const i = MODELS.findIndex((m) => m.id === id);
  const m = MODELS[i];
  const total = cutDuration(id);
  return (
    <AbsoluteFill>
      <Audio
        src={staticFile(`corte-${id}.wav`)}
        volume={(f) => interpolate(f, [total - 20, total], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <TransitionSeries>
        <TransitionSeries.Sequence name="Gancho" durationInFrames={CUT.hook}>
          <CutHook i={i} />
        </TransitionSeries.Sequence>
        {turn}
        <TransitionSeries.Sequence name={m.name} durationInFrames={sceneDur(id)}>
          <CardScene m={m} task={TASKS[i]} />
        </TransitionSeries.Sequence>
        {turn}
        <TransitionSeries.Sequence name="Exemplos" durationInFrames={CUT.examples}>
          <CutExamples i={i} />
        </TransitionSeries.Sequence>
        {turn}
        <TransitionSeries.Sequence name="Escada" durationInFrames={CUT.ladder}>
          <Recap focus={id} note={LADDER_NOTE[id]} />
        </TransitionSeries.Sequence>
        {turn}
        <TransitionSeries.Sequence name="Próximo" durationInFrames={CUT.teaser}>
          <CutTeaser i={i} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};

/* ---------- Carrossel 1080x1350 ---------- */
const Phone: React.FC<{ frame: number; i: number; label: string }> = ({ frame, i, label }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
    <div
      style={{
        width: 1080 * 0.44,
        height: 1920 * 0.44,
        borderRadius: 34,
        overflow: "hidden",
        boxShadow: "0 24px 60px rgba(60,40,20,0.22)",
        border: `6px solid ${C.card}`,
        position: "relative",
      }}
    >
      <div style={{ width: 1080, height: 1920, transform: "scale(0.44)", transformOrigin: "0 0", position: "absolute" }}>
        <Freeze frame={frame}>
          <CardScene m={MODELS[i]} task={TASKS[i]} dur={DUR[MODELS[i].id as keyof typeof DUR]} />
        </Freeze>
      </div>
    </div>
    <HandNote size={52}>{label}</HandNote>
  </div>
);

export const CarouselSlide: React.FC<{ slide: number }> = ({ slide }) => {
  if (slide === 0) {
    return (
      <Paper glow={0.8}>
        <BoilFilter id="boil" />
        <AbsoluteFill style={{ alignItems: "center", padding: "130px 70px 0" }}>
          <div style={{ fontFamily: sans, fontSize: 44, fontWeight: 500, color: C.muted }}>Um dia numa startup</div>
          <Serif size={150} style={{ textAlign: "center", marginTop: 20 }}>
            Qual Claude <span style={{ color: C.accentDeep }}>usar?</span>
          </Serif>
          <Scribble delay={-100} width={480} stroke={10} />
          <div style={{ marginTop: 170, transform: "scale(1.25)" }}>
            <CardFan faceUp delay={-100} w={170} />
          </div>
          <HandNote size={72} style={{ marginTop: 150, transform: "rotate(-3deg)" }}>
            5 modelos, 5 tarefas · arrasta →
          </HandNote>
          <div style={{ position: "absolute", right: 70, top: 60 }}>
            <Doodle kind="star" delay={-100} size={120} />
          </div>
        </AbsoluteFill>
      </Paper>
    );
  }
  if (slide === 6) {
    return (
      <Paper glow={0.6}>
        <BoilFilter id="boil" />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: 80 }}>
          <Serif size={110} style={{ textAlign: "center" }}>
            Cada tarefa tem
            <br />
            <span style={{ color: C.accentDeep }}>seu Claude.</span>
          </Serif>
          <div style={{ marginTop: 50, fontFamily: sans, fontSize: 38, color: C.muted, textAlign: "center", lineHeight: 1.5 }}>
            Haiku rápido · Sonnet constrói · Opus projeta
            <br />
            Fable cria · Mythos investiga (só verificadas)
          </div>
          <HandNote size={84} style={{ marginTop: 90 }}>
            Siga
          </HandNote>
          <Serif size={100}>@alex.jsz</Serif>
          <Scribble delay={-100} width={440} />
          <div style={{ fontFamily: sans, fontSize: 42, color: C.muted }}>e</div>
          <Serif size={100} style={{ color: C.accentDeep }}>
            @claude.usp
          </Serif>
        </AbsoluteFill>
      </Paper>
    );
  }
  const i = slide - 1;
  const m = MODELS[i];
  return (
    <Paper glow={m.step >= 4 ? 0.8 : 0.3}>
      <BoilFilter id="boil" />
      <AbsoluteFill style={{ padding: "70px 60px 0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <Doodle kind={DOODLE[m.id]} delay={-100} size={110} />
          <div>
            <div style={{ fontFamily: sans, fontSize: 34, color: C.muted, fontWeight: 500 }}>
              {TASKS[i].time} · {TASKS[i].task}
            </div>
            <Serif size={100}>
              {m.name} <span style={{ color: C.accentDeep, fontSize: 56 }}>{m.tag}</span>
            </Serif>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 50 }}>
          <Phone frame={111} i={i} label="a carta" />
          <Phone frame={PREVIEW_END[m.id] + 50} i={i} label="o resultado" />
        </div>
        <div style={{ position: "absolute", right: 60, top: 70, fontFamily: sans, fontSize: 34, color: C.muted }}>
          {slide}/5
        </div>
      </AbsoluteFill>
    </Paper>
  );
};

/* ---------- Capa de cada corte (1080x1920; o essencial fica no centro 3:4 do grid) ---------- */
export const CutCover: React.FC<{ id: string }> = ({ id }) => {
  const i = MODELS.findIndex((m) => m.id === id);
  const m = MODELS[i];
  const [l1, l2] = HOOKS[id];
  const rare = m.step >= 4;
  const legendary = m.step === 5;
  return (
    <Paper light={LIGHT[id]} glow={rare ? 0.9 : 0.4}>
      <BoilFilter id="boil" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 250 }}>
        <div
          style={{
            fontFamily: sans,
            fontSize: 40,
            fontWeight: 600,
            color: C.card,
            background: C.accentDeep,
            borderRadius: 40,
            padding: "12px 30px",
          }}
        >
          Parte {i + 1} de 5 · Qual Claude usar?
        </div>
        <Serif size={94} style={{ textAlign: "center", marginTop: 40, padding: "0 60px" }}>
          {l1}
          <br />
          <span style={{ color: C.accentDeep, fontStyle: "italic" }}>{l2}</span>
        </Serif>
        <div style={{ marginTop: 10 }}>
          <Scribble delay={-100} width={520} stroke={10} />
        </div>
        {/* a carta */}
        <div
          style={{
            marginTop: 60,
            width: 600,
            height: 800,
            transform: `rotate(${i % 2 ? 3 : -3}deg)`,
            background: legendary ? C.ink : C.card,
            border: `8px solid ${rare ? C.accent : C.line}`,
            borderRadius: 48,
            boxShadow: rare
              ? `0 30px 80px rgba(60,40,20,0.28), 0 0 90px ${C.accentSoft}`
              : "0 30px 80px rgba(60,40,20,0.22)",
            padding: 36,
            display: "flex",
            flexDirection: "column",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div
              style={{
                fontFamily: sans,
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: 2,
                textTransform: "uppercase",
                color: C.card,
                background: legendary ? C.accent : rare ? C.accentDeep : C.accent,
                borderRadius: 20,
                padding: "6px 18px",
              }}
            >
              {RARITY[m.step - 1]}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {[0, 1, 2, 3, 4].map((k) => (
                <div
                  key={k}
                  style={{ width: 16, height: 16, borderRadius: 8, background: k < m.step ? C.accent : legendary ? "#444" : C.line }}
                />
              ))}
            </div>
          </div>
          <div
            style={{
              marginTop: 28,
              height: 400,
              borderRadius: 30,
              background: legendary ? "#2A2827" : C.paperDeep,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Doodle kind={DOODLE[id]} delay={-100} size={320} color={legendary ? C.card : C.ink} />
          </div>
          <Serif size={124} style={{ marginTop: 30, color: legendary ? C.card : C.ink }}>
            {m.name}
          </Serif>
          <div style={{ fontFamily: hand, fontSize: 64, color: legendary ? C.accentSoft : C.accentDeep, marginTop: 4 }}>
            {m.tag}
          </div>
          {rare ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                mixBlendMode: "soft-light",
                opacity: legendary ? 0.35 : 0.5,
                background:
                  "linear-gradient(125deg, rgba(255,170,120,0) 25%, rgba(255,190,140,0.9) 42%, rgba(255,236,170,0.95) 50%, rgba(190,170,255,0.85) 58%, rgba(150,220,210,0) 75%)",
              }}
            />
          ) : null}
        </div>
        <HandNote size={60} style={{ marginTop: 50, transform: "rotate(-2deg)" }}>
          @alex.jsz · @claude.usp
        </HandNote>
      </AbsoluteFill>
    </Paper>
  );
};
