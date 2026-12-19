import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CaptionPill} from '../components/CaptionPill';
import {OddVertexDot} from '../components/OddVertexDot';
import {StrokeReveal} from '../components/StrokeReveal';
import {morphPoints, pointsToSvgPath, resamplePath} from '../lib/pathEngine';
import {
  FISH_EULER_LENGTH,
  FISH_EULER_PATH,
  FISH_EYE,
  FISH_ODD_VERTICES,
  FISH_STROKE1_LENGTH,
  FISH_STROKE1_PATH,
  FISH_STROKE2_LENGTH,
  FISH_STROKE2_PATH,
  FISH_STROKE2_REFINED_PATH,
  PALETTE,
} from '../lib/shapes';
import {
  easeInOutCubic,
  easeOutBack,
  progressInRange,
} from '../lib/timing';
import type {SceneProps} from './Scene1DuckLine';

const STROKE2_DRAFT_PTS = resamplePath(FISH_STROKE2_PATH, 160);
const STROKE2_REFINED_PTS = resamplePath(FISH_STROKE2_REFINED_PATH, 160);

export const Scene4FishTwoStroke: React.FC<SceneProps> = ({
  showCaptions = true,
}) => {
  const frame = useCurrentFrame();

  // Phase 1: Stroke 1 (White closed fish body & tail) (0..32)
  const stroke1Draw = easeInOutCubic(progressInRange(frame, 0, 30));
  const eyePop = easeOutBack(progressInRange(frame, 22, 34), 1.4);

  // Phase 2: Stroke 2 (Electric Blue open fins & gill) (36..66)
  const stroke2Draw = easeInOutCubic(progressInRange(frame, 36, 66));

  // Phase 3: Dim to guide + refine dorsal fin arch onto fish back (70..88)
  const dimToGuide = easeInOutCubic(progressInRange(frame, 70, 84));
  const refineT = easeInOutCubic(progressInRange(frame, 72, 88));
  const dotAppear = progressInRange(frame, 78, 90);
  const dotPulse = progressInRange(frame, 80, 108);

  // Phase 4: Yellow -> Orange -> Coral Red unified Euler sweep (90..146)
  const eulerProgress = easeInOutCubic(progressInRange(frame, 90, 146));
  const dotFadeOut = progressInRange(frame, 138, 150);

  // Phase 5: Scene exit (152..165)
  const exitProgress = easeInOutCubic(progressInRange(frame, 152, 165));
  const sceneOpacity = 1 - exitProgress;
  const sceneScale = 1 - 0.07 * exitProgress;

  const refinedStroke2D = pointsToSvgPath(
    morphPoints(STROKE2_DRAFT_PTS, STROKE2_REFINED_PTS, refineT),
    false,
  );

  const captionText =
    frame < 36
      ? '先一笔圈出闭合轮廓'
      : frame < 88
        ? '再用一条线补充鳍与鳃的结构'
        : '微调衔接 · 成为更具细节的一笔画图形';
  const captionAlpha =
    frame < 36
      ? progressInRange(frame, 6, 16) * (1 - progressInRange(frame, 32, 36))
      : frame < 88
        ? progressInRange(frame, 37, 46) * (1 - progressInRange(frame, 83, 88))
        : progressInRange(frame, 89, 98) * (1 - progressInRange(frame, 150, 162));

  const draftOpacity = 1 - dimToGuide;
  const eyeGuideOpacity = 0.35 + 0.65 * (1 - dimToGuide);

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
              id="fishGradient"
              x1="220"
              y1="210"
              x2="820"
              y2="720"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFE438" />
              <stop offset="52%" stopColor="#FF8D22" />
              <stop offset="100%" stopColor="#F04A5E" />
            </linearGradient>
          </defs>

          {/* Draft Stage + Dark Guide Rail */}
          {frame < 70 ? (
            <>
              <StrokeReveal
                d={FISH_STROKE1_PATH}
                length={FISH_STROKE1_LENGTH}
                progress={stroke1Draw}
                stroke={PALETTE.draftWhite}
                strokeWidth={22}
              />
              {frame >= 22 && (
                <circle
                  cx={FISH_EYE.cx}
                  cy={FISH_EYE.cy}
                  r={FISH_EYE.r * Math.max(0, eyePop)}
                  fill="none"
                  stroke={PALETTE.draftWhite}
                  strokeWidth={20}
                />
              )}
              <StrokeReveal
                d={FISH_STROKE2_PATH}
                length={FISH_STROKE2_LENGTH}
                progress={stroke2Draw}
                stroke={PALETTE.accentBlue}
                strokeWidth={22}
                glow
                glowOpacity={0.22}
              />
            </>
          ) : (
            <>
              {/* Dark gray guide rail (body + refining fin) */}
              <path
                d={FISH_STROKE1_PATH}
                fill="none"
                stroke={PALETTE.guideGray}
                strokeWidth={22}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={dimToGuide}
              />
              <path
                d={refinedStroke2D}
                fill="none"
                stroke={PALETTE.guideGray}
                strokeWidth={22}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={dimToGuide}
              />
              <circle
                cx={FISH_EYE.cx}
                cy={FISH_EYE.cy}
                r={FISH_EYE.r}
                fill="none"
                stroke={draftOpacity > 0.05 ? PALETTE.draftWhite : PALETTE.guideGray}
                strokeWidth={20}
                opacity={eyeGuideOpacity * (1 - 0.5 * eulerProgress)}
              />

              {/* Fading white + blue construction strokes */}
              {draftOpacity > 0.01 && (
                <>
                  <path
                    d={FISH_STROKE1_PATH}
                    fill="none"
                    stroke={PALETTE.draftWhite}
                    strokeWidth={22}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={draftOpacity}
                  />
                  <path
                    d={refinedStroke2D}
                    fill="none"
                    stroke={PALETTE.accentBlue}
                    strokeWidth={22}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={draftOpacity}
                  />
                </>
              )}

              {/* Unified Yellow -> Orange -> Coral Euler sweep */}
              <StrokeReveal
                d={FISH_EULER_PATH}
                length={FISH_EULER_LENGTH}
                progress={eulerProgress}
                stroke="url(#fishGradient)"
                strokeWidth={22}
                glow
                glowOpacity={0.28}
              />

              {/* Subtle golden dot eye highlight as stroke finishes */}
              {eulerProgress > 0.72 && (
                <circle
                  cx={FISH_EYE.cx}
                  cy={FISH_EYE.cy}
                  r={11 * easeOutBack(progressInRange(eulerProgress, 0.72, 0.92), 1.4)}
                  fill="#FFD538"
                  opacity={progressInRange(eulerProgress, 0.72, 0.85)}
                />
              )}

              {/* 2 odd-vertex markers */}
              {FISH_ODD_VERTICES.map((pt, i) => (
                <OddVertexDot
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  appear={dotAppear}
                  disappear={dotFadeOut}
                  pulse={dotPulse}
                  color="#FFD84D"
                  radius={17}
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
