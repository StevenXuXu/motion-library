import React, { useMemo } from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS, SPRING_SMOOTH, SPRING_SNAPPY } from '../theme';
import { isPrime } from '../math/riemann';
import { MathStage } from '../components/MathStage';
import { getSceneLineTimings } from '../utils/timing';

const NUMBERS = Array.from({ length: 30 }, (_, i) => i + 1);

const LEGO_EXAMPLES = [
  { n: 12, factors: [2, 2, 3] },
  { n: 30, factors: [2, 3, 5] },
  { n: 42, factors: [2, 3, 7] },
];

const GAP_BARS = [
  { pair: '2→3', gap: 1 },
  { pair: '3→5', gap: 2 },
  { pair: '5→7', gap: 2 },
  { pair: '7→11', gap: 4 },
  { pair: '11→13', gap: 2 },
  { pair: '13→17', gap: 4 },
  { pair: '17→19', gap: 2 },
  { pair: '19→23', gap: 4 },
  { pair: '23→29', gap: 6 },
];

interface SceneProps {
  durationInFrames?: number;
  globalStartFrame?: number;
  totalDurationFrames?: number;
}

export const Scene2Zeta: React.FC<SceneProps> = ({
  durationInFrames = 360,
  globalStartFrame = 345,
  totalDurationFrames = 1800,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lines = useMemo(() => getSceneLineTimings('primes'), []);
  const l1Start = lines[1]?.startFrame ?? Math.round(durationInFrames * 0.36);
  const l2Start = lines[2]?.startFrame ?? Math.round(durationInFrames * 0.65);

  const headerIn = spring({ frame, fps, config: SPRING_SMOOTH });
  const sieveProgress = interpolate(frame, [20, 75], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const leftCardIn = spring({
    frame: frame - (l1Start - 10),
    fps,
    config: SPRING_SMOOTH,
  });
  const rightCardIn = spring({
    frame: frame - (l2Start - 10),
    fps,
    config: SPRING_SMOOTH,
  });

  return (
    <MathStage
      chapterNumber="01"
      chapterTitle="认识素数：数字世界的乐高积木"
      globalProgress={(globalStartFrame + frame) / totalDurationFrames}
    >
      {/* Headline */}
      <div
        style={{
          position: 'absolute',
          top: 102,
          left: 64,
          right: 64,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          opacity: headerIn,
          transform: `translateY(${(1 - headerIn) * 18}px)`,
        }}
      >
        <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: 1 }}>
          素数像数字的「基本积木」，出现位置却忽远忽近
        </div>
        <div
          style={{
            fontSize: 22,
            color: COLORS.primeCyan,
            fontWeight: 600,
          }}
        >
          只能被 1 和自己整除
        </div>
      </div>

      {/* Upper Panel: 1-30 Prime Sieve */}
      <div
        style={{
          position: 'absolute',
          top: 184,
          left: 64,
          right: 64,
          padding: '24px 32px',
          borderRadius: 24,
          backgroundColor: COLORS.bgPanel,
          border: `1px solid ${COLORS.borderSubtle}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 18,
          }}
        >
          <span style={{ fontSize: 22, color: COLORS.textSecondary }}>
            在 1 到 30 里，亮起来的青色方块就是
            <span style={{ color: COLORS.primeCyan, fontWeight: 700 }}>
              {' '}
              素数（质数）
            </span>
          </span>
          <span
            style={{
              fontSize: 20,
              color: COLORS.criticalGold,
              opacity: sieveProgress,
              fontWeight: 600,
            }}
          >
            共 10 个：2, 3, 5, 7, 11, 13, 17, 19, 23, 29
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(15, 1fr)',
            gap: 14,
          }}
        >
          {NUMBERS.map((n, idx) => {
            const prime = isPrime(n);
            const pop = spring({
              frame: frame - (10 + idx * 1.4),
              fps,
              config: SPRING_SNAPPY,
            });
            const dimmed = prime ? 1 : 1 - sieveProgress * 0.72;
            const scale = prime
              ? 0.86 + 0.14 * pop * (1 + sieveProgress * 0.05)
              : 0.92;

            return (
              <div
                key={n}
                style={{
                  height: 74,
                  borderRadius: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONTS.mono,
                  fontSize: 28,
                  fontWeight: prime ? 800 : 500,
                  color: prime ? '#04121F' : COLORS.textSecondary,
                  background: prime
                    ? `linear-gradient(135deg, ${COLORS.primeCyan}, #7DD3FC)`
                    : 'rgba(30, 41, 59, 0.55)',
                  border: prime
                    ? '1px solid #BAE6FD'
                    : '1px solid rgba(148, 163, 184, 0.12)',
                  boxShadow:
                    prime && sieveProgress > 0.3
                      ? `0 0 22px ${COLORS.primeCyanGlow}`
                      : 'none',
                  opacity: pop * dimmed,
                  transform: `scale(${scale})`,
                }}
              >
                {n}
              </div>
            );
          })}
        </div>
      </div>

      {/* Lower Panel: Two Intuitive Visual Cards (leaving bottom safe space for subtitles) */}
      <div
        style={{
          position: 'absolute',
          top: 492,
          left: 64,
          right: 64,
          height: 416,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 32,
        }}
      >
        {/* Left Card: Building Blocks Metaphor */}
        <div
          style={{
            borderRadius: 24,
            backgroundColor: COLORS.bgCard,
            border: '1px solid rgba(56, 189, 248, 0.35)',
            padding: '28px 36px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            opacity: leftCardIn,
            transform: `translateY(${(1 - leftCardIn) * 26}px)`,
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.35)',
          }}
        >
          <div>
            <div style={{ fontSize: 28, fontWeight: 700, color: COLORS.primeCyan }}>
              像搭乐高一样，拼出所有数字
            </div>
            <div style={{ fontSize: 20, color: COLORS.textSecondary, marginTop: 6 }}>
              任何一个大于 1 的整数，都能拆成素数相乘
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {LEGO_EXAMPLES.map((ex, i) => {
              const rowBase = l1Start + 4 + i * 24;
              const rowIn = spring({
                frame: frame - rowBase,
                fps,
                config: SPRING_SNAPPY,
              });
              return (
                <div
                  key={ex.n}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    opacity: rowIn,
                    transform: `translateX(${(1 - rowIn) * -18}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 78,
                      height: 54,
                      borderRadius: 12,
                      backgroundColor: 'rgba(148, 163, 184, 0.14)',
                      border: `1px solid ${COLORS.borderBright}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: FONTS.mono,
                      fontSize: 28,
                      fontWeight: 700,
                      color: COLORS.textPrimary,
                    }}
                  >
                    {ex.n}
                  </div>
                  <span style={{ fontSize: 28, color: COLORS.textMuted }}>=</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {ex.factors.map((f, fi) => {
                      const blockSnap = spring({
                        frame: frame - (rowBase + 6 + fi * 7),
                        fps,
                        config: SPRING_SNAPPY,
                      });
                      return (
                        <React.Fragment key={`${ex.n}-${fi}`}>
                          {fi > 0 && (
                            <span
                              style={{
                                fontSize: 24,
                                color: COLORS.textMuted,
                                opacity: blockSnap,
                              }}
                            >
                              ×
                            </span>
                          )}
                          <div
                            style={{
                              width: 58,
                              height: 54,
                              borderRadius: 12,
                              background: `linear-gradient(135deg, ${COLORS.primeCyan}, #7DD3FC)`,
                              color: '#04121F',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontFamily: FONTS.mono,
                              fontSize: 26,
                              fontWeight: 800,
                              boxShadow: `0 0 14px ${COLORS.primeCyanGlow}`,
                              opacity: blockSnap,
                              transform: `scale(${0.7 + 0.3 * blockSnap}) translateY(${(1 - blockSnap) * -12}px)`,
                            }}
                          >
                            {f}
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Card: Unpredictable Prime Gaps */}
        <div
          style={{
            borderRadius: 24,
            backgroundColor: COLORS.bgCard,
            border: '1px solid rgba(251, 191, 36, 0.35)',
            padding: '28px 36px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            opacity: rightCardIn,
            transform: `translateY(${(1 - rightCardIn) * 26}px)`,
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.35)',
          }}
        >
          <div>
            <div style={{ fontSize: 28, fontWeight: 700, color: COLORS.criticalGold }}>
              但它们的间距，像随机撒豆子
            </div>
            <div style={{ fontSize: 20, color: COLORS.textSecondary, marginTop: 6 }}>
              相邻两个素数隔多远，忽小忽大、完全猜不透
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              height: 210,
              padding: '10px 4px 0',
              gap: 10,
            }}
          >
            {GAP_BARS.map((item, idx) => {
              const barGrow = spring({
                frame: frame - (l2Start + 4 + idx * 6),
                fps,
                config: SPRING_SNAPPY,
              });
              const barH = (item.gap / 6) * 145 * barGrow;
              return (
                <div
                  key={item.pair}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 18,
                      fontWeight: 700,
                      color: COLORS.criticalGold,
                      opacity: barGrow,
                    }}
                  >
                    +{item.gap}
                  </span>
                  <div
                    style={{
                      width: '100%',
                      height: Math.max(8, barH),
                      borderRadius: 9,
                      background: `linear-gradient(180deg, ${COLORS.criticalGold}, rgba(251, 191, 36, 0.32))`,
                      boxShadow: `0 0 14px rgba(251, 191, 36, 0.3)`,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 13,
                      color: COLORS.textSecondary,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {item.pair}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </MathStage>
  );
};
