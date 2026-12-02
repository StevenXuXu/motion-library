import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  DARK_SCIENCE_PALETTE,
  MOTION_FONTS,
  SPRING_PRESETS,
  type MotionPalette,
} from '../tokens';

export interface AnimatedBarItem {
  label: string;
  value: number;
  valueText?: string;
}

export interface AnimatedBarChartProps {
  items: AnimatedBarItem[];
  /** Explicit max value for scaling bar height; defaults to max(items.value). */
  maxValue?: number;
  /** Max pixel height of the tallest bar. Default: 145. */
  maxBarHeight?: number;
  /** Container height in pixels. Default: 210. */
  height?: number;
  /** Local frame when bars start rising. Default: 0. */
  startFrame?: number;
  /** Stagger in frames between consecutive bars. Default: 6. */
  staggerFrames?: number;
  accentColor?: string;
  palette?: MotionPalette;
}

/**
 * Staggered spring-rising vertical bar chart with value callouts and category labels.
 */
export const AnimatedBarChart: React.FC<AnimatedBarChartProps> = ({
  items,
  maxValue,
  maxBarHeight = 145,
  height = 210,
  startFrame = 0,
  staggerFrames = 6,
  accentColor = DARK_SCIENCE_PALETTE.accentGold,
  palette = DARK_SCIENCE_PALETTE,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const peak =
    maxValue ?? Math.max(1, ...items.map((item) => Math.abs(item.value)));

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        height,
        padding: '10px 4px 0',
        gap: 10,
      }}
    >
      {items.map((item, idx) => {
        const barGrow = spring({
          frame: frame - (startFrame + idx * staggerFrames),
          fps,
          config: SPRING_PRESETS.snappy,
        });
        const barH = (item.value / peak) * maxBarHeight * barGrow;

        return (
          <div
            key={`${item.label}-${idx}`}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span
              style={{
                fontFamily: MOTION_FONTS.mono,
                fontSize: 18,
                fontWeight: 700,
                color: accentColor,
                opacity: barGrow,
              }}
            >
              {item.valueText ?? `${item.value}`}
            </span>
            <div
              style={{
                width: '100%',
                height: Math.max(8, barH),
                borderRadius: 9,
                background: `linear-gradient(180deg, ${accentColor}, ${accentColor}52)`,
                boxShadow: `0 0 14px ${accentColor}4d`,
              }}
            />
            <span
              style={{
                fontFamily: MOTION_FONTS.mono,
                fontSize: 13,
                color: palette.textSecondary,
                whiteSpace: 'nowrap',
              }}
            >
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};
