import {interpolate} from 'remotion';

export const WIDTH = 1920;
export const HEIGHT = 1080;
export const FPS = 24000 / 1001;
export const TOTAL_FRAMES = 1403;

/** Convert seconds to a (rounded) frame index. */
export const sec = (s: number) => Math.round(s * FPS);

export const clamp = (v: number, min = 0, max = 1) =>
  Math.max(min, Math.min(max, v));
export const clamp01 = (v: number) => clamp(v, 0, 1);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Clamped interpolation driven by seconds. */
export const tween = (
  t: number,
  t0: number,
  t1: number,
  v0: number,
  v1: number,
  easing: (x: number) => number = (x) => x,
) => {
  if (t1 === t0) return t >= t1 ? v1 : v0;
  return lerp(v0, v1, easing(clamp01((t - t0) / (t1 - t0))));
};

export const easeInCubic = (x: number) => x * x * x;
export const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const easeOutQuint = (x: number) => 1 - Math.pow(1 - x, 5);
export const easeInQuad = (x: number) => x * x;
export const easeOutQuad = (x: number) => 1 - (1 - x) * (1 - x);
export const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const easeOutElastic = (x: number) => {
  if (x === 0 || x === 1) return x;
  return Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
};

/** Deterministic pseudo-random in [0, 1) from an integer seed. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

/** Deterministic pseudo-random in range. */
export const randRange = (seed: number, min: number, max: number) =>
  min + rand(seed) * (max - min);

/** Color helpers */
export const hexToRgb = (hex: string) => {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
};
export const mixHex = (a: string, b: string, t: number) => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const p = (i: number) => Math.round(lerp(A[i], B[i], clamp01(t)));
  return `#${p(0).toString(16).padStart(2, '0')}${p(1)
    .toString(16)
    .padStart(2, '0')}${p(2).toString(16).padStart(2, '0')}`;
};

/**
 * Pick a value from a keyframed list of [time, value] pairs.
 */
export const keyframe = <T,>(
  t: number,
  keys: Array<[number, T]>,
  tween: (a: T, b: T, p: number) => T = (a, _b, p) => (p < 1 ? a : _b),
): T => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t >= t0 && t <= t1) {
      const p = (t - t0) / (t1 - t0 || 1);
      return tween(v0, v1, p);
    }
  }
  return keys[keys.length - 1][1];
};

/** Palette used across the whole piece. */
export const C = {
  greenBg: '#008848',
  greenBgDeep: '#00703C',
  cream: '#F1F0E3',
  ink: '#141414',
  inkGreen: '#0B2B1E',
  orange: '#FF5400',
  hotOrange: '#FF6A00',
  yellow: '#FFE000',
  pink: '#FCA4C8',
  hotPink: '#FF38B9',
  blue: '#009FCA',
  cyan: '#3CD6F4',
  lime: '#C8EE38',
  purple: '#9D79F0',
  white: '#F7F5EA',
  red: '#FF4B3E',
  mint: '#66D8A8',
};

/** Shared SVG defs id prefix helper */
let idCounter = 0;
export const uid = (prefix: string) => `${prefix}-${idCounter++}`;

export {interpolate};
