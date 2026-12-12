import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
  random,
} from "remotion";
import { C, hand, Level, sans, serif } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const ease = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

export const usePop = (delay: number, damping = 14) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, mass: 0.7 } });
};

/* Filtro de "tremido" de traço desenhado à mão (boil a cada 4 frames). */
export const BoilFilter: React.FC<{ id: string; scale?: number }> = ({
  id,
  scale = 2.6,
}) => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 4) % 4;
  return (
    <svg width={0} height={0} style={{ position: "absolute" }}>
      <filter id={id}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.035"
          numOctaves={2}
          seed={seed}
        />
        <feDisplacementMap in="SourceGraphic" scale={scale} />
      </filter>
    </svg>
  );
};

/* Fundo de papel com manchas suaves que respiram. */
export type Light = "none" | "morning" | "day" | "afternoon" | "sunset" | "night";

const LIGHTS: Record<Light, { under?: string; over?: string; lamp?: string }> = {
  none: {},
  morning: {
    under: "radial-gradient(ellipse at 0% 0%, rgba(255,214,150,0.55) 0%, rgba(255,214,150,0) 60%)",
  },
  day: {
    under: "radial-gradient(ellipse at 50% 0%, rgba(255,250,235,0.7) 0%, rgba(255,250,235,0) 55%)",
  },
  afternoon: {
    under: "radial-gradient(ellipse at 100% 0%, rgba(255,196,140,0.45) 0%, rgba(255,196,140,0) 60%)",
  },
  sunset: {
    under: "radial-gradient(ellipse at 100% 10%, rgba(236,130,80,0.45) 0%, rgba(236,130,80,0) 65%)",
    over: "linear-gradient(180deg, rgba(240,160,110,0.10) 0%, rgba(200,110,90,0.14) 100%)",
  },
  night: {
    over: "linear-gradient(180deg, rgba(70,62,110,0.26) 0%, rgba(40,36,70,0.30) 100%)",
    lamp: "radial-gradient(ellipse at 50% 45%, rgba(255,196,130,0.30) 0%, rgba(255,196,130,0) 55%)",
  },
};

/* Grão de papel estático + vinheta, por cima de tudo. */
const PaperGrain: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.18 }}>
      <filter id="grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} seed={3} />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncA type="table" tableValues="0 0.9" />
        </feComponentTransfer>
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(60,40,25,0.22) 100%)",
      }}
    />
  </AbsoluteFill>
);

