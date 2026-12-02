import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from '@vibe-motion/motion-library';
import hourglassSeal from '../../assets/hourglass-seal.jpg';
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

export const MobileScene5Rules: React.FC<SceneProps> = ({
  durationInFrames = 524,
  globalStartFrame = 1593,
  totalDurationFrames = 2547,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = getSceneLineTimings('rules');

  const line2Start = lines[1]?.startFrame ?? 99;
  const line3Start = lines[2]?.startFrame ?? 233;
  const line4Start = lines[3]?.startFrame ?? 377;

  const r1Enter = spring({
    frame: Math.max(0, frame - line2Start),
    fps,
    config: SPRING_PRESETS.snappy,
  });
  const r2Enter = spring({
    frame: Math.max(0, frame - line3Start),
    fps,
    config: SPRING_PRESETS.snappy,
  });
  const r3Enter = spring({
    frame: Math.max(0, frame - line4Start),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const timelineProg = interpolate(
    frame,
    [line3Start + 4, line3Start + 68],
    [0, 1],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );
  const currentYear = Math.round(interpolate(timelineProg, [0, 1], [2026, 2034]));

  const activeRule =
    frame >= line4Start ? 3 : frame >= line3Start ? 2 : frame >= line2Start ? 1 : 0;

  return (
    <MobileHalftoneStage
      indexLabel="05 / 06"
      chapter="遗嘱里的「三条铁律」"
      sourceCitation="2024.11.25 感恩节信 · WSJ · Fortune · CNBC"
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
        {/* TOP ROW: Compact Hourglass Print (Left) + Animated 2026->2034 Deadline Box (Right) */}
        <div
          style={{
            display: 'flex',
            gap: 24,
            alignItems: 'center',
          }}
        >
          <div style={{ flexShrink: 0 }}>
            <HalftonePrintFrame
              src={hourglassSeal}
              width={435}
              height={326}
              delay={4}
              bordered={false}
              multiply
              kenBurns
            />
          </div>

          <div
            style={{
              flex: 1,
              border: `3.5px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '22px 24px',
              boxShadow: `8px 8px 0px ${HALFTONE_THEME.ink}`,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 19,
                  fontWeight: 800,
                  letterSpacing: 1.5,
                  color: HALFTONE_THEME.inkMuted,
                }}
              >
                清零倒计时
              </span>
              <span
                style={{
                  backgroundColor: HALFTONE_THEME.ink,
                  color: HALFTONE_THEME.paperBright,
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 32,
                  fontWeight: 900,
                  padding: '4px 14px',
                }}
              >
                {currentYear}
              </span>
            </div>

            <div
              style={{
                marginTop: 18,
                marginBottom: 12,
                height: 20,
                border: `2.5px solid ${HALFTONE_THEME.ink}`,
                backgroundColor: HALFTONE_THEME.paper,
              }}
            >
              <div
                style={{
                  width: `${timelineProg * 100}%`,
                  height: '100%',
                  backgroundColor: HALFTONE_THEME.ink,
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 19,
                fontWeight: 900,
              }}
            >
              <span>2026 启动</span>
              <span>2034.12.31 清零</span>
            </div>

            <div
              style={{
                marginTop: 12,
                paddingTop: 10,
                borderTop: `1.5px dashed ${HALFTONE_THEME.hairline}`,
                fontSize: 21,
                lineHeight: 1.4,
                fontWeight: 600,
                color: HALFTONE_THEME.inkSoft,
              }}
            >
              至 2034 年底苏西年满 81 岁，确保股份在子女主导期内捐完
            </div>
          </div>
        </div>

        {/* SECTION TITLE + THREE LARGE STACKED GOVERNANCE RULE CARDS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <KineticHeadline delay={6} fontSize={52}>
              防范内耗与僵化的「三条铁律」
            </KineticHeadline>
            <EditorialRule delay={14} thickness={3.5} double />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* RULE 01 */}
          <div
            style={{
              border: `${activeRule === 1 ? 4 : 2.5}px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '24px 26px',
              boxShadow:
                activeRule === 1
                  ? `10px 10px 0px ${HALFTONE_THEME.ink}`
                  : `5px 5px 0px rgba(12, 12, 12, 0.16)`,
              opacity: interpolate(r1Enter, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(r1Enter, [0, 1], [22, 0])}px)`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span
                  style={{
                    backgroundColor: HALFTONE_THEME.ink,
                    color: HALFTONE_THEME.paperBright,
                    fontFamily: EDITORIAL_FONTS.mono,
                    fontSize: 22,
                    fontWeight: 900,
                    padding: '6px 14px',
                  }}
                >
                  铁律 01
                </span>
                <span
                  style={{
                    fontFamily: EDITORIAL_FONTS.serif,
                    fontSize: 36,
                    fontWeight: 900,
                  }}
                >
                  3/3 全票一致同意
                </span>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                {['苏西', '霍华德', '彼得'].map((child, cIdx) => {
                  const checkPop = spring({
                    frame: Math.max(0, frame - (line2Start + 12 + cIdx * 10)),
                    fps,
                    config: SPRING_PRESETS.snappy,
                  });
                  return (
                    <div
                      key={child}
                      style={{
                        border: `2px solid ${HALFTONE_THEME.ink}`,
                        backgroundColor: HALFTONE_THEME.ink,
                        color: HALFTONE_THEME.paperBright,
                        padding: '5px 12px',
                        fontFamily: EDITORIAL_FONTS.mono,
                        fontSize: 19,
                        fontWeight: 800,
                        opacity: interpolate(checkPop, [0, 1], [0, 1]),
                        transform: `scale(${interpolate(checkPop, [0, 1], [1.3, 1])})`,
                      }}
                    >
                      {child} ✓
                    </div>
                  );
                })}
              </div>
            </div>
            <div
              style={{
                marginTop: 14,
                fontSize: 28,
                lineHeight: 1.5,
                color: HALFTONE_THEME.inkSoft,
                fontWeight: 600,
              }}
            >
              每笔慈善拨款必须由三子女 <b>全票一致通过</b>，既互相监督，也能轻松挡住外界游说施压。
            </div>
          </div>

          {/* RULE 02 */}
          <div
            style={{
              border: `${activeRule === 2 ? 4 : 2.5}px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '24px 26px',
              boxShadow:
                activeRule === 2
                  ? `10px 10px 0px ${HALFTONE_THEME.ink}`
                  : `5px 5px 0px rgba(12, 12, 12, 0.16)`,
              opacity: interpolate(r2Enter, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(r2Enter, [0, 1], [22, 0])}px)`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span
                  style={{
                    backgroundColor: HALFTONE_THEME.ink,
                    color: HALFTONE_THEME.paperBright,
                    fontFamily: EDITORIAL_FONTS.mono,
                    fontSize: 22,
                    fontWeight: 900,
                    padding: '6px 14px',
                  }}
                >
                  铁律 02
                </span>
                <span
                  style={{
                    fontFamily: EDITORIAL_FONTS.serif,
                    fontSize: 36,
                    fontWeight: 900,
                  }}
                >
                  2034.12.31 限时清零
                </span>
              </div>

              <InkStampBadge
                text="2034 清零"
                delay={line3Start + 14}
                rotateDeg={-4}
                style={{ padding: '5px 14px' }}
              />
            </div>
            <div
              style={{
                marginTop: 14,
                fontSize: 28,
                lineHeight: 1.5,
                color: HALFTONE_THEME.inkSoft,
                fontWeight: 600,
              }}
            >
              从「身后约 10 年捐完」进一步锁定至 <b>2034 年底硬性截止</b>，绝不让基金会沦为永续官僚机构。
            </div>
          </div>

          {/* RULE 03 */}
          <div
            style={{
              position: 'relative',
              border: `${activeRule === 3 ? 4 : 2.5}px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '24px 36px 24px 26px',
              boxShadow:
                activeRule === 3
                  ? `10px 10px 0px ${HALFTONE_THEME.ink}`
                  : `5px 5px 0px rgba(12, 12, 12, 0.16)`,
              opacity: interpolate(r3Enter, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(r3Enter, [0, 1], [22, 0])}px)`,
              overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 18 }}>
              <HalftoneDotBlock dotRadius={2.2} spacing={6} opacity={0.88} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span
                style={{
                  backgroundColor: HALFTONE_THEME.ink,
                  color: HALFTONE_THEME.paperBright,
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 22,
                  fontWeight: 900,
                  padding: '6px 14px',
                }}
              >
                铁律 03
              </span>
              <span
                style={{
                  fontFamily: EDITORIAL_FONTS.serif,
                  fontSize: 36,
                  fontWeight: 900,
                }}
              >
                公开遗嘱 + 三名候补
              </span>
            </div>
            <div
              style={{
                marginTop: 14,
                fontSize: 28,
                lineHeight: 1.5,
                color: HALFTONE_THEME.inkSoft,
                fontWeight: 600,
              }}
            >
              生前即让子女审阅遗嘱消除猜忌；更感叹 <b>“Father Time always wins”</b>，预设三名年轻候补受托人兜底。
            </div>
          </div>
          </div>
        </div>
      </div>
    </MobileHalftoneStage>
  );
};
