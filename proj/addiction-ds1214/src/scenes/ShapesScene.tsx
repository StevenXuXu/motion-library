import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  C,
  FPS,
  clamp01,
  easeInCubic,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  mixHex,
  tween,
} from '../lib';

const BG_KEYS: Array<[number, string]> = [
  [4.98, '#FCA4C8'],
  [5.14, '#FCA4C8'],
  [5.2, '#C883F5'],
  [5.3, '#45D4F5'],
  [5.4, '#C9EC39'],
  [5.5, '#FCA4C8'],
  [5.62, '#FCA4C8'],
  [5.7, '#B77BF0'],
  [5.78, '#C9EC39'],
  [6.5, '#C9EC39'],
];

const bgAt = (t: number) => {
  if (t <= BG_KEYS[0][0]) return BG_KEYS[0][1];
  for (let i = 0; i < BG_KEYS.length - 1; i++) {
    const [t0, c0] = BG_KEYS[i];
    const [t1, c1] = BG_KEYS[i + 1];
    if (t >= t0 && t <= t1) {
      return mixHex(c0, c1, clamp01((t - t0) / (t1 - t0)));
    }
  }
  return BG_KEYS[BG_KEYS.length - 1][1];
};

type CardDef = {
  color: string;
  w: number;
  h: number;
  dist: number;
  ang: number;
  spin: number;
  rot: number;
  phase: number;
  shape: 'rect' | 'trap';
  layer: number;
};

const CARDS: CardDef[] = [
  {color: '#FFE000', w: 230, h: 340, dist: 150, ang: -110, spin: 130, rot: 12, phase: 0.2, shape: 'rect', layer: 1},
  {color: '#25B7E8', w: 170, h: 300, dist: 190, ang: -40, spin: -100, rot: -8, phase: 2.1, shape: 'trap', layer: 2},
  {color: '#F4EDE0', w: 150, h: 72, dist: 250, ang: 10, spin: 75, rot: -14, phase: 1.1, shape: 'rect', layer: 3},
  {color: '#9D79F0', w: 110, h: 140, dist: 180, ang: 118, spin: -140, rot: 22, phase: 3.3, shape: 'rect', layer: 0},
  {color: '#FF4A00', w: 280, h: 230, dist: 230, ang: 150, spin: 85, rot: -6, phase: 4.4, shape: 'trap', layer: 4},
  {color: '#FFE000', w: 200, h: 240, dist: 250, ang: 65, spin: 120, rot: 8, phase: 0.9, shape: 'trap', layer: 2},
  {color: '#25B7E8', w: 160, h: 180, dist: 120, ang: -72, spin: -155, rot: 10, phase: 5.5, shape: 'rect', layer: 1},
  {color: '#F4EDE0', w: 130, h: 130, dist: 310, ang: 178, spin: 65, rot: 28, phase: 2.9, shape: 'rect', layer: 0},
  {color: '#69DBA0', w: 120, h: 270, dist: 150, ang: 42, spin: 170, rot: -4, phase: 1.7, shape: 'rect', layer: 3},
  {color: '#FF4A00', w: 70, h: 190, dist: 330, ang: -136, spin: -75, rot: 24, phase: 2.4, shape: 'rect', layer: 5},
  {color: '#F6EE9A', w: 15, h: 270, dist: 50, ang: 0, spin: 210, rot: 2, phase: 0.4, shape: 'rect', layer: 6},
  {color: '#FBC0E2', w: 180, h: 100, dist: 270, ang: 20, spin: 50, rot: -8, phase: 4.9, shape: 'rect', layer: 0},
  {color: '#FFE000', w: 90, h: 190, dist: 330, ang: 150, spin: -110, rot: -18, phase: 6.1, shape: 'trap', layer: 2},
  {color: '#25B7E8', w: 120, h: 210, dist: 190, ang: 84, spin: 140, rot: 18, phase: 5.9, shape: 'rect', layer: 1},
  {color: '#F4EDE0', w: 160, h: 56, dist: 260, ang: 200, spin: -60, rot: 6, phase: 3.7, shape: 'rect', layer: 0},
  {color: '#9D79F0', w: 150, h: 110, dist: 300, ang: 120, spin: 95, rot: -20, phase: 6.7, shape: 'rect', layer: 1},
];

