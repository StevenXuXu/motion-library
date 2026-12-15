import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, clamp01, easeInOutCubic, easeOutCubic, lerp, tween} from '../lib';

const hillPath = (
  baseY: number,
  amp: number,
  phase: number,
  freq: number,
  width = 2300,
  startX = -190,
  step = 26,
) => {
  const pts: string[] = [];
  for (let x = startX; x <= width; x += step) {
    const y =
      baseY +
      Math.sin((x / 360) * freq + phase) * amp +
      Math.sin((x / 150) * freq + phase * 2.3) * amp * 0.32;
    pts.push(`${x.toFixed(0)},${y.toFixed(1)}`);
  }
  return `M ${startX},1200 L ${pts.join(' L ')} L ${width},1200 Z`;
};

export const UfoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 17.15 + frame / FPS;
  const tt = t - 17.15;

  const appear = tween(t, 17.15, 17.3, 0, 1, easeOutCubic);
  const zoom = lerp(0.95, 1.1, easeInOutCubic(clamp01(tt / 2.3)));
  const focusY = lerp(586, 546, easeInOutCubic(clamp01(tt / 2.3)));
  const bob = Math.sin(tt * 2.3) * 6;
  const beamPulse = 1 + 0.04 * Math.sin(tt * 5.3) + 0.018 * Math.sin(tt * 10.1);
  const flicker = 0.82 + 0.18 * Math.sin(tt * 6.6) + 0.05 * Math.sin(tt * 13.7);
  const manFloat = Math.sin(tt * 2.1) * 12;
  const manSink = 1 - 0.12 * clamp01(tt / 2.3);
  const spin = tt * 42;
  const hillPhase = tt * 0.9;

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <radialGradient id="ufoHorizon" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#0C73D0" stopOpacity="0.6" />
            <stop offset="55%" stopColor="#063A78" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ufoHill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0D5C9C" />
            <stop offset="45%" stopColor="#062A4E" />
            <stop offset="100%" stopColor="#020912" />
          </linearGradient>
          <linearGradient id="ufoBeam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F8F09C" />
            <stop offset="22%" stopColor="#D9F3B7" />
            <stop offset="55%" stopColor="#56D8D6" />
            <stop offset="85%" stopColor="#1EC1D6" />
            <stop offset="100%" stopColor="#26C7D8" />
          </linearGradient>
          <linearGradient id="ufoBeamEdge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FCF4A6" />
            <stop offset="70%" stopColor="#F5EC86" />
            <stop offset="100%" stopColor="#C3EA96" />
          </linearGradient>
          <linearGradient id="ufoSaucer" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFD400" />
            <stop offset="100%" stopColor="#B6E22C" />
          </linearGradient>
          <radialGradient id="ufoGlow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#F4FFF8" stopOpacity="0.95" />
            <stop offset="32%" stopColor="#B8FFF0" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#6DE8D8" stopOpacity="0" />
          </radialGradient>
          <filter id="ufoBlurBig">
            <feGaussianBlur stdDeviation="28" />
          </filter>
          <filter id="ufoBlurSmall">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        <g opacity={appear} transform={`translate(960 540) scale(${zoom}) translate(-960 ${-focusY})`}>
          <ellipse cx={960} cy={790} rx={900} ry={400} fill="url(#ufoHorizon)" />
          <ellipse cx={960} cy={560} rx={330} ry={470} fill="#1CCFD8" opacity={0.12 * flicker} filter="url(#ufoBlurBig)" />

          {/* saucer + beam */}
          <g transform={`translate(960 ${192 + bob})`}>
            <ellipse cx={0} cy={-4} rx={236} ry={66} fill="#25D8E8" opacity={0.25} filter="url(#ufoBlurBig)" />

            <g transform={`scale(${beamPulse} 1)`}>
              <path
                d="M -52 28 C -82 250 -196 640 -378 1280 L 378 1280 C 196 640 82 250 52 28 Z"
                fill="url(#ufoBeam)"
                opacity={0.96 * flicker}
              />
              <path
                d="M -52 28 C -82 250 -196 640 -378 1280 L -298 1280 C -144 640 -58 250 -36 28 Z"
                fill="url(#ufoBeamEdge)"
              />
              <path
                d="M 52 28 C 82 250 196 640 378 1280 L 298 1280 C 144 640 58 250 36 28 Z"
                fill="url(#ufoBeamEdge)"
              />
              <path
                d={`M -18 120 C ${-36 + Math.sin(tt * 4) * 10} 300 -44 430 -28 540 C -14 640 -60 720 -64 820 C -68 900 -40 970 -46 1060`}
                fill="none"
                stroke="#F8EF92"
                strokeWidth={24}
                strokeLinecap="round"
                opacity={0.85}
              />
              <path
                d={`M 24 150 C ${42 + Math.sin(tt * 3.4 + 1) * 10} 330 28 460 42 570 C 56 660 24 740 32 840 C 38 920 20 980 28 1070`}
                fill="none"
                stroke="#F8EF92"
                strokeWidth={20}
                strokeLinecap="round"
                opacity={0.82}
              />
              {[0, 1, 2].map((i) => (
                <line
                  key={i}
                  x1={0}
                  y1={190 + i * 190}
                  x2={0}
                  y2={310 + i * 190}
                  stroke="#F8FFF9"
                  strokeWidth={4}
                  opacity={0.7}
                  strokeLinecap="round"
                />
              ))}
              <ellipse cx={0} cy={40} rx={46} ry={17} fill="#FBF8C6" opacity={0.9} filter="url(#ufoBlurSmall)" />
            </g>

            {/* the abducted little guy */}
            <g transform={`translate(0 ${450 + manFloat}) scale(${manSink})`}>
              <circle r={90} fill="url(#ufoGlow)" opacity={0.9} />
              <g transform={`rotate(${spin})`}>
                <polygon
                  points="-26,-8 -20,-22 -4,-27 16,-24 28,-12 25,5 12,20 -8,22 -22,12"
                  fill="#031014"
                  stroke="#1ED0A4"
                  strokeWidth={2.5}
                />
                <polygon points="10,10 24,4 20,18" fill="#24D8B4" />
                <polygon points="-16,-14 -6,-20 -8,-8" fill="#0A7BA4" />
              </g>
            </g>

            {/* saucer body */}
            <g transform="translate(0 -10)">
              <line x1={0} y1={-56} x2={0} y2={-96} stroke="#16889B" strokeWidth={3.5} />
              <circle cx={0} cy={-102} r={7} fill="#25C9D6" />
              <circle cx={0} cy={-102} r={16} fill="#25C9D6" opacity={0.35} filter="url(#ufoBlurSmall)" />
              <path d="M -98 -22 C -84 -82 84 -82 98 -22 Z" fill="#081824" stroke="#1B6F88" strokeWidth={3} />
              <path d="M -60 -40 C -48 -66 48 -66 60 -40" fill="none" stroke="#1FA9C0" strokeWidth={3} opacity={0.8} />
              <ellipse cx={0} cy={-44} rx={13} ry={6} fill="#2CD7E8" opacity={0.6 + 0.3 * Math.sin(tt * 8)} />
              <ellipse cx={-46} cy={-32} rx={10} ry={4.5} fill="#2CD7E8" opacity={0.5 + 0.3 * Math.sin(tt * 7 + 1)} />
              <ellipse cx={46} cy={-32} rx={10} ry={4.5} fill="#2CD7E8" opacity={0.5 + 0.3 * Math.sin(tt * 7 + 2)} />
              <ellipse cx={0} cy={-10} rx={178} ry={27} fill="#06131E" stroke="#1A6A82" strokeWidth={3} />
              <ellipse cx={0} cy={-6} rx={162} ry={14} fill="#17B6CC" opacity={0.62} />
              {[-140, -84, -28, 28, 84, 140].map((x, i) => (
                <circle
                  key={x}
                  cx={x}
                  cy={-9}
                  r={5}
                  fill="#A9FFF2"
                  opacity={0.55 + 0.35 * Math.sin(tt * 9 + i)}
                />
              ))}
              <path
                d="M -166 4 Q 0 68 166 4 Q 120 0 0 0 Q -120 0 -166 4 Z"
                fill="url(#ufoSaucer)"
                stroke="#7F9E19"
                strokeWidth={2}
              />
              <path d="M -128 16 Q 0 52 128 16" fill="none" stroke="#FFF59A" strokeWidth={5} opacity={0.6 + 0.25 * Math.sin(tt * 6)} />
            </g>
          </g>

          {/* rolling hills */}
          <ellipse cx={960} cy={900} rx={780} ry={220} fill="#0A58A8" opacity={0.3} filter="url(#ufoBlurBig)" />
          <path
            d={hillPath(810, 70, hillPhase + 0.6, 1)}
            fill="url(#ufoHill)"
            stroke="#2A7FB6"
            strokeWidth={3}
            filter="url(#ufoBlurSmall)"
            opacity={0.7}
          />
          <path d={hillPath(810, 70, hillPhase + 0.6, 1)} fill="url(#ufoHill)" stroke="#54ACD9" strokeWidth={3} />
          <path d={hillPath(920, 90, hillPhase * 1.4 + 2.4, 1.3)} fill="#020910" stroke="#1E6A9E" strokeWidth={3} />
        </g>

        {/* light motes rising in the beam */}
        {Array.from({length: 12}).map((_, i) => {
          const y = 280 + ((tt * 115 + i * 130) % 800);
          const x = 960 + Math.sin(tt * 2 + i * 1.37) * (60 + (i % 4) * 20);
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={4 + (i % 3) * 2}
              fill="#D9FFF6"
              opacity={appear * (1 - (y - 280) / 820) * (0.25 + 0.2 * Math.sin(i * 2.3 + tt * 4))}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
