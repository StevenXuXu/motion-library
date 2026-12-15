import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, clamp01, easeInCubic, easeInOutCubic, easeOutCubic, lerp, tween} from '../lib';

export const BarsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 22.95 + frame / FPS;

  const lineIn = tween(t, 22.95, 23.06, 0, 1, easeOutCubic);
  const lineLen = lerp(620, 2600, easeInOutCubic(clamp01((t - 22.95) / 0.65)));
  const lineRot = lerp(9, -32, easeInOutCubic(clamp01((t - 22.95) / 0.7)));
  const lineFade = 1 - tween(t, 23.78, 23.92, 0, 1, easeInCubic);

  const barsIn = tween(t, 23.62, 23.78, 0, 1, easeOutCubic);
  const barsScale = lerp(0.5, 1.6, easeInCubic(clamp01((t - 23.62) / 0.4)));
  const barsRot = lerp(-62, -48, easeOutCubic(clamp01((t - 23.62) / 0.4)));
  const burst = tween(t, 23.9, 24.0, 0, 1, easeInCubic);

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FF8E9E" />
            <stop offset="50%" stopColor="#FF4E6B" />
            <stop offset="100%" stopColor="#FFB0C4" />
          </linearGradient>
          <filter id="lineGlow">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        <g opacity={lineIn * lineFade}>
          <g transform={`translate(960 540) rotate(${lineRot})`}>
            <line x1={-lineLen / 2} y1={0} x2={lineLen / 2} y2={0} stroke="#FF355C" strokeWidth={10} filter="url(#lineGlow)" opacity={0.6} />
            <line x1={-lineLen / 2} y1={0} x2={lineLen / 2} y2={0} stroke="url(#lineGrad)" strokeWidth={4.5} strokeLinecap="round" />
          </g>
        </g>

        {/* coloured wedges burst in from the lower-left */}
        <g opacity={barsIn}>
          <g transform={`translate(${lerp(520, 900, barsIn)} ${lerp(820, 560, barsIn)}) rotate(${barsRot}) scale(${barsScale})`}>
            <rect x={-1100} y={-70} width={2400} height={150} fill="#8E5CF0" />
            <rect x={-1100} y={100} width={2600} height={150} fill="#18C0E4" />
            <rect x={-1100} y={-280} width={2100} height={150} fill="#FF5FA2" opacity={0.85} />
            <rect x={-1100} y={280} width={2100} height={150} fill="#F6E91F" opacity={0.85} />
          </g>
        </g>

        {/* last-frame colour wash into the kaleidoscope */}
        <g opacity={burst}>
          <rect width={1920} height={1080} fill="#F2E93A" />
          <polygon points="0,0 1400,0 0,1080" fill="#FBA6C7" />
          <polygon points="1920,1080 700,1080 1920,0" fill="#FCA4C8" />
          <polygon points="0,1080 600,0 960,0" fill="#25C2E4" opacity={0.85} />
          <polygon points="1920,0 1320,1080 960,1080" fill="#B98DF5" opacity={0.85} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
