import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, clamp01, easeOutCubic, lerp, tween} from '../lib';

const CREAM = '#F1F0E3';
const INK = '#141414';

const dotted = (t: number, phase: number) =>
  [0, 1, 2].map((i) => {
    const bounce = Math.max(0, Math.sin(t * 4.2 - i * 0.7 + phase));
    return {y: -bounce * 5, o: 0.55 + 0.45 * bounce};
  });

const BubbleDots: React.FC<{t: number; x: number; y: number; scale?: number}> = ({
  t,
  x,
  y,
  scale = 1,
}) => {
  const dots = dotted(t, 0);
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M -64 -36 C -64 -60 -44 -72 -6 -72 L 22 -72 C 56 -72 76 -56 76 -28 C 76 0 56 16 22 16 L 20 16 L 8 46 L -4 16 C -44 16 -64 2 -64 -22 Z"
        fill="#F7F5EA"
        stroke={INK}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      {dots.map((d, i) => (
        <circle key={i} cx={-20 + i * 22} cy={-28 + d.y} r={4.2} fill={INK} opacity={d.o} />
      ))}
    </g>
  );
};

const LineArtPerson: React.FC<{t: number}> = ({t}) => {
  const breathe = Math.sin(t * 2.2) * 2.2;
  const armTap = Math.sin(t * 5.6) * 1.8 + Math.sin(t * 2.8) * 1.2;
  const blinkT = ((t % 3.6) + 3.6) % 3.6;
  const blink = blinkT > 3.4 ? 0.12 : 1;
  const bubbleIn = tween(t, 49.35, 49.6, 0, 1, easeOutCubic);
  const barIn = tween(t, 46.2, 46.5, 0, 1, easeOutCubic);

  return (
    <g transform={`translate(0 ${breathe * 0.35})`}>
      {/* room contour */}
      <g fill="none" stroke={INK} strokeWidth={3.1} strokeLinejoin="round">
        <path d="M 600 802 L 600 400 L 962 288 L 1240 400 L 1232 802 Z" />
        <path d="M 652 802 L 652 432 L 962 328 L 1206 432 L 1200 802" opacity={0.8} />
        <path d="M 790 331 L 960 298" />
        <path d="M 960 330 L 1110 389" />
        <path d="M 1132 500 C 1148 590 1138 690 1122 764" opacity={0.8} />
        <path d="M 770 802 C 668 704 664 506 776 408 C 852 340 958 350 1004 426" strokeWidth={2.8} />
        <path d="M 642 802 L 642 470" opacity={0.45} />
      </g>

      {/* ground line + phone bar */}
      <path d="M 600 802 L 1232 802" stroke={INK} strokeWidth={3} />
      <g opacity={barIn}>
        <rect x={1090} y={792} width={112} height={20} fill="#CBC9BE" stroke={INK} strokeWidth={2} />
        <rect x={1104} y={797} width={38} height={10} fill="none" stroke="#F7F5EA" strokeWidth={2} />
        <rect x={1150} y={797} width={38} height={10} fill="none" stroke="#F7F5EA" strokeWidth={2} />
      </g>

      {/* black shadow / phone */}
      <path
        d="M 936 594 C 1004 578 1040 630 1030 700 C 1020 772 986 802 936 802 L 900 802 L 918 610 Z"
        fill="#0A0A0A"
      />
      <g transform="translate(960 640) rotate(-9)">
        <rect x={-34} y={-112} width={68} height={224} rx={12} fill="#050505" />
        <rect x={-22} y={-88} width={44} height={176} rx={6} fill="#0E0E0E" />
      </g>

      {/* teal legs / torso */}
      <g transform={`translate(0 ${breathe})`}>
        <path
          d="M 650 802 C 640 734 686 690 758 660 C 824 632 882 600 926 560 L 978 620 L 1008 802 Z"
          fill="#00AAB0"
          stroke={INK}
          strokeWidth={3}
        />
        <path
          d="M 884 466 C 904 448 942 448 958 470 L 1008 540 C 1038 602 1040 702 1010 802 L 960 802 L 942 652 C 922 602 892 540 884 466 Z"
          fill="#00AAB0"
          stroke={INK}
          strokeWidth={3}
        />
        <path d="M 940 650 C 956 700 968 752 970 802" fill="none" stroke={INK} strokeWidth={2.6} opacity={0.8} />
      </g>

      {/* orange arm reaching to the phone */}
      <g transform={`rotate(${armTap} 820 470)`}>
        <path
          d="M 800 462 C 876 428 976 462 1002 532 C 1024 594 1016 682 986 724 C 958 762 908 748 894 706 C 874 644 802 560 772 520 Z"
          fill="#FF5400"
          stroke={INK}
          strokeWidth={3}
        />
        <path
          d="M 930 552 C 962 572 984 604 990 634"
          fill="none"
          stroke={INK}
          strokeWidth={2.6}
          strokeLinecap="round"
        />
        <path
          d="M 898 704 C 916 682 948 676 966 694 C 978 706 972 728 952 734 C 930 740 902 728 898 704 Z"
          fill="#FF5400"
          stroke={INK}
          strokeWidth={2.6}
        />
        <g fill="none" stroke={INK} strokeWidth={2.2}>
          <path d="M 924 700 C 932 706 936 716 932 724" />
          <path d="M 942 694 C 950 700 954 710 950 718" />
        </g>
      </g>

      {/* head with cap */}
      <g transform={`translate(902 ${398 + Math.sin(t * 2.4) * 2})`}>
        <path d="M -30 -22 C -24 -52 26 -58 40 -26 L 44 -10 L -26 -8 Z" fill="#FFB000" stroke={INK} strokeWidth={2.6} />
        <path d="M -48 -8 C -36 -4 18 -12 48 -16 L 54 -8 C 16 2 -18 6 -50 2 Z" fill={INK} />
        <circle cx={0} cy={8} r={27} fill="#FF5400" stroke={INK} strokeWidth={2.8} />
        <ellipse cx={-2} cy={6} rx={13} ry={10 * blink} fill="#F7F5EA" stroke={INK} strokeWidth={2.2} />
        <circle cx={2} cy={6} r={4.4 * blink} fill={INK} />
        <path d="M -30 44 C -20 70 8 82 32 66" fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      </g>

      {/* typing bubble */}
      <g opacity={bubbleIn} transform={`translate(0 ${(1 - bubbleIn) * 14})`}>
        <BubbleDots t={t} x={1184} y={724} scale={0.9} />
      </g>
    </g>
  );
};

