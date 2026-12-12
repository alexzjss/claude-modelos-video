import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import {
  BoilFilter,
  Doodle,
  ease,
  HandNote,
  Ladder,
  Meter,
  Paper,
  Scribble,
  Serif,
  usePop,
} from "./components";
import { C, MODELS, sans } from "./theme";

export const Intro: React.FC<{ kicker: string; line1: string; line2: string; note: string; children?: React.ReactNode }> = ({ kicker, line1, line2, note, children }) => {
  const frame = useCurrentFrame();
  const l1 = usePop(4);
  const l2 = usePop(14);
  const cardP = ease(frame, 44, 64);
  const noteP = ease(frame, 150, 166);
  const cols = ["Rapidez", "Inteligência", "Custo"];
  return (
    <Paper>
      <BoilFilter id="boil" />
      <AbsoluteFill style={{ padding: "150px 80px 100px" }}>
        <div
          style={{
            opacity: l1,
            transform: `translateY(${(1 - l1) * 50}px)`,
            fontFamily: sans,
            fontSize: 44,
            fontWeight: 500,
            color: C.muted,
          }}
        >
          {kicker}
        </div>
        <Serif
          size={128}
          style={{
            marginTop: 20,
            opacity: l1,
            transform: `translateY(${(1 - l1) * 60}px)`,
          }}
        >
          {line1}
        </Serif>
        <div style={{ display: "inline-block", width: 900 }}>
          <Serif
            size={128}
            style={{
              color: C.accentDeep,
              opacity: l2,
              transform: `translateY(${(1 - l2) * 60}px)`,
            }}
          >
            {line2}
          </Serif>
          <Scribble delay={30} width={600} />
        </div>

        <div
          style={{
            marginTop: 70,
            background: C.card,
            borderRadius: 36,
            border: `2px solid ${C.line}`,
            boxShadow: "0 18px 50px rgba(70,50,30,0.10)",
            padding: "34px 30px",
            opacity: cardP,
            transform: `translateY(${(1 - cardP) * 60}px)`,
          }}
        >
          <div
            style={{
              fontFamily: sans,
              fontSize: 34,
              fontWeight: 600,
              color: C.accentDeep,
              letterSpacing: 2,
              textTransform: "uppercase",
              marginBottom: 20,
              marginLeft: 6,
            }}
          >
            Ficha técnica
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "210px 1fr 1fr 1fr",
              rowGap: 30,
              columnGap: 18,
              alignItems: "center",
            }}
          >
            <div />
            {cols.map((c) => (
              <div
                key={c}
                style={{
                  fontFamily: sans,
                  fontSize: 28,
                  fontWeight: 500,
                  color: C.muted,
                }}
              >
                {c}
              </div>
            ))}
            {MODELS.map((m, i) => {
              const d = 60 + i * 14;
              const p = ease(frame, d, d + 14);
              return (
                <React.Fragment key={m.id}>
                  <div
                    style={{
                      fontFamily: sans,
                      fontSize: 42,
                      fontWeight: 600,
                      color: C.ink,
                      opacity: p,
                      transform: `translateX(${(1 - p) * -30}px)`,
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    {m.name}
                    {m.warning ? (
                      <span style={{ fontSize: 26, color: C.accentDeep }}>*</span>
                    ) : null}
                  </div>
                  <Meter value={m.speed} delay={d + 4} size="sm" />
                  <Meter value={m.smarts} delay={d + 8} size="sm" />
                  <Meter value={m.cost} delay={d + 12} size="sm" color={C.muted} />
                </React.Fragment>
              );
            })}
          </div>
          <div
            style={{
              marginTop: 26,
              fontFamily: sans,
              fontSize: 28,
              color: C.muted,
              opacity: ease(frame, 128, 142),
            }}
          >
            Barras comparativas, não medições · * acesso restrito a organizações verificadas
          </div>
        </div>

        <HandNote
          size={72}
          style={{
            marginTop: 46,
            alignSelf: "center",
            opacity: noteP,
            transform: `rotate(-2deg) translateY(${(1 - noteP) * 20}px)`,
          }}
        >
          {note}
        </HandNote>
        {children}
      </AbsoluteFill>
    </Paper>
  );
};

export const Outro: React.FC<{ headline: string; top?: React.ReactNode }> = ({ headline, top }) => {
  const frame = useCurrentFrame();
  const t = usePop(4);
  const s = usePop(30);
  const h1 = usePop(40);
  const h2 = usePop(52);
  const fadeOut = interpolate(frame, [130, 150], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <Paper glow={0.6}>
      <BoilFilter id="boil" />
      <AbsoluteFill
        style={{
          padding: "200px 80px 120px",
          alignItems: "center",
          opacity: fadeOut,
        }}
      >
        <div style={{ transform: `scale(${0.9 + t * 0.1})`, opacity: t }}>
          {top ?? <Ladder current={6} />}
        </div>
        <Serif
          size={104}
          style={{
            textAlign: "center",
            marginTop: 70,
            opacity: t,
            transform: `translateY(${(1 - t) * 40}px)`,
          }}
        >
          {headline}
        </Serif>

        <HandNote
          size={110}
          style={{
            marginTop: 110,
            opacity: s,
            transform: `rotate(-4deg) scale(${0.7 + s * 0.3})`,
          }}
        >
          Siga
        </HandNote>
        <div style={{ marginTop: 30, textAlign: "center" }}>
          <Serif
            size={112}
            style={{
              opacity: h1,
              transform: `translateY(${(1 - h1) * 40}px)`,
            }}
          >
            @alex.jsz
          </Serif>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Scribble delay={48} width={520} />
          </div>
          <Serif
            size={60}
            style={{
              marginTop: 18,
              color: C.muted,
              opacity: h2,
            }}
          >
            e
          </Serif>
          <Serif
            size={112}
            style={{
              marginTop: 14,
              color: C.accentDeep,
              opacity: h2,
              transform: `translateY(${(1 - h2) * 40}px)`,
            }}
          >
            @claude.usp
          </Serif>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Scribble delay={60} width={600} />
          </div>
        </div>
        <div style={{ position: "absolute", right: 90, bottom: 180 }}>
          <Doodle kind="star" delay={64} size={150} />
        </div>
      </AbsoluteFill>
    </Paper>
  );
};
