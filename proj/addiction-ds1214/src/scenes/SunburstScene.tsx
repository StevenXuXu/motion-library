import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {mixHex, rand} from '../lib';
import {FPS, clamp01, easeInOutCubic, easeOutCubic, lerp, tween} from '../lib';

const SCHEMES: string[][] = [
  ['#F5E33C', '#FF3A9C', '#F8A6C8', '#9B6BFF', '#19C6E8', '#14A85A', '#151515', '#FF6A1F', '#FFEFB8', '#2A76C2'],
  ['#FFD93A', '#19C6E8', '#FF3A9C', '#14A85A', '#F8A6C8', '#FF6A1F', '#151515', '#9B6BFF', '#FFFFFF', '#2A76C2'],
  ['#FF3A9C', '#F5E33C', '#14A85A', '#FFFFFF', '#19C6E8', '#FF6A1F', '#151515', '#F8A6C8', '#9B6BFF', '#FFD93A'],
  ['#19C6E8', '#F5E33C', '#FF6A1F', '#F8A6C8', '#9B6BFF', '#14A85A', '#FFFFFF', '#FF3A9C', '#151515', '#2A76C2'],
  ['#F8A6C8', '#9B6BFF', '#F5E33C', '#19C6E8', '#FF3A9C', '#FFFFFF', '#14A85A', '#FF6A1F', '#151515', '#FFE38A'],
  ['#9B6BFF', '#14A85A', '#FFD93A', '#FF3A9C', '#F8A6C8', '#19C6E8', '#151515', '#FFFFFF', '#FF6A1F', '#F5E33C'],
];

const paletteAt = (t: number) => {
  const speed = 2.9;
  const raw = (t - 24) * speed;
  const pos = ((raw % SCHEMES.length) + SCHEMES.length) % SCHEMES.length;
  const i0 = Math.floor(pos);
  const i1 = (i0 + 1) % SCHEMES.length;
  const f = pos - i0;
  return SCHEMES[i0].map((c, i) => mixHex(c, SCHEMES[i1][i], f));
};

const wedgePath = (
  cx: number,
  cy: number,
  r0: number,
  r1: number,
  a0: number,
  a1: number,
) => {
  const p = (r: number, a: number) => {
    const rad = (a * Math.PI) / 180;
    return `${(cx + Math.cos(rad) * r).toFixed(1)},${(cy + Math.sin(rad) * r).toFixed(1)}`;
  };
  if (r0 <= 0) return `M ${p(0, a0)} L ${p(r1, a0)} L ${p(r1, a1)} Z`;
  return `M ${p(r0, a0)} L ${p(r1, a0)} L ${p(r1, a1)} L ${p(r0, a1)} Z`;
};

const Fan: React.FC<{
  cx: number;
  cy: number;
  count: number;
  r0: number;
  r1: number;
  rotation: number;
  palette: string[];
  shift: number;
  gap: number;
  stroke?: string;
}> = ({cx, cy, count, r0, r1, rotation, palette, shift, gap, stroke = '#111111'}) => {
  const step = 360 / count;
  return (
    <g stroke={stroke} strokeWidth={2.4} strokeLinejoin="round">
      {Array.from({length: count}).map((_, i) => {
        const a0 = rotation + i * step + gap / 2;
        const a1 = rotation + (i + 1) * step - gap / 2;
        return (
          <path
            key={i}
            d={wedgePath(cx, cy, r0, r1, a0, a1)}
            fill={palette[(i + shift) % palette.length]}
          />
        );
      })}
    </g>
  );
};

