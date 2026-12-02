import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from '@vibe-motion/motion-library';
import buffettOffice from '../../assets/buffett-omaha-office.jpg';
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

export const MobileScene3GatesPivot: React.FC<SceneProps> = ({
  durationInFrames = 420,
  globalStartFrame = 688,
  totalDurationFrames = 2547,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = getSceneLineTimings('gatesPivot');

  const line2Start = lines[1]?.startFrame ?? 120;
  const line3Start = lines[2]?.startFrame ?? 260;

  const bar1Prog = spring({
    frame: Math.max(0, frame - line2Start),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const bar2Prog = spring({
    frame: Math.max(0, frame - (line2Start + 14)),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const bar3Enter = spring({
    frame: Math.max(0, frame - line3Start),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const lifetimeVal = interpolate(bar1Prog, [0, 1], [0, 72]);
  const gatesVal = interpolate(bar2Prog, [0, 1], [0, 47.9]);

  return (
    <MobileHalftoneStage
      indexLabel="03 / 06"
      chapter="历史转向 · 告别盖茨基金会"
      sourceCitation="Forbes · Gates Foundation · 2024.06 WSJ 专访"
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
        {/* TOP: Headline + Framed Omaha Desk Portrait */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <KineticHeadline delay={4} fontSize={58}>
            生前已捐超 720 亿美元
          </KineticHeadline>
          <KineticHeadline delay={12} fontSize={48}>
            但身后不再捐给盖茨基金会
          </KineticHeadline>
          <EditorialRule delay={18} thickness={3.5} double />
        </div>

        {/* Wide Framed Omaha Office Illustration */}
        <div style={{ alignSelf: 'center', marginTop: 4 }}>
          <HalftonePrintFrame
            src={buffettOffice}
            width={960}
            height={520}
            delay={6}
            multiply={false}
            objectPosition="center 22%"
            caption="OMAHA DESK · 2006 承诺捐款 ━━▶ 2024 遗嘱转向家族慈善"
          />
        </div>

        {/* MIDDLE: Oversized Monochrome Giving Ledger Bars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {/* Bar 1: Lifetime Giving */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              opacity: interpolate(bar1Prog, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }),
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
              }}
            >
              <span style={{ fontSize: 30, fontWeight: 800 }}>
                ① 生前累计慈善捐赠（Forbes）
              </span>
              <span
                style={{
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 48,
                  fontWeight: 900,
                }}
              >
                ${Math.round(lifetimeVal)}B+
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 54,
                border: `3px solid ${HALFTONE_THEME.ink}`,
                backgroundColor: HALFTONE_THEME.paperBright,
              }}
            >
              <div
                style={{
                  width: `${bar1Prog * 100}%`,
                  height: '100%',
                  backgroundColor: HALFTONE_THEME.ink,
                }}
              />
            </div>
          </div>

          {/* Bar 2: Gates Foundation Cumulative */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              opacity: interpolate(bar2Prog, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }),
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
              }}
            >
              <span style={{ fontSize: 30, fontWeight: 800 }}>
                ② 其中：捐给盖茨基金会（2006起）
              </span>
              <span
                style={{
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 48,
                  fontWeight: 900,
                }}
              >
                ${gatesVal.toFixed(1)}B
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 54,
                border: `3px solid ${HALFTONE_THEME.ink}`,
                backgroundColor: HALFTONE_THEME.paperBright,
                position: 'relative',
              }}
            >
              <div
                style={{
                  width: `${bar2Prog * 66.5}%`,
                  height: '100%',
                  borderRight: `3px solid ${HALFTONE_THEME.ink}`,
                  overflow: 'hidden',
                }}
              >
                <HalftoneDotBlock dotRadius={2.8} spacing={7} opacity={0.95} />
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM: Dramatic $0 Post-Death Pivot Card + Stamp */}
        <div
          style={{
            border: `3.5px solid ${HALFTONE_THEME.ink}`,
            backgroundColor: HALFTONE_THEME.paperBright,
            padding: '24px 28px',
            boxShadow: `10px 10px 0px ${HALFTONE_THEME.ink}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            opacity: interpolate(bar3Enter, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(bar3Enter, [0, 1], [22, 0])}px)`,
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 19,
                fontWeight: 800,
                letterSpacing: 1.5,
                color: HALFTONE_THEME.inkMuted,
              }}
            >
              2024.06 《华尔街日报》专访确认
            </div>
            <div
              style={{
                marginTop: 6,
                fontFamily: EDITORIAL_FONTS.serif,
                fontSize: 42,
                fontWeight: 900,
                lineHeight: 1.15,
              }}
            >
              身后盖茨基金会：$0
            </div>
            <div
              style={{
                marginTop: 8,
                fontSize: 25,
                lineHeight: 1.4,
                color: HALFTONE_THEME.inkSoft,
                fontWeight: 600,
              }}
            >
              剩余千亿遗产全部转向家族主导的慈善基金会体系。
            </div>
          </div>

          <div style={{ flexShrink: 0 }}>
            <InkStampBadge
              text="身后止步"
              subtext="$0 ESTATE"
              delay={line3Start + 14}
              rotateDeg={-6}
              inverted
              style={{ padding: '12px 22px' }}
            />
          </div>
        </div>
      </div>
    </MobileHalftoneStage>
  );
};
