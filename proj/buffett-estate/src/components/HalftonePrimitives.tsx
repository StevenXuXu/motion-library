import React from 'react';
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SPRING_PRESETS } from '@vibe-motion/motion-library';
import { EDITORIAL_FONTS, HALFTONE_THEME } from '../theme';

/**
 * Animated 45-degree halftone dot pattern background block (pure monochrome SVG).
 */
export const HalftoneDotBlock: React.FC<{
  width?: number | string;
  height?: number | string;
  dotRadius?: number;
  spacing?: number;
  opacity?: number;
  style?: React.CSSProperties;
}> = ({
  width = '100%',
  height = '100%',
  dotRadius = 2.4,
  spacing = 8,
  opacity = 0.85,
  style,
}) => {
  const patternId = React.useId().replace(/:/g, '');
  return (
    <div style={{ width, height, overflow: 'hidden', ...style }}>
      <svg width="100%" height="100%" preserveAspectRatio="none">
        <defs>
          <pattern
            id={`ht-${patternId}`}
            width={spacing}
            height={spacing}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <circle cx={spacing / 2} cy={spacing / 2} r={dotRadius} fill={HALFTONE_THEME.ink} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#ht-${patternId})`} opacity={opacity} />
      </svg>
    </div>
  );
};

/**
 * Editorial halftone illustration frame with:
 * - multiply blend onto newsprint paper (or crisp double-ruled print frame)
 * - smooth spring entrance + subtle slow Ken Burns breathing zoom
 * - graphic offset halftone drop-shadow block
 */
export const HalftonePrintFrame: React.FC<{
  src: string;
  width: number;
  height: number;
  delay?: number;
  caption?: string;
  bordered?: boolean;
  multiply?: boolean;
  kenBurns?: boolean;
  objectPosition?: string;
  style?: React.CSSProperties;
}> = ({
  src,
  width,
  height,
  delay = 0,
  caption,
  bordered = true,
  multiply = true,
  kenBurns = true,
  objectPosition = 'center center',
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: SPRING_PRESETS.smooth,
  });

  const revealPct = interpolate(enter, [0, 1], [100, 0]);
  const driftScale = kenBurns
    ? interpolate(frame, [0, 360], [1.0, 1.045], { extrapolateRight: 'clamp' })
    : 1;

  return (
    <div
      style={{
        position: 'relative',
        width,
        opacity: interpolate(enter, [0, 0.35], [0, 1], { extrapolateRight: 'clamp' }),
        transform: `translateY(${interpolate(enter, [0, 1], [22, 0])}px)`,
        mixBlendMode: multiply && !bordered ? 'multiply' : 'normal',
        ...style,
      }}
    >
      {/* Offset halftone shadow block behind framed illustrations */}
      {bordered && (
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            width,
            height,
            zIndex: 0,
          }}
        >
          <HalftoneDotBlock dotRadius={2.2} spacing={7} opacity={0.78} />
        </div>
      )}

      {/* Main print container */}
      <div
        style={{
          position: 'relative',
          width,
          height,
          backgroundColor: multiply ? 'transparent' : HALFTONE_THEME.paperBright,
          border: bordered ? `3px solid ${HALFTONE_THEME.ink}` : 'none',
          overflow: 'hidden',
          zIndex: 1,
          mixBlendMode: multiply ? 'multiply' : 'normal',
          clipPath: `inset(0 0 ${revealPct}% 0)`,
        }}
      >
        <Img
          src={src}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition,
            filter: 'contrast(1.16) brightness(1.03) grayscale(1)',
            transform: `scale(${driftScale})`,
          }}
        />
      </div>

      {/* Optional broadsheet print caption */}
      {caption && (
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            marginTop: bordered ? 16 : 8,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: EDITORIAL_FONTS.mono,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: 0.8,
            color: HALFTONE_THEME.inkSoft,
          }}
        >
          <span
            style={{
              display: 'inline-block',
              width: 10,
              height: 10,
              backgroundColor: HALFTONE_THEME.ink,
            }}
          />
          <span>{caption}</span>
        </div>
      )}
    </div>
  );
};

/**
 * Kinetic rubber-stamp / press-seal badge that slams cleanly onto the page.
 */
export const InkStampBadge: React.FC<{
  text: string;
  subtext?: string;
  delay?: number;
  rotateDeg?: number;
  inverted?: boolean;
  style?: React.CSSProperties;
}> = ({ text, subtext, delay = 0, rotateDeg = -4, inverted = false, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slam = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: SPRING_PRESETS.snappy,
  });

  const scale = interpolate(slam, [0, 1], [1.45, 1]);
  const opacity = interpolate(slam, [0, 0.3], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '10px 22px',
        border: `3.5px solid ${HALFTONE_THEME.ink}`,
        outline: `1.5px solid ${HALFTONE_THEME.ink}`,
        outlineOffset: 3,
        backgroundColor: inverted ? HALFTONE_THEME.ink : HALFTONE_THEME.paperBright,
        color: inverted ? HALFTONE_THEME.paperBright : HALFTONE_THEME.ink,
        transform: `rotate(${rotateDeg}deg) scale(${scale})`,
        opacity,
        ...style,
      }}
    >
      <div
        style={{
          fontFamily: EDITORIAL_FONTS.serif,
          fontSize: 26,
          fontWeight: 900,
          letterSpacing: 2,
          lineHeight: 1.15,
        }}
      >
        {text}
      </div>
      {subtext && (
        <div
          style={{
            marginTop: 4,
            fontFamily: EDITORIAL_FONTS.mono,
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: 2.2,
            opacity: 0.85,
          }}
        >
          {subtext}
        </div>
      )}
    </div>
  );
};

/**
 * Editorial ink hairline that smoothly draws itself from left to right.
 */
export const EditorialRule: React.FC<{
  delay?: number;
  thickness?: number;
  double?: boolean;
  style?: React.CSSProperties;
}> = ({ delay = 0, thickness = 2.5, double = false, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const prog = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: SPRING_PRESETS.smooth,
  });

  return (
    <div style={{ width: '100%', ...style }}>
      <div
        style={{
          width: `${prog * 100}%`,
          height: thickness,
          backgroundColor: HALFTONE_THEME.ink,
        }}
      />
      {double && (
        <div
          style={{
            marginTop: 4,
            width: `${prog * 100}%`,
            height: 1,
            backgroundColor: HALFTONE_THEME.ink,
            opacity: 0.75,
          }}
        />
      )}
    </div>
  );
};

/**
 * Masked broadsheet headline reveal: crisp upward emergence behind a paper edge.
 */
export const KineticHeadline: React.FC<{
  children: React.ReactNode;
  delay?: number;
  fontSize?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, fontSize = 56, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const prog = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: SPRING_PRESETS.smooth,
  });

  return (
    <div style={{ overflow: 'hidden' }}>
      <div
        style={{
          fontFamily: EDITORIAL_FONTS.serif,
          fontSize,
          fontWeight: 900,
          lineHeight: 1.18,
          letterSpacing: 1,
          color: HALFTONE_THEME.ink,
          transform: `translateY(${interpolate(prog, [0, 1], [60, 0])}px)`,
          opacity: interpolate(prog, [0, 0.45], [0, 1], { extrapolateRight: 'clamp' }),
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};
