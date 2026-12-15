import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, clamp01, easeInOutCubic, lerp, mixHex, rand, tween} from '../lib';
import {Ball} from '../components/CollageBits';

const SCHEMES = [
  {bg: '#FF5A00', arms: ['#0C8E52', '#FFD24A', '#19B6D8', '#FF8A6A', '#B27BE8', '#F4E9C8'], blobs: ['#FF8FB8', '#19C6E8', '#FFD24A', '#8E6BF2', '#FF6A1F'], line: '#F7EED2'},
  {bg: '#00A6C8', arms: ['#FF5A1F', '#0A8850', '#FFD24A', '#F7EED2', '#B27BE8', '#FF8FB8'], blobs: ['#FF3A8E', '#FFD24A', '#23B68A', '#FF6A1F', '#B27BE8'], line: '#FFE3C4'},
  {bg: '#F1E7BE', arms: ['#FF5A1F', '#0B8E6C', '#00C6D8', '#F8E36A', '#FF8FB8', '#2A76C2'], blobs: ['#FFB13A', '#0D8E9C', '#1C4FD8', '#FF5A1F'], line: '#163A3E'},
  {bg: '#FF6C2C', arms: ['#064C78', '#F5E33C', '#FF5A1F', '#0A8850', '#F4E9C8', '#B27BE8'], blobs: ['#FFE24A', '#19C6E8', '#FF8FB8', '#0B8E5C'], line: '#F2F0E4'},
  {bg: '#FF4D9C', arms: ['#FFD000', '#B27BE8', '#0A8850', '#FFFFFF', '#19B6D8', '#FF8A6A'], blobs: ['#FFC34D', '#17C6E0', '#8E6BF2', '#FF5A1F'], line: '#F2F0E4'},
  {bg: '#0F2FD8', arms: ['#FFB000', '#FF4D9C', '#001A8E', '#FFD000', '#B27BE8', '#19B6D8'], blobs: ['#FFD248', '#FF4D9C', '#19C6E8', '#FF8A6A'], line: '#F2F0E4'},
];

const paletteAt = (t: number) => {
  const raw = Math.floor((t - 40.92) * 3.2);
  const i = ((raw % SCHEMES.length) + SCHEMES.length) % SCHEMES.length;
  return SCHEMES[i];
};

const armPath = (angleDeg: number, wobble: number, phase: number, radius = 1750) => {
  const pts: string[] = [];
  for (let i = 0; i <= 26; i++) {
    const p = i / 26;
    const r = 60 + p * radius;
    const angle = ((angleDeg + Math.sin(p * 5.2 + phase) * wobble * p) * Math.PI) / 180;
    pts.push(`${(960 + Math.cos(angle) * r).toFixed(1)},${(556 + Math.sin(angle) * r * 0.72).toFixed(1)}`);
  }
  return `M ${pts.join(' L ')}`;
};

const PhoneDevice: React.FC<{screen: string}> = ({screen}) => (
  <g>
    <g transform="translate(6 10)">
      <rect x={-76} y={-126} width={152} height={252} rx={22} fill="#000" opacity={0.18} />
    </g>
    <rect x={-76} y={-126} width={152} height={252} rx={22} fill="#F3EFE4" stroke="#141414" strokeWidth={4} />
    <rect x={-60} y={-106} width={120} height={212} rx={10} fill={screen} stroke="#141414" strokeWidth={3} />
    <path d="M -60 48 C 0 10 42 60 60 28 L 60 106 L -60 106 Z" fill="#FF7A18" opacity={0.85} />
    <path d="M -60 -30 C -8 -12 20 -44 60 -22" fill="none" stroke="#F8E8B0" strokeWidth={9} />
    {/* hand */}
    <path d="M -120 96 C -92 70 -54 64 -18 78 C -8 82 -10 102 -24 106 C -56 116 -88 130 -108 146 Z" fill="#FF8FB8" stroke="#141414" strokeWidth={3} />
  </g>
);

