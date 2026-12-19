import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CaptionPill} from '../components/CaptionPill';
import {BISON_EULER_PATH} from '../lib/shapes';
import {
  easeInOutCubic,
  easeOutCubic,
  easeOutExpo,
  progressInRange,
} from '../lib/timing';
import type {SceneProps} from './Scene1DuckLine';

const SPEED_LINES = [
  {y: 416, delay: 0, width: 780, thickness: 3},
  {y: 504, delay: 2, width: 1080, thickness: 4},
  {y: 576, delay: 4, width: 640, thickness: 2.5},
] as const;

export const Scene6TitleReveal: React.FC<SceneProps> = ({
  showCaptions = true,
}) => {
  const frame = useCurrentFrame();

  // Golden bison gets swept cleanly off to the right BEFORE the title lands (8..24)
  const bisonSweep = easeInOutCubic(progressInRange(frame, 8, 24));
  const bisonX = bisonSweep * 1680;
  const bisonOpacity = 1 - progressInRange(frame, 13, 22);

  // Colossal serif title "二笔画" slams in cleanly behind the speed lines (20..40)
  const titleIn = easeOutExpo(progressInRange(frame, 20, 40));
  const titleX = (1 - titleIn) * -1080;
  const titleOpacity = progressInRange(frame, 20, 26);
  const titleBreath = 1 + 0.025 * easeOutCubic(progressInRange(frame, 38, 120));

  // Subtle crisp gloss highlight across pure-white typography (54..88)
  const sheenProgress = easeInOutCubic(progressInRange(frame, 54, 88));
  const sheenX = -20 + sheenProgress * 140;

  // Subtitle pill fade in (34..112)
  const captionAlpha =
    progressInRange(frame, 34, 46) * (1 - progressInRange(frame, 108, 120));

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Outgoing Golden Bison seamlessly handed off from Act 5 */}
      {bisonOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            width: 860,
            height: 860,
            marginBottom: 42,
            translate: `${bisonX}px 0px`,
            opacity: bisonOpacity,
          }}
        >
          <svg viewBox="0 0 1000 1000" width="100%" height="100%">
            <defs>
              <linearGradient
                id="bisonHandoffGradient"
                x1="780"
                y1="210"
                x2="240"
                y2="740"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#F8E77A" />
                <stop offset="48%" stopColor="#E39A38" />
                <stop offset="100%" stopColor="#A94E22" />
              </linearGradient>
            </defs>
            <path
              d={BISON_EULER_PATH}
              fill="none"
              stroke="url(#bisonHandoffGradient)"
              strokeWidth={42}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.28}
              style={{filter: 'blur(10px)'}}
            />
            <path
              d={BISON_EULER_PATH}
              fill="none"
              stroke="url(#bisonHandoffGradient)"
              strokeWidth={20}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* Horizontal Crisp White Speed Lines */}
      <svg
        viewBox="0 0 1920 1080"
        width="100%"
        height="100%"
        style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
      >
        <defs>
          <linearGradient id="speedLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="65%" stopColor="#FFFFFF" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        {SPEED_LINES.map((line, idx) => {
          const p = easeOutExpo(
            progressInRange(frame, 2 + line.delay, 24 + line.delay),
          );
          const fade =
            progressInRange(frame, 2 + line.delay, 7 + line.delay) *
            (1 - progressInRange(frame, 18 + line.delay, 26 + line.delay));
          if (fade <= 0.01) return null;
          const x = -line.width + p * (1920 + line.width * 1.4);
          return (
            <rect
              key={idx}
              x={x}
              y={line.y}
              width={line.width}
              height={line.thickness}
              rx={line.thickness / 2}
              fill="url(#speedLineGrad)"
              opacity={fade}
            />
          );
        })}
      </svg>

      {/* Colossal High-Contrast Songti Title: 二笔画 */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 42,
          translate: `${titleX}px 0px`,
          scale: `${titleBreath}`,
          opacity: titleOpacity,
        }}
      >
        <div
          style={{
            fontFamily: '"Songti SC", "STSong", "Noto Serif SC", serif',
            fontSize: 430,
            fontWeight: 900,
            letterSpacing: '0.06em',
            lineHeight: 1,
            color: '#FFFFFF',
            transform: 'skewX(-7deg)',
            textShadow: '0 24px 70px rgba(0, 0, 0, 0.65)',
            WebkitFontSmoothing: 'antialiased',
            userSelect: 'none',
            position: 'relative',
            backgroundImage:
              frame >= 54 && frame <= 88
                ? `linear-gradient(108deg, #F4F4F4 ${sheenX - 16}%, #FFFFFF ${sheenX}%, #F4F4F4 ${sheenX + 16}%)`
                : undefined,
            WebkitBackgroundClip:
              frame >= 54 && frame <= 88 ? 'text' : undefined,
            WebkitTextFillColor:
              frame >= 54 && frame <= 88 ? 'transparent' : undefined,
          }}
        >
          二笔画
        </div>
      </div>

      <CaptionPill
        text="1 个闭合轮廓 + 1 条结构线 · 这就是「二笔画」"
        visible={showCaptions}
        opacity={captionAlpha}
      />
    </AbsoluteFill>
  );
};
