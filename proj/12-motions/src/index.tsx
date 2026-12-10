import {Composition, registerRoot} from 'remotion';
import {TwelveMotions} from './film';
import {FPS, HEIGHT, TOTAL, WIDTH} from './timeline';

const Root = () => <Composition id="TwelveMotions" component={TwelveMotions}
  fps={FPS} durationInFrames={TOTAL} width={WIDTH} height={HEIGHT} defaultProps={{bgm: true}} />;

registerRoot(Root);
