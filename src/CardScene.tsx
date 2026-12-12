import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BoilFilter,
  Check,
  Doodle,
  ease,
  HandNote,
  Meter,
  Paper,
  Serif,
  usePop,
} from "./components";
import { C, ModelInfo, sans, serif } from "./theme";
import type { Light } from "./components";
import { Task, TaskHeader } from "./ModelScene";
import { Preview, PREVIEW_END } from "./Previews";

export const RARITY = ["Comum", "Incomum", "Rara", "Épica", "Lendária"];

export const SKILL: Record<string, [string, string]> = {
  haiku: ["Resume e traduz esses 50 documentos", "50 resumos traduzidos em segundos"],
  sonnet: ["Cria um site completo, com animações e formulário", "Site completo, pronto pra publicar"],
  opus: ["Projeta um jogo: mecânicas, fases e código", "Jogo com 3 fases, jogável"],
  fable: ["Cria um mundo 3D interativo, do zero", "Mundo explorável, feito sozinho"],
  mythos: ["Encontra falhas que ninguém tinha achado", "3 falhas inéditas, já corrigidas"],
};

export const CardBack: React.FC<{ w: number; h: number; label?: string }> = ({
  w,
  h,
  label = "?",
}) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: w * 0.08,
      background: C.accent,
      border: `${Math.max(4, w * 0.02)}px solid ${C.card}`,
      boxShadow: "0 20px 50px rgba(70,50,30,0.25)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundImage: `repeating-linear-gradient(45deg, rgba(255,255,255,0.10) 0 ${w * 0.04}px, transparent ${w * 0.04}px ${w * 0.08}px)`,
    }}
  >
    <div
      style={{
        fontFamily: serif,
        fontWeight: 600,
        fontSize: w * 0.4,
        color: C.card,
      }}
    >
      {label}
    </div>
  </div>
);

const Lock: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 44 44">
    <rect x={8} y={19} width={28} height={20} rx={5} fill={color} />
    <path
      d="M14 19 V13 a8 8 0 0 1 16 0 V19"
      fill="none"
      stroke={color}
      strokeWidth={4}
      strokeLinecap="round"
    />
  </svg>
);

/* Linha do tempo local da carta (frames, contados depois do cabeçalho) */
export const CARD_T = {
  flip1: [6, 36] as const,
  meters: 40, // + i*8 por linha, 5 frames entre pontos
  ask: 72,
  flip2: [104, 134] as const,
  preview: 138,
};
export const HEADER_DELAY = 16;

const Face: React.FC<{
  border: string;
  glow: boolean;
  children: React.ReactNode;
  h: number;
  holo?: number;
  sheen?: number;
}> = ({ border, glow, children, h, holo = 0, sheen = 0 }) => (
  <div
    style={{
      width: 880,
      height: h,
      borderRadius: 60,
      background: C.card,
      border: `8px solid ${border}`,
      boxShadow: glow ? "0 30px 90px rgba(184,87,58,0.45)" : "0 24px 70px rgba(70,50,30,0.18)",
      padding: "40px 48px",
      boxSizing: "border-box",
      position: "relative",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
    }}
  >
    {children}
    {holo > 0 ? (
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          mixBlendMode: "soft-light",
          opacity: holo,
          background: `linear-gradient(${115 + sheen * 40}deg, rgba(255,190,150,0) ${sheen * 60 - 40}%, rgba(255,170,120,0.9) ${sheen * 60 - 15}%, rgba(255,236,170,0.95) ${sheen * 60}%, rgba(190,170,255,0.85) ${sheen * 60 + 15}%, rgba(150,220,210,0) ${sheen * 60 + 40}%)`,
        }}
      />
    ) : null}
    {holo > 0 ? (
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: holo * 0.5,
          mixBlendMode: "overlay",
          backgroundImage:
            "repeating-linear-gradient(60deg, rgba(255,255,255,0.18) 0 2px, rgba(255,255,255,0) 2px 9px)",
        }}
      />
    ) : null}
  </div>
);

