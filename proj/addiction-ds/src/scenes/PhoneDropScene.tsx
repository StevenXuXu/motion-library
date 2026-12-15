import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, easeIn, easeInOut, easeOut} from '../lib/anim';

const FallingPhone: React.FC = () => (
  <svg width={760} height={330} viewBox="0 0 760 330" style={{overflow: 'visible'}}>
    <defs>
      <linearGradient id="drop-top" x1="0" y1="0" x2="1" y2="0.5">
        <stop offset="0" stopColor="#aaa9a3" />
        <stop offset="0.45" stopColor="#9b9b96" />
        <stop offset="1" stopColor="#777873" />
      </linearGradient>
      <linearGradient id="drop-side" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#71716d" />
        <stop offset="1" stopColor="#434441" />
      </linearGradient>
    </defs>
    {/* front face */}
    <polygon points="112,168 664,150 706,266 154,284" fill="#050505" stroke="#090909" strokeWidth={3} />
    {/* side face */}
    <polygon points="664,150 706,64 750,190 706,266" fill="url(#drop-side)" stroke="#2e2f2b" strokeWidth={3} />
    {/* top face */}
    <polygon points="112,168 144,78 718,58 664,150" fill="url(#drop-top)" stroke="#363732" strokeWidth={3} />
    {/* white outline button on top */}
    <polygon points="286,130 328,113 364,124 326,145" fill="none" stroke="#f7f3e7" strokeWidth={3} />
    <polygon points="144,78 718,58 750,190 706,266 664,150 112,168" fill="none" stroke="#242520" strokeWidth={4} />
    <line x1={144} y1={78} x2={112} y2={168} stroke="#d4d2c8" strokeWidth={2} opacity={0.5} />
  </svg>
);

const SidePhone: React.FC<{frame: number}> = ({frame}) => {
  const tinyJitter = Math.sin(frame * 0.7) * 0.35;
  return (
    <svg width={450} height={42} viewBox="0 0 450 42" style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="side-phone-top" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9b9b95" />
          <stop offset="0.45" stopColor="#8b8b86" />
          <stop offset="1" stopColor="#6e6f6b" />
        </linearGradient>
      </defs>
      <g transform={`translate(0 ${tinyJitter})`}>
        <rect x={5} y={10} width={440} height={31} rx={2} fill="#f6f3e5" opacity={0.9} />
        <rect x={0} y={0} width={446} height={33} rx={2} fill="url(#side-phone-top)" stroke="#33342f" strokeWidth={2.4} />
        <rect x={0} y={0} width={47} height={33} fill="#050505" stroke="#1d1d1a" strokeWidth={2} />
        <rect x={47} y={0} width={399} height={4} fill="#41423e" opacity={0.65} />
        <rect x={0} y={30} width={446} height={4} fill="#1c1c19" />
        <rect x={103} y={10} width={62} height={14} rx={1} fill="none" stroke="#f3eee0" strokeWidth={2.2} />
        <rect x={183} y={9} width={66} height={15} rx={1} fill="none" stroke="#f3eee0" strokeWidth={2.2} />
        <path d="M 262 14 H 420" stroke="#5f5f5b" strokeWidth={2} opacity={0.7} />
      </g>
    </svg>
  );
};

/**
 * 43.17 – 45.88s
 * The noise stops. On a clean paper-white field a phone falls in slow motion,
 * small enough to lose, and lands on a single pencil-thin horizon. The rest is
 * a held breath.
 */
export const PhoneDropScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const phoneY = interpolate(
    t,
    [0, 0.18, 0.35, 0.55, 0.72, 0.84, 0.96, 1.08],
    [245, 300, 380, 458, 520, 592, 636, 649],
    {...clamp, easing: easeInOut},
  );
  const phoneX = interpolate(t, [0, 0.4, 0.7, 0.85, 1.08], [870, 950, 1000, 946, 960], {...clamp, easing: easeInOut});
  const rot = interpolate(t, [0, 0.2, 0.4, 0.62, 0.78, 0.9, 1.06], [-24, -4, 15, 2, 32, 13, 0], {...clamp, easing: easeInOut});
  const scaleX = interpolate(t, [0, 0.3, 0.55, 0.72, 0.88, 1.06], [0.95, 0.86, 0.73, 0.62, 0.89, 0.65], {...clamp, easing: easeInOut});
  const scaleY = interpolate(t, [0, 0.19, 0.35, 0.6, 0.78, 0.9, 1.02, 1.08], [0.83, 0.66, 0.5, 0.29, 0.25, 0.45, 0.2, 0.1], {...clamp, easing: easeInOut});
  const slabOpacity = interpolate(t, [0.98, 1.08], [1, 0], clamp);
  const sideOpacity = interpolate(t, [0.99, 1.09], [0, 1], clamp);
  const lineGrow = interpolate(t, [0.54, 0.86], [0, 1], {...clamp, easing: easeOut});
  const lineOpacity = interpolate(t, [0.54, 0.7], [0, 1], clamp);

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #f4f5e8 0%, #f1f2e4 58%, #eeefe1 100%)', overflow: 'hidden'}}>
      {/* horizon line */}
      <div
        style={{
          position: 'absolute',
          left: 960 - 960 * lineGrow,
          top: 668,
          width: 1920 * lineGrow,
          height: 2.4,
          background: '#252522',
          opacity: lineOpacity,
        }}
      />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <path
          d="M 0 669 C 360 667 700 669 960 668 C 1230 667 1590 669 1920 668"
          fill="none"
          stroke="#242421"
          strokeWidth={2.2}
          opacity={lineOpacity}
          strokeDasharray={1920}
          strokeDashoffset={1920 * (1 - lineGrow)}
        />
      </svg>

      {/* tumbling slab */}
      <div
        style={{
          position: 'absolute',
          left: phoneX,
          top: phoneY,
          opacity: slabOpacity,
          transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scaleX}, ${scaleY})`,
          transformOrigin: '50% 50%',
        }}
      >
        <FallingPhone />
      </div>

      {/* final resting phone */}
      <div
        style={{
          position: 'absolute',
          left: 960,
          top: 650,
          opacity: sideOpacity,
          transform: 'translate(-50%, -50%)',
        }}
      >
        <SidePhone frame={frame} />
      </div>
    </AbsoluteFill>
  );
};
