import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from '@vibe-motion/motion-library';
import buffettPortrait from '../../assets/buffett-portrait.jpg';
import { MobileHalftoneStage } from '../MobileHalftoneStage';
import {
  EditorialRule,
  HalftoneDotBlock,
  HalftonePrintFrame,
  InkStampBadge,
  KineticHeadline,
} from '../../components/HalftonePrimitives';
import { EDITORIAL_FONTS, HALFTONE_THEME } from '../../theme';
import { getSceneLineTimings } from '../../utils/timing';

interface SceneProps {
  durationInFrames?: number;
  globalStartFrame?: number;
  totalDurationFrames?: number;
}

export const MobileScene1Intro: React.FC<SceneProps> = ({
  durationInFrames = 297,
  globalStartFrame = 0,
  totalDurationFrames = 2547,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = getSceneLineTimings('intro');

  const line2Start = lines[1]?.startFrame ?? 107;
  const line3Start = lines[2]?.startFrame ?? 211;

  const badgeEnter = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const kpi1Enter = spring({
    frame: Math.max(0, frame - 18),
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
    [line2Start + 2, line2Start + 34],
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
    <MobileHalftoneStage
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
          flexDirection: 'column',
          height: '100%',
          justifyContent: 'space-between',
          paddingTop: 8,
          paddingBottom: 8,
        }}
      >
        {/* TOP: Breaking Ribbon + Oversized Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              alignSelf: 'flex-start',
              gap: 12,
              backgroundColor: HALFTONE_THEME.ink,
              color: HALFTONE_THEME.paperBright,
              padding: '8px 20px',
              fontFamily: EDITORIAL_FONTS.mono,
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: 2,
              opacity: interpolate(badgeEnter, [0, 1], [0, 1]),
              transform: `translateX(${interpolate(badgeEnter, [0, 1], [-20, 0])}px)`,
            }}
          >
            <span>● SPECIAL DISPATCH</span>
            <span style={{ opacity: 0.45 }}>|</span>
            <span>OMAHA · 2026.12.01</span>
          </div>

          <KineticHeadline delay={6} fontSize={78}>
            巴菲特辞世之后
          </KineticHeadline>
          <KineticHeadline delay={14} fontSize={62}>
            他的遗产是怎么分配的？
          </KineticHeadline>

          <EditorialRule delay={20} thickness={4} double />
        </div>

        {/* CENTER: Hero Halftone Buffett Portrait + Overlapping Age Stamp */}
        <div
          style={{
            position: 'relative',
            alignSelf: 'center',
            marginTop: 6,
            marginBottom: 6,
          }}
        >
          <HalftonePrintFrame
            src={buffettPortrait}
            width={540}
            height={665}
            delay={4}
            multiply={false}
            caption="WARREN E. BUFFETT · 1930 — 2026"
          />

          <div style={{ position: 'absolute', top: -18, right: -46, zIndex: 10 }}>
            <InkStampBadge
              text="享年 96 岁"
              subtext="DEC 1, 2026"
              delay={14}
              rotateDeg={6}
              inverted
              style={{ padding: '12px 24px' }}
            />
          </div>
        </div>

        {/* BOTTOM: Side-by-Side Large KPI Boxes + Central Question Strip */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', gap: 20 }}>
            {/* Box 1: Passing Date */}
            <div
              style={{
                flex: 1,
                border: `3px solid ${HALFTONE_THEME.ink}`,
                backgroundColor: HALFTONE_THEME.paperBright,
                padding: '20px 22px',
                boxShadow: `7px 7px 0px ${HALFTONE_THEME.ink}`,
                opacity: interpolate(kpi1Enter, [0, 1], [0, 1]),
                transform: `translateY(${interpolate(kpi1Enter, [0, 1], [20, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 18,
                  fontWeight: 700,
                  letterSpacing: 1.5,
                  color: HALFTONE_THEME.inkMuted,
                }}
              >
                官方讣告 · 平静辞世
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: EDITORIAL_FONTS.serif,
                  fontSize: 48,
                  fontWeight: 900,
                  lineHeight: 1.1,
                }}
              >
                2026.12.01
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontSize: 23,
                  lineHeight: 1.4,
                  color: HALFTONE_THEME.inkSoft,
                  fontWeight: 600,
                }}
              >
                CEO 已平稳交棒格雷格·阿贝尔
              </div>
            </div>

            {/* Box 2: Net Worth */}
            <div
              style={{
                flex: 1,
                border: `3px solid ${HALFTONE_THEME.ink}`,
                backgroundColor: HALFTONE_THEME.ink,
                color: HALFTONE_THEME.paperBright,
                padding: '20px 22px',
                opacity: interpolate(kpi2Enter, [0, 1], [0, 1]),
                transform: `translateY(${interpolate(kpi2Enter, [0, 1], [20, 0])}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 18,
                  fontWeight: 700,
                  letterSpacing: 1.5,
                  opacity: 0.78,
                }}
              >
                FORBES 估值净资产
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 56,
                  fontWeight: 900,
                  lineHeight: 1.05,
                  letterSpacing: -1,
                }}
              >
                ${netWorthCount.toFixed(1)}B
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontSize: 23,
                  lineHeight: 1.4,
                  opacity: 0.92,
                  fontWeight: 600,
                }}
              >
                折合超 1 万亿元人民币
              </div>
            </div>
          </div>

          {/* Central Question Bar */}
          <div
            style={{
              position: 'relative',
              border: `3px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '20px 26px 20px 36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              opacity: interpolate(questionEnter, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(questionEnter, [0, 1], [18, 0])}px)`,
            }}
          >
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 16 }}>
              <HalftoneDotBlock dotRadius={2.2} spacing={6} opacity={0.95} />
            </div>
            <div
              style={{
                fontFamily: EDITORIAL_FONTS.serif,
                fontSize: 32,
                fontWeight: 900,
                lineHeight: 1.35,
              }}
            >
              子女分多少？盖茨还拿吗？有哪些铁律？
            </div>
            <div
              style={{
                flexShrink: 0,
                width: 56,
                height: 56,
                backgroundColor: HALFTONE_THEME.ink,
                color: HALFTONE_THEME.paperBright,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 32,
                fontWeight: 900,
              }}
            >
              →
            </div>
          </div>
        </div>
      </div>
    </MobileHalftoneStage>
  );
};
