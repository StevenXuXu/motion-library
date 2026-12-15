import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {FPS, clamp01, easeInOutCubic, easeOutCubic, lerp, tween} from '../lib';

type Pt = [number, number];

const CARD_KEYS: Array<{
  t: number;
  pts: [Pt, Pt, Pt, Pt];
  rot: number;
  scale: number;
}> = [
  {t: 20.82, pts: [[-360, -230], [360, -230], [360, 230], [-360, 230]], rot: -30, scale: 0.66},
  {t: 21.1, pts: [[-340, -230], [350, -234], [344, 228], [-338, 232]], rot: -18, scale: 0.98},
  {t: 21.38, pts: [[-292, -292], [292, -288], [290, 292], [-290, 290]], rot: -3, scale: 1.08},
  {t: 21.66, pts: [[-288, -288], [288, -290], [290, 288], [-290, 286]], rot: 1.5, scale: 1.04},
  {t: 21.92, pts: [[-420, -150], [466, -206], [426, 140], [-408, 112]], rot: -5, scale: 1.06},
  {t: 22.2, pts: [[-186, -332], [168, -300], [100, 332], [-140, 330]], rot: 5, scale: 1.0},
  {t: 22.76, pts: [[-180, -326], [160, -300], [96, 326], [-136, 326]], rot: 8, scale: 0.94},
  {t: 22.95, pts: [[-36, -324], [38, -320], [34, 322], [-38, 324]], rot: 9, scale: 0.88},
];

const mixPts = (a: [Pt, Pt, Pt, Pt], b: [Pt, Pt, Pt, Pt], t: number) =>
  a.map((p, i) => [lerp(p[0], b[i][0], t), lerp(p[1], b[i][1], t)] as Pt);

const cardAt = (time: number) => {
  let k = 0;
  while (k < CARD_KEYS.length - 2 && time > CARD_KEYS[k + 1].t) k++;
  const a = CARD_KEYS[k];
  const b = CARD_KEYS[k + 1];
  const p = clamp01((time - a.t) / (b.t - a.t));
  const e = easeInOutCubic(p);
  return {
    pts: mixPts(a.pts, b.pts, e),
    rot: lerp(a.rot, b.rot, e),
    scale: lerp(a.scale, b.scale, e),
  };
};

const SilhouetteA: React.FC = () => (
  <g fill="#070707">
    <circle cx={-104} cy={-72} r={30} />
    <path d="M -146 -24 C -64 -92 30 -78 94 -26 C 154 22 158 78 118 104 C 80 128 30 110 -16 78 C -62 46 -116 26 -146 -24 Z" />
    <path d="M 24 -46 C 54 -102 112 -118 146 -82 C 172 -54 152 -22 118 -24 C 90 -26 62 -12 46 16 Z" />
    <path d="M 100 72 C 152 76 192 122 176 164 C 164 198 124 200 104 174 C 84 146 76 108 100 72 Z" />
    <ellipse cx={-164} cy={52} rx={26} ry={40} transform="rotate(30 -164 52)" />
  </g>
);

const SilhouetteB: React.FC = () => (
  <g transform="scale(2.15) rotate(-10)" fill="#070707">
    <circle cx={-104} cy={-72} r={30} />
    <path d="M -146 -24 C -64 -92 30 -78 94 -26 C 154 22 158 78 118 104 C 80 128 30 110 -16 78 C -62 46 -116 26 -146 -24 Z" />
    <path d="M 24 -46 C 54 -102 112 -118 146 -82 C 172 -54 152 -22 118 -24 C 90 -26 62 -12 46 16 Z" />
    <path d="M 100 72 C 152 76 192 122 176 164 C 164 198 124 200 104 174 C 84 146 76 108 100 72 Z" />
    <ellipse cx={-164} cy={52} rx={26} ry={40} transform="rotate(30 -164 52)" />
  </g>
);

