import React, { useMemo } from 'react';
import {
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS, SPRING_SMOOTH, SPRING_SNAPPY } from '../theme';
import { MathStage } from '../components/MathStage';
import { getSceneLineTimings } from '../utils/timing';

interface SceneProps {
  durationInFrames?: number;
  globalStartFrame?: number;
  totalDurationFrames?: number;
}

const TIMELINE = [
  { date: '2026.10.06', shortDate: '10.06', label: '启动 Lean 形式化攻坚', shortLabel: '启动 Lean 形式化攻坚', activeFromAct: 0 },
  { date: '2026.11.20', shortDate: '11.20', label: 'Alpöge × Claude 发布 1700 万行证明', shortLabel: '发布 1700 万行完整证明', activeFromAct: 0 },
  { date: '2026.11.21', shortDate: '11.21', label: 'Lean FRO & Mathlib 联合认证通过', shortLabel: 'Lean 社区官方联合认证', activeFromAct: 2 },
  { date: '2026.11.25', shortDate: '11.25', label: '团队重构精简至 7.6 万行代码', shortLabel: '精简至 7.6 万行代码', activeFromAct: 1 },
];

interface BrowserWindowProps {
  url: string;
  badgeText: string;
  badgeColor: string;
  src: string;
  imgStyle?: React.CSSProperties;
  height: number;
  highlightNote?: string;
  highlightColor?: string;
  opacity: number;
  translateY?: number;
  isPortrait?: boolean;
}

