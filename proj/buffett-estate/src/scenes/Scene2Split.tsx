import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from '@vibe-motion/motion-library';
import wealthScale from '../assets/wealth-balance-scale.jpg';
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

export const Scene2Split: React.FC<SceneProps> = ({
  durationInFrames = 733,
  globalStartFrame = 671,
  totalDurationFrames = 4898,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = getSceneLineTimings('split');

  const line2Start = lines[1]?.startFrame ?? 260;
  const line3Start = lines[2]?.startFrame ?? 460;

  // Dramatic 99.5% bar wipe synced to Line 1
  const barProg = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.85 },
  });
  const charityPct = interpolate(barProg, [0, 1], [0, 99.5]);
  const familyPct = interpolate(barProg, [0, 1], [0, 0.5]);

  const quoteCardEnter = spring({
    frame: Math.max(0, frame - line2Start),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const quoteBodyEnter = spring({
    frame: Math.max(0, frame - line3Start),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  return (
    <HalftoneStage
      indexLabel="02 / 06"
      chapter="核心分配比例 · 99.5% vs 0.5%"
      sourceCitation="2024.11.25 感恩节公开信 · 1986 《Fortune》 专访"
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
          paddingTop: 6,
          paddingBottom: 8,
        }}
      >
        {/* TOP SECTION: Oversized Monochrome Proportion Bar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
            }}
          >
            <KineticHeadline delay={4} fontSize={46}>
              几乎全部归还社会：99.5% 慈善，0.5% 留家族
            </KineticHeadline>
            <div
              style={{
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: 1.5,
                color: HALFTONE_THEME.inkMuted,
              }}
            >
              BERKSHIRE HATHAWAY ESTATE ALLOCATION
            </div>
          </div>

          {/* 99.5% vs 0.5% Graphic Bar */}
          <div style={{ position: 'relative', paddingTop: 6 }}>
            <div
              style={{
                display: 'flex',
                width: '100%',
                height: 92,
                border: `3.5px solid ${HALFTONE_THEME.ink}`,
                backgroundColor: HALFTONE_THEME.paperBright,
                boxShadow: `8px 8px 0px rgba(12, 12, 12, 0.22)`,
                overflow: 'hidden',
              }}
            >
              {/* 99.5% Solid Black Ink + Subtle Halftone Edge Strip */}
              <div
                style={{
                  width: `${charityPct}%`,
                  height: '100%',
                  backgroundColor: HALFTONE_THEME.ink,
                  color: HALFTONE_THEME.paperBright,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 32px',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
                  <span
                    style={{
                      fontFamily: EDITORIAL_FONTS.mono,
                      fontSize: 54,
                      fontWeight: 900,
                      letterSpacing: -1,
                    }}
                  >
                    {charityPct.toFixed(1)}%
                  </span>
                  <span
                    style={{
                      fontFamily: EDITORIAL_FONTS.serif,
                      fontSize: 28,
                      fontWeight: 700,
                      letterSpacing: 1.5,
                    }}
                  >
                    慈善信托与四大家族慈善基金会
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: EDITORIAL_FONTS.mono,
                    fontSize: 16,
                    letterSpacing: 2,
                    opacity: 0.78,
                    whiteSpace: 'nowrap',
                  }}
                >
                  PHILANTHROPIC TRUST
                </div>
              </div>

              {/* 0.5% Sliver Highlight */}
              <div
                style={{
                  flex: 1,
                  height: '100%',
                  backgroundColor: HALFTONE_THEME.paperBright,
                  borderLeft: `3px solid ${HALFTONE_THEME.ink}`,
                }}
              />
            </div>

            {/* Callout pointer to the tiny 0.5% sliver on the far right */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 10,
                fontFamily: EDITORIAL_FONTS.sans,
                fontSize: 18,
                fontWeight: 600,
                color: HALFTONE_THEME.inkSoft,
              }}
            >
              <span>
                ▲ 巴菲特生前持有的伯克希尔股票占其总财富的 99.5%，全部用于慈善捐赠
              </span>
              <span
                style={{
                  backgroundColor: HALFTONE_THEME.paperBright,
                  border: `2px solid ${HALFTONE_THEME.ink}`,
                  padding: '4px 14px',
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontWeight: 800,
                  color: HALFTONE_THEME.ink,
                }}
              >
                ▲ 仅约 {familyPct.toFixed(1)}% 留给子女作为个人遗产
              </span>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION: Left Balance Scale Halftone Illustration + Right 1986 Fortune Quote */}
        <div
          style={{
            display: 'flex',
            gap: 48,
            alignItems: 'center',
            flex: 1,
            marginTop: 22,
          }}
        >
          {/* Left: Tipped Balance Scale Illustration */}
          <div style={{ flexShrink: 0, position: 'relative' }}>
            <HalftonePrintFrame
              src={wealthScale}
              width={590}
              height={442}
              delay={20}
              bordered={false}
              multiply
              kenBurns
              caption="99.5% 公益回馈社会  vs  0.5% 适度家庭支持"
            />
          </div>

          {/* Right: 1986 Fortune Magazine Philosophy & Pull Quote */}
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
              opacity: interpolate(quoteCardEnter, [0, 1], [0, 1]),
              transform: `translateX(${interpolate(quoteCardEnter, [0, 1], [30, 0])}px)`,
            }}
          >
            {/* Context Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div
                style={{
                  display: 'inline-block',
                  backgroundColor: HALFTONE_THEME.ink,
                  color: HALFTONE_THEME.paperBright,
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 15,
                  fontWeight: 700,
                  letterSpacing: 2,
                  padding: '6px 14px',
                }}
              >
                1986.09.29 · FORTUNE MAGAZINE
              </div>
              <InkStampBadge
                text="拒绝世袭王朝"
                subtext="NO DYNASTIC WEALTH"
                delay={line2Start + 14}
                rotateDeg={3}
              />
            </div>

            <div
              style={{
                fontFamily: EDITORIAL_FONTS.serif,
                fontSize: 28,
                fontWeight: 900,
                color: HALFTONE_THEME.ink,
              }}
            >
              《你应该把财产全部留给孩子吗？》
            </div>

            <EditorialRule delay={line2Start + 10} thickness={2} />

            {/* Pull Quote Block (Revealed at Line 3) */}
            <div
              style={{
                position: 'relative',
                border: `3px solid ${HALFTONE_THEME.ink}`,
                backgroundColor: HALFTONE_THEME.paperBright,
                padding: '28px 32px 26px 40px',
                boxShadow: `10px 10px 0px ${HALFTONE_THEME.ink}`,
                opacity: interpolate(quoteBodyEnter, [0, 1], [0, 1]),
                transform: `translateY(${interpolate(quoteBodyEnter, [0, 1], [24, 0])}px)`,
              }}
            >
              {/* Left halftone accent strip */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 16,
                  borderRight: `2px solid ${HALFTONE_THEME.ink}`,
                }}
              >
                <HalftoneDotBlock dotRadius={2.2} spacing={6} opacity={0.9} />
              </div>

              <div
                style={{
                  fontFamily: EDITORIAL_FONTS.serif,
                  fontSize: 34,
                  fontWeight: 900,
                  lineHeight: 1.42,
                  color: HALFTONE_THEME.ink,
                }}
              >
                “给孩子留下的钱，应该足够让他们做自己想做的事，却不足以让他们无所事事。”
              </div>

              <div
                style={{
                  marginTop: 14,
                  paddingTop: 12,
                  borderTop: `1.5px dashed ${HALFTONE_THEME.hairline}`,
                  fontFamily: EDITORIAL_FONTS.serif,
                  fontStyle: 'italic',
                  fontSize: 19,
                  lineHeight: 1.45,
                  color: HALFTONE_THEME.inkSoft,
                }}
              >
                “Enough money so that they would feel they could do anything, but not so much that they could do nothing.”
              </div>

              <div
                style={{
                  marginTop: 10,
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 14,
                  fontWeight: 700,
                  color: HALFTONE_THEME.inkMuted,
                }}
              >
                — WARREN BUFFETT · 1986 《FORTUNE》 专访，并于 2024 年感恩节公开信重申
              </div>
            </div>
          </div>
        </div>
      </div>
    </HalftoneStage>
  );
};
