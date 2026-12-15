import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, clamp01, easeInOutCubic, easeOutCubic, lerp, rand, tween} from '../lib';
import {Ball, MiniStar} from '../components/CollageBits';

const ribbon = (
  phase: number,
  radius: number,
  turns: number,
  wobble: number,
  rMin = 60,
  squash = 0.68,
) => {
  const steps = 70;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    const angle = phase + p * turns * Math.PI * 2;
    const r = radius * Math.pow(1 - p, 1.15) + rMin;
    const x = 960 + Math.cos(angle) * r;
    const y = 556 + Math.sin(angle) * r * squash + Math.sin(angle * 2.3 + phase) * wobble * (1 - p);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M ${pts.join(' L ')}`;
};

const ORBS = [
  {at: 37.55, x: 1560, y: 470, r: 104, c1: '#FFD45A', c2: '#F0A032', seed: 1},
  {at: 37.74, x: 1460, y: 320, r: 58, c1: '#57D8E8', c2: '#127C9C', seed: 2},
  {at: 37.92, x: 1290, y: 690, r: 88, c1: '#FF7C4A', c2: '#D83A1F', seed: 3},
  {at: 38.1, x: 1690, y: 780, r: 62, c1: '#B864FF', c2: '#5D1FBE', seed: 4},
  {at: 38.26, x: 860, y: 860, r: 48, c1: '#FFE46B', c2: '#F0B21E', seed: 5},
];

export const RibbonsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 37.3 + frame / FPS;
  const tt = t - 37.3;

  const open = easeOutCubic(clamp01(tt / 0.3));
  const fadeIn = tween(t, 37.3, 37.44, 0, 1);
  const fadeOut = 1 - tween(t, 38.82, 38.97, 0, 1, easeInOutCubic);
  const zoom = lerp(1.35, 1.0, open) * (1 + 0.06 * easeInOutCubic(clamp01(tt / 1.6)));
  const sway = Math.sin(tt * 2.2) * 4;

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <radialGradient id="ribAura" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#7A0E78" stopOpacity="0.5" />
            <stop offset="65%" stopColor="#3C0538" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <filter id="ribSoft">
            <feGaussianBlur stdDeviation="46" />
          </filter>
        </defs>

        <ellipse cx={940} cy={560} rx={760} ry={560} fill="url(#ribAura)" filter="url(#ribSoft)" opacity={0.7 * fadeIn} />

        <g opacity={fadeIn * fadeOut}>
          <g
            transform={`translate(960 556) rotate(${sway + (1 - open) * -34}) scale(${zoom}) translate(-960 -556)`}
          >
            <g transform={`rotate(${tt * 14} 960 556)`}>
              {/* layered ribbons */}
              {[
                {phase: 0.2, c: '#FF33BE', c2: '#FF77D8', w: 150, turns: 1.15, rad: 1350},
                {phase: 1.5, c: '#FF5A3C', c2: '#FFB0A0', w: 116, turns: 1.05, rad: 1280},
                {phase: 3.0, c: '#C6A0FF', c2: '#E8D8FF', w: 178, turns: 1.25, rad: 1400},
                {phase: 4.2, c: '#FF33BE', c2: '#FF9AE6', w: 130, turns: 0.95, rad: 1180},
                {phase: 5.3, c: '#B0198E', c2: '#FF53C9', w: 96, turns: 1.4, rad: 1500},
              ].map((r, i) => {
                const d = ribbon(r.phase + tt * (0.16 + i * 0.03), r.rad + Math.sin(tt * 1.5 + i) * 60, r.turns, 80 + i * 14);
                return (
                  <g key={i}>
                    <path d={d} fill="none" stroke="#020204" strokeWidth={r.w + 26} strokeLinecap="round" />
                    <path d={d} fill="none" stroke={r.c} strokeWidth={r.w} strokeLinecap="round" />
                    <path
                      d={ribbon(r.phase + tt * (0.16 + i * 0.03), r.rad * 0.94 + Math.sin(tt * 1.5 + i) * 60, r.turns, 76 + i * 14)}
                      fill="none"
                      stroke={r.c2}
                      strokeWidth={r.w * 0.3}
                      strokeLinecap="round"
                      opacity={0.8}
                    />
                  </g>
                );
              })}
            </g>

            {/* thin light swirls */}
            {Array.from({length: 3}).map((_, i) => (
              <path
                key={i}
                d={ribbon(1.1 + i * 2.1 + tt * 0.3, 940, 1.25, 40, 40, 0.68)}
                fill="none"
                stroke={i === 0 ? '#FFDBF1' : i === 1 ? '#9CEBFF' : '#FFE9A8'}
                strokeWidth={6}
                strokeLinecap="round"
                opacity={0.5}
              />
            ))}
          </g>
        </g>

        {/* orbiting orbs */}
        {ORBS.map((o) => {
          if (t < o.at) return null;
          const life = clamp01((t - o.at) / 0.4);
          const pop = easeOutCubic(life);
          const bobX = Math.sin((t - o.at) * 1.6 + o.seed) * 22;
          const bobY = Math.cos((t - o.at) * 1.3 + o.seed) * 18 - (t - o.at) * 80;
          return (
            <g
              key={o.seed}
              opacity={pop}
              transform={`translate(${o.x + bobX} ${o.y + bobY}) scale(${0.55 + 0.45 * pop})`}
            >
              <Ball r={o.r} c1={o.c1} c2={o.c2} />
            </g>
          );
        })}

        {/* sparkles */}
        {Array.from({length: 14}).map((_, i) => {
          const ph = rand(i * 2.3 + 1);
          const x = 300 + ((i * 137 + t * 30) % 1340);
          const y = 180 + ((i * 89 + t * 46) % 660);
          const size = 10 + (i % 4) * 6;
          return (
            <g
              key={i}
              transform={`translate(${x} ${y}) rotate(${t * 60 + i * 22}) scale(${0.7 + 0.3 * Math.sin(t * 4 + i)})`}
              opacity={0.65}
            >
              <MiniStar r={size} fill={i % 3 === 0 ? '#F6EC9A' : '#FF7FD0'} points={4} stroke="#000" />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
