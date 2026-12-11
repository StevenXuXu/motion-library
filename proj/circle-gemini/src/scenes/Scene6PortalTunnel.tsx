import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  CX,
  CY,
  HEIGHT,
  TimedPoint,
  WIDTH,
  clamp,
  easeInCubic,
  easeInOutCubic,
  easeOutCubic,
  easeOutQuart,
  evalTimedSpline,
  fbm1D,
  hash1D,
  lerp,
  remap,
} from '../lib/math';
import {projectPerspective, rotY, v3} from '../lib/projection3d';
import {
  TrailSample,
  drawCometTrail,
  drawGlowOrb,
  renderWithDeepGlow,
} from '../lib/glowCanvas';

interface RingDef {
  radius: number;
  /** Positive z = deeper inside tunnel (left side in side view); negative z = closer to camera (right side in side view) */
  zTunnel: number;
  width: number;
  bracketsOnly?: boolean;
  seed: number;
}

/**
 * Exact 5 concentric target rings (radii measured from f_0898 & f_0920: 76, 157, 246, 335, 424 px).
 * Tighter zTunnel spacing creates the lush overlapping nested-bowl cone seen in REF f=1020 & f=1045!
 */
const TARGET_RINGS: RingDef[] = [
  {radius: 76, zTunnel: 380, width: 2.5, seed: 101},
  {radius: 157, zTunnel: 210, width: 2.0, bracketsOnly: true, seed: 109},
  {radius: 246, zTunnel: 40, width: 2.7, seed: 117},
  {radius: 335, zTunnel: -135, width: 2.9, seed: 127},
  {radius: 424, zTunnel: -310, width: 3.1, seed: 137},
];

/**
 * Comet trajectory calibrated to REF f=980, 988, 996, 1004, 1020, 1045, 1076, 1092, 1100!
 */
const COMET6_PATH: TimedPoint[] = [
  {t: 974, x: 1960, y: 740},
  {t: 980, x: 1815, y: 690},
  {t: 986, x: 1180, y: 545},
  {t: 989, x: 1020, y: 460},
  {t: 994, x: 1210, y: 384},
  {t: 1000, x: 1415, y: 368},
  {t: 1008, x: 1535, y: 392},
  {t: 1020, x: 1580, y: 458},
  {t: 1030, x: 1575, y: 552},
  {t: 1040, x: 1525, y: 632},
  {t: 1048, x: 1455, y: 680},
  {t: 1058, x: 1375, y: 710},
  {t: 1072, x: 1275, y: 705},
  {t: 1084, x: 1175, y: 715},
  {t: 1092, x: 1125, y: 735},
  {t: 1098, x: 1035, y: 655},
  {t: 1100, x: 1005, y: 625},
  {t: 1103, x: 960, y: 540},
];

/**
 * Act 6 (Global frames 885..1106, local 0..221):
 * Upgraded with:
 * - Genuine Gaussian Deep Glow optical bloom on all rings, flares, and comet
 * - Authentic luminous smoky cloud flash at f=889..893 with compact emerging core rings
 * - Exact 3D side-view aspect ratio (yaw ~ 1.21 -> 1.07) & overlapping nested-bowl cone extrusion (f=1020..1045)
 * - Authentic banking camera sweep from left-offset (f=1076) straight into the blazing core (f=1092..1104)!
 */
