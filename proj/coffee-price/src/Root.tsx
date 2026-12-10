import {Composition} from 'remotion';
import {CoffeePrice} from './CoffeePrice';
import {FPS, TOTAL_FRAMES} from './timeline';

export const RemotionRoot = () => (
  <Composition
    id="CoffeePrice"
    component={CoffeePrice}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={1920}
    height={1080}
    defaultProps={{bgm: true}}
  />
);
