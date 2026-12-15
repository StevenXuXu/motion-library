import React from 'react';
import {AbsoluteFill, interpolate, interpolateColors, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, easeIn, easeInOut, easeOut} from '../lib/anim';

/* ------------------------------------------------------------------ */
/*  Falling body                                                       */
/* ------------------------------------------------------------------ */

const DivingPerson: React.FC = () => (
  <svg width={460} height={980} viewBox="0 0 460 980" style={{overflow: 'visible'}}>
    {/* long light-blue body */}
    <path
      d="M 190 240 C 262 252 300 372 300 530 C 300 702 270 858 232 980 L 102 980 C 132 804 120 542 150 300 Z"
      fill="#8fc7ec"
      stroke="#0b2138"
      strokeWidth={3.5}
    />
    <path
      d="M 148 500 C 108 646 80 816 58 958 L 104 980 C 134 812 166 646 184 510 Z"
      fill="#2d4d9c"
      stroke="#0b2138"
      strokeWidth={3}
    />
    <path
      d="M 152 232 C 116 302 118 392 152 480 L 286 470 C 294 380 252 270 200 236 Z"
      fill="#75b6e0"
      stroke="#0b2138"
      strokeWidth={3.2}
    />
    <path d="M 238 470 C 230 600 224 750 224 900" fill="none" stroke="#183b68" strokeWidth={2.4} opacity={0.65} />
    {/* head and cap */}
    <ellipse cx={208} cy={184} rx={56} ry={48} fill="#f0c51a" stroke="#10202c" strokeWidth={3} />
    <ellipse cx={210} cy={202} rx={33} ry={40} fill="#eef0e7" stroke="#10202c" strokeWidth={2.6} />
    <path d="M 174 186 C 188 156 228 152 245 176 L 239 197 C 220 178 196 180 179 198 Z" fill="#ff7a2d" />
    <ellipse cx={204} cy={199} rx={10} ry={14} fill="#d8eef5" stroke="#0c1d2c" strokeWidth={2.2} />
    <path d="M 190 186 Q 200 178 212 184" fill="none" stroke="#0c1d2c" strokeWidth={2} />
    <rect x={104} y={140} width={16} height={30} rx={3} fill="#183e3d" opacity={0} />
  </svg>
);

const CurledPerson: React.FC = () => (
  <svg width={560} height={660} viewBox="0 0 560 660" style={{overflow: 'visible'}}>
    {/* legs */}
    <path
      d="M 180 324 C 80 350 76 512 154 630 L 246 630 C 230 534 282 446 334 382 Z"
      fill="#2e4d9a"
      stroke="#081b32"
      strokeWidth={3}
    />
    <path
      d="M 268 354 C 244 470 248 566 320 650 L 394 604 C 342 542 372 454 422 388 Z"
      fill="#3555a0"
      stroke="#081b32"
      strokeWidth={3}
    />
    {/* arms hugging */}
    <path
      d="M 146 268 C 58 224 26 306 42 376 C 62 458 152 488 228 420 C 190 370 190 312 146 268 Z"
      fill="#3f84ca"
      stroke="#081b32"
      strokeWidth={3}
    />
    <path
      d="M 428 278 C 498 288 534 378 490 444 C 456 492 392 484 356 440 C 394 390 404 328 428 278 Z"
      fill="#3f84ca"
      stroke="#081b32"
      strokeWidth={3}
    />
    {/* light-blue torso */}
    <path
      d="M 184 194 C 232 166 334 176 376 242 C 430 324 430 462 378 526 C 324 578 224 560 194 478 C 146 386 140 280 184 194 Z"
      fill="#8ec6e8"
      stroke="#081b32"
      strokeWidth={3}
    />
    <path d="M 234 250 C 214 330 220 420 260 492" fill="none" stroke="#173c64" strokeWidth={2.4} opacity={0.55} />
    {/* raised arms */}
    <path
      d="M 200 236 C 190 186 204 136 224 104 C 246 68 266 96 258 128 C 248 170 240 206 236 248 Z"
      fill="#3477c3"
      stroke="#081b32"
      strokeWidth={2.8}
    />
    <path
      d="M 372 250 C 380 196 372 150 352 112 C 334 80 310 100 318 132 C 330 176 338 218 342 260 Z"
      fill="#3477c3"
      stroke="#081b32"
      strokeWidth={2.8}
    />
    <path
      d="M 202 102 L 196 72 M 220 94 L 216 60 M 240 98 L 242 66"
      stroke="#081b32"
      strokeWidth={7}
      strokeLinecap="round"
    />
    <path
      d="M 356 104 L 364 68 M 338 96 L 342 62 M 322 96 L 316 68"
      stroke="#081b32"
      strokeWidth={7}
      strokeLinecap="round"
    />
    {/* head */}
    <ellipse cx={280} cy={118} rx={34} ry={30} fill="#f0c91e" stroke="#081b32" strokeWidth={2.8} />
    <circle cx={266} cy={122} r={15} fill="#eff2e9" stroke="#081b32" strokeWidth={2.2} />
    <circle cx={290} cy={120} r={14} fill="#eff2e9" stroke="#081b32" strokeWidth={2.2} />
    <path d="M 274 134 Q 280 140 288 134" fill="none" stroke="#081b32" strokeWidth={3} />
    {/* little green glow of the phone */}
    <g transform="translate(330 44) rotate(24)">
      <rect x={0} y={0} width={34} height={13} rx={4} fill="#5ee2a2" stroke="#071d24" strokeWidth={2} />
      <rect x={5} y={3} width={24} height={6} rx={2} fill="#c9ffe2" />
    </g>
  </svg>
);

