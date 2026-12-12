import React from "react";
import { AbsoluteFill } from "remotion";
import { BoilFilter, Doodle, HandNote, Paper, Scribble, Serif } from "./components";
import { CardFan } from "./CardScene";
import { C, sans } from "./theme";

export const Thumbnail: React.FC = () => (
  <Paper glow={0.8}>
    <BoilFilter id="boil" />
    <AbsoluteFill style={{ padding: "200px 80px 120px", alignItems: "center" }}>
      <div style={{ fontFamily: sans, fontSize: 48, fontWeight: 500, color: C.muted }}>
        Um dia numa startup
      </div>
      <Serif size={170} style={{ textAlign: "center", marginTop: 30 }}>
        Qual Claude
      </Serif>
      <Serif size={170} style={{ textAlign: "center", color: C.accentDeep }}>
        usar?
      </Serif>
      <Scribble delay={-100} width={520} stroke={10} />
      <div style={{ marginTop: 230, transform: "scale(1.3)" }}>
        <CardFan faceUp delay={-100} w={170} />
      </div>
      <HandNote size={84} style={{ marginTop: 170, transform: "rotate(-3deg)" }}>
        5 modelos em 1 minuto
      </HandNote>
      <div style={{ position: "absolute", right: 90, top: 120 }}>
        <Doodle kind="star" delay={-100} size={150} />
      </div>
      <div style={{ position: "absolute", left: 90, top: 140 }}>
        <Doodle kind="bolt" delay={-100} size={120} />
      </div>
    </AbsoluteFill>
  </Paper>
);
