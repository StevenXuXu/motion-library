import React, { useId, useMemo } from 'react';
import { DARK_SCIENCE_PALETTE, MOTION_FONTS, type MotionPalette } from '../tokens';

export interface StepCurveSuperpositionChartProps {
  width?: number;
  height?: number;
  xDomain: [number, number];
  yDomain: [number, number];
  xTicks: number[];
  yTicks: number[];
  yTickSuffix?: string;
  /** Exact target function (e.g. step function pi(x)). */
  targetFn: (x: number) => number;
  /** Smooth baseline trend function (e.g. R(x) or moving average). */
  baselineFn?: (x: number) => number;
  /** Live approximation curve function (e.g. partial harmonic sum). */
  approxFn?: (x: number) => number;
  /** Optional counterfactual/warning overlay curve function. */
  warningFn?: (x: number) => number;
  /** Whether target curve is drawn as crisp orthogonal staircase steps. Default: true. */
  steppedTarget?: boolean;
  /** 0..1 horizontal clip reveal of target curve. Default: 1. */
  targetReveal?: number;
  /** 0..1 horizontal clip reveal of baseline curve. Default: 1. */
  baselineReveal?: number;
  /** Show live approximation curve. Default: false. */
  showApprox?: boolean;
  /** 0..1 opacity of warning curve. Default: 0. */
  warningOpacity?: number;
  /** Optional x positions to draw subtle vertical drop lines under the target curve. */
  markerXs?: number[];
  /** Number of horizontal samples for smooth curves. Default: 360. */
  samples?: number;
  palette?: MotionPalette;
}

/**
 * Multi-layer analytical comparison chart pairing a target curve (stepped or smooth),
 * a dashed baseline trend, a dynamically shrinking shaded error region,
 * a glowing harmonic approximation curve, and an optional warning overlay.
 */
export const StepCurveSuperpositionChart: React.FC<
  StepCurveSuperpositionChartProps
