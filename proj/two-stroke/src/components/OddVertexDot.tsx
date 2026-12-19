import React from 'react';
import {clamp01, easeOutBack, easeOutCubic} from '../lib/timing';

export type OddVertexDotProps = {
  cx: number;
  cy: number;
  /** 0 -> 1 pop-in progress */
  appear: number;
  /** 0 -> 1 fade-out progress (0 = fully visible, 1 = hidden) */
  disappear?: number;
  /** 0 -> 1 optional expanding ripple ring */
  pulse?: number;
  color: string;
  radius?: number;
};

export const OddVertexDot: React.FC<OddVertexDotProps> = ({
  cx,
  cy,
  appear,
  disappear = 0,
  pulse = 0,
  color,
  radius = 19,
}) => {
  const a = clamp01(appear);
  const d = clamp01(disappear);
  const opacity = a * (1 - d);
  if (opacity <= 0.005) return null;

  const scale = Math.max(0, easeOutBack(a, 1.8) * (1 - 0.35 * d));
  const p = clamp01(pulse);
  const ringR = radius * (1 + 1.9 * easeOutCubic(p));
  const ringOpacity = p > 0 && p < 1 ? (1 - p) * 0.55 * (1 - d) : 0;

  return (
    <g opacity={opacity}>
      {ringOpacity > 0.01 && (
        <circle
          cx={cx}
          cy={cy}
          r={ringR}
          fill="none"
          stroke={color}
          strokeWidth={4}
          opacity={ringOpacity}
        />
      )}
      <circle
        cx={cx}
        cy={cy}
        r={radius * scale}
        fill={color}
        style={{filter: `drop-shadow(0 0 8px ${color}66)`}}
      />
    </g>
  );
};
