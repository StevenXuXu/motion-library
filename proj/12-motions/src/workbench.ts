import {Scene, TwelveMotions} from './film';
import {BGM, FPS, HEIGHT, SFX, SHOTS, TITLE, TOTAL, WIDTH} from './timeline';
import {C} from './visual';

export const WORKBENCH = {
  name: TITLE,
  fps: FPS,
  width: WIDTH,
  height: HEIGHT,
  total: TOTAL,
  background: C.bg,
  original: TwelveMotions,
  shots: SHOTS.map((shot) => ({
    ...shot,
    label: shot.zh,
    component: Scene,
    props: {id: shot.id},
    cardId: shot.id,
  })),
  captions: [],
  transitions: [],
  sfx: SFX,
  bgm: [BGM],
};
