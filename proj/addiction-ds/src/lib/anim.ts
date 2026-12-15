import {Easing, interpolate, random} from 'remotion';

export const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);
export const easeIn = Easing.bezier(0.7, 0, 0.84, 0);
export const softSpring = Easing.spring({damping: 18, stiffness: 120, mass: 0.8});
export const snappySpring = Easing.spring({damping: 11, stiffness: 190, mass: 0.7});

export const prog = (
  frame: number,
  start: number,
  end: number,
  easing: (t: number) => number = easeOut,
) => interpolate(frame, [start, end], [0, 1], {...clamp, easing});

export const range = (
  frame: number,
  input: [number, number],
  output: [number, number],
  easing: (t: number) => number = easeOut,
) => interpolate(frame, input, output, {...clamp, easing});

/** Deterministic random in [-1, 1] range. */
export const jitter = (seed: number | string) => random(seed) * 2 - 1;

export const wobble = (frame: number, speed: number, phase: number) =>
  Math.sin(frame * speed + phase);

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const pad = (value: number, length = 2) => String(value).padStart(length, '0');
