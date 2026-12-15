import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {
  FPS,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  rand,
  randRange,
  tween,
} from '../lib';
import {DeskMan} from '../components/BathroomArt';

const pop = (t: number, at: number, damping = 10, stiffness = 200) => {
  if (t < at) return 0;
  return spring({
    frame: Math.round((t - at) * FPS),
    fps: FPS,
    config: {damping, stiffness, mass: 0.55},
    durationInFrames: Math.round(0.6 * FPS),
  });
};

type Paper = {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  lines: number;
  rot: number;
  at: number;
  seed: number;
};

const CREAM = '#F2F0E4';
const GREY = '#8D8D8D';

const makeStack = (
  side: 'left' | 'right',
  count: number,
  startAt: number,
  endAt: number,
  seedBase: number,
): Paper[] => {
  const papers: Paper[] = [];
  for (let i = 0; i < count; i++) {
    const r = (k: number) => rand(seedBase + i * 11.3 + k);
    const s = seedBase + i;
    const isColor = r(1) < 0.36;
    const colors = ['#16A279', '#E8502A', '#9575F5', '#0098C4', '#FFD21E', '#FF8FB7', '#F2F0E4', '#F2F0E4'];
    const color = isColor ? colors[Math.floor(r(2) * colors.length) % 6] : CREAM;
    const w = side === 'left' ? randRange(s + 3, 150, 250) : randRange(s + 3, 110, 190);
    const h = randRange(s + 4, 24, 52);
    const at = startAt + ((endAt - startAt) * i) / Math.max(1, count - 1) + r(5) * 0.12;
    const level = Math.floor(i / 2);
    const baseX = side === 'left' ? 800 : 1235;
    const baseY = side === 'left' ? 440 + level * 27 : 470 + level * 27;
    papers.push({
      x: baseX + randRange(s + 6, -55, 55) + (i % 2 === 0 ? -40 : 20),
      y: baseY + randRange(s + 7, -18, 18),
      w,
      h,
      color,
      lines: isColor ? 0 : Math.floor(randRange(s + 8, 1, 4)),
      rot: randRange(s + 9, -5, 5),
      at,
      seed: s,
    });
  }
  return papers;
};

const PAPERS: Paper[] = [
  ...makeStack('left', 20, 11.42, 14.3, 3.1),
  ...makeStack('right', 15, 11.55, 14.34, 40.7),
];

const PaperBlock: React.FC<{p: Paper; t: number}> = ({p, t}) => {
  const s = pop(t, p.at, 10, 210);
  if (s <= 0.001) return null;
  const shift = Math.max(0, t - p.at);
  return (
    <g
      transform={`translate(${p.x + Math.sin(t * 1.6 + p.seed) * 2} ${p.y - 8 * (1 - Math.min(1, shift / 0.4))}) rotate(${p.rot}) scale(${s})`}
    >
      <rect x={-p.w / 2 + 4} y={-p.h / 2 + 5} width={p.w} height={p.h} fill="#08100A" opacity={0.55} />
      <rect
        x={-p.w / 2}
        y={-p.h / 2}
        width={p.w}
        height={p.h}
        fill={p.color}
        stroke="#121212"
        strokeWidth={2.4}
      />
      {Array.from({length: p.lines}).map((_, i) => (
        <line
          key={i}
          x1={-p.w / 2 + 18}
          y1={-p.h / 2 + 13 + i * 12}
          x2={-p.w / 2 + 18 + p.w * (0.4 + 0.4 * rand(p.seed + i))}
          y2={-p.h / 2 + 13 + i * 12}
          stroke={GREY}
          strokeWidth={2.4}
        />
      ))}
    </g>
  );
};

const Flame: React.FC<{
  points: string;
  fill: string;
  stroke?: string;
  transform?: string;
}> = ({points, fill, stroke = '#151515', transform}) => (
  <polygon points={points} fill={fill} stroke={stroke} strokeWidth={3} strokeLinejoin="round" transform={transform} />
);

