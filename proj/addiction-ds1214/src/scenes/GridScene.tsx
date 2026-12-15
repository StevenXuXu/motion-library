import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {
  C,
  FPS,
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  tween,
} from '../lib';
import {
  BubbleGlyph,
  CircleGlyph,
  DiamondGlyph,
  PlayGlyph,
  StarGlyph,
  TriangleGlyph,
} from '../components/Doodles';

const pop = (t: number, at: number, damping = 11, stiffness = 190) => {
  if (t < at) return 0;
  return spring({
    frame: Math.round((t - at) * FPS),
    fps: FPS,
    config: {damping, stiffness, mass: 0.6},
    durationInFrames: Math.round(0.65 * FPS),
  });
};

type Glyph = 'play' | 'triangle' | 'diamond' | 'star' | 'circle' | 'square' | 'bubble' | 'none';

type Cell = {
  row: number;
  col: number;
  color: string;
  glyph: Glyph;
  dot: boolean;
  colorAt: number;
  dotAt: number;
};

const LIME = '#C8E94C';
const ICONS: Cell[] = [
  {row: 0, col: 0, color: '#25A9E0', glyph: 'play', dot: true, colorAt: 7.0, dotAt: 7.1},
  {row: 0, col: 1, color: '#FF5A1F', glyph: 'triangle', dot: true, colorAt: 7.03, dotAt: 7.13},
  {row: 0, col: 2, color: '#DA8CF4', glyph: 'diamond', dot: true, colorAt: 7.06, dotAt: 7.16},
  {row: 1, col: 0, color: '#F4E33D', glyph: 'star', dot: true, colorAt: 7.12, dotAt: 7.22},
  {row: 1, col: 1, color: '#007C3F', glyph: 'circle', dot: true, colorAt: 7.15, dotAt: 7.25},
  {row: 1, col: 2, color: '#F6C51F', glyph: 'square', dot: true, colorAt: 7.18, dotAt: 7.28},
  {row: 2, col: 0, color: '#FFA0C8', glyph: 'play', dot: true, colorAt: 7.24, dotAt: 7.34},
  {row: 2, col: 1, color: '#1E9FE0', glyph: 'bubble', dot: true, colorAt: 7.27, dotAt: 7.37},
  {row: 2, col: 2, color: LIME, glyph: 'none', dot: false, colorAt: 7.3, dotAt: 9},
  {row: 3, col: 0, color: '#DA8CF4', glyph: 'square', dot: true, colorAt: 7.36, dotAt: 7.46},
  {row: 3, col: 1, color: LIME, glyph: 'none', dot: false, colorAt: 7.39, dotAt: 9},
  {row: 3, col: 2, color: '#007C3F', glyph: 'triangle', dot: true, colorAt: 7.42, dotAt: 7.52},
  {row: 4, col: 0, color: '#25A9E0', glyph: 'diamond', dot: true, colorAt: 7.48, dotAt: 7.58},
  {row: 4, col: 1, color: '#F4E33D', glyph: 'circle', dot: true, colorAt: 7.51, dotAt: 7.61},
  {row: 4, col: 2, color: '#FFA0C8', glyph: 'star', dot: true, colorAt: 7.54, dotAt: 7.64},
];

const GLYPH = ({glyph}: {glyph: Glyph}) => {
  switch (glyph) {
    case 'play':
      return <PlayGlyph size={22} />;
    case 'triangle':
      return <TriangleGlyph size={24} />;
    case 'diamond':
      return <DiamondGlyph size={22} />;
    case 'star':
      return <StarGlyph size={22} />;
    case 'circle':
      return <CircleGlyph size={20} />;
    case 'square':
      return (
        <rect x={-17} y={-17} width={34} height={34} rx={8} fill="#F8D65A" stroke="#1D1D1D" strokeWidth={2.4} />
      );
    case 'bubble':
      return <BubbleGlyph size={22} />;
    default:
      return null;
  }
};

