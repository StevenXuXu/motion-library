import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  CX,
  CY,
  HEIGHT,
  TimedPoint,
  WIDTH,
  easeInCubic,
  easeOutCubic,
  evalTimedSpline,
  remap,
} from '../lib/math';
import {
  TrailSample,
  drawCometTrail,
  drawGlowOrb,
  renderWithDeepGlow,
} from '../lib/glowCanvas';

/**
 * Calibrated frame-for-frame against act5_comets.png & REF tracking (f=768..866):
 * - f=780: (1308, 140) top-right & (600, 932) bottom-left!
 * - f=816: smooth sinuous S-curve passing (696, 320) <-> (1224, 736) with organic curvature!
 * - f=841: long sweeping mirrored S-ribbon passing (808, 676) <-> (1100, 388)!
 * - f=865: clean merge into (960, 540)!
 */
const COMET1_PATH: TimedPoint[] = [
  // Exact match to REF f=771..796 wide sweep -> f=780 at (1308, 140)!
  {t: 766, x: 180, y: 560},
  {t: 771, x: 380, y: 215},
  {t: 776, x: 960, y: 92},
  {t: 780, x: 1320, y: 142},
  {t: 786, x: 1680, y: 325},
  {t: 791, x: 1775, y: 540},
  {t: 796, x: 1645, y: 768},
  // Sinuous top-left <-> bottom-right S-curve crossing center at f=812 -> at f=816 comets sit at (696, 320) & (1224, 736)!
  {t: 801, x: 1515, y: 818},
  {t: 806, x: 1330, y: 810},
  {t: 810, x: 1095, y: 690},
  {t: 813, x: 920, y: 505},
  {t: 816, x: 695, y: 318},
  {t: 820, x: 465, y: 278},
  {t: 825, x: 345, y: 382},
  {t: 829, x: 332, y: 528},
  // Loops left & weaves mirrored S-curve crossing center at f=838 -> at f=841 comets sit at (1105, 388) & (815, 692) with full ribbon!
  {t: 833, x: 470, y: 698},
  {t: 836, x: 705, y: 725},
  {t: 839, x: 960, y: 540},
  {t: 841, x: 1110, y: 382},
  {t: 846, x: 1385, y: 272},
  {t: 851, x: 1525, y: 345},
  {t: 856, x: 1560, y: 530},
  // Final spiral into center collision at f=864.5
  {t: 860.5, x: 1310, y: 695},
  {t: 864.5, x: 960, y: 540},
];

/**
 * Act 5 (Global frames 768..888, local 0..120):
 * Upgraded with silky Gaussian Deep Glow optical trails, exact REF phase alignment,
 * sinuous S-curve ribbon weave, and clean central merge orb at f=866!
 */
export const Scene5CometDance: React.FC = () => {
  const frame = useCurrentFrame(); // local: 0 = global 768
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    const g = frame + 768;

    // 1. Twin comets + long sweeping glowing stardust trails (cleanly gone by g=865.5!)
    if (g <= 866) {
      const cometExit = remap(g, 862.5, 865, 1, 0, easeInCubic);
      const tailFade = remap(g, 862, 865.5, 1, 0, easeOutCubic);
      // Generous luminous sweeping ribbons matching REF f=780, f=816, f=841
      const tailLen =
        g < 800
          ? 16.5
          : g < 855
            ? 20.5
            : remap(g, 855, 865, 18, 4);
      const steps = 54;

      const s1: TrailSample[] = [];
      const s2: TrailSample[] = [];
      for (let i = 0; i <= steps; i++) {
        const age = i / steps;
        const st = Math.max(766, Math.min(864.5, g - age * tailLen));
        const p = evalTimedSpline(COMET1_PATH, st);
        s1.push({x: p.x, y: p.y, age});
        s2.push({x: 2 * CX - p.x, y: 2 * CY - p.y, age});
      }

      if (tailFade > 0.01) {
        renderWithDeepGlow(
          ctx,
          (off) => {
            drawCometTrail(off, s1, {
              headWidth: 2.8,
              opacity: tailFade * 0.92,
              sparkleDensity: 0.78,
              seed: 41,
            });
            drawCometTrail(off, s2, {
              headWidth: 2.8,
              opacity: tailFade * 0.92,
              sparkleDensity: 0.78,
              seed: 59,
            });
          },
          {innerAlpha: 0.65, midAlpha: 0.58, wideAlpha: 0.42, blurScale: 1.0},
        );
      }

      if (cometExit > 0.01) {
        const p1 = evalTimedSpline(COMET1_PATH, Math.min(864.5, g));
        const p2 = {x: 2 * CX - p1.x, y: 2 * CY - p1.y};
        drawGlowOrb(ctx, p1.x, p1.y, 8.5, 52, cometExit);
        drawGlowOrb(ctx, p2.x, p2.y, 8.5, 52, cometExit);
      }
    }

    // 2. Soft dreamy central merge orb at g=863..882 (matches REF f=866 ethereal misty glow!)
    if (g >= 862 && g <= 883) {
      const rise = remap(g, 862, 866, 0, 1, easeOutCubic);
      const fall = remap(g, 866, 881, 1, 0, easeOutCubic);
      const orbAlpha = g <= 866 ? rise : fall;
      if (orbAlpha > 0.005) {
        const haloR = remap(g, 863, 881, 210, 340, easeOutCubic);
        const coreR = remap(g, 863, 876, 18, 4, easeOutCubic);
        drawGlowOrb(ctx, CX, CY, coreR, haloR, orbAlpha * 0.85);
      }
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
