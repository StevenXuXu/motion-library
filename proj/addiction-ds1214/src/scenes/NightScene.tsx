import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, clamp01, easeInOutCubic, easeOutCubic, lerp, tween} from '../lib';

const INK = '#030A10';

const hillPath = (
  baseY: number,
  amp: number,
  phase: number,
  freq: number,
  width = 2300,
  startX = -190,
  step = 26,
) => {
  const pts: string[] = [];
  for (let x = startX; x <= width; x += step) {
    const y =
      baseY +
      Math.sin((x / 360) * freq + phase) * amp +
      Math.sin((x / 150) * freq + phase * 2.3) * amp * 0.32;
    pts.push(`${x.toFixed(0)},${y.toFixed(1)}`);
  }
  return `M ${startX},1200 L ${pts.join(' L ')} L ${width},1200 Z`;
};

const RoomShell: React.FC = () => (
  <g>
    <path d="M 704 862 L 704 292 L 925 214 L 1368 312 L 1368 862 Z" fill="url(#nightWall)" stroke="#2E9CC0" strokeWidth={2.4} />
    <path d="M 552 862 L 552 345 L 704 292 L 704 862 Z" fill="#021019" stroke="#1A6B8A" strokeWidth={2.2} />
    <path d="M 552 345 L 925 214 L 986 228 L 628 380 Z" fill="#01070B" />
    <path d="M 704 292 L 770 273 L 770 862 L 704 862 Z" fill="#000B12" opacity={0.45} />
    <circle cx={980} cy={470} r={330} fill="url(#nightLight)" opacity={0.75} />
    {/* clock */}
    <g transform="translate(1238 504)">
      <circle r={52} fill="#0B3242" stroke="#2AA5BB" strokeWidth={5} />
      <circle r={40} fill="none" stroke="#1A7C93" strokeWidth={2} />
      <line x1={0} y1={0} x2={-16} y2={-16} stroke="#38D2C8" strokeWidth={5} strokeLinecap="round" />
      <line x1={0} y1={0} x2={20} y2={14} stroke="#38D2C8" strokeWidth={4} strokeLinecap="round" />
      <circle r={5} fill="#38D2C8" />
    </g>
  </g>
);

const ToiletSilhouette: React.FC<{glow: number}> = ({glow}) => (
  <g>
    {/* seat shadow */}
    <path d="M 1000 486 C 1108 470 1204 566 1214 700 C 1222 786 1152 848 1072 852 L 970 852 L 970 700 Z" fill="#000305" />
    <path d="M 688 712 L 760 712 L 760 808 L 688 808 Z" fill="#011119" stroke="#146D86" strokeWidth={2} />
    {/* legs */}
    <path
      d="M 744 616 C 800 548 946 550 1030 488 C 1094 442 1140 512 1122 592 C 1100 684 1030 770 978 806 L 884 806 C 860 760 816 716 744 616 Z"
      fill="#000305"
    />
    <path d="M 1036 796 C 1104 780 1146 754 1176 704 L 1212 738 C 1174 808 1112 842 1048 842 Z" fill="#000305" />
    {/* torso */}
    <path
      d="M 760 620 C 726 545 752 426 828 344 C 902 264 1004 268 1040 334 C 1070 390 1044 486 1000 548 C 958 608 860 652 760 620 Z"
      fill="#000305"
    />
    <path d="M 1040 334 C 1068 390 1042 486 1000 548" fill="none" stroke="#0E4F70" strokeWidth={3} opacity={0.7} />
    {/* arm + phone */}
    <g transform={`rotate(${Math.sin(glow * 3.1) * 1.4} 900 440)`}>
      <path
        d="M 858 356 C 900 318 952 322 980 366 C 1004 404 996 438 978 470 C 1002 428 1040 360 1084 320 C 1112 294 1150 282 1172 300 C 1196 320 1184 356 1150 374 C 1104 398 1060 446 1038 500 C 1006 566 916 570 870 528 C 832 492 828 394 858 356 Z"
        fill="#000305"
      />
      <g transform="translate(1150 300) rotate(-38)">
        <rect x={-26} y={-42} width={52} height={86} rx={9} fill="#03161A" stroke="#28E0B6" strokeWidth={2.5} />
        <rect x={-16} y={-28} width={32} height={48} rx={4} fill="#53F2D0" opacity={0.75} />
      </g>
      <circle cx={1116} cy={276} r={16} fill="#031014" />
      <ellipse cx={1122} cy={274} rx={9} ry={5} fill="#D6FFF4" />
    </g>
  </g>
);