> = ({
  width = 1720,
  height = 442,
  xDomain,
  yDomain,
  xTicks,
  yTicks,
  yTickSuffix = '',
  targetFn,
  baselineFn,
  approxFn,
  warningFn,
  steppedTarget = true,
  targetReveal = 1,
  baselineReveal = 1,
  showApprox = false,
  warningOpacity = 0,
  markerXs = [],
  samples = 360,
  palette = DARK_SCIENCE_PALETTE,
}) => {
  const targetClipId = useId();
  const baseClipId = useId();
  const padL = 74;
  const padR = 44;
  const padT = 26;
  const padB = 46;

  const mapX = (x: number) =>
    padL + ((x - xDomain[0]) / (xDomain[1] - xDomain[0])) * (width - padL - padR);
  const mapY = (y: number) =>
    height - padB - ((y - yDomain[0]) / (yDomain[1] - yDomain[0])) * (height - padT - padB);

  const clampY = (y: number) => Math.max(yDomain[0], Math.min(yDomain[1], y));

  const { targetPath, baselinePath, exactYs, baseYs } = useMemo(() => {
    let tPath = '';
    if (steppedTarget) {
      const startX = Math.ceil(xDomain[0]);
      const endX = Math.floor(xDomain[1]);
      let prevY = targetFn(xDomain[0]);
      tPath = `M ${mapX(xDomain[0]).toFixed(1)} ${mapY(clampY(prevY)).toFixed(1)}`;
      for (let x = startX; x <= endX; x++) {
        const y = targetFn(x);
        if (y !== prevY) {
          tPath += ` L ${mapX(x).toFixed(1)} ${mapY(clampY(prevY)).toFixed(1)}`;
          tPath += ` L ${mapX(x).toFixed(1)} ${mapY(clampY(y)).toFixed(1)}`;
          prevY = y;
        }
      }
      tPath += ` L ${mapX(xDomain[1]).toFixed(1)} ${mapY(clampY(prevY)).toFixed(1)}`;
    } else {
      for (let i = 0; i <= samples; i++) {
        const x = xDomain[0] + (i / samples) * (xDomain[1] - xDomain[0]);
        const y = clampY(targetFn(x));
        tPath += `${i === 0 ? 'M' : 'L'} ${mapX(x).toFixed(1)} ${mapY(y).toFixed(1)} `;
      }
    }

    let bPath = '';
    const eYs: number[] = [];
    const bYs: number[] = [];
    for (let i = 0; i <= samples; i++) {
      const x = xDomain[0] + (i / samples) * (xDomain[1] - xDomain[0]);
      const ey = clampY(targetFn(x));
      const by = baselineFn ? clampY(baselineFn(x)) : ey;
      eYs.push(ey);
      bYs.push(by);
      if (baselineFn) {
        bPath += `${i === 0 ? 'M' : 'L'} ${mapX(x).toFixed(1)} ${mapY(by).toFixed(1)} `;
      }
    }

    return { targetPath: tPath, baselinePath: bPath, exactYs: eYs, baseYs: bYs };
  }, [xDomain, yDomain, steppedTarget, targetFn, baselineFn, samples, width, height]);

  const { approxPath, errorAreaPath } = useMemo(() => {
    let aPath = '';
    const topPts: string[] = [];
    const botPts: string[] = [];

    for (let i = 0; i <= samples; i++) {
      const x = xDomain[0] + (i / samples) * (xDomain[1] - xDomain[0]);
      const yCurve = showApprox && approxFn ? clampY(approxFn(x)) : baseYs[i];
      const px = mapX(x).toFixed(1);
      const pyCurve = mapY(yCurve).toFixed(1);
      const pyExact = mapY(exactYs[i]).toFixed(1);
      if (showApprox && approxFn) {
        aPath += `${i === 0 ? 'M' : 'L'} ${px} ${pyCurve} `;
      }
      topPts.push(`${px},${pyCurve}`);
      botPts.push(`${px},${pyExact}`);
    }

    const area =
      `M ${topPts[0]} ` +
      topPts
        .slice(1)
        .map((pt) => `L ${pt}`)
        .join(' ') +
      ' ' +
      botPts
        .slice()
        .reverse()
        .map((pt) => `L ${pt}`)
        .join(' ') +
      ' Z';

    return { approxPath: aPath, errorAreaPath: area };
  }, [showApprox, approxFn, baseYs, exactYs, samples, xDomain, yDomain, width, height]);

  const warningPath = useMemo(() => {
    if (!warningFn || warningOpacity <= 0.01) return '';
    let d = '';
    for (let i = 0; i <= samples; i++) {
      const x = xDomain[0] + (i / samples) * (xDomain[1] - xDomain[0]);
      const y = clampY(warningFn(x));
      d += `${i === 0 ? 'M' : 'L'} ${mapX(x).toFixed(1)} ${mapY(y).toFixed(1)} `;
    }
    return d;
  }, [warningFn, warningOpacity, samples, xDomain, yDomain, width, height]);

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <clipPath id={targetClipId}>
          <rect
            x={0}
            y={0}
            width={padL + Math.max(0, Math.min(1, targetReveal)) * (width - padL)}
            height={height}
          />
        </clipPath>
        <clipPath id={baseClipId}>
          <rect
            x={0}
            y={0}
            width={padL + Math.max(0, Math.min(1, baselineReveal)) * (width - padL)}
            height={height}
          />
        </clipPath>
      </defs>

      {/* Horizontal grid + Y ticks */}
      {yTicks.map((yv) => (
        <g key={`y-${yv}`}>
          <line
            x1={padL}
            y1={mapY(yv)}
            x2={width - padR}
            y2={mapY(yv)}
            stroke={yv === yDomain[0] ? palette.gridAxis : palette.gridLine}
            strokeWidth={yv === yDomain[0] ? 2 : 1}
          />
          <text
            x={padL - 16}
            y={mapY(yv) + 6}
            fill={palette.textMuted}
            fontSize={16}
            fontFamily={MOTION_FONTS.mono}
            textAnchor="end"
          >
            {yv}
            {yTickSuffix}
          </text>
        </g>
      ))}

      {/* X ticks */}
      {xTicks.map((xv) => (
        <g key={`x-${xv}`}>
          <line
            x1={mapX(xv)}
            y1={height - padB}
            x2={mapX(xv)}
            y2={height - padB + 8}
            stroke={palette.gridAxis}
          />
          <text
            x={mapX(xv)}
            y={height - padB + 28}
            fill={palette.textMuted}
            fontSize={16}
            fontFamily={MOTION_FONTS.mono}
            textAnchor="middle"
          >
            {xv}
          </text>
        </g>
      ))}

      {/* Subtle marker drop lines */}
      {markerXs.map((mx) => (
        <line
          key={`m-${mx}`}
          x1={mapX(mx)}
          y1={mapY(clampY(targetFn(mx)))}
          x2={mapX(mx)}
          y2={height - padB}
          stroke="rgba(56, 189, 248, 0.13)"
          strokeDasharray="3 4"
          clipPath={`url(#${targetClipId})`}
        />
      ))}

      {/* Dynamic shaded error area */}
      {baselineFn && baselineReveal > 0.2 && (
        <path
          d={errorAreaPath}
          fill={showApprox ? 'rgba(52, 211, 153, 0.16)' : 'rgba(251, 113, 133, 0.18)'}
          clipPath={`url(#${baseClipId})`}
        />
      )}

      {/* Smooth dashed baseline */}
      {baselineFn && baselineReveal > 0 && (
        <path
          d={baselinePath}
          fill="none"
          stroke={palette.accentViolet}
          strokeWidth={3}
          strokeDasharray="9 7"
          opacity={showApprox ? 0.55 : 0.92}
          clipPath={`url(#${baseClipId})`}
        />
      )}

      {/* Counterfactual / warning overlay */}
      {warningOpacity > 0.01 && warningPath && (
        <path
          d={warningPath}
          fill="none"
          stroke={palette.accentCoral}
          strokeWidth={3.4}
          strokeDasharray="7 5"
          opacity={warningOpacity}
          style={{ filter: 'drop-shadow(0 0 10px rgba(251, 113, 133, 0.55))' }}
        />
      )}

      {/* Target curve */}
      <path
        d={targetPath}
        fill="none"
        stroke={palette.accentCyan}
        strokeWidth={4.2}
        clipPath={`url(#${targetClipId})`}
        style={{ filter: `drop-shadow(0 0 8px ${palette.accentCyanGlow})` }}
      />

      {/* Live harmonic approximation curve */}
      {showApprox && approxPath && (
        <path
          d={approxPath}
          fill="none"
          stroke={palette.accentGreen}
          strokeWidth={3.8}
          strokeLinejoin="round"
          style={{ filter: `drop-shadow(0 0 12px ${palette.accentGreenGlow})` }}
        />
      )}
    </svg>
  );
};
