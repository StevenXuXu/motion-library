import type {ReactNode} from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

export const ink = '#08060b';
export const paper = '#efeee1';
export const orange = '#ff5700';
export const teal = '#009ec1';
export const green = '#008848';
export const pink = '#ff9ec7';
export const yellow = '#ffca00';
export const lime = '#d9e600';
export const purple = '#913fec';

export const useSeconds = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps;
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const ramp = (time: number, start: number, end: number) => clamp((time - start) / (end - start));
export const ease = (time: number, start: number, end: number) => Easing.inOut(Easing.cubic)(ramp(time, start, end));
export const motion = (time: number, times: number[], values: number[]) =>
  interpolate(time, times, values, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const random = (seed: number) => {
  const value = Math.sin(seed * 137.631 + 59.23) * 21556.384;
  return value - Math.floor(value);
};

export function Stage({children, background = ink}: {children?: ReactNode; background?: string}) {
  return (
    <svg viewBox="0 0 480 270" width="100%" height="100%" style={{display: 'block', overflow: 'hidden', background}}>
      <defs>
        <linearGradient id="message" x2="0" y2="1">
          <stop offset=".28" stopColor="#25c0c8" /><stop offset="1" stopColor="#cae728" />
        </linearGradient>
        <linearGradient id="fiery" x1=".3" x2=".65" y2="1">
          <stop stopColor="#ff3c00" /><stop offset=".46" stopColor="#ff6500" /><stop offset="1" stopColor="#ffca2f" />
        </linearGradient>
        <linearGradient id="purplePink" x2="1" y2=".45">
          <stop stopColor="#8e32ef" /><stop offset="1" stopColor="#df81ee" />
        </linearGradient>
        <linearGradient id="peach" x2=".7" y2="1">
          <stop stopColor="#ffb1de" /><stop offset="1" stopColor="#ff493f" />
        </linearGradient>
        <linearGradient id="mint" x2=".6" y2="1">
          <stop stopColor="#12bf64" /><stop offset="1" stopColor="#24bbba" />
        </linearGradient>
        <linearGradient id="bluePurple" x2=".6" y2="1">
          <stop stopColor="#c25eaf" /><stop offset="1" stopColor="#0079ff" />
        </linearGradient>
        <linearGradient id="sun" x2=".3" y2="1">
          <stop stopColor="#ffd525" /><stop offset="1" stopColor="#ff8507" />
        </linearGradient>
        <linearGradient id="capsule" x2="1" y2=".28">
          <stop stopColor="#ff40bd" /><stop offset="1" stopColor="#fff2fa" />
        </linearGradient>
        <radialGradient id="fuchsia" cx=".22" cy=".10" r="1">
          <stop stopColor="#ffa6bf" /><stop offset=".62" stopColor="#ff6bc7" /><stop offset="1" stopColor="#ff00de" />
        </radialGradient>
        <radialGradient id="blueGlow">
          <stop offset=".33" stopColor="#0046ff" /><stop offset=".7" stopColor="#0032ab" /><stop offset="1" stopColor="#0024a3" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="purpleGlow">
          <stop stopColor="#ff99f4" /><stop offset=".35" stopColor="#c151d2" /><stop offset=".7" stopColor="#68146f" stopOpacity=".65" /><stop offset="1" stopColor="#120322" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="orangeBall" cx=".38" cy=".21" r=".8">
          <stop offset=".3" stopColor="#ff5a00" /><stop offset=".73" stopColor="#c53905" /><stop offset="1" stopColor="#120511" />
        </radialGradient>
      </defs>
      {children}
    </svg>
  );
}

export function Star({x = 0, y = 0, radius, points = 8, inner = 0.38, fill = paper, rotate = 0, stroke = 'none'}: {
  x?: number; y?: number; radius: number; points?: number; inner?: number; fill?: string; rotate?: number; stroke?: string;
}) {
  const vertices = Array.from({length: points * 2}, (_, index) => {
    const angle = index * Math.PI / points - Math.PI / 2;
    const r = index % 2 ? radius * inner : radius;
    return `${Math.cos(angle) * r},${Math.sin(angle) * r}`;
  });
  return <polygon points={vertices.join(' ')} transform={`translate(${x} ${y}) rotate(${rotate})`} fill={fill} stroke={stroke} strokeWidth={0.55} />;
}

export function Heart({fill = '#fb3027', stroke = '#932033'}: {fill?: string; stroke?: string}) {
  return <path d="M0 10C-4 6-14 0-12-6C-11-11-4-13 0-7C4-13 11-11 12-6C14 0 4 7 0 10Z" fill={fill} stroke={stroke} strokeWidth=".6" />;
}

export function Envelope({fill = '#f5e686', width = 104, height = 33}: {fill?: string; width?: number; height?: number}) {
  return (
    <g stroke={ink} strokeWidth=".55">
      <rect width={width} height={height} fill={fill} />
      <path d={`M0 0L${width / 2} ${height * .62}L${width} 0`} fill="none" />
    </g>
  );
}

export function Face({large = false}: {large?: boolean}) {
  return (
    <g>
      <path d="M-32-15C-39 0-27 21-4 24C19 26 35 17 35 1C34-12 20-24-3-23C-16-25-27-24-32-15Z" fill="url(#orangeBall)" />
      <g fill="none" stroke={paper} strokeWidth={large ? 3.6 : 3}>
        <rect x="-29" y="-12" width="27" height="11" rx="5" />
        <rect x="3" y="-12" width="27" height="11" rx="5" />
      </g>
      <rect x="-26" y="4" width="15" height="4" rx="2" fill={ink} />
      <path d="M0-23C-5-34 4-44 12-31L23-29L10-20Z" fill={lime} stroke={ink} strokeWidth=".9" />
    </g>
  );
}

export function Dots({fill = paper}: {fill?: string}) {
  return <g fill={fill} stroke={ink} strokeWidth=".5"><circle cx="-8" r="3" /><circle r="3" /><circle cx="8" r="3" /></g>;
}
