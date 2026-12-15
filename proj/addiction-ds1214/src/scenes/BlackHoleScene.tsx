import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {FPS, clamp01, easeInCubic, easeInOutCubic, easeOutCubic, lerp, rand, tween} from '../lib';

const pop = (t: number, at: number, damping = 10, stiffness = 200) => {
  if (t < at) return 0;
  return spring({
    frame: Math.round((t - at) * FPS),
    fps: FPS,
    config: {damping, stiffness, mass: 0.55},
    durationInFrames: Math.round(0.6 * FPS),
  });
};

const CARDS = [
  {color: '#FF5FA2', w: 150, h: 56, rot: -24, dist: 40, at: 34.14},
  {color: '#FFB300', w: 110, h: 44, rot: 16, dist: 60, at: 34.1},
  {color: '#B98DF5', w: 190, h: 40, rot: 8, dist: 30, at: 34.18},
  {color: '#FF7A1A', w: 120, h: 50, rot: 34, dist: 66, at: 34.22},
  {color: '#20C6E8', w: 90, h: 34, rot: -10, dist: 78, at: 34.26},
];

export const BlackHoleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 34.1 + frame / FPS;
  const tt = t - 34.1;

  const collapse = easeInCubic(clamp01(tt / 0.46));
  const ballIn = pop(t, 34.36, 11, 180);
  const ballShrink = lerp(1.25, 0.82, easeInOutCubic(clamp01((t - 34.7) / 0.7)));
  const glowPulse = 0.82 + 0.18 * Math.sin(tt * 7.4);
  const glowR = lerp(240, 330, clamp01(tt / 1.2)) * glowPulse;
  const ballRot = tt * 36;

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <radialGradient id="holeGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#FF3BC8" stopOpacity="0.85" />
            <stop offset="40%" stopColor="#8A1BB5" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#1B0030" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="holeGlow2" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#FFB1E8" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#6D1B9E" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="holeBall" cx="0.4" cy="0.32" r="0.8">
            <stop offset="0%" stopColor="#2C1B46" />
            <stop offset="55%" stopColor="#120A22" />
            <stop offset="100%" stopColor="#05020B" />
          </radialGradient>
        </defs>

        {/* violet glow */}
        <ellipse cx={960} cy={540} rx={glowR} ry={glowR * 0.86} fill="url(#holeGlow)" opacity={clamp01(tt / 0.25)} />

        {/* pink/purple cards being crushed into the singularity */}
        {CARDS.map((c, i) => {
          const s = pop(t, c.at - 0.02, 10, 200);
          const o = s * (1 - collapse);
          if (o <= 0.002) return null;
          const dist = c.dist + (1 - collapse) * 110;
          const angle = (c.rot * Math.PI) / 180;
          const x = 960 + Math.cos(angle) * dist;
          const y = 540 + Math.sin(angle) * dist * 0.8;
          return (
            <g
              key={i}
              opacity={o}
              transform={`translate(${x} ${y}) rotate(${c.rot + tt * 90}) scale(${s * (0.4 + 0.6 * (1 - collapse))})`}
            >
              <rect x={-c.w / 2 + 6} y={-c.h / 2 + 8} width={c.w} height={c.h} rx={6} fill="#000" opacity={0.5} />
              <rect x={-c.w / 2} y={-c.h / 2} width={c.w} height={c.h} rx={6} fill={c.color} />
            </g>
          );
        })}

        {/* the black sphere */}
        <g transform={`translate(960 540) rotate(${ballRot}) scale(${ballIn * ballShrink})`}>
          <circle cx={0} cy={0} r={165} fill="url(#holeGlow2)" opacity={0.7} />
          <path
            d="M -78 -42 C -64 -96 10 -118 60 -88 C 102 -62 112 2 88 48 C 62 98 -14 118 -58 86 C -100 56 -104 -6 -78 -42 Z"
            fill="url(#holeBall)"
            stroke="#311840"
            strokeWidth={3}
          />
          <path
            d="M -30 -80 C 12 -96 56 -78 74 -40 C 46 -62 6 -68 -28 -58 Z"
            fill="#3E2358"
            opacity={0.85}
          />
          <path d="M -68 20 C -20 42 40 42 76 8 C 42 66 -22 76 -68 20 Z" fill="#1C0D2A" />
          <path d="M -8 -70 L 10 -20 L 44 -8 L 12 32 L -10 62" fill="none" stroke="#3B2156" strokeWidth={3} opacity={0.7} />
          <circle cx={-30} cy={-44} r={7} fill="#6B3D8F" opacity={0.75} />
        </g>

        {/* crushed card crumbs orbiting */}
        {Array.from({length: 12}).map((_, i) => {
          const ph = rand(i + 41);
          const orbit = 120 + ph * 120;
          const ang = tt * (1.4 + ph) + ph * 9;
          const o = clamp01(tt / 0.35) * (1 - clamp01((tt - 0.95) / 0.5));
          return (
            <rect
              key={i}
              x={-6}
              y={-3}
              width={12 + ph * 18}
              height={6 + ph * 8}
              fill={['#FF5FA2', '#FFE24A', '#20C6E8', '#B98DF5', '#FF7A1A'][i % 5]}
              opacity={o * 0.8}
              transform={`translate(${960 + Math.cos(ang) * orbit} ${540 + Math.sin(ang) * orbit * 0.72}) rotate(${ang * 120})`}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
