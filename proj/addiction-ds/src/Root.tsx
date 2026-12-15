import {Composition} from 'remotion';
import {AddictionDS} from './AddictionDS';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './lib/timing';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="AddictionDS"
      component={AddictionDS}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
