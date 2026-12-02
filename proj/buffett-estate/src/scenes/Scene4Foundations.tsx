import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from '@vibe-motion/motion-library';
import trustHands from '../assets/trust-pillars-hands.jpg';
import { HalftoneStage } from '../components/HalftoneStage';
import {
  EditorialRule,
  HalftoneDotBlock,
  HalftonePrintFrame,
  KineticHeadline,
} from '../components/HalftonePrimitives';
import { EDITORIAL_FONTS, HALFTONE_THEME } from '../theme';
import { getSceneLineTimings } from '../utils/timing';

interface SceneProps {
  durationInFrames?: number;
  globalStartFrame?: number;
  totalDurationFrames?: number;
}

const TRUSTEES = [
  { name: '苏西', en: 'Susan', role: '长女 · 受托人' },
  { name: '霍华德', en: 'Howard', role: '长子 · 受托人' },
  { name: '彼得', en: 'Peter', role: '次子 · 受托人' },
];

const FOUNDATIONS = [
  {
    idx: '01',
    name: '苏珊·汤普森·巴菲特基金会',
    en: 'The Susan Thompson Buffett Foundation',
    steward: '以亡妻命名 · 苏西任主席',
    focus: '全球及本土生殖健康服务、内布拉斯加州大学生奖学金项目',
  },
  {
    idx: '02',
    name: '舍伍德基金会',
    en: 'The Sherwood Foundation',
    steward: '长女苏西主理',
    focus: '聚焦奥马哈及内布拉斯加州儿童早期教育、社区服务与社会公平',
  },
  {
    idx: '03',
    name: '霍华德·G·巴菲特基金会',
    en: 'The Howard G. Buffett Foundation',
    steward: '长子霍华德主理',
    focus: '全球粮食安全、农业发展、冲突缓解与国际人道援助',
  },
  {
    idx: '04',
    name: 'NoVo 基金会',
    en: 'NoVo Foundation',
    steward: '次子彼得与妻子主理',
    focus: '全球女性与女童赋权、原住民社区支持与草根社区发展',
  },
];