const HeadSilhouette: React.FC<{glow: number}> = ({glow}) => (
  <g>
    {/* floating UI cards around the head */}
    <g opacity={0.85}>
      <rect x={1178} y={246} width={70} height={40} rx={6} fill="#0A3245" stroke="#2A97B4" strokeWidth={2} transform="rotate(18 1213 266)" />
      <rect x={735} y={330} width={48} height={30} rx={5} fill="#0A3245" stroke="#2A97B4" strokeWidth={2} transform="rotate(-14 759 345)" />
    </g>
    {/* cap */}
    <path d="M 762 420 C 760 330 840 258 948 240 C 1040 224 1110 266 1132 332 L 1086 352 C 1014 302 916 318 860 372 C 832 398 812 432 806 470 Z" fill="#000305" />
    {/* head and neck */}
    <path
      d="M 770 862 L 762 690 C 756 610 792 552 850 520 C 912 486 1006 492 1062 534 C 1112 572 1134 634 1128 700 C 1124 748 1104 784 1078 812 L 1060 862 Z"
      fill="#000305"
    />
    <path d="M 1128 700 C 1148 738 1152 792 1138 862 L 1246 862 C 1252 786 1222 716 1172 670 C 1158 658 1136 674 1128 700 Z" fill="#000305" />
    {/* glowing phone hand near the face */}
    <g transform={`rotate(${Math.sin(glow * 2.8) * 2} 1130 520)`}>
      <rect x={1094} y={438} width={62} height={102} rx={11} fill="#031318" stroke="#2EE2B9" strokeWidth={2.5} transform="rotate(26 1125 489)" />
      <rect x={1112} y={456} width={30} height={58} rx={4} fill="#58F5D2" opacity={0.78} transform="rotate(26 1127 485)" />
    </g>
    <circle cx={1126} cy={318} r={17} fill="#031014" />
    <ellipse cx={1132} cy={316} rx={10} ry={5.5} fill="#E2FFF8" />
  </g>
);

