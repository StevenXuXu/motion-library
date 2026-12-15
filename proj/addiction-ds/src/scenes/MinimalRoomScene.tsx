import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, easeOut} from '../lib/anim';

const ORANGE = '#ff4b13';
const TEAL = '#00b9a8';

const MinimalPerson: React.FC<{frame: number}> = ({frame}) => {
  const breath = Math.sin(frame / 31) * 2.2;
  const headBob = Math.sin(frame / 26 + 0.8) * 1.4;
  const armRotate = Math.sin(frame / 28) * 0.8;
  const fingerFlex = Math.sin(frame / 14) * 2.2;
  return (
    <g>
      {/* black slab / phone standing beside the figure */}
      <path
        d="M 602 306 C 636 326 660 382 660 448 L 660 770 L 606 770 Z"
        fill="#0b0b0e"
      />
      <path d="M 614 318 C 644 344 650 392 650 450 L 650 752" fill="none" stroke="#27272b" strokeWidth={3} opacity={0.4} />
      {/* teal lower body / duvet */}
      <g transform={`translate(0 ${breath})`}>
        <path
          d="M 198 772 C 164 688 164 574 208 484 C 254 388 376 326 492 324 C 572 322 628 366 632 438 L 632 772 Z"
          fill={TEAL}
        />
        <path
          d="M 268 528 C 318 442 428 366 530 344"
          fill="none"
          stroke="#8ce8d8"
          strokeWidth={6}
          opacity={0.22}
          strokeLinecap="round"
        />
        <path d="M 498 534 C 511 566 516 612 512 656" fill="none" stroke="#123a38" strokeWidth={2.4} opacity={0.55} />
      </g>
      {/* orange arm */}
      <g transform={`rotate(${armRotate} 470 430)`}>
        <path
          d="M 300 332 C 298 302 330 286 360 300 L 470 350 C 514 372 546 414 568 462 L 538 532 C 506 496 476 468 438 444 L 318 388 C 302 380 296 356 300 332 Z"
          fill={ORANGE}
        />
        <path
          d="M 474 440 C 520 430 576 452 612 486 C 642 516 660 554 652 590 C 642 630 608 652 576 642 C 546 632 530 604 520 574 L 486 512 Z"
          fill={ORANGE}
        />
        <path d="M 330 316 C 364 316 412 336 448 364" fill="none" stroke="#ffd3ad" strokeWidth={5} opacity={0.3} strokeLinecap="round" />
      </g>
      {/* four fingers with ring nails */}
      <g
        transform={`translate(${Math.sin(frame / 20) * 1.2} ${fingerFlex * 0.6}) rotate(${fingerFlex} 600 575)`}
      >
        {[
          {x: 596, y: 594, w: 28, h: 76, rot: -10},
          {x: 626, y: 598, w: 27, h: 82, rot: -3},
          {x: 656, y: 596, w: 26, h: 78, rot: 4},
          {x: 684, y: 588, w: 24, h: 66, rot: 12},
        ].map((finger, i) => (
          <g key={i} transform={`rotate(${finger.rot} ${finger.x} ${finger.y})`}>
            <rect x={finger.x - finger.w / 2} y={finger.y - 14} width={finger.w} height={finger.h + 14} rx={finger.w / 2} fill={ORANGE} stroke="#171516" strokeWidth={2.2} />
            <ellipse
              cx={finger.x}
              cy={finger.y + finger.h - 17}
              rx={10}
              ry={12}
              fill="none"
              stroke="#181616"
              strokeWidth={3.6}
            />
          </g>
        ))}
      </g>
      {/* head, just peeking over the arm */}
      <g transform={`translate(0 ${headBob})`}>
        <path d="M 490 152 C 500 132 536 126 556 144 L 570 178 C 548 190 518 186 500 172 Z" fill="#0c0b0d" />
        <ellipse cx={512} cy={136} rx={38} ry={30} fill="#ff5a22" stroke="#161415" strokeWidth={2.6} transform="rotate(-10 512 136)" />
        <path d="M 494 114 C 512 100 538 104 551 120 L 543 136 C 526 122 508 118 488 126 Z" fill="#ffd52d" stroke="#161415" strokeWidth={2} />
        <circle cx={506} cy={160} r={20} fill="#f5f1e5" stroke="#161415" strokeWidth={2.4} />
        <circle cx={511} cy={160} r={5} fill="#171416" />
        <path d="M 496 174 Q 506 181 518 174" fill="none" stroke="#171416" strokeWidth={2.4} />
        <path d="M 534 166 C 550 170 562 180 572 194" fill="none" stroke="#0b0b0d" strokeWidth={12} strokeLinecap="round" />
      </g>
    </g>
  );
};

