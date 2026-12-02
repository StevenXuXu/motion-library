import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { DARK_SCIENCE_PALETTE, MOTION_FONTS, type MotionPalette } from '../tokens';

export interface HeatmapCalloutPoint {
  x: number;
  y: number;
  label: string;
  color: string;
  pulse?: boolean;
  opacity?: number;
}

export interface CoordinateHeatmap2DProps {
  width?: number;
  height?: number;
  xDomain: [number, number];
  yDomain: [number, number];
  xTicks: number[];
  yTicks: number[];
  xAxisLabel?: string;
  yAxisLabel?: string;
  /** Scalar field sampler f(x, y) -> value used to color heatmap cells. */
  sampleField: (x: number, y: number) => number;
  /** Maps scalar value to CSS color string. */
  valueToColor: (value: number) => string;
  /** Grid resolution [cols, rows]. Default: [44, 40]. */
  resolution?: [number, number];
  /** 0..1 progressive reveal sweep across columns. Default: 1. */
  revealProgress?: number;
  /** Sweep direction: 'rtl' (right-to-left) or 'ltr' (left-to-right). Default: 'rtl'. */
  sweepDirection?: 'rtl' | 'ltr';
  /** Optional live cursor position [x, y] with dashed crosshairs. */
  cursor?: [number, number];
  /** Optional vertical reference line (e.g. x = 0.5). */
  referenceLineX?: { x: number; label?: string; color?: string; opacity?: number };
  /** Optional callout points stamped on the map. */
  callouts?: HeatmapCalloutPoint[];
  palette?: MotionPalette;
}

/**
 * 2D coordinate plane with progressive scalar-field heatmap sweep,
 * crosshair probe, optional reference line, and stamped callout markers.
 */
