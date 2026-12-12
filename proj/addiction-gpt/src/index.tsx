import {Composition, registerRoot} from 'remotion';
import {Addiction, addSoundtrack} from './Addiction';

const Root = () => (
  <Composition
    id="AddictionGpt"
    component={Addiction}
    width={1920}
    height={1080}
    fps={24000 / 1001}
    durationInFrames={1405}
    defaultProps={{soundtrack: true}}
    calculateMetadata={addSoundtrack}
  />
);

registerRoot(Root);