export const DeskScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 11.05 + frame / FPS;

  const settle = easeOutCubic(clamp01((t - 11.05) / 0.7));
  const zoom = lerp(1.16, 1.0, settle) + 0.045 * clamp01((t - 11.8) / 2.8);
  const focusY = lerp(505, 540, settle) + 2 * Math.sin(t * 1.4);
  const fire = clamp01((t - 11.1) / 3.5);
  const wildFire = easeInOutCubic(clamp01((t - 13.3) / 1.35));

  const leftFlameH = lerp(40, 240, easeOutCubic(fire)) + 260 * wildFire;
  const leftFlameY = 868;
  const jitter = Math.sin(t * 13) * 4 + Math.sin(t * 7.3) * 6;

  return (
    <AbsoluteFill style={{backgroundColor: '#FF6300', overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <radialGradient id="deskBg" cx="0.5" cy="0.48" r="0.7">
            <stop offset="0%" stopColor="#FF7A10" />
            <stop offset="55%" stopColor="#FF6300" />
            <stop offset="100%" stopColor="#FF5A00" />
          </radialGradient>
          <clipPath id="floorClip">
            <rect x={0} y={0} width={1920} height={869} />
          </clipPath>
        </defs>
        <rect width={1920} height={1080} fill="url(#deskBg)" />

        <g
          transform={`translate(${960 + Math.sin(t * 6.9) * (wildFire * 7)} ${540 + Math.cos(t * 7.7) * (wildFire * 4)}) rotate(${Math.sin(t * 8) * wildFire * 0.4}) scale(${zoom}) translate(-960 ${-focusY})`}
        >
          {/* back flames grow with the fire */}
          <g clipPath="url(#floorClip)">
            <g transform={`translate(0 ${leftFlameY}) scale(1 ${leftFlameH / 240}) translate(0 ${-leftFlameY})`}>
              <Flame
                points="40,868 160,600 280,700 340,544 470,720 540,548 660,760 760,690 800,868"
                fill="#F4EB7F"
                transform={`translate(${jitter} 0)`}
              />
              {wildFire > 0.05 ? (
                <Flame
                  points="70,868 250,620 350,760 470,540 590,760 760,640 880,868"
                  fill="#F4EB7F"
                  transform={`translate(${-jitter * 1.4} 0)`}
                />
              ) : null}
            </g>
          </g>

          <DeskMan t={t} />

          {/* paper avalanche */}
          <g>
            {PAPERS.map((p, i) => (
              <PaperBlock key={i} p={p} t={t} />
            ))}
          </g>

          {/* growing right-hand pink fire */}
          <g clipPath="url(#floorClip)">
            <g transform={`translate(0 868) scale(1 ${0.82 + 0.28 * easeOutCubic(fire)}) translate(0 -868)`}>
              <Flame
                points="1300,868 1330,760 1400,700 1380,620 1470,560 1500,620 1570,540 1600,640 1700,580 1730,700 1800,660 1820,868"
                fill="#F9A5C8"
                transform={`translate(${Math.sin(t * 3.1) * 8} 0)`}
              />
              <Flame
                points="1360,868 1430,740 1540,700 1560,600 1660,700 1750,730 1800,868"
                fill="#F4EB7F"
                transform={`translate(${Math.sin(t * 3.6 + 1) * 6} 0) scale(1 0.9) translate(0 86)`}
              />
              <Flame
                points="1450,868 1500,790 1560,820 1620,760 1680,810 1740,868"
                fill="#17A7D4"
                transform={`translate(${Math.sin(t * 4.1 + 2) * 4} 0)`}
              />
            </g>
          </g>

          {/* last-moment yellow flash on the left */}
          <g clipPath="url(#floorClip)" opacity={wildFire}>
            <Flame
              points={`20,868 ${120 - jitter},${520 - wildFire * 160} ${230 + jitter},640 ${340 - jitter},440 ${455},660 ${580},500 ${700 + jitter},700 ${800},600 820,868`}
              fill="#F6EE9A"
            />
          </g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
