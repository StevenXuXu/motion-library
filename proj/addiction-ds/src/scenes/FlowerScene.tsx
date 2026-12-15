import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Pill} from '../components/CandyArt';
import {clamp, easeInOut, easeOut} from '../lib/anim';

type Palette = {
  at: number;
  bg: string;
  outer: string[];
  mid: string[];
  inner: string[];
};

const PALETTES: Palette[] = [
  {
    at: 0,
    bg: '#c6f64a',
    outer: ['#00a6a8', '#18ff79', '#00a6a8', '#18ff79'],
    mid: ['#ffcc29', '#00b5b5', '#ffcc29', '#00b5b5'],
    inner: ['#b660f4', '#0a0810', '#b660f4', '#0a0810'],
  },
  {
    at: 0.3,
    bg: '#ff584a',
    outer: ['#e22b98', '#cf83f3', '#ffcf48', '#ff584a'],
    mid: ['#ffd452', '#ff86c8', '#ffd452', '#c585f5'],
    inner: ['#56e281', '#09b79d', '#083b2f', '#17b6a1'],
  },
  {
    at: 0.58,
    bg: '#ffd63d',
    outer: ['#ffacd5', '#ffd63d', '#ff6fcd', '#fff09a'],
    mid: ['#00b6bb', '#ffcc35', '#b45df3', '#ff6cc8'],
    inner: ['#ff5d61', '#ff0078', '#f7da49', '#ff7460'],
  },
  {
    at: 0.86,
    bg: '#ff5d57',
    outer: ['#ffcd59', '#d18af5', '#f42ba6', '#ff5d57'],
    mid: ['#00b7bb', '#ffd452', '#b75df2', '#ff6ac7'],
    inner: ['#ff5c63', '#f7d94b', '#fe0079', '#ff6b5d'],
  },
  {
    at: 1.14,
    bg: '#18a7a8',
    outer: ['#ffd42d', '#ff7ec6', '#0b0c13', '#14b5b4'],
    mid: ['#ffda33', '#0e9ea4', '#c974f6', '#0b0c13'],
    inner: ['#b55df3', '#0b0c13', '#ff6d68', '#0b0c13'],
  },
  {
    at: 1.42,
    bg: '#ff72ca',
    outer: ['#0fbfd0', '#ffdc39', '#0b0c13', '#ff6bcc'],
    mid: ['#ffd63e', '#ff7bc8', '#0ebdcd', '#0b0c13'],
    inner: ['#ff6d58', '#ffcf32', '#0b0c13', '#ff6d58'],
  },
];

const petalPath = (index: number, count: number, innerR: number, outerR: number) => {
  const a0 = (index / count) * Math.PI * 2;
  const a1 = ((index + 1) / count) * Math.PI * 2;
  const pad = (a1 - a0) * -0.006;
  return [
    `M ${Math.cos(a0 + pad) * innerR} ${Math.sin(a0 + pad) * innerR}`,
    `L ${Math.cos(a0 - pad * 0.5) * outerR} ${Math.sin(a0 - pad * 0.5) * outerR}`,
    `L ${Math.cos(a1 + pad * 0.5) * outerR} ${Math.sin(a1 + pad * 0.5) * outerR}`,
    `L ${Math.cos(a1 - pad) * innerR} ${Math.sin(a1 - pad) * innerR}`,
    'Z',
  ].join(' ');
};

const FlowerDropper: React.FC<{
  angle: number;
  distance: number;
  width: number;
  height: number;
  rotate: number;
}> = ({angle, distance, width, height, rotate}) => {
  const rad = (angle * Math.PI) / 180;
  const x = 960 + Math.cos(rad) * distance;
  const y = 540 + Math.sin(rad) * distance;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <Pill cx={-width * 0.18} cy={0} w={width} h={height} rotation={0} color="#ff9cd5" shadow />
      <Pill cx={width * 0.34} cy={height * 0.55} w={height * 2.05} h={height * 1.7} rotation={0} color="#ffc2e3" shadow />
      <ellipse cx={width * 0.34 - height * 0.3} cy={height * 0.1} rx={height * 0.34} ry={height * 0.3} fill="#fff1d7" opacity={0.55} />
    </g>
  );
};

/**
 * 38.88 – 40.71s
 * A cut-paper pinwheel flower flashes through its colourways, huge petals
 * spinning with pink droppers pinned across it. Every half-second its palette
 * snaps to a new, even louder combination.
 */