export const Scene6PortalTunnel: React.FC = () => {
  const frame = useCurrentFrame(); // local: 0 = global 885
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    const g = frame + 885;
    if (g >= 1105) return;

    // 1. Pre-ignition spark (g=885..889)
    if (g < 890) {
      const ignite = remap(g, 885, 889, 0, 1, easeInCubic);
      drawGlowOrb(ctx, CX, CY, 4 + ignite * 48, 24 + ignite * 230, ignite);
    }

    // 2. Explosive smoky radial light wash (g=888..899, peaking heavily at g=889..892 like REF f=891!)
    if (g >= 888 && g <= 901) {
      const washRise = remap(g, 888, 890, 0, 1, easeOutCubic);
      const washFall = remap(g, 890, 900, 1, 0, easeOutCubic);
      const wash = g <= 890 ? washRise : washFall;
      if (wash > 0.005) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const rad = ctx.createRadialGradient(CX, CY, 15, CX, CY, 1280);
        rad.addColorStop(0, `rgba(255,255,255,${(wash * 0.62).toFixed(3)})`);
        rad.addColorStop(0.22, `rgba(220,220,226,${(wash * 0.48).toFixed(3)})`);
        rad.addColorStop(0.58, `rgba(165,165,172,${(wash * 0.34).toFixed(3)})`);
        rad.addColorStop(1, `rgba(105,105,112,${(wash * 0.16).toFixed(3)})`);
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);

        // Layered smoky volumetric clouds (matches REF f=891!)
        for (let c = 0; c < 22; c++) {
          const ang = hash1D(c * 19.3) * Math.PI * 2;
          const dist = 80 + hash1D(c * 37.7) * 680;
          const cx = CX + Math.cos(ang) * dist;
          const cy = CY + Math.sin(ang) * dist * 0.65;
          const cr = 220 + hash1D(c * 53.1) * 320;
          const puff = ctx.createRadialGradient(cx, cy, 0, cx, cy, cr);
          puff.addColorStop(0, `rgba(255,255,255,${(wash * 0.16).toFixed(3)})`);
          puff.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = puff;
          ctx.beginPath();
          ctx.arc(cx, cy, cr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    if (g < 889) return;

    // 3. Unified 3D Camera & Ring Extrusion Parameters
    // Compact during cloud flash (g=889..891), bursting open swiftly across g=891..898!
    const burstScale =
      g < 891
        ? remap(g, 889, 891, 0.18, 0.34, easeOutCubic)
        : remap(g, 891, 899, 0.34, 1.0, easeOutQuart);

    // 3D Y-rotation: face-on (0) -> ~70 deg side-view (1.22 rad) at f=972 -> opens smoothly as cone extrudes across f=998..1026 -> banks back to face-on over f=1052..1094!
    const yawFlip = remap(g, 948, 974, 0, 1.22, easeInOutCubic);
    const extrude = remap(g, 998, 1028, 0, 1, easeOutCubic);
    const yawOpenCone = remap(g, 998, 1028, 0, 0.17, easeOutCubic);
    const yawBankProgress = remap(g, 1052, 1094, 0, 1, easeInOutCubic);

    const yaw = (yawFlip - yawOpenCone) * (1 - yawBankProgress);
    const signedYaw = -yaw;

    // Sideways pan shifts cone gracefully left during side view & banks smoothly back to center as camera swings in (matches REF f=1045 & f=1076!)
    const sidePanX = extrude * (1 - yawBankProgress) * -290;

    // Camera forward travel into tunnel (g=1042..1103) using easeInCubic so f=1076, f=1092 & f=1100 match REF's exact zoom!
    const flyProgress = remap(g, 1042, 1103, 0, 1, easeInCubic);
    const fov = 1120;
    const camDist = lerp(1180, -345, flyProgress);

    // Track projected core position so we can render its huge optical orb glow right on top
    const coreWorld = rotY(v3(0, 0, 380 * extrude), signedYaw);
    const coreProj = projectPerspective(coreWorld, fov, camDist, CX + sidePanX, CY);

    // 4. Render Horizontal Laser Flare + 5 Concentric 3D Rings + Comet through Genuine Gaussian Deep Glow!
    renderWithDeepGlow(
      ctx,
      (off) => {
        // 4A. Horizontal laser flare beam & outward curved vertical ticks (g=890..922, peak at f_0898!)
        if (g >= 890 && g <= 924) {
          const flareGrow = remap(g, 890, 898, 0.18, 1, easeOutQuart);
          const flareFade = remap(g, 899, 922, 1, 0, easeOutCubic);
          const flareAlpha = flareGrow * flareFade;

          if (flareAlpha > 0.01) {
            const halfLen = lerp(160, 675, flareGrow);
            off.save();
            const lineGrad = off.createLinearGradient(
              CX - halfLen,
              CY,
              CX + halfLen,
              CY,
            );
            lineGrad.addColorStop(0, `rgba(255,255,255,${(flareAlpha * 0.95).toFixed(3)})`);
            lineGrad.addColorStop(0.28, `rgba(255,255,255,${(flareAlpha * 0.62).toFixed(3)})`);
            lineGrad.addColorStop(0.5, `rgba(255,255,255,${(flareAlpha * 0.98).toFixed(3)})`);
            lineGrad.addColorStop(0.72, `rgba(255,255,255,${(flareAlpha * 0.62).toFixed(3)})`);
            lineGrad.addColorStop(1, `rgba(255,255,255,${(flareAlpha * 0.95).toFixed(3)})`);

            off.strokeStyle = lineGrad;
            off.lineWidth = 2.6;
            off.beginPath();
            off.moveTo(CX - halfLen, CY);
            off.lineTo(CX + halfLen, CY);
            off.stroke();

            // Two subtle curved vertical ripple ticks on each side
            const tickRadii = [495, 588];
            for (let t = 0; t < tickRadii.length; t++) {
              const tr = tickRadii[t] * lerp(0.88, 1.05, 1 - flareFade);
              const span = t === 0 ? 0.24 : 0.34;
              const tAlpha = flareAlpha * (t === 0 ? 0.68 : 0.54);
              for (const side of [0, Math.PI]) {
                off.beginPath();
                off.arc(CX, CY, tr, side - span, side + span);
                off.strokeStyle = `rgba(255,255,255,${tAlpha.toFixed(3)})`;
                off.lineWidth = 2.2;
                off.stroke();
              }
            }
            off.restore();
          }
        }

        // 4B. Five 3D concentric rings (deepest core ring first -> closest outer ring last)
        for (let rIdx = 0; rIdx < TARGET_RINGS.length; rIdx++) {
          const ring = TARGET_RINGS[rIdx];
          const zLocal = ring.zTunnel * extrude;
          const r = ring.radius * burstScale;
          const segs = 180;

          off.save();
          off.lineCap = 'round';
          for (let i = 0; i < segs; i++) {
            const a0 = (i / segs) * Math.PI * 2;
            const a1 = ((i + 1) / segs) * Math.PI * 2;
            const aMid = (a0 + a1) * 0.5;

            let arcMask = 1;
            if (ring.bracketsOnly) {
              const c = Math.abs(Math.cos(aMid));
              if (c < 0.52) continue;
              arcMask = clamp((c - 0.52) / 0.22, 0, 1);
            }

            const p0W = rotY(v3(Math.cos(a0) * r, Math.sin(a0) * r, zLocal), signedYaw);
            const p1W = rotY(v3(Math.cos(a1) * r, Math.sin(a1) * r, zLocal), signedYaw);

            const p0 = projectPerspective(p0W, fov, camDist, CX + sidePanX, CY);
            const p1 = projectPerspective(p1W, fov, camDist, CX + sidePanX, CY);
            if (!p0.visible || !p1.visible) continue;

            const nearFade = clamp((Math.min(p0.depth, p1.depth) - 25) / 140, 0, 1);
            if (nearFade <= 0.01) continue;

            const shimmer = 0.76 + 0.36 * fbm1D(i * 0.25 + ring.seed + frame * 0.05, 3);
            // In side-view cone (f=1045), top & bottom arches glow hottest while middle equatorial band softens delicately
            const sideArchFactor = lerp(
              1,
              0.24 + 0.86 * Math.pow(Math.abs(Math.sin(aMid)), 0.72),
              extrude * Math.min(1, Math.abs(yaw) / 0.9),
            );

            const alpha = clamp(arcMask * nearFade * shimmer * sideArchFactor, 0, 1);
            if (alpha < 0.02) continue;

            const perspScale = clamp((p0.scale + p1.scale) * 0.5, 0.35, 6.5);
            const coreW = ring.width * Math.min(3.2, perspScale);

            off.beginPath();
            off.moveTo(p0.x, p0.y);
            off.lineTo(p1.x, p1.y);
            off.strokeStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
            off.lineWidth = Math.max(0.95, coreW);
            off.stroke();
          }
          off.restore();
        }

        // 4C. Comet streaking past rings & diving cleanly up-left into core (f=976..1103)
        if (g >= 976 && g <= 1103) {
          const steps = 36;
          const tailLen = g < 1002 ? 12.5 : g < 1075 ? 9.5 : 7.0;
          const samples: TrailSample[] = [];
          for (let i = 0; i <= steps; i++) {
            const age = i / steps;
            const st = Math.max(974, g - age * tailLen);
            const p = evalTimedSpline(COMET6_PATH, st);
            samples.push({x: p.x, y: p.y, age});
          }

          const cometScale = remap(g, 1080, 1102, 1, 2.8, easeInCubic);
          drawCometTrail(off, samples, {
            headWidth: 3.3 * cometScale,
            opacity: 0.96,
            sparkleDensity: g < 1005 ? 0.85 : 0.42,
            seed: 83,
          });
        }
      },
      {
        innerAlpha: 0.76,
        midAlpha: 0.72,
        wideAlpha: 0.56,
        blurScale: 1.15,
      },
    );

    // 5. Horizontal flare end-point optical glints (g=891..916)
    if (g >= 891 && g <= 916) {
      const flareGrow = remap(g, 890, 898, 0.18, 1, easeOutQuart);
      const flareFade = remap(g, 899, 916, 1, 0, easeOutCubic);
      const halfLen = lerp(160, 675, flareGrow);
      if (flareGrow * flareFade > 0.02) {
        drawGlowOrb(ctx, CX - halfLen, CY, 5, 42, flareGrow * flareFade);
        drawGlowOrb(ctx, CX + halfLen, CY, 5, 42, flareGrow * flareFade);
      }
    }

    // 6. Blazing Central Core Orb (compact during f=891 cloud flash so rings shine through, swelling huge at f=1092..1103!)
    if (coreProj.visible) {
      const s = clamp(coreProj.scale, 0.4, 20);
      const swellBoost = remap(g, 1086, 1103, 1, 2.8, easeInCubic);
      const coreScale = burstScale * s * swellBoost;
      drawGlowOrb(
        ctx,
        coreProj.x,
        coreProj.y,
        19 * coreScale,
        96 * coreScale,
        1.0,
      );
    }

    // 7. Comet head optical orb
    if (g >= 976 && g <= 1103) {
      const cometScale = remap(g, 1080, 1102, 1, 2.8, easeInCubic);
      const head = evalTimedSpline(COMET6_PATH, g);
      drawGlowOrb(ctx, head.x, head.y, 9 * cometScale, 48 * cometScale, 1.0);
    }

    // 8. Blinding Final Core Explosion -> Pure White Flash at g=1104!
    if (g >= 1101) {
      const flashT = remap(g, 1101, 1104, 0, 1, easeInCubic);
      ctx.save();
      if (g === 1104) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
      } else {
        const expR = lerp(220, 1650, flashT);
        const grad = ctx.createRadialGradient(CX, CY, expR * 0.25, CX, CY, expR);
        grad.addColorStop(0, `rgba(255,255,255,${clamp(0.82 + flashT * 0.18, 0, 1)})`);
        grad.addColorStop(0.55, `rgba(255,255,255,${(flashT * 0.78).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
      }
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