const PhoneInner: React.FC<{o: number}> = ({o}) => (
  <g opacity={o}>
    <path d="M -118 -250 L 94 -238 L 60 214 L -76 204 Z" fill="#08090A" />
    <path d="M -70 -188 L 48 -182 L 34 -80 L -52 -86 Z" fill="none" stroke="#FF9E82" strokeWidth={3} />
    <path d="M -52 10 L 36 16 L 30 108 L -58 102 Z" fill="none" stroke="#FF9E82" strokeWidth={3} />
    <path d="M -86 -22 L 76 -14" stroke="#FF9E82" strokeWidth={1.8} opacity={0.5} />
  </g>
);

export const CardMorphScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 20.82 + frame / FPS;

  const appear = (() => {
    if (t < 20.82) return 0;
    return spring({
      frame: Math.round((t - 20.82) * FPS),
      fps: FPS,
      config: {damping: 11, stiffness: 170, mass: 0.6},
      durationInFrames: Math.round(0.5 * FPS),
    });
  })();

  const card = cardAt(t);
  const silA = 1 - tween(t, 21.16, 21.42, 0, 1, easeInOutCubic);
  const silB = tween(t, 21.16, 21.42, 0, 1, easeInOutCubic) * (1 - tween(t, 21.74, 21.96, 0, 1, easeInOutCubic));
  const inner = tween(t, 21.9, 22.18, 0, 1, easeInOutCubic);
  const corner = tween(t, 21.82, 22.06, 0, 1, easeInOutCubic);
  const flicker = 0.7 + 0.3 * Math.sin((t - 20.82) * 7.2);

  const pts = card.pts.map((p) => p.join(',')).join(' ');

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <radialGradient id="cardAura" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#FF5C9E" stopOpacity="0.4" />
            <stop offset="52%" stopColor="#B5006E" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cardGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF5A1E" />
            <stop offset="48%" stopColor="#FF6069" />
            <stop offset="100%" stopColor="#FF8FC0" />
          </linearGradient>
          <linearGradient id="cardCorner" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF5A1E" />
            <stop offset="100%" stopColor="#FF3B2F" />
          </linearGradient>
          <filter id="cardBlur">
            <feGaussianBlur stdDeviation="40" />
          </filter>
          <filter id="cardGlowSmall">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>

        <ellipse cx={960} cy={540} rx={560} ry={390} fill="url(#cardAura)" filter="url(#cardBlur)" opacity={0.55 + 0.3 * flicker} />

        <g transform={`translate(960 540) rotate(${card.rot}) scale(${card.scale * appear})`}>
          {/* glow rim */}
          <polygon points={pts} fill="none" stroke="#FF9ACB" strokeWidth={16} opacity={0.35} filter="url(#cardGlowSmall)" />
          <polygon points={pts} fill="url(#cardGrad)" stroke="#FFD4E8" strokeWidth={3} strokeLinejoin="round" />
          {/* orange corner once it becomes a phone */}
          <g opacity={corner}>
            <polygon points="-186,-332 -40,-324 40,-120 -150,-116" fill="url(#cardCorner)" />
          </g>
          <g opacity={silA}>
            <SilhouetteA />
          </g>
          <g opacity={silB}>
            <SilhouetteB />
          </g>
          <PhoneInner o={inner} />
        </g>

        {/* ambient dust */}
        {Array.from({length: 12}).map((_, i) => {
          const ph = i * 0.93;
          const r = 300 + (i % 5) * 56 + Math.sin((t - 20.82) * 2 + ph) * 28;
          const a = ph + (t - 20.82) * 0.5;
          return (
            <circle
              key={i}
              cx={960 + Math.cos(a) * r}
              cy={540 + Math.sin(a) * r * 0.62}
              r={2 + (i % 3) * 1.4}
              fill="#FFA2C8"
              opacity={0.2 + 0.25 * Math.sin((t - 20.82) * 4 + i)}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
