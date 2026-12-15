import React from 'react';
import {AbsoluteFill, interpolate, interpolateColors, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, easeInOut, easeOut} from '../lib/anim';

type ClutterType = 'roll' | 'box' | 'card' | 'can' | 'sheet' | 'bag';

type ClutterDatum = {
  type: ClutterType;
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
  rot?: number;
  start: number;
};

/** All coordinates are in the room's 900 × 720 viewBox. */
const CLUTTER: ClutterDatum[] = [
  // left tower
  {type: 'sheet', x: 222, y: 606, w: 170, h: 82, rot: -4, start: 67, color: '#f3eddb'},
  {type: 'roll', x: 196, y: 570, w: 112, h: 86, start: 70},
  {type: 'card', x: 206, y: 538, w: 154, h: 98, rot: 5, start: 72, color: '#f6eea5'},
  {type: 'box', x: 252, y: 478, w: 146, h: 92, rot: -3, start: 74, color: '#f2df38'},
  {type: 'roll', x: 284, y: 430, w: 126, h: 100, start: 79},
  {type: 'box', x: 208, y: 374, w: 142, h: 78, rot: 4, start: 83, color: '#ff9bc9'},
  {type: 'card', x: 188, y: 320, w: 178, h: 82, rot: -6, start: 88, color: '#18a8c6'},
  {type: 'sheet', x: 214, y: 260, w: 160, h: 78, rot: 3, start: 93, color: '#f4eedb'},
  {type: 'box', x: 250, y: 202, w: 138, h: 72, rot: -3, start: 99, color: '#16a668'},
  {type: 'roll', x: 218, y: 632, w: 110, h: 82, start: 76},
  {type: 'card', x: 300, y: 556, w: 144, h: 92, rot: -6, start: 95, color: '#b460f5'},
  {type: 'box', x: 296, y: 612, w: 168, h: 84, rot: 1, start: 86, color: '#ff6331'},
  // right tower
  {type: 'roll', x: 592, y: 578, w: 122, h: 96, start: 72},
  {type: 'card', x: 612, y: 498, w: 150, h: 90, rot: 4, start: 75, color: '#f3e89b'},
  {type: 'box', x: 584, y: 438, w: 152, h: 80, rot: -3, start: 80, color: '#0cabc7'},
  {type: 'roll', x: 650, y: 366, w: 112, h: 104, start: 86},
  {type: 'card', x: 574, y: 322, w: 170, h: 90, rot: 6, start: 91, color: '#ff9bc9'},
  {type: 'box', x: 626, y: 264, w: 142, h: 80, rot: -4, start: 97, color: '#f2d93a'},
  {type: 'sheet', x: 594, y: 216, w: 176, h: 76, rot: 3, start: 103, color: '#f4efdc'},
  {type: 'box', x: 552, y: 612, w: 194, h: 82, rot: 2, start: 90, color: '#f2ebda'},
  {type: 'can', x: 704, y: 548, w: 64, h: 114, rot: 7, start: 87, color: '#00b3c7'},
  {type: 'can', x: 734, y: 444, w: 54, h: 104, rot: -4, start: 106, color: '#ff97c7'},
  {type: 'roll', x: 594, y: 638, w: 136, h: 76, start: 108},
  // middle / lower avalanche
  {type: 'bag', x: 388, y: 594, w: 172, h: 104, rot: -5, start: 108, color: '#ff6a2f'},
  {type: 'box', x: 426, y: 514, w: 146, h: 92, rot: 7, start: 113, color: '#f2ede0'},
  {type: 'roll', x: 416, y: 432, w: 134, h: 92, start: 118},
  {type: 'sheet', x: 378, y: 372, w: 154, h: 82, rot: -4, start: 123, color: '#f4efdf'},
  {type: 'card', x: 404, y: 302, w: 160, h: 86, rot: 3, start: 129, color: '#ff9bc9'},
  {type: 'can', x: 486, y: 588, w: 60, h: 106, rot: 2, start: 119, color: '#f1e9d5'},
  {type: 'roll', x: 500, y: 470, w: 124, h: 88, start: 125},
  {type: 'card', x: 490, y: 388, w: 136, h: 80, rot: -8, start: 132, color: '#16a7c4'},
  {type: 'sheet', x: 440, y: 248, w: 148, h: 76, rot: 5, start: 137, color: '#f4eedb'},
  {type: 'box', x: 534, y: 200, w: 126, h: 68, rot: 3, start: 140, color: '#ffd22f'},
];