export const GridScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 6.3 + frame / FPS;

  const xLineT = tween(t, 6.4, 6.57, 0, 1, easeOutCubic);
  const xLinesOpacity = 1 - tween(t, 6.66, 6.82, 0, 1, easeInOutCubic);
  const tilesOpacity = tween(t, 6.68, 6.86, 0, 1, easeInOutCubic);
  const phoneIn = pop(t, 6.72, 12, 130);
  const phoneRot = lerp(-14, -1.5, easeOutCubic(clamp01((t - 6.72) / 0.55)));
  const phoneScale = phoneIn * lerp(1.08, 1, easeOutCubic(clamp01((t - 6.72) / 0.6)));
  const dark = tween(t, 7.82, 7.96, 0, 1, easeInOutCubic);
  const shrink = tween(t, 7.96, 8.16, 0, 1, easeInOutCubic);
  const phoneX = 960 + shrink * 150;
  const phoneY = 540 + shrink * 20 - 10 * dark;
  const phoneScaleFinal = phoneScale * lerp(1, 0.55, shrink);
  const phoneRotFinal = phoneRot + shrink * -18;
  const wallScale = 1 + 0.14 * tween(t, 7.95, 8.25, 0, 1, easeInOutCubic);
  const clockIn = pop(t, 7.98, 12, 170);
  const yellowSlide = tween(t, 8.16, 8.31, 0, 1, easeInOutCubic);
  const bundleOp = 1 - tween(t, 6.32, 6.48, 0, 1, easeInOutCubic);

  const tileBg = (
    <g transform={`translate(960 540) scale(${wallScale}) translate(-960 -540)`}>
      <rect x={0} y={0} width={1920} height={1080} fill="url(#tileBgGrad)" />
      <g stroke="#153B3A" strokeWidth={4} opacity={0.72}>
        {[70, 415, 760, 1105, 1450, 1795].map((x) => (
          <line key={x} x1={x} y1={-40} x2={x + 6} y2={1120} />
        ))}
        {[70, 390, 710, 1030].map((y) => (
          <line key={y} x1={-40} y1={y} x2={1960} y2={y + 8} />
        ))}
      </g>
    </g>
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#C9EC39', overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <linearGradient id="tileBgGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#009FA9" />
            <stop offset="55%" stopColor="#00948A" />
            <stop offset="100%" stopColor="#008959" />
          </linearGradient>
          <linearGradient id="phoneGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F3F0E3" />
            <stop offset="100%" stopColor="#FBE0E2" />
          </linearGradient>
          <linearGradient id="darkPhoneGrad" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#18303E" />
            <stop offset="100%" stopColor="#0B1C28" />
          </linearGradient>
          <filter id="phoneShadow" x="-30%" y="-20%" width="160%" height="140%">
            <feDropShadow dx={22} dy={28} stdDeviation={20} floodColor="#003B35" floodOpacity={0.55} />
          </filter>
        </defs>

        {/* residual rainbow bundle from the collapsing stripes */}
        <g opacity={bundleOp}>
          {['#FF5A1F', '#FF8FC7', '#22C6E8', '#FF3D9A', '#1E9D62', '#B98DF5', '#2F6FD0', '#F6EE9A', '#FF5A1F', '#FF8FC7'].map(
            (c, i) => (
              <rect
                key={i}
                x={960 - 34 + i * 7}
                y={-20}
                width={5.5}
                height={1120}
                fill={c}
              />
            ),
          )}
        </g>

        {/* white X on lime */}
        <g opacity={xLinesOpacity}>
          <g transform={`translate(960 540) rotate(${lerp(-8, 20, easeOutCubic(clamp01((t - 6.4) / 0.5)))}) scale(${xLineT})`}>
            {[-1, 1].map((dir) => (
              <g key={dir} transform={`rotate(${dir * 34})`}>
                <rect x={-1000} y={-53} width={2000} height={106} fill="#F6F3E7" />
                <rect x={-1000} y={-47} width={2000} height={94} fill="#152415" opacity={0.92} />
                <rect x={-1000} y={-43} width={2000} height={86} fill="#F6F3E7" />
              </g>
            ))}
          </g>
        </g>

        {/* tile wall */}
        <g opacity={tilesOpacity}>{tileBg}</g>

        {/* clock that appears as we dive into the bathroom */}
        <g transform={`translate(1335 470) scale(${clockIn})`} opacity={clockIn > 0 ? 1 : 0}>
          <circle r={62} fill="#FF6A1A" stroke="#112020" strokeWidth={4} />
          <circle r={52} fill="#F1EFE3" stroke="#112020" strokeWidth={3} />
          <line x1={0} y1={0} x2={-18} y2={-16} stroke="#112020" strokeWidth={5} strokeLinecap="round" />
          <line x1={0} y1={0} x2={16} y2={-18} stroke="#112020" strokeWidth={5} strokeLinecap="round" />
          <circle r={5} fill="#112020" />
        </g>

        {/* the phone */}
        <g
          transform={`translate(${phoneX} ${phoneY}) rotate(${phoneRotFinal}) scale(${phoneScaleFinal})`}
          filter="url(#phoneShadow)"
        >
          <rect x={-252} y={-460} width={444} height={912} rx={16} fill="#F6EFE4" stroke="#14241C" strokeWidth={4} />
          <rect x={-252} y={-460} width={444} height={912} rx={16} fill="url(#phoneGrad)" />
          <rect x={-258} y={-245} width={16} height={62} rx={5} fill="#B8B8AE" stroke="#14241C" strokeWidth={2.5} />
          <rect x={-258} y={-158} width={16} height={72} rx={5} fill="#B8B8AE" stroke="#14241C" strokeWidth={2.5} />
          <rect x={192} y={-240} width={18} height={150} rx={6} fill="#B8B8AE" stroke="#14241C" strokeWidth={2.5} />
          {/* top speaker + camera */}
          <line x1={-46} y1={-424} x2={6} y2={-424} stroke="#1B1B1B" strokeWidth={2.5} />
          <circle cx={34} cy={-424} r={5} fill="none" stroke="#1B1B1B" strokeWidth={2.5} />

          {ICONS.map((cell, i) => {
            const base = pop(t, 6.74 + (cell.row * 3 + cell.col) * 0.026, 11, 200);
            const colored = pop(t, cell.colorAt - 0.07, 11, 200);
            const dot = pop(t, cell.dotAt - 0.05, 10, 220);
            const x = -148 + cell.col * 148;
            const y = -288 + cell.row * 152;
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <g transform={`scale(${base})`}>
                  <rect
                    x={-49}
                    y={-47}
                    width={98}
                    height={94}
                    rx={14}
                    fill={LIME}
                    stroke="#14241C"
                    strokeWidth={3}
                  />
                </g>
                {colored > 0.01 ? (
                  <g transform={`scale(${colored})`}>
                    <rect
                      x={-49}
                      y={-47}
                      width={98}
                      height={94}
                      rx={14}
                      fill={cell.color}
                      stroke="#14241C"
                      strokeWidth={3}
                    />
                    <g transform="translate(0 2)">
                      <GLYPH glyph={cell.glyph} />
                    </g>
                  </g>
                ) : null}
                {cell.dot && dot > 0.01 ? (
                  <g transform={`translate(${41 + 8 * (1 - dot)} ${-41 + 8 * (1 - dot)}) scale(${dot})`}>
                    <circle r={12} fill="#FF3B30" stroke="#14241C" strokeWidth={2.5} />
                  </g>
                ) : null}
              </g>
            );
          })}

          {/* dark screen when the phone goes to sleep */}
          <rect
            x={-248}
            y={-456}
            width={436}
            height={904}
            rx={14}
            fill="url(#darkPhoneGrad)"
            opacity={dark}
          />
          <circle cx={0} cy={-404} r={7} fill="#0A1922" stroke="#1E3542" strokeWidth={2} opacity={dark} />
        </g>

        {/* yellow bathroom light sliding in from the left */}
        <g opacity={yellowSlide}>
          <polygon
            points={`${lerp(-80, 720, yellowSlide)},0 ${lerp(20, 960, yellowSlide)},0 ${lerp(-140, 620, yellowSlide)},1080 ${lerp(-260, 400, yellowSlide)},1080`}
            fill="#F3EA10"
          />
          <rect x={0} y={0} width={1920} height={1080} fill="#F6EE14" opacity={0.35 * yellowSlide} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
