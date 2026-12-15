import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, easeIn, easeInOut, easeOut} from '../lib/anim';

/**
 * 5.83 – 6.83s
 * The exploded feed folds itself into a peacock fan of ribbons. A hard squeeze
 * turns the fan into a line; the line becomes a grid; the grid becomes a phone.
 */
export const FanScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const u = frame / fps;

  const sx = interpolate(
    frame,
    [0, 2, 6, 10, 13, 16],
    [0.22, 0.52, 0.92, 1.25, 1.46, 0.025],
    {...clamp, easing: easeInOut},
  );
  const sy = interpolate(frame, [0, 8, 13, 16], [0.88, 1.08, 1.12, 1.38], clamp);
  const swirl = interpolate(frame, [0, 16], [-8, 4], clamp);
  const lineIn = interpolate(u, [0.42, 0.5], [0, 1], clamp);
  const gridIn = interpolate(u, [0.54, 0.66], [0, 1], {...clamp, easing: easeOut});

  const ribbons = [
    {offset: -4, color: '#ff4b16', width: 170},
    {offset: -3.15, color: '#f7a8cf', width: 120},
    {offset: -2.35, color: '#16d2df', width: 160},
    {offset: -1.55, color: '#f2e84a', width: 150},
    {offset: -0.78, color: '#17aa6a', width: 190},
    {offset: 0.0, color: '#b25ffa', width: 190},
    {offset: 0.8, color: '#ff4b16', width: 150},
    {offset: 1.55, color: '#f7a8cf', width: 130},
    {offset: 2.35, color: '#16d2df', width: 160},
    {offset: 3.1, color: '#f2e84a', width: 150},
    {offset: 3.9, color: '#17aa6a', width: 150},
  ];

  return (
    <AbsoluteFill style={{backgroundColor: '#c7f346', overflow: 'hidden'}}>
      {/* broad colour planes still tumbling from the feed */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <g opacity={interpolate(frame, [0, 7], [1, 0.9], clamp)}>
          <rect
            x={960 + (1 - u) * 40}
            y={390 - u * 110}
            width={430}
            height={560}
            fill="#b65dfb"
            stroke="#0b2e1d"
            strokeWidth={3}
            transform={`rotate(${-6 + swirl} 1120 680)`}
          />
          <rect
            x={1045 - u * 90}
            y={-40 + u * 50}
            width={330}
            height={330}
            fill="#17a9c8"
            stroke="#0b2e1d"
            strokeWidth={3}
            transform={`rotate(${5 + swirl} 1210 120)`}
          />
          <rect
            x={430 - u * 120}
            y={250}
            width={240}
            height={440}
            fill="#ff4b16"
            stroke="#0b2e1d"
            strokeWidth={3}
            transform={`rotate(${-16 + swirl} 570 480)`}
          />
          <path d="M 800 1040 C 700 720 730 360 860 -40" fill="none" stroke="#f5e83e" strokeWidth={24} />
        </g>
      </svg>

      {/* the fan */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${sx}, ${sy}) rotate(${swirl * 0.15}deg)`,
          transformOrigin: '960px 1120px',
        }}
      >
        {ribbons.map((ribbon, i) => {
          const outer = 960 + ribbon.offset * 260;
          const ctrl = 960 + ribbon.offset * 330;
          return (
            <g key={i}>
              <path
                d={`M 960 1140 C ${960 + ribbon.offset * 85} 810 ${ctrl} 360 ${outer} -180`}
                fill="none"
                stroke="#102d1d"
                strokeWidth={ribbon.width + 4}
                opacity={0.12}
                transform="translate(14 18)"
              />
              <path
                d={`M 960 1140 C ${960 + ribbon.offset * 85} 810 ${ctrl} 360 ${outer} -180`}
                fill="none"
                stroke={ribbon.color}
                strokeWidth={ribbon.width}
                strokeLinecap="butt"
              />
              {i % 2 === 0 ? (
                <path
                  d={`M 960 1140 C ${960 + ribbon.offset * 85} 810 ${ctrl} 360 ${outer} -180`}
                  fill="none"
                  stroke="#f4efd3"
                  strokeWidth={6}
                  opacity={0.4}
                  transform={`translate(${ribbon.width * 0.24} 0)`}
                />
              ) : null}
            </g>
          );
        })}
      </svg>

      {/* squeezed line, then the grid */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
        <line
          x1={1000 + (1 - lineIn) * 30}
          y1={-20}
          x2={900}
          y2={1100}
          stroke="#ff4a16"
          strokeWidth={10}
          opacity={lineIn * (1 - gridIn * 0.55)}
        />
        <g opacity={gridIn}>
          <line x1={-100} y1={760} x2={1960} y2={-140} stroke="#123a26" strokeWidth={3} />
          <line x1={-100} y1={-140} x2={1200} y2={1140} stroke="#123a26" strokeWidth={3} />
          <line x1={980} y1={-100} x2={1500} y2={1180} stroke="#123a26" strokeWidth={3} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