const ClutterPiece: React.FC<{item: ClutterDatum}> = ({item}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - item.start;
  const p = spring({frame: local, fps, config: {damping: 11, stiffness: 180, mass: 0.6}});
  if (local < -1) return null;
  const s = 0.25 + 0.75 * p;
  const drop = (1 - p) * -36;
  const w = item.w;
  const h = item.h;
  const color = item.color ?? '#f3eddb';
  const common = {
    opacity: Math.min(1, Math.max(0, local / 2)),
  };
  return (
    <g
      opacity={common.opacity}
      transform={`translate(${item.x + w / 2} ${item.y + h / 2 + drop}) rotate(${item.rot ?? 0}) scale(${s}) translate(${-w / 2} ${-h / 2})`}
    >
      {item.type === 'roll' ? (
        <g>
          <rect x={4} y={5} width={w - 8} height={h - 8} rx={h * 0.18} fill="#12261e" opacity={0.25} />
          <rect x={0} y={0} width={w} height={h} rx={h * 0.22} fill="#f3eedc" stroke="#17251d" strokeWidth={3} />
          <ellipse cx={w / 2} cy={h * 0.22} rx={w * 0.34} ry={h * 0.12} fill="#c9d6c3" stroke="#17251d" strokeWidth={2.4} />
          <ellipse cx={w / 2} cy={h * 0.22} rx={w * 0.11} ry={h * 0.055} fill="#f8f4e5" stroke="#17251d" strokeWidth={2.2} />
          <path d={`M ${w * 0.84} ${h * 0.38} C ${w * 0.75} ${h * 0.47} ${w * 0.75} ${h * 0.62} ${w * 0.87} ${h * 0.68}`} fill="none" stroke="#1c261e" strokeWidth={2.2} />
          <rect x={w * 0.08} y={h * 0.48} width={w * 0.2} height={h * 0.3} fill="#8fd8b0" stroke="#1a2a20" strokeWidth={2} />
        </g>
      ) : null}
      {item.type === 'box' ? (
        <g>
          <rect x={5} y={6} width={w} height={h} fill="#15271d" opacity={0.25} />
          <rect x={0} y={0} width={w} height={h} rx={4} fill={color} stroke="#18271c" strokeWidth={3} />
          <rect x={w * 0.14} y={h * 0.2} width={w * 0.46} height={h * 0.56} rx={3} fill="#f6f0dd" stroke="#18271c" strokeWidth={2.2} />
          <path d={`M ${w * 0.68} ${h * 0.2} L ${w * 0.68} ${h * 0.8}`} stroke="#18271c" strokeWidth={2} opacity={0.6} />
          <circle cx={w * 0.82} cy={h * 0.45} r={h * 0.13} fill="#ff5723" stroke="#18271c" strokeWidth={2} />
        </g>
      ) : null}
      {item.type === 'card' ? (
        <g>
          <rect x={6} y={5} width={w} height={h} fill="#13251b" opacity={0.22} />
          <rect x={0} y={0} width={w} height={h} fill={color} stroke="#17261c" strokeWidth={3} />
          <g stroke="#2a2a21" strokeWidth={2.2} opacity={0.75}>
            <line x1={w * 0.12} y1={h * 0.28} x2={w * 0.46} y2={h * 0.28} />
            <line x1={w * 0.12} y1={h * 0.45} x2={w * 0.68} y2={h * 0.45} />
            <line x1={w * 0.12} y1={h * 0.62} x2={w * 0.55} y2={h * 0.62} />
            <line x1={w * 0.12} y1={h * 0.79} x2={w * 0.4} y2={h * 0.79} />
          </g>
          <rect x={w * 0.74} y={h * 0.18} width={w * 0.17} height={h * 0.26} fill="#f6e95e" stroke="#17261c" strokeWidth={2} />
        </g>
      ) : null}
      {item.type === 'can' ? (
        <g>
          <rect x={4} y={4} width={w} height={h} rx={w * 0.2} fill="#13261c" opacity={0.24} />
          <rect x={0} y={0} width={w} height={h} rx={w * 0.18} fill={color} stroke="#17261c" strokeWidth={3} />
          <ellipse cx={w / 2} cy={h * 0.12} rx={w * 0.38} ry={h * 0.055} fill="#f1e9cf" stroke="#17261c" strokeWidth={2.2} />
          <rect x={w * 0.16} y={h * 0.28} width={w * 0.68} height={h * 0.36} fill="#f6efdf" stroke="#17261c" strokeWidth={2} />
          <path d={`M ${w * 0.26} ${h * 0.38} H ${w * 0.74}`} stroke="#17261c" strokeWidth={2.2} />
          <path d={`M ${w * 0.26} ${h * 0.5} H ${w * 0.6}`} stroke="#17261c" strokeWidth={2.2} />
        </g>
      ) : null}
      {item.type === 'sheet' ? (
        <g>
          <rect x={4} y={4} width={w} height={h} fill="#13251b" opacity={0.18} />
          <rect x={0} y={0} width={w} height={h} fill={color} stroke="#17261c" strokeWidth={2.6} />
          <g stroke="#2a2b23" strokeWidth={2} opacity={0.72}>
            {Array.from({length: 5}).map((_, i) => (
              <line key={i} x1={w * 0.12} y1={h * (0.24 + i * 0.13)} x2={w * (i % 2 === 0 ? 0.86 : 0.64)} y2={h * (0.24 + i * 0.13)} />
            ))}
          </g>
        </g>
      ) : null}
      {item.type === 'bag' ? (
        <g>
          <rect x={5} y={5} width={w} height={h} rx={10} fill="#13261c" opacity={0.22} />
          <rect x={0} y={0} width={w} height={h} rx={10} fill={color} stroke="#17261c" strokeWidth={3} />
          <path d={`M ${w * 0.28} ${h * 0.24} Q ${w * 0.36} ${h * 0.03} ${w * 0.5} ${h * 0.2} Q ${w * 0.64} ${h * 0.04} ${w * 0.72} ${h * 0.24}`} fill="none" stroke="#17261c" strokeWidth={3} />
          <rect x={w * 0.24} y={h * 0.38} width={w * 0.5} height={h * 0.38} rx={3} fill="#f4edda" stroke="#17261c" strokeWidth={2.2} />
        </g>
      ) : null}
    </g>
  );
};

