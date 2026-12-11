import {Composition, registerRoot} from 'remotion';
import {CompareHorizontalFilm, CompareVerticalFilm} from './CompareFilm';
import {ReconstructFilm} from './ReconstructFilm';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './timeline';

const Root = () => (
  <>
    <Composition
      id="Reconstruct"
      component={ReconstructFilm}
      fps={FPS}
      durationInFrames={TOTAL_FRAMES}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{bgm: true}}
    />
    <Composition
      id="CompareHorizontal"
      component={CompareHorizontalFilm}
      fps={FPS}
      durationInFrames={TOTAL_FRAMES}
      width={1920}
      height={1080}
    />
    <Composition
      id="CompareVertical"
      component={CompareVerticalFilm}
      fps={FPS}
      durationInFrames={TOTAL_FRAMES}
      width={1080}
      height={1920}
    />
  </>
);

registerRoot(Root);
