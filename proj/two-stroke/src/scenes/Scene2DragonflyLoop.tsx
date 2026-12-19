import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CaptionPill} from '../components/CaptionPill';
import {OddVertexDot} from '../components/OddVertexDot';
import {StrokeReveal} from '../components/StrokeReveal';
import {measurePathLength, morphPoints, pointsToSvgPath} from '../lib/pathEngine';
import {
  DRAGONFLY_CIRCLE_PATH,
  DRAGONFLY_EULER_PATH,
  DRAGONFLY_LENGTH,
  DRAGONFLY_MORPH_SAMPLES,
  DRAGONFLY_START_POINT,
  PALETTE,
} from '../lib/shapes';
import {
  easeInOutCubic,
  easeInOutQuart,
  progressInRange,
} from '../lib/timing';
import type {SceneProps} from './Scene1DuckLine';

const CIRCLE_LENGTH = measurePathLength(DRAGONFLY_CIRCLE_PATH);

export const Scene2DragonflyLoop: React.FC<SceneProps> = ({
  showCaptions = true,
}) => {
  const frame = useCurrentFrame();

  // Phase 1: Draw closed white circle (0..24)
  const circleDraw = easeInOutCubic(progressInRange(frame, 0, 24));

  // Phase 2: Circle -> 4-Petal Quatrefoil (26..48)
  const toClover = easeInOutQuart(progressInRange(frame, 26, 48));

  // Phase 3: Quatrefoil -> Dragonfly (52..78)
  const toDragonfly = easeInOutQuart(progressInRange(frame, 52, 78));

  // Phase 4: Dim to guide & pop green starting node (0 odd vertices) (80..94)
  const dimToGuide = easeInOutCubic(progressInRange(frame, 80, 92));
  const startDotAppear = progressInRange(frame, 84, 96);
  const startDotPulse = progressInRange(frame, 86, 114);

  // Phase 5: Green -> Cyan -> Blue single closed Euler traversal (94..148)
  const eulerProgress = easeInOutCubic(progressInRange(frame, 94, 148));
  const dotFadeOut = progressInRange(frame, 140, 152);

  // Phase 6: Scene exit (152..165)
  const exitProgress = easeInOutCubic(progressInRange(frame, 152, 165));
  const sceneOpacity = 1 - exitProgress;
  const sceneScale = 1 - 0.08 * exitProgress;

  let morphPathD = DRAGONFLY_EULER_PATH;
  if (frame >= 24 && frame < 52) {
    const pts = morphPoints(
      DRAGONFLY_MORPH_SAMPLES.circle,
      DRAGONFLY_MORPH_SAMPLES.clover,
      toClover,
    );
    morphPathD = pointsToSvgPath(pts, true);
  } else if (frame >= 52 && frame < 80) {
    const pts = morphPoints(
      DRAGONFLY_MORPH_SAMPLES.clover,
      DRAGONFLY_MORPH_SAMPLES.dragonfly,
      toDragonfly,
    );
    morphPathD = pointsToSvgPath(pts, true);
  }

  const captionText =
    frame < 80
      ? '首尾相连的闭合图形，无论怎样翻转'
      : '奇点始终是 0 · 依然可以一笔绕回起点';
  const captionAlpha =
    frame < 80
      ? progressInRange(frame, 8, 18) * (1 - progressInRange(frame, 74, 80))
      : progressInRange(frame, 81, 90) * (1 - progressInRange(frame, 150, 162));

  const whiteOpacity = 1 - dimToGuide;

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: 840,
          height: 840,
          marginBottom: 40,
          opacity: sceneOpacity,
          scale: `${sceneScale}`,
        }}
      >
        <svg viewBox="0 0 1000 1000" width="100%" height="100%">
          <defs>
            <linearGradient
              id="dragonflyGradient"
              x1="500"
              y1="175"
              x2="500"
              y2="860"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#58F278" />
              <stop offset="52%" stopColor="#22D6B8" />
              <stop offset="100%" stopColor="#2685FF" />
            </linearGradient>
          </defs>

          {frame < 24 ? (
            <StrokeReveal
              d={DRAGONFLY_CIRCLE_PATH}
              length={CIRCLE_LENGTH}
              progress={circleDraw}
              stroke={PALETTE.draftWhite}
              strokeWidth={20}
            />
          ) : frame < 80 ? (
            <path
              d={morphPathD}
              fill="none"
              stroke={PALETTE.draftWhite}
              strokeWidth={20}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <>
              <path
                d={DRAGONFLY_EULER_PATH}
                fill="none"
                stroke={PALETTE.guideGray}
                strokeWidth={20}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={dimToGuide}
              />

              {whiteOpacity > 0.01 && (
                <path
                  d={DRAGONFLY_EULER_PATH}
                  fill="none"
                  stroke={PALETTE.draftWhite}
                  strokeWidth={20}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={whiteOpacity}
                />
              )}

              <StrokeReveal
                d={DRAGONFLY_EULER_PATH}
                length={DRAGONFLY_LENGTH}
                progress={eulerProgress}
                stroke="url(#dragonflyGradient)"
                strokeWidth={20}
                glow
                glowOpacity={0.28}
              />

              <OddVertexDot
                cx={DRAGONFLY_START_POINT.x}
                cy={DRAGONFLY_START_POINT.y}
                appear={startDotAppear}
                disappear={dotFadeOut}
                pulse={startDotPulse}
                color={PALETTE.oddGreen}
                radius={17}
              />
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
