import {Composition, registerRoot} from 'remotion';
import {BaitBall} from './video';

const Root = () => (
  <Composition
    id="BaitBall"
    component={BaitBall}
    width={1920}
    height={1080}
    fps={30}
    durationInFrames={1020}
    defaultProps={{particleCount: 6000, seed: 2026, trailLength: 1, sound: true}}
  />
);

registerRoot(Root);
