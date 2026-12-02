import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from '@vibe-motion/motion-library';
import wealthScale from '../../assets/wealth-balance-scale.jpg';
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

export const MobileScene2Split: React.FC<SceneProps> = ({
  durationInFrames = 415,
  globalStartFrame = 285,
  totalDurationFrames = 2547,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = getSceneLineTimings('split');

  const line2Start = lines[1]?.startFrame ?? 150;
  const line3Start = lines[2]?.startFrame ?? 293;

  const barProg = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.85 },
  });
  const charityPct = interpolate(barProg, [0, 1], [0, 99.5]);
  const familyPct = interpolate(barProg, [0, 1], [0, 0.5]);

  const quoteHeaderEnter = spring({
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
    <MobileHalftoneStage
      indexLabel="02 / 06"
      chapter="核心比例 · 99.5% vs 0.5%"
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
          paddingBottom: 6,
        }}
      >
        {/* TOP: Oversized 99.5% vs 0.5% Bar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <KineticHeadline delay={4} fontSize={54}>
            几乎全部归还社会：
          </KineticHeadline>

          {/* Giant Monochrome Proportion Bar */}
          <div
            style={{
              display: 'flex',
              width: '100%',
              height: 112,
              border: `4px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              boxShadow: `9px 9px 0px rgba(12, 12, 12, 0.22)`,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${charityPct}%`,
                height: '100%',
                backgroundColor: HALFTONE_THEME.ink,
                color: HALFTONE_THEME.paperBright,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 28px',
                overflow: 'hidden',
              }}
            >
              <span
                style={{
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 66,
                  fontWeight: 900,
                  letterSpacing: -1.5,
                }}
              >
                {charityPct.toFixed(1)}%
              </span>
              <span
                style={{
                  fontFamily: EDITORIAL_FONTS.serif,
                  fontSize: 34,
                  fontWeight: 900,
                  whiteSpace: 'nowrap',
                }}
              >
                全部归慈善信托与基金会
              </span>
            </div>
            <div
              style={{
                flex: 1,
                height: '100%',
                backgroundColor: HALFTONE_THEME.paperBright,
                borderLeft: `3px solid ${HALFTONE_THEME.ink}`,
              }}
            />
          </div>

          {/* 0.5% Family Callout Strip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <span
              style={{
                fontSize: 24,
                fontWeight: 700,
                color: HALFTONE_THEME.inkSoft,
              }}
            >
              ▲ 伯克希尔持股占总财富 99.5%
            </span>
            <span
              style={{
                backgroundColor: HALFTONE_THEME.paperBright,
                border: `3px solid ${HALFTONE_THEME.ink}`,
                padding: '8px 18px',
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 24,
                fontWeight: 900,
              }}
            >
              ▲ 仅约 {familyPct.toFixed(1)}% 留给子女
            </span>
          </div>
        </div>

        {/* MIDDLE: Centered Halftone Balance Scale Illustration (Multiply fused onto newsprint) */}
        <div
          style={{
            position: 'relative',
            alignSelf: 'center',
            marginTop: 4,
            marginBottom: 4,
          }}
        >
          <HalftonePrintFrame
            src={wealthScale}
            width={650}
            height={470}
            delay={10}
            bordered={false}
            multiply
            kenBurns
          />

          <div style={{ position: 'absolute', top: 14, right: -30, zIndex: 10 }}>
            <InkStampBadge
              text="拒绝世袭王朝"
              subtext="NO DYNASTY"
              delay={line2Start + 10}
              rotateDeg={6}
              style={{ padding: '10px 20px' }}
            />
          </div>
        </div>

        {/* BOTTOM: Oversized 1986 Fortune Quote Card */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            opacity: interpolate(quoteHeaderEnter, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(quoteHeaderEnter, [0, 1], [22, 0])}px)`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div
              style={{
                backgroundColor: HALFTONE_THEME.ink,
                color: HALFTONE_THEME.paperBright,
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: 1.8,
                padding: '7px 16px',
              }}
            >
              1986.09.29 · 《FORTUNE》 专访
            </div>
            <div
              style={{
                fontFamily: EDITORIAL_FONTS.serif,
                fontSize: 24,
                fontWeight: 800,
                color: HALFTONE_THEME.inkSoft,
              }}
            >
              2024 感恩节信重申
            </div>
          </div>

          <EditorialRule delay={line2Start + 6} thickness={2.5} />

          <div
            style={{
              position: 'relative',
              border: `3.5px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '28px 30px 26px 44px',
              boxShadow: `10px 10px 0px ${HALFTONE_THEME.ink}`,
              opacity: interpolate(quoteBodyEnter, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(quoteBodyEnter, [0, 1], [20, 0])}px)`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 20,
                borderRight: `2.5px solid ${HALFTONE_THEME.ink}`,
              }}
            >
              <HalftoneDotBlock dotRadius={2.4} spacing={6} opacity={0.92} />
            </div>

            <div
              style={{
                fontFamily: EDITORIAL_FONTS.serif,
                fontSize: 40,
                fontWeight: 900,
                lineHeight: 1.42,
                color: HALFTONE_THEME.ink,
              }}
            >
              “给孩子留下的钱，够他们做想做的事，却不足以让他们无所事事。”
            </div>

            <div
              style={{
                marginTop: 14,
                paddingTop: 12,
                borderTop: `1.5px dashed ${HALFTONE_THEME.hairline}`,
                fontFamily: EDITORIAL_FONTS.serif,
                fontStyle: 'italic',
                fontSize: 23,
                lineHeight: 1.42,
                color: HALFTONE_THEME.inkSoft,
              }}
            >
              “Enough money so that they would feel they could do anything, but not so much that they could do nothing.”
            </div>
          </div>
        </div>
      </div>
    </MobileHalftoneStage>
  );
};
