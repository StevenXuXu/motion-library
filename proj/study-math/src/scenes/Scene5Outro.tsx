import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS, SPRING_SMOOTH } from '../theme';
import { MathStage } from '../components/MathStage';
import { getSceneLineTimings } from '../utils/timing';

const CARDS = [
  {
    target: 10,
    format: (v: number) => `${Math.round(v)} 万亿`,
    unit: '电脑全都验对了',
    desc: '超级计算机已验算前 10 万亿个零点，全都乖乖排在 0.5 金色中轴线上',
    accent: COLORS.criticalGold,
  },
  {
    target: 167,
    format: (v: number) => `${Math.round(v)} 年`,
    unit: '只差最后一步证明',
    desc: '验算再多也不算证明——彻底证出它，就能拿走百万美元并载入史册',
    accent: COLORS.zetaViolet,
  },
  {
    target: 1000,
    format: (v: number) => `${Math.round(v).toLocaleString('en-US')}+ 条`,
    unit: '数学大厦的地基',
    desc: '上千条重要数学定理都在等它被证明，一旦解开便会同时生效',
    accent: COLORS.primeCyan,
  },
];

interface SceneProps {
  durationInFrames?: number;
  globalStartFrame?: number;
  totalDurationFrames?: number;
}

export const Scene5Outro: React.FC<SceneProps> = ({
  globalStartFrame = 3570,
  totalDurationFrames = 4120,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lines = useMemo(() => getSceneLineTimings('outro'), []);
  // Left -> Middle -> Right strictly aligned with spoken lines 0, 1, 2
  const cardTriggers = [
    lines[0]?.startFrame ?? 18,
    lines[1]?.startFrame ?? 185,
    lines[2]?.startFrame ?? 320,
  ];

  const eqIn = spring({ frame: frame - 8, fps, config: SPRING_SMOOTH });
  const subIn = spring({ frame: frame - 26, fps, config: SPRING_SMOOTH });

  return (
    <MathStage
      chapterNumber="05"
      chapterTitle="为什么全世界的数学家都在等它？"
      globalProgress={Math.min(1, (globalStartFrame + frame) / totalDurationFrames)}
    >
      {/* Subtle golden centerline bookend echoing Scene 1 */}
      <svg
        width="1920"
        height="1080"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          <linearGradient id="outroGoldBeam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.criticalGold} stopOpacity="0" />
            <stop offset="45%" stopColor={COLORS.criticalGold} stopOpacity="0.28" />
            <stop offset="100%" stopColor={COLORS.criticalGold} stopOpacity="0" />
          </linearGradient>
        </defs>
        <line
          x1={960}
          y1={0}
          x2={960}
          y2={1080}
          stroke="url(#outroGoldBeam)"
          strokeWidth={2.5}
        />
      </svg>

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '40px 80px 140px',
        }}
      >
        {/* Plain-language summary banner + subtle classic equation */}
        <div
          style={{
            opacity: eqIn,
            transform: `scale(${0.92 + 0.08 * eqIn})`,
            padding: '26px 60px',
            borderRadius: 24,
            backgroundColor: 'rgba(13, 21, 42, 0.9)',
            border: '1px solid rgba(251, 191, 36, 0.48)',
            boxShadow:
              '0 24px 60px rgba(0, 0, 0, 0.5), 0 0 40px rgba(251, 191, 36, 0.12)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div style={{ fontSize: 44, fontWeight: 800, color: COLORS.textPrimary }}>
            一句话记住黎曼猜想：
            <span style={{ color: COLORS.criticalGold }}>
              所有神秘零点，全在 0.5 金线上
            </span>
          </div>
          <div
            style={{
              fontFamily: FONTS.serif,
              fontSize: 24,
              color: COLORS.textMuted,
              letterSpacing: 2,
            }}
          >
            ζ(s) = 0 (非平凡) ⟹ Re(s) = ½
          </div>
        </div>

        <div
          style={{
            opacity: subIn,
            transform: `translateY(${(1 - subIn) * 16}px)`,
            marginTop: 26,
            fontSize: 30,
            color: COLORS.textSecondary,
          }}
        >
          看似简单的一句话，却藏着素数分布的终极秩序
        </div>

        {/* Three easy-to-read cards with animated metric count-up synced to narration */}
        <div
          style={{
            marginTop: 52,
            width: '100%',
            maxWidth: 1680,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 32,
          }}
        >
          {CARDS.map((c, idx) => {
            const trigger = cardTriggers[idx];
            const cardIn = spring({
              frame: frame - trigger,
              fps,
              config: SPRING_SMOOTH,
            });
            const countVal = interpolate(
              frame,
              [trigger, trigger + 42],
              [0, c.target],
              {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
                easing: Easing.out(Easing.cubic),
              },
            );
            return (
              <div
                key={c.unit}
                style={{
                  opacity: cardIn,
                  transform: `translateY(${(1 - cardIn) * 28}px)`,
                  padding: '34px 36px',
                  borderRadius: 24,
                  backgroundColor: COLORS.bgCard,
                  border: `1px solid ${COLORS.borderSubtle}`,
                  boxShadow: '0 16px 40px rgba(0, 0, 0, 0.35)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 54,
                    fontWeight: 800,
                    color: c.accent,
                    lineHeight: 1.1,
                  }}
                >
                  {c.format(countVal)}
                </div>
                <div
                  style={{
                    fontSize: 26,
                    fontWeight: 700,
                    color: COLORS.textPrimary,
                  }}
                >
                  {c.unit}
                </div>
                <div
                  style={{
                    fontSize: 21,
                    color: COLORS.textSecondary,
                    lineHeight: 1.6,
                    marginTop: 4,
                  }}
                >
                  {c.desc}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </MathStage>
  );
};
