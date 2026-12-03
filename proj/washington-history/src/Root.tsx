import {Composition} from 'remotion';
import {WashingtonHistory} from './WashingtonHistory';

export const RemotionRoot = () => (
  <Composition
    id="WashingtonHistory"
    component={WashingtonHistory}
    durationInFrames={1920}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={{narration: true}}
  />
);
