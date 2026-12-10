import type {ReactNode} from 'react';
import {AbsoluteFill, Easing} from 'remotion';

/** Pure Obsidian + Glowing Vermilion + Crisp White palette */
export const C = {
  bg: '#121214',
  red: '#ef4423',
  redGlow: '#ff5a36',
  white: '#f4f4f2',
  muted: '#8c8c90',
  dim: '#3a3a40',
  cyan: '#32e6e2',
  magenta: '#ff3b7f',
};

export const sans = '"PingFang SC", "Noto Sans CJK SC", "Hiragino Sans GB", "Helvetica Neue", Arial, sans-serif';
export const display = '"SF Pro Display", "Helvetica Neue", "PingFang SC", Arial, sans-serif';
export const mono = '"SF Mono", "IBM Plex Mono", "Menlo", monospace';

export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const out = (t: number) => 1 - (1 - t) ** 3;
export const expoOut = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
export const quint = (t: number) => 1 - (1 - t) ** 5;
export const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const ease = Easing.bezier(0.65, 0, 0.35, 1);

export const ramp = (f: number, start: number, duration: number, curve = smooth) =>
  curve(clamp((f - start) / duration));

export const rand = (index: number) => {
  const n = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return n - Math.floor(n);
};

export const Void = ({children, bg = C.bg}: {children: ReactNode; bg?: string}) => (
  <AbsoluteFill
    style={{
      backgroundColor: bg,
      color: C.white,
      fontFamily: sans,
      overflow: 'hidden',
    }}
  >
    {children}
  </AbsoluteFill>
);

export const SvgStage = ({children}: {children: ReactNode}) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
    <defs>
      <filter id="red-glow" x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="14" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="soft-blur" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="24" />
      </filter>
    </defs>
    {children}
  </svg>
);

/** The iconic glowing vermilion red dot protagonist */
export const RedDot = ({
  x,
  y,
  r = 34,
  sx = 1,
  sy = 1,
  opacity = 1,
  glow = true,
}: {
  x: number;
  y: number;
  r?: number;
  sx?: number;
  sy?: number;
  opacity?: number;
  glow?: boolean;
}) => (
  <g
    transform={`translate(${x} ${y}) scale(${sx} ${sy})`}
    opacity={opacity}
    filter={glow ? 'url(#red-glow)' : undefined}
  >
    <circle r={r} fill={C.red} />
  </g>
);
