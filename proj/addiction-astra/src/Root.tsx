import {Composition} from 'remotion';
import {AddictionAstra} from './AddictionAstra';
import {
  COMPARE_DURATION_FRAMES,
  COMPARE_FPS,
  CompareHorizontalFilm,
  CompareVerticalFilm,
} from './CompareFilm';

export const Root = () => (
  <>
    <Composition
      id="AddictionAstra"
      component={AddictionAstra}
      width={1920}
      height={1080}
      durationInFrames={1403}
      fps={24000 / 1001}
    />
    <Composition
      id="CompareHorizontal"
      component={CompareHorizontalFilm}
      width={1920}
      height={1080}
      durationInFrames={COMPARE_DURATION_FRAMES}
      fps={COMPARE_FPS}
    />
    <Composition
      id="CompareVertical"
      component={CompareVerticalFilm}
      width={1080}
      height={1920}
      durationInFrames={COMPARE_DURATION_FRAMES}
      fps={COMPARE_FPS}
    />
  </>
);
