import {Composition, registerRoot} from 'remotion';
import {CircleGpt} from './CircleGpt';

const Root = () => (
  <Composition id="CircleGpt" component={CircleGpt} width={1920} height={1080}
    fps={30} durationInFrames={1708} />
);

registerRoot(Root);
