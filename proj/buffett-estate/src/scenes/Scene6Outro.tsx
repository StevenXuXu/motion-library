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

const SUMMARY_CARDS = [
  {
    figure: '$72B+',
    label: '生前累计慈善捐赠',
    note: '含盖茨基金会约 $47.9B（Forbes / 官方披露）',
    inverted: false,
  },
  {
    figure: '99.5%',
    label: '身后剩余财富归慈善',
    note: '仅约 0.5% 留给家族个人（2024 感恩节信）',
    inverted: true,
  },
  {
    figure: '4 家基金会',
    label: '三子女全票受托分配',
    note: '不再流入盖茨基金会，全部转向家族慈善',
    inverted: true,
  },
  {
    figure: '2034.12.31',
    label: '全部股份散尽硬期限',
    note: '预设三名年轻候补受托人兜底执行',
    inverted: false,
  },
];

export const Scene6Outro: React.FC<SceneProps> = ({
  durationInFrames = 757,
  globalStartFrame = 4141,
  totalDurationFrames = 4898,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = getSceneLineTimings('outro');

  const line2Start = lines[1]?.startFrame ?? 215;
  const line3Start = lines[2]?.startFrame ?? 485;

  const tributeEnter = spring({
    frame: Math.max(0, frame - line2Start),
    fps,
    config: SPRING_PRESETS.smooth,
  });

  const ledgerEnter = spring({
    frame: Math.max(0, frame - line3Start),
    fps,
    config: SPRING_PRESETS.smooth,
  });

  return (
    <HalftoneStage
      indexLabel="06 / 06"
      chapter="九十六年传奇 · 遗产蓝图全览"
      sourceCitation="Berkshire Hathaway · Forbes · WSJ · Fortune · Time"
      durationInFrames={durationInFrames}
      globalStartFrame={globalStartFrame}
      totalDurationFrames={totalDurationFrames}
    >
      <div
        style={{
          display: 'flex',
          gap: 50,
          height: '100%',
          alignItems: 'center',
          paddingTop: 6,
        }}
      >
        {/* Left Column: Framed Memorial Halftone Portrait */}
        <div
          style={{
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
          }}
        >
          <HalftonePrintFrame
            src={buffettPortrait}
            width={430}
            height={565}
            delay={4}
            multiply={false}
            caption="IN MEMORIAM · WARREN E. BUFFETT"
          />

          <div
            style={{
              width: 430,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: `2.5px solid ${HALFTONE_THEME.ink}`,
              borderBottom: `2.5px solid ${HALFTONE_THEME.ink}`,
              padding: '10px 6px',
              fontFamily: EDITORIAL_FONTS.mono,
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: 3,
            }}
          >
            <span>1930</span>
            <span>━━━━━━━━━━</span>
            <span>2026</span>
          </div>
        </div>

        {/* Right Column: 2x2 Summary Grid + Greg Abel Tribute + Verified Source Ledger */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <KineticHeadline delay={6} fontSize={46}>
              不留世袭王朝，只留信任蓝图
            </KineticHeadline>
            <InkStampBadge
              text="99.5% 归还社会"
              delay={14}
              rotateDeg={3}
              style={{ padding: '6px 16px' }}
            />
          </div>

          <EditorialRule delay={10} thickness={2.5} double />

          {/* 2x2 Monochrome Metric Summary Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 18,
            }}
          >
            {SUMMARY_CARDS.map((card, idx) => {
              const enter = spring({
                frame: Math.max(0, frame - (8 + idx * 8)),
                fps,
                config: SPRING_PRESETS.snappy,
              });
              return (
                <div
                  key={card.figure}
                  style={{
                    border: `2.5px solid ${HALFTONE_THEME.ink}`,
                    backgroundColor: card.inverted
                      ? HALFTONE_THEME.ink
                      : HALFTONE_THEME.paperBright,
                    color: card.inverted
                      ? HALFTONE_THEME.paperBright
                      : HALFTONE_THEME.ink,
                    padding: '18px 22px',
                    boxShadow: `6px 6px 0px rgba(12, 12, 12, 0.2)`,
                    opacity: interpolate(enter, [0, 1], [0, 1]),
                    transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: EDITORIAL_FONTS.mono,
                      fontSize: 38,
                      fontWeight: 900,
                      lineHeight: 1.05,
                    }}
                  >
                    {card.figure}
                  </div>
                  <div
                    style={{
                      marginTop: 6,
                      fontFamily: EDITORIAL_FONTS.serif,
                      fontSize: 22,
                      fontWeight: 900,
                    }}
                  >
                    {card.label}
                  </div>
                  <div
                    style={{
                      marginTop: 4,
                      fontSize: 15,
                      opacity: card.inverted ? 0.82 : 0.72,
                    }}
                  >
                    {card.note}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Greg Abel Tribute Quote (Line 2) */}
          <div
            style={{
              position: 'relative',
              border: `2.5px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '18px 24px 18px 34px',
              opacity: interpolate(tributeEnter, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(tributeEnter, [0, 1], [20, 0])}px)`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 14,
                borderRight: `2px solid ${HALFTONE_THEME.ink}`,
              }}
            >
              <HalftoneDotBlock dotRadius={2} spacing={6} opacity={0.9} />
            </div>
            <div
              style={{
                fontFamily: EDITORIAL_FONTS.serif,
                fontSize: 23,
                fontWeight: 900,
                lineHeight: 1.45,
                color: HALFTONE_THEME.ink,
              }}
            >
              “历史将铭记沃伦为史上最伟大的投资者……而认识他的人更会记住一位从未停止学习与传授的智者。”
            </div>
            <div
              style={{
                marginTop: 8,
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 14,
                fontWeight: 700,
                color: HALFTONE_THEME.inkMuted,
              }}
            >
              — GREG ABEL, BERKSHIRE HATHAWAY CEO · 2026.12.01 官方悼词 (TIME)
            </div>
          </div>

          {/* Archival Bibliography Strip (Line 3) */}
          <div
            style={{
              borderTop: `2px solid ${HALFTONE_THEME.ink}`,
              paddingTop: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
              opacity: interpolate(ledgerEnter, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(ledgerEnter, [0, 1], [12, 0])}px)`,
            }}
          >
            <div
              style={{
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: 1.8,
                color: HALFTONE_THEME.ink,
              }}
            >
              VERIFIED PRIMARY SOURCES · 本文案全部事实依据
            </div>
            <div
              style={{
                fontSize: 15,
                lineHeight: 1.5,
                color: HALFTONE_THEME.inkSoft,
              }}
            >
              Berkshire Hathaway 官方讣告 (2026.12.01) &amp; 2024/2025 感恩节公开信 · Wall Street Journal (2024.06) · Fortune (1986 &amp; 2024–2026) · Forbes · Gates Foundation 官方数据 · Time · The Guardian · AP News
            </div>
          </div>
        </div>
      </div>
    </HalftoneStage>
  );
};