/* ------------------------------------------------------------------ */
/*  The glowing screen-card                                            */
/* ------------------------------------------------------------------ */

const FALL_CARD_PATH =
  'M 154 275 C 282 210 556 215 708 269 C 856 324 934 411 842 491 C 766 557 502 548 344 508 C 166 464 88 366 154 275 Z';

const FallCardArt: React.FC = () => (
  <svg width={1180} height={560} viewBox="0 0 1180 560" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="fallcard-bg" x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0" stopColor="#ff4c12" />
        <stop offset="0.46" stopColor="#ff653c" />
        <stop offset="1" stopColor="#ff8bc1" />
      </linearGradient>
      <clipPath id="fallcard-clip">
        <rect x={0} y={0} width={1180} height={560} rx={7} />
      </clipPath>
    </defs>
    <rect x={0} y={0} width={1180} height={560} rx={7} fill="url(#fallcard-bg)" />
    <g clipPath="url(#fallcard-clip)">
      <path d={FALL_CARD_PATH} fill="#050509" />
      {/* raised leg */}
      <path
        d="M 366 290 C 384 220 420 180 460 152 L 526 186 C 480 214 462 254 458 312 Z"
        fill="#050509"
      />
      <path d="M 462 154 L 476 112 L 492 162 Z" fill="#050509" />
      {/* arm */}
      <path
        d="M 552 272 C 566 236 584 218 604 210 L 634 242 C 610 252 590 276 580 312 Z"
        fill="#050509"
      />
      <path
        d="M 596 206 L 588 176 L 618 190 L 616 160 L 642 184 L 654 162 L 660 202 L 648 240 L 618 246 Z"
        fill="#050509"
      />
      {/* outflung hand */}
      <path
        d="M 736 262 C 770 286 792 320 794 352 C 800 388 812 416 826 430 L 806 442 C 784 430 770 404 762 370 C 752 334 730 312 702 294 Z"
        fill="#050509"
      />
      <path
        d="M 800 426 L 808 462 M 814 426 L 824 460 M 828 428 L 842 454 M 842 426 L 858 444"
        stroke="#050509"
        strokeWidth={14}
        strokeLinecap="round"
      />
      <circle cx={690} cy={254} r={15} fill="#050509" />
      <circle cx={696} cy={236} r={5} fill="#050509" />
    </g>
    <rect x={1.5} y={1.5} width={1177} height={557} rx={7} fill="none" stroke="#ffd6e6" strokeWidth={2} opacity={0.65} />
  </svg>
);

