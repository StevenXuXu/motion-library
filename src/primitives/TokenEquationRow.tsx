import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  DARK_SCIENCE_PALETTE,
  MOTION_FONTS,
  SPRING_PRESETS,
  type MotionPalette,
} from '../tokens';

export interface TokenEquationRowProps {
  /** Left-hand result chip (e.g. 12, "Total"). */
  result: string | number;
  /** Building-block tokens on the right-hand side (e.g. [2, 2, 3]). */
  tokens: Array<string | number>;
  /** Operator shown between right-hand tokens. Default: "×". */
  operator?: string;
  /** Local frame when the row enters. Default: 0. */
  startFrame?: number;
  /** Stagger in frames between consecutive building-block tokens. Default: 7. */
  tokenStaggerFrames?: number;
  palette?: MotionPalette;
}

/**
 * Animated composition/factorization row where building-block tokens snap in
 * sequentially with a spring drop-and-scale motion.
 */
export const TokenEquationRow: React.FC<TokenEquationRowProps> = ({
  result,
  tokens,
  operator = '×',
  startFrame = 0,
  tokenStaggerFrames = 7,
  palette = DARK_SCIENCE_PALETTE,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rowIn = spring({
    frame: frame - startFrame,
    fps,
    config: SPRING_PRESETS.snappy,
  });

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        opacity: rowIn,
        transform: `translateX(${(1 - rowIn) * -18}px)`,
      }}
    >
      <div
        style={{
          minWidth: 78,
          height: 54,
          padding: '0 14px',
          borderRadius: 12,
          backgroundColor: 'rgba(148, 163, 184, 0.14)',
          border: `1px solid ${palette.borderBright}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: MOTION_FONTS.mono,
          fontSize: 28,
          fontWeight: 700,
          color: palette.textPrimary,
        }}
      >
        {result}
      </div>
      <span style={{ fontSize: 28, color: palette.textMuted }}>=</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {tokens.map((tok, idx) => {
          const blockSnap = spring({
            frame: frame - (startFrame + 6 + idx * tokenStaggerFrames),
            fps,
            config: SPRING_PRESETS.snappy,
          });
          return (
            <React.Fragment key={`${result}-${idx}`}>
              {idx > 0 && (
                <span
                  style={{
                    fontSize: 24,
                    color: palette.textMuted,
                    opacity: blockSnap,
                  }}
                >
                  {operator}
                </span>
              )}
              <div
                style={{
                  minWidth: 58,
                  height: 54,
                  padding: '0 12px',
                  borderRadius: 12,
                  background: `linear-gradient(135deg, ${palette.accentCyan}, #7DD3FC)`,
                  color: '#04121F',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: MOTION_FONTS.mono,
                  fontSize: 26,
                  fontWeight: 800,
                  boxShadow: `0 0 14px ${palette.accentCyanGlow}`,
                  opacity: blockSnap,
                  transform: `scale(${0.7 + 0.3 * blockSnap}) translateY(${(1 - blockSnap) * -12}px)`,
                }}
              >
                {tok}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
