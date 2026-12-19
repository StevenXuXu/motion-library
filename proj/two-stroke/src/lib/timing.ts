export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const ACTS = {
  act1Duck: {from: 0, duration: 165},
  act2Dragonfly: {from: 165, duration: 165},
  act3Pigeon: {from: 330, duration: 165},
  act4Fish: {from: 495, duration: 165},
  act5Bison: {from: 660, duration: 180},
  act6Title: {from: 840, duration: 120},
} as const;

export const TOTAL_FRAMES = 960;

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const progressInRange = (
  frame: number,
  start: number,
  end: number,
): number => {
  if (end <= start) return frame >= end ? 1 : 0;
  return clamp01((frame - start) / (end - start));
};

export const easeInOutCubic = (t: number): number => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

export const easeOutCubic = (t: number): number => {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
};

export const easeOutExpo = (t: number): number => {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
};

export const easeInOutQuart = (t: number): number => {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
};

export const easeOutBack = (t: number, overshoot = 1.4): number => {
  const x = clamp01(t);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
};