const BedCardArt: React.FC = () => (
  <svg width={1180} height={560} viewBox="0 0 1180 560" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="bedcard-bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ff4b12" />
        <stop offset="0.52" stopColor="#ff5c41" />
        <stop offset="1" stopColor="#ff8fc3" />
      </linearGradient>
      <clipPath id="bedcard-clip">
        <rect x={0} y={0} width={1180} height={560} rx={5} />
      </clipPath>
    </defs>
    <rect x={0} y={0} width={1180} height={560} rx={5} fill="url(#bedcard-bg)" />
    <g clipPath="url(#bedcard-clip)">
      {/* orange corners */}
      <path d="M 24 60 L 360 70 L 300 148 L 64 190 Z" fill="#ff4b14" />
      <path d="M 24 392 L 280 420 L 240 544 L 50 540 Z" fill="#ff4d1b" />
      <path d="M 88 292 L 332 346 L 318 378 L 98 326 Z" fill="#ff4d1b" />
      {/* giant bent leg / blanket arch */}
      <path
        d="M 190 530 C 130 378 220 150 404 148 C 566 146 630 278 558 386 C 498 478 390 502 318 508 L 300 560 L 214 560 Z"
        fill="#040408"
      />
      <path d="M 404 148 C 540 150 598 242 576 320" fill="none" stroke="#ff7d6c" strokeWidth={2.4} opacity={0.6} />
      {/* right sleeper hill */}
      <path
        d="M 604 158 C 792 90 1026 160 1104 314 C 1166 442 1094 522 944 544 L 748 548 C 720 488 644 444 616 368 C 586 286 574 208 604 158 Z"
        fill="#040408"
      />
      {/* pillow / head */}
      <path
        d="M 716 122 C 756 94 842 92 890 116 C 934 138 928 186 882 198 C 836 208 752 198 720 170 C 698 150 698 136 716 122 Z"
        fill="#040408"
      />
      <path
        d="M 736 128 C 754 112 790 108 812 118 C 832 128 830 146 808 152 C 786 158 752 150 738 142 Z"
        fill="#ff6c36"
        opacity={0.9}
      />
      <path d="M 752 128 C 768 122 790 122 804 130" fill="none" stroke="#ffd1d6" strokeWidth={3} />
      <circle cx={778} cy={140} r={4} fill="#500e12" />
      <circle cx={806} cy={138} r={3} fill="#500e12" />
      {/* hand holding the tiny phone */}
      <g fill="none" stroke="#ff8eac" strokeWidth={4} strokeLinecap="round">
        <path d="M 628 352 C 676 332 722 336 752 370 C 782 406 762 452 724 464" />
        <path d="M 654 316 C 680 300 712 302 734 322 C 752 340 744 362 724 370" />
        <ellipse cx={678} cy={312} rx={18} ry={13} transform="rotate(-28 678 312)" />
        <ellipse cx={648} cy={340} rx={20} ry={14} transform="rotate(-22 648 340)" />
        <ellipse cx={634} cy={374} rx={21} ry={14} transform="rotate(-14 634 374)" />
        <ellipse cx={644} cy={410} rx={19} ry={13} transform="rotate(-4 644 410)" />
      </g>
      <path d="M 748 348 L 806 440" stroke="#ff94b0" strokeWidth={3} opacity={0.8} />
      <circle cx={736} cy={470} r={5} fill="#ff7da4" />
    </g>
    <rect x={1.5} y={1.5} width={1177} height={557} rx={5} fill="none" stroke="#ffd6e6" strokeWidth={2} opacity={0.7} />
  </svg>
);

const KiteCardArt: React.FC = () => (
  <svg width={640} height={380} viewBox="0 0 640 380" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="kite-orange" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ff4511" />
        <stop offset="1" stopColor="#ff8fc2" />
      </linearGradient>
      <linearGradient id="kite-pink" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ff8fc2" />
        <stop offset="1" stopColor="#ff4b74" />
      </linearGradient>
    </defs>
    <polygon points="46,80 512,22 606,110 482,332 124,364 18,286" fill="#05050a" />
    <polygon points="46,80 512,22 404,144 92,124" fill="url(#kite-orange)" />
    <polygon points="404,144 512,22 606,110 490,230 482,332" fill="#05050a" />
    <polygon points="404,144 490,230 482,332 352,272" fill="url(#kite-pink)" />
    <polygon points="124,364 198,208 352,272 482,332" fill="#05050a" />
    <polygon points="18,286 124,364 198,208 94,192" fill="url(#kite-orange)" opacity={0.95} />
    <polygon points="92,124 404,144 198,208" fill="#06060b" />
    <polyline points="46,80 512,22 606,110 482,332 124,364 18,286 46,80" fill="none" stroke="#ff9ac4" strokeWidth={2.2} opacity={0.75} />
  </svg>
);

/**
 * 19.46 – 23.88s
 * A person cartwheels through black space, is swallowed by a huge pale-blue
 * circle, and re-emerges inside a glowing phone-shaped window: a bed, a hand,
 * an orange-and-pink silhouette. The window folds into a kite, then a line.
 */
