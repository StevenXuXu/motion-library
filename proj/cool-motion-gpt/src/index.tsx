import {Composition, registerRoot} from 'remotion';
import {Reconstruct} from './Reconstruct';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './timeline';

const Root = () => (
  <Composition
    id="ReconstructGpt"
    component={Reconstruct}
    fps={FPS}
    durationInFrames={TOTAL_FRAMES}
    width={WIDTH}
    height={HEIGHT}
  />
);

registerRoot(Root);
