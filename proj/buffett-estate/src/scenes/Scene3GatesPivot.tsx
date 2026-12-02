import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from '@vibe-motion/motion-library';
import buffettOffice from '../assets/buffett-omaha-office.jpg';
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

export const Scene3GatesPivot: React.FC<SceneProps> = ({
  durationInFrames = 774,
  globalStartFrame = 1389,
  totalDurationFrames = 4898,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = getSceneLineTimings('gatesPivot');

  const line2Start = lines[1]?.startFrame ?? 210;
  const line3Start = lines[2]?.startFrame ?? 485;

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
    <HalftoneStage
      indexLabel="03 / 06"
      chapter="历史性转向 · 告别盖茨基金会"
      sourceCitation="Forbes · Gates Foundation 官方数据 · 2024.06 WSJ 专访"
      durationInFrames={durationInFrames}
      globalStartFrame={globalStartFrame}
      totalDurationFrames={totalDurationFrames}
    >
      <div
        style={{
          display: 'flex',
          gap: 54,
          height: '100%',
          alignItems: 'center',
          paddingTop: 6,
        }}
      >
        {/* Left Column: Giving Ledger & Dramatic Pivot */}
        <div
          style={{
            flex: 1.08,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div
              style={{
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: 2.5,
                color: HALFTONE_THEME.inkMuted,
              }}
            >
              2006 — 2026 PHILANTHROPIC LEDGER
            </div>
            <KineticHeadline delay={6} fontSize={54}>
              生前已捐超 720 亿美元
            </KineticHeadline>
            <KineticHeadline delay={16} fontSize={44}>
              但身后不再流向盖茨基金会
            </KineticHeadline>
          </div>

          <EditorialRule delay={24} thickness={3} double />

          {/* Bar 1: Total Lifetime Giving ($72B+) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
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
              <span style={{ fontSize: 22, fontWeight: 700 }}>
                ① 生前累计慈善捐赠（2006 — 2026）
              </span>
              <span
                style={{
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 34,
                  fontWeight: 900,
                }}
              >
                ${Math.round(lifetimeVal)}B+
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 44,
                border: `2.5px solid ${HALFTONE_THEME.ink}`,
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
            <div style={{ fontSize: 15, color: HALFTONE_THEME.inkMuted }}>
              信源：Forbes 2026 慈善捐赠统计（生前持续将伯克希尔股票转换为慈善捐赠）
            </div>
          </div>

          {/* Bar 2: Gates Foundation Cumulative ($47.9B) */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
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
              <span style={{ fontSize: 22, fontWeight: 700 }}>
                ② 其中：捐给比尔及梅琳达·盖茨基金会
              </span>
              <span
                style={{
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 34,
                  fontWeight: 900,
                }}
              >
                ${gatesVal.toFixed(1)}B
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 44,
                border: `2.5px solid ${HALFTONE_THEME.ink}`,
                backgroundColor: HALFTONE_THEME.paperBright,
                position: 'relative',
              }}
            >
              <div
                style={{
                  width: `${bar2Prog * 66.5}%`,
                  height: '100%',
                  borderRight: `2.5px solid ${HALFTONE_THEME.ink}`,
                  overflow: 'hidden',
                }}
              >
                <HalftoneDotBlock dotRadius={2.6} spacing={7} opacity={0.95} />
              </div>
            </div>
            <div style={{ fontSize: 15, color: HALFTONE_THEME.inkMuted }}>
              信源：Gates Foundation 官方披露（自 2006 年 6 月承诺起累计约 479 亿美元）
            </div>
          </div>

          {/* Bar 3: Post-Death Allocation to Gates Foundation ($0) + Stamp */}
          <div
            style={{
              position: 'relative',
              marginTop: 6,
              border: `3px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '22px 26px',
              boxShadow: `8px 8px 0px ${HALFTONE_THEME.ink}`,
              opacity: interpolate(bar3Enter, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(bar3Enter, [0, 1], [22, 0])}px)`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 20,
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: EDITORIAL_FONTS.mono,
                    fontSize: 14,
                    fontWeight: 700,
                    letterSpacing: 2,
                    color: HALFTONE_THEME.inkMuted,
                  }}
                >
                  ESTATE WILL DECISION · 2024.06 WSJ 专访确认
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontFamily: EDITORIAL_FONTS.serif,
                    fontSize: 30,
                    fontWeight: 900,
                    color: HALFTONE_THEME.ink,
                  }}
                >
                  巴菲特去世后，盖茨基金会：$0
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontSize: 18,
                    color: HALFTONE_THEME.inkSoft,
                    lineHeight: 1.45,
                  }}
                >
                  对盖茨基金会的捐赠随其生前画上句号，剩余千亿遗产全部转向家族主导的慈善架构。
                </div>
              </div>

              <div style={{ flexShrink: 0 }}>
                <InkStampBadge
                  text="身后止步"
                  subtext="$0 FROM ESTATE"
                  delay={line3Start + 16}
                  rotateDeg={-6}
                  inverted
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Omaha Desk Halftone Illustration + Context Note */}
        <div
          style={{
            flex: 0.92,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 22,
          }}
        >
          <HalftonePrintFrame
            src={buffettOffice}
            width={680}
            height={510}
            delay={12}
            multiply={false}
            caption="OMAHA DESK · 巴菲特生前通过年度感恩节信持续更新遗嘱规划"
          />

          <div
            style={{
              width: 680,
              borderTop: `2px solid ${HALFTONE_THEME.ink}`,
              borderBottom: `2px solid ${HALFTONE_THEME.ink}`,
              padding: '14px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backgroundColor: HALFTONE_THEME.paperMuted,
              fontFamily: EDITORIAL_FONTS.mono,
              fontSize: 16,
              fontWeight: 700,
            }}
          >
            <span>2006 承诺捐款</span>
            <span>───▶</span>
            <span>2024 宣布遗嘱转向</span>
            <span>───▶</span>
            <span>全部注入家族慈善体系</span>
          </div>
        </div>
      </div>
    </HalftoneStage>
  );
};