export const FallScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const triangleY = interpolate(frame, [0, 7], [-320, 240], {...clamp, easing: easeIn});
  const triangleOpacity = interpolate(frame, [0, 1, 6, 9], [0, 1, 1, 0], clamp);

  const diveY = interpolate(frame, [1, 15], [-360, 470], {...clamp, easing: easeIn});
  const diveScale = interpolate(frame, [0, 15], [0.78, 0.92], clamp);
  const diveRotate = interpolate(frame, [1, 15], [155, 6], {...clamp, easing: easeInOut});
  const diveOpacity = interpolate(frame, [0, 2, 12, 16], [0, 1, 1, 0], clamp);

  const curlOpacity = interpolate(frame, [12, 16, 32, 35], [0, 1, 1, 0], clamp);
  const curlRotate = interpolate(frame, [14, 34], [-24, 28], {...clamp, easing: easeInOut});
  const curlScale = interpolate(frame, [14, 34], [0.96, 1.06], clamp);
  const curlY = interpolate(frame, [14, 34], [8, -6], clamp);

  const orbScale = interpolate(frame, [24, 32], [0.05, 1.12], {...clamp, easing: easeOut});
  const orbOpacity = interpolate(frame, [24, 28, 32, 35], [0, 1, 1, 0], clamp);
  const floatingBits = interpolate(frame, [22, 28, 36], [0, 1, 0], clamp);

  // Title card from local 34 (20.875s) through local 50.
  const fallCardIn = interpolate(frame, [31, 35, 42, 46], [0, 1, 1, 0], clamp);
  const fallCardRotate = interpolate(frame, [31, 40, 46], [30, 8, 5], {...clamp, easing: easeOut});
  const fallCardScale = interpolate(frame, [31, 36, 46], [1.15, 1.02, 1.0], {...clamp, easing: easeOut});
  const fallCardY = interpolate(frame, [31, 46], [30, 0], clamp);

  const bedCardIn = interpolate(frame, [41, 45, 51, 55], [0, 1, 1, 0], clamp);
  const bedCardRotate = interpolate(frame, [41, 47, 55], [8, 3, 4], clamp);
  const bedCardScale = interpolate(frame, [41, 47, 55], [0.98, 1.04, 1.0], clamp);

  const kiteIn = interpolate(frame, [49, 53, 69, 74], [0, 1, 1, 0], clamp);
  const kiteScale = interpolate(frame, [49, 54, 64, 72], [1.12, 1.0, 0.56, 0.15], {...clamp, easing: easeInOut});
  const kiteY = interpolate(frame, [49, 72], [0, 80], clamp);
  const kiteRotate = interpolate(frame, [49, 60, 72], [4, -5, 18], clamp);

  const lineOpacity = interpolate(frame, [66, 72, 88, 96], [0, 1, 1, 0], clamp);
  const lineScale = interpolate(frame, [68, 84, 96], [0.92, 0.55, 0.15], {...clamp, easing: easeInOut});
  const lineRotate = interpolate(frame, [68, 84, 96], [-2, 12, 31], {...clamp, easing: easeInOut});
  const lineY = interpolate(frame, [68, 96], [0, 130], clamp);

  const glow = 'drop-shadow(0 0 18px rgba(255, 24, 142, 0.85)) drop-shadow(0 0 48px rgba(255, 0, 105, 0.45))';

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      {/* descending yellow wedge */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, opacity: triangleOpacity}}
      >
        <g transform={`translate(0 ${triangleY})`}>
          <polygon points="930,-40 1010,-40 958,200" fill="#f2e93f" stroke="#f6f081" strokeWidth={3} />
        </g>
      </svg>

      {/* diving figure */}
      <div
        style={{
          position: 'absolute',
          left: 960,
          top: 540,
          width: 460,
          height: 980,
          opacity: diveOpacity,
          transform: `translate(-50%, -50%) translateY(${diveY}px) rotate(${diveRotate}deg) scale(${diveScale})`,
          transformOrigin: '50% 50%',
        }}
      >
        <DivingPerson />
      </div>

      {/* curled tumbling figure */}
      <div
        style={{
          position: 'absolute',
          left: 960,
          top: 540,
          width: 560,
          height: 660,
          opacity: curlOpacity,
          transform: `translate(-50%, -50%) translateY(${curlY}px) rotate(${curlRotate}deg) scale(${curlScale})`,
          transformOrigin: '50% 50%',
        }}
      >
        <CurledPerson />
      </div>

      {/* the huge pale-blue circle that swallows the body */}
      <div
        style={{
          position: 'absolute',
          left: 960,
          top: 512,
          width: 400,
          height: 400,
          opacity: orbOpacity,
          transform: `translate(-50%, -50%) scale(${orbScale})`,
          transformOrigin: '50% 50%',
        }}
      >
        <svg width={400} height={400} viewBox="0 0 400 400" style={{overflow: 'visible'}}>
          <defs>
            <radialGradient id="orb-grad" cx="0.38" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#c1e5ef" />
              <stop offset="0.65" stopColor="#8cc9e7" />
              <stop offset="1" stopColor="#6fb6dc" />
            </radialGradient>
          </defs>
          <circle cx={200} cy={200} r={190} fill="url(#orb-grad)" stroke="#0c2337" strokeWidth={4} />
          <path d="M 76 143 C 104 90 160 70 212 78" fill="none" stroke="#dff5f7" strokeWidth={11} opacity={0.5} strokeLinecap="round" />
        </svg>
      </div>

      {/* phone and cap drifting upward */}
      <div style={{opacity: floatingBits}}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(${960 + Math.sin(t * 2) * 8} ${328 - t * 12}) rotate(${24 + t * 20})`}>
            <rect x={-13} y={-34} width={26} height={68} rx={6} fill="#08110f" stroke="#36d3af" strokeWidth={2} transform="translate(24 18)" />
            <rect x={-13} y={-34} width={26} height={68} rx={6} fill="#12332f" stroke="#4be8bd" strokeWidth={2} />
            <rect x={-7} y={-24} width={14} height={40} rx={2} fill="#76efc6" opacity={0.6} />
          </g>
          <g transform={`translate(${906 + Math.sin(t * 2.4) * 5} ${309 - t * 10}) rotate(${20 + t * 15})`}>
            <ellipse rx={30} ry={22} fill="#f2c51c" stroke="#3d2c10" strokeWidth={2.5} />
            <path d="M -22 0 C -10 -18 14 -18 24 2" fill="none" stroke="#ffe976" strokeWidth={4} />
          </g>
        </svg>
      </div>

      {/* glowing fall card */}
      <div
        style={{
          position: 'absolute',
          left: 960,
          top: 540,
          width: 1180,
          height: 560,
          opacity: fallCardIn,
          transform: `translate(-50%, -50%) translateY(${fallCardY}px) rotate(${fallCardRotate}deg) scale(${fallCardScale})`,
          transformOrigin: '50% 50%',
          filter: glow,
        }}
      >
        <FallCardArt />
      </div>

      {/* glowing bed card */}
      <div
        style={{
          position: 'absolute',
          left: 960,
          top: 540,
          width: 1180,
          height: 560,
          opacity: bedCardIn,
          transform: `translate(-50%, -50%) rotate(${bedCardRotate}deg) scale(${bedCardScale})`,
          transformOrigin: '50% 50%',
          filter: glow,
        }}
      >
        <BedCardArt />
      </div>

      {/* kite / folded screen */}
      <div
        style={{
          position: 'absolute',
          left: 960,
          top: 540,
          width: 640,
          height: 380,
          opacity: kiteIn,
          transform: `translate(-50%, -50%) translateY(${kiteY}px) rotate(${kiteRotate}deg) scale(${kiteScale})`,
          transformOrigin: '50% 50%',
          filter: 'drop-shadow(0 0 12px rgba(255, 40, 145, 0.75))',
        }}
      >
        <KiteCardArt />
      </div>

      {/* the last trace: a thin red line */}
      <div
        style={{
          position: 'absolute',
          left: 960,
          top: 550,
          width: 760,
          height: 20,
          opacity: lineOpacity,
          transform: `translate(-50%, -50%) translateY(${lineY}px) rotate(${lineRotate}deg) scaleX(${lineScale})`,
          transformOrigin: '50% 50%',
          filter: 'drop-shadow(0 0 6px rgba(255, 50, 80, 0.7))',
        }}
      >
        <svg width={760} height={20} viewBox="0 0 760 20">
          <line x1={8} y1={10} x2={752} y2={8} stroke="#ff5365" strokeWidth={3.2} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};
