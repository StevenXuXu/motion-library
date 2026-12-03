import {Composition, Still} from 'remotion';
import {WashingtonHistoryCover} from './Cover';
import {WashingtonHistory} from './WashingtonHistory';

export const RemotionRoot = () => (
  <>
  <Composition
    id="WashingtonHistory"
    component={WashingtonHistory}
    durationInFrames={1920}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={{narration: true, bgm: true}}
  />
  <Composition
    id="WashingtonHistoryPortrait"
    component={WashingtonHistory}
    durationInFrames={1920}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={{narration: true, bgm: true}}
  />
  <Still
    id="WashingtonHistoryCover"
    component={WashingtonHistoryCover}
    width={1920}
    height={1080}
  />
  </>
);
