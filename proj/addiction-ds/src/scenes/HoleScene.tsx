import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, easeIn, easeInOut, easeOut} from '../lib/anim';

const CRUSHED_BANDS = ['#b35ef4', '#f4df38', '#ff5a1c', '#08c5d3', '#ff83c8', '#17c66e', '#7a33c9', '#ff8f2f'];

const CrushedStack: React.FC<{frame: number}> = ({frame}) => {
  const collapse = interpolate(frame, [0, 7, 10], [0, 1, 1], {...clamp, easing: easeIn});
  const radius = 122 - collapse * 34;
  const hide = interpolate(frame, [8, 15], [1, 0], clamp);
  return (
    <g opacity={hide}>
      <defs>
        <clipPath id="hole-crushed-clip">
          <circle cx={960} cy={540} r={radius} />
        </clipPath>
      </defs>
      <circle cx={960} cy={540} r={radius + 8} fill="#000" />
      <g clipPath="url(#hole-crushed-clip)" transform={`rotate(${collapse * 24} 960 540) scale(${1 + (1 - collapse) * 0.9})`}>
        <rect x={700} y={300} width={520} height={520} fill="#060508" />
        {CRUSHED_BANDS.map((color, i) => (
          <rect
            key={i}
            x={700 + (i % 2) * 10 - 40}
            y={386 + i * 40}
            width={560}
            height={32 + (i % 3) * 12}
            rx={16}
            fill={color}
            stroke="#130812"
            strokeWidth={3}
            transform={`rotate(${-6 + i * 1.9} 960 540)`}
          />
        ))}
      </g>
      <circle cx={960} cy={540} r={radius} fill="none" stroke="#0b0710" strokeWidth={4} />
      <circle cx={956} cy={532} r={radius} fill="none" stroke="#6f9cff" strokeWidth={2} opacity={0.16} />
    </g>
  );
};

const HoleBall: React.FC<{frame: number}> = ({frame}) => {
  const appear = interpolate(frame, [4, 14], [0, 1], clamp);
  const pulse = 1 + Math.sin(frame / 5.4) * 0.055 + Math.sin(frame / 2.8) * 0.018;
  const radius = 92 * pulse;
  const glowOpacity = 0.72 + Math.sin(frame / 4.6) * 0.12;
  return (
    <g opacity={appear}>
      <defs>
        <radialGradient id="hole-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#d45cff" stopOpacity={0.7} />
          <stop offset="0.24" stopColor="#a438d3" stopOpacity={0.58} />
          <stop offset="0.5" stopColor="#651d87" stopOpacity={0.32} />
          <stop offset="0.8" stopColor="#2d0a3d" stopOpacity={0.1} />
          <stop offset="1" stopColor="#12041a" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="hole-halo-far" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#8f3bbf" stopOpacity={0.18} />
          <stop offset="0.6" stopColor="#51136e" stopOpacity={0.13} />
          <stop offset="1" stopColor="#16041d" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="hole-ball-grad" cx="0.38" cy="0.32" r="0.7">
          <stop offset="0" stopColor="#16101b" />
          <stop offset="0.55" stopColor="#08070b" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <filter id="hole-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <filter id="hole-tinyblur">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
        <clipPath id="hole-ball-clip">
          <circle cx={960} cy={540} r={radius} />
        </clipPath>
      </defs>
      {/* purple-pink halo */}
      <circle cx={960} cy={542} r={520} fill="url(#hole-halo-far)" opacity={glowOpacity} />
      <circle cx={960} cy={540} r={290} fill="url(#hole-halo)" filter="url(#hole-soft)" opacity={glowOpacity} />
      <circle cx={960} cy={540} r={150} fill="#7d2a9b" opacity={0.22 + Math.sin(frame / 3.7) * 0.05} filter="url(#hole-soft)" />
      {/* the dark pore */}
      <circle cx={960} cy={540} r={radius + 16} fill="#2a0a38" opacity={0.3} filter="url(#hole-soft)" />
      <circle cx={960} cy={540} r={radius} fill="url(#hole-ball-grad)" />
      <g clipPath="url(#hole-ball-clip)">
        <g filter="url(#hole-tinyblur)" opacity={0.9}>
          <circle cx={915} cy={505} r={24} fill="#14101b" />
          <circle cx={982} cy={470} r={17} fill="#17121e" />
          <circle cx={1014} cy={548} r={26} fill="#14101b" />
          <circle cx={964} cy={594} r={22} fill="#14101b" />
          <circle cx={903} cy={570} r={15} fill="#14101b" />
          <circle cx={990} cy={510} r={11} fill="#1e1628" />
        </g>
        <g fill="#0b080f" opacity={0.8}>
          <path d="M 884 506 C 902 488 924 486 942 496 C 932 502 912 512 900 526 Z" />
          <path d="M 978 572 C 996 562 1012 566 1026 580 C 1004 588 992 590 970 584 Z" />
        </g>
        <ellipse cx={928} cy={494} rx={32} ry={11} fill="#b481d0" opacity={0.12} transform="rotate(-25 928 494)" />
      </g>
      {/* tiny orbiting rubble */}
      {[0, 1, 2, 3].map((i) => {
        const angle = frame * 0.045 + (i * Math.PI) / 2;
        const orbit = radius + 30 + (i % 2) * 12;
        return (
          <circle
            key={i}
            cx={960 + Math.cos(angle) * orbit}
            cy={540 + Math.sin(angle) * orbit * 0.56}
            r={5.5 - (i % 2) * 1.5}
            fill="#0d0912"
            opacity={0.75}
          />
        );
      })}
      <circle cx={960} cy={540} r={radius + 2} fill="none" stroke="#a358cc" strokeWidth={2.5} opacity={0.28} />
    </g>
  );
};

/**
 * 33.79 – 35.46s
 * The candy bars crush themselves into a small black pore with a bright violet
 * aura. It breathes in the dark, then floods the frame with the blue of the
 * next vortex.
 */
export const HoleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const blueIn = interpolate(frame, [33, 40], [0, 1], {...clamp, easing: easeIn});
  const blueRadius = interpolate(frame, [31, 40], [60, 1800], {...clamp, easing: easeInOut});
  const blueOpacity = interpolate(frame, [30, 34, 40], [0, 0.95, 1], clamp);
  const rootFade = interpolate(frame, [0, 4], [0, 1], clamp);

  return (
    <AbsoluteFill style={{backgroundColor: '#000', opacity: rootFade, overflow: 'hidden'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="hole-blue-flood" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#0e8dff" />
            <stop offset="0.35" stopColor="#064dff" />
            <stop offset="0.72" stopColor="#042cd1" />
            <stop offset="1" stopColor="#02157b" />
          </radialGradient>
          <filter id="hole-blue-soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="24" />
          </filter>
        </defs>
        {/* faint violet beam behind the object */}
        <ellipse cx={960} cy={530} rx={230} ry={570} fill="#4d1664" opacity={0.08} filter="url(#hole-blue-soft)" />
        <CrushedStack frame={frame} />
        <HoleBall frame={frame} />
        {/* blue birth of the next shot */}
        <circle
          cx={960}
          cy={540}
          r={blueRadius}
          fill="url(#hole-blue-flood)"
          opacity={blueOpacity}
        />
        <circle
          cx={960}
          cy={540}
          r={blueRadius * 0.8}
          fill="none"
          stroke="#55c8ff"
          strokeWidth={18}
          opacity={blueIn * 0.4}
          filter="url(#hole-blue-soft)"
        />
      </svg>
    </AbsoluteFill>
  );
};
