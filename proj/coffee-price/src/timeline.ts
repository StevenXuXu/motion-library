export const FPS = 30;
export const TOTAL_FRAMES = 720;

// Measured from media/bgm-sleepy-cat.mp3 (see analysis/beat_data.json)
export const SOURCE_BEAT0 = 0.13176;
export const BEAT_INT = 0.888586;

// Output audio offset measured on rendered mp4 (music-beat-sync §5b)
export const OUTPUT_AUDIO_OFFSET_SEC = 0;

export const beatT = (n: number) =>
  SOURCE_BEAT0 + OUTPUT_AUDIO_OFFSET_SEC + n * BEAT_INT;

export const beatF = (n: number) => Math.round(beatT(n) * FPS);

// All scene cuts land on even-numbered kick beats (67.5 BPM boom-bap lo-fi)
export const SHOTS = {
  opening: {from: 0, to: beatF(4)},
  frontPage: {from: beatF(4), to: beatF(8)},
  shipping: {from: beatF(8), to: beatF(14)},
  costChart: {from: beatF(14), to: beatF(20)},
  receipt: {from: beatF(20), to: TOTAL_FRAMES},
} as const;

export const shotDuration = (shot: {from: number; to: number}) => shot.to - shot.from;
export const localBeat = (shot: {from: number}, n: number) => beatF(n) - shot.from;
