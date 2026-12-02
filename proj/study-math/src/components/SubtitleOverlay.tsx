import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';

export interface CaptionItem {
  text: string;
  startMs: number;
  endMs: number;
  timestampMs: number | null;
  confidence: number | null;
}

interface SubtitleOverlayProps {
  captions: CaptionItem[];
}

export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  // Find active caption (allow 120ms gentle tail hold so transitions feel smooth)
  const active = captions.find(
    (c) => currentMs >= c.startMs - 40 && currentMs <= c.endMs + 100,
  );

  if (!active) return null;

  const durationMs = Math.max(1, active.endMs - active.startMs);
  const progress = Math.max(0, Math.min(1, (currentMs - active.startMs) / durationMs));

  const fadeIn = interpolate(currentMs, [active.startMs - 40, active.startMs + 140], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(currentMs, [active.endMs - 80, active.endMs + 100], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(fadeIn, fadeOut);
  const translateY = (1 - fadeIn) * 8;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 24,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <div
        style={{
          position: 'relative',
          maxWidth: 1520,
          padding: '15px 38px 18px',
          borderRadius: 18,
          backgroundColor: 'rgba(5, 8, 20, 0.88)',
          border: `1px solid rgba(251, 191, 36, 0.28)`,
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.55)',
          opacity,
          transform: `translateY(${translateY}px)`,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            fontFamily: FONTS.sans,
            fontSize: 33,
            fontWeight: 600,
            color: COLORS.textPrimary,
            letterSpacing: 1,
            lineHeight: 1.3,
            textAlign: 'center',
            textShadow: '0 2px 8px rgba(0, 0, 0, 0.65)',
          }}
        >
          {active.text}
        </div>
        {/* Subtle synchronized reading progress hairline */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            height: 3,
            width: `${progress * 100}%`,
            background: `linear-gradient(90deg, ${COLORS.primeCyan}, ${COLORS.criticalGold})`,
            opacity: 0.85,
          }}
        />
      </div>
    </div>
  );
};
