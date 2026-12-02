import React from 'react';
import { useCurrentFrame } from 'remotion';
import { DARK_SCIENCE_PALETTE, type MotionPalette } from '../tokens';

export interface HarmonicSpectrumBarsProps {
  /** Total number of channels / harmonic bars. */
  totalBars: number;
  /** Continuous count of currently active bars (e.g. 0..totalBars). */
  activeCount: number;
  /** Optional index of a single highlighted channel (e.g. currently added harmonic). */
  highlightIndex?: number;
  /** Container height in pixels. Default: 92. */
  height?: number;
  /** Gap between bars in pixels. Default: 5. */
  gap?: number;
  palette?: MotionPalette;
}

/**
 * Multi-channel harmonic/equalizer bar array where active channels gently breathe
 * with deterministic frame-based sine modulation and progressive activation.
 */
export const HarmonicSpectrumBars: React.FC<HarmonicSpectrumBarsProps> = ({
  totalBars,
  activeCount,
  highlightIndex,
  height = 92,
  gap = 5,
  palette = DARK_SCIENCE_PALETTE,
}) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        height,
        display: 'flex',
        alignItems: 'flex-end',
        gap,
      }}
    >
      {Array.from({ length: totalBars }, (_, idx) => {
        const active = idx + 1 <= activeCount;
        const isCurrent = highlightIndex === idx;
        const partial = active ? 1 : Math.max(0, Math.min(1, activeCount - idx));
        const barH =
          22 +
          (1 - idx / (totalBars + 8)) *
            (height - 28) *
            (0.76 + 0.24 * Math.sin(frame * 0.14 + idx * 0.8));

        return (
          <div
            key={idx}
            style={{
              flex: 1,
              height: active ? barH : 10 + partial * 24,
              borderRadius: 4,
              background: isCurrent
                ? palette.accentGold
                : active
                  ? `linear-gradient(180deg, ${palette.accentGold}, ${palette.accentGreen})`
                  : 'rgba(148, 163, 184, 0.18)',
              boxShadow: isCurrent
                ? `0 0 14px ${palette.accentGoldGlow}`
                : active
                  ? `0 0 8px ${palette.accentGreenGlow}`
                  : 'none',
            }}
          />
        );
      })}
    </div>
  );
};