const TabletDevice: React.FC<{screen: string}> = ({screen}) => (
  <g>
    <g transform="translate(-8 10)">
      <rect x={-170} y={-112} width={340} height={224} rx={22} fill="#000" opacity={0.18} />
    </g>
    <rect x={-170} y={-112} width={340} height={224} rx={22} fill="#F7E3D6" stroke="#141414" strokeWidth={4} />
    <rect x={-146} y={-88} width={292} height={176} rx={10} fill={screen} stroke="#141414" strokeWidth={3} />
    <path d="M -146 40 C -80 0 -20 60 40 26 C 90 0 120 20 146 -6 L 146 88 L -146 88 Z" fill="#0D8B52" />
    <path d="M -146 68 C -80 34 -30 84 40 52 C 96 28 122 46 146 28 L 146 88 L -146 88 Z" fill="#F4E36C" opacity={0.9} />
    <rect x={-110} y={-64} width={110} height={84} rx={8} fill="#F7B6D2" />
    <rect x={-100} y={-54} width={90} height={30} rx={6} fill="#F7EED2" opacity={0.7} />
    {/* stylus */}
    <g transform="translate(30 -150) rotate(-18)">
      <rect x={-14} y={-150} width={28} height={360} rx={14} fill="#20A6C8" stroke="#141414" strokeWidth={3} />
    </g>
  </g>
);

const LaptopDevice: React.FC<{screen: string}> = ({screen}) => (
  <g>
    <g transform="translate(8 12)">
      <rect x={-180} y={-140} width={360} height={246} rx={12} fill="#000" opacity={0.18} />
    </g>
    <rect x={-180} y={-140} width={360} height={246} rx={12} fill="#C9B8F2" stroke="#141414" strokeWidth={4} />
    <rect x={-156} y={-116} width={312} height={190} rx={8} fill={screen} stroke="#141414" strokeWidth={3} />
    <rect x={-120} y={-88} width={150} height={110} rx={6} fill="#F7EED2" stroke="#141414" strokeWidth={2.5} />
    <path d="M 70 -84 L 136 -84 L 136 -22 L 70 -22 Z" fill="#F7E24A" opacity={0.9} />
    <path d="M -130 64 L 138 64" stroke="#F7EED2" strokeWidth={8} />
    <path d="M -210 106 L 210 106 L 180 170 L -180 170 Z" fill="#C9B8F2" stroke="#141414" strokeWidth={4} />
    <path d="M -120 122 L 120 122 L 108 152 L -108 152 Z" fill="#E6DDFA" stroke="#141414" strokeWidth={2.5} />
  </g>
);

