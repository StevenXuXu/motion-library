import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {IntertwineTitle} from './IntertwineTitle';

/**
 * Shot 09 — "Extension -> intertwine / Infinite Extension" (Tilted 3D Perspective Grid)
 * Duration: 13 frames (local f = 0..12)
 *   f = 0..1  : Crisp diagonal 3D wireframe grid + "Extension"
 *   f = 2..12 : More perspective depth lines sweep in; ultra-condensed tall "intertwine"
 *               unfurls vertically from center slit as "Infinite" slides beside "Extension"
 */
export const ExtensionScene: React.FC<{f: number}> = ({f}) => {
  // Perspective pan and rotation
  const pan = interpolate(f, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  const gridRot = interpolate(pan, [0, 1], [-41, -34]);

  // Perspective vanishing grid: 2 families of crisp lines in a rotated 3D plane
  const linesA = Array.from({length: 14}).map((_, i) => {
    const t = i / 13;
    const xTop = -400 + t * 2800 - pan * 240;
    const xBot = -950 + t * 3900 - pan * 320;
    const bright = i === 4 || i === 7;
    return (
      <line
        key={`a-${i}`}
        x1={xTop}
        y1={-400}
        x2={xBot}
        y2={1550}
        stroke={bright ? 'rgba(255,255,255,0.88)' : 'rgba(255,255,255,0.36)'}
        strokeWidth={bright ? 2.15 : 1.42}
        strokeDasharray={bright ? '150 9 7 2 22 3' : '2 4 13 3'}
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
        strokeWidth={1.2}
        strokeDasharray="4 2 15 4 3 6"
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
        <IntertwineTitle openingFrame={f} />
      </svg>
    </AbsoluteFill>
  );
};
