import {Easing, interpolate} from 'remotion';

export const FPS = 24;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const FIRST_PASS = 8;
export const PASS_FRAMES = 194;
export const SECOND_PASS = FIRST_PASS + PASS_FRAMES;
export const CREDITS_START = SECOND_PASS + PASS_FRAMES;
export const TOTAL_FRAMES = 441;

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