export const Paper: React.FC<{ glow?: number; light?: Light; children?: React.ReactNode }> = ({
  glow = 0,
  light = "none",
  children,
}) => {
  const L = LIGHTS[light];
  const frame = useCurrentFrame();
  const t = frame / 30;
  return (
    <AbsoluteFill style={{ backgroundColor: C.paper, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          left: -300 + Math.sin(t * 0.5) * 40,
          top: -260 + Math.cos(t * 0.4) * 40,
          background: `radial-gradient(circle, ${C.accentSoft} 0%, rgba(242,212,196,0) 65%)`,
          opacity: 0.7 + glow * 0.3,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1000,
          height: 1000,
          borderRadius: "50%",
          right: -420 + Math.cos(t * 0.45) * 50,
          bottom: -380 + Math.sin(t * 0.35) * 50,
          background: `radial-gradient(circle, ${C.paperDeep} 0%, rgba(234,226,211,0) 70%)`,
        }}
      />
      {glow > 0 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse at 50% 22%, rgba(217,119,87,${0.22 * glow}) 0%, rgba(217,119,87,0) 60%)`,
          }}
        />
      ) : null}
      {L.under ? <div style={{ position: "absolute", inset: 0, background: L.under }} /> : null}
      {children}
      {L.over ? (
        <div style={{ position: "absolute", inset: 0, background: L.over, mixBlendMode: "multiply", pointerEvents: "none" }} />
      ) : null}
      {L.lamp ? (
        <div style={{ position: "absolute", inset: 0, background: L.lamp, mixBlendMode: "screen", pointerEvents: "none" }} />
      ) : null}
      <PaperGrain />
    </AbsoluteFill>
  );
};

/* Rabiscos desenhados à mão, um por modelo. viewBox 0 0 200 200 */
const DOODLES: Record<string, string[]> = {
  bolt: [
    "M118 18 L62 108 L102 106 L80 182 L146 84 L104 86 L126 20 Z",
    "M22 62 L52 60",
    "M12 94 L44 93",
    "M24 126 L50 125",
  ],
  code: [
    "M68 58 L30 100 L68 142",
    "M132 58 L170 100 L132 142",
    "M114 44 L86 156",
  ],
  target: [
    "M100 32 C140 30 170 62 168 102 C166 142 136 170 98 168 C58 166 30 136 32 98 C34 60 64 34 100 32",
    "M100 62 C122 62 138 78 138 100 C138 122 120 138 100 138 C78 138 62 120 62 100 C62 80 80 62 100 62",
    "M100 90 C106 90 110 94 110 100 C110 106 106 110 100 110 C94 110 90 106 90 100 C90 94 94 90 100 90",
    "M186 14 L104 96",
    "M156 14 L186 14 L186 44",
  ],
  mountain: [
    "M10 176 L78 66 L108 112 L134 80 L192 176 Z",
    "M60 96 L78 104 L92 90",
    "M134 80 L134 26",
    "M134 26 L168 40 L134 54",
    "M18 52 C18 40 34 36 40 44 C46 32 66 34 66 48 C76 48 78 60 68 62 L24 62 C14 62 12 54 18 52",
  ],
  star: [
    "M100 18 L121 74 L180 76 L133 111 L150 168 L100 134 L50 168 L67 111 L20 76 L79 74 Z",
    "M168 20 L168 44 M156 32 L180 32",
    "M30 140 L30 160 M20 150 L40 150",
    "M176 150 L176 166 M168 158 L184 158",
  ],
  mail: ["M30 55 L170 55 L170 150 L30 150 Z", "M30 58 L100 112 L170 58"],
  receipt: [
    "M55 25 L145 25 L145 175 L130 165 L115 175 L100 165 L85 175 L70 165 L55 175 Z",
    "M75 60 L125 60",
    "M75 90 L125 90",
    "M75 120 L110 120",
  ],
  chart: ["M45 150 L45 110 L75 110 L75 150 Z", "M90 150 L90 75 L120 75 L120 150", "M135 150 L135 45 L165 45 L165 150", "M30 162 L180 162"],
  checklist: ["M40 40 L80 40 L80 80 L40 80 Z", "M50 60 L60 70 L75 48", "M100 60 L165 60", "M40 120 L80 120 L80 160 L40 160 L40 120", "M100 140 L165 140"],
  boxes: ["M20 75 L80 75 L80 135 L20 135 Z", "M120 75 L180 75 L180 135 L120 135 L120 75", "M88 105 L112 105", "M100 93 L113 105 L100 117"],
  agents: [
    "M78 50 A22 22 0 1 0 122 50 A22 22 0 1 0 78 50 Z",
    "M100 72 L50 136",
    "M100 72 L150 136",
    "M100 72 L100 142",
    "M38 150 A12 12 0 1 0 62 150 A12 12 0 1 0 38 150",
    "M138 150 A12 12 0 1 0 162 150 A12 12 0 1 0 138 150",
    "M88 156 A12 12 0 1 0 112 156 A12 12 0 1 0 88 156",
  ],
  book: [
    "M100 45 L100 165 C80 150 50 150 30 158 L30 38 C50 30 80 30 100 45 Z",
    "M100 45 C120 30 150 30 170 38 L170 158 C150 150 120 150 100 165",
  ],
  flask: ["M88 30 L88 82 L45 165 L155 165 L112 82 L112 30 Z", "M76 30 L124 30", "M80 140 A6 6 0 1 0 92 140 A6 6 0 1 0 80 140", "M108 120 A5 5 0 1 0 118 120 A5 5 0 1 0 108 120"],
  server: ["M40 40 L160 40 L160 90 L40 90 Z", "M40 110 L160 110 L160 160 L40 160 L40 110", "M60 65 L66 65", "M60 135 L66 135", "M100 65 L140 65", "M100 135 L140 135"],
  shield: ["M100 25 L165 50 C165 110 140 150 100 175 C60 150 35 110 35 50 Z", "M72 100 L92 120 L130 78"],
};

/* Movimento sutil "diário vivo" de cada traço, depois de desenhado. */
const idle = (kind: string, i: number, t: number, live: number): string => {
  if (live <= 0) return "";
  const k = live;
  switch (kind) {
    case "bolt": {
      if (i === 0) {
        const flick = 1 + k * (0.035 * Math.sin(t / 3) + (Math.floor(t / 9) % 7 === 0 ? 0.05 : 0));
        return `translate(100 100) scale(${flick}) rotate(${k * 2 * Math.sin(t / 7)}) translate(-100 -100)`;
      }
      const dx = k * (-8 * ((((t * 0.9 + i * 9) % 24) / 24) - 0.5) * 2);
      return `translate(${dx} 0)`;
    }
    case "code": {
      if (i === 0) return `translate(${-k * 5 * (0.5 + 0.5 * Math.sin(t / 8))} 0)`;
      if (i === 1) return `translate(${k * 5 * (0.5 + 0.5 * Math.sin(t / 8))} 0)`;
      return `rotate(${k * 5 * Math.sin(t / 11)} 100 100)`;
    }
    case "target": {
      if (i <= 2) {
        const sc = 1 + k * 0.035 * Math.sin(t / 8 - i * 0.9);
        return `translate(100 100) scale(${sc}) translate(-100 -100)`;
      }
      const ph = t % 70;
      const wob = k * 5 * Math.exp(-ph / 12) * Math.sin(ph * 1.3);
      return `rotate(${wob} 104 96)`;
    }
    case "mountain": {
      if (i === 3) {
        const sk = k * 12 * Math.sin(t / 5);
        return `translate(134 40) skewY(${sk}) scale(${1 + 0.06 * k * Math.sin(t / 5 + 1)} 1) translate(-134 -40)`;
      }
      if (i === 4) return `translate(${k * 14 * Math.sin(t / 25)} ${k * 2 * Math.sin(t / 9)})`;
      return "";
    }
    case "star": {
      if (i === 0) {
        const sc = 1 + k * 0.05 * Math.sin(t / 6);
        return `translate(100 96) rotate(${k * 6 * Math.sin(t / 18)}) scale(${sc}) translate(-100 -96)`;
      }
      const c = [[168, 32], [30, 150], [176, 158]][i - 1];
      const tw = 1 + k * 0.35 * Math.sin(t / 5 + i * 2);
      return `translate(${c[0]} ${c[1]}) rotate(${k * 20 * Math.sin(t / 10 + i)}) scale(${tw}) translate(${-c[0]} ${-c[1]})`;
    }
  }
  if (i === 0) return `translate(100 100) scale(${1 + k * 0.03 * Math.sin(t / 8)}) translate(-100 -100)`;
  return `translate(0 ${k * 2.5 * Math.sin(t / 9 + i)})`;
};

export const Doodle: React.FC<{
  kind: keyof typeof DOODLES;
  delay: number;
  size?: number;
  color?: string;
  fillColor?: string;
}> = ({ kind, delay, size = 240, color = C.ink, fillColor = C.accent }) => {
  // Stop-motion: o desenho só muda 12 vezes por segundo, como animação feita à mão.
  const raw = useCurrentFrame();
  const stepN = Math.floor((raw * 12) / 30);
  const frame = (stepN * 30) / 12;
  const paths = DOODLES[kind];
  const jr = (k: string) => random(`${kind}-${k}-${stepN}`) * 2 - 1;
  const pose = `translate(100 100) rotate(${jr("r") * 2.2}) scale(${1 + jr("s") * 0.025}) translate(${-100 + jr("x") * 2.5} ${-100 + jr("y") * 2.5})`;
  const fid = `stop-${kind}`;
  const fillIn = ease(frame, delay + 26, delay + 40);
  const drawEnd = delay + (paths.length - 1) * 6 + 24;
  const live = ease(frame, drawEnd - 4, drawEnd + 14);
  const t = frame - delay;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      style={{ overflow: "visible" }}
    >
      <defs>
        <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves={2} seed={stepN % 6} />
          <feDisplacementMap in="SourceGraphic" scale={4.5} />
        </filter>
      </defs>
      <g filter={`url(#${fid})`} transform={pose}>
      {paths.map((d, i) => {
        const start = delay + i * 6;
        const p = ease(frame, start, start + 24);
        const closed = d.trim().endsWith("Z");
        const isCloud = kind === "mountain" && i === 4;
        return (
          <g key={i} transform={idle(kind, i, t, live)}>
            <path
              d={d}
              pathLength={1}
              fill={i === 0 && closed ? fillColor : isCloud ? C.card : "none"}
              fillOpacity={i === 0 && closed ? fillIn * 0.9 : isCloud ? fillIn : 0}
              stroke={color}
              strokeWidth={isCloud ? 5 : 7}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={1}
              strokeDashoffset={1 - p}
              opacity={
                kind === "star" && i > 0
                  ? 0.55 + 0.45 * Math.abs(Math.sin(t / 7 + i)) * live + (1 - live) * 0.45
                  : 1
              }
            />
          </g>
        );
      })}
      </g>
    </svg>
  );
};

/* Sublinhado à mão */
export const Scribble: React.FC<{
  delay: number;
  width: number;
  color?: string;
  stroke?: number;
}> = ({ delay, width, color = C.accent, stroke = 8 }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, delay, delay + 18);
  return (
    <svg
      width={width}
      height={30}
      viewBox={`0 0 ${width} 30`}
      style={{ filter: "url(#boil)", display: "block", overflow: "visible" }}
    >
      <path
        d={`M6 18 C ${width * 0.3} 6, ${width * 0.6} 26, ${width - 6} 12`}
        pathLength={1}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
    </svg>
  );
};

