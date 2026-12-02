import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { COLORS, FONTS } from '../theme';

interface MathStageProps {
  chapterNumber?: string;
  chapterTitle?: string;
  globalProgress?: number; // 0..1
  children: React.ReactNode;
}

export const MathStage: React.FC<MathStageProps> = ({
  chapterNumber,
  chapterTitle,
  globalProgress,
  children,
}) => {
  const frame = useCurrentFrame();
  const driftX = (frame * 0.25) % 64;
  const driftY = (frame * 0.12) % 64;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bgDeep,
        backgroundImage:
          'radial-gradient(circle at 22% 24%, rgba(56, 189, 248, 0.10), transparent 45%), radial-gradient(circle at 78% 72%, rgba(167, 139, 250, 0.11), transparent 48%), radial-gradient(circle at 50% 50%, rgba(251, 191, 36, 0.04), transparent 60%)',
        fontFamily: FONTS.sans,
        color: COLORS.textPrimary,
        overflow: 'hidden',
      }}
    >
      {/* Subtle drifting mathematical grid */}
      <svg
        width="1920"
        height="1080"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.7,
        }}
      >
        <defs>
          <pattern
            id="math-grid"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${driftX}, ${driftY})`}
          >
            <path
              d="M 64 0 L 0 0 0 64"
              fill="none"
              stroke={COLORS.gridLine}
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="1920" height="1080" fill="url(#math-grid)" />
      </svg>

      {/* Top-left chapter badge */}
      {chapterNumber && chapterTitle && (
        <div
          style={{
            position: 'absolute',
            top: 40,
            left: 64,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '10px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(15, 23, 46, 0.72)',
            border: `1px solid ${COLORS.borderSubtle}`,
            backdropFilter: 'blur(8px)',
            zIndex: 20,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 18,
              fontWeight: 700,
              color: COLORS.criticalGold,
              letterSpacing: 1.5,
            }}
          >
            {chapterNumber}
          </span>
          <span
            style={{
              width: 1,
              height: 16,
              backgroundColor: COLORS.borderBright,
            }}
          />
          <span
            style={{
              fontSize: 20,
              fontWeight: 500,
              color: COLORS.textSecondary,
              letterSpacing: 0.5,
            }}
          >
            {chapterTitle}
          </span>
        </div>
      )}

      {/* Scene content */}
      <AbsoluteFill>{children}</AbsoluteFill>

      {/* Bottom progress bar */}
      {typeof globalProgress === 'number' && (
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 5,
            backgroundColor: 'rgba(148, 163, 184, 0.14)',
            zIndex: 30,
          }}
        >
          <div
            style={{
              width: `${Math.max(0, Math.min(1, globalProgress)) * 100}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${COLORS.primeCyan}, ${COLORS.zetaViolet}, ${COLORS.criticalGold})`,
              boxShadow: `0 0 14px ${COLORS.criticalGoldGlow}`,
            }}
          />
        </div>
      )}
    </AbsoluteFill>
  );
};
