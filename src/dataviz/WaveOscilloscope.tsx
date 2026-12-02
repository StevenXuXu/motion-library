import React, { useMemo } from 'react';
import { DARK_SCIENCE_PALETTE, type MotionPalette } from '../tokens';

export interface WaveOscilloscopeProps {
  /** Signed wave function f(x) over xDomain. */
  waveFn: (x: number) => number;
  xDomain: [number, number];
  width?: number;
  height?: number;
  /** Optional fixed normalization amplitude so true amplitude growth/decay is visible. If omitted, auto-normalizes to peak. */
  fixedPeak?: number;
  /** Stroke color of the wave. Default: gold. */
  strokeColor?: string;
  /** Glow color for drop-shadow. */
  glowColor?: string;
  /** Label shown in upper-left positive zone. Default: "+ 正向". */
  positiveLabel?: string;
  /** Label shown in lower-left negative zone. Default: "− 负向". */
  negativeLabel?: string;
  /** Number of horizontal samples. Default: 220. */
  samples?: number;
  palette?: MotionPalette;
}

/**
 * Signed waveform oscilloscope with a dedicated non-overlapping left polarity column,
 * dashed zero midline, and glowing SVG trace.
 */
export const WaveOscilloscope: React.FC<WaveOscilloscopeProps> = ({
  waveFn,
  xDomain,
  width = 544,
  height = 88,
  fixedPeak,
  strokeColor = DARK_SCIENCE_PALETTE.accentGold,
  glowColor = DARK_SCIENCE_PALETTE.accentGoldGlow,
  positiveLabel = '+ 往上补齐',
  negativeLabel = '− 往下压平',
  samples = 220,
  palette = DARK_SCIENCE_PALETTE,
}) => {
  const pathD = useMemo(() => {
    const rawVals: number[] = [];
    let maxAbs = 0.05;
    for (let i = 0; i <= samples; i++) {
      const x = xDomain[0] + (i / samples) * (xDomain[1] - xDomain[0]);
      const val = waveFn(x);
      rawVals.push(val);
      if (Math.abs(val) > maxAbs) maxAbs = Math.abs(val);
    }

    const norm = fixedPeak ?? maxAbs;
    const waveLeft = 88;
    const waveRight = width - 14;
    let d = '';
    for (let i = 0; i <= samples; i++) {
      const px = waveLeft + (i / samples) * (waveRight - waveLeft);
      const ratio = Math.max(-1.05, Math.min(1.05, rawVals[i] / Math.max(1e-6, norm)));
      const py = height / 2 - ratio * (height * 0.4);
      d += `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)} `;
    }
    return d;
  }, [waveFn, xDomain, width, height, fixedPeak, samples]);

  return (
    <div
      style={{
        borderRadius: 12,
        backgroundColor: 'rgba(5, 8, 20, 0.82)',
        border: `1px solid ${strokeColor}48`,
        padding: '4px 6px',
      }}
    >
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <line
          x1={84}
          y1={height / 2}
          x2={width - 10}
          y2={height / 2}
          stroke="rgba(148, 163, 184, 0.24)"
          strokeDasharray="4 4"
        />
        <text x={10} y={22} fill={palette.accentGreen} fontSize={12} fontWeight={700}>
          {positiveLabel}
        </text>
        <text
          x={10}
          y={height - 12}
          fill={palette.accentCoral}
          fontSize={12}
          fontWeight={700}
        >
          {negativeLabel}
        </text>
        <path
          d={pathD}
          fill="none"
          stroke={strokeColor}
          strokeWidth={2.8}
          strokeLinejoin="round"
          style={{ filter: `drop-shadow(0 0 8px ${glowColor})` }}
        />
      </svg>
    </div>
  );
};
