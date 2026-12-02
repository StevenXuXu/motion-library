import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from '@vibe-motion/motion-library';
import trustHands from '../../assets/trust-pillars-hands.jpg';
import { MobileHalftoneStage } from '../MobileHalftoneStage';
import {
  HalftoneDotBlock,
  HalftonePrintFrame,
  KineticHeadline,
} from '../../components/HalftonePrimitives';
import { EDITORIAL_FONTS, HALFTONE_THEME } from '../../theme';
import { getSceneLineTimings } from '../../utils/timing';

interface SceneProps {
  durationInFrames?: number;
  globalStartFrame?: number;
  totalDurationFrames?: number;
}

const TRUSTEES = [
  { name: '苏西', en: 'Susan', role: '长女受托人' },
  { name: '霍华德', en: 'Howard', role: '长子受托人' },
  { name: '彼得', en: 'Peter', role: '次子受托人' },
];

const FOUNDATIONS = [
  {
    idx: '01',
    name: '苏珊·汤普森·巴菲特基金会',
    steward: '以亡妻命名 · 苏西任主席',
    focus: '生殖健康服务与内布拉斯加州奖学金',
  },
  {
    idx: '02',
    name: '舍伍德基金会',
    steward: '长女苏西主理',
    focus: '儿童早期教育、社区服务与社会公平',
  },
  {
    idx: '03',
    name: '霍华德·G·巴菲特基金会',
    steward: '长子霍华德主理',
    focus: '全球粮食安全、农业与人道冲突缓解',
  },
  {
    idx: '04',
    name: 'NoVo 基金会',
    steward: '次子彼得与妻子主理',
    focus: '女性与女童赋权、原住民与社区发展',
  },
];

export const MobileScene4Foundations: React.FC<SceneProps> = ({
  durationInFrames = 509,
  globalStartFrame = 1096,
  totalDurationFrames = 2547,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = getSceneLineTimings('foundations');

  const line2Start = lines[1]?.startFrame ?? 189;
  const line3Start = lines[2]?.startFrame ?? 259;
  const line3Dur = Math.max(120, (lines[2]?.endFrame ?? 499) - line3Start);

  const flowProg = spring({
    frame: Math.max(0, frame - (line2Start - 8)),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const activeFoundationIdx =
    frame >= line3Start
      ? Math.min(3, Math.floor(((frame - line3Start) / line3Dur) * 4))
      : -1;

  return (
    <MobileHalftoneStage
      indexLabel="04 / 06"
      chapter="三位受托人 · 四大基金会"
      sourceCitation="伯克希尔 2024/2025 感恩节信 · Fortune · AP News"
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
          paddingTop: 4,
          paddingBottom: 4,
        }}
      >
        {/* TOP: Illustration + 3 Trustees Roster */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ alignSelf: 'center' }}>
            <HalftonePrintFrame
              src={trustHands}
              width={560}
              height={390}
              delay={4}
              bordered={false}
              multiply
              kenBurns
            />
          </div>

          {/* 3 Children Trustees Card */}
          <div
            style={{
              border: `3px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '16px 20px',
              boxShadow: `7px 7px 0px ${HALFTONE_THEME.ink}`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <span
                style={{
                  fontFamily: EDITORIAL_FONTS.serif,
                  fontSize: 29,
                  fontWeight: 900,
                }}
              >
                三子女角色：共同受托，非私有继承
              </span>
              <span
                style={{
                  backgroundColor: HALFTONE_THEME.ink,
                  color: HALFTONE_THEME.paperBright,
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 18,
                  fontWeight: 800,
                  padding: '4px 12px',
                }}
              >
                TRUSTEES
              </span>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              {TRUSTEES.map((t, idx) => {
                const pop = spring({
                  frame: Math.max(0, frame - (14 + idx * 10)),
                  fps,
                  config: SPRING_PRESETS.snappy,
                });
                return (
                  <div
                    key={t.name}
                    style={{
                      flex: 1,
                      border: `2.5px solid ${HALFTONE_THEME.ink}`,
                      backgroundColor: HALFTONE_THEME.paper,
                      padding: '10px 8px',
                      textAlign: 'center',
                      opacity: interpolate(pop, [0, 1], [0, 1]),
                      transform: `translateY(${interpolate(pop, [0, 1], [14, 0])}px)`,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: EDITORIAL_FONTS.serif,
                        fontSize: 30,
                        fontWeight: 900,
                      }}
                    >
                      {t.name}
                    </div>
                    <div
                      style={{
                        fontFamily: EDITORIAL_FONTS.mono,
                        fontSize: 18,
                        fontWeight: 700,
                        color: HALFTONE_THEME.inkSoft,
                      }}
                    >
                      {t.en} · {t.role}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* BOTTOM: Trust Flow Bar + 4 Large Foundation Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <KineticHeadline delay={10} fontSize={40}>
              定向流向「四大家族基金会」
            </KineticHeadline>
          </div>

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
            <span
              style={{
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: 1,
              }}
            >
              99.5% 伯克希尔股份
            </span>
            <span style={{ fontFamily: EDITORIAL_FONTS.mono, fontSize: 22 }}>━━▶</span>
            <span
              style={{
                fontFamily: EDITORIAL_FONTS.serif,
                fontSize: 26,
                fontWeight: 900,
              }}
            >
              慈善信托 · 四向分配
            </span>
          </div>

          {/* 4 Large Stacked Foundation Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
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
                    display: 'flex',
                    alignItems: 'stretch',
                    border: `${isHighlighted ? 4 : 2.5}px solid ${HALFTONE_THEME.ink}`,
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
                    transform: `translateX(${interpolate(enter, [0, 1], [28, 0])}px) scale(${isHighlighted ? 1.015 : 1})`,
                  }}
                >
                  <div
                    style={{
                      width: 82,
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRight: `2.5px solid ${isHighlighted ? HALFTONE_THEME.paperBright : HALFTONE_THEME.ink}`,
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
                        fontSize: 34,
                        fontWeight: 900,
                      }}
                    >
                      {f.idx}
                    </span>
                  </div>

                  <div
                    style={{
                      flex: 1,
                      padding: '18px 22px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 7,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: EDITORIAL_FONTS.serif,
                          fontSize: 31,
                          fontWeight: 900,
                        }}
                      >
                        {f.name}
                      </span>
                      <span
                        style={{
                          fontFamily: EDITORIAL_FONTS.mono,
                          fontSize: 18,
                          fontWeight: 700,
                          opacity: isHighlighted ? 0.88 : 0.68,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {f.steward}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 25,
                        fontWeight: 600,
                        lineHeight: 1.35,
                        opacity: isHighlighted ? 0.96 : 0.86,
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
    </MobileHalftoneStage>
  );
};
