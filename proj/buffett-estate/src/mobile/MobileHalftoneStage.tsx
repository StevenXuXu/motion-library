import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from '@vibe-motion/motion-library';
import { EDITORIAL_FONTS, HALFTONE_THEME } from '../theme';

export interface MobileHalftoneStageProps {
  /** Chapter label shown in the mobile broadsheet header */
  chapter: string;
  /** Scene index label, e.g. "01 / 06" */
  indexLabel: string;
  /** Verified primary source citation printed right below the masthead */
  sourceCitation: string;
  /** Local duration of the current scene */
  durationInFrames?: number;
  /** Global start frame of this scene for continuous progress bar */
  globalStartFrame?: number;
  /** Total video duration in frames */
  totalDurationFrames?: number;
  children: React.ReactNode;
}

/**
 * Native 9:16 (1080x1920) vertical monochrome 45-degree halftone broadsheet stage
 * designed for crisp mobile phone readability and zero visual clutter.
 */
export const MobileHalftoneStage: React.FC<MobileHalftoneStageProps> = ({
  chapter,
  indexLabel,
  sourceCitation,
  globalStartFrame = 0,
  totalDurationFrames = 2547,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const globalFrame = globalStartFrame + frame;
  const globalProgress = Math.max(
    0,
    Math.min(1, globalFrame / Math.max(1, totalDurationFrames)),
  );

  const headerEnter = spring({
    frame,
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const dotShift = (frame * 0.18) % 24;
  const grainOpacity = 0.055 + 0.01 * Math.sin(frame * 0.7);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: HALFTONE_THEME.paper,
        color: HALFTONE_THEME.ink,
        fontFamily: EDITORIAL_FONTS.sans,
        overflow: 'hidden',
      }}
    >
      {/* Background SVG Layer: 45-degree halftone dot screen + vertical broadsheet double frame */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
        }}
      >
        <defs>
          <pattern
            id="mobile-halftone-fine"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
            patternTransform={`rotate(45) translate(${dotShift}, ${dotShift * 0.5})`}
          >
            <circle cx="6" cy="6" r="1.7" fill={HALFTONE_THEME.ink} opacity="0.11" />
          </pattern>

          <pattern
            id="mobile-halftone-bold"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <circle cx="5" cy="5" r="2.3" fill={HALFTONE_THEME.ink} opacity="0.16" />
          </pattern>

          <radialGradient id="mobile-paper-vignette" cx="50%" cy="46%" r="68%">
            <stop offset="56%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
          </radialGradient>

          <linearGradient id="mobile-top-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <mask id="mobile-edge-mask">
            <rect width="1080" height="1920" fill="black" />
            <rect width="1080" height="190" fill="url(#mobile-top-fade)" />
            <rect x="0" y="1740" width="1080" height="180" fill="white" opacity="0.45" />
          </mask>
        </defs>

        <rect width="1080" height="1920" fill="url(#mobile-halftone-fine)" opacity="0.44" />
        <rect
          width="1080"
          height="1920"
          fill="url(#mobile-halftone-bold)"
          mask="url(#mobile-edge-mask)"
          opacity="0.52"
        />
        <rect
          width="1080"
          height="1920"
          fill="url(#mobile-paper-vignette)"
          opacity={grainOpacity * 7}
        />

        {/* Editorial double-rule page frame */}
        <rect
          x="24"
          y="26"
          width="1032"
          height="1868"
          fill="none"
          stroke={HALFTONE_THEME.ink}
          strokeWidth="3.5"
        />
        <rect
          x="33"
          y="35"
          width="1014"
          height="1850"
          fill="none"
          stroke={HALFTONE_THEME.ink}
          strokeWidth="1.2"
          opacity="0.65"
        />

        {/* Corner print registration crosshairs */}
        {[
          [13, 14],
          [1067, 14],
          [13, 1906],
          [1067, 1906],
        ].map(([cx, cy], idx) => (
          <g key={idx} opacity="0.45" stroke={HALFTONE_THEME.ink} strokeWidth="1.2">
            <line x1={cx - 7} y1={cy} x2={cx + 7} y2={cy} />
            <line x1={cx} y1={cy - 7} x2={cx} y2={cy + 7} />
            <circle cx={cx} cy={cy} r="3" fill="none" />
          </g>
        ))}
      </svg>

      {/* Top Mobile Broadsheet Masthead (2 crisp phone-legible rows) */}
      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 52,
          right: 52,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          borderBottom: `3px solid ${HALFTONE_THEME.ink}`,
          paddingBottom: 14,
          opacity: interpolate(headerEnter, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(headerEnter, [0, 1], [-10, 0])}px)`,
          zIndex: 20,
        }}
      >
        {/* Row 1: Chapter Index + Chapter Title + Dispatch Tag */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                backgroundColor: HALFTONE_THEME.ink,
                color: HALFTONE_THEME.paperBright,
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: 2,
                padding: '6px 14px',
              }}
            >
              {indexLabel}
            </div>
            <div
              style={{
                fontFamily: EDITORIAL_FONTS.serif,
                fontSize: 30,
                fontWeight: 900,
                letterSpacing: 1,
                color: HALFTONE_THEME.ink,
              }}
            >
              {chapter}
            </div>
          </div>

          <div
            style={{
              fontFamily: EDITORIAL_FONTS.mono,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: 1.8,
              color: HALFTONE_THEME.inkSoft,
            }}
          >
            BUFFETT 1930–2026
          </div>
        </div>

        {/* Row 2: Full-width Verified Source Citation (Never Truncated) */}
        <div
          style={{
            fontFamily: EDITORIAL_FONTS.sans,
            fontSize: 20,
            fontWeight: 600,
            color: HALFTONE_THEME.inkMuted,
            lineHeight: 1.25,
          }}
        >
          权威信源：{sourceCitation}
        </div>
      </div>

      {/* Main Content Safe Area (no zIndex isolation so multiply-blended ink prints fuse directly into paper) */}
      <div
        style={{
          position: 'absolute',
          top: 170,
          left: 52,
          right: 52,
          bottom: 266,
        }}
      >
        {children}
      </div>

      {/* Bottom Global Progress Bar */}
      <div
        style={{
          position: 'absolute',
          left: 33,
          right: 33,
          bottom: 35,
          height: 8,
          backgroundColor: 'rgba(12, 12, 12, 0.14)',
          zIndex: 25,
        }}
      >
        <div
          style={{
            width: `${globalProgress * 100}%`,
            height: '100%',
            backgroundColor: HALFTONE_THEME.ink,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
