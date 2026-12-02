import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  DARK_SCIENCE_PALETTE,
  MOTION_FONTS,
  SPRING_PRESETS,
  type MotionPalette,
} from '../tokens';

export interface GridCellItem {
  id: string | number;
  label: string | number;
  highlighted: boolean;
}

export interface StaggeredGridHighlightProps {
  items: GridCellItem[];
  /** Number of columns in the CSS grid. Default: 15. */
  columns?: number;
  /** Frame when cells start popping in. Default: 10. */
  popStartFrame?: number;
  /** Per-cell stagger delay in frames. Default: 1.4. */
  staggerFrames?: number;
  /** Frame window [start, end] during which non-highlighted cells dim and highlighted cells glow. Default: [20, 75]. */
  highlightFrames?: [number, number];
  /** Height of each cell in pixels. Default: 74. */
  cellHeight?: number;
  palette?: MotionPalette;
}

/**
 * Animated N-column grid that pops in with staggered springs, then illuminates
 * matching cells while dimming the rest (ideal for sieves, matrices, and filtering demos).
 */
export const StaggeredGridHighlight: React.FC<StaggeredGridHighlightProps> = ({
  items,
  columns = 15,
  popStartFrame = 10,
  staggerFrames = 1.4,
  highlightFrames = [20, 75],
  cellHeight = 74,
  palette = DARK_SCIENCE_PALETTE,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const highlightProgress = interpolate(frame, highlightFrames, [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: 14,
      }}
    >
      {items.map((item, idx) => {
        const pop = spring({
          frame: frame - (popStartFrame + idx * staggerFrames),
          fps,
          config: SPRING_PRESETS.snappy,
        });
        const dimmed = item.highlighted ? 1 : 1 - highlightProgress * 0.72;
        const scale = item.highlighted
          ? 0.86 + 0.14 * pop * (1 + highlightProgress * 0.05)
          : 0.92;

        return (
          <div
            key={item.id}
            style={{
              height: cellHeight,
              borderRadius: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: MOTION_FONTS.mono,
              fontSize: 28,
              fontWeight: item.highlighted ? 800 : 500,
              color: item.highlighted ? '#04121F' : palette.textSecondary,
              background: item.highlighted
                ? `linear-gradient(135deg, ${palette.accentCyan}, #7DD3FC)`
                : 'rgba(30, 41, 59, 0.55)',
              border: item.highlighted
                ? '1px solid #BAE6FD'
                : '1px solid rgba(148, 163, 184, 0.12)',
              boxShadow:
                item.highlighted && highlightProgress > 0.3
                  ? `0 0 22px ${palette.accentCyanGlow}`
                  : 'none',
              opacity: pop * dimmed,
              transform: `scale(${scale})`,
            }}
          >
            {item.label}
          </div>
        );
      })}
    </div>
  );
};
