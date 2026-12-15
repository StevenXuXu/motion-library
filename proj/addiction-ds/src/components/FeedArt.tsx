import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp} from '../lib/anim';

/* ------------------------------------------------------------------ */
/*  Speech bubbles                                                     */
/* ------------------------------------------------------------------ */

const BUBBLE_PATH =
  'M 82 8 C 38 8 8 42 8 88 C 8 135 35 166 80 168 L 224 168 L 264 222 L 268 168 C 320 168 356 135 356 88 C 356 40 320 8 272 8 Z';

export const CyanBubble: React.FC = () => {
  const frame = useCurrentFrame();
  const breathe = 1 + Math.sin(frame / 18) * 0.012;
  return (
    <svg
      viewBox="0 0 380 250"
      width={380}
      height={250}
      style={{overflow: 'visible', scale: breathe, rotate: `${Math.sin(frame / 24) * 1.2}deg`}}
    >
      <defs>
        <linearGradient id="bubble-cyan" x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0" stopColor="#39e5d8" />
          <stop offset="0.45" stopColor="#73ebaa" />
          <stop offset="1" stopColor="#c9ee48" />
        </linearGradient>
      </defs>
      <path d={BUBBLE_PATH} fill="#052e20" opacity={0.35} transform="translate(7 9)" />
      <path d={BUBBLE_PATH} fill="url(#bubble-cyan)" stroke="#143a2b" strokeWidth={2.4} />
      <path
        d="M 46 52 C 72 30 120 24 155 27"
        fill="none"
        stroke="#b7fff5"
        strokeWidth={5}
        strokeLinecap="round"
        opacity={0.45}
      />
    </svg>
  );
};

const BARS = [
  {x: 178, y: 78, w: 50},
  {x: 234, y: 78, w: 30},
  {x: 200, y: 102, w: 110},
  {x: 210, y: 126, w: 232},
];

