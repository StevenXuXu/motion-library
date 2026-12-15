export const WIDTH = 1920;
export const HEIGHT = 1080;
export const FPS = 24;

/** 58.583s — matches the reference's 1403 frames at 23.976fps. */
export const TOTAL_FRAMES = 1406;

export const seconds = (value: number) => Math.round(value * FPS);

/** Cue sheet, in seconds, measured from the reference film. */
export const CUES = {
  feed: 0,
  fan: 5.76,
  phone: 6.5,
  bathroom: 8.24,
  darkRoom: 14.58,
  beam: 17.2,
  fall: 19.45,
  bedCard: 20.86,
  wipe: 23.25,
  kaleido: 23.82,
  candyA: 28.7,
  candyB: 31.66,
  hole: 33.78,
  blueVortex: 35.36,
  ribbons: 37.12,
  flower: 38.9,
  hallucination: 40.58,
  phoneDrop: 43.2,
  room: 45.8,
  hand: 52.82,
  ending: 56.84,
} as const;
