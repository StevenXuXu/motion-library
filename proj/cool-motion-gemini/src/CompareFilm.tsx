import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {FPS} from './timeline';

const REVEAL_START_FRAME = 7 * FPS; // 7.0s = frame 168 at 24fps
const REVEAL_DURATION_FRAMES = 28; // ~1.17s smooth fade-in (frames 168..196)

const FONT_LABEL =
  '"SF Pro Display", "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", sans-serif';

type LabelBadgeProps = {
  text: string;
  accentColor: string;
  accentGlow: string;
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
  revealAfterSevenSeconds = false,
  fontSize,
  height,
  paddingX,
  dotSize,
  gap,
}) => {
  const frame = useCurrentFrame();

  const progress = revealAfterSevenSeconds
    ? interpolate(
        frame,
        [REVEAL_START_FRAME, REVEAL_START_FRAME + REVEAL_DURATION_FRAMES],
        [0, 1],
        {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.out(Easing.cubic),
        },
      )
    : 1;

  const translateY = (1 - progress) * 10;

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
          border: '1.5px solid rgba(255, 255, 255, 0.22)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
          opacity: progress,
          transform: `translateY(${translateY}px)`,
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
      <OffthreadVideo
        src={staticFile(src)}
        muted
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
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

export const CompareHorizontalFilm: React.FC = () => {
  // 1920x1080 pyramid layout with large crisp labels:
  // Top safe margin: 64px | Label: 50px (30px bold) + 12px gap + Video: 720x405 -> y=531
  // Middle gap: 30px | Bottom Labels: 50px (y=561..611, centered vertically) + 12px gap + Videos: 720x405 -> y=1028
  // Bottom margin: 52px | Left/Right margins on bottom row: 208px each (gap 64px)
  const panelW = 720;
  const panelH = 405;

  return (
    <AbsoluteFill style={STUDIO_BG}>
      <Audio src={staticFile('compare/original-audio.wav')} />
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingTop: 64,
          boxSizing: 'border-box',
        }}
      >
        <VideoPanel
          src="compare/original.mp4"
          width={panelW}
          height={panelH}
          label="原视频"
          accentColor="#FFFFFF"
          accentGlow="rgba(255, 255, 255, 0.75)"
          revealAfterSevenSeconds={false}
          labelHeight={50}
          labelGap={12}
          labelFontSize={30}
          labelPaddingX={28}
          dotSize={11}
          badgeGap={12}
        />

        <div
          style={{
            marginTop: 30,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'flex-start',
            justifyContent: 'center',
            gap: 64,
          }}
        >
          <VideoPanel
            src="compare/gemini.mp4"
            width={panelW}
            height={panelH}
            label="Gemini 4 Neon high"
            accentColor="#60A5FA"
            accentGlow="rgba(96, 165, 250, 0.85)"
            revealAfterSevenSeconds
            labelHeight={50}
            labelGap={12}
            labelFontSize={30}
            labelPaddingX={28}
            dotSize={11}
            badgeGap={12}
          />
          <VideoPanel
            src="compare/gpt.mp4"
            width={panelW}
            height={panelH}
            label="GPT-6.2 Sol xhigh"
            accentColor="#34D399"
            accentGlow="rgba(52, 211, 153, 0.85)"
            revealAfterSevenSeconds
            labelHeight={50}
            labelGap={12}
            labelFontSize={30}
            labelPaddingX={28}
            dotSize={11}
            badgeGap={12}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const CompareVerticalFilm: React.FC = () => {
  // 1080x1920 3-stack vertical layout optimized for mobile readability:
  // Top safe margin: 96px | Left/Right margins: 108px each (panel 864x486, exact 16:9)
  // Each block: 68px label (44px bold) + 16px gap + 486px video = 570px
  // 3 blocks + 2 * 28px inter-block gaps = 1766px -> ends at y=1862 (58px bottom margin)
  // Labels sit at y=96..164, y=694..762, y=1292..1360 — well away from all screen edges
  const panelW = 864;
  const panelH = 486;

  return (
    <AbsoluteFill style={STUDIO_BG}>
      <Audio src={staticFile('compare/original-audio.wav')} />
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingTop: 96,
          gap: 28,
          boxSizing: 'border-box',
        }}
      >
        <VideoPanel
          src="compare/original.mp4"
          width={panelW}
          height={panelH}
          label="原视频"
          accentColor="#FFFFFF"
          accentGlow="rgba(255, 255, 255, 0.75)"
          revealAfterSevenSeconds={false}
          labelHeight={68}
          labelGap={16}
          labelFontSize={44}
          labelPaddingX={34}
          dotSize={14}
          badgeGap={16}
        />
        <VideoPanel
          src="compare/gemini.mp4"
          width={panelW}
          height={panelH}
          label="Gemini 4 Neon high"
          accentColor="#60A5FA"
          accentGlow="rgba(96, 165, 250, 0.85)"
          revealAfterSevenSeconds
          labelHeight={68}
          labelGap={16}
          labelFontSize={44}
          labelPaddingX={34}
          dotSize={14}
          badgeGap={16}
        />
        <VideoPanel
          src="compare/gpt.mp4"
          width={panelW}
          height={panelH}
          label="GPT-6.2 Sol xhigh"
          accentColor="#34D399"
          accentGlow="rgba(52, 211, 153, 0.85)"
          revealAfterSevenSeconds
          labelHeight={68}
          labelGap={16}
          labelFontSize={44}
          labelPaddingX={34}
          dotSize={14}
          badgeGap={16}
        />
      </div>
    </AbsoluteFill>
  );
};
