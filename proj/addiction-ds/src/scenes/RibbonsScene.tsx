import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Pill, Sparkle, Sphere, Starburst} from '../components/CandyArt';
import {clamp, easeIn, easeInOut, easeOut} from '../lib/anim';

type Ribbon = {
  d: string;
  width: number;
  gradient: string;
  opacity?: number;
  highlight?: string;
  layer: 'back' | 'front';
};

const RIBBONS: Ribbon[] = [
  // back, broad purple sweeps
  {
    d: 'M -260 340 C 160 276 520 344 802 470 C 968 548 1048 648 1132 744',
    width: 210,
    gradient: 'url(#ribbon-purple)',
    layer: 'back',
  },
  {
    d: 'M 80 1220 C 216 856 492 704 780 762 C 986 804 1112 934 1236 1130',
    width: 260,
    gradient: 'url(#ribbon-purple-light)',
    highlight: '#d69cff',
    layer: 'back',
  },
  {
    d: 'M 1360 -160 C 1302 162 1294 382 1206 502 C 1146 584 1070 634 1016 664',
    width: 190,
    gradient: 'url(#ribbon-deep)',
    layer: 'back',
  },
  {
    d: 'M 2060 620 C 1720 558 1400 636 1218 760 C 1092 846 1038 968 1094 1140',
    width: 155,
    gradient: 'url(#ribbon-magenta)',
    highlight: '#ff9ae0',
    layer: 'back',
  },
  {
    d: 'M 740 -180 C 820 126 850 352 940 516 C 1014 652 1112 792 1210 934',
    width: 110,
    gradient: 'url(#ribbon-coral)',
    layer: 'front',
  },
  // front, candy pink sweep
  {
    d: 'M -260 760 C 120 422 544 306 860 402 C 1040 456 1112 566 1244 618 C 1368 666 1488 602 1582 514',
    width: 184,
    gradient: 'url(#ribbon-pink)',
    highlight: '#ffd0f3',
    layer: 'front',
  },
  {
    d: 'M 1082 268 C 1018 342 984 432 994 528 C 1002 612 1042 670 1098 684 C 1144 696 1180 668 1176 628 C 1172 592 1144 570 1114 574',
    width: 36,
    gradient: '#ff58be',
    layer: 'front',
  },
];

const RibbonLayer: React.FC<{
  frame: number;
  layer: 'back' | 'front';
  rotate: number;
  zoom: number;
  translateX: number;
  translateY: number;
}> = ({frame, layer, rotate, zoom, translateX, translateY}) => (
  <svg
    width={1920}
    height={1080}
    viewBox="0 0 1920 1080"
    style={{position: 'absolute', inset: 0, overflow: 'visible'}}
  >
    <defs>
      <linearGradient id="ribbon-purple" x1="0" y1="0" x2="1" y2="0.7">
        <stop offset="0" stopColor="#7e2ae0" />
        <stop offset="0.5" stopColor="#ad3fe7" />
        <stop offset="1" stopColor="#ff55cb" />
      </linearGradient>
      <linearGradient id="ribbon-purple-light" x1="0" y1="0" x2="1" y2="0.5">
        <stop offset="0" stopColor="#b25dfc" />
        <stop offset="0.45" stopColor="#9c36e4" />
        <stop offset="1" stopColor="#ff59c8" />
      </linearGradient>
      <linearGradient id="ribbon-deep" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0" stopColor="#ff2bbd" />
        <stop offset="0.5" stopColor="#dc00ba" />
        <stop offset="1" stopColor="#a51ed8" />
      </linearGradient>
      <linearGradient id="ribbon-magenta" x1="0" y1="0" x2="1" y2="0.6">
        <stop offset="0" stopColor="#ff72d0" />
        <stop offset="0.48" stopColor="#ff20c0" />
        <stop offset="1" stopColor="#c800b4" />
      </linearGradient>
      <linearGradient id="ribbon-coral" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ff7e20" />
        <stop offset="0.5" stopColor="#ff472f" />
        <stop offset="1" stopColor="#ff43bd" />
      </linearGradient>
      <linearGradient id="ribbon-pink" x1="0" y1="0" x2="1" y2="0.5">
        <stop offset="0" stopColor="#ff7bda" />
        <stop offset="0.42" stopColor="#ff35bd" />
        <stop offset="1" stopColor="#e600c3" />
      </linearGradient>
      <linearGradient id="ribbon-pink-deep" x1="0" y1="0" x2="1" y2="0.2">
        <stop offset="0" stopColor="#ff29b4" />
        <stop offset="1" stopColor="#ff6a2f" />
      </linearGradient>
    </defs>
    <g
      transform={`translate(${960 + translateX} ${540 + translateY}) rotate(${rotate}) scale(${zoom}) translate(-960 -540)`}
    >
      {RIBBONS.filter((r) => r.layer === layer).map((ribbon, i) => (
        <g key={i}>
          <path
            d={ribbon.d}
            fill="none"
            stroke="#21042c"
            strokeWidth={ribbon.width + 10}
            opacity={0.35}
            transform="translate(18 22)"
          />
          <path
            d={ribbon.d}
            fill="none"
            stroke={ribbon.gradient}
            strokeWidth={ribbon.width}
            strokeLinecap="butt"
            opacity={ribbon.opacity ?? 1}
          />
          {ribbon.highlight ? (
            <path
              d={ribbon.d}
              fill="none"
              stroke={ribbon.highlight}
              strokeWidth={Math.max(8, ribbon.width * 0.12)}
              opacity={0.42}
              transform={`translate(${-ribbon.width * 0.22} ${-ribbon.width * 0.14})`}
            />
          ) : null}
          {/* thin dark pin-stripe along the centre of some ribbons */}
          {ribbon.width > 130 ? (
            <path
              d={ribbon.d}
              fill="none"
              stroke="#3c064d"
              strokeWidth={7}
              opacity={0.45}
              transform={`translate(${ribbon.width * 0.18} ${ribbon.width * 0.12})`}
            />
          ) : null}
        </g>
      ))}
    </g>
    {/* little sparkles that live between the ribbons */}
    {layer === 'front' ? (
      <g opacity={interpolate(frame, [10, 22], [0, 1], clamp)}>
        <Sparkle x={720} y={650} size={22} color="#ffe75b" rotate={-12} />
        <Sparkle x={1216} y={296} size={16} color="#9af2ff" rotate={18} />
        <Sparkle x={360} y={280} size={14} color="#ff9ee3" />
        <Sparkle x={1700} y={430} size={18} color="#ffad7d" />
      </g>
    ) : null}
  </svg>
);