const LineArtPhone: React.FC<{t: number}> = ({t}) => (
  <g opacity={0.55}>
    <rect x={1090} y={792} width={112} height={20} fill="#CBC9BE" />
    <rect x={1104} y={797} width={38} height={10} fill="none" stroke="#F1F0E3" strokeWidth={2} />
    <rect x={1150} y={797} width={38} height={10} fill="none" stroke="#F1F0E3" strokeWidth={2} />
  </g>
);

const HandCloseup: React.FC<{t: number}> = ({t}) => {
  const tt = t - 53.05;
  const fingers = [0, 1, 2, 3].map((i) => {
    const speed = 4.3 + i * 0.35;
    const angle = 13 + Math.sin(tt * speed + i * 0.85) * 7 + Math.sin(tt * 2.1) * 2;
    const knuckle = [
      [885, 528],
      [942, 520],
      [997, 514],
      [1050, 502],
    ][i];
    const tip = [
      [915, 690],
      [982, 676],
      [1024, 650],
      [1066, 606],
    ][i];
    return {angle, knuckle, tip, i};
  });
  const thumbAngle = 4 + Math.sin(tt * 3.1) * 5;
  const bubbleDots = dotted(t, 0);

  return (
    <g>
      <defs>
        <clipPath id="handClip">
          <rect x={530} y={440} width={862} height={370} />
        </clipPath>
      </defs>
      <g clipPath="url(#handClip)">
        {/* teal sleeve */}
        <path d="M 530 560 C 590 540 660 560 704 610 L 768 812 L 530 812 Z" fill="#00AAB0" stroke={INK} strokeWidth={3} />
        <path d="M 530 700 C 600 714 660 746 704 792" fill="none" stroke={INK} strokeWidth={2.6} opacity={0.5} />

        {/* black phone slab */}
        <path d="M 700 606 C 736 576 804 570 840 596 L 902 700 C 922 756 902 808 860 812 L 690 812 Z" fill="#0B0B0B" />
        <path d="M 700 606 C 736 576 804 570 840 596" fill="none" stroke="#3B3B3B" strokeWidth={3} />

        {/* palm / forearm */}
        <path
          d="M 530 452 C 640 438 760 452 858 474 C 928 490 1002 498 1076 518 C 1128 532 1150 566 1128 594 C 1104 624 1048 618 1000 606 L 862 612 C 762 632 638 620 530 604 Z"
          fill="#FF5400"
          stroke={INK}
          strokeWidth={3.2}
        />
        <path d="M 620 500 C 730 496 840 510 940 536" fill="none" stroke="#B93A00" strokeWidth={2.6} opacity={0.5} />

        {/* thumb */}
        <g transform={`rotate(${thumbAngle} 812 566)`}>
          <path
            d="M 800 548 C 836 534 880 548 892 586 C 904 622 880 662 842 668 C 802 674 772 646 772 610 C 772 580 780 560 800 548 Z"
            fill="#FF5400"
            stroke={INK}
            strokeWidth={3}
          />
          <ellipse cx={836} cy={636} rx={15} ry={19} fill="#FF5400" stroke={INK} strokeWidth={2.4} />
          <ellipse cx={842} cy={638} rx={8} ry={11} fill="#C84200" opacity={0.5} />
        </g>

        {/* four tapping fingers */}
        {fingers.map(({angle, knuckle, tip, i}) => (
          <g key={i} transform={`rotate(${angle} ${knuckle[0]} ${knuckle[1]})`}>
            <path
              d={`M ${knuckle[0]} ${knuckle[1]} Q ${(knuckle[0] + tip[0]) / 2 - 12} ${(knuckle[1] + tip[1]) / 2} ${tip[0]} ${tip[1]}`}
              fill="none"
              stroke="#FF5400"
              strokeWidth={62}
              strokeLinecap="round"
            />
            <path
              d={`M ${knuckle[0]} ${knuckle[1]} Q ${(knuckle[0] + tip[0]) / 2 - 12} ${(knuckle[1] + tip[1]) / 2} ${tip[0]} ${tip[1]}`}
              fill="none"
              stroke={INK}
              strokeWidth={66}
              strokeLinecap="round"
              opacity={0.9}
              style={{mixBlendMode: 'normal'}}
            />
            <path
              d={`M ${knuckle[0]} ${knuckle[1]} Q ${(knuckle[0] + tip[0]) / 2 - 12} ${(knuckle[1] + tip[1]) / 2} ${tip[0]} ${tip[1]}`}
              fill="none"
              stroke="#FF5400"
              strokeWidth={60}
              strokeLinecap="round"
            />
            <ellipse cx={tip[0]} cy={tip[1]} rx={17} ry={22} fill="#FF5400" stroke={INK} strokeWidth={2.6} />
            <ellipse cx={tip[0] + 2} cy={tip[1] + 2} rx={9} ry={13} fill="#C84200" opacity={0.5} />
          </g>
        ))}

        {/* typing bubble inside the frame */}
        <BubbleDots t={t} x={1168} y={716} scale={0.82} />
      </g>

      {/* phone base bar */}
      <g>
        <rect x={998} y={790} width={238} height={30} fill="#CBC9BE" stroke={INK} strokeWidth={2.2} />
        <rect x={1024} y={798} width={46} height={13} fill="none" stroke="#F7F5EA" strokeWidth={2.4} />
        <rect x={1084} y={798} width={46} height={13} fill="none" stroke="#F7F5EA" strokeWidth={2.4} />
      </g>

      {/* frame */}
      <rect x={530} y={440} width={862} height={370} fill="none" stroke={INK} strokeWidth={3.4} />
    </g>
  );
};

