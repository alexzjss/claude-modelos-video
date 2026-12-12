import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BoilFilter,
  Check,
  Doodle,
  ease,
  HandNote,
  Ladder,
  Meter,
  Paper,
  Serif,
  Typing,
  usePop,
} from "./components";
import { C, ModelInfo, sans } from "./theme";

const Card: React.FC<{
  children: React.ReactNode;
  p: number;
  style?: React.CSSProperties;
}> = ({ children, p, style }) => (
  <div
    style={{
      background: C.card,
      borderRadius: 36,
      border: `2px solid ${C.line}`,
      boxShadow: "0 18px 50px rgba(70,50,30,0.10)",
      padding: "34px 40px",
      opacity: p,
      transform: `translateY(${(1 - p) * 60}px)`,
      ...style,
    }}
  >
    {children}
  </div>
);

const Reply: React.FC<{ m: ModelInfo; start: number; gap: number }> = ({
  m,
  start,
  gap,
}) => {
  const frame = useCurrentFrame();
  const { kind, lines } = m.reply;
  if (kind === "code") {
    return (
      <div
        style={{
          background: "#2A2724",
          borderRadius: 22,
          padding: "26px 30px",
          fontFamily: "DejaVu Sans Mono, monospace",
          fontSize: 34,
          lineHeight: 1.45,
          color: "#F4EFE6",
          whiteSpace: "pre",
        }}
      >
        {lines.map((l, i) => {
          const s = start + i * gap;
          const chars = Math.floor(
            interpolate(frame, [s, s + gap], [0, l.length], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          );
          return (
            <div key={i} style={{ minHeight: 49 }}>
              <span style={{ color: i === 1 ? "#F2B49B" : "#F4EFE6" }}>
                {l.slice(0, chars)}
              </span>
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {lines.map((l, i) => {
        const s = start + i * gap;
        const p = ease(frame, s, s + 12);
        const chk = ease(frame, s + 6, s + 18);
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              opacity: p,
              transform: `translateX(${(1 - p) * 30}px)`,
              fontFamily: sans,
              fontSize: 42,
              fontWeight: kind === "text" && i === 0 ? 600 : 500,
              color: C.ink,
            }}
          >
            {kind === "steps" ? <Check p={chk} /> : null}
            {kind === "list" ? (
              <div
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 8,
                  background: C.accent,
                  flexShrink: 0,
                }}
              />
            ) : null}
            {kind === "text" ? (
              <div
                style={{
                  padding: "6px 22px",
                  borderRadius: 40,
                  background: i === 1 ? C.accent : C.accentSoft,
                  color: i === 1 ? C.card : C.accentDeep,
                }}
              >
                {l}
              </div>
            ) : (
              <span>{l}</span>
            )}
          </div>
        );
      })}
    </div>
  );
};

const LockIcon: React.FC = () => (
  <svg width={44} height={44} viewBox="0 0 44 44">
    <rect x={8} y={19} width={28} height={20} rx={5} fill={C.card} />
    <path
      d="M14 19 V13 a8 8 0 0 1 16 0 V19"
      fill="none"
      stroke={C.card}
      strokeWidth={4}
      strokeLinecap="round"
    />
  </svg>
);

export type Task = { time: string; task: string };

export const TaskHeader: React.FC<{ t: Task; name: string }> = ({ t, name }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, 0, 14);
  const hand = ease((Math.floor((frame * 12) / 30) * 30) / 12, 0, 34);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 28,
        height: 210,
        opacity: p,
        transform: `translateY(${(1 - p) * -30}px)`,
      }}
    >
      <svg width={150} height={150} viewBox="0 0 100 100" style={{ filter: "url(#boil)", flexShrink: 0 }}>
        <circle cx={50} cy={50} r={42} fill={C.card} stroke={C.ink} strokeWidth={5} />
        <line x1={50} y1={50} x2={50} y2={24} stroke={C.ink} strokeWidth={5} strokeLinecap="round"
          transform={`rotate(${hand * 300} 50 50)`} />
        <line x1={50} y1={50} x2={68} y2={50} stroke={C.accent} strokeWidth={5} strokeLinecap="round"
          transform={`rotate(${hand * 40} 50 50)`} />
      </svg>
      <div>
        <HandNote size={92} color={C.accentDeep}>{t.time}</HandNote>
        <div style={{ fontFamily: sans, fontSize: 40, fontWeight: 600, color: C.ink, marginTop: 4, lineHeight: 1.2 }}>
          {t.task}
        </div>
        <div style={{ fontFamily: sans, fontSize: 32, color: C.muted, marginTop: 6 }}>
          → chama o {name}
        </div>
      </div>
    </div>
  );
};

