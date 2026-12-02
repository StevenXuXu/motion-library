import React from 'react';
import { useCurrentFrame } from 'remotion';
import { DARK_SCIENCE_PALETTE, MOTION_FONTS, type MotionPalette } from '../tokens';

export interface VectorStep {
  id: string | number;
  /** Vector magnitude in world units. */
  length: number;
  /** Angle in radians (0 = +X right, negative = clockwise in standard math coords). */
  angleRad: number;
  color: string;
  /** Optional short label displayed along the vector when visible. */
  label?: string;
  strokeWidth?: number;
}

export interface VectorChainCanvasProps {
  vectors: VectorStep[];
  /** Canvas width in pixels. Default: 810. */
  width?: number;
  /** Canvas height in pixels. Default: 408. */
  height?: number;
  /** Origin pixel position [x, y]. Default: [240, 212]. */
  origin?: [number, number];
  /** Pixels per world unit. Default: 165. */
  scale?: number;
  /** Radial reference ring radii in world units. Default: [0.5, 1.0, 1.5, 2.0]. */
  rings?: number[];
  /** Optional override endpoint in world coordinates (e.g. analytic continuation blend). */
  overrideEndpoint?: { x: number; y: number };
  /** Whether to highlight the origin as a "returned to zero" hit. Default: false. */
  isZeroHit?: boolean;
  /** Label near origin. Default: "起点 (0)". */
  originLabel?: string;
  /** Label shown when isZeroHit is true. Default: "绕回起点！距离 = 0". */
  zeroHitLabel?: string;
  /** Formatter for non-zero endpoint badge. */
  formatEndpointLabel?: (distance: number) => string;
  /** Whether to show individual vector labels. Default: true. */
  showVectorLabels?: boolean;
  /** Optional status pill text at top-left. */
  statusLabel?: string;
  statusColor?: string;
  palette?: MotionPalette;
}

/**
 * Renders an animated head-to-tail 2D vector chain starting from Origin (0, 0),
 * complete with radial distance rings, origin-to-endpoint ruler, arrowheads,
 * and automatic non-overlapping endpoint callout.
 */
