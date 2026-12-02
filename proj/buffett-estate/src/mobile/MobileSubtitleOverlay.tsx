import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import type { CaptionItem } from '@vibe-motion/motion-library';
import { EDITORIAL_FONTS, HALFTONE_THEME } from '../theme';

export interface MobileSubtitleOverlayProps {
  captions: CaptionItem[];
  bottomOffset?: number;
  fontSize?: number;
}

/**
 * Extra-large high-contrast monochrome subtitle strip engineered for
 * effortless readability on 9:16 smartphone screens.
 */
export const MobileSubtitleOverlay: React.FC<MobileSubtitleOverlayProps> = ({
  captions,
  bottomOffset = 64,
  fontSize = 39,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const active = captions.find(
    (c) => currentMs >= c.startMs - 40 && currentMs <= c.endMs + 90,
  );

  if (!active) return null;

  const durationMs = Math.max(1, active.endMs - active.startMs);
  const progress = Math.max(
    0,
    Math.min(1, (currentMs - active.startMs) / durationMs),
  );

  const fadeIn = interpolate(
    currentMs,
    [active.startMs - 40, active.startMs + 110],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );
  const fadeOut = interpolate(
    currentMs,
    [active.endMs - 70, active.endMs + 90],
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
        left: 44,
        right: 44,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          padding: '20px 28px 24px',
          backgroundColor: HALFTONE_THEME.ink,
          border: `3px solid ${HALFTONE_THEME.ink}`,
          boxShadow: `8px 8px 0px rgba(12, 12, 12, 0.28)`,
          opacity,
          transform: `translateY(${translateY}px)`,
        }}
      >
        <div
          style={{
            fontFamily: EDITORIAL_FONTS.sans,
            fontSize,
            fontWeight: 700,
            color: HALFTONE_THEME.paperBright,
            letterSpacing: 0.8,
            lineHeight: 1.35,
            textAlign: 'center',
            textWrap: 'balance',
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
            height: 5,
            width: `${progress * 100}%`,
            backgroundColor: HALFTONE_THEME.paperBright,
            opacity: 0.92,
          }}
        />
      </div>
    </div>
  );
};
