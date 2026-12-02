import React, { useId } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { DARK_SCIENCE_PALETTE, MOTION_FONTS, type MotionPalette } from '../tokens';

export interface DriftingGridStageProps {
  /** Optional chapter index label shown in top-left pill (e.g. "01"). */
  chapterNumber?: string;
  /** Optional chapter title shown beside chapterNumber. */
  chapterTitle?: string;
  /** Optional 0..1 global video progress bar along the bottom edge. */
  globalProgress?: number;
  /** Grid cell size in pixels. Default: 64. */
  gridSize?: number;
  /** Drift speed [dx, dy] per frame. Default: [0.25, 0.12]. */
  driftSpeed?: [number, number];
  /** Color palette override. Defaults to DARK_SCIENCE_PALETTE. */
  palette?: MotionPalette;
  children: React.ReactNode;
}

/**
 * Full-bleed motion graphics stage with atmospheric radial lighting,
 * drifting SVG coordinate grid, optional chapter badge, and global progress bar.
 */
export const DriftingGridStage: React.FC<DriftingGridStageProps> = ({
  chapterNumber,
  chapterTitle,
  globalProgress,
  gridSize = 64,
  driftSpeed = [0.25, 0.12],
  palette = DARK_SCIENCE_PALETTE,
  children,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const patternId = useId();

  const driftX = (frame * driftSpeed[0]) % gridSize;
  const driftY = (frame * driftSpeed[1]) % gridSize;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.bgDeep,
        backgroundImage:
          'radial-gradient(circle at 22% 24%, rgba(56, 189, 248, 0.10), transparent 45%), radial-gradient(circle at 78% 72%, rgba(167, 139, 250, 0.11), transparent 48%), radial-gradient(circle at 50% 50%, rgba(251, 191, 36, 0.04), transparent 60%)',
        fontFamily: MOTION_FONTS.sans,
        color: palette.textPrimary,
        overflow: 'hidden',
      }}
    >
      {/* Subtle drifting mathematical grid */}
      <svg
        width={width}
        height={height}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.7,
        }}
      >
        <defs>
          <pattern
            id={patternId}
            width={gridSize}
            height={gridSize}
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${driftX}, ${driftY})`}
          >
            <path
              d={`M ${gridSize} 0 L 0 0 0 ${gridSize}`}
              fill="none"
              stroke={palette.gridLine}
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width={width} height={height} fill={`url(#${patternId})`} />
      </svg>

      {/* Top-left chapter badge */}
      {chapterNumber && chapterTitle && (
        <div
          style={{
            position: 'absolute',
            top: 40,
            left: 64,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '10px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(15, 23, 46, 0.72)',
            border: `1px solid ${palette.borderSubtle}`,
            backdropFilter: 'blur(8px)',
            zIndex: 20,
          }}
        >
          <span
            style={{
              fontFamily: MOTION_FONTS.mono,
              fontSize: 18,
              fontWeight: 700,
              color: palette.accentGold,
              letterSpacing: 1.5,
            }}
          >
            {chapterNumber}
          </span>
          <span
            style={{
              width: 1,
              height: 16,
              backgroundColor: palette.borderBright,
            }}
          />
          <span
            style={{
              fontSize: 20,
              fontWeight: 500,
              color: palette.textSecondary,
              letterSpacing: 0.5,
            }}
          >
            {chapterTitle}
          </span>
        </div>
      )}

      {/* Scene content */}
      <AbsoluteFill>{children}</AbsoluteFill>

      {/* Bottom progress bar */}
      {typeof globalProgress === 'number' && (
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 5,
            backgroundColor: 'rgba(148, 163, 184, 0.14)',
            zIndex: 30,
          }}
        >
          <div
            style={{
              width: `${Math.max(0, Math.min(1, globalProgress)) * 100}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${palette.accentCyan}, ${palette.accentViolet}, ${palette.accentGold})`,
              boxShadow: `0 0 14px ${palette.accentGoldGlow}`,
            }}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};