export const ModelScene: React.FC<{ m: ModelInfo; task?: Task }> = ({ m, task }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const big = m.step >= 4;

  const namePop = usePop(8);
  const tagP = ease(frame, 26, 40);
  const descP = ease(frame, 34, 50);
  const chatP = ease(frame, 50, 68);
  const userP = ease(frame, 56, 70);
  const replyStart = m.step === 1 ? 74 : 86;
  const gap = { 1: 0, 2: 9, 3: 10, 4: 20, 5: 22 }[m.step as 1 | 2 | 3 | 4 | 5];
  const typingOn = frame >= 68 && frame < replyStart;
  const barsP = ease(frame, 40, 58);
  const replyEnd = replyStart + gap * m.reply.lines.length + 12;
  const noteP = ease(frame, replyEnd, replyEnd + 14);
  const warnP = usePop(m.step === 5 ? 120 : 9999, 12);

  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.025]);
  const note =
    m.step === 1
      ? "num piscar de olhos!"
      : m.step === 2
        ? "código pronto pra usar"
        : m.step === 3
          ? "plano bem pensado"
          : m.step === 4
            ? "sozinho, do início ao fim"
            : null;

  return (
    <Paper glow={big ? (m.step === 5 ? 1 : 0.5) : 0}>
      <BoilFilter id="boil" />
      <AbsoluteFill
        style={{
          padding: "96px 80px 90px",
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
          transform: `scale(${zoom})`,
        }}
      >
        {task ? (
          <TaskHeader t={task} name={m.name} />
        ) : (
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Ladder current={m.step} />
          </div>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 34,
            marginTop: 50,
          }}
        >
          <div style={{ width: 220, height: 220, flexShrink: 0 }}>
            <Doodle kind={m.doodle} delay={14} size={220} />
          </div>
          <div
            style={{
              opacity: namePop,
              transform: `translateY(${(1 - namePop) * 50}px)`,
            }}
          >
            <Serif size={150}>{m.name}</Serif>
            <div
              style={{
                fontFamily: sans,
                fontSize: 40,
                fontWeight: 500,
                color: C.muted,
                marginTop: 8,
              }}
            >
              {m.version}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 30 }}>
          <HandNote
            size={84}
            style={{
              opacity: tagP,
              transform: `rotate(-2deg) translateX(${(1 - tagP) * -40}px)`,
            }}
          >
            {m.tag}
          </HandNote>
          <div
            style={{
              fontFamily: sans,
              fontSize: 44,
              lineHeight: 1.28,
              color: C.ink,
              marginTop: 14,
              opacity: descP,
              transform: `translateY(${(1 - descP) * 20}px)`,
            }}
          >
            {m.desc}
          </div>
        </div>

        <Card p={chatP} style={{ marginTop: 40 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              opacity: userP,
              transform: `translateY(${(1 - userP) * 20}px)`,
            }}
          >
            <div
              style={{
                background: C.paperDeep,
                borderRadius: "30px 30px 8px 30px",
                padding: "20px 28px",
                fontFamily: sans,
                fontSize: 38,
                color: C.ink,
                maxWidth: 760,
              }}
            >
              {m.ask}
            </div>
          </div>
          <div style={{ display: "flex", gap: 18, marginTop: 26 }}>
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: 29,
                background: C.accent,
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: C.card,
                fontFamily: sans,
                fontWeight: 600,
                fontSize: 30,
                opacity: userP,
              }}
            >
              {m.name[0]}
            </div>
            <div style={{ flex: 1, paddingTop: 4 }}>
              {typingOn ? <Typing /> : null}
              {frame >= replyStart ? (
                <Reply m={m} start={replyStart} gap={gap} />
              ) : null}
            </div>
          </div>
        </Card>

        {note ? (
          <HandNote
            size={56}
            style={{
              alignSelf: "flex-end",
              marginTop: 10,
              opacity: noteP,
              transform: `rotate(-3deg) scale(${0.8 + noteP * 0.2})`,
            }}
          >
            ↑ {note}
          </HandNote>
        ) : null}

        <Card
          p={barsP}
          style={{
            marginTop: note ? 14 : 40,
            padding: "26px 40px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {(
            [
              ["Velocidade", m.speed],
              ["Inteligência", m.smarts],
              ["Custo", m.cost],
            ] as const
          ).map(([label, v], i) => (
            <div
              key={label}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  fontFamily: sans,
                  fontSize: 38,
                  fontWeight: 500,
                  color: C.ink,
                }}
              >
                {label}
              </div>
              <Meter
                value={v}
                delay={48 + i * 6}
                color={label === "Custo" ? C.muted : C.accent}
              />
            </div>
          ))}
        </Card>

        {m.warning ? (
          <div
            style={{
              marginTop: 26,
              alignSelf: "center",
              display: "flex",
              alignItems: "center",
              gap: 16,
              background: C.ink,
              color: C.card,
              borderRadius: 60,
              padding: "18px 34px",
              fontFamily: sans,
              fontSize: 34,
              fontWeight: 600,
              opacity: warnP,
              transform: `scale(${0.7 + warnP * 0.3})`,
            }}
          >
            <LockIcon />
            {m.warning}
          </div>
        ) : null}

        <div style={{ flex: 1 }} />
        <div
          style={{
            textAlign: "center",
            fontFamily: sans,
            fontSize: 26,
            color: C.muted,
            opacity: ease(frame, 60, 80),
          }}
        >
          Exemplo ilustrativo · barras comparativas, não medições
        </div>
      </AbsoluteFill>
    </Paper>
  );
};