export const VectorChainCanvas: React.FC<VectorChainCanvasProps> = ({
  vectors,
  width = 810,
  height = 408,
  origin = [240, 212],
  scale = 165,
  rings = [0.5, 1.0, 1.5, 2.0],
  overrideEndpoint,
  isZeroHit = false,
  originLabel = '起点 (0)',
  zeroHitLabel = '绕回起点！距离 = 0',
  formatEndpointLabel = (d) => `终点 · 距离 ${d.toFixed(2)}`,
  showVectorLabels = true,
  statusLabel,
  statusColor = DARK_SCIENCE_PALETTE.accentCyan,
  palette = DARK_SCIENCE_PALETTE,
}) => {
  const frame = useCurrentFrame();
  const [originX, originY] = origin;

  // Build head-to-tail points in world space
  let wx = 0;
  let wy = 0;
  const rawPts: Array<{ x: number; y: number }> = [{ x: 0, y: 0 }];
  for (const v of vectors) {
    wx += v.length * Math.cos(v.angleRad);
    wy += v.length * Math.sin(v.angleRad);
    rawPts.push({ x: wx, y: wy });
  }

  const endWorldX = overrideEndpoint ? overrideEndpoint.x : wx;
  const endWorldY = overrideEndpoint ? overrideEndpoint.y : wy;
  const dxErr = endWorldX - wx;
  const dyErr = endWorldY - wy;
  const count = Math.max(1, vectors.length);

  const segments = vectors.map((v, i) => {
    const t1 = i / count;
    const t2 = (i + 1) / count;
    const x1 = originX + (rawPts[i].x + dxErr * t1) * scale;
    const y1 = originY - (rawPts[i].y + dyErr * t1) * scale;
    const x2 = originX + (rawPts[i + 1].x + dxErr * t2) * scale;
    const y2 = originY - (rawPts[i + 1].y + dyErr * t2) * scale;
    return { v, x1, y1, x2, y2 };
  });

  const endX = originX + endWorldX * scale;
  const endY = originY - endWorldY * scale;
  const distance = Math.hypot(endWorldX, endWorldY);

  // Push callout cleanly away from origin and arrows
  const outDx = endX - originX;
  const outDy = endY - originY;
  const outLen = Math.hypot(outDx, outDy) || 1;
  const calloutX =
    endX > originX + 60
      ? Math.min(width - 210, endX + 34)
      : Math.max(30, endX + (outDx / outLen) * 55);
  const calloutY =
    Math.abs(outDy) < 35
      ? originY - 76
      : Math.max(44, Math.min(height - 54, endY + (outDy > 0 ? 52 : -58)));

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {/* Optional status pill */}
      {statusLabel && (
        <g transform="translate(8, 8)">
          <rect
            width={318}
            height={34}
            rx={10}
            fill="rgba(5, 8, 20, 0.78)"
            stroke={statusColor}
            strokeWidth={1.2}
            opacity={0.9}
          />
          <text x={14} y={22} fill={statusColor} fontSize={15} fontWeight={700}>
            {statusLabel}
          </text>
        </g>
      )}

      {/* Radial distance rings */}
      {rings.map((r) => (
        <circle
          key={r}
          cx={originX}
          cy={originY}
          r={r * scale}
          fill="none"
          stroke="rgba(148, 163, 184, 0.11)"
          strokeDasharray="4 6"
        />
      ))}

      {/* Crosshair axes */}
      <line
        x1={24}
        y1={originY}
        x2={width - 24}
        y2={originY}
        stroke="rgba(148, 163, 184, 0.22)"
      />
      <line
        x1={originX}
        y1={16}
        x2={originX}
        y2={height - 16}
        stroke="rgba(148, 163, 184, 0.22)"
      />

      {/* Dashed distance ruler from origin to endpoint */}
      {vectors.length >= 2 && (
        <line
          x1={originX}
          y1={originY}
          x2={endX}
          y2={endY}
          stroke={palette.accentGold}
          strokeWidth={3}
          strokeDasharray="8 6"
          opacity={isZeroHit ? 0.25 : 0.92}
        />
      )}

      {/* Vector arrows */}
      {segments.map(({ v, x1, y1, x2, y2 }, idx) => {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const pxLen = Math.hypot(dx, dy);
        const ux = pxLen > 0.1 ? dx / pxLen : 1;
        const uy = pxLen > 0.1 ? dy / pxLen : 0;
        const headSize = Math.min(11, Math.max(4, pxLen * 0.28));
        const labelOffsetY = idx % 2 === 0 ? 26 : -16;

        return (
          <g key={v.id}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={v.color}
              strokeWidth={v.strokeWidth ?? (idx < 4 ? 4.2 : 2.6)}
              strokeLinecap="round"
            />
            {pxLen > 12 && (
              <polygon
                points={`${x2},${y2} ${x2 - ux * headSize - uy * (headSize * 0.55)},${y2 - uy * headSize + ux * (headSize * 0.55)} ${x2 - ux * headSize + uy * (headSize * 0.55)},${y2 - uy * headSize - ux * (headSize * 0.55)}`}
                fill={v.color}
              />
            )}
            {showVectorLabels && v.label && pxLen > 24 && (
              <text
                x={(x1 + x2) / 2}
                y={(y1 + y2) / 2 + labelOffsetY}
                fill={v.color}
                fontSize={16}
                fontFamily={MOTION_FONTS.mono}
                fontWeight={800}
                textAnchor="middle"
                style={{ paintOrder: 'stroke', stroke: '#0B1225', strokeWidth: 5 }}
              >
                {v.label}
              </text>
            )}
          </g>
        );
      })}

      {/* Origin marker */}
      <circle
        cx={originX}
        cy={originY}
        r={isZeroHit ? 20 + 6 * Math.sin(frame * 0.22) : 10}
        fill="none"
        stroke={palette.accentGold}
        strokeWidth={isZeroHit ? 3.5 : 2}
        opacity={isZeroHit ? 1 : 0.75}
      />
      <circle cx={originX} cy={originY} r={6} fill={palette.accentGold} />
      <text
        x={originX - 16}
        y={originY + 26}
        fill={palette.accentGold}
        fontSize={17}
        fontWeight={800}
        textAnchor="end"
        style={{ paintOrder: 'stroke', stroke: '#0B1225', strokeWidth: 5 }}
      >
        {originLabel}
      </text>

      {/* Endpoint marker + callout */}
      <circle
        cx={endX}
        cy={endY}
        r={11}
        fill={isZeroHit ? 'rgba(251, 191, 36, 0.35)' : 'rgba(52, 211, 153, 0.32)'}
      />
      <circle
        cx={endX}
        cy={endY}
        r={6}
        fill={isZeroHit ? palette.accentGold : palette.accentGreen}
      />
      {isZeroHit ? (
        <g>
          <line
            x1={originX + 12}
            y1={originY - 18}
            x2={originX + 95}
            y2={originY - 105}
            stroke={palette.accentGold}
            strokeWidth={2}
            strokeDasharray="4 4"
          />
          <rect
            x={originX + 74}
            y={originY - 152}
            width={244}
            height={48}
            rx={12}
            fill="rgba(5, 8, 20, 0.94)"
            stroke={palette.accentGold}
            strokeWidth={2}
          />
          <text
            x={originX + 196}
            y={originY - 122}
            fill={palette.accentGold}
            fontSize={19}
            fontWeight={800}
            textAnchor="middle"
          >
            {zeroHitLabel}
          </text>
        </g>
      ) : (
        vectors.length >= 2 && (
          <g>
            <line
              x1={endX}
              y1={endY}
              x2={calloutX + 86}
              y2={calloutY + 20}
              stroke={palette.accentGreen}
              strokeWidth={1.6}
              strokeDasharray="3 3"
              opacity={0.75}
            />
            <rect
              x={calloutX}
              y={calloutY}
              width={176}
              height={38}
              rx={10}
              fill="rgba(5, 8, 20, 0.9)"
              stroke={palette.accentGreen}
              strokeWidth={1.4}
            />
            <text
              x={calloutX + 88}
              y={calloutY + 24}
              fill={palette.accentGreen}
              fontSize={16}
              fontWeight={800}
              textAnchor="middle"
            >
              {formatEndpointLabel(distance)}
            </text>
          </g>
        )
      )}
    </svg>
  );
};
