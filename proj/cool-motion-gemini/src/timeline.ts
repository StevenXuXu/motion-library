import {Easing, interpolate} from 'remotion';

export const FPS = 24;
export const WIDTH = 1920;
export const HEIGHT = 1080;

/**
 * Exact frame-matched timeline for "Reconstruct" (BV1P84y1274j).
 * Total: 451 frames @ 24fps (18.79s)
 * Structure:
 *   0..7     : 8 frames pre-roll black
 *   8..201   : Pass 1 (194 frames, 10 shots)
 *   202..395 : Pass 2 (194 frames, identical 10-shot cycle)
 *   396..450 : Outro ("Reconstruct" credits, 55 frames)
 */
export const PREROLL = 8;
export const LOOP_LEN = 194;
export const PASS1_START = PREROLL; // 8
export const PASS2_START = PREROLL + LOOP_LEN; // 202
export const OUTRO_START = PREROLL + LOOP_LEN * 2; // 396
export const OUTRO_LEN = 55; // 396..450
export const TOTAL_FRAMES = OUTRO_START + OUTRO_LEN; // 451

export type ShotId =
  | 'disorderly'
  | 'grid'
  | 'endless'
  | 'interweave'
  | 'regularity'
  | 'scripts'
  | 'architectural'
  | 'crusher'
  | 'extension'
  | 'intertwine';

export interface LoopShot {
  id: ShotId;
  label: string;
  /** Start frame relative to the start of a 194-frame pass */
  from: number;
  /** Duration in frames */
  duration: number;
}

/**
 * Relative offsets inside each 194-frame pass (global = passStart + from):
 * Pass 1 starts at global frame 8:
 *   disorderly    : 0..19   (global 8..27)   — dark 0..8, inverted white 9..19
 *   grid          : 20..34  (global 28..42)  — black hit at 0, motion 1..14
 *   endless       : 35..47  (global 43..55)  — white curtain wipe -> flower + endless
 *   interweave    : 48..70  (global 56..78)  — mountain -> orbits + 交织 -> 3-panel grid
 *   regularity    : 68..84  (global 76..92)  — dark scalloped iris over interweave (68..70) -> mandala
 *   scripts       : 85..107 (global 93..115) — white blade wipe (85..87) -> scripts typography
 *   architectural : 108..118(global 116..126)— split flash (108) -> facade + spiky star -> invert flash (118)
 *   crusher       : 119..144(global 127..152)— square dark grid + shards + white side wings -> zoom punch (144)
 *   extension     : 145..161(global 153..169)— tilted 3D perspective grid + Extension -> intertwine
 *   intertwine    : 162..193(global 170..201)— sakura spirograph (162..172) -> dark matte 3D torus/discs (173..193)
 */
export const LOOP_SHOTS: LoopShot[] = [
  {id: 'disorderly', label: '01 Disorderly', from: 0, duration: 20},
  {id: 'grid', label: '02 Grid / Interlace', from: 20, duration: 15},
  {id: 'endless', label: '03 Endless / Hollow', from: 35, duration: 13},
  {id: 'interweave', label: '04 Consciousness / 交织', from: 48, duration: 23},
  {id: 'regularity', label: '05 Geometrical Regularity', from: 68, duration: 17},
  {id: 'scripts', label: '06 Scripts / Delay', from: 85, duration: 23},
  {id: 'architectural', label: '07 Architectural', from: 108, duration: 11},
  {id: 'crusher', label: '08 Crusher / Abstract', from: 119, duration: 26},
  {id: 'extension', label: '09 Extension / Grid', from: 145, duration: 17},
  {id: 'intertwine', label: '10 Intertwine / Orbit', from: 162, duration: 32},
];

export const FONTS = {
  sans: "'Helvetica Neue', 'Avenir Next', -apple-system, 'PingFang SC', sans-serif",
  condensed: "'Avenir Next Condensed', 'DIN Condensed', 'Arial Narrow', sans-serif",
  serif: "'Didot', 'Bodoni 72', 'Baskerville', 'Georgia', serif",
  serifCn: "'Songti SC', 'STSong', 'Noto Serif SC', 'Georgia', serif",
  mono: "'Menlo', 'Courier New', monospace",
  script: "'Snell Roundhand', 'Zapfino', 'Brush Script MT', cursive",
};

export const snapOut = Easing.bezier(0.16, 1, 0.3, 1);
export const expoOut = Easing.bezier(0.12, 0.92, 0.2, 1);
export const expoInOut = Easing.bezier(0.76, 0, 0.24, 1);
export const sharpOut = Easing.bezier(0.08, 0.96, 0.18, 1);

export const clamp = (
  value: number,
  input: readonly number[],
  output: readonly number[],
  easing?: (t: number) => number,
) =>
  interpolate(value, input, output, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });
