import React, { useId, useMemo } from 'react';
import { DARK_SCIENCE_PALETTE, type MotionPalette } from '../tokens';

export interface TrajectoryPoint {
  x: number;
  y: number;
}

export interface ParametricTrajectoryPlotProps {
  /** Pre-sampled sequence of 2D world coordinates along the curve. */
  points: TrajectoryPoint[];
  /** 0..1 fraction of the curve currently revealed. */
  progress: number;
  width?: number;
  height?: number;
  xDomain?: [number, number];
  yDomain?: [number, number];
  /** Target point in world coords (default: origin [0, 0]). */
  bullseye?: [number, number];
  bullseyeLabel?: string;
  bullseyeSubLabel?: string;
  /** 0..1 intensity of bullseye hit flash pulse. Default: 0. */
  hitFlash?: number;
  /** Optional temporary badge text shown when hitFlash > 0.25. */
  hitBadgeText?: string;
  /** Optional subtitle inside top-left of canvas. */
  contextNote?: string;
  palette?: MotionPalette;
}

/**
 * Progressive 2D parametric curve plot with gradient trail, moving tip dot,
 * target bullseye ring, and synchronized hit-flash feedback.
 */
export const ParametricTrajectoryPlot: React.FC<ParametricTrajectoryPlotProps> = ({
  points,
  progress,
  width = 820,
  height = 560,
  xDomain = [-2.2, 3.6],
  yDomain = [-2.6, 2.6],
  bullseye = [0, 0],
  bullseyeLabel = '归零中心 (0)',
  bullseyeSubLabel,
  hitFlash = 0,
  hitBadgeText,
  contextNote,
  palette = DARK_SCIENCE_PALETTE,
}) => {
  const gradId = useId();
  const mapX = (x: number) =>
    ((x - xDomain[0]) / (xDomain[1] - xDomain[0])) * (width - 80) + 40;
  const mapY = (y: number) =>
    height - 46 - ((y - yDomain[0]) / (yDomain[1] - yDomain[0])) * (height - 86);

  const clamped = Math.max(0, Math.min(1, progress));
  const currentIdx = Math.min(
    Math.max(0, points.length - 1),
    Math.round(clamped * Math.max(0, points.length - 1)),
  );

  const pathD = useMemo(() => {
    if (points.length < 2 || currentIdx < 1) return '';
    let d = `M ${mapX(points[0].x).toFixed(1)} ${mapY(points[0].y).toFixed(1)}`;
    for (let i = 1; i <= currentIdx; i++) {
      d += ` L ${mapX(points[i].x).toFixed(1)} ${mapY(points[i].y).toFixed(1)}`;
    }
    return d;
  }, [points, currentIdx, width, height, xDomain, yDomain]);

  const bx = mapX(bullseye[0]);
  const by = mapY(bullseye[1]);
  const unitR = Math.abs(mapX(bullseye[0] + 1) - bx);
  const tip = points[currentIdx];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.accentCyan} />
          <stop offset="55%" stopColor={palette.accentViolet} />
          <stop offset="100%" stopColor={palette.accentGold} />
        </linearGradient>
      </defs>

      {contextNote && (
        <text x={14} y={24} fill={palette.textSecondary} fontSize={16}>
          {contextNote}
        </text>
      )}

      {/* Axes through bullseye */}
      <line
        x1={40}
        y1={by}
        x2={width - 36}
        y2={by}
        stroke={palette.gridAxis}
        strokeWidth={1.6}
      />
      <line
        x1={bx}
        y1={36}
        x2={bx}
        y2={height - 36}
        stroke={palette.gridAxis}
        strokeWidth={1.6}
      />

      {/* Unit reference ring */}
      <circle
        cx={bx}
        cy={by}
        r={unitR}
        fill="none"
        stroke="rgba(148, 163, 184, 0.15)"
        strokeDasharray="6 6"
        strokeWidth={1.5}
      />

      {/* Bullseye flash */}
      <circle
        cx={bx}
        cy={by}
        r={18 + hitFlash * 42}
        fill="none"
        stroke={palette.accentGold}
        strokeWidth={2.5 + hitFlash * 3}
        opacity={0.35 + hitFlash * 0.65}
      />
      <circle
        cx={bx}
        cy={by}
        r={7 + hitFlash * 5}
        fill={palette.accentGold}
        style={{ filter: `drop-shadow(0 0 14px ${palette.accentGold})` }}
      />

      <text
        x={bx - 24}
        y={by - 24}
        fill={palette.accentGold}
        fontSize={20}
        fontWeight={800}
        textAnchor="end"
        style={{ paintOrder: 'stroke', stroke: '#0B1225', strokeWidth: 7 }}
      >
        {bullseyeLabel}
      </text>
      {bullseyeSubLabel && (
        <text
          x={bx - 24}
          y={by + 34}
          fill={palette.textSecondary}
          fontSize={16}
          textAnchor="end"
          style={{ paintOrder: 'stroke', stroke: '#0B1225', strokeWidth: 6 }}
        >
          {bullseyeSubLabel}
        </text>
      )}

      {hitFlash > 0.25 && hitBadgeText && (
        <g opacity={Math.min(1, hitFlash * 1.4)}>
          <rect
            x={bx - 188}
            y={by - 82}
            width={158}
            height={40}
            rx={10}
            fill="rgba(251, 191, 36, 0.2)"
            stroke={palette.accentGold}
            strokeWidth={1.8}
          />
          <text
            x={bx - 109}
            y={by - 56}
            fill={palette.accentGold}
            fontSize={17}
            fontWeight={800}
            textAnchor="middle"
          >
            {hitBadgeText}
          </text>
        </g>
      )}

      {/* Gradient trajectory */}
      {pathD && (
        <path
          d={pathD}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: 'drop-shadow(0 0 8px rgba(167, 139, 250, 0.5))' }}
        />
      )}

      {/* Active tip */}
      {tip && progress > 0 && (
        <g>
          <circle
            cx={mapX(tip.x)}
            cy={mapY(tip.y)}
            r={13}
            fill="rgba(255, 255, 255, 0.28)"
          />
          <circle cx={mapX(tip.x)} cy={mapY(tip.y)} r={6} fill="#FFFFFF" />
        </g>
      )}
    </svg>
  );
};
