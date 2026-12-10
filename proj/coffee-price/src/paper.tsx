import type {ReactNode} from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';

export const ink = '#211f1b';
export const orange = '#df591d';
export const serif = '"Songti SC", "Noto Serif CJK SC", "SimSun", Georgia, serif';
export const sans = '"PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", Arial, sans-serif';
export const mono = '"IBM Plex Mono", "Courier New", monospace';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const reveal = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});

export const Paper = ({children, shade = '#eae6db'}: {
  children: ReactNode;
  shade?: string;
}) => (
  <AbsoluteFill style={{overflow: 'hidden', backgroundColor: shade, color: ink, fontFamily: sans}}>
    <AbsoluteFill style={{
      backgroundImage: 'radial-gradient(ellipse at 44% 33%, rgba(255,253,244,.65), transparent 67%), radial-gradient(ellipse at 0 100%, #9d876325, transparent 52%)',
    }} />
    {children}
  </AbsoluteFill>
);

export const PaperGrain = () => (
  <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'multiply', opacity: 0.14}}>
    <svg width="100%" height="100%" aria-hidden="true">
      <filter id="paper-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" seed="29" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#paper-grain)" />
    </svg>
  </AbsoluteFill>
);