export const OrangeBubble: React.FC<{startFrame: number}> = ({startFrame}) => {
  const frame = useCurrentFrame();
  return (
    <svg viewBox="0 0 480 260" width={480} height={260} style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="bubble-orange" x1="0.1" y1="0.1" x2="0.3" y2="1">
          <stop offset="0" stopColor="#ff3b08" />
          <stop offset="0.48" stopColor="#ff5116" />
          <stop offset="1" stopColor="#ffb943" />
        </linearGradient>
        <radialGradient id="bubble-orange-dots" cx="0.3" cy="0.92" r="0.8">
          <stop offset="0" stopColor="#ffc64e" stopOpacity={0.55} />
          <stop offset="0.6" stopColor="#ffc64e" stopOpacity={0.12} />
          <stop offset="1" stopColor="#ffc64e" stopOpacity={0} />
        </radialGradient>
      </defs>
      <path
        d={BUBBLE_PATH}
        fill="#1b0e07"
        opacity={0.3}
        transform="translate(8 10) scale(1.22 1.03)"
      />
      <g transform="scale(1.22 1.03)">
        <path d={BUBBLE_PATH} fill="url(#bubble-orange)" stroke="#31190c" strokeWidth={2.2} />
        <path d={BUBBLE_PATH} fill="url(#bubble-orange-dots)" />
      </g>
      {BARS.map((bar, index) => {
        const start = startFrame + 14 + index * 4;
        const x = interpolate(frame, [start, start + 9], [0, 1], clamp);
        const y = interpolate(frame, [start, start + 9], [0, 1], {
          ...clamp,
          easing: (t) => 1 - (1 - t) ** 3,
        });
        return (
          <g
            key={bar.x}
            transform={`translate(${bar.x} ${bar.y + (1 - y) * 10})`}
            opacity={x}
          >
            <rect
              x={4}
              y={4}
              width={bar.w}
              height={12}
              rx={2}
              fill="#26170c"
              opacity={0.8}
            />
            <rect
              x={0}
              y={0}
              width={bar.w * x}
              height={12}
              rx={2}
              fill="#f6ebbd"
              stroke="#2e1b0c"
              strokeWidth={1.5}
            />
          </g>
        );
      })}
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/*  Photo / social post card                                           */
/* ------------------------------------------------------------------ */

export const PhotoCard: React.FC = () => {
  return (
    <svg viewBox="0 0 520 350" width={520} height={350} style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="photo-side" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#c7b3f4" />
          <stop offset="0.35" stopColor="#7a4ae4" />
          <stop offset="0.75" stopColor="#5c2cbb" />
          <stop offset="1" stopColor="#100d18" />
        </linearGradient>
      </defs>
      <rect x={55} y={18} width={430} height={286} rx={10} fill="#0b271c" opacity={0.25} />
      {/* 3-D side */}
      <path
        d="M 432 74 L 470 70 L 470 286 L 432 292 Z"
        fill="url(#photo-side)"
        stroke="#22133e"
        strokeWidth={2}
      />
      <rect x={0} y={0} width={436} height={294} rx={9} fill="#ffa3cf" stroke="#22201a" strokeWidth={2.2} />
      {/* photo frame */}
      <rect x={94} y={38} width={218} height={132} fill="#f4ed4a" stroke="#0c1b14" strokeWidth={2.2} />
      <path
        d="M 104 154 L 136 100 L 152 128 L 176 72 L 196 120 L 218 82 L 242 150 L 252 134 L 270 158 L 276 164 L 104 164 Z"
        fill="#ff4511"
        stroke="#17130c"
        strokeWidth={1.8}
      />
      <path
        d="M 156 148 L 176 104 L 190 136 L 212 104 L 236 150 Z"
        fill="#f5eb40"
      />
      {/* caption lines */}
      <g stroke="#5a3152" strokeWidth={2.2} opacity={0.75}>
        {Array.from({length: 4}).map((_, row) => (
          <React.Fragment key={row}>
            <line x1={78} y1={190 + row * 14} x2={216} y2={190 + row * 14} strokeDasharray="12 5 22 5" />
            <line x1={230} y1={190 + row * 14} x2={352} y2={190 + row * 14} strokeDasharray="20 6 10 5" />
            <line x1={366} y1={190 + row * 14} x2={400} y2={190 + row * 14} />
          </React.Fragment>
        ))}
      </g>
      <g fill="#2c1d2e" opacity={0.35}>
        <circle cx={285} cy={56} r={1.4} />
        <circle cx={372} cy={254} r={1.6} />
        <circle cx={68} cy={132} r={1.2} />
        <circle cx={395} cy={162} r={1.2} />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/*  Hashtag + green notification pill                                  */
/* ------------------------------------------------------------------ */

export const HashtagCard: React.FC = () => {
  return (
    <svg viewBox="0 0 480 250" width={480} height={250} style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="tag-green" x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#9de7a0" />
          <stop offset="0.7" stopColor="#d7f1b0" />
          <stop offset="1" stopColor="#b9ec95" />
        </linearGradient>
      </defs>
      {/* offset orange pill */}
      <rect x={180} y={92} width={312} height={86} rx={43} fill="#ff4c19" stroke="#11261b" strokeWidth={2.2} />
      <rect
        x={164}
        y={72}
        width={312}
        height={86}
        rx={43}
        fill="url(#tag-green)"
        stroke="#11261b"
        strokeWidth={2.2}
      />
      {/* hash, with a hard offset shadow */}
      <g transform="rotate(-5 120 140)">
        <text
          x={24}
          y={197}
          fontSize={222}
          fontFamily="'Arial Black', 'Helvetica Neue', Helvetica, sans-serif"
          fontWeight={900}
          fill="#0a1d14"
          transform="translate(10 10)"
        >
          #
        </text>
        <text
          x={24}
          y={197}
          fontSize={222}
          fontFamily="'Arial Black', 'Helvetica Neue', Helvetica, sans-serif"
          fontWeight={900}
          fill="#ff4b16"
          stroke="#102318"
          strokeWidth={5}
          paintOrder="stroke"
        >
          #
        </text>
      </g>
      {/* tiny pips */}
      <g fill="#f5e9c0" stroke="#173023" strokeWidth={1.7}>
        <rect x={242} y={102} width={30} height={18} rx={2} />
        <rect x={282} y={102} width={22} height={18} rx={2} />
        <rect x={312} y={102} width={13} height={18} rx={2} />
        <rect x={333} y={102} width={13} height={18} rx={2} />
      </g>
      <g fill="#ff9fca">
        <circle cx={260} cy={45} r={8} />
        <circle cx={286} cy={44} r={8} />
        <circle cx={313} cy={43} r={8} />
      </g>
      <g stroke="#10251a" strokeWidth={2} fill="none">
        <path d="M 24 228 H 160" />
        <path d="M 50 240 H 130" />
        <path d="M 315 200 H 400" />
        <path d="M 334 213 H 380" />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/*  Shopping tile                                                      */
/* ------------------------------------------------------------------ */

const Sparkle: React.FC<{x: number; y: number; r: number; fill: string}> = ({
  x,
  y,
  r,
  fill,
}) => {
  const points = Array.from({length: 8}).map((_, i) => {
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    const radius = i % 2 === 0 ? r : r * 0.26;
    return `${x + Math.cos(angle) * radius},${y + Math.sin(angle) * radius}`;
  });
  return <polygon points={points.join(' ')} fill={fill} stroke="#40260c" strokeWidth={1.5} />;
};

export const ShopCard: React.FC = () => {
  return (
    <svg viewBox="0 0 500 360" width={500} height={360} style={{overflow: 'visible'}}>
      <rect x={28} y={22} width={390} height={288} fill="#0c2a1c" opacity={0.22} />
      {/* stacked cards */}
      <rect x={0} y={10} width={372} height={286} rx={4} fill="#f7f3e2" stroke="#16261a" strokeWidth={2.2} />
      <rect x={34} y={30} width={392} height={282} rx={5} fill="#ff4a14" stroke="#15261a" strokeWidth={2.2} />
      <rect x={48} y={48} width={386} height={278} rx={5} fill="#f5e63e" stroke="#15261a" strokeWidth={2.2} />
      {/* shopping bag */}
      <g transform="translate(218 112)">
        <path
          d="M 8 40 Q 4 -6 44 -8 Q 82 -6 80 40"
          fill="none"
          stroke="#1f1c10"
          strokeWidth={4}
        />
        <path d="M 0 36 H 92 L 80 106 H 8 Z" fill="#eee9d5" stroke="#1c1a0f" strokeWidth={2.6} />
        <path d="M 76 58 L 112 48 L 104 108 L 74 106 Z" fill="#11b49d" stroke="#1c1a0f" strokeWidth={2.2} />
      </g>
      <Sparkle x={120} y={160} r={27} fill="#08b9d4" />
      <Sparkle x={325} y={88} r={17} fill="#f7f3e3" />
      <Sparkle x={372} y={142} r={10} fill="#f7f3e3" />
      {/* starburst */}
      <g transform="translate(358 42) rotate(8)">
        <polygon
          points="0,-62 9,-20 43,-48 25,-8 68,-6 30,12 52,50 14,28 4,72 -8,30 -48,50 -26,12 -70,2 -29,-10 -48,-48 -12,-26"
          fill="#f7f2df"
          stroke="#0f1712"
          strokeWidth={7}
          strokeLinejoin="miter"
          transform="translate(6 7)"
        />
        <polygon
          points="0,-62 9,-20 43,-48 25,-8 68,-6 30,12 52,50 14,28 4,72 -8,30 -48,50 -26,12 -70,2 -29,-10 -48,-48 -12,-26"
          fill="#faf5e1"
          stroke="#1d2118"
          strokeWidth={2}
        />
      </g>
      <g stroke="#033e2a" strokeWidth={2} fill="none">
        <path d="M 28 178 H 164" />
        <path d="M 34 194 H 140" />
        <path d="M 28 210 H 118" />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/*  Small cards                                                        */
/* ------------------------------------------------------------------ */

export const EnvelopeCard: React.FC = () => {
  return (
    <svg viewBox="0 0 440 280" width={440} height={280} style={{overflow: 'visible'}}>
      <rect x={18} y={16} width={408} height={236} fill="#0c2c1c" opacity={0.22} />
      <rect x={0} y={0} width={400} height={232} fill="#f6ee9f" stroke="#1d2a18" strokeWidth={2.3} />
      <path d="M 0 0 L 200 138 L 400 0" fill="none" stroke="#2c3b1d" strokeWidth={2.3} />
      <path d="M 0 232 L 145 118" stroke="#2c3b1d" strokeWidth={1.6} opacity={0.55} />
      <path d="M 400 232 L 255 118" stroke="#2c3b1d" strokeWidth={1.6} opacity={0.55} />
      <HeartIcon x={310} y={172} size={64} fill="#20dc96" stroke="#1a2216" />
    </svg>
  );
};

export const HeartIcon: React.FC<{
  x?: number;
  y?: number;
  size?: number;
  rotate?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}> = ({x = 0, y = 0, size = 100, rotate = 0, fill = '#ff2f2f', stroke = '#2c0e0b', strokeWidth = 2.2}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate} ${size / 2} ${size / 2}) scale(${size / 100})`}>
    <path
      d="M 50 91 C 20 64 1 45 1 25 C 1 10 12 0 26 0 C 37 0 46 7 50 18 C 54 7 63 0 74 0 C 88 0 99 10 99 25 C 99 45 80 64 50 91 Z"
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
    />
  </g>
);

export const BlueCard: React.FC = () => {
  return (
    <svg viewBox="0 0 460 300" width={460} height={300} style={{overflow: 'visible'}}>
      <rect x={48} y={14} width={396} height={246} fill="#6a1d99" stroke="#220d38" strokeWidth={2.2} transform="translate(16 16)" />
      <rect x={0} y={0} width={396} height={248} fill="#12a9c6" stroke="#19272a" strokeWidth={2.2} />
      <HeartIcon x={108} y={30} size={108} rotate={14} fill="#ff2f38" stroke="#30110f" />
      <HeartIcon x={228} y={110} size={100} rotate={-16} fill="#ff2935" stroke="#30110f" />
      <g stroke="#1b2c2c" strokeWidth={2} fill="none">
        <path d="M 322 46 h 42 v 22 h 32 v -22 h 26" />
        <path d="M 410 88 h 28" />
      </g>
    </svg>
  );
};

export const YellowNote: React.FC = () => {
  return (
    <svg viewBox="0 0 360 360" width={360} height={360} style={{overflow: 'visible'}}>
      <rect x={12} y={14} width={302} height={318} fill="#0b2a1c" opacity={0.2} />
      <rect x={0} y={0} width={304} height={320} fill="#f1df3f" stroke="#11271a" strokeWidth={2.3} />
      <rect x={124} y={-24} width={22} height={52} fill="#a55df3" stroke="#172818" strokeWidth={2.1} />
      <rect x={112} y={284} width={26} height={70} fill="none" stroke="#1c3220" strokeWidth={1.8} opacity={0.6} />
    </svg>
  );
};

export const PurpleNote: React.FC = () => {
  return (
    <svg viewBox="0 0 360 180" width={360} height={180} style={{overflow: 'visible'}}>
      <rect x={0} y={0} width={304} height={132} fill="#a45df5" stroke="#16271a" strokeWidth={2.2} />
      <path d="M 172 -26 L 176 46" stroke="#f2e74a" strokeWidth={11} />
    </svg>
  );
};

export const WhiteBar: React.FC = () => {
  return (
    <svg viewBox="0 0 60 420" width={60} height={420}>
      <rect x={18} y={0} width={22} height={352} fill="#f5f1da" stroke="#18291b" strokeWidth={2} />
    </svg>
  );
};

export const TickLines: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 120}) => (
  <svg width={w} height={52} viewBox="0 0 120 52" style={{position: 'absolute', left: x, top: y}}>
    <g stroke="#0b3e29" strokeWidth={2}>
      <line x1={0} y1={4} x2={w * 0.8} y2={4} />
      <line x1={0} y1={16} x2={w} y2={16} />
      <line x1={0} y1={28} x2={w * 0.65} y2={28} />
    </g>
  </svg>
);

export const Heart: React.FC<{size: number; color?: string; rotate?: number}> = ({
  size,
  color = '#ff2e39',
  rotate = 0,
}) => (
  <svg viewBox="0 0 100 95" width={size} height={size * 0.95} style={{overflow: 'visible'}}>
    <HeartIcon size={100} rotate={rotate} fill={color} />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  Entrance wrapper                                                   */
/* ------------------------------------------------------------------ */

export const Pop: React.FC<{
  x: number;
  y: number;
  startFrame: number;
  rotate?: number;
  from?: 'below' | 'left' | 'right' | 'above';
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({x, y, startFrame, rotate = 0, from = 'below', children, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - startFrame;
  const p = spring({
    frame: local,
    fps,
    config: {damping: 13, mass: 0.7, stiffness: 145},
  });
  const opacity = interpolate(local, [0, 5], [0, 1], clamp);
  const dx = from === 'left' ? (1 - p) * -130 : from === 'right' ? (1 - p) * 130 : 0;
  const dy = from === 'below' ? (1 - p) * 120 : from === 'above' ? (1 - p) * -120 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: x + dx,
        top: y + dy,
        opacity,
        rotate: `${rotate + (1 - p) * (from === 'left' ? -9 : 7)}deg`,
        scale: 0.7 + 0.3 * p,
        transformOrigin: '50% 50%',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
