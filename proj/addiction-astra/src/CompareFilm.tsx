import React from 'react';
import {Audio, Video} from '@remotion/media';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

export const COMPARE_FPS = 24000 / 1001;
export const COMPARE_DURATION_FRAMES = 1403;

const REVEAL_START_SECONDS = 7;
const REVEAL_DURATION_SECONDS = 1.2;

const FONT_LABEL =
  '"SF Pro Display", "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", sans-serif';

type LabelBadgeProps = {
  text: string;
  accentColor: string;
  accentGlow: string;
  borderColor: string;
  revealAfterSevenSeconds?: boolean;
  fontSize: number;
  height: number;
  paddingX: number;
  dotSize: number;
  gap: number;
};

const LabelBadge: React.FC<LabelBadgeProps> = ({
  text,
  accentColor,
  accentGlow,
  borderColor,
  revealAfterSevenSeconds = false,
  fontSize,
  height,
  paddingX,
  dotSize,
  gap,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  return (
    <div
      style={{
        height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          height,
          padding: `0 ${paddingX}px`,
          borderRadius: 999,
          display: 'inline-flex',
          alignItems: 'center',
          gap,
          backgroundColor: 'rgba(255, 255, 255, 0.085)',
          border: `1.5px solid ${borderColor}`,
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
          opacity: revealAfterSevenSeconds
            ? interpolate(
                frame,
                [
                  REVEAL_START_SECONDS * fps,
                  (REVEAL_START_SECONDS + REVEAL_DURATION_SECONDS) * fps,
                ],
                [0, 1],
                {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: Easing.out(Easing.cubic),
                },
              )
            : 1,
          translate: revealAfterSevenSeconds
            ? interpolate(
                frame,
                [
                  REVEAL_START_SECONDS * fps,
                  (REVEAL_START_SECONDS + REVEAL_DURATION_SECONDS) * fps,
                ],
                ['0px 10px', '0px 0px'],
                {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: Easing.out(Easing.cubic),
                },
              )
            : '0px 0px',
        }}
      >
        <span
          style={{
            width: dotSize,
            height: dotSize,
            borderRadius: '50%',
            backgroundColor: accentColor,
            boxShadow: `0 0 12px ${accentGlow}`,
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontFamily: FONT_LABEL,
            fontSize,
            fontWeight: 700,
            letterSpacing: revealAfterSevenSeconds ? '0.02em' : '0.08em',
            color: '#FFFFFF',
            lineHeight: 1,
            whiteSpace: 'nowrap',
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};

type VideoPanelProps = {
  src: string;
  width: number;
  height: number;
  label: string;
  accentColor: string;
  accentGlow: string;
  borderColor: string;
  revealAfterSevenSeconds?: boolean;
  labelHeight: number;
  labelGap: number;
  labelFontSize: number;
  labelPaddingX: number;
  dotSize: number;
  badgeGap: number;
};

const VideoPanel: React.FC<VideoPanelProps> = ({
  src,
  width,
  height,
  label,
  accentColor,
  accentGlow,
  borderColor,
  revealAfterSevenSeconds = false,
  labelHeight,
  labelGap,
  labelFontSize,
  labelPaddingX,
  dotSize,
  badgeGap,
}) => (
  <div
    style={{
      width,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: labelGap,
    }}
  >
    <LabelBadge
      text={label}
      accentColor={accentColor}
      accentGlow={accentGlow}
      borderColor={borderColor}
      revealAfterSevenSeconds={revealAfterSevenSeconds}
      fontSize={labelFontSize}
      height={labelHeight}
      paddingX={labelPaddingX}
      dotSize={dotSize}
      gap={badgeGap}
    />
    <div
      style={{
        width,
        height,
        borderRadius: 10,
        overflow: 'hidden',
        border: '1px solid rgba(255, 255, 255, 0.16)',
        boxShadow: '0 18px 44px rgba(0, 0, 0, 0.6)',
        backgroundColor: '#000000',
        position: 'relative',
      }}
    >
      <Video
        src={staticFile(src)}
        muted
        objectFit="cover"
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
    </div>
  </div>
);

const STUDIO_BG: React.CSSProperties = {
  background:
    'radial-gradient(ellipse 85% 75% at 50% 42%, #13131A 0%, #09090D 62%, #050507 100%)',
};

const ORIGINAL_BADGE = {
  label: '原视频',
  accentColor: '#FFFFFF',
  accentGlow: 'rgba(255, 255, 255, 0.75)',
  borderColor: 'rgba(255, 255, 255, 0.24)',
};

const ASTRA_BADGE = {
  label: 'GPT-6.3 Astra xhigh',
  accentColor: '#A78BFA',
  accentGlow: 'rgba(167, 139, 250, 0.88)',
  borderColor: 'rgba(167, 139, 250, 0.42)',
};

const SOL_BADGE = {
  label: 'GPT-6.2 Sol xhigh',
  accentColor: '#34D399',
  accentGlow: 'rgba(52, 211, 153, 0.88)',
  borderColor: 'rgba(52, 211, 153, 0.42)',
};

export const CompareHorizontalFilm: React.FC = () => {
  // 1920x1080 pyramid layout:
  // Top margin: 56px | Top badge: 54px (32px bold) + 12px gap + Video: 720x405 -> y=527
  // Middle gap: 26px | Bottom badges: 54px (y=553..607, vertically centered) + 12px gap + Videos: 720x405 -> y=1024
  // Bottom margin: 56px | Left/Right margins on bottom row: 208px each (gap 64px)
  const panelW = 720;
  const panelH = 405;

  return (
    <AbsoluteFill style={STUDIO_BG}>
      <Audio src={staticFile('soundtrack.m4a')} />
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingTop: 56,
          boxSizing: 'border-box',
        }}
      >
        <VideoPanel
          src="compare/original.mp4"
          width={panelW}
          height={panelH}
          {...ORIGINAL_BADGE}
          revealAfterSevenSeconds={false}
          labelHeight={54}
          labelGap={12}
          labelFontSize={32}
          labelPaddingX={30}
          dotSize={12}
          badgeGap={14}
        />

        <div
          style={{
            marginTop: 26,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'flex-start',
            justifyContent: 'center',
            gap: 64,
          }}
        >
          <VideoPanel
            src="compare/astra.mp4"
            width={panelW}
            height={panelH}
            {...ASTRA_BADGE}
            revealAfterSevenSeconds
            labelHeight={54}
            labelGap={12}
            labelFontSize={32}
            labelPaddingX={30}
            dotSize={12}
            badgeGap={14}
          />
          <VideoPanel
            src="compare/gpt.mp4"
            width={panelW}
            height={panelH}
            {...SOL_BADGE}
            revealAfterSevenSeconds
            labelHeight={54}
            labelGap={12}
            labelFontSize={32}
            labelPaddingX={30}
            dotSize={12}
            badgeGap={14}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const CompareVerticalFilm: React.FC = () => {
  // 1080x1920 3-stack vertical layout optimized for mobile legibility:
  // Top safe margin: 104px | Left/Right margins: 116px each (panel 848x477, exact 16:9)
  // Each block: 72px badge (44px bold) + 14px gap + 477px video = 563px
  // 3 blocks + 2 * 24px gaps = 1737px -> ends at y=1841 (79px bottom margin)
  // Labels sit at y=104..176, y=691..763, y=1278..1350 — safely inset from all screen edges
  const panelW = 848;
  const panelH = 477;

  return (
    <AbsoluteFill style={STUDIO_BG}>
      <Audio src={staticFile('soundtrack.m4a')} />
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingTop: 104,
          gap: 24,
          boxSizing: 'border-box',
        }}
      >
        <VideoPanel
          src="compare/original.mp4"
          width={panelW}
          height={panelH}
          {...ORIGINAL_BADGE}
          revealAfterSevenSeconds={false}
          labelHeight={72}
          labelGap={14}
          labelFontSize={44}
          labelPaddingX={36}
          dotSize={15}
          badgeGap={16}
        />
        <VideoPanel
          src="compare/astra.mp4"
          width={panelW}
          height={panelH}
          {...ASTRA_BADGE}
          revealAfterSevenSeconds
          labelHeight={72}
          labelGap={14}
          labelFontSize={44}
          labelPaddingX={36}
          dotSize={15}
          badgeGap={16}
        />
        <VideoPanel
          src="compare/gpt.mp4"
          width={panelW}
          height={panelH}
          {...SOL_BADGE}
          revealAfterSevenSeconds
          labelHeight={72}
          labelGap={14}
          labelFontSize={44}
          labelPaddingX={36}
          dotSize={15}
          badgeGap={16}
        />
      </div>
    </AbsoluteFill>
  );
};