const Clock: React.FC<{frame: number}> = ({frame}) => {
  const minute = frame * 3.7 - 40;
  const hour = frame * 0.31 + 210;
  return (
    <g transform="translate(750 294)">
      <circle cx={5} cy={7} r={50} fill="#0b1d16" opacity={0.28} />
      <circle r={48} fill="#ff6b33" stroke="#1c1b13" strokeWidth={3} />
      <circle r={40} fill="#f2e9d6" stroke="#1c1b13" strokeWidth={2.6} />
      <g stroke="#221e16" strokeWidth={2.2}>
        {Array.from({length: 12}).map((_, i) => {
          const a = (Math.PI * 2 * i) / 12;
          return (
            <line
              key={i}
              x1={Math.cos(a) * 31}
              y1={Math.sin(a) * 31}
              x2={Math.cos(a) * 37}
              y2={Math.sin(a) * 37}
            />
          );
        })}
      </g>
      <line
        x1={0}
        y1={0}
        x2={Math.cos((hour * Math.PI) / 180) * 22}
        y2={Math.sin((hour * Math.PI) / 180) * 22}
        stroke="#181712"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <line
        x1={0}
        y1={0}
        x2={Math.cos((minute * Math.PI) / 180) * 31}
        y2={Math.sin((minute * Math.PI) / 180) * 31}
        stroke="#181712"
        strokeWidth={3.5}
        strokeLinecap="round"
      />
      <circle r={5} fill="#ff5a25" stroke="#1b1912" strokeWidth={2} />
    </g>
  );
};

