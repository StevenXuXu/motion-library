export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const TITLE = '这12种动效，你一定见过';

const chapters = [
  {id: 'squash', duration: 72, zh: '挤压与拉伸', en: 'SQUASH & STRETCH', sound: 24},
  {id: 'stagger', duration: 72, zh: '交错', en: 'STAGGER', sound: 8},
  {id: 'easing', duration: 72, zh: '缓动', en: 'EASING', sound: 36},
  {id: 'liquid', duration: 72, zh: '液态融合', en: 'METABALL', sound: 28},
  {id: 'morph', duration: 66, zh: '形变', en: 'MORPH', sound: 24},
  {id: 'mask', duration: 72, zh: '遮罩揭示', en: 'MASK REVEAL', sound: 14},
  {id: 'blur', duration: 60, zh: '动态模糊', en: 'MOTION BLUR', sound: 14},
  {id: 'glitch', duration: 60, zh: '故障', en: 'GLITCH', sound: 6},
  {id: 'path', duration: 72, zh: '路径动画', en: 'PATH ANIMATION', sound: 16},
  {id: 'parallax', duration: 72, zh: '视差', en: 'PARALLAX', sound: 18},
  {id: 'flip', duration: 66, zh: '三维翻转', en: '3D FLIP', sound: 16},
  {id: 'particles', duration: 78, zh: '粒子', en: 'PARTICLES', sound: 38},
  {id: 'finale', duration: 126, zh: '动效', en: 'MOTION GRAPHICS', sound: 36},
] as const;

export type ShotId = (typeof chapters)[number]['id'];

let cursor = 0;
export const SHOTS = chapters.map((chapter) => {
  const from = cursor;
  cursor += chapter.duration;
  return {...chapter, from};
});

export const TOTAL = cursor;

export const SFX = SHOTS.map((shot) => ({
  from: shot.from + (shot.id === 'glitch' ? 0 : Math.max(0, shot.sound - 8)),
  duration: 54,
  src: `letter-audio/${shot.id}.wav`,
  volume: 0.78,
}));

export const BGM = {from: 0, duration: TOTAL, src: 'letter-audio/score.wav', volume: 0.78};
