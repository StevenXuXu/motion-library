import React from 'react';
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  DARK_SCIENCE_PALETTE,
  MOTION_FONTS,
  SPRING_PRESETS,
  type MotionPalette,
} from '../tokens';

export interface CountUpMetricCardProps {
  /** Target numeric value to count up to from 0. */
  targetValue: number;
  /** Custom value formatter (e.g. v => `${Math.round(v)} 万亿`). */
  formatValue?: (value: number) => string;
  /** Short headline below the metric number. */
  title: string;
  /** Supporting description text. */
  description: string;
  /** Accent color for the headline number. */
  accentColor?: string;
  /** Local frame when the card enters and starts counting up. Default: 0. */
  startFrame?: number;
  /** Duration in frames of the count-up interpolation. Default: 42. */
  countDurationFrames?: number;
  palette?: MotionPalette;
  style?: React.CSSProperties;
}

/**
 * Animated summary/KPI card with spring slide-up entrance and cubic count-up metric.
 */
export const CountUpMetricCard: React.FC<CountUpMetricCardProps> = ({
  targetValue,
  formatValue = (v) => Math.round(v).toLocaleString('en-US'),
  title,
  description,
  accentColor = DARK_SCIENCE_PALETTE.accentGold,
  startFrame = 0,
  countDurationFrames = 42,
  palette = DARK_SCIENCE_PALETTE,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({
    frame: frame - startFrame,
    fps,
    config: SPRING_PRESETS.smooth,
  });

  const currentVal = interpolate(
    frame,
    [startFrame, startFrame + countDurationFrames],
    [0, targetValue],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    },
  );

  return (
    <div
      style={{
        opacity: cardIn,
        transform: `translateY(${(1 - cardIn) * 28}px)`,
        padding: '34px 36px',
        borderRadius: 24,
        backgroundColor: palette.bgCard,
        border: `1px solid ${palette.borderSubtle}`,
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.35)',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        ...style,
      }}
    >
      <div
        style={{
          fontFamily: MOTION_FONTS.mono,
          fontSize: 54,
          fontWeight: 800,
          color: accentColor,
          lineHeight: 1.1,
        }}
      >
        {formatValue(currentVal)}
      </div>
      <div
        style={{
          fontSize: 26,
          fontWeight: 700,
          color: palette.textPrimary,
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontSize: 21,
          color: palette.textSecondary,
          lineHeight: 1.6,
          marginTop: 4,
        }}
      >
        {description}
      </div>
    </div>
  );
};
