import React from 'react';
import {Composition} from 'remotion';
import {Addiction1214} from './Addiction1214';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './lib';

export const Root: React.FC = () => {
  return (
    <Composition
      id="Addiction"
      component={Addiction1214}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
