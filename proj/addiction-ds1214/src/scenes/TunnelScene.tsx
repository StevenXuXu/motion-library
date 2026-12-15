import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, clamp01, easeInCubic, easeInOutCubic, easeOutCubic, lerp, tween} from '../lib';

const COLORS = ['#F5E33C', '#FF3A9C', '#9B6BFF', '#14A85A', '#19C6E8', '#FF6A1F', '#F8A6C8', '#2A76C2', '#0E0C12', '#FFF1C4'];

const band = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (rr: number, a: number) => {
    const rad = (a * Math.PI) / 180;
    return `${(cx + Math.cos(rad) * rr).toFixed(1)},${(cy + Math.sin(rad) * rr).toFixed(1)}`;
  };
  return `M ${p(0, a0)} L ${p(r, a0)} L ${p(r, a1)} Z`;
};

export const TunnelScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 28.15 + frame / FPS;
  const tt = t - 28.15;
  const p = clamp01(tt / 0.83);

  const fadeIn = tween(t, 28.15, 28.2, 0, 1);
  const fadeOut = 1 - tween(t, 28.88, 29.02, 0, 1, easeInCubic);
  const vpX = 1980 + Math.sin(tt * 3.2) * 40;
  const vpY = 545 + Math.sin(tt * 4.1 + 0.7) * 50;
  const zoom = lerp(0.78, 1.12, easeInOutCubic(p));
  const drift = tt * 14;

  const bands = 20;
  const startAngle = 86;
  const endAngle = 274;

  return (
    <AbsoluteFill style={{backgroundColor: '#FCA4C8', overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <g opacity={fadeIn * fadeOut}>
          <g transform={`translate(${vpX} ${vpY}) scale(${zoom})`}>
            {Array.from({length: bands}).map((_, i) => {
              const step = (endAngle - startAngle) / bands;
              const a0 = startAngle + i * step + Math.sin(tt * 5 + i * 0.7) * 1.6 + drift;
              const a1 = startAngle + (i + 1) * step + Math.sin(tt * 5 + (i + 1) * 0.7) * 1.6 + drift;
              return (
                <path
                  key={i}
                  d={band(0, 0, 5200, a0, a1)}
                  fill={COLORS[(i + Math.floor(tt * 7)) % COLORS.length]}
                  stroke="#141414"
                  strokeWidth={3}
                  strokeLinejoin="round"
                />
              );
            })}
            {/* inner converging stripes */}
            {Array.from({length: 14}).map((_, i) => {
              const step = (endAngle - startAngle) / 14;
              const off = -drift * 1.7;
              const a0 = startAngle + i * step + off;
              const a1 = startAngle + (i + 1) * step + off;
              return (
                <path
                  key={`i${i}`}
                  d={band(0, 0, 2200, a0, a1)}
                  fill={COLORS[(i * 3 + Math.floor(tt * 9) + 4) % COLORS.length]}
                  stroke="#141414"
                  strokeWidth={4}
                />
              );
            })}
          </g>

          {/* speed ribbons crossing the tunnel */}
          {Array.from({length: 12}).map((_, i) => {
            const y = 70 + i * 96;
            const speed = 1.1 + (i % 3) * 0.7;
            const x = (tt * 2000 * speed + i * 337) % 2900 - 800;
            return (
              <rect
                key={i}
                x={x}
                y={y}
                width={260 + (i % 4) * 150}
                height={24 + (i % 3) * 10}
                rx={16}
                fill={COLORS[(i + 2) % COLORS.length]}
                opacity={0.55}
                transform={`rotate(-7 ${x} ${y})`}
              />
            );
          })}
        </g>

        <rect
          width={1920}
          height={1080}
          fill="#FF9FD2"
          opacity={tween(t, 28.9, 29.02, 0, 0.9, easeInCubic)}
        />
      </svg>
    </AbsoluteFill>
  );
};
