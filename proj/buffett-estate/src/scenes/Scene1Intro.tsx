import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from '@vibe-motion/motion-library';
import buffettPortrait from '../assets/buffett-portrait.jpg';
import { HalftoneStage } from '../components/HalftoneStage';
import {
  EditorialRule,
  HalftoneDotBlock,
  HalftonePrintFrame,
  InkStampBadge,
  KineticHeadline,
} from '../components/HalftonePrimitives';
import { EDITORIAL_FONTS, HALFTONE_THEME } from '../theme';
import { getSceneLineTimings } from '../utils/timing';

interface SceneProps {
  durationInFrames?: number;
  globalStartFrame?: number;
  totalDurationFrames?: number;
}

export const Scene1Intro: React.FC<SceneProps> = ({
  durationInFrames = 686,
  globalStartFrame = 0,
  totalDurationFrames = 4898,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = getSceneLineTimings('intro');

  const line2Start = lines[1]?.startFrame ?? 220;
  const line3Start = lines[2]?.startFrame ?? 460;

  const badgeEnter = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const kpi1Enter = spring({
    frame: Math.max(0, frame - 20),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const kpi2Enter = spring({
    frame: Math.max(0, frame - line2Start),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const netWorthCount = interpolate(
    frame,
    [line2Start + 2, line2Start + 36],
    [0, 157.5],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );

  const questionEnter = spring({
    frame: Math.max(0, frame - line3Start),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  return (
    <HalftoneStage
      indexLabel="01 / 06"
      chapter="传奇落幕 · 遗产之问"
      sourceCitation="Berkshire Hathaway 官方讣告 (2026.12.01) · Forbes"
      durationInFrames={durationInFrames}
      globalStartFrame={globalStartFrame}
      totalDurationFrames={totalDurationFrames}
    >
      <div
        style={{
          display: 'flex',
          gap: 56,
          height: '100%',
          alignItems: 'center',
          paddingTop: 12,
        }}
      >
        {/* Left Column: Iconic Halftone Buffett Portrait */}
        <div
          style={{
            position: 'relative',
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
          }}
        >
          <HalftonePrintFrame
            src={buffettPortrait}
            width={500}
            height={660}
            delay={4}
            multiply={false}
            caption="WARREN E. BUFFETT · 1930.08.30 — 2026.12.01"
          />

          {/* Overlaid Editorial Issue Stamp */}
          <div style={{ position: 'absolute', top: -16, right: -22, zIndex: 10 }}>
            <InkStampBadge
              text="享年 96 岁"
              subtext="DEC 1, 2026"
              delay={14}
              rotateDeg={5}
              inverted
            />
          </div>
        </div>

        {/* Right Column: Broadsheet Headline + Verified Metrics + Central Question */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 24,
          }}
        >
          {/* Breaking News Ribbon */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              alignSelf: 'flex-start',
              gap: 14,
              backgroundColor: HALFTONE_THEME.ink,
              color: HALFTONE_THEME.paperBright,
              padding: '8px 20px',
              fontFamily: EDITORIAL_FONTS.mono,
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: 2.4,
              opacity: interpolate(badgeEnter, [0, 1], [0, 1]),
              transform: `translateX(${interpolate(badgeEnter, [0, 1], [-24, 0])}px)`,
            }}
          >
            <span>● SPECIAL DISPATCH</span>
            <span style={{ opacity: 0.45 }}>|</span>
            <span>BERKSHIRE HATHAWAY · OMAHA</span>
          </div>

          {/* Broadsheet Hero Headline */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <KineticHeadline delay={12} fontSize={74}>
              巴菲特辞世之后
            </KineticHeadline>
            <KineticHeadline delay={22} fontSize={62}>
              他的遗产是怎么分配的？
            </KineticHeadline>
          </div>

          <EditorialRule delay={30} thickness={3.5} double />

          {/* Two High-Contrast Verified Data Boxes */}
          <div style={{ display: 'flex', gap: 26, marginTop: 4 }}>
            {/* Box 1: Passing Date & Transition */}
            <div
              style={{
                flex: 1,
                border: `2.5px solid ${HALFTONE_THEME.ink}`,
                backgroundColor: HALFTONE_THEME.paperBright,
                padding: '22px 26px',
                boxShadow: `7px 7px 0px ${HALFTONE_THEME.ink}`,
                opacity: interpolate(kpi1Enter, [0, 1], [0, 1]),
                transform: `translateY(${interpolate(kpi1Enter, [0, 1], [24, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: 2,
                  color: HALFTONE_THEME.inkMuted,
                }}
              >
                OFFICIAL STATEMENT · 官方讣告
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: EDITORIAL_FONTS.serif,
                  fontSize: 44,
                  fontWeight: 900,
                  lineHeight: 1.1,
                }}
              >
                2026.12.01
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontSize: 18,
                  lineHeight: 1.5,
                  color: HALFTONE_THEME.inkSoft,
                  fontWeight: 500,
                }}
              >
                平静辞世，享年 96 岁；此前已将 CEO 交棒格雷格·阿贝尔，完成公司平稳过渡
              </div>
            </div>

            {/* Box 2: Forbes Net Worth */}
            <div
              style={{
                flex: 1,
                border: `2.5px solid ${HALFTONE_THEME.ink}`,
                backgroundColor: HALFTONE_THEME.ink,
                color: HALFTONE_THEME.paperBright,
                padding: '22px 26px',
                position: 'relative',
                overflow: 'hidden',
                opacity: interpolate(kpi2Enter, [0, 1], [0, 1]),
                transform: `translateY(${interpolate(kpi2Enter, [0, 1], [24, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: 2,
                  opacity: 0.72,
                }}
              >
                ESTIMATED NET WORTH · FORBES
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 52,
                  fontWeight: 800,
                  lineHeight: 1.05,
                  letterSpacing: -1,
                }}
              >
                ${netWorthCount.toFixed(1)}B
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontSize: 18,
                  lineHeight: 1.5,
                  opacity: 0.9,
                  fontWeight: 500,
                }}
              >
                约 1575 亿美元（折合超 1 万亿元人民币）的巨额个人资产
              </div>
            </div>
          </div>

          {/* Central Question Callout Strip (Synced to Line 3) */}
          <div
            style={{
              position: 'relative',
              marginTop: 6,
              border: `2.5px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paper,
              padding: '20px 28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
              opacity: interpolate(questionEnter, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(questionEnter, [0, 1], [20, 0])}px)`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 14,
              }}
            >
              <HalftoneDotBlock dotRadius={2} spacing={6} opacity={0.95} />
            </div>
            <div style={{ paddingLeft: 16 }}>
              <div
                style={{
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: 2,
                  color: HALFTONE_THEME.inkMuted,
                }}
              >
                FACT-CHECKED BREAKDOWN · 全部信息均源自公开信与权威媒体
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: EDITORIAL_FONTS.serif,
                  fontSize: 28,
                  fontWeight: 900,
                  color: HALFTONE_THEME.ink,
                }}
              >
                子女分到多少？盖茨基金会还能拿吗？遗嘱里有哪些铁律？
              </div>
            </div>
            <div
              style={{
                flexShrink: 0,
                width: 52,
                height: 52,
                backgroundColor: HALFTONE_THEME.ink,
                color: HALFTONE_THEME.paperBright,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 28,
                fontWeight: 800,
              }}
            >
              →
            </div>
          </div>
        </div>
      </div>
    </HalftoneStage>
  );
};
