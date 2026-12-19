import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CaptionPill} from '../components/CaptionPill';
import {OddVertexDot} from '../components/OddVertexDot';
import {StrokeReveal} from '../components/StrokeReveal';
import {morphPoints, pointsToSvgPath} from '../lib/pathEngine';
import {
  DUCK_EULER_PATH,
  DUCK_LENGTH,
  DUCK_MORPH_SAMPLES,
  DUCK_ODD_VERTICES,
  PALETTE,
} from '../lib/shapes';
import {
  easeInOutCubic,
  easeInOutQuart,
  easeOutCubic,
  progressInRange,
} from '../lib/timing';

export type SceneProps = {
  showCaptions?: boolean;
};

export const Scene1DuckLine: React.FC<SceneProps> = ({showCaptions = true}) => {
  const frame = useCurrentFrame();

  // Phase 1: Line expand (0..18)
  const lineExpand = easeOutCubic(progressInRange(frame, 0, 18));

  // Phase 2: Line -> Polyline morph (20..42)
  const toPoly = easeInOutCubic(progressInRange(frame, 20, 42));

  // Phase 3: Polyline -> Duck morph (46..72)
  const toDuck = easeInOutQuart(progressInRange(frame, 46, 72));

  // Phase 4: Dim to guide & pop 2 odd vertices (74..92)
  const dimToGuide = easeInOutCubic(progressInRange(frame, 74, 88));
  const dotAppear = progressInRange(frame, 78, 92);
  const dotPulse = progressInRange(frame, 80, 108);

  // Phase 5: Gradient Euler one-stroke sweep (92..144)
  const eulerProgress = easeInOutCubic(progressInRange(frame, 92, 144));
  const dotFadeOut = progressInRange(frame, 134, 148);

  // Phase 6: Scene exit (150..165)
  const exitProgress = easeInOutCubic(progressInRange(frame, 150, 165));
  const sceneOpacity = 1 - exitProgress;
  const sceneScale = 1 - 0.08 * exitProgress;

  // Build morphed SVG path string for frames 0..74
  let morphPathD = DUCK_EULER_PATH;
  if (frame < 46) {
    const pts = morphPoints(
      DUCK_MORPH_SAMPLES.line,
      DUCK_MORPH_SAMPLES.poly,
      toPoly,
    );
    morphPathD = pointsToSvgPath(pts, false);
  } else if (frame < 74) {
    const pts = morphPoints(
      DUCK_MORPH_SAMPLES.poly,
      DUCK_MORPH_SAMPLES.duck,
      toDuck,
    );
    morphPathD = pointsToSvgPath(pts, false);
  }

  // Caption transitions cleanly with the conceptual beat
  const captionText =
    frame < 74
      ? '一条线，无论中间怎样弯折'
      : '始终只有 2 个奇点 · 都能一笔画出';
  const captionAlpha =
    frame < 74
      ? progressInRange(frame, 8, 18) * (1 - progressInRange(frame, 68, 74))
      : progressInRange(frame, 75, 84) * (1 - progressInRange(frame, 148, 160));

  const whiteOpacity = 1 - dimToGuide;
  const guideOpacity = dimToGuide * (1 - 0.15 * eulerProgress);

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: 820,
          height: 820,
          marginBottom: 42,
          opacity: sceneOpacity,
          scale: `${sceneScale}`,
        }}
      >
        <svg viewBox="0 0 1000 1000" width="100%" height="100%">
          <defs>
            <linearGradient
              id="duckGradient"
              x1="480"
              y1="140"
              x2="520"
              y2="840"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFE46B" />
              <stop offset="52%" stopColor="#FFB03A" />
              <stop offset="100%" stopColor="#FF7A1F" />
            </linearGradient>
          </defs>

          {/* Morphing white line -> polyline -> duck */}
          {frame < 74 ? (
            <g
              style={{
                transformOrigin: '500px 500px',
                transform:
                  frame < 20 ? `scaleX(${Math.max(0.001, lineExpand)})` : undefined,
              }}
            >
              <path
                d={morphPathD}
                fill="none"
                stroke={PALETTE.draftWhite}
                strokeWidth={24}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ) : (
            <>
              {/* Dark gray guide rail */}
              <path
                d={DUCK_EULER_PATH}
                fill="none"
                stroke={PALETTE.guideGray}
                strokeWidth={24}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={guideOpacity}
              />

              {/* Fading white draft */}
              {whiteOpacity > 0.01 && (
                <path
                  d={DUCK_EULER_PATH}
                  fill="none"
                  stroke={PALETTE.draftWhite}
                  strokeWidth={24}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={whiteOpacity}
                />
              )}

              {/* Warm yellow -> orange continuous Euler stroke */}
              <StrokeReveal
                d={DUCK_EULER_PATH}
                length={DUCK_LENGTH}
                progress={eulerProgress}
                stroke="url(#duckGradient)"
                strokeWidth={24}
                glow
                glowOpacity={0.26}
              />

              {/* Two white odd vertices */}
              {DUCK_ODD_VERTICES.map((pt, i) => (
                <OddVertexDot
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  appear={dotAppear}
                  disappear={dotFadeOut}
                  pulse={dotPulse}
                  color={PALETTE.oddWhite}
                  radius={21}
                />
              ))}
            </>
          )}
        </svg>
      </div>

      <CaptionPill
        text={captionText}
        visible={showCaptions}
        opacity={captionAlpha}
      />
    </AbsoluteFill>
  );
};
