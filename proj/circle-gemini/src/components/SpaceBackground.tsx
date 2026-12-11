import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CX, CY, HEIGHT, WIDTH, hash1D} from '../lib/math';

interface StarSpec {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  twinkleSpeed: number;
  phase: number;
  driftX: number;
  driftY: number;
}

const STAR_COUNT = 240;

const STARS: StarSpec[] = Array.from({length: STAR_COUNT}, (_, i) => {
  const x = hash1D(i * 13.7 + 1.1) * WIDTH;
  const y = hash1D(i * 29.3 + 4.7) * HEIGHT;
  const r = 0.45 + Math.pow(hash1D(i * 47.9 + 9.2), 2.2) * 1.15;
  const baseAlpha = 0.05 + Math.pow(hash1D(i * 61.1 + 3.5), 1.8) * 0.24;
  const twinkleSpeed = 0.03 + hash1D(i * 79.3 + 2.1) * 0.07;
  const phase = hash1D(i * 97.7 + 8.3) * Math.PI * 2;
  const driftX = (hash1D(i * 113.1) - 0.5) * 0.04;
  const driftY = (hash1D(i * 131.9) - 0.5) * 0.04;
  return {x, y, r, baseAlpha, twinkleSpeed, phase, driftX, driftY};
});

/**
 * Persistent deep-space atmospheric backdrop:
 * - Soft monochrome radial vignette (#0d0d0d center -> #000000 edges)
 * - Subtle deterministic pinpoint starfield/dust across all 57 seconds
 */
export const SpaceBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Subtle radial dark vignette matching ref_video frame 20 (center ~11/255, corners ~0/255)
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const vig = ctx.createRadialGradient(CX, CY, 40, CX, CY, 960);
    vig.addColorStop(0, 'rgba(18, 18, 20, 1)');
    vig.addColorStop(0.38, 'rgba(10, 10, 12, 1)');
    vig.addColorStop(0.72, 'rgba(3, 3, 4, 1)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 1)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // 2. Subtle twinkling micro-starfield / cosmic film dust
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i];
      const sx = ((s.x + frame * s.driftX) % WIDTH + WIDTH) % WIDTH;
      const sy = ((s.y + frame * s.driftY) % HEIGHT + HEIGHT) % HEIGHT;
      // Slightly dimmer near far corners so stars blend organically with vignette
      const dist = Math.hypot((sx - CX) / CX, (sy - CY) / CY);
      const vigFade = Math.max(0.25, 1 - dist * 0.42);
      const twinkle = 0.55 + 0.45 * Math.sin(frame * s.twinkleSpeed + s.phase);
      const alpha = s.baseAlpha * twinkle * vigFade;

      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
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
