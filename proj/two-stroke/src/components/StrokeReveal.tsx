import React from 'react';
import {clamp01} from '../lib/timing';

export type StrokeRevealProps = {
  d: string;
  length: number;
  progress: number;
  stroke: string;
  strokeWidth?: number;
  opacity?: number;
  glow?: boolean;
  glowOpacity?: number;
  glowWidth?: number;
  reverse?: boolean;
};

/**
 * Draws an SVG single-centerline stroke from 0 -> 1 via strokeDashoffset.
 * Returns null at progress <= 0.001 so round linecaps never leak a stray dot.
 */
export const StrokeReveal: React.FC<StrokeRevealProps> = ({
  d,
  length,
  progress,
  stroke,
  strokeWidth = 22,
  opacity = 1,
  glow = false,
  glowOpacity = 0.24,
  glowWidth,
  reverse = false,
}) => {
  const p = clamp01(progress);
  if (p <= 0.001 || opacity <= 0.001) {
    return null;
  }

  // Slight buffer ensures no sub-pixel seam when p === 1
  const dashLength = length + 4;
  const offset = reverse ? -(dashLength * (1 - p)) : dashLength * (1 - p);

  return (
    <g opacity={opacity}>
      {glow && (
        <path
          d={d}
          fill="none"
          stroke={stroke}
          strokeWidth={glowWidth ?? strokeWidth * 2.1}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={dashLength}
          strokeDashoffset={offset}
          opacity={glowOpacity}
          style={{filter: 'blur(10px)'}}
        />
      )}
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dashLength}
        strokeDashoffset={offset}
      />
    </g>
  );
};
