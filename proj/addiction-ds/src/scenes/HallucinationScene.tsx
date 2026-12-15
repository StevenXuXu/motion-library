import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {BurstIcon, BurstIconType} from '../components/IconSet';
import {Pill, Sphere, Sparkle, Starburst} from '../components/CandyArt';
import {clamp, easeInOut, easeOut} from '../lib/anim';

/* ------------------------------------------------------------------ */
/*  Ray geometry                                                       */
/* ------------------------------------------------------------------ */

const rayPath = (
  index: number,
  count: number,
  frame: number,
  wave: number,
  outer = 2700,
  overlap = 1.05,
) => {
  const base = (index / count) * Math.PI * 2;
  const half = (Math.PI / count) * overlap;
  const segments = 24;
  const upper: string[] = [];
  const lower: string[] = [];
  for (let k = 1; k <= segments; k++) {
    const s = k / segments;
    const r = s * outer;
    const phase = frame * 0.055 + index * 0.8;
    const waveA = Math.sin(s * Math.PI * 3.3 + phase) * wave * s * 1.8;
    const waveB = Math.sin(s * Math.PI * 3.3 + phase + 1.15) * wave * s * 1.45;
    const a1 = base - half + waveA;
    const a2 = base + half + waveB;
    upper.push(`${Math.cos(a1) * r} ${Math.sin(a1) * r}`);
    lower.push(`${Math.cos(a2) * r} ${Math.sin(a2) * r}`);
  }
  return `M 0 0 L ${upper.join(' L ')} L ${lower.reverse().join(' L ')} Z`;
};

const WavyRays: React.FC<{
  frame: number;
  colors: string[];
  wave: number;
  stroke?: boolean;
  count?: number;
}> = ({frame, colors, wave, stroke = false, count = 9}) => (
  <g transform={`translate(960 540) rotate(${frame * 0.75})`}>
    {Array.from({length: count}).map((_, i) => (
      <path
        key={i}
        d={rayPath(i, count, frame, wave)}
        fill={colors[i % colors.length]}
        stroke={stroke ? '#160e17' : 'none'}
        strokeWidth={stroke ? 4 : 0}
      />
    ))}
  </g>
);

const SoftRays: React.FC<{
  frame: number;
  triples: [string, string, string][];
  wave: number;
  prefix: string;
  count?: number;
}> = ({frame, triples, wave, prefix, count = 8}) => (
  <g transform={`translate(960 540) rotate(${-frame * 0.55})`}>
    <defs>
      {Array.from({length: count}).map((_, i) => {
        const a = (i / count) * Math.PI * 2;
        const triple = triples[i % triples.length];
        return (
          <linearGradient
            key={i}
            id={`${prefix}-${i}`}
            gradientUnits="userSpaceOnUse"
            x1={0}
            y1={0}
            x2={Math.cos(a) * 1200}
            y2={Math.sin(a) * 1200}
          >
            <stop offset="0" stopColor={triple[0]} />
            <stop offset="0.48" stopColor={triple[1]} />
            <stop offset="1" stopColor={triple[2]} />
          </linearGradient>
        );
      })}
    </defs>
    {Array.from({length: count}).map((_, i) => (
      <path
        key={i}
        d={rayPath(i, count, frame, wave, 2700, 1.0)}
        fill={`url(#${prefix}-${i})`}
        stroke="#0c0b12"
        strokeOpacity={0.15}
        strokeWidth={3}
      />
    ))}
  </g>
);

const CenterSpark: React.FC<{frame: number}> = ({frame}) => (
  <g transform={`translate(960 540)`}>
    <circle r={150} fill="#fff" opacity={0.14} />
    <circle r={70} fill="#fff" opacity={0.2} />
    <g transform={`rotate(${frame * 3.2})`}>
      <polygon
        points={Array.from({length: 24})
          .map((_, i) => {
            const a = (Math.PI * i) / 12;
            const r = i % 2 === 0 ? 76 : 26;
            return `${Math.cos(a) * r},${Math.sin(a) * r}`;
          })
          .join(' ')}
        fill="#fffdf3"
        stroke="#1a1017"
        strokeWidth={2}
      />
    </g>
    <circle r={16} fill="#111015" />
    <circle cx={-4} cy={-4} r={3} fill="#fff" opacity={0.5} />
  </g>
);

/* ------------------------------------------------------------------ */
/*  Definitions of each rapid-fire station                             */
/* ------------------------------------------------------------------ */