/* Medidor de 5 segmentos */
export const Meter: React.FC<{
  value: Level;
  delay: number;
  size?: "lg" | "sm";
  color?: string;
  step?: number;
}> = ({ value, delay, size = "lg", color = C.accent, step = 3 }) => {
  const frame = useCurrentFrame();
  const segW = size === "lg" ? 74 : 34;
  const segH = size === "lg" ? 26 : 18;
  return (
    <div style={{ display: "flex", gap: size === "lg" ? 10 : 6 }}>
      {[1, 2, 3, 4, 5].map((i) => {
        const on = i <= value;
        const p = ease(frame, delay + i * step, delay + i * step + 10);
        return (
          <div
            key={i}
            style={{
              width: segW,
              height: segH,
              borderRadius: segH / 2,
              background: C.line,
              overflow: "hidden",
            }}
          >
            {on ? (
              <div
                style={{
                  width: `${p * 100}%`,
                  height: "100%",
                  background: color,
                  borderRadius: segH / 2,
                }}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

/* Escada de poder: 5 degraus, o atual acende. */
export const Ladder: React.FC<{ current: number; delay?: number }> = ({
  current,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const names = ["Haiku", "Sonnet", "Opus", "Fable", "Mythos"];
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        gap: 14,
        height: 170,
      }}
    >
      {names.map((n, i) => {
        const step = i + 1;
        const h = 40 + i * 28;
        const appear = ease(frame, delay + i * 3, delay + i * 3 + 14);
        const active = step === current;
        const past = step < current;
        const glow = active ? ease(frame, delay + 14, delay + 28) : 0;
        return (
          <div
            key={n}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
              opacity: appear,
              transform: `translateY(${(1 - appear) * 20}px)`,
            }}
          >
            <div
              style={{
                fontFamily: sans,
                fontSize: 26,
                fontWeight: active ? 600 : 500,
                color: active ? C.accentDeep : C.muted,
              }}
            >
              {n}
            </div>
            <div
              style={{
                width: 150,
                height: h,
                borderRadius: 14,
                background: active
                  ? C.accent
                  : past
                    ? C.accentSoft
                    : C.paperDeep,
                border: `3px solid ${active ? C.accentDeep : C.line}`,
                transform: `scale(${1 + glow * 0.04})`,
                boxShadow: active
                  ? `0 10px 30px rgba(217,119,87,${0.35 * glow})`
                  : "none",
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

/* Pequeno pontinho de "digitando" */
export const Typing: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", gap: 10, padding: "8px 4px" }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            width: 16,
            height: 16,
            borderRadius: 8,
            background: C.muted,
            opacity: 0.35 + 0.65 * Math.max(0, Math.sin((frame - i * 4) / 4)),
          }}
        />
      ))}
    </div>
  );
};

export const Check: React.FC<{ p: number }> = ({ p }) => (
  <svg width={40} height={40} viewBox="0 0 40 40">
    <circle cx={20} cy={20} r={18} fill={C.accent} opacity={p} />
    <path
      d="M11 21 L18 27 L29 14"
      pathLength={1}
      fill="none"
      stroke={C.card}
      strokeWidth={4.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={1}
      strokeDashoffset={1 - p}
    />
  </svg>
);

export const HandNote: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, size = 72, color = C.accentDeep, style }) => (
  <div
    style={{
      fontFamily: hand,
      fontWeight: 700,
      fontSize: size,
      color,
      lineHeight: 1,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Serif: React.FC<{
  children: React.ReactNode;
  size: number;
  style?: React.CSSProperties;
}> = ({ children, size, style }) => (
  <div
    style={{
      fontFamily: serif,
      fontWeight: 600,
      fontSize: size,
      color: C.ink,
      letterSpacing: -size * 0.02,
      lineHeight: 1.02,
      ...style,
    }}
  >
    {children}
  </div>
);