const Person: React.FC<{frame: number}> = ({frame}) => {
  const breathe = Math.sin(frame / 21) * 2.2;
  const armBob = Math.sin(frame / 17 + 0.8) * 1.7;
  const scroll = Math.sin(frame / 7) * 2;
  return (
    <g>
      {/* black shadow hugging the back and seat */}
      <path
        d="M 552 300 C 614 326 640 402 618 474 C 600 538 610 626 660 700 L 592 700 C 554 608 548 512 532 420 Z"
        fill="#020303"
      />
      {/* white torso / belly */}
      <g transform={`translate(0 ${breathe})`}>
        <path
          d="M 238 332 C 232 216 300 128 402 112 C 506 96 584 176 594 286 C 602 360 566 402 510 406 L 352 406 C 284 404 246 372 238 332 Z"
          fill="#f2eae1"
          stroke="#131a14"
          strokeWidth={3.2}
        />
        <path d="M 412 186 C 386 229 383 278 394 331" fill="none" stroke="#191a16" strokeWidth={2.4} />
        <path d="M 300 205 C 280 235 272 264 270 292" fill="none" stroke="#191a16" strokeWidth={2} opacity={0.45} />
        <g fill="#2b2a26" opacity={0.3}>
          <circle cx={310} cy={312} r={1.5} />
          <circle cx={352} cy={252} r={1.3} />
          <circle cx={448} cy={286} r={1.4} />
          <circle cx={492} cy={342} r={1.2} />
        </g>
      </g>
      {/* toilet: tank + bowl */}
      <rect x={150} y={474} width={112} height={164} rx={9} fill="#14241c" opacity={0.25} transform="translate(5 5)" />
      <rect x={146} y={468} width={110} height={164} rx={8} fill="#d7ebdc" stroke="#16221b" strokeWidth={3.2} />
      <rect x={146} y={462} width={110} height={18} rx={6} fill="#e6f0e3" stroke="#16221b" strokeWidth={3} />
      <ellipse cx={174} cy={516} rx={14} ry={8} fill="#eff5e9" stroke="#16221b" strokeWidth={2.4} />
      <rect x={96} y={512} width={38} height={96} rx={9} fill="#f2ecdd" stroke="#16221b" strokeWidth={2.8} />
      <ellipse cx={115} cy={516} rx={19} ry={8} fill="#faf4e6" stroke="#16221b" strokeWidth={2.6} />
      <ellipse cx={115} cy={516} rx={6} ry={3} fill="#b9c9ba" />
      <path d="M 100 558 Q 114 570 130 558" fill="none" stroke="#16221b" strokeWidth={2} />
      <path
        d="M 150 588 H 386 C 390 652 346 696 278 696 H 198 C 160 674 146 638 150 588 Z"
        fill="#d7ebdc"
        stroke="#16221b"
        strokeWidth={3.4}
      />
      <path
        d="M 198 604 C 232 618 318 618 354 604 C 338 640 308 654 276 654 C 244 654 214 640 198 604 Z"
        fill="#1a241d"
      />
      <path d="M 185 680 H 290" stroke="#16221b" strokeWidth={2.2} />
      {/* legs / pants */}
      <path
        d="M 236 438 C 284 386 390 360 478 380 C 570 394 612 456 611 522 C 609 577 573 618 526 654 L 504 700 L 426 700 C 430 643 444 607 421 571 C 386 512 306 484 236 468 Z"
        fill="#00b4c6"
        stroke="#101a17"
        strokeWidth={3.5}
      />
      <path
        d="M 500 394 C 558 434 578 484 568 542"
        fill="none"
        stroke="#0d1816"
        strokeWidth={2.2}
        opacity={0.7}
      />
      <path d="M 426 700 C 430 643 444 607 421 571" fill="none" stroke="#0d1816" strokeWidth={2.6} />
      <path d="M 514 678 L 604 686 L 622 700 L 516 700 Z" fill="#0b1110" />
      {/* orange arm + shirt */}
      <g transform={`translate(${scroll * 0.4} ${armBob})`}>
        <path
          d="M 490 366 C 498 292 536 224 582 168 C 606 138 632 102 662 82 C 688 66 716 86 708 114 C 698 156 670 202 640 244 C 614 282 606 326 624 368 C 610 406 528 406 490 366 Z"
          fill="#ff4d14"
          stroke="#181611"
          strokeWidth={3.2}
        />
        <path
          d="M 598 194 C 580 232 566 270 562 312"
          fill="none"
          stroke="#1a1812"
          strokeWidth={2.2}
          opacity={0.75}
        />
        {/* head */}
        <ellipse cx={652} cy={76} rx={36} ry={27} fill="#18120d" />
        <circle cx={666} cy={99} r={23} fill="#f4ead8" stroke="#18120d" strokeWidth={2.6} />
        <path
          d="M 625 82 C 640 54 680 52 698 74 L 692 92 C 670 76 648 80 631 96 Z"
          fill="#ff6a25"
          stroke="#18120d"
          strokeWidth={2.2}
        />
        <circle cx={681} cy={102} r={4.4} fill="#ff5a22" />
        <path d="M 658 108 Q 667 115 677 109" fill="none" stroke="#18120d" strokeWidth={2} />
        {/* phone glow */}
        <ellipse
          cx={704}
          cy={108}
          rx={36 + Math.sin(frame / 9) * 5}
          ry={28 + Math.sin(frame / 11) * 4}
          fill="#6dffd2"
          opacity={0.2 + 0.08 * Math.sin(frame / 7)}
        />
        <g transform="translate(692 102) rotate(-25)">
          <rect x={0} y={0} width={22} height={40} rx={4} fill="#0b1110" stroke="#000" strokeWidth={2} />
          <rect x={3} y={4} width={16} height={29} rx={2} fill="#5ff0d4" opacity={0.9} />
          <rect x={3} y={5} width={16} height={7} fill="#dcfff4" opacity={0.6} />
        </g>
        {/* hand wrapping the phone */}
        <path
          d="M 646 134 C 664 104 688 90 712 104 C 730 118 724 144 704 158 C 684 172 662 164 646 152 Z"
          fill="#ff4d14"
          stroke="#181611"
          strokeWidth={2.6}
        />
        <path d="M 667 112 Q 675 122 669 132" fill="none" stroke="#181611" strokeWidth={2} />
        <path d="M 682 107 Q 690 117 685 127" fill="none" stroke="#181611" strokeWidth={2} />
        <path d="M 697 111 Q 704 121 699 131" fill="none" stroke="#181611" strokeWidth={2} />
      </g>
    </g>
  );
};

