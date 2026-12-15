import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, easeIn, easeInOut, easeOut} from '../lib/anim';

/** Generates a soft, rolling mountain/water silhouette. */
const wavePath = (
  frame: number,
  baseY: number,
  amp: number,
  freq: number,
  speed: number,
  phase: number,
) => {
  const points: string[] = [];
  for (let x = -120; x <= 2040; x += 30) {
    const y =
      baseY +
      Math.sin(x * freq + frame * speed + phase) * amp +
      Math.sin(x * freq * 1.83 + frame * speed * 0.62 + phase * 2.1) * amp * 0.28;
    points.push(`${x} ${y.toFixed(2)}`);
  }
  return `M -120 1120 L -120 ${points[0].split(' ')[1]} L ${points.join(' L ')} L 2040 1120 Z`;
};

const WaveLandscape: React.FC<{frame: number; bottomOnly?: boolean}> = ({frame, bottomOnly}) => {
  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{position: 'absolute', inset: 0, overflow: 'visible'}}
    >
      <defs>
        <linearGradient id="wave-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c5278" />
          <stop offset="0.55" stopColor="#073a5e" />
          <stop offset="1" stopColor="#02151f" />
        </linearGradient>
        <linearGradient id="wave-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c4d73" />
          <stop offset="1" stopColor="#011019" />
        </linearGradient>
        <linearGradient id="wave-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#07395a" />
          <stop offset="1" stopColor="#000a11" />
        </linearGradient>
        <filter id="wave-blur" x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="15" />
        </filter>
      </defs>
      {/* atmospheric blue halo */}
      <ellipse
        cx={960}
        cy={520}
        rx={880}
        ry={310}
        fill="#0d5a80"
        opacity={0.34}
        filter="url(#wave-blur)"
      />
      <g filter="url(#wave-blur)" opacity={bottomOnly ? 0.55 : 0.9}>
        <path
          d={wavePath(frame, 610, 110, 0.0036, 0.008, 0.4)}
          fill="url(#wave-far)"
          opacity={0.85}
        />
        <path
          d={wavePath(frame, 735, 95, 0.0047, -0.011, 1.7)}
          fill="url(#wave-mid)"
          opacity={0.9}
        />
      </g>
      <path
        d={wavePath(frame, 835, 60, 0.0058, 0.012, 2.5)}
        fill="url(#wave-near)"
        opacity={bottomOnly ? 0.95 : 0.98}
      />
      <path d={wavePath(frame, 900, 48, 0.0062, -0.009, 0.7)} fill="#00070c" />
      <path
        d={wavePath(frame, 823, 59, 0.0058, 0.012, 2.5)}
        fill="none"
        stroke="#237a9e"
        strokeWidth={2}
        opacity={0.32}
      />
      <rect x={0} y={850} width={1920} height={260} fill="#000408" opacity={0.86} />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/*  The dark room, first with its prisoner, then as an empty box.      */
/* ------------------------------------------------------------------ */

const RoomOutline: React.FC<{lit?: boolean}> = ({lit}) => {
  return (
    <g>
      <path
        d="M 60 170 L 450 0 L 880 220 L 830 700 L 20 700 Z"
        fill={lit ? 'none' : '#010303'}
        stroke={lit ? '#367b86' : '#1a5f6b'}
        strokeWidth={lit ? 2.2 : 3.2}
        opacity={lit ? 0.82 : 1}
      />
      <path
        d="M 60 170 L 215 175 L 205 700 L 20 700 Z"
        fill={lit ? 'none' : 'url(#dark-side)'}
        stroke="#1a606c"
        strokeWidth={2}
        opacity={lit ? 0.7 : 1}
      />
      <path
        d="M 455 45 L 825 230 L 830 700 L 205 700 L 215 175 Z"
        fill={lit ? 'none' : 'url(#dark-wall)'}
        stroke="#2b6f79"
        strokeWidth={2.2}
        opacity={lit ? 0.7 : 1}
      />
      {/* a ghost of the tile grid */}
      <g stroke="#2a747a" strokeWidth={1.8} opacity={lit ? 0.48 : 0.36}>
        {[248, 332, 418, 504, 590, 676, 762].map((x) => (
          <line key={x} x1={x - 34} y1={720} x2={x + 20} y2={130} />
        ))}
        {[190, 268, 346, 424, 502, 580, 658].map((y) => (
          <line key={y} x1={165} y1={y} x2={860} y2={y} />
        ))}
      </g>
      <g fill="none" stroke="#2f7582" strokeWidth={1.8} opacity={0.8}>
        <path d="M 60 170 L 450 0 L 880 220" />
        <path d="M 450 0 L 455 45 L 825 230" />
        <path d="M 880 220 L 830 700" />
        <path d="M 20 700 L 830 700" />
        <path d="M 215 175 L 205 700" />
      </g>
    </g>
  );
};

