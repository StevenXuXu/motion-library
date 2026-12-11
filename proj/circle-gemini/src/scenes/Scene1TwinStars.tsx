import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  CX,
  CY,
  HEIGHT,
  TimedPoint,
  WIDTH,
  clamp,
  easeInOutCubic,
  easeOutCubic,
  evalTimedSpline,
  lerp,
  remap,
} from '../lib/math';
import {
  TrailSample,
  drawCometTrail,
  drawOpticalStar,
  drawSparklingRing,
  renderWithDeepGlow,
} from '../lib/glowCanvas';

const STAR1_PATH: TimedPoint[] = [
  {t: 42, x: 920, y: 476},
  {t: 102, x: 918, y: 476},
  {t: 116, x: 896, y: 460},
  {t: 132, x: 856, y: 416},
  {t: 144, x: 816, y: 356},
  {t: 152, x: 800, y: 295},
  {t: 158, x: 836, y: 238},
  {t: 165, x: 942, y: 214},
  {t: 173, x: 1098, y: 244},
  {t: 181, x: 1214, y: 336},
  {t: 189, x: 1274, y: 454},
  {t: 196, x: 1284, y: 562},
  {t: 204, x: 1266, y: 632},
  {t: 214, x: 1222, y: 672},
  {t: 226, x: 1162, y: 702},
  {t: 240, x: 1090, y: 712},
  {t: 254, x: 1018, y: 702},
  {t: 266, x: 948, y: 692},
  {t: 274, x: 868, y: 660},
  {t: 281, x: 814, y: 582},
  {t: 288, x: 814, y: 494},
  {t: 296, x: 868, y: 418},
  {t: 304, x: 960, y: 388},
  {t: 312, x: 1052, y: 418},
  {t: 320, x: 1106, y: 498},
  {t: 326, x: 1108, y: 566},
];

const getStar1Pos = (t: number): {x: number; y: number} => {
  if (t >= 274) {
    const raw = evalTimedSpline(STAR1_PATH, t);
    const blend = clamp((t - 274) / 14, 0, 1);
    const ang = 2.22 + remap(t, 274, 326, 0, Math.PI * 1.95);
    const cx = CX + Math.cos(ang) * 152;
    const cy = CY + Math.sin(ang) * 152;
    return {x: lerp(raw.x, cx, blend), y: lerp(raw.y, cy, blend)};
  }
  return evalTimedSpline(STAR1_PATH, t);
};

export const Scene1TwinStars: React.FC = () => {
  const frame = useCurrentFrame();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    if (frame < 40) return;

    const star1Appear = remap(frame, 42, 54, 0, 1, easeOutCubic);
    const star2Appear = remap(frame, 60, 72, 0, 1, easeOutCubic);
    const surgeGlow = remap(frame, 314, 326, 0, 1, easeInOutCubic);

    // Draw rings & comet trails through our silky Gaussian Deep Glow compositor
    renderWithDeepGlow(
      ctx,
      (off) => {
        // 1. Lingering sparkling outer ghost circle (peaks cleanly at f=196, NOT visible yet at f=186!)
        const bigRingFadeIn = remap(frame, 189, 196, 0, 1, easeInOutCubic);
        const bigRingFadeOut = remap(frame, 198, 220, 1, 0, easeInOutCubic);
        const bigRingAlpha = bigRingFadeIn * bigRingFadeOut * 0.56;
        if (bigRingAlpha > 0.01) {
          drawSparklingRing(off, CX, CY, 326, {
            coreWidth: 1.45,
            opacity: bigRingAlpha,
            sparkleAmount: 0.82,
            phase: frame * 0.08,
            seed: 11,
            segments: 260,
          });
        }

        // 2. Crisp glowing inner circle (r = 152) built up from f=278..326
        const smallRingBuild = remap(frame, 278, 298, 0, 1, easeInOutCubic);
        if (smallRingBuild > 0.01) {
          drawSparklingRing(off, CX, CY, 152, {
            coreWidth: 2.0 + surgeGlow * 1.1,
            opacity: smallRingBuild * (0.9 + surgeGlow * 0.1),
            sparkleAmount: lerp(0.28, 0.08, surgeGlow),
            phase: frame * 0.09,
            seed: 23,
            segments: 220,
          });
        }

        // 3. Curved glowing comet trails
        const trailFadeIn = remap(frame, 104, 118, 0, 1, easeOutCubic);
        const trailFadeOut = remap(frame, 292, 312, 1, 0, easeInOutCubic);
        const trailAlpha = trailFadeIn * trailFadeOut;

        const tailFrames =
          frame < 155
            ? remap(frame, 104, 155, 5, 16)
            : frame < 205
              ? remap(frame, 155, 192, 16, 26)
              : frame < 275
                ? remap(frame, 205, 250, 22, 16)
                : remap(frame, 275, 305, 16, 25);

        if (trailAlpha > 0.01) {
          const steps = 46;
          const samples1: TrailSample[] = [];
          const samples2: TrailSample[] = [];

          for (let i = 0; i <= steps; i++) {
            const age = i / steps;
            const sampleT = Math.max(42, frame - age * tailFrames);
            const p1 = getStar1Pos(sampleT);
            samples1.push({x: p1.x, y: p1.y, age});
            samples2.push({x: 2 * CX - p1.x, y: 2 * CY - p1.y, age});
          }

          drawCometTrail(off, samples1, {
            headWidth: 2.8,
            opacity: trailAlpha * 0.96,
            sparkleDensity: frame > 170 && frame < 225 ? 0.85 : 0.45,
            seed: 3,
          });
          drawCometTrail(off, samples2, {
            headWidth: 2.8,
            opacity: trailAlpha * 0.96,
            sparkleDensity: frame > 170 && frame < 225 ? 0.85 : 0.45,
            seed: 9,
          });
        }
      },
      {
        innerAlpha: 0.65 + surgeGlow * 0.35,
        midAlpha: 0.52 + surgeGlow * 0.48,
        wideAlpha: 0.35 + surgeGlow * 0.65,
        blurScale: 0.9 + surgeGlow * 0.85,
      },
    );

    // 4. Twin 4-point optical diffraction stars
    const pos1 = getStar1Pos(frame);
    const pos2 = {x: 2 * CX - pos1.x, y: 2 * CY - pos1.y};
    const starExit = remap(frame, 314, 326, 1, 0, easeInOutCubic);
    const breathe = 1 + 0.08 * Math.sin(frame * 0.16);
    const baseSize = frame < 115 ? 34 : frame < 274 ? 26 : 21;

    if (star1Appear * starExit > 0.01) {
      drawOpticalStar(
        ctx,
        pos1.x,
        pos1.y,
        baseSize * (0.4 + 0.6 * star1Appear) * breathe,
        star1Appear * starExit,
        0,
      );
    }
    if (star2Appear * starExit > 0.01) {
      drawOpticalStar(
        ctx,
        pos2.x,
        pos2.y,
        baseSize * (0.4 + 0.6 * star2Appear) * breathe,
        star2Appear * starExit,
        0,
      );
    }
  }, [frame]);

  return (
    <AbsoluteFill>
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        style={{width: '100%', height: '100%', display: 'block'}}
      />
    </AbsoluteFill>
  );
};