const LIGHT_BY_TIME: Record<string, Light> = {
  "08h": "morning",
  "10h": "day",
  "14h": "afternoon",
  "17h": "sunset",
  "23h": "night",
};

export const CAPTIONS: Record<string, [string, string]> = {
  haiku: ["Tarefa simples, aos montes?", "Haiku resolve em segundos."],
  sonnet: ["Precisa de um site ou app?", "Sonnet constrói completo."],
  opus: ["Projeto complexo, cheio de partes?", "Opus planeja e executa."],
  fable: ["Uma ideia ambiciosa?", "Fable cria sozinho, por horas."],
  mythos: ["Missão sensível de segurança?", "Mythos investiga a fundo."],
};

/* Legenda dinâmica: palavras entram uma a uma. */
const Caption: React.FC<{ text?: React.ReactNode; words?: string; f: number; start: number; end: number; dark?: boolean }> = ({
  text,
  words,
  f,
  start,
  end,
  dark = true,
}) => {
  if (f < start - 2 || f > end + 8) return null;
  const out = 1 - ease(f, end, end + 8);
  const list = words ? words.split(" ") : null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        opacity: out,
        transform: `translateY(${(1 - out) * 12}px)`,
      }}
    >
      <div
        style={{
          background: dark ? C.ink : C.accentDeep,
          color: C.card,
          borderRadius: 28,
          padding: "16px 30px",
          fontFamily: sans,
          fontSize: 44,
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          gap: 12,
          boxShadow: "0 10px 30px rgba(40,25,15,0.2)",
        }}
      >
        {list
          ? list.map((w, i) => {
              const p = ease(f, start + i * 2.5, start + i * 2.5 + 8);
              return (
                <span key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 14}px)`, display: "inline-block" }}>
                  {w}
                </span>
              );
            })
          : text}
      </div>
    </div>
  );
};

export const CardScene: React.FC<{ m: ModelInfo; task: Task; dur?: number }> = ({ m, task, dur }) => {
  const D = HEADER_DELAY;
  const frame = useCurrentFrame() - D;
  const CH = 1290;
  const cfg = useVideoConfig();
  const durationInFrames = dur ?? cfg.durationInFrames;
  const legendary = m.step === 5;
  const rare = m.step >= 4;
  const border = legendary ? C.ink : rare ? C.accentDeep : C.line;

  const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
  const a1 = interpolate(frame, [...CARD_T.flip1], [180, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const a2 = interpolate(frame, [...CARD_T.flip2], [0, -180], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  });
  const angle = a1 + a2;
  const showFront = Math.cos((angle * Math.PI) / 180) > 0;
  const lift = Math.sin((Math.abs(a2) * Math.PI) / 180); // carta "salta" ao virar de novo
  const settled = ease(frame, CARD_T.flip1[1], CARD_T.flip1[1] + 20) * (1 - lift);
  const tiltX = Math.sin(frame / 40) * 3 * settled;
  const tiltY = Math.sin(frame / 55 + 1) * 4 * settled;
  const holo = m.step >= 4 ? (m.step === 5 ? 0.55 : 0.4) : 0;
  const sheen = (((angle + tiltY * 6) / 180 + 1.5) % 2) / 2 + Math.sin(frame / 60) * 0.15;

  const rise = usePop(D, 16);
  const float = Math.sin(frame / 18) * 6;
  const shine = interpolate(frame, [40, 90], [-120, 220], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const [ask, result] = SKILL[m.id];
  const askP = ease(frame, CARD_T.ask, CARD_T.ask + 16);
  const resultAt = PREVIEW_END[m.id] + 2;
  const resultP = ease(frame, resultAt, resultAt + 16);
  const warnP = usePop(legendary ? D + resultAt + 14 : 99999, 12);
  const sceneZoom = interpolate(frame, [0, durationInFrames], [1, 1.02]);
  const resultZoom = interpolate(frame, [CARD_T.flip2[1], durationInFrames], [1, 1.06], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const front = (
    <Face border={border} glow={legendary} h={CH} holo={holo} sheen={sheen}>
      <div
        style={{
          position: "absolute",
          top: -200,
          left: `${shine}%`,
          width: 220,
          height: 2000,
          transform: "rotate(20deg)",
          background:
            "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)",
          opacity: rare ? 1 : 0.5,
        }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div
          style={{
            fontFamily: sans,
            fontSize: 30,
            fontWeight: 600,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: C.card,
            background: legendary ? C.ink : rare ? C.accentDeep : C.accent,
            padding: "8px 22px",
            borderRadius: 30,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          {legendary ? <Lock size={30} color={C.card} /> : null}
          {RARITY[m.step - 1]}
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              style={{ width: 22, height: 22, borderRadius: 11, background: i <= m.step ? C.accent : C.line }}
            />
          ))}
        </div>
      </div>
      <div
        style={{
          marginTop: 28,
          height: 380,
          borderRadius: 36,
          background: rare
            ? `radial-gradient(circle at 50% 55%, ${C.accentSoft} 0%, ${C.paperDeep} 75%)`
            : C.paperDeep,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Doodle kind={m.doodle} delay={22 + D} size={320} />
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 20, marginTop: 30 }}>
        <Serif size={130}>{m.name}</Serif>
        <div style={{ fontFamily: sans, fontSize: 34, color: C.muted }}>{m.version.replace("Claude ", "")}</div>
      </div>
      <HandNote size={76} style={{ marginTop: 8, transform: "rotate(-2deg)" }}>
        {m.tag}
      </HandNote>
      <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 30 }}>
        {(
          [
            ["Rapidez", m.speed],
            ["Inteligência", m.smarts],
            ["Custo", m.cost],
          ] as const
        ).map(([label, v], i) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontFamily: sans, fontSize: 38, fontWeight: 500, color: C.ink }}>{label}</div>
            <Meter
              value={v}
              delay={CARD_T.meters + D + i * 8}
              step={5}
              color={label === "Custo" ? C.muted : C.accent}
            />
          </div>
        ))}
      </div>
      <div style={{ marginTop: 34, borderTop: `3px dashed ${C.line}`, paddingTop: 24 }}>
        <div
          style={{
            fontFamily: sans,
            fontSize: 28,
            fontWeight: 600,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: C.accentDeep,
          }}
        >
          Habilidade especial
        </div>
        <div
          style={{
            marginTop: 14,
            display: "inline-block",
            background: C.paperDeep,
            borderRadius: "26px 26px 26px 8px",
            padding: "14px 24px",
            fontFamily: sans,
            fontSize: 36,
            color: C.ink,
            opacity: askP,
            transform: `translateY(${(1 - askP) * 16}px)`,
          }}
        >
          “{ask}”
        </div>
      </div>
    </Face>
  );

  const back = (
    <Face border={border} glow={legendary} h={CH} holo={holo} sheen={sheen}>
      <div style={{ transform: `scale(${resultZoom})`, transformOrigin: "50% 45%", display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              fontFamily: sans,
              fontSize: 30,
              fontWeight: 600,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: C.card,
              background: C.ink,
              padding: "8px 22px",
              borderRadius: 30,
            }}
          >
            Resultado
          </div>
          <div style={{ fontFamily: sans, fontSize: 30, fontWeight: 500, color: C.muted }}>
            feito pelo <span style={{ color: C.accentDeep, fontWeight: 600 }}>{m.name}</span>
          </div>
        </div>
        <HandNote size={62} color={C.ink} style={{ marginTop: 30, lineHeight: 1.05 }}>
          “{ask}”
        </HandNote>
        <div style={{ marginTop: 26 }}>
          <Preview id={m.id} f={frame} s={CARD_T.preview} />
        </div>
        <div
          style={{
            marginTop: 26,
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontFamily: sans,
            fontSize: 40,
            fontWeight: 600,
            color: C.ink,
            opacity: resultP,
            transform: `translateX(${(1 - resultP) * 24}px)`,
          }}
        >
          <Check p={resultP} />
          {result}
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ fontFamily: sans, fontSize: 24, color: C.muted, textAlign: "center", opacity: resultP }}>
          Exemplo ilustrativo
        </div>
      </div>
    </Face>
  );

  return (
    <Paper glow={rare ? (legendary ? 1 : 0.6) : 0.15} light={LIGHT_BY_TIME[task.time] ?? "none"}>
      <BoilFilter id="boil" />
      <AbsoluteFill
        style={{ padding: "110px 80px 80px", alignItems: "center", transform: `scale(${sceneZoom})` }}
      >
        <div style={{ alignSelf: "stretch", marginTop: -20, position: "relative", zIndex: 5 }}>
          <TaskHeader t={task} name={m.name} />
        </div>
        <div
          style={{
            marginTop: 6,
            perspective: 4200,
            transform: `translateY(${(1 - rise) * 200 + float - lift * 40}px) scale(${1 + lift * 0.04})`,
          }}
        >
          <div style={{ width: 880, height: CH, transform: `rotateX(${tiltX}deg) rotateY(${angle + tiltY}deg)`, position: "relative" }}>
            {showFront ? (
              front
            ) : (
              <div style={{ transform: "rotateY(180deg)" }}>
                {frame < 60 ? <CardBack w={880} h={CH} /> : back}
              </div>
            )}
          </div>
        </div>
        <div style={{ position: "relative", alignSelf: "stretch", marginTop: 40, height: 90 }}>
          <Caption words={CAPTIONS[m.id][0]} f={frame} start={10} end={CARD_T.flip2[0]} />
          <Caption
            words={CAPTIONS[m.id][1]}
            f={frame}
            start={CARD_T.flip2[1] - 6}
            end={legendary ? resultAt + 12 : 9999}
            dark={false}
          />
          {legendary ? (
            <Caption
              f={frame}
              start={resultAt + 14}
              end={9999}
              text={
                <span style={{ display: "flex", alignItems: "center", gap: 14, opacity: warnP, transform: `scale(${0.8 + warnP * 0.2})` }}>
                  <Lock size={40} color={C.card} />
                  Só para organizações verificadas
                </span>
              }
            />
          ) : null}
        </div>
      </AbsoluteFill>
    </Paper>
  );
};

/* Fileira de cartas pequenas (abertura e encerramento) */
export const CardFan: React.FC<{ faceUp?: boolean; delay?: number; w?: number }> = ({
  faceUp = false,
  delay = 0,
  w = 170,
}) => {
  const frame = useCurrentFrame();
  const names = ["Haiku", "Sonnet", "Opus", "Fable", "Mythos"];
  const h = w * 1.5;
  return (
    <div style={{ display: "flex", justifyContent: "center", height: h + 40 }}>
      {names.map((n, i) => {
        const p = ease(frame, delay + i * 5, delay + i * 5 + 16);
        const rot = (i - 2) * 7;
        return (
          <div
            key={n}
            style={{
              marginLeft: i === 0 ? 0 : -w * 0.18,
              transform: `translateY(${(1 - p) * 200 + Math.abs(i - 2) * 14}px) rotate(${rot * p}deg)`,
              opacity: p,
            }}
          >
            {faceUp ? (
              <div
                style={{
                  width: w,
                  height: h,
                  borderRadius: w * 0.08,
                  background: C.card,
                  border: `5px solid ${i === 4 ? C.ink : i === 3 ? C.accentDeep : C.line}`,
                  boxShadow: "0 14px 34px rgba(70,50,30,0.18)",
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  paddingBottom: 18,
                  boxSizing: "border-box",
                  fontFamily: serif,
                  fontWeight: 600,
                  fontSize: w * 0.155,
                  color: C.ink,
                }}
              >
                {n}
              </div>
            ) : (
              <CardBack w={w} h={h} />
            )}
          </div>
        );
      })}
    </div>
  );
};
