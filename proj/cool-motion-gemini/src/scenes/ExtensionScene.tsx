import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp, FONTS, sharpOut} from '../timeline';

/**
 * Shot 09 — "Extension -> intertwine / Infinite Extension" (Tilted 3D Perspective Grid)
 * Duration: 17 frames (local f = 0..16, global 153..169)
 *   f = 0..1  : Crisp diagonal 3D wireframe grid + "Extension"
 *   f = 2..16 : More perspective depth lines sweep in; ultra-condensed tall "intertwine"
 *               unfurls vertically from center slit as "Infinite" slides beside "Extension"
 */
export const ExtensionScene: React.FC<{f: number}> = ({f}) => {
  // Subtle perspective pan & rotation across f=0..16
  const pan = interpolate(f, [0, 16], [0, 1], {extrapolateRight: 'clamp'});
  const gridRot = interpolate(pan, [0, 1], [-36, -32]);

  // "intertwine" vertical slit unfurl (f=2..11) — crisp sliced slit transition matching f_160
  const wordOpen = clamp(f, [2, 12], [0, 1], sharpOut);
  const clipInset = (1 - wordOpen) * 44;
  const infiniteIn = clamp(f, [2, 7], [0, 1], sharpOut);

  // Perspective vanishing grid: 2 families of crisp lines in a rotated 3D plane
  const linesA = Array.from({length: 14}).map((_, i) => {
    const t = i / 13;
    const xTop = -400 + t * 2800 - pan * 240;
    const xBot = -950 + t * 3900 - pan * 320;
    const bright = i === 3 || i === 4;
    return (
      <line
        key={`a-${i}`}
        x1={xTop}
        y1={-400}
        x2={xBot}
        y2={1550}
        stroke={bright ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.36)'}
        strokeWidth={bright ? 2.2 : 1.15}
      />
    );
  });

  const linesB = Array.from({length: 12}).map((_, i) => {
    const t = Math.pow(i / 11, 1.35);
    const y = -180 + t * 1450 + pan * 140;
    return (
      <line
        key={`b-${i}`}
        x1={-500}
        y1={y - 120}
        x2={2400}
        y2={y + 380}
        stroke="rgba(255,255,255,0.32)"
        strokeWidth={1.1}
      />
    );
  });

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 38% 58%, #161616 0%, #050505 68%)',
        overflow: 'hidden',
      }}
    >
      {/* Tilted 3D Perspective Grid */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(960, 540) rotate(${gridRot}) translate(-960, -540)`}>
          {linesA}
          {linesB}
        </g>
      </svg>

      {/* Center Typography: intertwine / Infinite Extension */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Tall ultra-condensed "intertwine" unfurling from horizontal slit */}
        <div
          style={{
            height: 112,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            clipPath: `inset(${clipInset}% 0% ${clipInset}% 0%)`,
            opacity: f >= 2 ? 1 : 0,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.condensed,
              fontSize: 122,
              fontWeight: 200,
              color: '#f2f2f2',
              letterSpacing: '-0.02em',
              lineHeight: 0.9,
              transform: 'scaleX(0.62)',
              display: 'inline-block',
            }}
          >
            intertwine
          </span>
        </div>

        {/* Subtitle: Infinite Extension */}
        <div
          style={{
            marginTop: 18,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            fontFamily: FONTS.sans,
            fontSize: 20,
            fontWeight: 600,
            color: '#e8e8e8',
            letterSpacing: '-0.01em',
          }}
        >
          <span
            style={{
              opacity: infiniteIn,
              transform: `translateX(${interpolate(infiniteIn, [0, 1], [-18, 0])}px)`,
              display: 'inline-block',
            }}
          >
            Infinite
          </span>
          <span
            style={{
              transform: `translateY(${interpolate(f, [0, 4], [28, 0], {extrapolateRight: 'clamp', easing: sharpOut})}px)`,
              display: 'inline-block',
            }}
          >
            Extension
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