export const FlowerScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  let palette = PALETTES[0];
  for (const p of PALETTES) {
    if (t >= p.at) palette = p;
  }

  const baseZoom = interpolate(frame, [0, 5, 24, 44], [0.7, 1.01, 1.04, 1.22], {...clamp, easing: easeOut});
  const pulse = 1 + Math.sin(t * 18) * 0.015;
  const outerRotate = frame * 2.25;
  const midRotate = frame * -3.1 + 12;
  const innerRotate = frame * 4.7 - 10;
  const dropRotate = frame * -0.75;
  const drops = [
    {angle: 168 + Math.sin(t * 3) * 3, distance: 556, width: 520, height: 68, rotate: 172},
    {angle: 233 + Math.sin(t * 2.6) * 2, distance: 538, width: 680, height: 72, rotate: 222},
    {angle: 352 + Math.sin(t * 3.2) * 2, distance: 330, width: 470, height: 58, rotate: 350},
  ];

  const n = 16;
  return (
    <AbsoluteFill style={{backgroundColor: palette.bg, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `rotate(${Math.sin(t * 2) * 0.6}deg) scale(${baseZoom * pulse})`,
          transformOrigin: '50% 50%',
        }}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs>
            <clipPath id="flower-mid-clip">
              <circle cx={960} cy={540} r={476} />
            </clipPath>
            <clipPath id="flower-inner-clip">
              <circle cx={960} cy={540} r={206} />
            </clipPath>
            <linearGradient id="flower-drop-white" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff2e4" />
              <stop offset="1" stopColor="#ff8bd0" />
            </linearGradient>
          </defs>
          {/* outer pinwheel petals */}
          <g transform={`translate(960 540) rotate(${outerRotate})`}>
            {Array.from({length: n}).map((_, i) => (
              <path
                key={i}
                d={petalPath(i, n, 470, 2850)}
                fill={palette.outer[i % palette.outer.length]}
                stroke="#101015"
                strokeWidth={2}
              />
            ))}
            {Array.from({length: n}).map((_, i) => {
              const a = (i / n) * Math.PI * 2;
              return (
                <line
                  key={`divider-${i}`}
                  x1={Math.cos(a) * 466}
                  y1={Math.sin(a) * 466}
                  x2={Math.cos(a) * 2850}
                  y2={Math.sin(a) * 2850}
                  stroke="#111015"
                  strokeWidth={3.4}
                />
              );
            })}
          </g>
          {/* mid disc */}
          <g clipPath="url(#flower-mid-clip)">
            <g transform={`translate(960 540) rotate(${midRotate})`}>
              {Array.from({length: n}).map((_, i) => (
                <path
                  key={i}
                  d={petalPath(i, n, 90, 560)}
                  fill={palette.mid[i % palette.mid.length]}
                  stroke="#111015"
                  strokeWidth={1.8}
                />
              ))}
              {Array.from({length: n}).map((_, i) => {
                const a = (i / n) * Math.PI * 2;
                return (
                  <line
                    key={`mid-divider-${i}`}
                    x1={Math.cos(a) * 80}
                    y1={Math.sin(a) * 80}
                    x2={Math.cos(a) * 560}
                    y2={Math.sin(a) * 560}
                    stroke="#111015"
                    strokeWidth={3}
                  />
                );
              })}
            </g>
            <circle cx={960} cy={540} r={476} fill="none" stroke="#111015" strokeWidth={3.2} />
          </g>
          {/* inner disc */}
          <g clipPath="url(#flower-inner-clip)">
            <g transform={`translate(960 540) rotate(${innerRotate})`}>
              {Array.from({length: n}).map((_, i) => (
                <path
                  key={i}
                  d={petalPath(i, n, 20, 250)}
                  fill={palette.inner[i % palette.inner.length]}
                  stroke="#111015"
                  strokeWidth={1.6}
                />
              ))}
            </g>
            <circle cx={960} cy={540} r={206} fill="none" stroke="#111015" strokeWidth={3} />
            <circle cx={960} cy={540} r={16} fill="#111015" />
          </g>
          {/* little center core */}
          <circle cx={960} cy={540} r={30} fill={palette.mid[0]} stroke="#111015" strokeWidth={3} />
          <circle cx={960} cy={540} r={8} fill="#111015" />
          {/* droppers */}
          <g transform={`rotate(${dropRotate} 960 540)`}>
            {drops.map((drop, i) => (
              <g key={i} transform={`rotate(${i * 120 + t * 10} 960 540)`}>
                <FlowerDropper
                  angle={drop.angle}
                  distance={drop.distance}
                  width={drop.width}
                  height={drop.height}
                  rotate={drop.rotate}
                />
              </g>
            ))}
          </g>
          {/* extra small white pills */}
          <g transform={`translate(960 540) rotate(${frame * 1.1})`}>
            {[50, 160, 250, 310].map((angle, i) => {
              const rad = (angle * Math.PI) / 180;
              return (
                <g key={i} transform={`translate(${Math.cos(rad) * 420} ${Math.sin(rad) * 420}) rotate(${angle + 90})`}>
                  <Pill cx={0} cy={0} w={i % 2 === 0 ? 170 : 110} h={i % 2 === 0 ? 34 : 28} rotation={0} color="url(#flower-drop-white)" shadow={false} />
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* quick white flash at each palette snap */}
      {PALETTES.some((p) => Math.abs(t - p.at) < 0.025) ? (
        <AbsoluteFill style={{backgroundColor: '#fff', opacity: 0.06}} />
      ) : null}
    </AbsoluteFill>
  );
};
