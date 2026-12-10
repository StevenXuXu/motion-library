import {Composition, registerRoot} from 'remotion';
import {ReconstructFilm} from './ReconstructFilm';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './timeline';

const Root = () => (
  <Composition
    id="Reconstruct"
    component={ReconstructFilm}
    fps={FPS}
    durationInFrames={TOTAL_FRAMES}
    width={WIDTH}
    height={HEIGHT}
    defaultProps={{bgm: true}}
  />
);

registerRoot(Root);
