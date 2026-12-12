import React from "react";
import { interpolate } from "remotion";
import { ease } from "./components";
import { C, hand, sans } from "./theme";

/* Resultados animados de cada modelo (ilustrativos), mostrados no verso da carta.
   `f` é o frame local da carta; a animação começa em `s`. */

/* As animações internas foram desenhadas numa base (início 90, fim em BASE_END)
   e são esticadas para durar NEW_DUR frames a partir do início real. */
const BASE_S = 90;
const BASE_END: Record<string, number> = {
  haiku: 134,
  sonnet: 158,
  opus: 168,
  fable: 206,
  mythos: 208,
};
const NEW_START = 138;
const NEW_DUR: Record<string, number> = {
  haiku: 60,
  sonnet: 84,
  opus: 96,
  fable: 130,
  mythos: 130,
};
export const PREVIEW_END: Record<string, number> = Object.fromEntries(
  Object.entries(NEW_DUR).map(([k, d]) => [k, NEW_START + d]),
);
const END = BASE_END;

const STAGE_W = 768;
const STAGE_H = 720;
const clampOpt = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* Palco: desenha num tamanho nativo e escala para preencher a carta. */
const Stage: React.FC<{
  nw: number;
  nh: number;
  bg: string;
  border?: string;
  children: React.ReactNode;
}> = ({ nw, nh, bg, border = C.line, children }) => (
  <div
    style={{
      width: STAGE_W,
      height: STAGE_H,
      borderRadius: 32,
      overflow: "hidden",
      position: "relative",
      background: bg,
      border: `3px solid ${border}`,
      boxSizing: "border-box",
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: nw,
        height: nh,
        transform: `scale(${(STAGE_W - 6) / nw})`,
        transformOrigin: "0 0",
      }}
    >
      {children}
    </div>
  </div>
);

/* ---------------- HAIKU · documentos resumidos e traduzidos */
const Sheet: React.FC<{ x: number; y: number; r?: number; done?: boolean; o?: number }> = ({
  x,
  y,
  r = 0,
  done,
  o = 1,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: 140,
      height: 180,
      background: C.card,
      border: `3px solid ${done ? C.accent : C.ink}`,
      borderRadius: 12,
      transform: `rotate(${r}deg)`,
      opacity: o,
      padding: "22px 18px",
      boxSizing: "border-box",
    }}
  >
    {[0, 1, 2, 3, 4].map((i) => (
      <div
        key={i}
        style={{
          height: 9,
          borderRadius: 5,
          marginBottom: 15,
          width: done ? (i === 0 ? "90%" : i < 3 ? "60%" : "0%") : `${92 - i * 10}%`,
          background: done ? C.accentSoft : C.line,
        }}
      />
    ))}
  </div>
);

const Docs: React.FC<{ f: number; s: number }> = ({ f, s }) => {
  const p = ease(f, s, END.haiku);
  const count = Math.round(50 * p);
  const fly = (((f - s) % 6) + 6) % 6 / 6;
  const flying = f > s && p < 1;
  return (
    <Stage nw={600} nh={562} bg={C.paperDeep}>
      <div style={{ position: "absolute", left: 40, top: 40, fontFamily: sans, fontWeight: 600, fontSize: 26, color: C.muted }}>
        Originais
      </div>
      <div style={{ position: "absolute", right: 40, top: 40, fontFamily: sans, fontWeight: 600, fontSize: 26, color: C.accentDeep }}>
        Resumidos
      </div>
      {[0, 1, 2, 3].map((i) => (
        <Sheet key={i} x={40 + i * 6} y={110 - i * 6} r={-5 + i * 2} o={1 - p * 0.7} />
      ))}
      {flying ? (
        <Sheet x={40 + fly * 380} y={110 - Math.sin(fly * Math.PI) * 90} r={-8 + fly * 16} />
      ) : null}
      {[0, 1, 2, 3].map((i) => (
        <Sheet key={i} x={420 + i * 6} y={110 - i * 6} r={4 - i * 2} done o={Math.min(1, p * 4 - i * 0.7)} />
      ))}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 330,
          textAlign: "center",
          fontFamily: sans,
          fontWeight: 600,
          fontSize: 34,
          color: C.muted,
        }}
      >
        Português → Inglês
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 370,
          textAlign: "center",
          fontFamily: hand,
          fontWeight: 700,
          fontSize: 110,
          color: C.accentDeep,
          lineHeight: 1,
        }}
      >
        {count}/50
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 500, height: 18, borderRadius: 9, background: C.line }}>
        <div style={{ width: `${p * 100}%`, height: "100%", borderRadius: 9, background: C.accent }} />
      </div>
    </Stage>
  );
};