export const Scene4Foundations: React.FC<SceneProps> = ({
  durationInFrames = 851,
  globalStartFrame = 2148,
  totalDurationFrames = 4898,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = getSceneLineTimings('foundations');

  const line2Start = lines[1]?.startFrame ?? 230;
  const line3Start = lines[2]?.startFrame ?? 420;
  const line3Dur = Math.max(120, (lines[2]?.endFrame ?? 820) - line3Start);

  // Flow connector line draw progress
  const flowProg = spring({
    frame: Math.max(0, frame - (line2Start - 10)),
    fps,
    config: SPRING_PRESETS.smooth,
  });

  // Determine which foundation is being highlighted sequentially during Line 3
  const activeFoundationIdx =
    frame >= line3Start
      ? Math.min(3, Math.floor(((frame - line3Start) / line3Dur) * 4))
      : -1;

  return (
    <HalftoneStage
      indexLabel="04 / 06"
      chapter="三位受托人 · 四大家族基金会"
      sourceCitation="伯克希尔 2024/2025 感恩节公开信 · Fortune · AP News"
      durationInFrames={durationInFrames}
      globalStartFrame={globalStartFrame}
      totalDurationFrames={totalDurationFrames}
    >
      <div
        style={{
          display: 'flex',
          gap: 48,
          height: '100%',
          alignItems: 'center',
          paddingTop: 4,
        }}
      >
        {/* Left Column: 3 Hands & 4 Beams Illustration + 3 Trustees Roster */}
        <div
          style={{
            width: 550,
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          <HalftonePrintFrame
            src={trustHands}
            width={550}
            height={412}
            delay={6}
            bordered={false}
            multiply
            kenBurns
            caption="THREE STEWARDS · ONE KEY · FOUR FOUNDATIONS"
          />

          {/* Three Children Trustees Plaque */}
          <div
            style={{
              border: `3px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '18px 20px',
              boxShadow: `7px 7px 0px ${HALFTONE_THEME.ink}`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
                paddingBottom: 10,
                borderBottom: `1.5px solid ${HALFTONE_THEME.ink}`,
              }}
            >
              <span
                style={{
                  fontFamily: EDITORIAL_FONTS.serif,
                  fontSize: 22,
                  fontWeight: 900,
                }}
              >
                三子女角色：受托人，非私有继承人
              </span>
              <span
                style={{
                  backgroundColor: HALFTONE_THEME.ink,
                  color: HALFTONE_THEME.paperBright,
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 13,
                  fontWeight: 700,
                  padding: '3px 8px',
                }}
              >
                TRUSTEES
              </span>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              {TRUSTEES.map((t, idx) => {
                const pop = spring({
                  frame: Math.max(0, frame - (16 + idx * 10)),
                  fps,
                  config: SPRING_PRESETS.snappy,
                });
                return (
                  <div
                    key={t.name}
                    style={{
                      flex: 1,
                      border: `2px solid ${HALFTONE_THEME.ink}`,
                      backgroundColor: HALFTONE_THEME.paper,
                      padding: '10px 10px',
                      textAlign: 'center',
                      opacity: interpolate(pop, [0, 1], [0, 1]),
                      transform: `translateY(${interpolate(pop, [0, 1], [14, 0])}px)`,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: EDITORIAL_FONTS.serif,
                        fontSize: 22,
                        fontWeight: 900,
                      }}
                    >
                      {t.name}
                    </div>
                    <div
                      style={{
                        marginTop: 2,
                        fontFamily: EDITORIAL_FONTS.mono,
                        fontSize: 13,
                        fontWeight: 700,
                        color: HALFTONE_THEME.inkSoft,
                      }}
                    >
                      {t.en}
                    </div>
                    <div
                      style={{
                        marginTop: 3,
                        fontSize: 13,
                        fontWeight: 600,
                        color: HALFTONE_THEME.inkMuted,
                      }}
                    >
                      {t.role}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Charitable Trust Hub + 4 Family Foundations Grid */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <KineticHeadline delay={8} fontSize={44}>
              剩余股份全部定向流向「四大家族基金会」
            </KineticHeadline>
            <EditorialRule delay={18} thickness={2.5} />
          </div>

          {/* Flow Hub Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: HALFTONE_THEME.ink,
              color: HALFTONE_THEME.paperBright,
              padding: '12px 22px',
              opacity: interpolate(flowProg, [0, 1], [0, 1]),
              transform: `scaleX(${interpolate(flowProg, [0, 1], [0.92, 1])})`,
            }}
          >
            <span style={{ fontFamily: EDITORIAL_FONTS.mono, fontSize: 16, fontWeight: 700, letterSpacing: 1.5 }}>
              BERKSHIRE HATHAWAY SHARES (99.5%)
            </span>
            <span style={{ fontFamily: EDITORIAL_FONTS.mono, fontSize: 18 }}>━━▶</span>
            <span style={{ fontFamily: EDITORIAL_FONTS.serif, fontSize: 22, fontWeight: 900 }}>
              遗嘱慈善信托 · 四向分配
            </span>
          </div>

          {/* 4 Stacked Monochrome Editorial Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {FOUNDATIONS.map((f, idx) => {
              const cardDelay = line2Start + 4 + idx * 8;
              const enter = spring({
                frame: Math.max(0, frame - cardDelay),
                fps,
                config: SPRING_PRESETS.snappy,
              });
              const isHighlighted = activeFoundationIdx === idx;

              return (
                <div
                  key={f.idx}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'stretch',
                    border: `${isHighlighted ? 3.5 : 2}px solid ${HALFTONE_THEME.ink}`,
                    backgroundColor: isHighlighted
                      ? HALFTONE_THEME.ink
                      : HALFTONE_THEME.paperBright,
                    color: isHighlighted
                      ? HALFTONE_THEME.paperBright
                      : HALFTONE_THEME.ink,
                    boxShadow: isHighlighted
                      ? `8px 8px 0px rgba(12, 12, 12, 0.35)`
                      : `4px 4px 0px rgba(12, 12, 12, 0.14)`,
                    opacity: interpolate(enter, [0, 1], [0, 1]),
                    transform: `translateX(${interpolate(enter, [0, 1], [34, 0])}px) scale(${isHighlighted ? 1.015 : 1})`,
                  }}
                >
                  {/* Index Column */}
                  <div
                    style={{
                      width: 72,
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRight: `2px solid ${isHighlighted ? HALFTONE_THEME.paperBright : HALFTONE_THEME.ink}`,
                      position: 'relative',
                      overflow: 'hidden',
                    }}
                  >
                    {!isHighlighted && (
                      <div style={{ position: 'absolute', inset: 0, opacity: 0.16 }}>
                        <HalftoneDotBlock dotRadius={2} spacing={6} />
                      </div>
                    )}
                    <span
                      style={{
                        position: 'relative',
                        fontFamily: EDITORIAL_FONTS.mono,
                        fontSize: 28,
                        fontWeight: 900,
                      }}
                    >
                      {f.idx}
                    </span>
                  </div>

                  {/* Body */}
                  <div
                    style={{
                      flex: 1,
                      padding: '13px 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                        gap: 12,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: EDITORIAL_FONTS.serif,
                          fontSize: 24,
                          fontWeight: 900,
                        }}
                      >
                        {f.name}
                      </span>
                      <span
                        style={{
                          fontFamily: EDITORIAL_FONTS.mono,
                          fontSize: 14,
                          fontWeight: 700,
                          opacity: isHighlighted ? 0.85 : 0.65,
                        }}
                      >
                        {f.steward}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 17,
                        lineHeight: 1.4,
                        opacity: isHighlighted ? 0.94 : 0.84,
                      }}
                    >
                      {f.focus}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </HalftoneStage>
  );
};