export const CreamScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 43.3 + frame / FPS;

  // phase 1: the phone settles on the line
  const phoneT = clamp01((t - 43.3) / 0.62);
  const phoneY = lerp(410, 634, easeOutCubic(phoneT));
  const phoneRot = lerp(-58, 0, easeOutCubic(phoneT));
  const phoneScale = lerp(1.22, 0.88, easeOutCubic(phoneT));
  const lineGrow = tween(t, 43.78, 43.98, 0, 1, easeOutCubic);
  const phoneBob = Math.sin((t - 43.9) * 2.4) * 2;
  const phoneSink = tween(t, 45.5, 46.05, 0, 0.35);

  const artZoom = 1 + 0.02 * clamp01((t - 46.05) / 7);
  const lineArtOp = tween(t, 46.04, 46.16, 0, 1);
  const handOp = tween(t, 53.02, 53.1, 0, 1);

  return (
    <AbsoluteFill style={{backgroundColor: CREAM, overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <linearGradient id="slabGray" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B9B9B7" />
            <stop offset="45%" stopColor="#A2A2A0" />
            <stop offset="100%" stopColor="#7C7C7A" />
          </linearGradient>
          <radialGradient id="creamVignette" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0%" stopColor="#F7F5EA" />
            <stop offset="70%" stopColor="#F1F0E3" />
            <stop offset="100%" stopColor="#E9E7D9" />
          </radialGradient>
          <filter id="creamTinyGlow">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <rect width={1920} height={1080} fill="url(#creamVignette)" />

        {/* phase 1 */}
        {t < 46.1 ? (
          <g>
            <line
              x1={960 - 960 * lineGrow}
              y1={662}
              x2={960 + 960 * lineGrow}
              y2={662}
              stroke="#111111"
              strokeWidth={3}
              opacity={lineGrow > 0.01 ? 1 : 0}
            />
            <g
              transform={`translate(985 ${phoneY + phoneBob}) rotate(${phoneRot}) scale(${phoneScale} ${phoneScale * (1 - phoneSink)})`}
            >
              <polygon points="-270,-70 258,-54 250,-40 -278,-56" fill="#0C0C0C" />
              <polygon points="-278,-56 250,-40 262,58 -268,44" fill="url(#slabGray)" />
              <polygon points="250,-40 258,-54 270,46 262,58" fill="#0A0A0A" />
              <rect x={-92} y={-26} width={86} height={30} fill="none" stroke="#F4F2E8" strokeWidth={3} transform="rotate(6 -49 -11)" />
              <rect x={16} y={-22} width={86} height={30} fill="none" stroke="#F4F2E8" strokeWidth={3} transform="rotate(6 59 -7)" />
              <rect x={-278} y={-52} width={44} height={98} fill="#080808" />
            </g>
          </g>
        ) : null}

        {/* phase 2: line drawing */}
        {t >= 46.04 && t < 53.02 ? (
          <g opacity={lineArtOp}>
            <g transform={`translate(960 540) scale(${artZoom}) translate(-960 -540)`}>
              <LineArtPerson t={t} />
              <LineArtPhone t={t} />
            </g>
          </g>
        ) : null}

        {/* phase 3: the thumb close-up */}
        {t >= 53.02 ? (
          <g opacity={handOp}>
            <HandCloseup t={t} />
          </g>
        ) : null}
      </svg>
    </AbsoluteFill>
  );
};