/* ---------------- SONNET · site completo sendo montado */
const Site: React.FC<{ f: number; s: number }> = ({ f, s }) => {
  const a = (k: number) => ease(f, s + k, s + k + 14);
  const pulse = 1 + 0.05 * Math.max(0, Math.sin((f - s) / 4));
  const typed = interpolate(f, [s + 44, s + 56], [0, 1], clampOpt);
  const typed2 = interpolate(f, [s + 52, s + 62], [0, 1], clampOpt);
  const sent = f > s + 64;
  const sun = (f - s) * 2;
  return (
    <Stage nw={548} nh={514} bg={C.card}>
      <div style={{ height: 40, background: C.paperDeep, display: "flex", alignItems: "center", gap: 8, padding: "0 16px" }}>
        {[C.accent, C.line, C.line].map((c, i) => (
          <div key={i} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />
        ))}
        <div style={{ marginLeft: 14, fontFamily: sans, fontSize: 18, color: C.muted, background: C.card, borderRadius: 10, padding: "2px 16px" }}>
          minhaempresa.com
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 22px", opacity: a(0) }}>
        <div style={{ width: 70, height: 16, borderRadius: 8, background: C.ink }} />
        <div style={{ display: "flex", gap: 14 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 46, height: 10, borderRadius: 5, background: C.line }} />
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 18, padding: "6px 22px" }}>
        <div style={{ flex: 1.1 }}>
          <div style={{ height: 26, width: "92%", borderRadius: 7, background: C.ink, opacity: a(4), transform: `translateX(${(1 - a(4)) * -40}px)` }} />
          <div style={{ height: 26, width: "64%", borderRadius: 7, background: C.accent, marginTop: 10, opacity: a(9), transform: `translateX(${(1 - a(9)) * -40}px)` }} />
          <div style={{ height: 10, width: "90%", borderRadius: 5, background: C.line, marginTop: 18, opacity: a(14) }} />
          <div style={{ height: 10, width: "72%", borderRadius: 5, background: C.line, marginTop: 9, opacity: a(16) }} />
          <div
            style={{
              marginTop: 18,
              width: 150,
              height: 44,
              borderRadius: 22,
              background: C.accent,
              opacity: a(20),
              transform: `scale(${(0.6 + a(20) * 0.4) * pulse})`,
              transformOrigin: "left center",
              color: C.card,
              fontFamily: sans,
              fontWeight: 600,
              fontSize: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            Começar
          </div>
        </div>
        <div
          style={{
            flex: 1,
            height: 190,
            borderRadius: 18,
            background: `linear-gradient(160deg, ${C.accentSoft}, ${C.accent})`,
            opacity: a(12),
            transform: `scale(${0.85 + a(12) * 0.15})`,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 40 + Math.sin(sun / 30) * 10,
              top: 30,
              width: 56,
              height: 56,
              borderRadius: 28,
              background: C.card,
              opacity: 0.85,
            }}
          />
          <div style={{ position: "absolute", left: -20, right: -20, bottom: -40, height: 110, borderRadius: "50%", background: C.accentDeep }} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 16, padding: "18px 22px" }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 66,
              borderRadius: 14,
              background: C.paper,
              border: `2px solid ${C.line}`,
              opacity: a(26 + i * 4),
              transform: `translateY(${(1 - a(26 + i * 4)) * 24}px)`,
              padding: 12,
              boxSizing: "border-box",
            }}
          >
            <div style={{ width: 22, height: 22, borderRadius: 11, background: C.accent }} />
            <div style={{ marginTop: 8, width: "70%", height: 8, borderRadius: 4, background: C.line }} />
          </div>
        ))}
      </div>
      <div
        style={{
          margin: "0 22px",
          background: C.paper,
          borderRadius: 16,
          padding: 14,
          display: "flex",
          gap: 12,
          alignItems: "center",
          opacity: a(38),
          transform: `translateY(${(1 - a(38)) * 24}px)`,
        }}
      >
        {[typed, typed2].map((t, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 40,
              background: C.card,
              border: `2px solid ${C.line}`,
              borderRadius: 10,
              padding: "0 10px",
              display: "flex",
              alignItems: "center",
            }}
          >
            <div style={{ height: 8, borderRadius: 4, background: C.muted, width: `${t * 80}%` }} />
          </div>
        ))}
        <div
          style={{
            width: 120,
            height: 40,
            borderRadius: 10,
            background: sent ? C.accent : C.ink,
            color: C.card,
            fontFamily: sans,
            fontSize: 18,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {sent ? "Enviado ✓" : "Enviar"}
        </div>
      </div>
    </Stage>
  );
};

