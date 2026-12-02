import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from '@vibe-motion/motion-library';
import hourglassSeal from '../assets/hourglass-seal.jpg';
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

export const Scene5Rules: React.FC<SceneProps> = ({
  durationInFrames = 1172,
  globalStartFrame = 2984,
  totalDurationFrames = 4898,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = getSceneLineTimings('rules');

  const line2Start = lines[1]?.startFrame ?? 220;
  const line3Start = lines[2]?.startFrame ?? 520;
  const line4Start = lines[3]?.startFrame ?? 830;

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

  // Countdown timeline scrub from 2026 -> 2034 synced to Rule 2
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

  // Active rule highlight
  const activeRule =
    frame >= line4Start ? 3 : frame >= line3Start ? 2 : frame >= line2Start ? 1 : 0;

  return (
    <HalftoneStage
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
          gap: 48,
          height: '100%',
          alignItems: 'center',
          paddingTop: 4,
        }}
      >
        {/* Left Column: Hourglass & Sealed Will + 2026->2034 Hard Stop Bar */}
        <div
          style={{
            width: 500,
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          <HalftonePrintFrame
            src={hourglassSeal}
            width={500}
            height={375}
            delay={6}
            bordered={false}
            multiply
            kenBurns
            caption="SELF-LIQUIDATING TRUST · 限时散尽机制"
          />

          {/* Animated 2026 -> 2034.12.31 Deadline Track */}
          <div
            style={{
              border: `3px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '20px 22px',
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
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: 2,
                  color: HALFTONE_THEME.inkMuted,
                }}
              >
                HARD DEADLINE · 清零时间轴
              </span>
              <span
                style={{
                  backgroundColor: HALFTONE_THEME.ink,
                  color: HALFTONE_THEME.paperBright,
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 18,
                  fontWeight: 900,
                  padding: '3px 10px',
                }}
              >
                {currentYear}
              </span>
            </div>

            {/* Track */}
            <div
              style={{
                position: 'relative',
                marginTop: 22,
                marginBottom: 14,
                height: 16,
                border: `2px solid ${HALFTONE_THEME.ink}`,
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
                fontSize: 15,
                fontWeight: 800,
              }}
            >
              <span>2026.12 遗产启动</span>
              <span>2034.12.31 全部捐完</span>
            </div>

            <div
              style={{
                marginTop: 12,
                paddingTop: 10,
                borderTop: `1.5px dashed ${HALFTONE_THEME.hairline}`,
                fontSize: 15,
                lineHeight: 1.45,
                color: HALFTONE_THEME.inkSoft,
              }}
            >
              注：至 2034 年底长女苏西将年满 81 岁，硬性期限确保全部伯克希尔股份在子女主导期散尽。
            </div>
          </div>
        </div>

        {/* Right Column: Three Governance Iron Rules */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <KineticHeadline delay={8} fontSize={46}>
              防范内耗与机构僵化的「三条铁律」
            </KineticHeadline>
            <EditorialRule delay={18} thickness={3} double />
          </div>

          {/* RULE 01: Unanimous Consent */}
          <div
            style={{
              position: 'relative',
              border: `${activeRule === 1 ? 3.5 : 2}px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '20px 24px',
              boxShadow:
                activeRule === 1
                  ? `9px 9px 0px ${HALFTONE_THEME.ink}`
                  : `4px 4px 0px rgba(12, 12, 12, 0.16)`,
              opacity: interpolate(r1Enter, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(r1Enter, [0, 1], [24, 0])}px)`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span
                  style={{
                    backgroundColor: HALFTONE_THEME.ink,
                    color: HALFTONE_THEME.paperBright,
                    fontFamily: EDITORIAL_FONTS.mono,
                    fontSize: 18,
                    fontWeight: 900,
                    padding: '4px 12px',
                  }}
                >
                  铁律 01
                </span>
                <span
                  style={{
                    fontFamily: EDITORIAL_FONTS.serif,
                    fontSize: 28,
                    fontWeight: 900,
                  }}
                >
                  全票一致同意（Unanimous Consent）
                </span>
              </div>

              {/* 3/3 Unanimous Check Seals */}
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
                        padding: '4px 10px',
                        fontFamily: EDITORIAL_FONTS.mono,
                        fontSize: 14,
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
                marginTop: 10,
                fontSize: 18,
                lineHeight: 1.5,
                color: HALFTONE_THEME.inkSoft,
              }}
            >
              慈善信托的每一笔拨款必须由三子女 <b>3/3 全票一致通过</b>——既保证共同监督，也让子女能轻松回绝外部无休止的游说与施压。
            </div>
          </div>

          {/* RULE 02: 2034 Hard Stop */}
          <div
            style={{
              position: 'relative',
              border: `${activeRule === 2 ? 3.5 : 2}px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '20px 24px',
              boxShadow:
                activeRule === 2
                  ? `9px 9px 0px ${HALFTONE_THEME.ink}`
                  : `4px 4px 0px rgba(12, 12, 12, 0.16)`,
              opacity: interpolate(r2Enter, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(r2Enter, [0, 1], [24, 0])}px)`,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span
                  style={{
                    backgroundColor: HALFTONE_THEME.ink,
                    color: HALFTONE_THEME.paperBright,
                    fontFamily: EDITORIAL_FONTS.mono,
                    fontSize: 18,
                    fontWeight: 900,
                    padding: '4px 12px',
                  }}
                >
                  铁律 02
                </span>
                <span
                  style={{
                    fontFamily: EDITORIAL_FONTS.serif,
                    fontSize: 28,
                    fontWeight: 900,
                  }}
                >
                  限时散尽清零（最迟 2034.12.31）
                </span>
              </div>

              <InkStampBadge
                text="2034 清零"
                delay={line3Start + 16}
                rotateDeg={-3}
                style={{ padding: '4px 14px' }}
              />
            </div>
            <div
              style={{
                marginTop: 10,
                fontSize: 18,
                lineHeight: 1.5,
                color: HALFTONE_THEME.inkSoft,
              }}
            >
              从 2024 年 6 月约定的「身后约 10 年捐完」进一步锁定至 <b>2034 年 12 月 31 日</b>，杜绝基金会无限期膨胀成养活官僚的永续机构。
            </div>
          </div>

          {/* RULE 03: Transparency + 3 Successor Trustees */}
          <div
            style={{
              position: 'relative',
              border: `${activeRule === 3 ? 3.5 : 2}px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '20px 24px',
              boxShadow:
                activeRule === 3
                  ? `9px 9px 0px ${HALFTONE_THEME.ink}`
                  : `4px 4px 0px rgba(12, 12, 12, 0.16)`,
              opacity: interpolate(r3Enter, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(r3Enter, [0, 1], [24, 0])}px)`,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                bottom: 0,
                width: 14,
              }}
            >
              <HalftoneDotBlock dotRadius={2} spacing={6} opacity={0.85} />
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <span
                style={{
                  backgroundColor: HALFTONE_THEME.ink,
                  color: HALFTONE_THEME.paperBright,
                  fontFamily: EDITORIAL_FONTS.mono,
                  fontSize: 18,
                  fontWeight: 900,
                  padding: '4px 12px',
                }}
              >
                铁律 03
              </span>
              <span
                style={{
                  fontFamily: EDITORIAL_FONTS.serif,
                  fontSize: 28,
                  fontWeight: 900,
                }}
              >
                生前透明公开 + 三名候补受托人
              </span>
            </div>
            <div
              style={{
                marginTop: 10,
                paddingRight: 20,
                fontSize: 18,
                lineHeight: 1.5,
                color: HALFTONE_THEME.inkSoft,
              }}
            >
              生前即让成熟子女提前阅读遗嘱、消除身后纷争；更在 2024 感恩节信中感叹 <b>“Father Time always wins”</b>，提前备妥三名年轻候补受托人接棒。
            </div>
          </div>
        </div>
      </div>
    </HalftoneStage>
  );
};
