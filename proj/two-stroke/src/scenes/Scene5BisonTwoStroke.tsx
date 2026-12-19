import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CaptionPill} from '../components/CaptionPill';
import {OddVertexDot} from '../components/OddVertexDot';
import {StrokeReveal} from '../components/StrokeReveal';
import {
  BISON_EULER_LENGTH,
  BISON_EULER_PATH,
  BISON_ODD_VERTICES,
  BISON_STROKE1_LENGTH,
  BISON_STROKE1_PATH,
  BISON_STROKE2_LENGTH,
  BISON_STROKE2_PATH,
  PALETTE,
} from '../lib/shapes';
import {easeInOutCubic, progressInRange} from '../lib/timing';
import type {SceneProps} from './Scene1DuckLine';

export const Scene5BisonTwoStroke: React.FC<SceneProps> = ({
  showCaptions = true,
}) => {
  const frame = useCurrentFrame();

  // Phase 1: Stroke 1 (White closed bison silhouette) (0..42)
  const stroke1Draw = easeInOutCubic(progressInRange(frame, 0, 42));

  // Phase 2: Stroke 2 (Terracotta rust tail + inner hind leg) (48..84)
  const stroke2Draw = easeInOutCubic(progressInRange(frame, 48, 84));

  // Phase 3: Dim to dark gray guide + odd vertex dots (88..104)
  const dimToGuide = easeInOutCubic(progressInRange(frame, 88, 102));
  const dotAppear = progressInRange(frame, 92, 104);
  const dotPulse = progressInRange(frame, 94, 122);

  // Phase 4: Heroic Gold -> Amber -> Bronze unified Euler sweep (104..164)
  const eulerProgress = easeInOutCubic(progressInRange(frame, 104, 164));
  const dotFadeOut = progressInRange(frame, 152, 166);

  // Holds steady through frame 180 for seamless speed-line wipe in Act 6!
  const draftOpacity = 1 - dimToGuide;

  const captionText =
    frame < 48
      ? '先一笔，画出一只野牛的闭合轮廓'
      : frame < 102
        ? '再用一条线，添补尾巴与后腿结构'
        : '一笔走通 · 完整勾勒出野牛力量感';
  const captionAlpha =
    frame < 48
      ? progressInRange(frame, 6, 16) * (1 - progressInRange(frame, 44, 48))
      : frame < 102
        ? progressInRange(frame, 49, 58) * (1 - progressInRange(frame, 97, 102))
        : progressInRange(frame, 103, 112) * (1 - progressInRange(frame, 168, 178));

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: 860,
          height: 860,
          marginBottom: 42,
        }}
      >
        <svg viewBox="0 0 1000 1000" width="100%" height="100%">
          <defs>
            <linearGradient
              id="bisonGradient"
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

          {frame < 88 ? (
            <>
              <StrokeReveal
                d={BISON_STROKE1_PATH}
                length={BISON_STROKE1_LENGTH}
                progress={stroke1Draw}
                stroke={PALETTE.draftWhite}
                strokeWidth={20}
              />
              <StrokeReveal
                d={BISON_STROKE2_PATH}
                length={BISON_STROKE2_LENGTH}
                progress={stroke2Draw}
                stroke={PALETTE.accentRust}
                strokeWidth={20}
                glow
                glowOpacity={0.22}
              />
            </>
          ) : (
            <>
              <path
                d={BISON_EULER_PATH}
                fill="none"
                stroke={PALETTE.guideGray}
                strokeWidth={20}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={dimToGuide}
              />

              {draftOpacity > 0.01 && (
                <>
                  <path
                    d={BISON_STROKE1_PATH}
                    fill="none"
                    stroke={PALETTE.draftWhite}
                    strokeWidth={20}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={draftOpacity}
                  />
                  <path
                    d={BISON_STROKE2_PATH}
                    fill="none"
                    stroke={PALETTE.accentRust}
                    strokeWidth={20}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={draftOpacity}
                  />
                </>
              )}

              <StrokeReveal
                d={BISON_EULER_PATH}
                length={BISON_EULER_LENGTH}
                progress={eulerProgress}
                stroke="url(#bisonGradient)"
                strokeWidth={20}
                glow
                glowOpacity={0.28}
              />

              {BISON_ODD_VERTICES.map((pt, i) => (
                <OddVertexDot
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  appear={dotAppear}
                  disappear={dotFadeOut}
                  pulse={dotPulse}
                  color="#F5D562"
                  radius={16}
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