export const SunburstScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 23.98 + frame / FPS;
  const tt = t - 24;
  const palette = paletteAt(t);
  const bg = palette[(8 + Math.floor(tt * 3.1)) % palette.length].toLowerCase();

  const camRot = lerp(-5, 7, easeInOutCubic(clamp01(tt / 4.1))) + Math.sin(tt * 1.2) * 2;
  const camZoom = 1.04 + 0.2 * easeInOutCubic(clamp01(tt / 4.15)) + 0.02 * Math.sin(tt * 5.2);
  const burstOp = 1 - tween(t, 24.0, 24.16, 0, 1, easeInOutCubic);

  // animated background disks
  const balls: React.ReactNode[] = [];
  for (let k = 0; k < 46; k++) {
    const spawn = 24.02 + k * 0.31;
    const life = 1.1 + rand(k + 5) * 0.5;
    if (t < spawn || t > spawn + life + 0.2) continue;
    const local = clamp01((t - spawn) / 0.28);
    const pop = easeOutCubic(local);
    const fade = 1 - tween(t, spawn + life, spawn + life + 0.22, 0, 1);
    const angle = rand(k * 3.7 + 1) * Math.PI * 2;
    const radius = 240 + rand(k * 5.1 + 2) * 620 + (t - spawn) * 90;
    const x = 960 + Math.cos(angle) * radius;
    const y = 550 + Math.sin(angle) * radius * 0.7;
    const r = 46 + rand(k * 7.3 + 3) * 170;
    const c1 = palette[(k + 1) % palette.length];
    const c2 = palette[(k + 4) % palette.length];
    balls.push(
      <g key={`b${k}`} opacity={fade}>
        <defs>
          <radialGradient id={`sun-ball-${k}`} cx="0.34" cy="0.28" r="0.8">
            <stop offset="0%" stopColor={c1} />
            <stop offset="72%" stopColor={c1} />
            <stop offset="100%" stopColor={c2} />
          </radialGradient>
        </defs>
        <circle cx={x + 10} cy={y + 14} r={r * pop} fill="#000" opacity={0.28} />
        <circle cx={x} cy={y} r={r * pop} fill={`url(#sun-ball-${k})`} />
      </g>,
    );
  }

  const eightT = t - 27.3;
  const eight = eightT > 0;
  const eightPop = easeOutCubic(clamp01(eightT / 0.22));
  const eightX = lerp(1560, 1350, clamp01(eightT / 0.55));
  const eightY = lerp(320, 410, clamp01(eightT / 0.55));

  return (
    <AbsoluteFill style={{backgroundColor: bg, overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <radialGradient id="sun-eight" cx="0.32" cy="0.26" r="0.82">
            <stop offset="0%" stopColor="#FFC04A" />
            <stop offset="55%" stopColor="#FF7A1A" />
            <stop offset="100%" stopColor="#C73000" />
          </radialGradient>
          <radialGradient id="sun-core" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g transform={`translate(960 556) rotate(${camRot}) scale(${camZoom}) translate(-960 -556)`}>
          {/* main layered fans */}
          <Fan cx={960} cy={556} count={54} r0={0} r1={1700} rotation={tt * 14} palette={palette} shift={0} gap={2} />
          <Fan cx={960} cy={556} count={30} r0={230} r1={1500} rotation={-tt * 22 + 30} palette={palette} shift={3} gap={5} />
          <Fan cx={960} cy={556} count={20} r0={120} r1={860} rotation={tt * 36 + 18} palette={palette} shift={5} gap={4} />
          <Fan cx={960} cy={556} count={14} r0={0} r1={420} rotation={-tt * 52} palette={palette} shift={1} gap={6} />
          <Fan cx={960} cy={556} count={10} r0={0} r1={230} rotation={tt * 80} palette={palette} shift={7} gap={8} />

          {/* black / purple speed-ray bursts */}
          {[0, 1, 2].map((j) => {
            const rot = tt * (26 + j * 9) + j * 126;
            return (
              <g key={j} transform={`rotate(${rot} 960 556)`} opacity={0.92}>
                {Array.from({length: 7}).map((_, i) => (
                  <path
                    key={i}
                    d={wedgePath(960, 556, 260, 1700, i * 7.2, i * 7.2 + 3.8)}
                    fill={i % 2 === 0 ? '#0E0C12' : palette[(i + j + 2) % palette.length]}
                    stroke="#0E0C12"
                    strokeWidth={1.5}
                  />
                ))}
              </g>
            );
          })}
        </g>

        {/* huge soft highlight at the vortex centre */}
        <circle cx={960} cy={556} r={480} fill="url(#sun-core)" opacity={0.12 + 0.1 * Math.sin(tt * 4)} />

        {balls}

        {/* tiny tumbling confetti */}
        {Array.from({length: 26}).map((_, i) => {
          const ph = rand(i + 30);
          const a = tt * (0.5 + ph * 1.3) + ph * 9;
          const r = 420 + ph * 440;
          const x = 960 + Math.cos(a) * r;
          const y = 544 + Math.sin(a) * r * 0.62;
          const size = 8 + ph * 20;
          return (
            <rect
              key={i}
              x={-size / 2}
              y={-size * 0.35}
              width={size}
              height={size * 0.7}
              fill={palette[(i + 3) % palette.length]}
              transform={`translate(${x} ${y}) rotate(${a * 54 + i * 20})`}
              opacity={0.85}
            />
          );
        })}

        {/* the lucky 8 ball */}
        {eight ? (
          <g
            transform={`translate(${eightX} ${eightY}) rotate(${-16 + eightT * 36}) scale(${eightPop * (1 - 0.3 * clamp01(eightT / 0.8))})`}
            opacity={1 - tween(t, 28.02, 28.18, 0, 1)}
          >
            <defs>
              <radialGradient id="sun-eight-face" cx="0.32" cy="0.26" r="0.82">
                <stop offset="0%" stopColor="#FFD8A0" />
                <stop offset="55%" stopColor="#FF7A1A" />
                <stop offset="100%" stopColor="#B82A00" />
              </radialGradient>
            </defs>
            <ellipse cx={28} cy={42} rx={150} ry={140} fill="#000" opacity={0.35} />
            <circle r={150} fill="url(#sun-eight)" stroke="#7E2000" strokeWidth={3} />
            <g transform="rotate(8)">
              <ellipse cx={0} cy={-52} rx={40} ry={52} fill="#FFF3D2" />
              <ellipse cx={0} cy={54} rx={42} ry={54} fill="#FFF3D2" />
              <ellipse cx={0} cy={-52} rx={16} ry={26} fill="#D54100" />
              <ellipse cx={0} cy={54} rx={17} ry={27} fill="#D54100" />
            </g>
            <ellipse cx={-86} cy={-98} rx={42} ry={14} fill="#FFD9A2" opacity={0.35} transform="rotate(-32 -86 -98)" />
          </g>
        ) : null}

        {/* burst overlay at the very start */}
        <g opacity={burstOp}>
          <rect width={1920} height={1080} fill="#F2E93A" />
          <polygon points="0,0 1400,0 0,1080" fill="#FBA6C7" />
          <polygon points="1920,1080 700,1080 1920,0" fill="#FCA4C8" />
          <polygon points="0,1080 600,0 960,0" fill="#25C2E4" opacity={0.85} />
          <polygon points="1920,0 1320,1080 960,1080" fill="#B98DF5" opacity={0.85} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