const BrowserWindow: React.FC<BrowserWindowProps> = ({
  url,
  badgeText,
  badgeColor,
  src,
  imgStyle,
  height,
  highlightNote,
  highlightColor = COLORS.harmonicGreen,
  opacity,
  translateY = 0,
  isPortrait = false,
}) => {
  return (
    <div
      style={{
        opacity,
        transform: `translateY(${translateY}px)`,
        borderRadius: 20,
        backgroundColor: COLORS.bgCard,
        border: `1px solid ${COLORS.borderBright}`,
        boxShadow: '0 22px 54px rgba(0, 0, 0, 0.55)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Browser chrome top bar */}
      <div
        style={{
          height: isPortrait ? 56 : 44,
          padding: '0 18px',
          backgroundColor: 'rgba(15, 23, 46, 0.96)',
          borderBottom: `1px solid ${COLORS.borderSubtle}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 7, flexShrink: 0 }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#FB7185' }} />
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#FBBF24' }} />
            <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#34D399' }} />
          </div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: isPortrait ? 21 : 15,
              color: COLORS.textSecondary,
              backgroundColor: 'rgba(5, 8, 20, 0.72)',
              padding: isPortrait ? '5px 14px' : '4px 14px',
              borderRadius: 8,
              border: `1px solid ${COLORS.borderSubtle}`,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {url}
          </div>
        </div>
        <div
          style={{
            fontSize: isPortrait ? 22 : 15,
            fontWeight: 800,
            color: badgeColor,
            backgroundColor: 'rgba(5, 8, 20, 0.72)',
            padding: isPortrait ? '5px 14px' : '4px 12px',
            borderRadius: 999,
            border: `1px solid ${badgeColor}66`,
            flexShrink: 0,
          }}
        >
          {badgeText}
        </div>
      </div>

      {/* Screenshot viewport */}
      <div
        style={{
          position: 'relative',
          height,
          width: '100%',
          overflow: 'hidden',
          backgroundColor: '#FFFFFF',
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            ...imgStyle,
          }}
        />
        {highlightNote && (
          <div
            style={{
              position: 'absolute',
              bottom: 14,
              left: 14,
              right: 14,
              padding: isPortrait ? '14px 20px' : '10px 18px',
              borderRadius: 14,
              backgroundColor: 'rgba(5, 8, 20, 0.94)',
              border: `2px solid ${highlightColor}`,
              boxShadow: '0 10px 28px rgba(0, 0, 0, 0.65)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <span
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                backgroundColor: highlightColor,
                boxShadow: `0 0 10px ${highlightColor}`,
                flexShrink: 0,
              }}
            />
            <span
              style={{
                fontSize: isPortrait ? 27 : 19,
                fontWeight: 800,
                color: COLORS.textPrimary,
                lineHeight: 1.35,
              }}
            >
              {highlightNote}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export const Scene5Proved: React.FC<SceneProps> = ({
  durationInFrames = 1100,
  globalStartFrame = 3900,
  totalDurationFrames = 6500,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height > width;

  // Exact timings of the 5 narration lines in 'proved':
  // 0: 2026.11.20 Alpöge + Claude announce proof of RH & GRH (alpo.ge/remark.pdf)
  // 1: Wikipedia updates RH to "is the theorem" (wiki-rh.png)
  // 2: 17M lines Lean code -> shortened to 76K lines 5 days later (github-rh.png + metrics)
  // 3: 2026.11.21 Lean FRO & Mathlib joint certification (lean-blog.png)
  // 4: MIT Andrew Sutherland & multiple independent kernels pass with 0 errors (mit-grh.png)
  const lines = useMemo(() => getSceneLineTimings('proved'), []);
  const l1Start = lines[1]?.startFrame ?? Math.round(durationInFrames * 0.22);
  const l2Start = lines[2]?.startFrame ?? Math.round(durationInFrames * 0.42);
  const l3Start = lines[3]?.startFrame ?? Math.round(durationInFrames * 0.64);
  const l4Start = lines[4]?.startFrame ?? Math.round(durationInFrames * 0.82);

  const headerIn = spring({ frame, fps, config: SPRING_SMOOTH });

  // Three smooth visual acts synced strictly to narration
  const actAOpacity = interpolate(frame, [0, 18, l2Start - 16, l2Start + 4], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const actBOpacity = interpolate(
    frame,
    [l2Start - 8, l2Start + 14, l3Start - 16, l3Start + 4],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const actCOpacity = interpolate(frame, [l3Start - 8, l3Start + 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const currentAct = frame >= l3Start - 8 ? 2 : frame >= l2Start - 8 ? 1 : 0;

  // Individual card springs inside each act
  const alpoIn = spring({ frame: frame - 8, fps, config: SPRING_SMOOTH });
  const wikiIn = spring({ frame: frame - (l1Start - 6), fps, config: SPRING_SMOOTH });
  const ghIn = spring({ frame: frame - (l2Start - 4), fps, config: SPRING_SMOOTH });
  const metricIn = spring({ frame: frame - (l2Start + 16), fps, config: SPRING_SMOOTH });
  const shrinkProgress = interpolate(frame, [l2Start + 70, l2Start + 140], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const leanBlogIn = spring({ frame: frame - (l3Start - 4), fps, config: SPRING_SMOOTH });
  const mitIn = spring({ frame: frame - (l4Start - 6), fps, config: SPRING_SMOOTH });
  const sealPop = spring({ frame: frame - (l4Start + 24), fps, config: SPRING_SNAPPY });

  return (
    <MathStage
      chapterNumber="05"
      chapterTitle="历史突破：2026 年 11 月，黎曼猜想被证明了！"
      globalProgress={Math.min(1, (globalStartFrame + frame) / totalDurationFrames)}
    >
      {/* Headline */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 128 : 96,
          left: isPortrait ? 34 : 64,
          right: isPortrait ? 34 : 64,
          display: 'flex',
          flexDirection: isPortrait ? 'column' : 'row',
          justifyContent: 'space-between',
          alignItems: isPortrait ? 'flex-start' : 'center',
          gap: isPortrait ? 10 : 0,
          opacity: headerIn,
          transform: `translateY(${(1 - headerIn) * 16}px)`,
        }}
      >
        <div style={{ fontSize: isPortrait ? 45 : 42, fontWeight: 800, letterSpacing: 0.5, lineHeight: 1.25 }}>
          167 年后迎来终极转折：
          <span style={{ color: COLORS.harmonicGreen }}>人机协作完成形式化证明</span>
        </div>
        <div
          style={{
            padding: isPortrait ? '9px 22px' : '8px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(52, 211, 153, 0.14)',
            border: `1px solid ${COLORS.harmonicGreen}80`,
            color: COLORS.harmonicGreen,
            fontSize: isPortrait ? 25 : 20,
            fontWeight: 800,
          }}
        >
          ✓ Lean 4 多内核零错误认证
        </div>
      </div>

      {/* Horizontal / 2x2 Milestone Timeline */}
      <div
        style={{
          position: 'absolute',
          top: isPortrait ? 298 : 168,
          left: isPortrait ? 34 : 64,
          right: isPortrait ? 34 : 64,
          height: isPortrait ? 138 : 74,
          borderRadius: 18,
          backgroundColor: COLORS.bgPanel,
          border: `1px solid ${COLORS.borderSubtle}`,
          display: 'grid',
          gridTemplateColumns: isPortrait ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
          alignItems: 'center',
          padding: isPortrait ? '10px 14px' : '0 24px',
          gap: isPortrait ? 10 : 16,
        }}
      >
        {TIMELINE.map((item, idx) => {
          const isReached =
            (idx === 0) ||
            (idx === 1) ||
            (idx === 2 && currentAct >= 2) ||
            (idx === 3 && currentAct >= 1);
          const isHighlighted =
            (idx <= 1 && currentAct === 0) ||
            (idx === 3 && currentAct === 1) ||
            (idx === 2 && currentAct === 2);
          return (
            <div
              key={item.date}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                minWidth: 0,
                overflow: 'hidden',
                opacity: isReached ? 1 : 0.42,
                padding: '8px 14px',
                borderRadius: 12,
                backgroundColor: isHighlighted
                  ? 'rgba(52, 211, 153, 0.14)'
                  : 'transparent',
                border: isHighlighted
                  ? `1px solid ${COLORS.harmonicGreen}66`
                  : '1px solid transparent',
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: isPortrait ? 22 : 16,
                  fontWeight: 800,
                  color: isHighlighted ? COLORS.harmonicGreen : COLORS.criticalGold,
                  flexShrink: 0,
                }}
              >
                {isPortrait ? item.shortDate : item.date}
              </span>
              <span
                style={{
                  fontSize: isPortrait ? 24 : 17,
                  fontWeight: isHighlighted ? 800 : 600,
                  color: COLORS.textPrimary,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {isPortrait ? item.shortLabel : item.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* ACT A (Lines 0–1): Original Remark PDF + Wikipedia "is the theorem" */}
      {actAOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: isPortrait ? 454 : 262,
            left: isPortrait ? 34 : 64,
            right: isPortrait ? 34 : 64,
            display: 'grid',
            gridTemplateColumns: isPortrait ? '1fr' : '1.05fr 0.95fr',
            gap: isPortrait ? 20 : 28,
            opacity: actAOpacity,
          }}
        >
          <BrowserWindow
            isPortrait={isPortrait}
            url="alpo.ge/remark.pdf"
            badgeText="原始公告 · 2026.11.20"
            badgeColor={COLORS.criticalGold}
            src="screenshots/alpo-release.png"
            height={isPortrait ? 526 : 590}
            imgStyle={{
              objectPosition: isPortrait ? '64% 22%' : '62% 22%',
              transform: isPortrait ? 'scale(1.86)' : 'scale(1.66)',
              transformOrigin: isPortrait ? '70% 24%' : '66% 24%',
            }}
            highlightNote="“I believe I have, working with Claude, discovered a proof of the Riemann Hypothesis.”"
            highlightColor={COLORS.criticalGold}
            opacity={alpoIn}
            translateY={(1 - alpoIn) * 24}
          />

          <BrowserWindow
            isPortrait={isPortrait}
            url="en.wikipedia.org/wiki/Riemann_hypothesis"
            badgeText="维基百科已改写"
            badgeColor={COLORS.primeCyan}
            src="screenshots/wiki-rh.png"
            height={isPortrait ? 526 : 590}
            imgStyle={{
              objectPosition: '36% 24%',
              transform: isPortrait ? 'scale(1.52)' : 'scale(1.42)',
              transformOrigin: '34% 25%',
            }}
            highlightNote="词条首句已从「猜想」改为：“the Riemann hypothesis is the theorem”"
            highlightColor={COLORS.primeCyan}
            opacity={wikiIn}
            translateY={(1 - wikiIn) * 24}
          />
        </div>
      )}

      {/* ACT B (Line 2): GitHub Repository + 17M -> 76K Lines Formalization Scale */}
      {actBOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: isPortrait ? 454 : 262,
            left: isPortrait ? 34 : 64,
            right: isPortrait ? 34 : 64,
            display: 'grid',
            gridTemplateColumns: isPortrait ? '1fr' : '1.22fr 0.78fr',
            gap: isPortrait ? 20 : 28,
            opacity: actBOpacity,
          }}
        >
          <BrowserWindow
            isPortrait={isPortrait}
            url="github.com/leanprover-community/riemann-hypothesis"
            badgeText="开源形式化仓库"
            badgeColor={COLORS.zetaViolet}
            src="screenshots/github-rh.png"
            height={isPortrait ? 516 : 590}
            imgStyle={{
              objectPosition: '42% 18%',
              transform: isPortrait ? 'scale(1.18)' : 'scale(1.12)',
              transformOrigin: '42% 18%',
            }}
            highlightNote="全球 100+ 数学与 Lean 开发者协同整理、清洗与审查这份历史性代码库"
            highlightColor={COLORS.zetaViolet}
            opacity={ghIn}
            translateY={(1 - ghIn) * 22}
          />

          <div
            style={{
              opacity: metricIn,
              transform: `translateY(${(1 - metricIn) * 24}px)`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: isPortrait ? 16 : 20,
            }}
          >
            {/* Card 1: Initial Release */}
            <div
              style={{
                padding: isPortrait ? '24px 30px' : '28px 32px',
                borderRadius: 22,
                backgroundColor: COLORS.bgCard,
                border: `1px solid ${COLORS.zetaViolet}66`,
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.4)',
              }}
            >
              <div style={{ fontSize: isPortrait ? 25 : 18, color: COLORS.zetaViolet, fontWeight: 700 }}>
                2026.11.20 · 首发 Lean 4 完整证明库
              </div>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: isPortrait ? 68 : 56,
                  fontWeight: 800,
                  color: COLORS.textPrimary,
                  marginTop: 8,
                  lineHeight: 1.1,
                }}
              >
                1,700 万行
              </div>
              <div style={{ fontSize: isPortrait ? 26 : 20, color: COLORS.textSecondary, marginTop: 10, lineHeight: 1.45 }}>
                横跨 <strong style={{ color: COLORS.primeCyan }}>175,187 个文件</strong>，若转成人类文字论文预计超过 25 万页
              </div>
            </div>

            {/* Arrow transition */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 14,
                opacity: 0.35 + 0.65 * shrinkProgress,
              }}
            >
              <div
                style={{
                  height: 2,
                  flex: 1,
                  background: `linear-gradient(90deg, transparent, ${COLORS.harmonicGreen})`,
                }}
              />
              <div
                style={{
                  padding: isPortrait ? '10px 24px' : '8px 20px',
                  borderRadius: 999,
                  backgroundColor: 'rgba(52, 211, 153, 0.16)',
                  border: `1px solid ${COLORS.harmonicGreen}`,
                  color: COLORS.harmonicGreen,
                  fontSize: isPortrait ? 25 : 19,
                  fontWeight: 800,
                }}
              >
                ↓ 5 天后团队重构压缩 (-99.5%)
              </div>
              <div
                style={{
                  height: 2,
                  flex: 1,
                  background: `linear-gradient(90deg, ${COLORS.harmonicGreen}, transparent)`,
                }}
              />
            </div>

            {/* Card 2: Shortened Proof */}
            <div
              style={{
                padding: isPortrait ? '24px 30px' : '28px 32px',
                borderRadius: 22,
                backgroundColor: COLORS.bgCard,
                border: `1.5px solid ${COLORS.harmonicGreen}88`,
                boxShadow: `0 16px 40px rgba(0, 0, 0, 0.4), 0 0 28px ${COLORS.harmonicGreenGlow}`,
                transform: `scale(${0.96 + 0.04 * shrinkProgress})`,
              }}
            >
              <div style={{ fontSize: isPortrait ? 25 : 18, color: COLORS.harmonicGreen, fontWeight: 700 }}>
                2026.11.25 · 高效精简版本发布
              </div>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: isPortrait ? 68 : 56,
                  fontWeight: 800,
                  color: COLORS.harmonicGreen,
                  marginTop: 8,
                  lineHeight: 1.1,
                }}
              >
                7.6 万行
              </div>
              <div style={{ fontSize: isPortrait ? 26 : 20, color: COLORS.textSecondary, marginTop: 10, lineHeight: 1.45 }}>
                逻辑更紧凑清晰，滑铁卢大学等学者已据此整理出人类可读导读论文
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ACT C (Lines 3–4): Lean FRO & Mathlib Joint Statement + MIT Multi-Kernel Verification */}
      {actCOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: isPortrait ? 454 : 262,
            left: isPortrait ? 34 : 64,
            right: isPortrait ? 34 : 64,
            display: 'grid',
            gridTemplateColumns: isPortrait ? '1fr' : '1fr 1fr',
            gap: isPortrait ? 20 : 28,
            opacity: actCOpacity,
          }}
        >
          <BrowserWindow
            isPortrait={isPortrait}
            url="leanprover-community.github.io/blog/posts/riemann-hypothesis/"
            badgeText="官方联合声明 · 11.21"
            badgeColor={COLORS.harmonicGreen}
            src="screenshots/lean-blog.png"
            height={isPortrait ? 526 : 590}
            imgStyle={{
              objectPosition: '48% 36%',
              transform: isPortrait ? 'scale(1.52)' : 'scale(1.42)',
              transformOrigin: '48% 38%',
            }}
            highlightNote="Lean FRO & Mathlib 联合声明：“We have full confidence that Alpöge's proof is correct.”"
            highlightColor={COLORS.harmonicGreen}
            opacity={leanBlogIn}
            translateY={(1 - leanBlogIn) * 22}
          />

          <div style={{ position: 'relative' }}>
            <BrowserWindow
              isPortrait={isPortrait}
              url="math.mit.edu/~drew/grh/"
              badgeText="MIT 独立复核全通过"
              badgeColor={COLORS.primeCyan}
              src="screenshots/mit-grh.png"
              height={isPortrait ? 526 : 590}
              imgStyle={{
                objectPosition: '48% 68%',
                transform: isPortrait ? 'scale(1.50)' : 'scale(1.38)',
                transformOrigin: '48% 72%',
              }}
              highlightNote="175,187 个文件零错误通过 · 多套独立校验程序复核 · 仅用到三条最基础的数学公理"
              highlightColor={COLORS.primeCyan}
              opacity={mitIn}
              translateY={(1 - mitIn) * 22}
            />

            {/* Verified stamp overlay */}
            <div
              style={{
                position: 'absolute',
                top: isPortrait ? 78 : 66,
                right: 22,
                opacity: sealPop,
                transform: `rotate(6deg) scale(${1.25 - 0.25 * sealPop})`,
                padding: isPortrait ? '12px 24px' : '10px 20px',
                borderRadius: 14,
                backgroundColor: 'rgba(5, 8, 20, 0.92)',
                border: `2px solid ${COLORS.harmonicGreen}`,
                boxShadow: `0 0 28px ${COLORS.harmonicGreenGlow}`,
                color: COLORS.harmonicGreen,
                fontFamily: FONTS.mono,
                fontSize: isPortrait ? 25 : 20,
                fontWeight: 800,
                letterSpacing: 1.5,
              }}
            >
              ✓ ALL CHECKS PASS
            </div>
          </div>
        </div>
      )}
    </MathStage>
  );
};