const FlameCluster: React.FC<{
  side: 'left' | 'right';
  grow: number;
  wobble: number;
}> = ({side, grow, wobble}) => {
  const transform =
    side === 'left'
      ? 'translate(410 880)'
      : 'translate(1595 880) scale(-1.05, 1)';
  const heightScale = grow * (1 + wobble * 0.025);
  return (
    <g transform={transform}>
      <g transform={`scale(1 ${heightScale})`}>
        <path
          d="M -250 0 L -238 -104 L -202 -66 L -188 -182 L -146 -118 L -125 -260 L -82 -164 L -48 -300 L -12 -190 L 40 -232 L 70 -128 L 112 -168 L 138 -86 L 182 -116 L 220 0 Z"
          fill="#ff88c6"
          stroke="#ff9bd0"
          strokeWidth={3}
        />
        <path
          d="M -168 0 L -154 -86 L -122 -48 L -106 -142 L -72 -94 L -48 -174 L -18 -106 L 20 -150 L 48 -82 L 84 -104 L 102 0 Z"
          fill="#f5ee6d"
        />
        <path
          d="M -122 0 L -112 -56 L -88 -32 L -72 -94 L -48 -55 L -28 -112 L 2 -56 L 30 -82 L 48 -44 L 68 0 Z"
          fill="#ff88c6"
          opacity={0.9}
        />
      </g>
    </g>
  );
};

