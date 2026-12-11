import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  CX,
  CY,
  HEIGHT,
  WIDTH,
  clamp,
  easeInCubic,
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  lerp,
  remap,
} from '../lib/math';
import {
  drawGlowOrb,
  drawSparklingRing,
  renderWithDeepGlow,
} from '../lib/glowCanvas';

/**
 * Act 2 (Global frames 325..463, local 0..138):
 * Upgraded with silky Gaussian Deep Glow bloom (fixing f=336 halo, f=400 4-ring symmetry, and f=456 collapse timing!).
 */
export const Scene2IntersectingRings: React.FC = () => {
  const frame = useCurrentFrame(); // local: 0 = global 325
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    const g = frame + 325;

    // Phase A: Intense dreamy bloom flash & 1 -> 2 horizontal split (g=325..354)
    const split2 = remap(g, 327, 346, 0, 1, easeOutQuart);
    const bloomRise = remap(g, 325, 336, 0.55, 1, easeOutCubic);
    const bloomFall = remap(g, 336, 352, 1, 0, easeOutCubic);
    const splitBloom = g <= 336 ? bloomRise : bloomFall;

    // Phase B: Pair rotation & smooth mitosis into 4 symmetric intersecting circles (g=354..390)
    const pairRot = remap(g, 354, 386, 0, Math.PI * 0.5, easeInOutCubic);
    const split4 = remap(g, 370, 390, 0, 1, easeInOutCubic);

    // Gentle hypnotic rotation across f=386..448, then fast swirl into vortex collapse f=448..462!
    const slowSpin = remap(g, 386, 448, 0, Math.PI * 0.25);
    const vortexSpin = remap(g, 448, 462, 0, Math.PI * 0.9, easeInCubic);
    const totalRot = pairRot + slowSpin + vortexSpin;

    // Phase C: Collapse into solid white disc (g=448..462 — so at g=456 rings are still clearly swirling!)
    const collapse = remap(g, 448, 462, 0, 1, easeInCubic);
    const collapseGlow =
      remap(g, 446, 457, 0, 1, easeOutCubic) *
      remap(g, 457, 464, 1, 0, easeInCubic);

    const solidDiscAlpha = remap(g, 459, 462, 0, 1, easeOutCubic);

    if (g < 462) {
      const ringR = lerp(lerp(152, 160, split4), 74, collapse);
      // Center offset: 96px for 2-ring pair (f=355), 88px for 4-ring symmetric clover (f=400)!
      const dBase = lerp(0, lerp(96, 88, split4), split2) * (1 - collapse);
      const sepAngle = lerp(0, Math.PI / 4, split4);

      const angles = [
        totalRot - sepAngle,
        totalRot + sepAngle,
        totalRot + Math.PI - sepAngle,
        totalRot + Math.PI + sepAngle,
      ];

      // Ambient soft volumetric halo behind rings at peak bloom (g=336) & vortex (g=456)
      if (splitBloom > 0.05) {
        drawGlowOrb(ctx, CX, CY, 45, 360, splitBloom * 0.36);
      }
      if (collapseGlow > 0.05) {
        drawGlowOrb(ctx, CX, CY, 42, 230, collapseGlow * 0.55);
      }

      const ringOpacity = 1 - solidDiscAlpha * 0.95;
      const radialFalloffStrength =
        remap(g, 385, 398, 0, 1, easeInOutCubic) * (1 - collapse);

      const indices = split4 < 0.005 ? [0, 2] : [0, 1, 2, 3];

      renderWithDeepGlow(
        ctx,
        (off) => {
          for (let k = 0; k < indices.length; k++) {
            const idx = indices[k];
            const a = angles[idx];
            const rx = CX + Math.cos(a) * dBase;
            const ry = CY + Math.sin(a) * dBase;

            const sparkleAmt =
              g < 350
                ? lerp(0.1, 0.28, remap(g, 336, 350, 0, 1))
                : split4 > 0.15
                  ? lerp(0.32, 0.78, radialFalloffStrength)
                  : 0.28;

            drawSparklingRing(off, rx, ry, ringR, {
              // Keep rings razor-thin (~2.4px) even at g=336 — let the Gaussian bloom pass create the dreamy halo!
              coreWidth:
                lerp(2.4, 1.85, radialFalloffStrength) +
                splitBloom * 0.9 +
                collapseGlow * 0.9,
              opacity: ringOpacity,
              sparkleAmount: sparkleAmt,
              phase: frame * 0.08 + idx * 1.3,
              seed: 31 + idx * 17,
              segments: 220,
              modulate:
                radialFalloffStrength > 0.02
                  ? (px, py) => {
                      const dist = Math.hypot(px - CX, py - CY);
                      const innerWeight = clamp(1 - (dist - 105) / 155, 0.26, 1);
                      return lerp(1, innerWeight, radialFalloffStrength);
                    }
                  : undefined,
            });
          }
        },
        {
          innerAlpha: 0.6 + splitBloom * 0.4 + collapseGlow * 0.35,
          midAlpha: 0.48 + splitBloom * 0.52 + collapseGlow * 0.45,
          wideAlpha: 0.32 + splitBloom * 0.68 + collapseGlow * 0.52,
          blurScale: 0.85 + splitBloom * 1.25 + collapseGlow * 0.75,
        },
      );
    }

    if (solidDiscAlpha > 0.005) {
      const discR = lerp(66, 74, solidDiscAlpha);
      ctx.save();
      ctx.globalAlpha = solidDiscAlpha;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(CX, CY, discR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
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
