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

const SUMMARY_CARDS = [
  {
    figure: '$72B+',
    label: '生前累计慈善捐赠',
    note: '含盖茨基金会约 $47.9B',
    inverted: false,
  },
  {
    figure: '99.5%',
    label: '身后财富归于慈善',
    note: '仅约 0.5% 留给家族个人',
    inverted: true,
  },
  {
    figure: '4 家基金会',
    label: '三子女全票受托',
    note: '不再流入盖茨基金会',
    inverted: true,
  },
  {
    figure: '2034.12',
    label: '限时散尽硬期限',
    note: '预设三名候补受托人兜底',
    inverted: false,
  },
];

export const MobileScene6Outro: React.FC<SceneProps> = ({
  durationInFrames = 442,
  globalStartFrame = 2105,
  totalDurationFrames = 2547,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = getSceneLineTimings('outro');

  const line2Start = lines[1]?.startFrame ?? 155;
  const line3Start = lines[2]?.startFrame ?? 328;

  const tributeEnter = spring({
    frame: Math.max(0, frame - line2Start),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const ledgerEnter = spring({
    frame: Math.max(0, frame - line3Start),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  return (
    <MobileHalftoneStage
      indexLabel="06 / 06"
      chapter="九十六年传奇 · 蓝图全览"
      sourceCitation="Berkshire Hathaway · Forbes · WSJ · Fortune · Time"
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
        {/* TOP ROW: Compact Memorial Portrait + Title & Stamp */}
        <div
          style={{
            display: 'flex',
            gap: 32,
            alignItems: 'center',
          }}
        >
          <div style={{ flexShrink: 0 }}>
            <HalftonePrintFrame
              src={buffettPortrait}
              width={295}
              height={380}
              delay={4}
              multiply={false}
            />
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div
              style={{
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: 3,
                borderTop: `3px solid ${HALFTONE_THEME.ink}`,
                borderBottom: `3px solid ${HALFTONE_THEME.ink}`,
                padding: '8px 4px',
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <span>1930</span>
              <span>━━━━━━</span>
              <span>2026</span>
            </div>

            <KineticHeadline delay={8} fontSize={54}>
              不留世袭王朝
            </KineticHeadline>
            <KineticHeadline delay={14} fontSize={54}>
              只留信任蓝图
            </KineticHeadline>

            <div style={{ marginTop: 4 }}>
              <InkStampBadge
                text="99.5% 归还社会"
                delay={18}
                rotateDeg={-3}
                inverted
                style={{ padding: '10px 22px' }}
              />
            </div>
          </div>
        </div>

        <EditorialRule delay={12} thickness={3.5} double />

        {/* MIDDLE: 2x2 Bold Oversized Monochrome Summary Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 20,
          }}
        >
          {SUMMARY_CARDS.map((card, idx) => {
            const enter = spring({
              frame: Math.max(0, frame - (10 + idx * 8)),
              fps,
              config: SPRING_PRESETS.snappy,
            });
            return (
              <div
                key={card.figure}
                style={{
                  border: `3px solid ${HALFTONE_THEME.ink}`,
                  backgroundColor: card.inverted
                    ? HALFTONE_THEME.ink
                    : HALFTONE_THEME.paperBright,
                  color: card.inverted
                    ? HALFTONE_THEME.paperBright
                    : HALFTONE_THEME.ink,
                  padding: '24px 24px',
                  boxShadow: `7px 7px 0px rgba(12, 12, 12, 0.2)`,
                  opacity: interpolate(enter, [0, 1], [0, 1]),
                  transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
                }}
              >
                <div
                  style={{
                    fontFamily: EDITORIAL_FONTS.mono,
                    fontSize: 54,
                    fontWeight: 900,
                    lineHeight: 1.05,
                  }}
                >
                  {card.figure}
                </div>
                <div
                  style={{
                    marginTop: 10,
                    fontFamily: EDITORIAL_FONTS.serif,
                    fontSize: 31,
                    fontWeight: 900,
                  }}
                >
                  {card.label}
                </div>
                <div
                  style={{
                    marginTop: 6,
                    fontSize: 22,
                    fontWeight: 600,
                    opacity: card.inverted ? 0.86 : 0.74,
                  }}
                >
                  {card.note}
                </div>
              </div>
            );
          })}
        </div>

        {/* BOTTOM: Greg Abel Official Tribute + Primary Sources Strip */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div
            style={{
              position: 'relative',
              border: `3.5px solid ${HALFTONE_THEME.ink}`,
              backgroundColor: HALFTONE_THEME.paperBright,
              padding: '24px 28px 24px 40px',
              boxShadow: `8px 8px 0px ${HALFTONE_THEME.ink}`,
              opacity: interpolate(tributeEnter, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(tributeEnter, [0, 1], [18, 0])}px)`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: 18,
                borderRight: `2.5px solid ${HALFTONE_THEME.ink}`,
              }}
            >
              <HalftoneDotBlock dotRadius={2.2} spacing={6} opacity={0.9} />
            </div>
            <div
              style={{
                fontFamily: EDITORIAL_FONTS.serif,
                fontSize: 32,
                fontWeight: 900,
                lineHeight: 1.45,
              }}
            >
              “历史将铭记沃伦为史上最伟大的投资者……更是一位从未停止学习与传授的智者。”
            </div>
            <div
              style={{
                marginTop: 10,
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 19,
                fontWeight: 800,
                color: HALFTONE_THEME.inkMuted,
              }}
            >
              — GREG ABEL, BERKSHIRE CEO · 2026.12.01 (TIME)
            </div>
          </div>

          <div
            style={{
              borderTop: `2.5px solid ${HALFTONE_THEME.ink}`,
              paddingTop: 14,
              opacity: interpolate(ledgerEnter, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(ledgerEnter, [0, 1], [12, 0])}px)`,
            }}
          >
            <div
              style={{
                fontFamily: EDITORIAL_FONTS.mono,
                fontSize: 18,
                fontWeight: 900,
                letterSpacing: 1.5,
              }}
            >
              VERIFIED PRIMARY SOURCES · 权威信源依据
            </div>
            <div
              style={{
                marginTop: 6,
                fontSize: 21,
                lineHeight: 1.48,
                color: HALFTONE_THEME.inkSoft,
                fontWeight: 600,
              }}
            >
              Berkshire Hathaway 官方讣告 &amp; 2024/2025 感恩节信 · Wall Street Journal · Fortune · Forbes · Gates Foundation · Time · AP News
            </div>
          </div>
        </div>
      </div>
    </MobileHalftoneStage>
  );
};
