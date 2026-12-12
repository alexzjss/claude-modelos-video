import { Composition, Still } from "remotion";
import { Thumbnail } from "./Thumbnail";
import { StoryMix, TOTAL } from "./Videos";
import { CarouselSlide, Cut, CutCover, cutDuration } from "./Cuts";
import { MODELS } from "./theme";
import { TeamCover, TeamVideo, TEAM_TOTAL } from "./Team";
import { Bastidores, BastidoresCover, BastidoresCoverAB, BTS_TOTAL } from "./Bastidores";
import { FPS, H, W } from "./theme";

export const RemotionRoot: React.FC = () => (
  <>
    <Still id="Capa" component={Thumbnail} width={W} height={H} />
    <Composition id="RoteiroMix" component={StoryMix} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    <Still id="Capa-parte6" component={TeamCover} width={W} height={H} />
    <Still id="Capa-bastidores" component={BastidoresCover} width={W} height={H} />
    <Still id="Capa-bastidores-ab" component={BastidoresCoverAB} width={W} height={H} />
    <Composition id="Bastidores" component={Bastidores} durationInFrames={BTS_TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="Parte6" component={TeamVideo} durationInFrames={TEAM_TOTAL} fps={FPS} width={W} height={H} />
    {MODELS.map((m) => (
      <Composition
        key={m.id}
        id={`Corte-${m.id}`}
        component={Cut}
        defaultProps={{ id: m.id }}
        durationInFrames={cutDuration(m.id)}
        fps={FPS}
        width={W}
        height={H}
      />
    ))}
    {MODELS.map((m) => (
      <Still key={`capa-${m.id}`} id={`Capa-${m.id}`} component={CutCover} defaultProps={{ id: m.id }} width={W} height={H} />
    ))}
    {[0, 1, 2, 3, 4, 5, 6].map((n) => (
      <Composition key={n} id={`Carrossel-${n}`} component={CarouselSlide} defaultProps={{ slide: n }} durationInFrames={400} fps={FPS} width={1080} height={1350} />
    ))}
  </>
);
