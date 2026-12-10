import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp, FONTS, sharpOut} from '../timeline';

/**
 * Crystalline 8-arm spiky star centerpiece (matching f_122.png).
 */
const SpikyStar: React.FC<{cx: number; cy: number; rot: number; scale: number; fill: string}> = ({
  cx,
  cy,
  rot,
  scale,
  fill,
}) => {
  const arms = [
    {a: -82, len: 215, w: 18},
    {a: -42, len: 195, w: 16},
    {a: -5, len: 175, w: 15},
    {a: 34, len: 205, w: 17},
    {a: 86, len: 220, w: 18},
    {a: 132, len: 175, w: 16},
    {a: 172, len: 210, w: 17},
    {a: -135, len: 225, w: 19},
  ];
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rot}) scale(${scale})`} fill={fill}>
      {arms.map((arm, idx) => (
        <g key={idx} transform={`rotate(${arm.a})`}>
          {/* Outer sharp diamond crystal tip */}
          <polygon
            points={`0,${-arm.len} ${arm.w * 0.72},${-arm.len * 0.68} 0,${-arm.len * 0.42} ${-arm.w * 0.72},${-arm.len * 0.68}`}
          />
          {/* Inner sharp needle connecting to hub */}
          <polygon
            points={`0,${-arm.len * 0.56} ${arm.w * 0.52},${-arm.len * 0.24} 0,0 ${-arm.w * 0.52},${-arm.len * 0.24}`}
          />
          {/* Secondary angular splinter */}
          <polygon
            points={`${arm.w * 0.45},${-arm.len * 0.46} ${arm.w * 1.15},${-arm.len * 0.28} ${arm.w * 0.28},${-arm.len * 0.14} 0,${-arm.len * 0.3}`}
          />
        </g>
      ))}
      <circle cx={0} cy={0} r={22} />
    </g>
  );
};

/**
 * Shot 07 — "Architectural / Product Designer:Clu Soh / ASSEMBLE"
 * Duration: 11 frames (local f = 0..10, global 116..126)
 *   f = 0     : Split black/white quadrant impact flash
 *   f = 1..9  : Left 63% triangulated architectural glass & halftone perforated facade
 *               gliding smoothly into frame, right 37% crisp white, 8-arm black spiky star
 *               with 3 stacked translucent diamond cast shadows + diagonal guide beams
 *   f = 10    : 1-frame complete dark inversion flash (invert(1)) right before Crusher!
 */
export const ArchitecturalScene: React.FC<{f: number}> = ({f}) => {
  // Frame 0: dramatic geometric split flash
  if (f === 0) {
    return (
      <AbsoluteFill style={{backgroundColor: '#f6f6f6', overflow: 'hidden'}}>
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          {/* Bottom black band */}
          <rect x={0} y={540} width={1920} height={540} fill="#050505" />
          {/* Left architectural shard block */}
          <g clipPath="inset(110px 1150px 0px 180px)">
            <polygon points="180,110 770,110 770,1080 180,1080" fill="#2a2a2a" />
            <polygon points="180,110 520,110 380,1080 180,1080" fill="#b8b8b8" />
            <polygon points="520,110 770,110 610,1080 380,1080" fill="#6a6a6a" />
            <polygon points="180,540 770,540 770,1080 180,1080" fill="#000000" fillOpacity={0.55} />
          </g>
          {/* White spiky star popping at bottom-center-right */}
          <SpikyStar cx={1255} cy={925} rot={-18} scale={0.95} fill="#ffffff" />
        </svg>
      </AbsoluteFill>
    );
  }

  const isInverted = f >= 10;
  const facadeSlideX = clamp(f, [1, 7], [-540, 0], sharpOut);
  const starRot = interpolate(f, [1, 10], [-14, 14], {extrapolateRight: 'clamp'});
  const starY = interpolate(f, [1, 4], [610, 540], {extrapolateRight: 'clamp', easing: sharpOut});
  const textY = interpolate(f, [1, 4], [790, 566], {extrapolateRight: 'clamp', easing: sharpOut});
  const footerHeight = clamp(f, [1, 4], [250, 38], sharpOut);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#f8f8f8',
        overflow: 'hidden',
        filter: isInverted ? 'invert(1)' : undefined,
      }}
    >
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs>
          {/* Perforated halftone dot patterns for architectural facade panels */}
          <pattern id="perfDense" width={7} height={7} patternUnits="userSpaceOnUse">
            <circle cx={2} cy={2} r={1.85} fill="#262626" />
            <circle cx={5.5} cy={5.5} r={1.85} fill="#262626" />
          </pattern>
          <pattern id="perfMedium" width={8} height={8} patternUnits="userSpaceOnUse">
            <circle cx={2.5} cy={2.5} r={1.55} fill="#525252" />
            <circle cx={6.5} cy={6.5} r={1.55} fill="#525252" />
          </pattern>
          <pattern id="perfLight" width={9} height={9} patternUnits="userSpaceOnUse">
            <circle cx={3} cy={3} r={1.15} fill="#8a8a8a" />
            <circle cx={7.5} cy={7.5} r={1.15} fill="#8a8a8a" />
          </pattern>

          <linearGradient id="glassPaneA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#b8b8b8" />
            <stop offset="100%" stopColor="#ececec" />
          </linearGradient>
          <linearGradient id="glassPaneB" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#888888" />
            <stop offset="100%" stopColor="#c8c8c8" />
          </linearGradient>
          <clipPath id="facadeClip">
            <rect x={0} y={0} width={1210} height={1080} />
          </clipPath>
        </defs>

        {/* Left 63% Triangulated Architectural Facade gliding in */}
        <g clipPath="url(#facadeClip)">
          <g transform={`translate(${facadeSlideX}, 0)`}>
            {/* Base bright aluminum backdrop */}
            <rect x={0} y={0} width={1210} height={1080} fill="#e6e6e6" />

            {/* Top-right dark black architectural roof void & diagonal beams */}
            <polygon points="850,0 1210,0 1210,400" fill="#090909" />
            <line x1={845} y1={0} x2={1210} y2={395} stroke="#ffffff" strokeWidth={18} />
            <line x1={875} y1={0} x2={1210} y2={360} stroke="#0a0a0a" strokeWidth={12} />
            <line x1={912} y1={0} x2={1210} y2={322} stroke="#ffffff" strokeWidth={14} />

            {/* Faceted glass & perforated metal triangles */}
            <polygon points="0,0 240,0 272,440 0,220" fill="url(#glassPaneB)" />
            <polygon points="0,0 240,0 272,440 0,220" fill="url(#perfMedium)" opacity={0.75} />

            <polygon points="240,0 560,0 620,645 272,440" fill="url(#glassPaneA)" />
            <polygon points="240,0 560,0 620,645 272,440" fill="url(#perfLight)" opacity={0.7} />

            <polygon points="560,0 855,0 1210,395 1210,1080 905,1080 620,645" fill="url(#glassPaneA)" />

            <polygon points="0,220 272,440 355,990 0,585" fill="#9a9a9a" />
            <polygon points="0,220 272,440 355,990 0,585" fill="url(#perfDense)" opacity={0.8} />

            <polygon points="272,440 620,645 550,1080 355,990" fill="#d0d0d0" />
            <polygon points="272,440 620,645 550,1080 355,990" fill="url(#perfLight)" opacity={0.6} />

            <polygon points="620,645 855,830 905,1080 550,1080" fill="#bcbcbc" />
            <polygon points="620,645 855,830 905,1080 550,1080" fill="url(#perfMedium)" opacity={0.45} />

            <polygon points="0,585 355,990 190,1080 0,1080" fill="#444444" />
            <polygon points="0,585 355,990 190,1080 0,1080" fill="url(#perfDense)" opacity={0.95} />

            {/* Crisp white architectural mullion seams */}
            <g stroke="#f4f4f4" strokeWidth={5.5} fill="none">
              <polyline points="0,220 272,440 620,645 855,830 905,1080" />
              <line x1={240} y1={0} x2={272} y2={440} />
              <line x1={272} y1={440} x2={355} y2={990} />
              <line x1={355} y1={990} x2={380} y2={1080} />
              <line x1={560} y1={0} x2={620} y2={645} />
              <line x1={620} y1={645} x2={550} y2={1080} />
              <line x1={0} y1={585} x2={355} y2={990} />
              <line x1={875} y1={170} x2={690} y2={355} strokeWidth={3} />
              <line x1={1050} y1={350} x2={835} y2={530} strokeWidth={3} />
              <line x1={875} y1={170} x2={1210} y2={520} strokeWidth={3} />
            </g>
            {/* Sharp dark structural seam line */}
            <line x1={560} y1={0} x2={750} y2={510} stroke="#111111" strokeWidth={6} />
          </g>
        </g>

        {/* Diagonal architectural guide beams crossing the spiky star */}
        <g stroke="#b8b8b8" strokeWidth={9} strokeLinecap="round" opacity={0.78}>
          <line x1={758} y1={812} x2={1780} y2={245} />
        </g>
        <g stroke="#b8b8b8" strokeWidth={3} opacity={0.7}>
          <line x1={1155} y1={505} x2={1775} y2={462} />
          <line x1={1425} y1={692} x2={1555} y2={510} strokeWidth={6} />
        </g>

        {/* 3 stacked translucent diamond cast shadows below the spiky star */}
        {[0, 1, 2, 3].map((k) => {
          const sy = starY - 40 + k * 76;
          return (
            <polygon
              key={k}
              points={`${1290},${sy - 56} ${1455},${sy + 18} ${1275},${sy + 68} ${1150},${sy - 8}`}
              fill="#787878"
              opacity={k === 0 ? 0.25 : 0.28 - k * 0.02}
            />
          );
        })}

        {/* Hero 8-arm crystalline spiky black star */}
        <SpikyStar cx={1255} cy={starY} rot={starRot} scale={1.0} fill="#080808" />

        {/* Horizontal hairline rule + 3 black dots */}
        <line x1={465} y1={684} x2={1850} y2={684} stroke="#222222" strokeWidth={1.3} />
        <g fill="#0a0a0a">
          <circle cx={953} cy={684} r={8.5} />
          <circle cx={1018} cy={684} r={8.5} />
          <circle cx={1072} cy={684} r={8.5} />
        </g>

        {/* Typography: Architectural / Product Designer:Clu Soh / ASSEMBLE */}
        <text
          x={716}
          y={textY}
          fill="#0d0d0d"
          fontFamily={FONTS.sans}
          fontSize={68}
          fontWeight={300}
          letterSpacing="-0.02em"
        >
          Architectural
        </text>
        <text
          x={719}
          y={textY + 40}
          fill="#1f1f1f"
          fontFamily={FONTS.sans}
          fontSize={22}
          fontWeight={400}
          letterSpacing="-0.01em"
        >
          Product Designer:Clu Soh
        </text>
        <text
          x={722}
          y={872}
          fill="#111111"
          fontFamily={FONTS.sans}
          fontSize={11}
          fontWeight={800}
          letterSpacing="0.02em"
        >
          ASSEMBLE
        </text>

        {/* Crisp bottom black footer strip */}
        <rect x={0} y={1080 - footerHeight} width={1920} height={footerHeight} fill="#050505" />
      </svg>
    </AbsoluteFill>
  );
};
