import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS, SPRING_SMOOTH } from '../theme';
import { MathStage } from '../components/MathStage';
import { getSceneLineTimings } from '../utils/timing';

const CARDS = [
  {
    target: 167,
    format: (v: number) => `${Math.round(v)} 年`,
    unit: '世纪难题终获机器确证',
    desc: '1859 年黎曼提出，2026 年 11 月通过 Lean 多内核严密校验，维基百科已改写为「黎曼定理」',
    accent: COLORS.criticalGold,
  },
  {
    target: 1000,
    format: (v: number) => `${Math.round(v).toLocaleString('en-US')}+ 条`,
    unit: '数学大厦地基随之落成',
    desc: '上千条建立在（广义）黎曼猜想之上的重要定理落地生效；全球数学家正全力消化与精简其思想',
    accent: COLORS.primeCyan,
  },
  {
    target: 7.6,
    format: (v: number) => `${v.toFixed(1)} 万行`,
    unit: '人机协作科研新纪元',
    desc: '从 1700 万行精简至 7.6 万行：人类直觉引导方向 × AI 深度攻坚 × 形式化系统零漏洞把关',
    accent: COLORS.harmonicGreen,
  },
];

interface SceneProps {
  durationInFrames?: number;
  globalStartFrame?: number;
  totalDurationFrames?: number;
}

export const Scene5Outro: React.FC<SceneProps> = ({
  globalStartFrame = 7280,
  totalDurationFrames = 8065,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lines = useMemo(() => getSceneLineTimings('outro'), []);
  const cardTriggers = [
    lines[0]?.startFrame ?? 18,
    lines[1]?.startFrame ?? 220,
    lines[2]?.startFrame ?? 460,
  ];

  const eqIn = spring({ frame: frame - 8, fps, config: SPRING_SMOOTH });
  const subIn = spring({ frame: frame - 26, fps, config: SPRING_SMOOTH });

  return (
    <MathStage
      chapterNumber="07"
      chapterTitle="新纪元的开启：从黎曼猜想到黎曼定理"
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
            <stop offset="45%" stopColor={COLORS.criticalGold} stopOpacity="0.3" />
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
          padding: '48px 80px 136px',
        }}
      >
        {/* Top Banner + Wiki Proof Evidence Pill */}
        <div
          style={{
            opacity: eqIn,
            transform: `scale(${0.92 + 0.08 * eqIn})`,
            padding: '24px 52px',
            borderRadius: 24,
            backgroundColor: 'rgba(13, 21, 42, 0.92)',
            border: `1.5px solid ${COLORS.harmonicGreen}88`,
            boxShadow: `0 24px 60px rgba(0, 0, 0, 0.5), 0 0 40px ${COLORS.harmonicGreenGlow}`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div style={{ fontSize: 44, fontWeight: 800, color: COLORS.textPrimary }}>
            历史翻开新篇章：
            <span style={{ color: COLORS.harmonicGreen }}>
              所有神秘零点，确证全在 0.5 金线上
            </span>
          </div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 22,
              color: COLORS.criticalGold,
              letterSpacing: 1.5,
            }}
          >
            ∀ s ∈ ℂ, ζ(s) = 0 (非平凡) ⟹ Re(s) = ½ &nbsp;·&nbsp; ✓ Verified in Lean 4 (Nov 2026)
          </div>
        </div>

        {/* Subtitle + subtle Wikipedia proof excerpt thumbnail */}
        <div
          style={{
            opacity: subIn,
            transform: `translateY(${(1 - subIn) * 16}px)`,
            marginTop: 26,
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            padding: '12px 24px',
            borderRadius: 16,
            backgroundColor: COLORS.bgPanel,
            border: `1px solid ${COLORS.borderSubtle}`,
          }}
        >
          <div
            style={{
              width: 112,
              height: 54,
              borderRadius: 8,
              overflow: 'hidden',
              border: `1px solid ${COLORS.borderBright}`,
              flexShrink: 0,
            }}
          >
            <Img
              src={staticFile('screenshots/wiki-proof.png')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: '36% 24%',
              }}
            />
          </div>
          <div style={{ fontSize: 24, color: COLORS.textSecondary }}>
            人类直觉 <span style={{ color: COLORS.criticalGold }}>×</span> AI 深度推理{' '}
            <span style={{ color: COLORS.criticalGold }}>×</span> 形式化机器检验 —— 正在重塑基础数学的未来
          </div>
        </div>

        {/* Three easy-to-read cards with animated metric count-up synced to narration */}
        <div
          style={{
            marginTop: 42,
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
                  padding: '32px 34px',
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
                    fontSize: 52,
                    fontWeight: 800,
                    color: c.accent,
                    lineHeight: 1.1,
                  }}
                >
                  {c.format(countVal)}
                </div>
                <div
                  style={{
                    fontSize: 25,
                    fontWeight: 700,
                    color: COLORS.textPrimary,
                  }}
                >
                  {c.unit}
                </div>
                <div
                  style={{
                    fontSize: 20,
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
