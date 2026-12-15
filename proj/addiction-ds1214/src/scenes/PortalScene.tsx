import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, clamp01, easeInOutCubic, easeOutCubic, lerp, rand, tween} from '../lib';

const CARD_COLORS = [
  ['#FF3CC0', '#FF7FD8'],
  ['#FF5A1F', '#FFA04D'],
  ['#C39BF0', '#E2C7FF'],
  ['#FF4D7E', '#FF93B1'],
  ['#20C6E8', '#7FE7F5'],
];

const spiralPath = (
  arms: number,
  phase: number,
  radius: number,
  turns: number,
  wobble: number,
) => {
  const pts: string[] = [];
  const steps = 80;
  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    const angle = phase + p * turns * Math.PI * 2;
    const r = radius * (1 - p) + 72;
    const x = 960 + Math.cos(angle) * r;
    const y = 556 + Math.sin(angle) * r * 0.64 + Math.sin(angle * 3 + phase) * wobble * p;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M ${pts.join(' L ')}`;
};

export const PortalScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 35.38 + frame / FPS;
  const tt = t - 35.38;

  const open = easeOutCubic(clamp01(tt / 0.28));
  const fadeIn = tween(t, 35.38, 35.5, 0, 1);
  const fadeOut = 1 - tween(t, 37.14, 37.32, 0, 1, easeInOutCubic);
  const zoom = lerp(0.3, 1.0, open) * (1 + 0.08 * easeInOutCubic(clamp01(tt / 1.9)));
  const spin = tt * 36 - 90;
  const pulse = 0.9 + 0.1 * Math.sin(tt * 6.2);

  const cards = Array.from({length: 16}).map((_, i) => {
    const phase = rand(i * 3.3 + 1) * Math.PI * 2;
    const speed = 0.55 + (i % 3) * 0.22;
    const ang = phase + tt * speed;
    const rx = 250 + (i % 4) * 130;
    const ry = 150 + (i % 5) * 80;
    const depth = Math.sin(ang);
    const x = 960 + Math.cos(ang) * rx;
    const y = 556 + Math.sin(ang) * ry;
    const scale = 0.6 + 0.55 * depth;
    const w = 180 + (i % 3) * 60;
    const h = 70 + (i % 2) * 40;
    const colors = CARD_COLORS[i % CARD_COLORS.length];
    return {i, x, y, scale, w, h, colors, rot: (ang * 180) / Math.PI + 30 + (i % 4) * 18};
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <radialGradient id="portalBlue" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#2A6BFF" />
            <stop offset="45%" stopColor="#0A39C8" />
            <stop offset="82%" stopColor="#031652" />
            <stop offset="100%" stopColor="#000000" />
          </radialGradient>
          <radialGradient id="portalCore" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="30%" stopColor="#9FE9FF" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#2C8CFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="portalVignette" cx="0.5" cy="0.5" r="0.62">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.95" />
          </radialGradient>
          <filter id="portalSoftGlow">
            <feGaussianBlur stdDeviation="20" />
          </filter>
        </defs>

        <g opacity={fadeIn * fadeOut}>
          <g transform={`translate(960 556) rotate(${spin}) scale(${zoom * pulse}) translate(-960 -556)`}>
            <rect x={-1400} y={-1400} width={4800} height={4000} fill="url(#portalBlue)" />
            {/* blue swirl arms */}
            {Array.from({length: 6}).map((_, i) => (
              <path
                key={i}
                d={spiralPath(1, i * 1.05 + tt * 0.2, 980, 1.5, 90)}
                fill="none"
                stroke={i % 2 === 0 ? '#1E6BFF' : '#0A3FD8'}
                strokeWidth={180}
                strokeLinecap="round"
                opacity={0.75}
              />
            ))}
            {/* black ribbon cut-outs */}
            {Array.from({length: 4}).map((_, i) => (
              <path
                key={`b${i}`}
                d={spiralPath(1, i * 1.55 + 2 + tt * 0.26, 720, 1.2, 60)}
                fill="none"
                stroke="#02040C"
                strokeWidth={110}
                strokeLinecap="round"
                opacity={0.94}
              />
            ))}
            {/* bright rim */}
            {Array.from({length: 3}).map((_, i) => (
              <path
                key={`r${i}`}
                d={spiralPath(1, i * 2.05 + 0.6 + tt * 0.18, 620, 1.1, 50)}
                fill="none"
                stroke={i === 0 ? '#FF4EBF' : i === 1 ? '#FF7E5A' : '#C7A2FF'}
                strokeWidth={40}
                strokeLinecap="round"
                opacity={0.8}
              />
            ))}
          </g>

          {/* orbiting screen cards */}
          {cards.map((c) => (
            <g
              key={c.i}
              transform={`translate(${c.x} ${c.y}) rotate(${c.rot}) scale(${c.scale})`}
              opacity={0.88}
            >
              <rect x={-c.w / 2 + 8} y={-c.h / 2 + 10} width={c.w} height={c.h} rx={8} fill="#000" opacity={0.35} />
              <rect x={-c.w / 2} y={-c.h / 2} width={c.w} height={c.h} rx={8} fill={c.colors[0]} />
              <rect x={-c.w / 2} y={-c.h / 2} width={c.w} height={c.h} rx={8} fill={c.colors[1]} opacity={0.35} />
              <rect x={-c.w / 2 + 16} y={-c.h / 2 + 16} width={c.w * 0.4} height={c.h - 32} rx={4} fill={c.colors[1]} />
              <rect x={c.w * 0.06} y={-c.h / 2 + 20} width={c.w * 0.32} height={7} rx={3.5} fill="#F7F4EC" opacity={0.85} />
              <rect x={c.w * 0.06} y={-c.h / 2 + 36} width={c.w * 0.24} height={7} rx={3.5} fill="#F7F4EC" opacity={0.7} />
              <circle cx={-c.w / 2 + 28} cy={c.h / 2 - 22} r={6} fill="#F7F4EC" opacity={0.8} />
            </g>
          ))}

          {/* glowing centre */}
          <circle cx={960} cy={556} r={210} fill="url(#portalCore)" opacity={0.55} />
          <circle cx={960} cy={556} r={120} fill="url(#portalCore)" opacity={0.7} />
          {/* tiny traveller at the eye of the swirl */}
          <g transform={`translate(960 ${556 + Math.sin(tt * 3) * 6}) rotate(${Math.sin(tt * 2.2) * 8})`}>
            <circle r={26} fill="#8CC4E9" />
            <ellipse cx={-8} cy={-2} rx={7} ry={8} fill="#fff" />
            <ellipse cx={10} cy={-2} rx={7} ry={8} fill="#fff" />
            <circle cx={-7} cy={-1} r={3} fill="#15252D" />
            <circle cx={11} cy={-1} r={3} fill="#15252D" />
            <polygon points="-2,6 8,6 3,16" fill="#FFAC21" />
            <rect x={22} y={-30} width={18} height={30} rx={4} fill="#0F1C21" transform="rotate(24 31 -15)" />
          </g>

          <rect width={1920} height={1080} fill="url(#portalVignette)" />
        </g>

        {/* neon bits streaking outward */}
        {Array.from({length: 16}).map((_, i) => {
          const ph = rand(i + 7);
          const ang = tt * (1.1 + ph * 1.2) + ph * 8;
          const r = 280 + ph * 520 + 80 * Math.sin(tt * 2 + i);
          const x = 960 + Math.cos(ang) * r;
          const y = 556 + Math.sin(ang) * r * 0.62;
          return (
            <rect
              key={i}
              x={-20 - ph * 24}
              y={-5 - ph * 8}
              width={40 + ph * 48}
              height={10 + ph * 16}
              rx={8}
              fill={['#FF4E8E', '#FF5A1F', '#FFD400', '#E566FF', '#B98DF5', '#5FD7FF'][i % 6]}
              opacity={0.8 * fadeIn * fadeOut}
              transform={`translate(${x} ${y}) rotate(${(ang * 180) / Math.PI + 90})`}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