const FAN_COLORS = [
  '#FF5A1F',
  '#FF8FC7',
  '#22C6E8',
  '#FF3D9A',
  '#1E9D62',
  '#B98DF5',
  '#2F6FD0',
  '#F6EE9A',
  '#FF5A1F',
  '#FF8FC7',
  '#22C6E8',
  '#FF3D9A',
  '#1E9D62',
  '#B98DF5',
];

export const ShapesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 5.0 + frame / FPS;

  const bg = bgAt(t);
  const chaos = 1 - tween(t, 5.62, 5.8, 0, 1, easeInOutCubic);
  const chaosP = clamp01((t - 5.0) / 0.65);
  const fanIn = tween(t, 5.72, 5.86, 0, 1, easeOutCubic);
  const fanCollapse = tween(t, 6.0, 6.32, 0, 1, easeInOutCubic);
  const fanScaleX = lerp(2.05, 1.06, easeInOutCubic(clamp01((t - 5.78) / 0.24))) * lerp(1, 0.055, fanCollapse);
  const fanScaleY = 1 + 0.12 * Math.sin(t * 5) * (1 - fanCollapse);
  const fanSway = Math.sin(t * 4.2) * 1.6 * (1 - fanCollapse);
  const zoom = 1.18 + 0.28 * easeInOutCubic(clamp01((t - 5.0) / 0.85)) + 0.1 * fanCollapse;
  const fadeOut = tween(t, 5.62, 5.78, 0, 1, easeInOutCubic);

  const fanBands = 14;
  const bandWidth = 210;

  return (
    <AbsoluteFill style={{backgroundColor: bg, overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        {/* ---- Phase A: flat coloured cards tumbling in a colour-flashing void ---- */}
        <g opacity={chaos}>
          <g transform={`translate(960 540) rotate(${lerp(-3, 4, chaosP)}) scale(${zoom}) translate(-960 -540)`}>
            {CARDS.map((card, i) => {
              const p = chaosP;
              const radius = card.dist * (0.98 + 0.55 * easeOutCubic(p));
              const a = ((card.ang + card.spin * (t - 5.0)) * Math.PI) / 180;
              const wobble = Math.sin(t * 4.5 + card.phase) * 22;
              const x = 960 + Math.cos(a) * radius + wobble;
              const y = 545 + Math.sin(a) * radius * 0.72 + Math.cos(t * 3.6 + card.phase) * 18;
              const rot = card.rot + card.spin * 0.34 * (t - 5.0) + Math.sin(t * 3 + card.phase) * 6;
              const sx = 1 + 0.16 * Math.sin(t * 4 + card.phase);
              const sy = 1 + 0.22 * Math.cos(t * 3.3 + card.phase) + 0.16 * p;
              const skew = 9 * Math.sin(t * 2.2 + card.phase + i);
              return (
                <g
                  key={i}
                  transform={`translate(${x} ${y}) rotate(${rot}) skewX(${skew}) scale(${sx} ${sy})`}
                >
                  <g transform="translate(8 9)">
                    {card.shape === 'rect' ? (
                      <rect
                        x={-card.w / 2}
                        y={-card.h / 2}
                        width={card.w}
                        height={card.h}
                        fill="#0B2B1E"
                        opacity={0.75}
                      />
                    ) : (
                      <polygon
                        points={`${-card.w / 2 + 14},${-card.h / 2} ${card.w / 2},${-card.h / 2 - 8} ${card.w / 2 - 16},${card.h / 2} ${-card.w / 2},${card.h / 2 + 8}`}
                        fill="#0B2B1E"
                        opacity={0.75}
                      />
                    )}
                  </g>
                  {card.shape === 'rect' ? (
                    <rect
                      x={-card.w / 2}
                      y={-card.h / 2}
                      width={card.w}
                      height={card.h}
                      fill={card.color}
                      stroke="#14241C"
                      strokeWidth={3}
                    />
                  ) : (
                    <polygon
                      points={`${-card.w / 2 + 14},${-card.h / 2} ${card.w / 2},${-card.h / 2 - 8} ${card.w / 2 - 16},${card.h / 2} ${-card.w / 2},${card.h / 2 + 8}`}
                      fill={card.color}
                      stroke="#14241C"
                      strokeWidth={3}
                      strokeLinejoin="round"
                    />
                  )}
                </g>
              );
            })}

            {/* stray curved strokes */}
            {[
              {x: 740, y: 420, rot: -35, len: 320, color: '#F6EE9A', phase: 0.2, w: 12},
              {x: 1180, y: 380, rot: 30, len: 280, color: '#F4EDE0', phase: 1.4, w: 9},
              {x: 900, y: 760, rot: 78, len: 250, color: '#F6EE9A', phase: 2.6, w: 10},
              {x: 1230, y: 760, rot: -65, len: 220, color: '#FF4A00', phase: 3.8, w: 16},
            ].map((b, i) => (
              <path
                key={i}
                d={`M 0 0 Q ${40 * Math.sin(t * 4 + b.phase)} ${-b.len * 0.5} 0 ${-b.len}`}
                transform={`translate(${b.x + Math.sin(t * 3 + i) * 30} ${b.y + Math.cos(t * 2.4 + i) * 30}) rotate(${b.rot + Math.sin(t * 2 + b.phase) * 18})`}
                fill="none"
                stroke={b.color}
                strokeWidth={b.w}
                strokeLinecap="round"
              />
            ))}

            {/* little hearts and sparks carrying over from the notification pile */}
            {[0, 1, 2, 3].map((i) => {
              const a = ((i * 90 + 30) * Math.PI) / 180 + (t - 5.0) * 1.3;
              const r = 180 + 60 * i;
              return (
                <path
                  key={i}
                  d="M0,45 C-42,12 -56,-14 -56,-28 C-56,-46 -42,-56 -26,-56 C-12,-56 -3,-46 0,-36 C3,-46 12,-56 26,-56 C42,-56 56,-46 56,-28 C56,-14 42,12 0,45 Z"
                  transform={`translate(${960 + Math.cos(a) * r} ${560 + Math.sin(a) * r * 0.7 - 80}) scale(${0.7 + i * 0.18}) rotate(${i * 30 + t * 30})`}
                  fill="#FF4B3E"
                  stroke="#14241C"
                  strokeWidth={3}
                />
              );
            })}
          </g>
        </g>

        {/* ---- Phase B: vertical rainbow stripes that accordion into a thin bundle ---- */}
        <g opacity={fanIn}>
          <g
            transform={`translate(960 540) rotate(${fanSway}) scale(${fanScaleX} ${fanScaleY}) translate(-960 -540)`}
          >
            {Array.from({length: fanBands}).map((_, i) => {
              const x = 960 + (i - (fanBands - 1) / 2) * bandWidth;
              const curve = Math.sin(i * 0.7 + t * 1.2) * 38;
              const topShift = Math.sin(i * 0.5 + 0.4) * 55;
              const bottomShift = Math.sin(i * 0.45 + 2.4) * 55;
              const x0 = x - bandWidth / 2;
              const x1 = x + bandWidth / 2;
              return (
                <path
                  key={i}
                  d={`M ${x0 + topShift} -120 C ${x0 + topShift - curve} 300 ${x0 + bottomShift - curve} 780 ${x0 + bottomShift} 1200 L ${x1 + bottomShift} 1200 C ${x1 + bottomShift + curve} 780 ${x1 + topShift + curve} 300 ${x1 + topShift} -120 Z`}
                  fill={FAN_COLORS[i % FAN_COLORS.length]}
                  stroke="#152415"
                  strokeWidth={5}
                />
              );
            })}
            {/* pale highlight curved line */}
            <path
              d={`M ${700 + Math.sin(t * 3) * 20} -120 C 620 260 780 820 840 1200`}
              fill="none"
              stroke="#F4EDE0"
              strokeWidth={16}
            />
          </g>
        </g>

        {/* pale vertical fade when collapsing */}
        <rect
          x={0}
          y={0}
          width={1920}
          height={1080}
          fill="#C9EC39"
          opacity={tween(t, 6.14, 6.34, 0, 0.35)}
        />
      </svg>
    </AbsoluteFill>
  );
};