/* ---------------- OPUS · fase de jogo de plataforma */
const PLATS = [
  { x: 20, y: 440, w: 140 },
  { x: 190, y: 350, w: 120 },
  { x: 340, y: 260, w: 110 },
  { x: 470, y: 360, w: 110 },
];

const Game: React.FC<{ f: number; s: number }> = ({ f, s }) => {
  const p = interpolate(f, [s + 8, END.opus - 8], [0, 3], clampOpt);
  const seg = Math.min(2, Math.floor(p));
  const local = p - seg;
  const a = PLATS[seg];
  const b = PLATS[seg + 1];
  const x0 = a.x + a.w / 2;
  const x1 = b.x + b.w / 2;
  const cx = x0 + (x1 - x0) * local;
  const cy = a.y + (b.y - a.y) * local - Math.sin(local * Math.PI) * 130;
  const level = Math.min(3, 1 + Math.floor(p));
  const appear = (i: number) => ease(f, s + i * 4, s + i * 4 + 12);
  const won = p >= 3;
  return (
    <Stage nw={600} nh={562} bg={`linear-gradient(${C.accentSoft}, ${C.paper})`}>
      {/* nuvens ao fundo (parallax) */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: ((80 + i * 220 - (f - s) * (0.6 + i * 0.2)) % 700 + 700) % 700 - 100,
            top: 90 + i * 50,
            width: 110,
            height: 36,
            borderRadius: 18,
            background: C.card,
            opacity: 0.8,
          }}
        />
      ))}
      <div style={{ position: "absolute", left: 20, top: 18, display: "flex", gap: 8 }}>
        {[1, 2, 3].map((n) => (
          <div
            key={n}
            style={{
              fontFamily: sans,
              fontWeight: 600,
              fontSize: 22,
              padding: "5px 14px",
              borderRadius: 12,
              background: n <= level ? C.accentDeep : C.card,
              color: n <= level ? C.card : C.muted,
            }}
          >
            Fase {n}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", right: 22, top: 14, fontFamily: hand, fontWeight: 700, fontSize: 44, color: C.accentDeep }}>
        ★ {Math.min(3, Math.floor(p + 0.1))}
      </div>
      {PLATS.map((pl, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: pl.x,
            top: pl.y + (1 - appear(i)) * 80,
            width: pl.w,
            height: 28,
            borderRadius: 10,
            background: C.ink,
            opacity: appear(i),
          }}
        />
      ))}
      {PLATS.slice(1).map((pl, i) => {
        const got = p > i + 0.9;
        const gp = got ? ease(f, s + 8 + (i + 0.9) * ((END.opus - 16 - s) / 3), s + 16 + (i + 0.9) * ((END.opus - 16 - s) / 3)) : 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: pl.x + pl.w / 2 - 17,
              top: pl.y - 100 - gp * 40,
              width: 34,
              height: 34,
              borderRadius: 17,
              border: `4px solid ${C.accentDeep}`,
              background: "#F2B49B",
              opacity: appear(i + 4) * (1 - gp),
            }}
          />
        );
      })}
      {/* bandeira de chegada */}
      <div style={{ position: "absolute", left: 560, top: 250, width: 6, height: 110, background: C.ink, opacity: appear(5) }} />
      <div
        style={{
          position: "absolute",
          left: 566,
          top: 252,
          width: 0,
          height: 0,
          borderTop: "18px solid transparent",
          borderBottom: "18px solid transparent",
          borderLeft: `30px solid ${C.accent}`,
          opacity: appear(5),
          transform: `skewY(${Math.sin((f - s) / 4) * 8}deg)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: cx - 26,
          top: cy - 58,
          width: 52,
          height: 58,
          borderRadius: 14,
          background: C.accent,
          border: `4px solid ${C.ink}`,
          opacity: ease(f, s + 4, s + 10),
          transform: `rotate(${seg < 3 && local > 0 && local < 1 ? Math.sin(local * Math.PI) * 14 : 0}deg)`,
        }}
      >
        <div style={{ position: "absolute", left: 11, top: 14, width: 9, height: 12, borderRadius: 5, background: C.ink }} />
        <div style={{ position: "absolute", left: 28, top: 14, width: 9, height: 12, borderRadius: 5, background: C.ink }} />
      </div>
      {won ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 160,
            textAlign: "center",
            fontFamily: hand,
            fontWeight: 700,
            fontSize: 76,
            color: C.accentDeep,
            transform: `rotate(-4deg) scale(${0.7 + 0.3 * ease(f, END.opus - 8, END.opus + 4)})`,
          }}
        >
          Fase completa!
        </div>
      ) : null}
    </Stage>
  );
};

/* ---------------- FABLE · mundo 3D (CSS 3D) girando enquanto é construído */
const Cube: React.FC<{ x: number; y: number; s: number; h: number; color: string; top: string }> = ({
  x,
  y,
  s,
  h,
  color,
  top,
}) => {
  const face = (t: string, w: number, hh: number, bg: string): React.CSSProperties => ({
    position: "absolute",
    width: w,
    height: hh,
    background: bg,
    transform: t,
    transformOrigin: "0 0",
    outline: "2px solid rgba(31,30,29,0.55)",
  });
  if (h <= 0.5) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transformStyle: "preserve-3d" }}>
      <div style={face(`rotateX(90deg)`, s, h, color)} />
      <div style={face(`translateY(${s}px) rotateX(90deg)`, s, h, color)} />
      <div style={face(`rotateY(-90deg)`, h, s, color)} />
      <div style={face(`translateX(${s}px) rotateY(-90deg)`, h, s, color)} />
      <div style={face(`translateZ(${h}px)`, s, s, top)} />
    </div>
  );
};

const WORLD: Array<[number, number, number, string]> = [
  [1, 1, 34, "rock"], [2, 1, 18, "grass"], [3, 1, 70, "tree"], [1, 2, 18, "grass"],
  [2, 2, 110, "tower"], [3, 2, 18, "grass"], [1, 3, 70, "tree"], [2, 3, 18, "grass"],
  [3, 3, 34, "rock"], [0, 2, 12, "grass"], [4, 2, 12, "grass"], [2, 0, 12, "grass"], [2, 4, 12, "grass"],
  [0, 1, 50, "tree"], [4, 3, 50, "tree"], [3, 0, 12, "grass"], [1, 4, 12, "grass"],
];

const World: React.FC<{ f: number; s: number }> = ({ f, s }) => {
  const rot = 30 + (f - s) * 0.9;
  const tile = 86;
  const hours = interpolate(f, [s, END.fable], [0, 4], clampOpt);
  const hh = Math.floor(hours);
  const mm = Math.floor((hours - hh) * 60);
  return (
    <Stage nw={768} nh={720} bg={`radial-gradient(circle at 50% 60%, #CFE3E0 0%, ${C.paperDeep} 75%)`}>
      <div style={{ position: "absolute", inset: 0, perspective: 1300 }}>
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "58%",
            width: 0,
            height: 0,
            transformStyle: "preserve-3d",
            transform: `rotateX(58deg) rotateZ(${rot}deg)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: -tile * 2.5 - 24,
              top: -tile * 2.5 - 24,
              width: tile * 5 + 48,
              height: tile * 5 + 48,
              borderRadius: 50,
              background: "#9CC7C2",
              outline: "3px solid rgba(31,30,29,0.4)",
            }}
          />
          {WORLD.map(([gx, gy, h, kind], i) => {
            const g = ease(f, s + 4 + i * 7, s + 18 + i * 7);
            const color =
              kind === "tower" ? C.accent : kind === "rock" ? "#B9AE9E" : kind === "tree" ? "#6E9B6A" : "#A9C98F";
            const top =
              kind === "tower" ? "#F2B49B" : kind === "rock" ? "#D6CCBC" : kind === "tree" ? "#8DBB85" : "#C3DDA8";
            const size = kind === "tree" ? tile * 0.5 : kind === "tower" ? tile * 0.7 : tile;
            const off = (tile - size) / 2;
            return (
              <Cube key={i} x={(gx - 2.5) * tile + off} y={(gy - 2.5) * tile + off} s={size} h={h * g} color={color} top={top} />
            );
          })}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 22,
          top: 20,
          fontFamily: sans,
          fontWeight: 600,
          fontSize: 28,
          color: C.card,
          background: C.accentDeep,
          padding: "6px 18px",
          borderRadius: 14,
        }}
      >
        trabalhando sozinho · {hh}h{String(mm).padStart(2, "0")}
      </div>
    </Stage>
  );
};

/* ---------------- MYTHOS · varredura de segurança encontrando falhas */
const NODES: Array<[number, number]> = [
  [70, 120], [200, 80], [330, 140], [460, 90], [550, 170],
  [110, 260], [250, 230], [390, 280], [520, 300],
  [80, 420], [220, 380], [360, 440], [500, 430],
];
const EDGES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [1, 6], [2, 7], [3, 7], [4, 8],
  [5, 9], [9, 10], [10, 11], [11, 12], [6, 10], [7, 11], [8, 12],
];
const FLAWS = [2, 6, 12];

const Scan: React.FC<{ f: number; s: number }> = ({ f, s }) => {
  const span = END.mythos - 20 - (s + 10);
  const sweep = interpolate(f, [s + 10, END.mythos - 20], [0, 620], clampOpt);
  const found = FLAWS.filter((i) => NODES[i][0] < sweep).length;
  return (
    <Stage nw={600} nh={562} bg={C.ink} border={C.ink}>
      <svg width={600} height={562} viewBox="0 0 600 562">
        <defs>
          <linearGradient id="scan" x1="0" x2="1">
            <stop offset="0" stopColor="#D97757" stopOpacity={0} />
            <stop offset="1" stopColor="#D97757" stopOpacity={0.35} />
          </linearGradient>
        </defs>
        {EDGES.map(([a, b], i) => (
          <line
            key={i}
            x1={NODES[a][0]}
            y1={NODES[a][1]}
            x2={NODES[b][0]}
            y2={NODES[b][1]}
            stroke="#5A544C"
            strokeWidth={3}
            opacity={ease(f, s + i, s + i + 10)}
          />
        ))}
        {NODES.map(([x, y], i) => {
          const hit = FLAWS.includes(i) && x < sweep;
          const tHit = s + 10 + (x / 620) * span;
          const ring = hit ? ease(f, tHit, tHit + 14) : 0;
          return (
            <g key={i} opacity={ease(f, s + i * 2, s + i * 2 + 10)}>
              <circle cx={x} cy={y} r={16} fill={hit ? C.accent : "#8A847A"} />
              {hit ? (
                <path
                  d={`M ${x - 34} ${y} C ${x - 34} ${y - 36}, ${x + 36} ${y - 34}, ${x + 34} ${y + 2} C ${x + 32} ${y + 34}, ${x - 30} ${y + 36}, ${x - 36} ${y - 6}`}
                  fill="none"
                  stroke="#F2B49B"
                  strokeWidth={5}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - ring}
                  style={{ filter: "url(#boil)" }}
                />
              ) : null}
            </g>
          );
        })}
        <rect x={sweep - 70} y={0} width={70} height={562} fill="url(#scan)" />
        <line x1={sweep} y1={0} x2={sweep} y2={562} stroke="#F2B49B" strokeWidth={3} opacity={sweep > 0 && sweep < 620 ? 1 : 0} />
      </svg>
      <div style={{ position: "absolute", right: 24, bottom: 14, fontFamily: hand, fontWeight: 700, fontSize: 60, color: "#F2B49B" }}>
        falhas: {found}
      </div>
    </Stage>
  );
};

export const Preview: React.FC<{ id: string; f: number; s: number }> = ({ id, f: realF, s: realS }) => {
  const p = ease(realF, realS - 8, realS + 12);
  const k = (BASE_END[id] - BASE_S) / NEW_DUR[id];
  const s = BASE_S;
  const f = BASE_S + (realF - realS) * k;
  const inner =
    id === "haiku" ? (
      <Docs f={f} s={s} />
    ) : id === "sonnet" ? (
      <Site f={f} s={s} />
    ) : id === "opus" ? (
      <Game f={f} s={s} />
    ) : id === "fable" ? (
      <World f={f} s={s} />
    ) : (
      <Scan f={f} s={s} />
    );
  return <div style={{ opacity: p, transform: `scale(${0.94 + 0.06 * p})` }}>{inner}</div>;
};
