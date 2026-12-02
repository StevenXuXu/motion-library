import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { DARK_SCIENCE_PALETTE, MOTION_FONTS } from '../tokens';

export interface ScrollingTokenRibbonProps {
  /** Sequence of numbers or labels rendered as styled chips. */
  items: Array<string | number>;
  /** Total horizontal shift in pixels over `durationInFrames`. Negative scrolls left. Default: -220. */
  shiftPx?: number;
  /** Duration in frames over which `shiftPx` is interpolated. Default: 360. */
  durationInFrames?: number;
  /** Initial X offset in pixels. Default: 80. */
  startOffsetX?: number;
  /** Frame window for fade-in [start, end]. Default: [20, 50]. */
  fadeInFrames?: [number, number];
  /** Accent color for text & border. Default: cyan. */
  accentColor?: string;
  /** Chip font size in px. Default: 24. */
  fontSize?: number;
  style?: React.CSSProperties;
}

/**
 * Horizontally scrolling token/chip ribbon with soft left/right edge fade masks.
 * Great for prime sequences, keyword tickers, timelines, and metric strips.
 */
export const ScrollingTokenRibbon: React.FC<ScrollingTokenRibbonProps> = ({
  items,
  shiftPx = -220,
  durationInFrames = 360,
  startOffsetX = 80,
  fadeInFrames = [20, 50],
  accentColor = DARK_SCIENCE_PALETTE.accentCyan,
  fontSize = 24,
  style,
}) => {
  const frame = useCurrentFrame();
  const shift = interpolate(frame, [0, durationInFrames], [0, shiftPx]);
  const opacity = interpolate(frame, fadeInFrames, [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        maskImage:
          'linear-gradient(90deg, transparent, black 12%, black 88%, transparent)',
        WebkitMaskImage:
          'linear-gradient(90deg, transparent, black 12%, black 88%, transparent)',
        ...style,
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: 18,
          transform: `translateX(${startOffsetX + shift}px)`,
          opacity,
        }}
      >
        {items.map((item, idx) => (
          <div
            key={`${item}-${idx}`}
            style={{
              padding: '10px 22px',
              borderRadius: 12,
              backgroundColor: 'rgba(56, 189, 248, 0.12)',
              border: `1px solid ${accentColor}55`,
              fontFamily: MOTION_FONTS.mono,
              fontSize,
              fontWeight: 700,
              color: accentColor,
              flexShrink: 0,
            }}
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
};