type IconDatum = {type: BurstIconType; x: number; y: number; scale: number; rot: number};
type SoftSphere = {id: string; x: number; y: number; r: number; a: string; b: string};
type CardDatum = {x: number; y: number; w: number; h: number; rot: number; color: string; lines?: boolean};

type Look = {
  at: number;
  mode: 'rays' | 'soft' | 'space' | 'cards' | 'blue';
  bg: string;
  rays?: string[];
  stroke?: boolean;
  wave?: number;
  count?: number;
  triples?: [string, string, string][];
  icons?: IconDatum[];
  spheres?: SoftSphere[];
  cards?: CardDatum[];
  pills?: {x: number; y: number; w: number; h: number; rot: number; color: string}[];
};

const LOOKS: Look[] = [
  {
    at: 0,
    mode: 'rays',
    bg: '#ff8bd0',
    rays: ['#ffd83e', '#ff3bc4', '#ff8bd0', '#ffe13e', '#00b6c4', '#ff3bc4'],
    count: 9,
    wave: 0.035,
    stroke: true,
  },
  {
    at: 0.16,
    mode: 'rays',
    bg: '#f4d76d',
    rays: ['#ffd83c', '#ff2eb9', '#ff9bd3', '#ffe16a', '#ff34bf', '#ffd83c'],
    count: 9,
    wave: 0.075,
    stroke: true,
    icons: [
      {type: 'cloud', x: 388, y: 190, scale: 1.4, rot: -8},
      {type: 'leaf', x: 310, y: 730, scale: 1.3, rot: 26},
      {type: 'heart', x: 1092, y: 470, scale: 0.62, rot: 18},
      {type: 'pencil', x: 790, y: 300, scale: 0.8, rot: 14},
      {type: 'bubble', x: 1438, y: 422, scale: 0.86, rot: 8},
      {type: 'mail', x: 1526, y: 856, scale: 0.6, rot: -10},
    ],
    pills: [
      {x: 1260, y: 640, w: 90, h: 40, rot: 20, color: '#f7ef62'},
      {x: 1270, y: 250, w: 270, h: 34, rot: 15, color: '#f8f2dc'},
    ],
  },
  {
    at: 0.39,
    mode: 'rays',
    bg: '#ff3bc5',
    rays: ['#ffd83c', '#ff3c1e', '#ffd83c', '#b13fe9', '#ff6e22', '#ff3cc8', '#ff3c1e'],
    count: 10,
    wave: 0.05,
    stroke: true,
    icons: [
      {type: 'clock', x: 744, y: 306, scale: 1.3, rot: -10},
      {type: 'megaphone', x: 1238, y: 248, scale: 1.45, rot: 10},
      {type: 'planet', x: 628, y: 676, scale: 1.0, rot: -24},
      {type: 'star', x: 854, y: 464, scale: 0.5, rot: 18},
      {type: 'pizza', x: 572, y: 790, scale: 0.72, rot: 12},
      {type: 'ticket', x: 1444, y: 632, scale: 0.7, rot: 8},
    ],
    pills: [{x: 1456, y: 856, w: 170, h: 42, rot: 20, color: '#ff6b28'}],
  },
  {
    at: 0.6,
    mode: 'rays',
    bg: '#ff5a14',
    rays: ['#ffd52c', '#ff5813', '#16b9c6', '#ffd52c', '#ff7fc9', '#ff5a14', '#0f48dd'],
    count: 10,
    wave: 0.06,
    stroke: true,
    icons: [
      {type: 'tv', x: 480, y: 446, scale: 1.3, rot: -10},
      {type: 'notebook', x: 1132, y: 264, scale: 1.1, rot: 14},
      {type: 'book', x: 788, y: 508, scale: 0.86, rot: -10},
      {type: 'ticket', x: 952, y: 368, scale: 0.62, rot: 32},
      {type: 'box', x: 472, y: 716, scale: 0.76, rot: -6},
      {type: 'megaphone', x: 1370, y: 716, scale: 0.66, rot: 22},
    ],
    pills: [
      {x: 1006, y: 772, w: 140, h: 38, rot: -12, color: '#ffd63c'},
      {x: 1500, y: 314, w: 180, h: 28, rot: 26, color: '#f7f0dd'},
    ],
  },
  {
    at: 0.81,
    mode: 'rays',
    bg: '#dff1db',
    rays: ['#0ca7ae', '#f7ecd5', '#42cb60', '#f4f0e0', '#f2d83b', '#ff8fca', '#16b4b3'],
    count: 9,
    wave: 0.06,
    stroke: true,
    icons: [
      {type: 'paint', x: 1274, y: 330, scale: 1.25, rot: -10},
      {type: 'tablet', x: 408, y: 428, scale: 1.16, rot: -14},
      {type: 'photo', x: 946, y: 438, scale: 0.86, rot: 12},
      {type: 'pencil', x: 542, y: 782, scale: 0.84, rot: 26},
      {type: 'book', x: 1396, y: 650, scale: 0.82, rot: 8},
      {type: 'bubble', x: 1168, y: 800, scale: 0.54, rot: -16},
    ],
    pills: [
      {x: 1562, y: 366, w: 160, h: 32, rot: 34, color: '#f6ee57'},
      {x: 760, y: 236, w: 120, h: 34, rot: 18, color: '#f8f2df'},
    ],
  },
  {
    at: 1.02,
    mode: 'space',
    bg: '#053bce',
    rays: ['#0634df', '#103fe8', '#041e8f', '#2d55e2', '#06156d', '#4527b5', '#0a46ee'],
    count: 9,
    wave: 0.06,
    stroke: false,
    spheres: [
      {id: 'h-space-moon', x: 1484, y: 178, r: 130, a: '#86f0ff', b: '#1aa7cf'},
      {id: 'h-space-purple', x: 1170, y: 258, r: 150, a: '#e4a3ff', b: '#7133da'},
      {id: 'h-space-cyan', x: 292, y: 246, r: 118, a: '#7ff0ff', b: '#1e9ede'},
      {id: 'h-space-yellow', x: 350, y: 786, r: 156, a: '#fff29a', b: '#ffbd34'},
      {id: 'h-space-green', x: 1450, y: 780, r: 112, a: '#bcf79b', b: '#25c17d'},
    ],
    pills: [
      {x: 1500, y: 540, w: 250, h: 46, rot: 24, color: '#f6d83c'},
      {x: 602, y: 628, w: 210, h: 34, rot: -22, color: '#ff5dc8'},
      {x: 790, y: 260, w: 140, h: 24, rot: 18, color: '#aef5ff'},
    ],
  },
  {
    at: 1.23,
    mode: 'soft',
    bg: '#0b7dca',
    triples: [
      ['#ff8c1a', '#ffdf30', '#2ddc78'],
      ['#ffcf7e', '#ff72c7', '#a96bff'],
      ['#fff4a2', '#ffdf39', '#ff72c7'],
      ['#fff6a2', '#ffe143', '#2cdb7c'],
      ['#ff9b1a', '#ff5c42', '#ff3dc0'],
      ['#f4f0b8', '#ff9aa6', '#bfa0ff'],
      ['#ffe15a', '#ffd12f', '#27c6c4'],
      ['#ffb347', '#ff6f67', '#9b62f2'],
    ],
    wave: 0.1,
    spheres: [
      {id: 'h-soft-purple', x: 738, y: 476, r: 94, a: '#ffb1e3', b: '#6e38d8'},
      {id: 'h-soft-blue', x: 1476, y: 566, r: 150, a: '#9dffb5', b: '#2255c9'},
      {id: 'h-soft-orange', x: 1130, y: 742, r: 178, a: '#ffdba6', b: '#ff5b5d'},
      {id: 'h-soft-yellow', x: 1004, y: 476, r: 35, a: '#fff2a4', b: '#ffe11d'},
    ],
    pills: [
      {x: 560, y: 330, w: 390, h: 46, rot: -28, color: '#ff8bd7'},
      {x: 1400, y: 360, w: 400, h: 48, rot: 24, color: '#ff70d0'},
      {x: 930, y: 834, w: 390, h: 44, rot: 64, color: '#65e4a3'},
    ],
  },
  {
    at: 1.44,
    mode: 'rays',
    bg: '#ff49c9',
    rays: ['#ffd83c', '#0b45d7', '#ff8bd0', '#00b6c7', '#ff35bd', '#1a50e4', '#ffe04a'],
    count: 9,
    wave: 0.05,
    stroke: true,
    icons: [
      {type: 'cloud', x: 1484, y: 824, scale: 0.8, rot: 6},
      {type: 'bubble', x: 372, y: 334, scale: 0.72, rot: -10},
      {type: 'heart', x: 1470, y: 520, scale: 0.6, rot: 12},
    ],
    spheres: [
      {id: 'h-g-pink', x: 614, y: 184, r: 220, a: '#ffd6ee', b: '#ff55bd'},
      {id: 'h-g-green', x: 873, y: 265, r: 92, a: '#c5ff9a', b: '#27c662'},
      {id: 'h-g-orange', x: 532, y: 856, r: 252, a: '#ffd899', b: '#ff6a22'},
      {id: 'h-g-cyan', x: 880, y: 690, r: 100, a: '#9bffef', b: '#09b6af'},
    ],
    pills: [
      {x: 1410, y: 400, w: 280, h: 40, rot: 14, color: '#f5dd44'},
      {x: 1228, y: 684, w: 240, h: 44, rot: -24, color: '#f5dc40'},
    ],
  },
  {
    at: 1.65,
    mode: 'rays',
    bg: '#ff6a17',
    rays: ['#ff5c14', '#12cbd6', '#ffd63a', '#ff7bc7', '#168fe8', '#ff8d4d', '#ffd63a'],
    count: 10,
    wave: 0.07,
    stroke: true,
    icons: [
      {type: 'bubble', x: 1060, y: 408, scale: 0.8, rot: -8},
      {type: 'heart', x: 1174, y: 306, scale: 0.6, rot: 12},
      {type: 'note', x: 1360, y: 438, scale: 0.86, rot: 10},
      {type: 'camera', x: 622, y: 556, scale: 1.04, rot: -18},
      {type: 'phone', x: 806, y: 744, scale: 0.9, rot: 18},
      {type: 'leaf', x: 420, y: 352, scale: 0.94, rot: -28},
      {type: 'clock', x: 250, y: 700, scale: 0.72, rot: 10},
    ],
    pills: [
      {x: 540, y: 230, w: 310, h: 34, rot: -8, color: '#f8f2df'},
      {x: 1440, y: 760, w: 280, h: 40, rot: 20, color: '#ffd83e'},
    ],
  },
  {
    at: 1.86,
    mode: 'cards',
    bg: '#ff42c7',
    rays: ['#0a0810', '#0b4be0', '#ff3aa2', '#f3d83e', '#0d0b15', '#08b4c6', '#ff80d2'],
    count: 9,
    wave: 0.06,
    stroke: true,
    cards: [
      {x: 430, y: 360, w: 360, h: 240, rot: -18, color: '#f4eedb', lines: true},
      {x: 1440, y: 400, w: 330, h: 230, rot: 14, color: '#f6f0dd', lines: true},
      {x: 690, y: 744, w: 300, h: 210, rot: 20, color: '#08070b'},
      {x: 1220, y: 736, w: 330, h: 190, rot: -16, color: '#09080d'},
      {x: 1560, y: 792, w: 250, h: 180, rot: 8, color: '#f3d93e', lines: true},
    ],
    spheres: [
      {id: 'h-c-orange', x: 1000, y: 390, r: 75, a: '#ffd89f', b: '#ff5c1e'},
      {id: 'h-c-small', x: 760, y: 480, r: 35, a: '#fff2b6', b: '#ffd63c'},
    ],
  },
  {
    at: 2.06,
    mode: 'rays',
    bg: '#ff58c8',
    rays: ['#ffe13c', '#0bb7c3', '#ff7dc9', '#0f0c14', '#18d17a', '#ffdf37', '#0b4cd8'],
    count: 10,
    wave: 0.06,
    stroke: true,
    spheres: [
      {id: 'h-s-pink', x: 480, y: 228, r: 190, a: '#ffe1f1', b: '#ff7bc8'},
      {id: 'h-s-orange', x: 436, y: 910, r: 210, a: '#ffd49a', b: '#ff5226'},
      {id: 'h-s-purple', x: 1410, y: 276, r: 150, a: '#d5b6ff', b: '#6b33db'},
      {id: 'h-s-cyan', x: 1540, y: 760, r: 160, a: '#a6fff4', b: '#0a9fc0'},
    ],
    pills: [
      {x: 1180, y: 480, w: 330, h: 40, rot: 8, color: '#0bb8c4'},
      {x: 1210, y: 330, w: 260, h: 40, rot: -24, color: '#ffdc32'},
    ],
  },
  {
    at: 2.26,
    mode: 'soft',
    bg: '#1cc45e',
    triples: [
      ['#ff95c8', '#ff66bf', '#9a4fe0'],
      ['#ffcd3e', '#ff7d2e', '#ff5ac8'],
      ['#ff6d2a', '#ffd33d', '#ffe987'],
      ['#8cd56c', '#ff7ec6', '#a56df4'],
      ['#ff8acb', '#ff5a8d', '#7d4bd8'],
      ['#ffd2a6', '#ff9266', '#bd7ef1'],
      ['#ff8bd4', '#ff4a9c', '#7c3bd4'],
      ['#9cd978', '#ff7bc6', '#b265ee'],
    ],
    wave: 0.12,
    icons: [
      {type: 'cloud', x: 342, y: 358, scale: 1.0, rot: -8},
      {type: 'bubble', x: 1004, y: 374, scale: 0.76, rot: 8},
      {type: 'phone', x: 1216, y: 690, scale: 0.84, rot: -24},
      {type: 'leaf', x: 1432, y: 824, scale: 0.86, rot: 16},
      {type: 'ticket', x: 424, y: 790, scale: 0.72, rot: -16},
    ],
    spheres: [
      {id: 'h-grn-purple', x: 620, y: 244, r: 160, a: '#ffd3f3', b: '#7a37d9'},
      {id: 'h-grn-green', x: 1420, y: 524, r: 130, a: '#d1ffc0', b: '#3bc97e'},
    ],
    pills: [
      {x: 692, y: 654, w: 280, h: 46, rot: 30, color: '#ffcf39'},
      {x: 944, y: 820, w: 370, h: 40, rot: 4, color: '#ff5dc0'},
    ],
  },
  {at: 2.39, mode: 'blue', bg: '#063df5'},
];