const RoomLines: React.FC = () => (
  <g fill="none" stroke="#1a1a17" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
    {/* outer house */}
    <path d="M 110 122 L 650 10 L 1070 146 L 1030 765 L 50 760 Z" />
    {/* roof fold */}
    <path d="M 420 144 L 650 10 L 856 114" />
    <path d="M 470 152 L 624 44" opacity={0.75} />
    {/* arch of the inner room */}
    <path d="M 322 764 L 322 488 C 322 308 486 218 642 280 C 754 324 798 420 798 524 L 798 764" />
    <path d="M 322 488 C 330 372 412 288 520 266" opacity={0.85} />
    {/* window / wall plane on the right */}
    <path d="M 798 424 L 886 360 L 886 764" />
    <path d="M 886 360 L 1010 434 L 1010 762" />
    <path d="M 798 424 L 916 490 L 1010 434" opacity={0.8} />
    {/* little floor tick */}
    <path d="M 890 728 L 890 748" opacity={0.7} />
    <path d="M 848 756 L 932 758" opacity={0.75} />
  </g>
);

/**
 * 45.75 – 52.92s
 * A quiet, almost-empty white drawing: a tiny figure curled up in a house of
 * thin lines. Their phone glows. A notification bubble appears. Nothing
 * happens, which is exactly the point.
 */
export const MinimalRoomScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const intro = spring({frame, fps, config: {damping: 18, stiffness: 90, mass: 0.9}});
  const roomOpacity = interpolate(frame, [0, 5], [0, 1], clamp);
  const zoom = interpolate(frame, [0, 6, 115, 172], [0.955, 1, 1.02, 1.08], {...clamp, easing: easeOut});
  const bubbleIn = spring({
    frame: frame - Math.round(3.9 * fps),
    fps,
    config: {damping: 12, stiffness: 160, mass: 0.55},
  });
  const bubbleOpacity = interpolate(frame, [Math.round(3.9 * fps), Math.round(4.1 * fps)], [0, 1], clamp);
  const tinyGlow = 0.75 + Math.sin(frame / 12) * 0.14;

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse at 50% 50%, #f4f4e8 0%, #f1f2e4 58%, #eef0e2 100%)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 570,
          top: 285,
          width: 740,
          height: 540,
          opacity: roomOpacity,
          transform: `scale(${zoom * (0.965 + intro * 0.035)})`,
          transformOrigin: '52% 55%',
        }}
      >
        <svg width={740} height={540} viewBox="0 0 1100 800" style={{overflow: 'visible'}}>
          <defs>
            <filter id="room-tiny-glow">
              <feGaussianBlur stdDeviation="6" />
            </filter>
            <radialGradient id="room-phone-glow">
              <stop offset="0" stopColor="#ffffff" stopOpacity={0.9} />
              <stop offset="0.45" stopColor="#e4f1e7" stopOpacity={0.3} />
              <stop offset="1" stopColor="#f1f2e4" stopOpacity={0} />
            </radialGradient>
          </defs>
          <RoomLines />
          <MinimalPerson frame={frame} />
          {/* quiet little phone on the floor */}
          <rect x={754} y={772} width={34} height={19} rx={3} fill="#141416" />
          <rect x={788} y={770} width={168} height={31} rx={4} fill="#c9c8c0" stroke="#1b1b18" strokeWidth={2.6} />
          <rect x={800} y={778} width={46} height={10} fill="#f4f1e4" opacity={0.6} />
          <rect x={856} y={778} width={42} height={10} fill="#f4f1e4" opacity={0.35} />
          {/* notification bubble that pops in later */}
          {bubbleOpacity > 0.01 ? (
            <g
              opacity={bubbleOpacity}
              transform={`translate(882 742) scale(${0.5 + 0.5 * bubbleIn}) translate(-882 -742)`}
            >
              <path
                d="M 856 727 C 856 710 870 703 884 703 C 902 703 914 710 914 724 C 914 740 900 748 884 748 C 879 748 874 747 869 746 L 858 755 L 861 741 C 858 737 856 732 856 727 Z"
                fill="#f4f3e8"
                stroke="#1c1b18"
                strokeWidth={3.2}
              />
              <g fill="#1c1b18">
                <circle cx={872} cy={727} r={2.4} />
                <circle cx={884} cy={727} r={2.4} />
                <circle cx={896} cy={727} r={2.4} />
              </g>
            </g>
          ) : null}
          {/* faint breath of light from the black slab */}
          <ellipse cx={632} cy={440} rx={50} ry={100} fill="url(#room-phone-glow)" opacity={tinyGlow * 0.4} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
