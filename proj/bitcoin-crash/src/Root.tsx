import React from 'react';
import {Composition, Still} from 'remotion';
import {BitcoinCrash} from './BitcoinCrash';
import {
  BitcoinCrashCoverLandscape,
  BitcoinCrashCoverPortrait,
} from './Cover';
import {BitcoinCrashPortrait} from './portrait/BitcoinCrashPortrait';
import {FPS, TOTAL} from './timeline';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="BitcoinCrash"
      component={BitcoinCrash}
      durationInFrames={TOTAL}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{bgm: true}}
    />
    <Composition
      id="BitcoinCrashPortrait"
      component={BitcoinCrashPortrait}
      durationInFrames={TOTAL}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{bgm: true}}
    />
    <Still
      id="BitcoinCrashCoverLandscape"
      component={BitcoinCrashCoverLandscape}
      width={1920}
      height={1080}
    />
    <Still
      id="BitcoinCrashCoverPortrait"
      component={BitcoinCrashCoverPortrait}
      width={1080}
      height={1920}
    />
  </>
);
