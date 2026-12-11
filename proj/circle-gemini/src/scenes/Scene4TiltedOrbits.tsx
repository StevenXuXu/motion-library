import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  CX,
  CY,
  HEIGHT,
  WIDTH,
  clamp,
  easeOutCubic,
  lerp,
  remap,
} from '../lib/math';
import {
  Vec3,
  projectPerspective,
  rotX,
  rotY,
  rotZ,
  v3,
} from '../lib/projection3d';
import {drawGlowOrb, renderWithDeepGlow} from '../lib/glowCanvas';

/**
 * Act 4 (Global frames 672..768, local 0..96):
 * EXACT 3D XZ-plane tilt calibration:
 * An XZ-plane circle (y=0) foreshortens vertically by sin(planeTiltX)!
 * planeTiltX = 0.44 rad (~25 deg) produces the exact sleek low wide horizontal ellipses of REF f_0730
 * fitting cleanly inside 1920x1080 with both ringed Mini-Saturn planets gliding gracefully around the sphere!
 */
export const Scene4TiltedOrbits: React.FC = () => {
  const frame = useCurrentFrame(); // local: 0 = global 672
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    const entryEase = remap(frame, 0, 14, 0, 1, easeOutCubic);
    const drift = frame / 96;

    const fov = 1150;
    const camDist = lerp(1420, 1340, entryEase) - drift * 18;

    // Correct XZ-plane pitch (~24.5 deg -> sin ~ 0.415 vertical compression) + subtle ~12 deg diagonal roll!
    const planeTiltX = lerp(0.49, 0.44, entryEase) + drift * 0.014;
    const planeRollZ = lerp(0.24, 0.21, entryEase) - drift * 0.012;
    const planeYawY = lerp(-0.18, -0.1, entryEase) + drift * 0.025;

    // System center shifted right so wide sweeping rings extend cleanly to x ~ 90 on the left!
    const sysCenterX = CX + 150;
    const sysCenterY = CY + 28;

    const toCamSpace = (localP: Vec3): Vec3 => {
      let p = rotY(localP, planeYawY);
      p = rotX(p, planeTiltX);
      p = rotZ(p, planeRollZ);
      return p;
    };

    const projectOrbitPt = (localP: Vec3) =>
      projectPerspective(toCamSpace(localP), fov, camDist, sysCenterX, sysCenterY);

    // 3 concentric wide tilted rings matching REF f_0730 exact left-to-right framing!
    const rings = [
      {r: 1120, w: 3.1, a: 1.0},
      {r: 865, w: 2.1, a: 0.68},
      {r: 620, w: 1.65, a: 0.46},
    ];

    // Satellite orbital motion calibrated frame-for-frame to REF f=676, 706, 730, 754!
    // Sat 1 (outer/front bright ringed Saturn): lower-right (676) -> right (706) -> front-bottom-right (730) -> lower-left (754)!
    const sat1R = 865;
    const sat1Ang = 1.62 - frame * 0.036;
    // Sat 2 (middle ring smaller ringed Saturn): upper-right behind sphere (676) -> upper-left (706, 730) -> upper-right (754)!
    const sat2R = 865;
    const sat2Ang = -2.28 + frame * 0.025;

    const traceTiltedRing = (
      off: CanvasRenderingContext2D,
      radius: number,
      baseWidth: number,
      baseAlpha: number,
      sideFilter: 'back' | 'front',
    ) => {
      const segs = 180;
      off.save();
      off.lineCap = 'round';
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;

        const c0 = toCamSpace(v3(Math.cos(a0) * radius, 0, Math.sin(a0) * radius));
        const c1 = toCamSpace(v3(Math.cos(a1) * radius, 0, Math.sin(a1) * radius));
        const zMid = (c0.z + c1.z) * 0.5;

        if (sideFilter === 'back' && zMid <= 0) continue;
        if (sideFilter === 'front' && zMid > 0) continue;

        const p0 = projectPerspective(c0, fov, camDist, sysCenterX, sysCenterY);
        const p1 = projectPerspective(c1, fov, camDist, sysCenterX, sysCenterY);
        if (!p0.visible || !p1.visible) continue;

        const xMid = (p0.x + p1.x) * 0.5;
        // Blazing bright on left & front-bottom, fading seamlessly into darkness on far right (x > 1400)
        const leftLight = clamp(1.24 - (xMid - 140) / 1420, 0.02, 1.0);
        const depthFade = clamp(1.12 - zMid / (radius * 2.2), 0.35, 1.15);
        const alpha = clamp(baseAlpha * leftLight * depthFade, 0, 1);
        if (alpha < 0.015) continue;

        const perspW = baseWidth * ((p0.scale + p1.scale) * 0.5);
        off.beginPath();
        off.moveTo(p0.x, p0.y);
        off.lineTo(p1.x, p1.y);
        off.strokeStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
        off.lineWidth = Math.max(0.85, perspW);
        off.stroke();
      }
      off.restore();
    };

    const traceSatelliteRings = (
      off: CanvasRenderingContext2D,
      orbitR: number,
      ang: number,
      satScale: number,
      sideFilter: 'back' | 'front',
    ): {x: number; y: number; scale: number; alpha: number} | null => {
      const localCenter = v3(Math.cos(ang) * orbitR, 0, Math.sin(ang) * orbitR);
      const camCenter = toCamSpace(localCenter);
      if (sideFilter === 'back' && camCenter.z <= 0) return null;
      if (sideFilter === 'front' && camCenter.z > 0) return null;

      const projCenter = projectPerspective(
        camCenter,
        fov,
        camDist,
        sysCenterX,
        sysCenterY,
      );
      if (!projCenter.visible) return null;

      const visAlpha = clamp(1.12 - camCenter.z / 2100, 0.52, 1.0);
      const miniRadii = [76 * satScale, 138 * satScale];

      off.save();
      for (let m = 0; m < miniRadii.length; m++) {
        const mr = miniRadii[m];
        const segs = 64;
        off.beginPath();
        let started = false;
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const pt = projectOrbitPt(
            v3(
              localCenter.x + Math.cos(a) * mr,
              localCenter.y,
              localCenter.z + Math.sin(a) * mr,
            ),
          );
          if (!pt.visible) continue;
          if (!started) {
            off.moveTo(pt.x, pt.y);
            started = true;
          } else {
            off.lineTo(pt.x, pt.y);
          }
        }
        off.strokeStyle = `rgba(255,255,255,${(visAlpha * (m === 0 ? 0.48 : 0.85)).toFixed(3)})`;
        off.lineWidth = (m === 0 ? 1.35 : 2.15) * projCenter.scale;
        off.stroke();
      }
      off.restore();

      return {
        x: projCenter.x,
        y: projCenter.y,
        scale: satScale * projCenter.scale,
        alpha: visAlpha,
      };
    };

    // ===== PASS 1: BACK HALF OF ORBITAL RINGS & BACK SATELLITES =====
    const backOrbs: Array<{x: number; y: number; scale: number; alpha: number}> = [];
    renderWithDeepGlow(
      ctx,
      (off) => {
        for (const rg of rings) {
          traceTiltedRing(off, rg.r, rg.w, rg.a, 'back');
        }
        const o1 = traceSatelliteRings(off, sat1R, sat1Ang, 1.0, 'back');
        if (o1) backOrbs.push(o1);
        const o2 = traceSatelliteRings(off, sat2R, sat2Ang, 0.72, 'back');
        if (o2) backOrbs.push(o2);
      },
      {innerAlpha: 0.75, midAlpha: 0.72, wideAlpha: 0.62, blurScale: 1.15},
    );
    for (const o of backOrbs) {
      drawGlowOrb(ctx, o.x, o.y, 12 * o.scale, 62 * o.scale, o.alpha);
    }

    // ===== PASS 2: TRANSLUCENT DARK CELESTIAL SPHERE (OCCLUDES BACK RINGS!) =====
    const sphereCenter3D = v3(-12, -16, 0);
    const spCenter = projectOrbitPt(sphereCenter3D);
    const spR = 395 * spCenter.scale;

    ctx.save();
    const bodyGrad = ctx.createRadialGradient(
      spCenter.x - spR * 0.2,
      spCenter.y - spR * 0.12,
      spR * 0.1,
      spCenter.x,
      spCenter.y,
      spR,
    );
    bodyGrad.addColorStop(0, 'rgba(5, 5, 7, 0.88)');
    bodyGrad.addColorStop(0.78, 'rgba(3, 3, 5, 0.82)');
    bodyGrad.addColorStop(0.97, 'rgba(18, 18, 22, 0.42)');
    bodyGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(spCenter.x, spCenter.y, spR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // ===== PASS 3: SPHERE GREAT-CIRCLE ARCS + RIM + ATOM CORE + FRONT RINGS & SATELLITES =====
    const frontOrbs: Array<{x: number; y: number; scale: number; alpha: number}> = [];
    const atomCenter = projectOrbitPt(v3(26, 20, -25));

    renderWithDeepGlow(
      ctx,
      (off) => {
        // 3A. Top-left illuminated sphere rim crescent
        for (let i = 0; i < 80; i++) {
          const u = i / 80;
          const a0 = lerp(-Math.PI * 0.36, Math.PI * 0.66, u);
          const a1 = lerp(-Math.PI * 0.36, Math.PI * 0.66, (i + 1) / 80);
          const peak = Math.pow(Math.sin(u * Math.PI), 1.45);
          const rimA = peak * 0.72;
          if (rimA < 0.015) continue;
          const r0 = Math.PI - a0;
          const r1 = Math.PI - a1;
          off.beginPath();
          off.arc(spCenter.x, spCenter.y, spR, Math.min(r0, r1), Math.max(r0, r1));
          off.strokeStyle = `rgba(255,255,255,${rimA.toFixed(3)})`;
          off.lineWidth = 2.4;
          off.stroke();
        }

        // 3B. Two bold glowing great-circle meridian & equator arcs across front of sphere
        const sphereRad3D = 395;
        const spRotDrift = drift * 0.1;

        const traceGreatCircle = (sample3D: (u: number) => Vec3, maxW: number) => {
          const segs = 90;
          off.lineCap = 'round';
          for (let i = 0; i < segs; i++) {
            const u0 = i / segs;
            const u1 = (i + 1) / segs;
            const uMid = (u0 + u1) * 0.5;
            const p0 = projectPerspective(
              sample3D(u0),
              fov,
              camDist,
              sysCenterX - 10,
              sysCenterY - 14,
            );
            const p1 = projectPerspective(
              sample3D(u1),
              fov,
              camDist,
              sysCenterX - 10,
              sysCenterY - 14,
            );
            if (!p0.visible || !p1.visible) continue;

            const taper = Math.pow(Math.sin(uMid * Math.PI), 1.3);
            if (taper < 0.02) continue;

            off.beginPath();
            off.moveTo(p0.x, p0.y);
            off.lineTo(p1.x, p1.y);
            off.strokeStyle = `rgba(255,255,255,${taper.toFixed(3)})`;
            off.lineWidth = Math.max(0.85, maxW * taper);
            off.stroke();
          }
        };

        // Vertical meridian arc
        traceGreatCircle((u) => {
          const phi = lerp(-1.26, 1.28, u);
          const local = v3(
            -Math.cos(phi) * sphereRad3D * 0.34,
            Math.sin(phi) * sphereRad3D,
            -Math.cos(phi) * sphereRad3D * 0.94,
          );
          return rotZ(rotY(local, -0.22 + spRotDrift), 0.16);
        }, 3.9);

        // Curved equatorial arc
        traceGreatCircle((u) => {
          const theta = lerp(-1.44, 0.78, u);
          const local = v3(
            Math.sin(theta) * sphereRad3D,
            36,
            -Math.cos(theta) * sphereRad3D,
          );
          return rotZ(rotX(local, 0.44), 0.2 - spRotDrift * 0.4);
        }, 3.7);

        // 3C. Sleek 3D atomic/star-orbital emblem inside sphere
        const atomR = 78 * atomCenter.scale;
        const atomSpin = frame * 0.042;
        const loopTilts = [
          {rx: 1.25, ry: 0.22, rz: 0.18 + atomSpin * 0.3},
          {rx: 1.28, ry: -0.32, rz: 1.22 + atomSpin * 0.3},
          {rx: 1.24, ry: 0.14, rz: 2.26 + atomSpin * 0.3},
        ];

        for (let l = 0; l < loopTilts.length; l++) {
          const lt = loopTilts[l];
          const segs = 60;
          off.beginPath();
          for (let i = 0; i <= segs; i++) {
            const a = (i / segs) * Math.PI * 2 + atomSpin;
            let pt = v3(Math.cos(a) * atomR, Math.sin(a) * atomR * 0.21, 0);
            pt = rotX(pt, lt.rx * 0.42);
            pt = rotY(pt, lt.ry);
            pt = rotZ(pt, lt.rz);
            const sx = atomCenter.x + pt.x;
            const sy = atomCenter.y + pt.y;
            if (i === 0) off.moveTo(sx, sy);
            else off.lineTo(sx, sy);
          }
          off.strokeStyle = 'rgba(255,255,255,0.92)';
          off.lineWidth = 2.0;
          off.stroke();
        }

        // 3D. Front half of giant tilted orbital rings & front satellites
        for (const rg of rings) {
          traceTiltedRing(off, rg.r, rg.w, rg.a, 'front');
        }
        const f1 = traceSatelliteRings(off, sat1R, sat1Ang, 1.0, 'front');
        if (f1) frontOrbs.push(f1);
        const f2 = traceSatelliteRings(off, sat2R, sat2Ang, 0.72, 'front');
        if (f2) frontOrbs.push(f2);
      },
      {innerAlpha: 0.78, midAlpha: 0.75, wideAlpha: 0.65, blurScale: 1.2},
    );

    drawGlowOrb(ctx, atomCenter.x, atomCenter.y, 5, 32, 0.95);
    for (const o of frontOrbs) {
      drawGlowOrb(ctx, o.x, o.y, 12 * o.scale, 62 * o.scale, o.alpha);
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
