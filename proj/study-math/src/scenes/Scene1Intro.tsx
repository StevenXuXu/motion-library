import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS, SPRING_SMOOTH, SPRING_SNAPPY } from '../theme';
import { MathStage } from '../components/MathStage';
import { getSceneLineTimings } from '../utils/timing';

const RIBBON_PRIMES = [
  2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71,
  73, 79, 83, 89, 97,
];

const HERO_ZEROS = [
  { y: 112, t: '14.135' },
  { y: 782, t: '21.022' },
];

interface SceneProps {
  durationInFrames?: number;
  globalStartFrame?: number;
  totalDurationFrames?: number;
}

export const Scene1Intro: React.FC<SceneProps> = ({
  durationInFrames = 450,
  globalStartFrame = 0,
  totalDurationFrames = 6500,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height > width;
  const centerX = width / 2;

  const lines = useMemo(() => getSceneLineTimings('intro'), []);
  const stampFrame = lines[0]
    ? Math.round(lines[0].startFrame + (lines[0].endFrame - lines[0].startFrame) * 0.68)
    : 95;
  const subFrame = lines[1]?.startFrame ?? 150;
  const questionFrame = lines[2]?.startFrame ?? Math.round(durationInFrames * 0.62);

  const lineHeight = interpolate(frame, [0, 45], [0, height], {
    extrapolateRight: 'clamp',
  });

  const heroZeros = isPortrait
    ? [
        { y: 210, t: '14.135' },
        { y: 1470, t: '21.022' },
      ]
    : HERO_ZEROS;

  const badgeSpring = spring({ frame: frame - 8, fps, config: SPRING_SMOOTH });
  const titleSpring = spring({ frame: frame - 18, fps, config: SPRING_SMOOTH });
  const provedStamp = spring({
    frame: frame - stampFrame,
    fps,
    config: SPRING_SNAPPY,
  });
  const subSpring = spring({
    frame: frame - Math.max(36, subFrame - 12),
    fps,
    config: SPRING_SMOOTH,
  });
  const questionSpring = spring({
    frame: frame - Math.max(80, questionFrame - 8),
    fps,
    config: SPRING_SMOOTH,
  });

  const ribbonShift = interpolate(frame, [0, durationInFrames], [0, -240]);

  return (
    <MathStage globalProgress={(globalStartFrame + frame) / totalDurationFrames}>
      {/* Background luminous golden line */}
      <svg
        width={width}
        height={height}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          <linearGradient id="goldBeam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.criticalGold} stopOpacity="0" />
            <stop offset="25%" stopColor={COLORS.criticalGold} stopOpacity="0.45" />
            <stop offset="50%" stopColor={COLORS.criticalGold} stopOpacity="0.65" />
            <stop offset="75%" stopColor={COLORS.criticalGold} stopOpacity="0.4" />
            <stop offset="100%" stopColor={COLORS.criticalGold} stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect
          x={centerX - (isPortrait ? 190 : 150)}
          y={0}
          width={isPortrait ? 380 : 300}
          height={height}
          fill="rgba(167, 139, 250, 0.05)"
        />
        <line
          x1={centerX}
          y1={height - lineHeight}
          x2={centerX}
          y2={height}
          stroke="url(#goldBeam)"
          strokeWidth={isPortrait ? 4 : 3}
        />
        {heroZeros.map((z, idx) => {
          const appear = spring({
            frame: frame - (16 + idx * 10),
            fps,
            config: SPRING_SMOOTH,
          });
          const pulse = 1 + 0.22 * Math.sin((frame + idx * 14) * 0.08);
          return (
            <g key={z.t} opacity={appear * 0.45}>
              <circle
                cx={centerX}
                cy={z.y}
                r={(isPortrait ? 24 : 18) * pulse}
                fill="none"
                stroke={COLORS.criticalGold}
                strokeWidth={1.8}
                opacity={0.5}
              />
              <circle cx={centerX} cy={z.y} r={isPortrait ? 7 : 5} fill={COLORS.criticalGold} />
            </g>
          );
        })}
      </svg>

      {/* Main center hero */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: isPortrait ? '0 48px 260px' : '0 0 170px',
        }}
      >
        <div
          style={{
            opacity: badgeSpring,
            transform: `translateY(${(1 - badgeSpring) * 20}px)`,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: isPortrait ? '13px 30px' : '10px 28px',
            borderRadius: 999,
            backgroundColor: 'rgba(251, 191, 36, 0.14)',
            border: '1px solid rgba(251, 191, 36, 0.45)',
            marginBottom: isPortrait ? 42 : 28,
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: COLORS.criticalGold,
              boxShadow: `0 0 12px ${COLORS.criticalGold}`,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontSize: isPortrait ? 33 : 24,
              fontWeight: 700,
              color: COLORS.criticalGold,
              letterSpacing: isPortrait ? 1 : 2,
            }}
          >
            1859 — 2026.11 · 悬赏 100 万美元的世纪难题
          </span>
        </div>

        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: isPortrait ? 'column' : 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: isPortrait ? 32 : 0,
          }}
        >
          <div
            style={{
              opacity: titleSpring,
              transform: `scale(${0.92 + 0.08 * titleSpring}) translateY(${(1 - titleSpring) * 26}px)`,
              fontSize: isPortrait ? 168 : 136,
              fontWeight: 800,
              letterSpacing: isPortrait ? 14 : 18,
              paddingLeft: isPortrait ? 14 : 18,
              background:
                'linear-gradient(135deg, #FFFFFF 0%, #E0F2FE 55%, #FDE68A 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 8px 36px rgba(56, 189, 248, 0.25))',
              lineHeight: 1.15,
            }}
          >
            黎曼猜想
          </div>

          {/* Dramatic "PROVED 2026.11" stamp */}
          <div
            style={{
              position: isPortrait ? 'relative' : 'absolute',
              right: isPortrait ? undefined : -305,
              top: isPortrait ? undefined : -28,
              opacity: provedStamp,
              transform: isPortrait
                ? `rotate(-3deg) scale(${1.22 - 0.22 * provedStamp})`
                : `rotate(-7deg) scale(${1.35 - 0.35 * provedStamp})`,
              padding: isPortrait ? '18px 44px' : '12px 24px',
              borderRadius: 20,
              backgroundColor: 'rgba(16, 185, 129, 0.18)',
              border: `2.5px solid ${COLORS.harmonicGreen}`,
              boxShadow: `0 0 36px ${COLORS.harmonicGreenGlow}, inset 0 0 18px rgba(52, 211, 153, 0.2)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span
              style={{
                fontSize: isPortrait ? 48 : 28,
                fontWeight: 800,
                color: COLORS.harmonicGreen,
                letterSpacing: 4,
              }}
            >
              ✓ 已被证明
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: isPortrait ? 25 : 15,
                fontWeight: 700,
                color: '#A7F3D0',
                letterSpacing: 2,
              }}
            >
              LEAN VERIFIED · 2026.11
            </span>
          </div>
        </div>

        <div
          style={{
            opacity: subSpring,
            transform: `translateY(${(1 - subSpring) * 18}px)`,
            fontSize: isPortrait ? 38 : 32,
            color: COLORS.textSecondary,
            letterSpacing: isPortrait ? 1 : 2,
            marginTop: isPortrait ? 48 : 20,
            display: 'flex',
            flexDirection: isPortrait ? 'column' : 'row',
            alignItems: 'center',
            gap: isPortrait ? 14 : 16,
            textAlign: 'center',
          }}
        >
          <span style={{ color: COLORS.harmonicGreen, fontWeight: 800, fontSize: isPortrait ? 46 : 32 }}>
            Levent Alpöge × Claude
          </span>
          {!isPortrait && <span style={{ color: COLORS.textMuted }}>|</span>}
          <span>跨越 167 年 · 形式化机器内核严密验证通过</span>
        </div>

        {/* Simple, friendly core question box */}
        <div
          style={{
            opacity: questionSpring,
            transform: `translateY(${(1 - questionSpring) * 24}px)`,
            marginTop: isPortrait ? 60 : 48,
            padding: isPortrait ? '32px 46px' : '24px 52px',
            borderRadius: 24,
            backgroundColor: 'rgba(10, 17, 36, 0.90)',
            border: '1.5px solid rgba(56, 189, 248, 0.45)',
            boxShadow:
              '0 18px 50px rgba(0, 0, 0, 0.45), inset 0 0 24px rgba(56, 189, 248, 0.08)',
            fontSize: isPortrait ? 48 : 38,
            fontWeight: 800,
            color: COLORS.textPrimary,
            display: 'flex',
            flexDirection: isPortrait ? 'column' : 'row',
            alignItems: 'center',
            gap: isPortrait ? 12 : 14,
            textAlign: 'center',
          }}
        >
          <span style={{ color: COLORS.primeCyan, fontSize: isPortrait ? 34 : 38 }}>
            先看懂核心问题：
          </span>
          <span>黎曼猜想，到底在问什么？</span>
        </div>
      </AbsoluteFill>

      {/* Scrolling prime blocks positioned cleanly above subtitle zone */}
      <div
        style={{
          position: 'absolute',
          bottom: isPortrait ? 268 : 136,
          left: 0,
          right: 0,
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
          maskImage:
            'linear-gradient(90deg, transparent, black 12%, black 88%, transparent)',
          WebkitMaskImage:
            'linear-gradient(90deg, transparent, black 12%, black 88%, transparent)',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: isPortrait ? 20 : 18,
            transform: `translateX(${80 + ribbonShift}px)`,
            opacity: interpolate(frame, [20, 50], [0, 1], {
              extrapolateRight: 'clamp',
            }),
          }}
        >
          {RIBBON_PRIMES.map((p) => (
            <div
              key={p}
              style={{
                padding: isPortrait ? '14px 28px' : '10px 22px',
                borderRadius: 14,
                backgroundColor: 'rgba(56, 189, 248, 0.12)',
                border: '1px solid rgba(56, 189, 248, 0.34)',
                fontFamily: FONTS.mono,
                fontSize: isPortrait ? 38 : 24,
                fontWeight: 800,
                color: COLORS.primeCyan,
                flexShrink: 0,
              }}
            >
              {p}
            </div>
          ))}
        </div>
      </div>
    </MathStage>
  );
};
