import {Composition} from 'remotion';

import {Story} from './Story';

export const RemotionRoot = () => (
  <>
    <Composition
      id="LiangJiecai"
      component={Story}
      durationInFrames={3600}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{bgm: true}}
    />
    <Composition
      id="LiangJiecaiLandscape"
      component={Story}
      durationInFrames={3600}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{bgm: true}}
    />
  </>
);