/**
 * 8.29 – 14.79s
 * A toilet philosopher scrolls in a yellow bathroom. The background flips to
 * alarming orange, snack-fuelled clutter engulfs the room, and the world
 * begins to rot into night.
 */
export const BathroomScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const orange = frame >= 66;

  const roomScale =
    interpolate(frame, [0, 5, 18], [1.19, 1.13, 1], {...clamp, easing: easeOut}) *
    interpolate(frame, [18, 155], [1, 1.012], clamp);
  const roomRotate = interpolate(frame, [0, 18], [0.7, 0], {...clamp, easing: easeOut});

  const flameGrow = spring({
    frame: frame - 65,
    fps,
    config: {damping: 13, stiffness: 75, mass: 0.9},
  });
  const spikeHeight = interpolate(frame, [128, 145, 155], [0, 420, 500], {...clamp, easing: easeOut});
  const spikeIn = interpolate(frame, [126, 138], [0, 1], clamp);
  const wobble = Math.sin(frame / 8);

  return (
    <AbsoluteFill
      style={{
        background: orange
          ? '#fd5900'
          : 'linear-gradient(180deg, #dfe900 0%, #e8ee18 45%, #f2f378 100%)',
        overflow: 'hidden',
      }}
    >
      {/* pink / yellow flame hills behind the room */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        {orange ? (
          <>
            <FlameCluster side="left" grow={flameGrow + 0.15} wobble={wobble} />
            <FlameCluster side="right" grow={flameGrow} wobble={-wobble} />
            {/* huge yellow stalagmite that eventually pierces the lower left */}
            <g opacity={spikeIn}>
              <path
                d={`M 220 1120 L 470 ${1120 - spikeHeight} L 555 ${1120 - spikeHeight * 0.58} L 625 1120 Z`}
                fill="#f4ef6c"
                stroke="#f5f19a"
                strokeWidth={4}
              />
              <path
                d={`M 375 1120 L 468 ${1120 - spikeHeight * 0.86} L 505 ${1120 - spikeHeight * 0.38} L 545 1120 Z`}
                fill="#f8f59d"
                opacity={0.7}
              />
            </g>
          </>
        ) : null}
      </svg>

      {/* room */}
      <div
        style={{
          position: 'absolute',
          left: 515,
          top: 200,
          width: 870,
          height: 680,
          transform: `scale(${roomScale}) rotate(${roomRotate}deg)`,
          transformOrigin: '50% 70%',
        }}
      >
        <svg width={870} height={680} viewBox="0 0 900 720" style={{overflow: 'visible'}}>
          <defs>
            <linearGradient id="bath-side" x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0" stopColor="#020707" />
              <stop offset="0.45" stopColor="#04221f" />
              <stop offset="0.72" stopColor="#004a48" />
              <stop offset="0.9" stopColor="#007d7e" />
              <stop offset="1" stopColor="#00a5aa" />
            </linearGradient>
            <linearGradient id="bath-wall" x1="0.05" y1="0" x2="0.9" y2="1">
              <stop offset="0" stopColor="#00b8a8" />
              <stop offset="0.38" stopColor="#00a98e" />
              <stop offset="0.72" stopColor="#009f72" />
              <stop offset="1" stopColor="#009c5e" />
            </linearGradient>
            <clipPath id="bath-wall-clip">
              <path d="M 455 45 L 825 230 L 830 700 L 205 700 L 215 175 Z" />
            </clipPath>
            <clipPath id="clutter-clip">
              <path d="M 455 45 L 825 230 L 830 700 L 205 700 L 215 175 Z" />
            </clipPath>
          </defs>

          {/* ground wedge */}
          <path d="M -152 700 L 20 700 L 20 687 Z" fill="#030707" />
          {/* outer house silhouette */}
          <path
            d="M 60 170 L 450 0 L 880 220 L 830 700 L 20 700 Z"
            fill="#030a08"
            stroke="#020504"
            strokeWidth={5}
          />
          {/* roof planes */}
          <path d="M 60 170 L 450 0 L 455 45 L 215 175 Z" fill="#050f0d" />
          <path d="M 450 0 L 880 220 L 825 230 L 455 45 Z" fill="#07110f" />
          {/* left 3-D wall */}
          <path
            d="M 60 170 L 215 175 L 205 700 L 20 700 Z"
            fill="url(#bath-side)"
            stroke="#03100d"
            strokeWidth={3.4}
          />
          <path
            d="M 80 190 C 130 180 190 205 200 250"
            fill="none"
            stroke="#4d8d81"
            strokeWidth={6}
            opacity={0.16}
          />
          {/* back wall */}
          <path
            d="M 455 45 L 825 230 L 830 700 L 205 700 L 215 175 Z"
            fill="url(#bath-wall)"
            stroke="#04110d"
            strokeWidth={3.4}
          />
          {/* tile grid */}
          <g clipPath="url(#bath-wall-clip)">
            <g stroke="#044b3f" strokeWidth={2} opacity={0.86}>
              {[248, 332, 418, 504, 590, 676, 762, 838].map((x) => (
                <line key={x} x1={x - 34} y1={720} x2={x + 20} y2={130} />
              ))}
              {[190, 268, 346, 424, 502, 580, 658].map((y) => (
                <line key={y} x1={165} y1={y} x2={860} y2={y} />
              ))}
            </g>
            <g fill="#f4a07d" opacity={0.65}>
              <circle cx={340} cy={278} r={3.2} />
              <circle cx={635} cy={370} r={3.1} />
              <circle cx={422} cy={570} r={2.8} />
              <circle cx={800} cy={612} r={3.3} />
              <circle cx={515} cy={222} r={2.6} />
            </g>
          </g>

          {/* toilet + the scrolling human */}
          <Person frame={frame} />

          {/* the accumulating pile */}
          <g clipPath="url(#clutter-clip)">
            {CLUTTER.map((item, i) => (
              <ClutterPiece key={i} item={item} />
            ))}
          </g>

          <Clock frame={frame} />

          {/* right wall outline for the 3-D cutaway feeling */}
          <path
            d="M 825 230 L 880 220 L 830 700"
            fill="none"
            stroke="#04100c"
            strokeWidth={4}
          />
          <path
            d="M 215 175 L 205 700 L 20 700"
            fill="none"
            stroke="#04100c"
            strokeWidth={4}
          />
        </svg>
      </div>

      {/* last-second vignette leading into the dark room */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 50%, transparent 45%, rgba(3, 5, 8, 0.25) 100%)',
          opacity: interpolate(frame, [144, 155], [0, 1], clamp),
        }}
      />
    </AbsoluteFill>
  );
};
