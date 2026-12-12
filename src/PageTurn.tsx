import React from "react";
import { AbsoluteFill } from "remotion";
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";

/* Página de caderno virando: a cena que sai gira pela lombada esquerda,
   com sombra; a que entra aparece por baixo, saindo da penumbra. */
const PageTurnComponent: React.FC<
  TransitionPresentationComponentProps<Record<string, never>>
> = ({ children, presentationDirection, presentationProgress: p }) => {
  if (presentationDirection === "exiting") {
    const angle = -p * 105;
    const shade = Math.sin(Math.min(1, p * 1.2) * Math.PI * 0.5);
    return (
      <AbsoluteFill style={{ zIndex: 2, perspective: 2600, perspectiveOrigin: "0% 50%" }}>
        <AbsoluteFill
          style={{
            transformOrigin: "0% 50%",
            transform: `rotateY(${angle}deg)`,
            backfaceVisibility: "hidden",
            boxShadow: `${20 + p * 60}px 0 ${40 + p * 60}px rgba(40,25,15,${0.35 * shade})`,
          }}
        >
          {children}
          {/* curvatura do papel: escurece perto da borda que vira */}
          <AbsoluteFill
            style={{
              background: `linear-gradient(90deg, rgba(40,25,15,${0.05 * shade}) 0%, rgba(40,25,15,${0.28 * shade}) 85%, rgba(255,255,255,${0.15 * shade}) 100%)`,
            }}
          />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  // A cena que entra fica visível só à direita da borda projetada da página que vira
  // (o z-index não atravessa os containers das Sequences).
  const th = (p * 105 * Math.PI) / 180;
  const W = 1080;
  const edge = th >= Math.PI / 2 ? 0 : (W * Math.cos(th) * 2600) / (2600 - W * Math.sin(th));
  return (
    <AbsoluteFill style={{ zIndex: 1, clipPath: `inset(0 0 0 ${Math.max(0, edge - 2)}px)` }}>
      {children}
      <AbsoluteFill
        style={{
          background: `linear-gradient(90deg, rgba(40,25,15,${0.35 * (1 - p)}) 0%, rgba(40,25,15,${0.12 * (1 - p)}) 60%)`,
        }}
      />
    </AbsoluteFill>
  );
};

export const pageTurn = (): TransitionPresentation<Record<string, never>> => ({
  component: PageTurnComponent,
  props: {},
});
