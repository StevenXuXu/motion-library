import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CaptionPill} from '../components/CaptionPill';
import {OddVertexDot} from '../components/OddVertexDot';
import {StrokeReveal} from '../components/StrokeReveal';
import {
  PALETTE,
  PIGEON_CLOSED_LENGTH,
  PIGEON_CLOSED_LOOP_PATH,
  PIGEON_EULER_LENGTH,
  PIGEON_EULER_PATH,
  PIGEON_ODD_VERTICES,
  PIGEON_OPEN_CURVE_PATH,
  PIGEON_OPEN_LENGTH,
} from '../lib/shapes';
import {
  easeInOutCubic,
  easeInOutQuart,
  progressInRange,
} from '../lib/timing';
import type {SceneProps} from './Scene1DuckLine';

export const Scene3PigeonMerge: React.FC<SceneProps> = ({
  showCaptions = true,
}) => {
  const frame = useCurrentFrame();

  // Phase 1: Draw left open curve (0..24) + right closed bird loop (8..36)
  const openDraw = easeInOutCubic(progressInRange(frame, 0, 24));
  const closedDraw = easeInOutCubic(progressInRange(frame, 8, 36));
  const dotAppear = progressInRange(frame, 18, 32);

  // Phase 2: Merge left & right cleanly onto center (42..74)
  const mergeT = easeInOutQuart(progressInRange(frame, 42, 74));
  const splitOffset = 370 * (1 - mergeT);
  const pieceScale = 0.68 + 0.34 * mergeT;

  // Phase 3: Dim white lines to guide & pulse 2 orange odd vertices (76..90)
  const dimToGuide = easeInOutCubic(progressInRange(frame, 76, 88));
  const dotPulse = progressInRange(frame, 76, 108);

  // Phase 4: Cyan -> Blue unified Euler stroke from Right dot to Left dot (90..146)
  const eulerProgress = easeInOutCubic(progressInRange(frame, 90, 146));
  const dotFadeOut = progressInRange(frame, 140, 152);

  // Phase 5: Scene exit (152..165)
  const exitProgress = easeInOutCubic(progressInRange(frame, 152, 165));
  const sceneOpacity = 1 - exitProgress;
  const sceneScale = 1 - 0.06 * exitProgress;

  const whiteOpacity = 1 - dimToGuide;
  const isMerged = frame >= 76;

  const captionText =
    frame < 42
      ? '当 1 条开线，与 1 个封闭图形相结合'
      : frame < 88
        ? '叠加合并后，不会增加奇点的数量'
        : '仍只有 2 个奇点 · 依然能够一笔画出';
  const captionAlpha =
    frame < 42
      ? progressInRange(frame, 6, 16) * (1 - progressInRange(frame, 38, 42))
      : frame < 88
        ? progressInRange(frame, 43, 52) * (1 - progressInRange(frame, 83, 88))
        : progressInRange(frame, 89, 98) * (1 - progressInRange(frame, 150, 162));

  // Transform helper: centers 1000x1000 artwork at (960 + dx, 485) with scale
  const makeTransform = (dx: number) =>
    `translate(${960 + dx}, 485) scale(${pieceScale}) translate(-500, -500)`;

  return (
    <AbsoluteFill>
      <svg
        viewBox="0 0 1920 1080"
        width="100%"
        height="100%"
        style={{
          opacity: sceneOpacity,
          scale: `${sceneScale}`,
        }}
      >
        <defs>
          <linearGradient
            id="pigeonGradient"
            x1="120"
            y1="295"
            x2="880"
            y2="760"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#42FAF0" />
            <stop offset="50%" stopColor="#26C6F8" />
            <stop offset="100%" stopColor="#1D84FF" />
          </linearGradient>
        </defs>

        {!isMerged ? (
          <>
            {/* Left Piece: Open U-Curve with 2 Orange Odd Vertices */}
            <g transform={makeTransform(-splitOffset)}>
              <StrokeReveal
                d={PIGEON_OPEN_CURVE_PATH}
                length={PIGEON_OPEN_LENGTH}
                progress={openDraw}
                stroke={PALETTE.draftWhite}
                strokeWidth={18}
              />
              {PIGEON_ODD_VERTICES.map((pt, i) => (
                <OddVertexDot
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  appear={dotAppear}
                  color={PALETTE.oddOrange}
                  radius={20}
                />
              ))}
            </g>

            {/* Right Piece: Closed Bird Silhouette (0 Odd Vertices) */}
            <g transform={makeTransform(splitOffset)}>
              <StrokeReveal
                d={PIGEON_CLOSED_LOOP_PATH}
                length={PIGEON_CLOSED_LENGTH}
                progress={closedDraw}
                stroke={PALETTE.draftWhite}
                strokeWidth={18}
              />
            </g>
          </>
        ) : (
          <g transform={makeTransform(0)}>
            {/* Dark gray guide rail */}
            <path
              d={PIGEON_EULER_PATH}
              fill="none"
              stroke={PALETTE.guideGray}
              strokeWidth={18}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={dimToGuide}
            />

            {/* Fading white merged outline */}
            {whiteOpacity > 0.01 && (
              <path
                d={PIGEON_EULER_PATH}
                fill="none"
                stroke={PALETTE.draftWhite}
                strokeWidth={18}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={whiteOpacity}
              />
            )}

            {/* Luminous cyan -> blue unified Euler stroke */}
            <StrokeReveal
              d={PIGEON_EULER_PATH}
              length={PIGEON_EULER_LENGTH}
              progress={eulerProgress}
              stroke="url(#pigeonGradient)"
              strokeWidth={18}
              glow
              glowOpacity={0.28}
            />

            {/* The exact 2 unchanged orange odd vertices */}
            {PIGEON_ODD_VERTICES.map((pt, i) => (
              <OddVertexDot
                key={i}
                cx={pt.x}
                cy={pt.y}
                appear={1}
                disappear={dotFadeOut}
                pulse={dotPulse}
                color={PALETTE.oddOrange}
                radius={20}
              />
            ))}
          </g>
        )}
      </svg>

      <CaptionPill
        text={captionText}
        visible={showCaptions}
        opacity={captionAlpha}
      />
    </AbsoluteFill>
  );
};
