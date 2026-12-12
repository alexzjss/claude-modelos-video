import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, springTiming, linearTiming } from "@remotion/transitions";
import { Easing } from "remotion";
import { pageTurn } from "./PageTurn";
import { Hook, Recap } from "./Extras";
import { fade } from "@remotion/transitions/fade";
import { Intro, Outro } from "./IntroOutro";
import { Task } from "./ModelScene";
import { CardScene, CardFan } from "./CardScene";
import { DUR, MODELS } from "./theme";

const SCENE_DUR = [DUR.haiku, DUR.sonnet, DUR.opus, DUR.fable, DUR.mythos];
const T = DUR.transition;
export const TOTAL =
  DUR.hook + DUR.intro + SCENE_DUR.reduce((a, b) => a + b, 0) + DUR.recap + DUR.outro - 8 * T;

const tr = (i: number) => (
  <TransitionSeries.Transition
    key={`t${i}`}
    presentation={pageTurn()}
    timing={linearTiming({ durationInFrames: T, easing: Easing.inOut(Easing.cubic) })}
  />
);

export const TASKS: Task[] = [
  { time: "08h", task: "50 documentos pra resumir e traduzir" },
  { time: "10h", task: "O site novo da empresa" },
  { time: "14h", task: "Um jogo para o lançamento" },
  { time: "17h", task: "Um mundo 3D interativo" },
  { time: "23h", task: "Uma revisão de segurança crítica" },
];

export const StoryMix: React.FC = () => (
  <AbsoluteFill>
    <Audio name="Trilha" src={staticFile("trilha.wav")} />
    <TransitionSeries>
      <TransitionSeries.Sequence name="Gancho" durationInFrames={DUR.hook}>
        <Hook />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={springTiming({ durationInFrames: T, config: { damping: 200 } })} />
      <TransitionSeries.Sequence name="Abertura" durationInFrames={DUR.intro}>
        <Intro kicker="Um dia numa startup" line1="5 tarefas." line2="5 Claudes." note="">
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 70 }}>
            <CardFan delay={128} w={150} />
          </div>
        </Intro>
      </TransitionSeries.Sequence>
      {MODELS.map((m, i) => (
        <React.Fragment key={m.id}>
          {tr(i)}
          <TransitionSeries.Sequence name={m.name} durationInFrames={SCENE_DUR[i]}>
            <CardScene m={m} task={TASKS[i]} />
          </TransitionSeries.Sequence>
        </React.Fragment>
      ))}
      {tr(5)}
      <TransitionSeries.Sequence name="Resumo" durationInFrames={DUR.recap}>
        <Recap />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={fade()} timing={springTiming({ durationInFrames: T, config: { damping: 200 } })} />
      <TransitionSeries.Sequence name="Final" durationInFrames={DUR.outro}>
        <Outro headline="Cada tarefa tem seu Claude." top={<CardFan faceUp w={170} />} />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  </AbsoluteFill>
);
