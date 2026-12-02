import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { CaptionItem } from '@vibe-motion/motion-library';
import { EDITORIAL_FONTS, HALFTONE_THEME } from '../theme';

export interface EditorialSubtitleOverlayProps {
  captions: CaptionItem[];
  bottomOffset?: number;
  fontSize?: number;
}

/**
 * High-contrast monochrome newsprint subtitle strip matching the halftone zine aesthetic.
 * Solid carbon-ink block with stark white typography and an inline reading hairline.
 */
export const EditorialSubtitleOverlay: React.FC<EditorialSubtitleOverlayProps> = ({
  captions,
  bottomOffset = 48,
  fontSize = 31,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const active = captions.find(
    (c) => currentMs >= c.startMs - 40 && currentMs <= c.endMs + 100,
  );

  if (!active) return null;

  const durationMs = Math.max(1, active.endMs - active.startMs);
  const progress = Math.max(
    0,
    Math.min(1, (currentMs - active.startMs) / durationMs),
  );

  const fadeIn = interpolate(
    currentMs,
    [active.startMs - 40, active.startMs + 130],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );
  const fadeOut = interpolate(
    currentMs,
    [active.endMs - 80, active.endMs + 100],
    [1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );

  const opacity = Math.min(fadeIn, fadeOut);
  const translateY = (1 - fadeIn) * 8;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: bottomOffset,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      <div
        style={{
          position: 'relative',
          maxWidth: 1560,
          padding: '13px 34px 16px',
          backgroundColor: HALFTONE_THEME.ink,
          border: `2px solid ${HALFTONE_THEME.ink}`,
          boxShadow: `6px 6px 0px rgba(12, 12, 12, 0.25)`,
          opacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        <div
          style={{
            fontFamily: EDITORIAL_FONTS.sans,
            fontSize,
            fontWeight: 600,
            color: HALFTONE_THEME.paperBright,
            letterSpacing: 1.1,
            lineHeight: 1.32,
            textAlign: 'center',
          }}
        >
          {active.text}
        </div>
        {/* Crisp white reading-progress hairline */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            bottom: 0,
            height: 3,
            width: `${progress * 100}%`,
            backgroundColor: HALFTONE_THEME.paperBright,
            opacity: 0.9,
          }}
        />
      </div>
    </div>
  );
};
