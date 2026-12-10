import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp, expoInOut, FONTS, sharpOut} from '../timeline';

/**
 * Shot 02 — "Grid / Plane formation / Invalid / efficient / Delivery vector / interlace"
 * Duration: 15 frames (local f = 0..14, global 28..42)
 *   f = 0     : 1-frame pure black beat drop
 *   f = 1..14 : Sweeping parabolic string-art fan on left, 3D Y-rotating mirrored serif "Grid",
 *               4 stacked grey/white cards over small wireframe grid, sliding up on f=11..14.
 */
export const GridScene: React.FC<{f: number}> = ({f}) => {
  if (f === 0) {
    return <AbsoluteFill style={{backgroundColor: '#050505'}} />;
  }

  // Overall upward exit lift on f=11..14
  const stackLiftY = clamp(f, [10, 14], [0, -490], expoInOut);
  const fanLiftY = clamp(f, [11, 14], [0, -145], expoInOut);
  const interlaceLiftY = clamp(f, [11, 14], [0, -195], expoInOut);

  // Parabolic string-art fan (22 crisp straight white hairlines sweeping from top-left to bottom-right)
  const fanProgress = clamp(f, [1, 11], [0.22, 1.0], sharpOut);
  const lineCount = 22;
  const fanLines = Array.from({length: lineCount}).map((_, i) => {
    const t = i / (lineCount - 1);
    // Start point glides down the left side (or top-left diagonal)
    const x1 = interpolate(t, [0, 1], [0, 590]);
    const y1 = interpolate(t, [0, 1], [-40, 945]);
    // End point glides along bottom toward right
    const x2Full = interpolate(t, [0, 1], [540, 1525]);
    const y2Full = interpolate(t, [0, 1], [860, 1080]);
    // Progressive sweep
    const localP = clamp(fanProgress * 1.25 - t * 0.25, [0, 1], [0, 1]);
    const x2 = x1 + (x2Full - x1) * localP;
    const y2 = y1 + (y2Full - y1) * localP;
    return (
      <line
        key={i}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="rgba(255,255,255,0.74)"
        strokeWidth={i % 6 === 0 ? 1.8 : 1.15}
        strokeDasharray={i % 4 === 0 ? "13 3 24 4" : "2 3 10 4"}
        strokeDashoffset={-f * (i % 5 + 1)}
        opacity={clamp(localP, [0, 0.2], [0, 1])}
      />
    );
  });

  // 3D Y-rotating condensed serif "Grid" (mirrored around 180deg)
  const gridRotY = interpolate(f, [1, 4, 8, 12, 14], [112, 165, 195, 258, 285], {
    extrapolateRight: 'clamp',
  });
  const gridOpacity = clamp(f, [1, 2], [0, 1]) * clamp(f, [12, 14], [1, 0]);

  // Individual card reveal scaleY / rotateX
  const card1In = clamp(f, [1, 3], [0, 1], sharpOut);
  const card2In = clamp(f, [2, 5], [0, 1], sharpOut);
  const card3In = clamp(f, [4, 7], [0, 1], sharpOut);
  const card4In = clamp(f, [5, 8], [0, 1], sharpOut);

  return (
    <AbsoluteFill style={{backgroundColor: '#060606', overflow: 'hidden'}}>
      {/* Sweeping string-art curve fan */}
      <svg
        width={1920}
        height={1080}
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateY(${fanLiftY}px)`,
        }}
      >
        {fanLines}
        <path d="M-6 -10 Q150 618 910 988 Q1105 1069 1510 1080"
          pathLength={100} strokeDasharray={`${fanProgress * 100} 100`}
          fill="none" stroke="#d6d6d6" strokeWidth="1.4" opacity={0.68} />
      </svg>

      {/* Center stacked interface module */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateY(${stackLiftY}px)`,
          perspective: 900,
        }}
      >
        {/* Wireframe grid square behind cards */}
        <svg
          width={310}
          height={210}
          style={{
            position: 'absolute',
            left: 960 - 155,
            top: 470,
            opacity: clamp(f, [1, 4], [0, 0.9]),
          }}
        >
          {Array.from({length: 11}).map((_, i) => (
            <line
              key={`v-${i}`}
              x1={i * 31}
              y1={0}
              x2={i * 31}
              y2={210}
              stroke="rgba(255,255,255,0.14)"
              strokeWidth={1}
            />
          ))}
          {Array.from({length: 8}).map((_, i) => (
            <line
              key={`h-${i}`}
              x1={0}
              y1={i * 30}
              x2={310}
              y2={i * 30}
              stroke="rgba(255,255,255,0.14)"
              strokeWidth={1}
            />
          ))}
        </svg>

        {/* Spinning mirrored condensed serif "Grid" */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 300,
            display: 'flex',
            justifyContent: 'center',
            opacity: gridOpacity,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.serif,
              fontSize: 82,
              fontWeight: 500,
              color: '#f2f2f2',
              letterSpacing: '-0.04em',
              transform: `scaleX(0.42) rotateY(${gridRotY}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            Grid
          </div>
        </div>

        {/* 4 vertically stacked cards */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 468,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
          }}
        >
          {/* Card 1: Plane formation (diagonal white / grey split) */}
          <div
            style={{
              width: 228,
              height: 58,
              position: 'relative',
              overflow: 'hidden',
              backgroundColor: '#7f7f7f',
              transform: `scaleY(${card1In}) skewY(${interpolate(f, [1, 4], [1.5, 0.5], {extrapolateRight: 'clamp'})}deg)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width={228} height={58} style={{position: 'absolute', inset: 0}}>
              <polygon points="0,0 198,0 116,58 0,58" fill="#ffffff" />
            </svg>
            <span
              style={{
                position: 'relative',
                fontFamily: FONTS.serif,
                fontSize: 23,
                color: '#111111',
                letterSpacing: '-0.02em',
              }}
            >
              Plane formation
            </span>
          </div>

          {/* Card 2: Invalid (mirrored!) */}
          <div
            style={{
              width: 122,
              height: 56,
              position: 'relative',
              overflow: 'hidden',
              backgroundColor: '#848484',
              opacity: card2In,
              transform: `scaleX(${interpolate(card2In, [0, 1], [0.25, 1])})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width={122} height={56} style={{position: 'absolute', inset: 0}}>
              <polygon points="0,0 44,0 0,32" fill="#ffffff" />
            </svg>
            <span
              style={{
                position: 'relative',
                fontFamily: FONTS.serif,
                fontSize: 22,
                color: '#111111',
                transform: 'scaleX(-1)',
                display: 'inline-block',
              }}
            >
              Invalid
            </span>
          </div>

          {/* Card 3: efficient */}
          <div
            style={{
              width: 112,
              height: 54,
              backgroundColor: '#808080',
              opacity: card3In,
              transform: `scaleX(${interpolate(card3In, [0, 1], [0.2, 1])})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              style={{
                fontFamily: FONTS.serif,
                fontSize: 21,
                color: '#111111',
              }}
            >
              efficient
            </span>
          </div>

          {/* Card 4: Delivery vector (mirrored!) */}
          <div
            style={{
              width: 204,
              height: 56,
              backgroundColor: '#828282',
              opacity: card4In,
              transform: `scaleY(${card4In})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              style={{
                fontFamily: FONTS.serif,
                fontSize: 22,
                color: '#111111',
                transform: 'scaleX(-1)',
                display: 'inline-block',
              }}
            >
              Delivery vector
            </span>
          </div>

          {/* Tiny 4-dot marker */}
          <div
            style={{
              marginTop: 14,
              display: 'flex',
              gap: 4,
              opacity: card4In * 0.75,
            }}
          >
            {[0, 1, 2, 3].map((d) => (
              <span
                key={d}
                style={{
                  width: 3,
                  height: 3,
                  borderRadius: 99,
                  backgroundColor: '#cccccc',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Subtle right side metadata label */}
      <div
        style={{
          position: 'absolute',
          left: 1365,
          top: 810,
          fontFamily: FONTS.sans,
          fontSize: 13,
          color: 'rgba(255,255,255,0.22)',
          opacity: clamp(f, [5, 9], [0, 1]),
          transform: `translateY(${stackLiftY * 0.35}px)`,
        }}
      >
        Graph thinking
      </div>

      {/* Bottom centered "interlace" label */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 1008,
          textAlign: 'center',
          fontFamily: FONTS.sans,
          fontSize: 14,
          fontWeight: 500,
          color: '#e8e8e8',
          letterSpacing: '0.02em',
          opacity: clamp(f, [1, 3], [0, 1]),
          transform: `translateY(${interlaceLiftY}px)`,
        }}
      >
        interlace
      </div>
    </AbsoluteFill>
  );
};
