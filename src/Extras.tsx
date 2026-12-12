import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { BoilFilter, Doodle, ease, Paper, Scribble, Serif, usePop } from "./components";
import { C, MODELS, sans, hand } from "./theme";

/* Gancho de ~2s: pergunta direta, palavra a palavra. */
export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const words = ["Você", "usa", "o", "Claude"];
  const certo = usePop(16, 10);
  const shake = frame > 20 && frame < 32 ? Math.sin(frame * 2.4) * 4 * (1 - (frame - 20) / 12) : 0;
  return (
    <Paper light="none">
      <BoilFilter id="boil" />
      <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0 34px" }}>
          {words.map((w, i) => {
            const p = ease(frame, i * 3, i * 3 + 9);
            return (
              <Serif key={w} size={150} style={{ opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
                {w}
              </Serif>
            );
          })}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 20, marginTop: 6 }}>
          <div>
            <Serif
              size={210}
              style={{
                color: C.accentDeep,
                fontStyle: "italic",
                opacity: certo,
                transform: `scale(${0.6 + certo * 0.4}) rotate(${shake}deg)`,
                transformOrigin: "20% 80%",
              }}
            >
              certo?
            </Serif>
            <Scribble delay={24} width={560} stroke={10} />
          </div>
        </div>
        <div
          style={{
            marginTop: 60,
            fontFamily: hand,
            fontSize: 64,
            color: C.muted,
            opacity: ease(frame, 30, 40),
            transform: `rotate(-2deg)`,
          }}
        >
          (são 5, e cada um tem sua hora)
        </div>
      </AbsoluteFill>
    </Paper>
  );
};

const WHEN: Record<string, string> = {
  haiku: "tarefas rápidas, em volume",
  sonnet: "sites, apps e o dia a dia",
  opus: "projetos complexos",
  fable: "criações ambiciosas",
  mythos: "missões sensíveis · só verificadas",
};

const DOODLE: Record<string, "bolt" | "code" | "target" | "mountain" | "star"> = {
  haiku: "bolt",
  sonnet: "code",
  opus: "target",
  fable: "mountain",
  mythos: "star",
};

/* Resumo em escada: os 5 sobem degrau a degrau, cada um com "quando usar". */
export const Recap: React.FC<{ focus?: string; note?: string }> = ({ focus, note }) => {
  const frame = useCurrentFrame();
  const head = usePop(2);
  const out = focus ? 1 : interpolate(frame, [128, 140], [1, 0.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fm = focus ? MODELS.find((x) => x.id === focus) : undefined;
    return (
    <Paper light="none">
      <BoilFilter id="boil" />
      <AbsoluteFill style={{ padding: "150px 70px 0", opacity: out }}>
        <div style={{ opacity: head, transform: `translateY(${(1 - head) * 40}px)` }}>
          <div style={{ fontFamily: sans, fontSize: 42, color: C.muted, fontWeight: 500 }}>
            {fm ? `Onde o ${fm.name} fica` : "Resumindo"}
          </div>
          {fm ? (
            <Serif size={96} style={{ marginTop: 10 }}>
              {note}
            </Serif>
          ) : (
            <Serif size={104} style={{ marginTop: 10 }}>
              Quando usar <span style={{ color: C.accentDeep }}>cada um</span>
            </Serif>
          )}
        </div>
        {/* escada: Mythos no topo, Haiku embaixo */}
        <div style={{ position: "relative", marginTop: 70, height: 1260 }}>
          {MODELS.map((m, i) => {
            const d = focus ? 6 + i * 8 : 12 + i * 14;
            const isFocus = focus === m.id;
            const dim = focus && !isFocus ? 0.32 : 1;
            const hl = isFocus ? ease(frame, 50, 62) : 0;
            const p = ease(frame, d, d + 16) * dim;
            const pop = usePopAt(frame, d);
            const row = 4 - i;
            const top = row * 240;
            const left = 100 + i * 30;
            const rare = m.step >= 4;
            const legendary = m.id === "mythos";
            return (
              <div
                key={m.id}
                style={{
                  position: "absolute",
                  top,
                  left,
                  width: 720,
                  height: 210,
                  opacity: p,
                  transform: `translateY(${(1 - ease(frame, d, d + 16)) * 120}px) scale(${0.9 + pop * 0.1 + hl * 0.07}) rotate(${-hl * 1.5}deg)`,
                  zIndex: isFocus ? 2 : 1,
                  outline: isFocus ? `${hl * 8}px solid ${C.accent}` : undefined,
                  outlineOffset: 6,
                  background: legendary ? C.ink : C.card,
                  color: legendary ? C.card : C.ink,
                  border: `4px solid ${rare ? C.accent : C.line}`,
                  borderRadius: 34,
                  boxShadow: "0 16px 40px rgba(60,40,20,0.14)",
                  display: "flex",
                  alignItems: "center",
                  gap: 26,
                  padding: "0 34px",
                }}
              >
                <div style={{ width: 130, height: 130, flexShrink: 0 }}>
                  <Doodle kind={DOODLE[m.id]} delay={d} size={130} color={legendary ? C.card : C.ink} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
                    <Serif size={74} style={{ color: legendary ? C.card : C.ink }}>
                      {m.name}
                    </Serif>

                  </div>
                  <div style={{ fontFamily: sans, fontSize: 36, marginTop: 6, color: legendary ? C.accentSoft : C.muted }}>
                    {WHEN[m.id]}
                  </div>
                </div>
              </div>
            );
          })}
          {/* seta à mão subindo pela escada */}
          <svg
            width={200}
            height={1100}
            viewBox="0 0 200 1100"
            style={{ position: "absolute", left: 0, top: 40, filter: "url(#boil)", overflow: "visible" }}
          >
            <path
              d="M60 1060 C 20 800, 80 520, 40 260 S 50 80, 60 20"
              pathLength={1}
              fill="none"
              stroke={C.accent}
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={1}
              strokeDashoffset={1 - ease(frame, 20, 90)}
            />
            <path
              d="M30 62 L60 18 L90 62"
              fill="none"
              stroke={C.accent}
              strokeWidth={8}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={ease(frame, 88, 94)}
            />
            <text
              x={-10}
              y={1120}
              fontFamily="Caveat, cursive"
              fontSize={46}
              fill={C.accentDeep}
              opacity={ease(frame, 30, 44)}
              transform="rotate(-6 0 1090)"
            >
              mais potência
            </text>
          </svg>
        </div>
      </AbsoluteFill>
    </Paper>
  );
};

// usePop não pode ir dentro de map: cálculo equivalente sem hook.
const usePopAt = (frame: number, delay: number) => {
  const t = Math.max(0, frame - delay);
  return 1 - Math.exp(-t / 5) * Math.cos(t / 3);
};