export const CoordinateHeatmap2D: React.FC<CoordinateHeatmap2DProps> = ({
  width = 810,
  height = 588,
  xDomain,
  yDomain,
  xTicks,
  yTicks,
  xAxisLabel,
  yAxisLabel,
  sampleField,
  valueToColor,
  resolution = [44, 40],
  revealProgress = 1,
  sweepDirection = 'rtl',
  cursor,
  referenceLineX,
  callouts = [],
  palette = DARK_SCIENCE_PALETTE,
}) => {
  const frame = useCurrentFrame();
  const padL = 78;
  const padR = 32;
  const padT = 36;
  const padB = 58;

  const mapX = (x: number) =>
    padL + ((x - xDomain[0]) / (xDomain[1] - xDomain[0])) * (width - padL - padR);
  const mapY = (y: number) =>
    height - padB - ((y - yDomain[0]) / (yDomain[1] - yDomain[0])) * (height - padT - padB);

  const [cols, rows] = resolution;

  const cells = useMemo(() => {
    const cellW = (width - padL - padR) / cols;
    const cellH = (height - padT - padB) / rows;
    const out: Array<{ x: number; y: number; w: number; h: number; color: string; col: number }> = [];
    for (let c = 0; c < cols; c++) {
      const wx = xDomain[0] + ((c + 0.5) / cols) * (xDomain[1] - xDomain[0]);
      for (let r = 0; r < rows; r++) {
        const wy = yDomain[0] + ((r + 0.5) / rows) * (yDomain[1] - yDomain[0]);
        out.push({
          x: padL + c * cellW,
          y: height - padB - (r + 1) * cellH,
          w: cellW + 0.6,
          h: cellH + 0.6,
          color: valueToColor(sampleField(wx, wy)),
          col: c,
        });
      }
    }
    return out;
  }, [width, height, cols, rows, xDomain, yDomain, sampleField, valueToColor]);

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {/* Subtle coordinate grid */}
      {xTicks.map((xv) => (
        <line
          key={`gx-${xv}`}
          x1={mapX(xv)}
          y1={padT}
          x2={mapX(xv)}
          y2={height - padB}
          stroke="rgba(148, 163, 184, 0.08)"
        />
      ))}
      {yTicks.map((yv) => (
        <line
          key={`gy-${yv}`}
          x1={padL}
          y1={mapY(yv)}
          x2={width - padR}
          y2={mapY(yv)}
          stroke="rgba(148, 163, 184, 0.08)"
        />
      ))}

      {/* Progressive heatmap sweep */}
      {revealProgress > 0 && (
        <g>
          {cells.map((cell, i) => {
            const colNorm =
              sweepDirection === 'rtl' ? (cols - cell.col) / cols : (cell.col + 1) / cols;
            const alpha = Math.max(0, Math.min(1, (revealProgress - colNorm * 0.88) / 0.12));
            if (alpha <= 0) return null;
            return (
              <rect
                key={i}
                x={cell.x}
                y={cell.y}
                width={cell.w}
                height={cell.h}
                fill={cell.color}
                opacity={alpha}
              />
            );
          })}
        </g>
      )}

      {/* Optional vertical reference line */}
      {referenceLineX && (referenceLineX.opacity ?? 1) > 0.01 && (
        <g opacity={referenceLineX.opacity ?? 1}>
          <line
            x1={mapX(referenceLineX.x)}
            y1={padT}
            x2={mapX(referenceLineX.x)}
            y2={height - padB}
            stroke={referenceLineX.color ?? palette.accentGold}
            strokeDasharray="6 6"
            strokeWidth={2.5}
          />
          {referenceLineX.label && (
            <text
              x={mapX(referenceLineX.x)}
              y={padT - 10}
              fill={referenceLineX.color ?? palette.accentGold}
              fontSize={17}
              fontWeight={800}
              textAnchor="middle"
            >
              {referenceLineX.label}
            </text>
          )}
        </g>
      )}

      {/* Axes */}
      <line
        x1={padL}
        y1={height - padB}
        x2={width - padR}
        y2={height - padB}
        stroke={palette.gridAxis}
        strokeWidth={2}
      />
      <line
        x1={padL}
        y1={padT}
        x2={padL}
        y2={height - padB}
        stroke={palette.gridAxis}
        strokeWidth={2}
      />

      {/* X ticks */}
      {xTicks.map((xv) => (
        <g key={`xt-${xv}`}>
          <line
            x1={mapX(xv)}
            y1={height - padB}
            x2={mapX(xv)}
            y2={height - padB + 7}
            stroke={palette.gridAxis}
          />
          <text
            x={mapX(xv)}
            y={height - padB + 26}
            fill={palette.textSecondary}
            fontSize={16}
            fontFamily={MOTION_FONTS.mono}
            textAnchor="middle"
          >
            {xv}
          </text>
        </g>
      ))}
      {xAxisLabel && (
        <text
          x={(padL + width - padR) / 2}
          y={height - 6}
          fill={palette.textSecondary}
          fontSize={18}
          fontWeight={700}
          textAnchor="middle"
        >
          {xAxisLabel}
        </text>
      )}

      {/* Y ticks */}
      {yTicks.map((yv) => (
        <g key={`yt-${yv}`}>
          <line
            x1={padL - 7}
            y1={mapY(yv)}
            x2={padL}
            y2={mapY(yv)}
            stroke={palette.gridAxis}
          />
          <text
            x={padL - 14}
            y={mapY(yv) + 5}
            fill={palette.textSecondary}
            fontSize={16}
            fontFamily={MOTION_FONTS.mono}
            textAnchor="end"
          >
            {yv}
          </text>
        </g>
      ))}
      {yAxisLabel && (
        <text
          x={22}
          y={(padT + height - padB) / 2}
          fill={palette.textSecondary}
          fontSize={18}
          fontWeight={700}
          textAnchor="middle"
          transform={`rotate(-90, 22, ${(padT + height - padB) / 2})`}
        >
          {yAxisLabel}
        </text>
      )}

      {/* Live crosshair cursor */}
      {cursor && (
        <g>
          <line
            x1={mapX(cursor[0])}
            y1={height - padB}
            x2={mapX(cursor[0])}
            y2={mapY(cursor[1])}
            stroke="rgba(56, 189, 248, 0.55)"
            strokeDasharray="4 4"
          />
          <line
            x1={padL}
            y1={mapY(cursor[1])}
            x2={mapX(cursor[0])}
            y2={mapY(cursor[1])}
            stroke="rgba(167, 139, 250, 0.55)"
            strokeDasharray="4 4"
          />
          <circle
            cx={mapX(cursor[0])}
            cy={mapY(cursor[1])}
            r={13}
            fill="rgba(255, 255, 255, 0.24)"
          />
          <circle
            cx={mapX(cursor[0])}
            cy={mapY(cursor[1])}
            r={6.5}
            fill="#FFFFFF"
            stroke="#050814"
            strokeWidth={2}
          />
        </g>
      )}

      {/* Stamped callouts */}
      {callouts.map((pt, idx) => {
        const px = mapX(pt.x);
        const py = mapY(pt.y);
        return (
          <g key={idx} opacity={pt.opacity ?? 1}>
            <circle
              cx={px}
              cy={py}
              r={pt.pulse ? 20 + 6 * Math.sin(frame * 0.2) : 16}
              fill="none"
              stroke={pt.color}
              strokeWidth={2.5}
            />
            <line
              x1={px}
              y1={py - 18}
              x2={px}
              y2={py - 40}
              stroke={pt.color}
              strokeWidth={1.6}
              strokeDasharray="3 3"
            />
            <rect
              x={px - 108}
              y={py - 86}
              width={216}
              height={46}
              rx={12}
              fill="rgba(5, 8, 20, 0.94)"
              stroke={pt.color}
              strokeWidth={1.6}
            />
            <text
              x={px}
              y={py - 57}
              fill={pt.color}
              fontSize={17}
              fontWeight={800}
              textAnchor="middle"
            >
              {pt.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