const FloatingBits: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{position: 'absolute', inset: 0, overflow: 'visible'}}
    >
      <g transform={`translate(0 ${Math.sin(t * 2.8) * 12})`}>
        <Sphere id="ribbon-yellow" cx={956} cy={480} r={88} a="#ffe56a" b="#ffc21d" />
      </g>
      <g transform={`translate(0 ${Math.sin(t * 2.3 + 1.2) * 14})`}>
        <Sphere id="ribbon-teal" cx={1436} cy={128} r={150} a="#62edc5" b="#09a993" />
      </g>
      <g transform={`translate(0 ${Math.sin(t * 2.1 + 2.1) * 15}) rotate(${8 + Math.sin(t * 1.7) * 4} 1550 760)`}>
        <Sphere id="ribbon-bluepurple" cx={1560} cy={786} r={172} a="#70b8ff" b="#9a3ee8" />
      </g>
      <g transform={`translate(0 ${Math.sin(t * 2.7 + 0.4) * 10})`}>
        <Sphere id="ribbon-orange" cx={792} cy={38} r={84} a="#ffb03a" b="#ff5a1e" />
        <Sphere id="ribbon-pink" cx={892} cy={660} r={58} a="#ffccf1" b="#ff5ac2" />
      </g>
      <Sphere id="ribbon-green" cx={622} cy={296} r={64} a="#baf58e" b="#2dcb51" />
      <Pill cx={318} cy={548} w={70} h={130} rotation={-14} color="#0fd2b2" />
      <Pill cx={1014} cy={650} w={134} h={50} rotation={-26} color="#ff2bdc" />
      <Starburst cx={1160} cy={340} rx={58} color="#ff62d6" points={8} inner={0.46} rotation={4} shadow />
      {/* tiny confetti */}
      <rect x={610} y={880} width={28} height={72} fill="#8ff4ff" stroke="#1a0c24" strokeWidth={3} transform="rotate(28 624 916)" />
      <rect x={1284} y={520} width={30} height={60} fill="#ff94db" transform="rotate(-18 1299 550)" />
      <circle cx={782} cy={812} r={14} fill="#f8ef80" />
    </svg>
  );
};

/**
 * 37.08 – 39.04s
 * The blue vortex unravels into thick, liquid candy ribbons. Spheres, pills
 * and little stars drift between the ribbons as the camera pushes through.
 */
export const RibbonsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const fade = interpolate(frame, [0, 4], [0, 1], clamp);
  const unroll = interpolate(frame, [0, 13], [0.24, 1], {...clamp, easing: easeOut});
  const zoom = interpolate(frame, [0, 14, 30, 47], [0.82, 1.02, 1.12, 1.36], {...clamp, easing: easeInOut});
  const spinBack = interpolate(frame, [0, 13, 47], [-18, -3, 37], {...clamp, easing: easeInOut});
  const spinFront = interpolate(frame, [0, 13, 47], [12, 2, -26], {...clamp, easing: easeInOut});
  const driftX = Math.sin(t * 2.2) * 18;
  const driftY = Math.cos(t * 1.7) * 14;

  return (
    <AbsoluteFill style={{backgroundColor: '#000', opacity: fade, overflow: 'hidden'}}>
      <RibbonLayer
        frame={frame}
        layer="back"
        rotate={spinBack}
        zoom={unroll * zoom}
        translateX={driftX}
        translateY={driftY}
      />
      <RibbonLayer
        frame={frame}
        layer="front"
        rotate={spinFront}
        zoom={unroll * zoom}
        translateX={-driftX * 0.7}
        translateY={-driftY}
      />
      <FloatingBits frame={frame} />
      {/* soft dark vignette keeps the colour from flooding the edges */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0, 0, 0, 0.45) 92%)',
        }}
      />
    </AbsoluteFill>
  );
};