const DarkRoomFull: React.FC<{frame: number}> = ({frame}) => {
  const flicker = 0.86 + Math.sin(frame / 5.1) * 0.08 + Math.sin(frame / 2.7) * 0.04;
  const glow = 120 + Math.sin(frame / 7) * 14;
  return (
    <svg width={870} height={680} viewBox="0 0 900 720" style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="dark-side" x1="0" y1="0" x2="0.45" y2="1">
          <stop offset="0" stopColor="#010404" />
          <stop offset="0.55" stopColor="#03141a" />
          <stop offset="0.82" stopColor="#0b4551" />
          <stop offset="1" stopColor="#086b79" />
        </linearGradient>
        <linearGradient id="dark-wall" x1="0.15" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#062831" />
          <stop offset="0.45" stopColor="#07505f" />
          <stop offset="0.78" stopColor="#0a6f7b" />
          <stop offset="1" stopColor="#023b46" />
        </linearGradient>
        <radialGradient id="phone-glow">
          <stop offset="0" stopColor="#e2fff2" stopOpacity={1} />
          <stop offset="0.18" stopColor="#6dffd0" stopOpacity={0.95} />
          <stop offset="0.55" stopColor="#19e5a1" stopOpacity={0.35} />
          <stop offset="1" stopColor="#00a57f" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="face-glow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d4ffe8" stopOpacity={0.8} />
          <stop offset="1" stopColor="#20ddb0" stopOpacity={0.1} />
        </linearGradient>
      </defs>
      <RoomOutline />
      {/* silhouetted prisoner */}
      <path
        d="M 512 365 C 568 396 640 450 654 518 C 668 590 628 632 660 700 L 566 700 C 546 612 532 512 508 438 Z"
        fill="#000"
      />
      <g transform={`translate(0 ${Math.sin(frame / 17) * 1.4})`}>
        <path
          d="M 238 332 C 232 216 300 128 402 112 C 506 96 584 176 594 286 C 602 360 566 402 510 406 L 352 406 C 284 404 246 372 238 332 Z"
          fill="#000"
        />
        <path
          d="M 510 364 C 518 298 550 236 594 180 C 616 151 642 112 667 92 C 686 78 705 92 700 116 C 690 155 660 200 632 240 C 606 276 594 322 605 366 C 596 390 540 392 510 364 Z"
          fill="#000"
        />
        <path
          d="M 236 438 C 284 386 390 360 478 380 C 570 394 612 456 611 522 C 609 577 573 618 526 654 L 504 700 L 426 700 C 430 643 444 607 421 571 C 386 512 306 484 236 468 Z"
          fill="#000"
        />
        {/* head, lit from the phone */}
        <ellipse cx={650} cy={78} rx={33} ry={25} fill="#010202" />
        <circle cx={663} cy={99} r={21} fill="#021311" />
        <path
          d="M 629 82 C 642 58 676 56 692 76 L 687 92 C 668 78 649 82 634 96 Z"
          fill="#020909"
        />
        <circle cx={672} cy={102} r={16} fill="url(#face-glow)" opacity={0.6} />
        {/* phone light halo */}
        <circle cx={704} cy={108} r={glow} fill="url(#phone-glow)" opacity={0.5 * flicker} />
        <g transform="translate(692 102) rotate(-25)">
          <rect x={0} y={0} width={22} height={40} rx={4} fill="#0b1211" />
          <rect x={3} y={4} width={16} height={29} rx={2} fill="#6bf9d9" opacity={flicker} />
          <rect x={3} y={5} width={16} height={8} fill="#dbfff2" opacity={0.8} />
        </g>
        <path
          d="M 650 132 C 667 104 688 92 707 105 C 724 117 718 139 700 153 C 681 166 660 159 650 148 Z"
          fill="#010202"
        />
        {/* cyan rim light along the right side of the body */}
        <path
          d="M 590 304 C 612 354 604 386 562 402"
          fill="none"
          stroke="#1d7f89"
          strokeWidth={4}
          opacity={0.5}
        />
      </g>
      {/* clock, glowing */}
      <g transform="translate(750 294)">
        <circle r={62} fill="#1be4d2" opacity={0.12} />
        <circle r={48} fill="#05242a" stroke="#56d4d8" strokeWidth={3.2} />
        <circle r={38} fill="#031115" stroke="#2a868c" strokeWidth={1.8} />
        <g stroke="#8af1f2" strokeWidth={2} opacity={0.8}>
          {Array.from({length: 12}).map((_, i) => {
            const a = (Math.PI * 2 * i) / 12;
            return (
              <line
                key={i}
                x1={Math.cos(a) * 28}
                y1={Math.sin(a) * 28}
                x2={Math.cos(a) * 35}
                y2={Math.sin(a) * 35}
              />
            );
          })}
        </g>
        <line
          x1={0}
          y1={0}
          x2={18}
          y2={-24}
          stroke="#d8ffff"
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        <line
          x1={0}
          y1={0}
          x2={-22}
          y2={10}
          stroke="#d8ffff"
          strokeWidth={2.4}
          strokeLinecap="round"
        />
        <circle r={4} fill="#ff6430" />
      </g>
      {/* teal lip along the left panel */}
      <path
        d="M 60 170 L 215 175 L 205 700 L 20 700 Z"
        fill="none"
        stroke="#1d8c97"
        strokeWidth={2}
        opacity={0.35}
      />
    </svg>
  );
};

