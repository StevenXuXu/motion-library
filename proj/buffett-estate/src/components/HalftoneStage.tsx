import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from '@vibe-motion/motion-library';
import { EDITORIAL_FONTS, HALFTONE_THEME } from '../theme';

export interface HalftoneStageProps {
  /** Chapter label shown in the top broadsheet header */
  chapter: string;
  /** Scene index label, e.g. "01 / 06" */
  indexLabel: string;
  /** Verified primary source citation printed in the top-right/footer margin */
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
 * Monochrome 45-degree halftone broadsheet stage modeled directly on
 * vintage photocopied newspaper / zine print aesthetics.
 */
export const HalftoneStage: React.FC<HalftoneStageProps> = ({
  chapter,
  indexLabel,
  sourceCitation,
  globalStartFrame = 0,
  totalDurationFrames = 3600,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const globalFrame = globalStartFrame + frame;
  const globalProgress = Math.max(0, Math.min(1, globalFrame / Math.max(1, totalDurationFrames)));

  const headerEnter = spring({
    frame,
    fps,
    config: SPRING_PRESETS.smooth,
  });

  // Gentle organic drift for the 45-degree halftone dot margin backdrop
  const dotShift = (frame * 0.18) % 24;

  // Subtle print-press flicker (tiny, tactile, never distracting)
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
      {/* Background SVG Layer: 45-degree halftone edge shading + subtle paper texture */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
        }}
      >
        <defs>
          {/* Coarse 45-degree rotated halftone dot screen */}
          <pattern
            id="stage-halftone-fine"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
            patternTransform={`rotate(45) translate(${dotShift}, ${dotShift * 0.5})`}
          >
            <circle cx="6" cy="6" r="1.65" fill={HALFTONE_THEME.ink} opacity="0.11" />
          </pattern>

          <pattern
            id="stage-halftone-bold"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <circle cx="5" cy="5" r="2.3" fill={HALFTONE_THEME.ink} opacity="0.16" />
          </pattern>

          <radialGradient id="paper-vignette" cx="50%" cy="46%" r="65%">
            <stop offset="55%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.13" />
          </radialGradient>

          <linearGradient id="top-halftone-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <mask id="edge-dot-mask">
            <rect width="1920" height="1080" fill="black" />
            <rect width="1920" height="140" fill="url(#top-halftone-fade)" />
            <rect x="0" y="940" width="1920" height="140" fill="white" opacity="0.45" />
          </mask>
        </defs>

        {/* Subtle full-page fine halftone dot mist */}
        <rect width="1920" height="1080" fill="url(#stage-halftone-fine)" opacity="0.42" />

        {/* Heavier halftone stippling along top/bottom newsprint folds */}
        <rect
          width="1920"
          height="1080"
          fill="url(#stage-halftone-bold)"
          mask="url(#edge-dot-mask)"
          opacity="0.55"
        />

        {/* Soft newsprint edge vignette */}
        <rect width="1920" height="1080" fill="url(#paper-vignette)" opacity={grainOpacity * 7} />

        {/* Editorial double-rule page frame */}
        <rect
          x="36"
          y="28"
          width="1848"
          height="1024"
          fill="none"
          stroke={HALFTONE_THEME.ink}
          strokeWidth="3"
        />
        <rect
          x="44"
          y="36"
          width="1832"
          height="1008"
          fill="none"
          stroke={HALFTONE_THEME.ink}
          strokeWidth="1"
          opacity="0.65"
        />

        {/* Print registration crosshairs in corners */}
        {[
          [20, 20],
          [1900, 20],
          [20, 1060],
          [1900, 1060],
        ].map(([cx, cy], idx) => (
          <g key={idx} opacity="0.45" stroke={HALFTONE_THEME.ink} strokeWidth="1.2">
            <line x1={cx - 8} y1={cy} x2={cx + 8} y2={cy} />
            <line x1={cx} y1={cy - 8} x2={cx} y2={cy + 8} />
            <circle cx={cx} cy={cy} r="3.5" fill="none" />
          </g>
        ))}
      </svg>

      {/* Top Editorial Broadsheet Masthead Bar */}
      <div
        style={{
          position: 'absolute',
          top: 44,
          left: 62,
          right: 62,
          height: 54,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `2.5px solid ${HALFTONE_THEME.ink}`,
          paddingBottom: 10,
          opacity: interpolate(headerEnter, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(headerEnter, [0, 1], [-10, 0])}px)`,
          zIndex: 20,
        }}
      >
        {/* Left: Publication Dispatch Name + Chapter Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              backgroundColor: HALFTONE_THEME.ink,
              color: HALFTONE_THEME.paperBright,
              fontFamily: EDITORIAL_FONTS.mono,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: 2,
              padding: '5px 12px',
            }}
          >
            {indexLabel}
          </div>
          <div
            style={{
              fontFamily: EDITORIAL_FONTS.serif,
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: 1.5,
              color: HALFTONE_THEME.ink,
            }}
          >
            {chapter}
          </div>
        </div>

        {/* Center: Archival Dispatch Title */}
        <div
          style={{
            fontFamily: EDITORIAL_FONTS.mono,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: 2.6,
            color: HALFTONE_THEME.inkSoft,
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}
        >
          OMAHA SPECIAL REPORT · BUFFETT (1930–2026)
        </div>

        {/* Right: Verified Source Tag */}
        <div
          style={{
            fontFamily: EDITORIAL_FONTS.sans,
            fontSize: 14,
            fontWeight: 600,
            color: HALFTONE_THEME.inkMuted,
            borderLeft: `1.5px solid ${HALFTONE_THEME.ink}`,
            paddingLeft: 14,
            whiteSpace: 'nowrap',
          }}
        >
          信源：{sourceCitation}
        </div>
      </div>

      {/* Main Content Safe Area (no zIndex isolation so multiply-blended ink prints fuse directly into paper) */}
      <div
        style={{
          position: 'absolute',
          top: 112,
          left: 64,
          right: 64,
          bottom: 118,
        }}
      >
        {children}
      </div>

      {/* Bottom Global Print Progress Bar inside the outer frame */}
      <div
        style={{
          position: 'absolute',
          left: 44,
          right: 44,
          bottom: 36,
          height: 6,
          backgroundColor: 'rgba(12, 12, 12, 0.12)',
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
