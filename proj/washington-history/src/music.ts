import bgmEnvelope from './data/bgm-envelope.json';
import {clamp} from './geography';
import {FPS, LANDMARKS, SHOTS, TOTAL_FRAMES} from './timeline';

type BgmEnvelope = {
  fps: number;
  bpm: number;
  totalFrames: number;
  arrivalFrames: number[];
  outroPinFrames: number[];
  energy: number[];
  bass: number[];
  shimmer: number[];
  bands: number[][];
};

const env = bgmEnvelope as BgmEnvelope;

export const BGM_VOLUME = 0.88;
export const BGM_BPM = env.bpm;
export const BGM_BEAT_FRAMES = (FPS * 60) / env.bpm; // 30 frames = 1.0s at 60 BPM

// Measured output AAC encoder priming compensation (updated after post-render cross-correlation).
export const BGM_OUTPUT_OFFSET_FRAMES = 0;

export type MusicFrame = {
  energy: number;
  bass: number;
  shimmer: number;
  beatPulse: number;
  bands: [number, number, number, number, number];
  transitLift: number;
};

const sampleArray = (arr: number[], index: number) => {
  const i = Math.max(0, Math.min(arr.length - 1, Math.round(index)));
  return arr[i] ?? 0;
};

/**
 * Deterministic per-frame audio features derived from the rendered Washington chamber score.
 * Returns calm neutral values when BGM is disabled via inputProps.
 */
export const sampleMusic = (frame: number, enabled = true): MusicFrame => {
  if (!enabled) {
    return {
      energy: 0,
      bass: 0,
      shimmer: 0,
      beatPulse: 0,
      bands: [0, 0, 0, 0, 0],
      transitLift: 0,
    };
  }
  const f = Math.max(0, Math.min(TOTAL_FRAMES - 1, frame - BGM_OUTPUT_OFFSET_FRAMES));
  const energy = sampleArray(env.energy, f);
  const bass = sampleArray(env.bass, f);
  const shimmer = sampleArray(env.shimmer, f);
  const bands: [number, number, number, number, number] = [
    sampleArray(env.bands[0], f),
    sampleArray(env.bands[1], f),
    sampleArray(env.bands[2], f),
    sampleArray(env.bands[3], f),
    sampleArray(env.bands[4], f),
  ];

  // Smooth 60 BPM harmonic pulse weighted by actual instantaneous musical energy
  const phase = (f % BGM_BEAT_FRAMES) / BGM_BEAT_FRAMES;
  const rawBeat = Math.pow(0.5 + 0.5 * Math.cos(phase * Math.PI * 2), 2.2);
  const beatPulse = rawBeat * (0.25 + 0.75 * energy);

  // Camera transit swell factor (matches the 3s hops & 4s outro ascent where strings/harp bloom)
  let transitLift = 0;
  for (const l of LANDMARKS) {
    if (f >= l.from && f < l.from + 90) {
      const u = (f - l.from) / 90;
      transitLift = Math.sin(Math.PI * u) ** 2;
      break;
    }
  }
  if (f >= SHOTS.outro.from && f < SHOTS.outro.from + 120) {
    const u = (f - SHOTS.outro.from) / 120;
    transitLift = Math.sin(Math.PI * u) ** 2;
  }

  return {energy, bass, shimmer, beatPulse, bands, transitLift};
};

/**
 * Progress (0..1) of the brass acoustic resonance ripple emitted right on each landmark arrival downbeat.
 * Returns null outside the ripple window.
 */
export const arrivalRippleProgress = (
  frame: number,
  landmarkIndex: number,
  enabled = true,
  durationFrames = 56,
): number | null => {
  if (!enabled) return null;
  const hitFrame = env.arrivalFrames[landmarkIndex] ?? LANDMARKS[landmarkIndex].from + 90;
  const dt = frame - hitFrame;
  if (dt < 0 || dt > durationFrames) return null;
  return clamp(dt / durationFrames);
};

/**
 * Outro landmark tag reveal opacity & lift synced 1-to-1 to the 4 ascending harp/celesta resolution notes
 * at frames 1800, 1806, 1812, 1818 (60.0s, 60.2s, 60.4s, 60.6s).
 */
export const outroPinProgress = (
  frame: number,
  landmarkIndex: number,
  enabled = true,
) => {
  const start = enabled
    ? (env.outroPinFrames[landmarkIndex] ?? SHOTS.outro.from + 90 + landmarkIndex * 6)
    : SHOTS.outro.from + 90;
  const t = clamp((frame - start) / 26);
  // Smooth ease-out cubic
  return 1 - Math.pow(1 - t, 3);
};
