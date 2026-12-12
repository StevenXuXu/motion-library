import {Composition} from 'remotion';
import {AddictionAstra} from './AddictionAstra';

export const Root = () => (
  <Composition
    id="AddictionAstra"
    component={AddictionAstra}
    width={1920}
    height={1080}
    durationInFrames={1403}
    fps={24000 / 1001}
  />
);
