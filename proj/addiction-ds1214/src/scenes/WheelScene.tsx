import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, clamp01, mixHex} from '../lib';

const SCHEMES: Array<{
  rays: [string, string];
  big: [string, string, string];
  mid: [string, string];
  core: [string, string];
  pills: [string, string];
  hub: string;
}> = [
  {
    rays: ['#0A9DB2', '#F2CB36'],
    big: ['#FF8A8F', '#FFD24A', '#B27BE8'],
    mid: ['#1A9E6C', '#7FE06A'],
    core: ['#0AA0BC', '#0B7A4C'],
    pills: ['#FFB2D2', '#FFF5E8'],
    hub: '#2BB673',
  },
  {
    rays: ['#FF4D3A', '#A06BF0'],
    big: ['#FF6A55', '#FFB0D0', '#201929'],
    mid: ['#FFC93A', '#FF6A55'],
    core: ['#FFB970', '#FFE9C9'],
    pills: ['#FFB0D8', '#FFFFFF'],
    hub: '#FFC93A',
  },
  {
    rays: ['#F3D83A', '#FF4D9C'],
    big: ['#FF4D9C', '#FFD400', '#5DD7B0'],
    mid: ['#FFD400', '#FF4D9C'],
    core: ['#1CC6D8', '#0A7A8C'],
    pills: ['#FF9AC8', '#FFFFFF'],
    hub: '#0BA6C4',
  },
  {
    rays: ['#12B6D0', '#F2CB36'],
    big: ['#FF3A1F', '#1B1B1B', '#FFD24A'],
    mid: ['#FFC93A', '#16B2D0'],
    core: ['#FFD68A', '#FF9D4D'],
    pills: ['#FF8FC8', '#FFF7E8'],
    hub: '#FF4D3A',
  },
  {
    rays: ['#FF6A00', '#00A6C8'],
    big: ['#FF5A8A', '#F2E33C', '#B27BE8'],
    mid: ['#FFC73A', '#FF5A8A'],
    core: ['#25C6DA', '#0A8A5C'],
    pills: ['#FFB8D8', '#FFFFFF'],
    hub: '#FFC93A',
  },
  {
    rays: ['#B27BE8', '#FFB13A'],
    big: ['#FFD24A', '#FF4D9C', '#1CC6D8'],
    mid: ['#FF8A8F', '#FFE9A8'],
    core: ['#0B7A4C', '#25C6DA'],
    pills: ['#FFF1F1', '#FFC0DE'],
    hub: '#FF4D9C',
  },
];

const paletteAt = (t: number) => {
  const raw = Math.floor((t - 38.92) * 3.6);
  const i = ((raw % SCHEMES.length) + SCHEMES.length) % SCHEMES.length;
  return SCHEMES[i];
};

const Wedge: React.FC<{
  count: number;
  r0: number;
  r1: number;
  colors: string[];
  stroke?: string;
}> = ({count, r0, r1, colors, stroke = '#141414'}) => {
  const step = 360 / count;
  return (
    <g stroke={stroke} strokeWidth={3} strokeLinejoin="round">
      {Array.from({length: count}).map((_, i) => {
        const a0 = (i * step * Math.PI) / 180;
        const a1 = ((i + 1) * step * Math.PI) / 180;
        const p = (r: number, a: number) => `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
        return (
          <path
            key={i}
            d={`M ${p(r0, a0)} L ${p(r1, a0)} L ${p(r1, a1)} L ${p(r0, a1)} Z`}
            fill={colors[i % colors.length]}
          />
        );
      })}
    </g>
  );
};

export const WheelScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 38.92 + frame / FPS;
  const tt = t - 38.92;
  const pal = paletteAt(t);

  const zoom = 1.0 + 0.05 * Math.sin(tt * 3.2) + 0.03 * clamp01(tt / 2);
  const bigRot = tt * 64;
  const midRot = -tt * 92 + 20;
  const coreRot = tt * 140;
  const raysRot = tt * 16;
  const pulse = 1 + 0.015 * Math.sin(tt * 11);

  return (
    <AbsoluteFill style={{backgroundColor: pal.rays[0], overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <g transform={`translate(960 540) rotate(${raysRot}) scale(${zoom})`}>
          {/* background rays */}
          <Wedge count={28} r0={0} r1={2400} colors={pal.rays} />

          {/* round backdrop */}
          <circle r={640} fill={pal.big[2]} stroke="#141414" strokeWidth={4} />

          {/* big wheel */}
          <g transform={`rotate(${bigRot})`}>
            <circle r={600} fill={pal.big[1]} stroke="#141414" strokeWidth={4} />
            <Wedge count={20} r0={300} r1={600} colors={pal.big} stroke="#141414" />
            {/* radial pills */}
            {Array.from({length: 7}).map((_, i) => {
              const a = (i / 7) * Math.PI * 2;
              const r = 350 + (i % 3) * 80;
              return (
                <g key={i} transform={`translate(${Math.cos(a) * r} ${Math.sin(a) * r}) rotate(${(a * 180) / Math.PI + 90})`}>
                  <rect x={-24} y={-160} width={48} height={320} rx={24} fill={i % 2 === 0 ? pal.pills[0] : pal.pills[1]} stroke="#141414" strokeWidth={2.5} />
                </g>
              );
            })}
          </g>

          {/* mid wheel */}
          <g transform={`rotate(${midRot})`}>
            <circle r={300} fill={pal.mid[0]} stroke="#141414" strokeWidth={4} />
            <Wedge count={14} r0={150} r1={300} colors={pal.mid} stroke="#141414" />
          </g>

          {/* core wheel */}
          <g transform={`rotate(${coreRot})`}>
            <circle r={160} fill={pal.core[0]} stroke="#141414" strokeWidth={4} />
            <Wedge count={10} r0={40} r1={160} colors={pal.core} stroke="#141414" />
          </g>

          {/* hub */}
          <circle r={46} fill={pal.hub} stroke="#141414" strokeWidth={4} />
          <circle r={22} fill="#F8F5EA" stroke="#141414" strokeWidth={3} />
          <circle cx={Math.cos(tt * 5) * 8} cy={Math.sin(tt * 5) * 8} r={8} fill="#141414" />
        </g>

        {/* floating petals / dots */}
        {Array.from({length: 10}).map((_, i) => {
          const a = tt * (0.8 + (i % 3) * 0.3) + (i * Math.PI * 2) / 10;
          const r = 680 + (i % 4) * 90;
          return (
            <circle
              key={i}
              cx={960 + Math.cos(a) * r}
              cy={540 + Math.sin(a) * r * 0.8}
              r={10 + (i % 3) * 6}
              fill={pal.pills[i % 2]}
              opacity={0.8}
            />
          );
        })}
        <circle cx={960} cy={540} r={640} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.1 * pulse} />
      </svg>
    </AbsoluteFill>
  );
};
