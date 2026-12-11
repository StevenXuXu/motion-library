import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  CX,
  CY,
  HEIGHT,
  WIDTH,
  easeOutCubic,
  easeOutQuart,
  remap,
} from '../lib/math';
import {
  createBoxMesh,
  createOctahedronMesh,
  createPyramidMesh,
  renderLitPolyhedron,
  renderLitSphere,
  v3,
} from '../lib/projection3d';
import {
  drawGlowOrb,
  drawSparklingRing,
  renderWithDeepGlow,
} from '../lib/glowCanvas';

// Sized to match full-res f_0580 & f_0620 proportions exactly
const CUBE_MED = createBoxMesh(38, 38, 38);
const BAR_CUBOID = createBoxMesh(58, 17, 17);
const OCTA_CRYSTAL = createOctahedronMesh(27);
const PYRAMID_SOLID = createPyramidMesh(21, 35);
const CUBE_SMALL = createBoxMesh(24, 24, 24);

/**
 * Act 3B (Global frames 552..672, local 0..120):
 * Upgraded with genuine Gaussian Deep Glow optical bloom on all 5 orbital rings & larger exact 3D solids!
 */
export const Scene3BSolarSystem: React.FC = () => {
  const frame = useCurrentFrame(); // local: 0 = global 552
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    const expand = remap(frame, 0, 11, 0.14, 1, easeOutQuart);
    const fadeIn = remap(frame, 0, 6, 0, 1, easeOutCubic);
    const sunPos = v3(CX, CY, 0);

    // 1. Five concentric shimmering orbital rings with genuine silky Deep Glow bloom!
    const ringConfigs = [
      {r: 100, width: 2.3, opacity: 0.92, sparkle: 0.18, seed: 51},
      {r: 200, width: 2.1, opacity: 0.88, sparkle: 0.3, seed: 57},
      {r: 300, width: 1.9, opacity: 0.82, sparkle: 0.42, seed: 63},
      {r: 400, width: 1.75, opacity: 0.74, sparkle: 0.56, seed: 71},
      {r: 500, width: 1.45, opacity: 0.56, sparkle: 0.86, seed: 79},
    ];

    renderWithDeepGlow(
      ctx,
      (off) => {
        for (let i = 0; i < ringConfigs.length; i++) {
          const cfg = ringConfigs[i];
          const ringScale = remap(
            frame,
            i * 0.9,
            10 + i * 1.1,
            0.12,
            1,
            easeOutQuart,
          );
          const r = cfg.r * ringScale;
          if (r < 5) continue;

          drawSparklingRing(off, CX, CY, r, {
            coreWidth: cfg.width,
            opacity: cfg.opacity * fadeIn,
            sparkleAmount: cfg.sparkle,
            phase: frame * (0.04 + i * 0.008),
            seed: cfg.seed,
            segments: i === 4 ? 320 : 240,
          });
        }
      },
      {
        innerAlpha: 0.72,
        midAlpha: 0.68,
        wideAlpha: 0.52,
        blurScale: 1.05,
      },
    );

    // 2. Soft dreamy blazing Central Sun (matches REF f_0580 / f_0620 volumetric aura!)
    const sunCoreR = remap(frame, 0, 8, 52, 46, easeOutCubic);
    const sunPulse = 1 + 0.022 * Math.sin(frame * 0.14);
    drawGlowOrb(ctx, CX, CY, sunCoreR * 0.95 * sunPulse, 210 * expand * sunPulse, 0.92);
    drawGlowOrb(ctx, CX, CY, sunCoreR * 0.68 * sunPulse, 115 * expand, 0.95);

    // 3. Six 3D point-lit tumbling geometric solids on Rings 2, 3, and 4
    const t = frame;
    const solidOpacity = remap(frame, 2, 10, 0, 1, easeOutCubic);

    // Ring 2 (r=200): 3D Cube
    {
      const r = 200 * expand;
      const ang = -1.16 + t * 0.0072;
      renderLitPolyhedron(
        ctx,
        CUBE_MED,
        v3(CX + Math.cos(ang) * r, CY + Math.sin(ang) * r, 0),
        v3(t * 0.032 + 0.5, t * 0.041 + 0.8, t * 0.022),
        sunPos,
        solidOpacity,
      );
    }

    // Ring 3 (r=300): 3D Rectangular Bar/Cuboid
    {
      const r = 300 * expand;
      const ang = 0.76 + t * 0.0046;
      renderLitPolyhedron(
        ctx,
        BAR_CUBOID,
        v3(CX + Math.cos(ang) * r, CY + Math.sin(ang) * r, 0),
        v3(t * 0.026 + 0.3, t * 0.018 + 1.1, ang + Math.PI / 2 + t * 0.012),
        sunPos,
        solidOpacity,
      );
    }

    // Ring 3 (r=300): 3D Octahedron / Crystal
    {
      const r = 300 * expand;
      const ang = 2.66 + t * 0.0044;
      renderLitPolyhedron(
        ctx,
        OCTA_CRYSTAL,
        v3(CX + Math.cos(ang) * r, CY + Math.sin(ang) * r, 0),
        v3(t * 0.035 + 1.2, t * 0.029, t * 0.02),
        sunPos,
        solidOpacity,
      );
    }

    // Ring 4 (r=400): 3D Lit Sphere (top, r=24px)
    {
      const r = 400 * expand;
      const ang = -1.87 + t * 0.0032;
      renderLitSphere(
        ctx,
        CX + Math.cos(ang) * r,
        CY + Math.sin(ang) * r,
        24 * expand,
        CX,
        CY,
        solidOpacity,
      );
    }

    // Ring 4 (r=400): 3D Pyramid (right)
    {
      const r = 400 * expand;
      const ang = -0.28 + t * 0.0036;
      renderLitPolyhedron(
        ctx,
        PYRAMID_SOLID,
        v3(CX + Math.cos(ang) * r, CY + Math.sin(ang) * r, 0),
        v3(t * 0.028 + 0.7, t * 0.038 + 0.4, t * 0.018),
        sunPos,
        solidOpacity,
      );
    }

    // Ring 4 (r=400): 3D Small Cube (bottom-left)
    {
      const r = 400 * expand;
      const ang = 1.9 + t * 0.0035;
      renderLitPolyhedron(
        ctx,
        CUBE_SMALL,
        v3(CX + Math.cos(ang) * r, CY + Math.sin(ang) * r, 0),
        v3(t * 0.038 + 0.9, t * 0.031 + 1.4, t * 0.025),
        sunPos,
        solidOpacity,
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