export const FluidScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 40.92 + frame / FPS;
  const tt = t - 40.92;
  const pal = paletteAt(t);

  const blend = easeInOutCubic(clamp01(tt / 0.28));
  const armRot = tt * 16;
  const zoom = 1.0 + 0.03 * Math.sin(tt * 3.1);
  const target = tween(t, 42.98, 43.12, 0, 1, easeInOutCubic);

  const ring = Array.from({length: 9}).map((_, i) => i * 40 + tt * 16);
  const blobs = [
    {x: 300, y: 380, r: 190, idx: 0},
    {x: 560, y: 820, r: 150, idx: 1},
    {x: 1300, y: 300, r: 170, idx: 2},
    {x: 1420, y: 760, r: 230, idx: 3},
    {x: 900, y: 880, r: 110, idx: 4},
    {x: 1050, y: 220, r: 90, idx: 0},
  ];

  // orbiters: [type, phase, radiusX, radiusY, scale, speed]
  const orbiters: Array<{kind: 'phone' | 'tablet' | 'laptop'; ph: number; rx: number; ry: number; s: number; speed: number}> = [
    {kind: 'tablet', ph: 2.4, rx: 700, ry: 320, s: 0.78, speed: 0.48},
    {kind: 'laptop', ph: 4.1, rx: 600, ry: 360, s: 0.78, speed: 0.52},
    {kind: 'phone', ph: 5.3, rx: 430, ry: 270, s: 0.74, speed: 0.62},
  ];

  return (
    <AbsoluteFill style={{backgroundColor: pal.bg, overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <rect width={1920} height={1080} fill={pal.bg} />

        <g transform={`translate(960 556) scale(${zoom}) translate(-960 -556)`}>
          {/* wavy liquid arms */}
          <g transform={`rotate(${armRot} 960 556)`}>
            {ring.map((angle, i) => (
              <path
                key={i}
                d={armPath(angle, 26, i * 1.3 + tt * 2.4)}
                fill="none"
                stroke={pal.arms[i % pal.arms.length]}
                strokeWidth={210}
                strokeLinecap="round"
              />
            ))}
            <path d={armPath(190 + tt * 8, 22, 2.2)} fill="none" stroke="#0A0A0A" strokeWidth={120} strokeLinecap="round" opacity={0.9} />
            <path d={armPath(20 + tt * 8, 22, 4.2)} fill="none" stroke="#0A0A0A" strokeWidth={100} strokeLinecap="round" opacity={0.85} />
          </g>

          {/* concentric wavy rings */}
          {[300, 520, 760].map((r, i) => (
            <path
              key={r}
              d={Array.from({length: 73})
                .map((_, k) => {
                  const a = (k / 72) * Math.PI * 2;
                  const rr = r + Math.sin(a * 7 + tt * 3 + i) * 30;
                  return `${k === 0 ? 'M' : 'L'} ${(960 + Math.cos(a) * rr).toFixed(1)} ${(556 + Math.sin(a) * rr * 0.66).toFixed(1)}`;
                })
                .join(' ')}
              fill="none"
              stroke={pal.line}
              strokeWidth={4}
              opacity={0.4}
            />
          ))}
        </g>

        {/* gradient blobs floating in front */}
        {blobs.map((b, i) => {
          const x = b.x + Math.cos(tt * (0.7 + i * 0.1) + i) * 80;
          const y = b.y + Math.sin(tt * (0.6 + i * 0.12) + i * 2) * 60;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${0.86 + 0.14 * Math.sin(tt * 2.6 + i)})`}>
              <Ball r={b.r} c1={pal.blobs[b.idx % pal.blobs.length]} c2={mixHex(pal.blobs[b.idx % pal.blobs.length], '#000000', 0.35)} shadow={false} />
            </g>
          );
        })}

        {/* orbiting devices */}
        {orbiters.map((o, i) => {
          const ang = o.ph + tt * o.speed;
          const x = 960 + Math.cos(ang) * o.rx;
          const y = 556 + Math.sin(ang) * o.ry;
          const s = o.s * (0.85 + 0.15 * Math.sin(ang));
          const screen = pal.arms[(i + 1) % pal.arms.length];
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(ang) * 12}) scale(${s})`}>
              {o.kind === 'phone' ? <PhoneDevice screen={screen} /> : null}
              {o.kind === 'tablet' ? <TabletDevice screen={screen} /> : null}
              {o.kind === 'laptop' ? <LaptopDevice screen={screen} /> : null}
            </g>
          );
        })}

        {/* little floating pills */}
        {Array.from({length: 14}).map((_, i) => {
          const ph = rand(i + 21);
          const a = tt * (0.8 + ph * 1.2) + ph * 8;
          const r = 360 + ph * 480;
          return (
            <rect
              key={i}
              x={-14 - ph * 26}
              y={-6 - ph * 8}
              width={28 + ph * 52}
              height={12 + ph * 16}
              rx={10}
              fill={pal.arms[(i + 3) % pal.arms.length]}
              transform={`translate(${960 + Math.cos(a) * r} ${556 + Math.sin(a) * r * 0.62}) rotate(${(a * 180) / Math.PI + 70 + i * 9})`}
              opacity={0.85}
            />
          );
        })}

        {/* the final blue pinwheel page */}
        <g opacity={target}>
          <rect width={1920} height={1080} fill="#0A45F5" />
          <g transform={`translate(960 540) rotate(${tt * 40})`}>
            {[0, 90, 180, 270].map((a) => (
              <g key={a} transform={`rotate(${a})`}>
                <path d="M 0 0 L 1300 -170 L 1300 170 Z" fill="#FFB400" />
                <path d="M 0 0 L 1300 -170 L 1300 -70 Z" fill="#F6D27A" opacity={0.65} />
              </g>
            ))}
            <path d="M 0 0 L -1200 -110 L -1200 0 Z" fill="#9B6BFF" />
            <path d="M 0 0 L -1000 120 L -1000 0 Z" fill="#F5C13A" />
            <path d="M 0 0 L 0 -1400 L -120 1400 Z" fill="#0B1A8A" opacity={0.5} />
          </g>
          <circle cx={960} cy={540} r={560} fill="none" stroke="#F7F2E4" strokeWidth={3.5} />
          <circle cx={960} cy={540} r={210} fill="none" stroke="#F7F2E4" strokeWidth={3.5} />
          <circle cx={960} cy={540} r={330} fill="none" stroke="#0A2A9A" strokeWidth={4} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
