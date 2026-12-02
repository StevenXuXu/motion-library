import React from 'react';
import { DARK_SCIENCE_PALETTE, MOTION_FONTS, type MotionPalette } from '../tokens';

export interface AngleCompassCardProps {
  /** Primary label (e.g. "#2", "F1"). */
  title: string;
  /** Optional pill badge (e.g. "素数", "2×2"). */
  badge?: string;
  /** Length value normalized to [0..maxLength]. */
  length: number;
  /** Maximum reference length for bar width percentage. Default: 1. */
  maxLength?: number;
  /** Angle in radians (0 = right, negative = clockwise). */
  angleRad: number;
  /** Primary accent color for needle, title, and bar. */
  accentColor?: string;
  /** Highlight length readout (e.g. when user is animating length parameter). */
  highlightLength?: boolean;
  /** Highlight compass dial (e.g. when user is animating rotation parameter). */
  highlightAngle?: boolean;
  /** Whether the card is active/revealed. Default: true. */
  active?: boolean;
  palette?: MotionPalette;
}

/**
 * Compact parameter inspection card pairing a live length bar
 * with a live rotating circular angle compass dial.
 */
export const AngleCompassCard: React.FC<AngleCompassCardProps> = ({
  title,
  badge,
  length,
  maxLength = 1,
  angleRad,
  accentColor = DARK_SCIENCE_PALETTE.accentCyan,
  highlightLength = false,
  highlightAngle = false,
  active = true,
  palette = DARK_SCIENCE_PALETTE,
}) => {
  const deg = Math.round(((-angleRad * 180) / Math.PI) % 360);
  const dialX = 18 + Math.cos(angleRad) * 12;
  const dialY = 18 - Math.sin(angleRad) * 12;
  const pct = Math.max(4, Math.min(100, (length / Math.max(1e-6, maxLength)) * 100));

  return (
    <div
      style={{
        borderRadius: 12,
        backgroundColor: 'rgba(15, 23, 46, 0.82)',
        border: `1px solid ${active ? 'rgba(148, 163, 184, 0.24)' : 'rgba(148, 163, 184, 0.08)'}`,
        padding: '8px 12px',
        opacity: active ? 1 : 0.28,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span
          style={{
            fontFamily: MOTION_FONTS.mono,
            fontSize: 17,
            fontWeight: 800,
            color: accentColor,
          }}
        >
          {title}
        </span>
        {badge && (
          <span
            style={{
              fontSize: 12,
              padding: '1px 7px',
              borderRadius: 999,
              backgroundColor: 'rgba(148, 163, 184, 0.14)',
              color: palette.textSecondary,
              fontWeight: 600,
            }}
          >
            {badge}
          </span>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 12,
              fontFamily: MOTION_FONTS.mono,
              color: highlightLength ? palette.accentCyan : palette.textSecondary,
              fontWeight: highlightLength ? 700 : 500,
              marginBottom: 4,
            }}
          >
            长 {length.toFixed(2)}
          </div>
          <div
            style={{
              height: 6,
              borderRadius: 4,
              backgroundColor: 'rgba(148, 163, 184, 0.16)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: '100%',
                borderRadius: 4,
                backgroundColor: accentColor,
              }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <svg width={36} height={36} viewBox="0 0 36 36">
            <circle
              cx={18}
              cy={18}
              r={14}
              fill="rgba(5, 8, 20, 0.65)"
              stroke={highlightAngle ? palette.accentViolet : 'rgba(148, 163, 184, 0.3)'}
              strokeWidth={1.3}
            />
            <line
              x1={18}
              y1={18}
              x2={dialX}
              y2={dialY}
              stroke={accentColor}
              strokeWidth={2.4}
              strokeLinecap="round"
            />
            <circle cx={18} cy={18} r={2.4} fill={palette.accentGold} />
          </svg>
          <span
            style={{
              fontSize: 11,
              fontFamily: MOTION_FONTS.mono,
              color: highlightAngle ? palette.accentViolet : palette.textMuted,
              marginTop: -2,
            }}
          >
            {deg}°
          </span>
        </div>
      </div>
    </div>
  );
};