export const NightScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 14.68 + frame / FPS;
  const tt = t - 14.68;

  const appear = tween(t, 14.68, 14.86, 0, 1, easeOutCubic);
  const settle = easeOutCubic(clamp01(tt / 1.1));
  const toHead = tween(t, 15.94, 16.18, 0, 1, easeInOutCubic);

  const zoomA = lerp(1.22, 1.0, settle) + 0.06 * clamp01((t - 14.8) / 1.2);
  const rotA = lerp(-5.5, 1.4, settle) + 0.8 * Math.sin(tt * 1.1);
  const focusYA = lerp(620, 556, settle);
  const focusXA = lerp(1000, 962, settle);

  const zoomB = lerp(1.14, 1.0, easeOutCubic(clamp01((t - 16.0) / 1.1)));
  const rotB = lerp(-8, 4.5, easeInOutCubic(clamp01((t - 16.0) / 1.15)));
  const focusYB = lerp(604, 542, easeOutCubic(clamp01((t - 16.0) / 1.0)));

  const pulse = 0.62 + 0.2 * Math.sin(tt * 7.3) + 0.08 * Math.sin(tt * 17.2);
  const waveShift = tt * 22;

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <linearGradient id="nightWall" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#052F48" />
            <stop offset="55%" stopColor="#0A4C72" />
            <stop offset="100%" stopColor="#116A96" />
          </linearGradient>
          <radialGradient id="nightLight" cx="0.55" cy="0.35" r="0.6">
            <stop offset="0%" stopColor="#2FC9D8" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#0E5F8A" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="phoneGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#D8FFF6" stopOpacity="0.9" />
            <stop offset="26%" stopColor="#3EEBC6" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#00B5A0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="blueAura" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#0B79C9" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="plainHill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0C4F86" />
            <stop offset="45%" stopColor="#062A4C" />
            <stop offset="100%" stopColor="#010810" />
          </linearGradient>
          <linearGradient id="plainHillFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#042036" />
            <stop offset="100%" stopColor="#000306" />
          </linearGradient>
          <filter id="nightBlur">
            <feGaussianBlur stdDeviation="26" />
          </filter>
          <filter id="nightGlow">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        <ellipse cx={960} cy={600} rx={720} ry={420} fill="url(#blueAura)" opacity={appear} />

        {/* layered night hills behind everything */}
        <g opacity={appear}>
          <path
            d={`M -200 1120 L -200 ${860 + Math.sin(tt * 1.3) * 24} Q 160 ${746 + Math.sin(tt * 1.1) * 26} 480 806 Q 760 ${860 + Math.sin(tt * 0.9) * 22} 1060 790 Q 1360 ${716 + Math.sin(tt * 1.2) * 24} 1680 806 Q 1900 ${860 + Math.sin(tt * 1.6) * 18} 2160 820 L 2160 1120 Z`}
            fill="url(#plainHill)"
            stroke="#1F6E9E"
            strokeWidth={3}
            strokeOpacity={0.5}
          />
          <path
            d={`M -200 1120 L -200 ${930 + Math.sin(tt * 1.0 + 1) * 18} Q 240 ${866 + Math.sin(tt * 0.8) * 20} 620 930 Q 960 ${992 + Math.sin(tt * 1.4) * 16} 1320 916 Q 1640 ${848 + Math.sin(tt * 1.1) * 18} 2160 944 L 2160 1120 Z`}
            fill="url(#plainHillFront)"
          />
        </g>

        {/* phone bloom */}
        <ellipse cx={1010} cy={300} rx={230} ry={210} fill="url(#phoneGlow)" opacity={appear * pulse * 0.9} filter="url(#nightBlur)" />

        {/* room with the silhouette scrolling in bed */}
        <g opacity={appear * (1 - toHead)}>
          <g transform={`translate(960 540) rotate(${rotA}) scale(${zoomA}) translate(${-focusXA} ${-focusYA})`}>
            <RoomShell />
            <ToiletSilhouette glow={tt} />
            <ellipse cx={1042} cy={292} rx={110} ry={100} fill="url(#phoneGlow)" opacity={pulse} />
            <circle cx={1150} cy={300} r={34} fill="url(#phoneGlow)" opacity={pulse * 0.8} />
          </g>
        </g>

        {/* the room tilts and the silhouette becomes a big head */}
        <g opacity={appear * toHead}>
          <g transform={`translate(960 540) rotate(${rotB}) scale(${zoomB}) translate(-960 ${-focusYB})`}>
            <RoomShell />
            <HeadSilhouette glow={tt} />
            <ellipse cx={1122} cy={300} rx={160} ry={140} fill="url(#phoneGlow)" opacity={pulse * 0.95} />
          </g>
        </g>

        {/* drifting motes */}
        {Array.from({length: 14}).map((_, i) => {
          const ph = i * 1.83;
          const x = 960 + Math.sin(tt * 0.8 + ph) * (150 + i * 30);
          const y = 330 + Math.cos(tt * 0.9 + ph * 0.7) * (80 + i * 16) - tt * 22;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={2.2 + (i % 3)}
              fill="#8CFFE8"
              opacity={0.1 + 0.09 * Math.sin(tt * 3 + i)}
            />
          );
        })}

        {/* soft scanline glint moving across the wall */}
        <rect
          x={0}
          y={(tt * 260) % 1200 - 100}
          width={1920}
          height={40}
          fill="#5EE6FF"
          opacity={appear * 0.04}
        />
        <g opacity={0} />
        <path
          d={hillPath(1080, 0, waveShift, 0)}
          fill="none"
        />
      </svg>
    </AbsoluteFill>
  );
};