const EmptyRoom: React.FC = () => (
  <svg width={870} height={680} viewBox="0 0 900 720" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="empty-side" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0" stopColor="#031517" />
        <stop offset="1" stopColor="#0b5b68" />
      </linearGradient>
      <linearGradient id="empty-wall" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#0b4752" />
        <stop offset="1" stopColor="#041d25" />
      </linearGradient>
    </defs>
    <path
      d="M 60 170 L 215 175 L 205 700 L 20 700 Z"
      fill="url(#empty-side)"
      opacity={0.8}
    />
    <path
      d="M 455 45 L 825 230 L 830 700 L 205 700 L 215 175 Z"
      fill="url(#empty-wall)"
      opacity={0.32}
    />
    <RoomOutline lit />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  Saucer + tractor beam                                              */
/* ------------------------------------------------------------------ */

const SaucerBeam: React.FC<{frame: number}> = ({frame}) => {
  const local = frame - 64;
  const grow = interpolate(local, [0, 7], [0.42, 1], {...clamp, easing: easeOut});
  const bob = Math.sin(local / 9) * 5;
  const pulse = 1 + Math.sin(local / 5.5) * 0.025;
  const sourceY = 250;
  const sway = Math.sin(local / 17) * 18;
  const phoneY = 760 - local * 4.3 + Math.sin(local / 6) * 8;
  const phoneRot = 25 + local * 2.7;
  const beamOpacity = interpolate(local, [0, 6], [0, 1], clamp);

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateY(${interpolate(local, [0, 8], [35, 0], {...clamp, easing: easeOut})}px)`,
        }}
      >
        {/* blue world */}
        <WaveLandscape frame={frame} bottomOnly />

        {/* light cone */}
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{position: 'absolute', inset: 0, opacity: beamOpacity}}
        >
          <defs>
            <linearGradient id="beam-aura" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#29bfd1" stopOpacity={0.35} />
              <stop offset="0.5" stopColor="#0d6ea5" stopOpacity={0.4} />
              <stop offset="1" stopColor="#024a6a" stopOpacity={0.12} />
            </linearGradient>
            <linearGradient id="beam-main" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#dcf1c5" />
              <stop offset="0.35" stopColor="#d7ec9e" />
              <stop offset="0.62" stopColor="#7de5c5" />
              <stop offset="1" stopColor="#08b4cd" />
            </linearGradient>
            <linearGradient id="beam-edge" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f8f6a5" stopOpacity={0.96} />
              <stop offset="0.45" stopColor="#e7ee93" stopOpacity={0.86} />
              <stop offset="1" stopColor="#d9e873" stopOpacity={0.92} />
            </linearGradient>
            <filter id="beam-blur" x="-40%" y="-20%" width="180%" height="160%">
              <feGaussianBlur stdDeviation="24" />
            </filter>
            <radialGradient id="beam-bloom">
              <stop offset="0" stopColor="#67d6ba" stopOpacity={0.6} />
              <stop offset="1" stopColor="#0b5680" stopOpacity={0} />
            </radialGradient>
          </defs>
          {/* halo behind the beam */}
          <ellipse cx={960} cy={760} rx={760} ry={560} fill="url(#beam-bloom)" />
          <g
            transform={`translate(960 0) scale(${grow * 1.05} 1) translate(-960 0)`}
            opacity={0.95}
          >
            <path
              d="M 880 248 C 850 390 760 500 690 660 C 640 792 590 970 505 1120 L 1415 1120 C 1320 940 1268 780 1200 590 C 1135 420 1032 306 1010 248 Z"
              fill="url(#beam-aura)"
              filter="url(#beam-blur)"
            />
            <path
              d={`M 925 ${sourceY} C ${910 + sway} 380 ${820 + sway * 0.6} 530 744 700 C 684 828 646 972 582 1120 L 1338 1120 C 1264 964 1216 812 1162 660 C 1114 522 1026 362 994 ${sourceY} Z`}
              fill="url(#beam-main)"
              opacity={0.95}
            />
            {/* inner yellow side ribbons */}
            <path
              d={`M 925 ${sourceY} C ${918 + sway * 0.5} 380 864 536 792 704 C 742 838 718 1006 700 1120 L 760 1120 C 760 974 770 836 824 700 C 870 568 926 420 946 ${sourceY} Z`}
              fill="url(#beam-edge)"
              opacity={0.92}
            />
            <path
              d={`M 992 ${sourceY} C ${1008 + sway * 0.5} 392 1068 506 1134 662 C 1190 800 1238 966 1296 1120 L 1220 1120 C 1178 964 1130 818 1078 680 C 1024 548 986 404 976 ${sourceY} Z`}
              fill="url(#beam-edge)"
              opacity={0.92}
            />
            {/* white-hot core vein */}
            <path
              d={`M 960 ${sourceY + 8} C ${958 + sway * 0.3} 440 936 660 920 880 L 1002 880 C 992 640 978 420 962 ${sourceY + 8} Z`}
              fill="#f6f9c3"
              opacity={0.32}
            />
          </g>
          {/* vertical white seam */}
          <line x1={960} y1={sourceY} x2={960} y2={1030} stroke="#f5ffdb" strokeWidth={2.2} opacity={0.7} />
          {/* pulsing rings */}
          {[0, 1, 2].map((i) => {
            const ring = (local * 1.7 + i * 62) % 190;
            return (
              <ellipse
                key={i}
                cx={960}
                cy={420 + ring * 3.2}
                rx={100 + ring * 1.5}
                ry={22 + ring * 0.28}
                fill="none"
                stroke="#c9ffe9"
                strokeWidth={2}
                opacity={(1 - ring / 190) * 0.28 * beamOpacity}
              />
            );
          })}
          {/* falling black phone */}
          <g transform={`translate(${960 + Math.sin(local / 8) * 12} ${phoneY}) rotate(${phoneRot})`}>
            <ellipse rx={45} ry={38} fill="#69ffda" opacity={0.18} />
            <path
              d="M -18 -32 L 20 -26 L 25 28 L -10 36 L -27 6 Z"
              fill="#05100f"
              stroke="#42d7b2"
              strokeWidth={2.2}
            />
            <path d="M -8 -22 L 12 -18 L 14 20 L -5 25 Z" fill="#27b69e" opacity={0.55} />
          </g>
        </svg>

        {/* saucer */}
        <svg
          width={1920}
          height={1080}
          viewBox="0 0 1920 1080"
          style={{position: 'absolute', inset: 0, opacity: beamOpacity}}
        >
          <g transform={`translate(960 ${182 + bob}) scale(${pulse})`}>
            <defs>
              <linearGradient id="saucer-body" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#194c5d" />
                <stop offset="0.55" stopColor="#0a2b39" />
                <stop offset="1" stopColor="#04141e" />
              </linearGradient>
              <linearGradient id="saucer-yellow" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#f2d21c" />
                <stop offset="0.48" stopColor="#fff070" />
                <stop offset="1" stopColor="#e7bd12" />
              </linearGradient>
              <linearGradient id="saucer-teal" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#076a7f" />
                <stop offset="0.5" stopColor="#19c5d4" />
                <stop offset="1" stopColor="#0a7382" />
              </linearGradient>
            </defs>
            {/* antenna */}
            <line x1={0} y1={-88} x2={0} y2={-48} stroke="#1f7a80" strokeWidth={4} />
            <circle cx={0} cy={-96} r={7} fill="#49ded7" stroke="#124c57" strokeWidth={2} />
            {/* dome */}
            <path
              d="M -92 0 C -84 -66 84 -66 92 0 Z"
              fill="url(#saucer-body)"
              stroke="#1a6d77"
              strokeWidth={2.6}
            />
            <path
              d="M -54 -34 C -22 -55 24 -55 52 -34"
              fill="none"
              stroke="#5ad6d1"
              strokeWidth={4}
              opacity={0.4}
            />
            {/* flying saucer disc */}
            <ellipse cx={0} cy={16} rx={194} ry={37} fill="url(#saucer-body)" stroke="#277b83" strokeWidth={2.6} />
            <path
              d="M -176 6 C -90 -22 90 -22 176 6"
              fill="none"
              stroke="#3fa7ac"
              strokeWidth={2.2}
              opacity={0.65}
            />
            {/* lights in the rim */}
            {[-128, -78, -26, 28, 80, 130].map((x, i) => (
              <ellipse key={x} cx={x} cy={8 - Math.abs(x) * 0.05} rx={17} ry={6} fill={i % 2 ? '#e7d255' : '#1fb8c6'} opacity={0.75} />
            ))}
            {/* glowing yellow belt */}
            <ellipse cx={0} cy={40} rx={176} ry={30} fill="url(#saucer-yellow)" stroke="#9c7f12" strokeWidth={2} />
            <ellipse cx={0} cy={44} rx={150} ry={23} fill="url(#saucer-teal)" stroke="#0b4959" strokeWidth={2} />
            <ellipse cx={0} cy={46} rx={108} ry={16} fill="#02313e" opacity={0.85} />
            {[0, 1, 2].map((i) => (
              <ellipse
                key={i}
                cx={0}
                cy={38}
                rx={118 + i * 22}
                ry={17 + i * 5}
                fill="none"
                stroke="#ffe979"
                strokeWidth={2}
                opacity={0.35 - i * 0.08}
              />
            ))}
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/**
 * 14.54 – 19.58s
 * The bathroom goes dark. A phone-coloured glow is all that's left of the
 * occupant; the room turns into an empty box and is replaced by a saucer
 * tractor beam that lifts the phone into the night.
 */
export const DarkRoomScene: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame;

  if (local >= 64) {
    return <SaucerBeam frame={frame} />;
  }

  const fadeIn = interpolate(local, [0, 6], [0, 1], clamp);
  const rotate = interpolate(local, [24, 52, 64], [0, -58, -78], {...clamp, easing: easeInOut});
  const shiftX = interpolate(local, [24, 52, 64], [0, -20, -330], {...clamp, easing: easeInOut});
  const shiftY = interpolate(local, [24, 52, 64], [0, 6, -70], {...clamp, easing: easeInOut});
  const cameraScale = interpolate(local, [0, 20, 56], [1.04, 1, 0.95], {...clamp, easing: easeOut});
  const silhouetteOpacity = interpolate(local, [36, 48], [1, 0], clamp);
  const emptyOpacity = interpolate(local, [36, 48], [0, 1], clamp);
  const exit = interpolate(local, [56, 64], [0, 1], {...clamp, easing: easeIn});
  const rootOpacity = fadeIn * (1 - exit * 0.65);

  return (
    <AbsoluteFill style={{backgroundColor: '#000', opacity: rootOpacity, overflow: 'hidden'}}>
      <WaveLandscape frame={frame} />
      {/* blue backlight */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(25, 117, 155, 0.28) 0%, rgba(0, 30, 48, 0.1) 38%, transparent 65%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 960 - 435,
          top: 200,
          width: 870,
          height: 680,
          perspective: 1800,
          transform: `translate(${shiftX}px, ${shiftY}px) scale(${cameraScale}) rotateY(${rotate}deg) rotateZ(${Math.sin(local / 14) * 0.8}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div style={{position: 'absolute', inset: 0, opacity: silhouetteOpacity}}>
          <DarkRoomFull frame={frame} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: emptyOpacity}}>
          <EmptyRoom />
        </div>
      </div>
      {/* foreground darkness frames the action */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 56%, transparent 35%, rgba(0, 0, 0, 0.55) 88%)',
        }}
      />
    </AbsoluteFill>
  );
};