/* ------------------------------------------------------------------ */
/*  Cards and the final blue stage                                     */
/* ------------------------------------------------------------------ */

const FloatingCards: React.FC<{cards: CardDatum[]}> = ({cards}) => (
  <g>
    {cards.map((card, i) => (
      <g key={i} transform={`translate(${card.x} ${card.y}) rotate(${card.rot})`}>
        <rect x={-card.w / 2 + 14} y={-card.h / 2 + 18} width={card.w} height={card.h} rx={8} fill="#190a21" opacity={0.35} />
        <rect x={-card.w / 2} y={-card.h / 2} width={card.w} height={card.h} rx={8} fill={card.color} stroke="#170e1c" strokeWidth={5} />
        {card.lines ? (
          <g stroke="#1a131b" strokeWidth={5} opacity={0.75}>
            <line x1={-card.w * 0.34} y1={-card.h * 0.22} x2={card.w * 0.1} y2={-card.h * 0.22} />
            <line x1={-card.w * 0.34} y1={0} x2={card.w * 0.26} y2={0} />
            <line x1={-card.w * 0.34} y1={card.h * 0.22} x2={card.w * 0.04} y2={card.h * 0.22} />
          </g>
        ) : null}
      </g>
    ))}
  </g>
);

const BlueStage: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / 24;
  const lineIn = interpolate(t, [2.52, 2.62], [0, 1], clamp);
  return (
    <g>
      <rect width={1920} height={1080} fill="#063df5" />
      <circle cx={990} cy={548} r={430} fill="none" stroke="#bfd9ff" strokeWidth={4} opacity={0.5} />
      <circle cx={990} cy={548} r={286} fill="none" stroke="#bfd9ff" strokeWidth={3} opacity={0.22} />
      <g transform="translate(816 552)">
        {[
          {a0: 195, a1: 252, c: '#ffd12d'},
          {a0: 252, a1: 294, c: '#ff24d8'},
          {a0: 294, a1: 334, c: '#fc5b25'},
          {a0: 156, a1: 196, c: '#000000'},
          {a0: 96, a1: 156, c: '#ffd12d'},
          {a0: 58, a1: 96, c: '#ff24d8'},
          {a0: 18, a1: 58, c: '#b36aff'},
        ].map((wedge, i) => {
          const p1 = `${Math.cos((wedge.a0 * Math.PI) / 180) * 2400} ${Math.sin((wedge.a0 * Math.PI) / 180) * 2400}`;
          const p2 = `${Math.cos((wedge.a1 * Math.PI) / 180) * 2400} ${Math.sin((wedge.a1 * Math.PI) / 180) * 2400}`;
          return <polygon key={i} points={`0,0 ${p1} ${p2}`} fill={wedge.c} />;
        })}
        <circle r={72} fill="#063df5" stroke="#bfd9ff" strokeWidth={4} opacity={0.8} />
        <circle r={34} fill="#bfd9ff" opacity={0.3} />
      </g>
      {/* thin crossing lines at the very end */}
      <g opacity={lineIn} stroke="#f5d33b" strokeWidth={6} strokeLinecap="round">
        <line x1={-80} y1={260} x2={1990} y2={720} />
        <line x1={530} y1={-80} x2={980} y2={1140} stroke="#f7f2da" />
        <line x1={2060} y1={820} x2={2240} y2={900} stroke="#ff39d0" />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ */
/*  Scene                                                              */
/* ------------------------------------------------------------------ */

/**
 * 40.58 – 43.25s
 * A content supernova: wavy rays of pure colour flip twelve times in two and a
 * half seconds, carrying clocks, books, cameras, phones, planets, hearts and
 * fountains of rainbow light before snapping to a blue game-show stage.
 */
export const HallucinationScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  let lookIndex = 0;
  for (let i = 0; i < LOOKS.length; i++) {
    if (t >= LOOKS[i].at) lookIndex = i;
  }
  const look = LOOKS[lookIndex];
  const age = t - look.at;
  const pop = interpolate(age, [0, 0.12], [0.72, 1], {...clamp, easing: easeOut});
  const zoom = 1 + Math.sin(age * 9) * 0.018;

  return (
    <AbsoluteFill style={{backgroundColor: look.bg, overflow: 'hidden'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        {look.mode === 'blue' ? (
          <BlueStage frame={frame} />
        ) : (
          <g transform={`translate(960 540) scale(${zoom}) translate(-960 -540)`}>
            {look.mode === 'soft' ? (
              <SoftRays frame={frame} triples={look.triples ?? [['#ffcc33', '#ff77c8', '#8d52e6']]} wave={look.wave ?? 0.07} prefix={`hall-soft-${lookIndex}`} count={look.count ?? 8} />
            ) : (
              <WavyRays
                frame={frame}
                colors={look.rays ?? ['#ffd83a', '#ff4dc4']}
                wave={look.wave ?? 0.055}
                stroke={look.stroke}
                count={look.count ?? 9}
              />
            )}
            {look.mode === 'space' ? (
              <g>
                {/* rings around the big planets */}
                <ellipse cx={340} cy={770} rx={260} ry={62} fill="none" stroke="#ffe758" strokeWidth={22} transform="rotate(-24 340 770)" />
                <ellipse cx={1460} cy={196} rx={210} ry={48} fill="none" stroke="#e7b6ff" strokeWidth={16} transform="rotate(18 1460 196)" />
                <ellipse cx={284} cy={238} rx={210} ry={48} fill="none" stroke="#95e7ff" strokeWidth={16} transform="rotate(-30 284 238)" />
              </g>
            ) : null}
            {look.mode === 'cards' ? <FloatingCards cards={look.cards ?? []} /> : null}
            {(look.spheres ?? []).map((sphere, i) => (
              <g key={sphere.id} transform={`translate(0 ${Math.sin(t * 4 + i) * 7})`}>
                <Sphere id={sphere.id} cx={sphere.x} cy={sphere.y} r={sphere.r} a={sphere.a} b={sphere.b} />
              </g>
            ))}
            {(look.pills ?? []).map((pill, i) => (
              <g key={i} transform={`rotate(${Math.sin(t * 5 + i) * 3} ${pill.x} ${pill.y})`}>
                <Pill cx={pill.x} cy={pill.y} w={pill.w} h={pill.h} rotation={pill.rot} color={pill.color} />
              </g>
            ))}
            {(look.icons ?? []).map((ic, i) => (
              <BurstIcon
                key={i}
                type={ic.type}
                x={ic.x}
                y={ic.y}
                scale={ic.scale * pop}
                rotation={ic.rot + Math.sin(age * 7 + i) * 4}
                opacity={1}
              />
            ))}
            <CenterSpark frame={frame} />
            {/* extra dark rectangles/cards in card look */}
            {look.mode === 'cards' ? (
              <g>
                <BurstIcon type="star" x={1010} y={520} scale={0.46} rotation={12} />
              </g>
            ) : null}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
