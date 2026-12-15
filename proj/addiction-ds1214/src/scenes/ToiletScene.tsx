import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, clamp01, easeInOutCubic, easeOutCubic, lerp, tween} from '../lib';
import {ToiletRoom} from '../components/BathroomArt';

export const ToiletScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 8.3 + frame / FPS;

  const settle = easeOutCubic(clamp01((t - 8.3) / 0.85));
  const scale = lerp(1.42, 1.0, settle) + 0.015 * clamp01((t - 9.0) / 2);
  const focusY = lerp(640, 548, settle) + 4 * Math.sin((t - 8.3) * 1.1);
  const focusX = 960 + lerp(20, 0, settle);
  const rot = lerp(-1.4, 0.2, settle) + 0.25 * Math.sin((t - 8.3) * 0.8);
  const bob = Math.sin((t - 8.3) * 1.9) * 2;

  return (
    <AbsoluteFill style={{backgroundColor: '#F0E400', overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <linearGradient id="toiletBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E5DC00" />
            <stop offset="48%" stopColor="#F1E60A" />
            <stop offset="100%" stopColor="#F7F09A" />
          </linearGradient>
          <radialGradient id="toiletGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#FFF8A8" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#F4EA00" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#toiletBg)" />
        <ellipse cx={960} cy={560} rx={820} ry={560} fill="url(#toiletGlow)" />
        <g
          transform={`translate(960 ${540 + bob}) rotate(${rot}) scale(${scale}) translate(${-focusX} ${-focusY})`}
        >
          <ToiletRoom t={t} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
