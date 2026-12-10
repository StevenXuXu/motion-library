import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {clamp, FONTS} from '../timeline';

/**
 * Outro — "Reconstruct" credits card
 * Duration: 55 frames (local f = 0..54, global 396..450)
 *   f = 0     : 1-frame pure black beat drop
 *   f = 1..54 : Dark vertical gradient (#050505 -> #222222), ultra-faint ghostly echoes
 *               of the 6-petal flower drifting slowly behind delicate calligraphic "Reconstruct",
 *               editorial serif credits, and tiny "October 11, 2023" footer.
 */
export const OutroScene: React.FC<{f: number}> = ({f}) => {
  if (f === 0) {
    return <AbsoluteFill style={{backgroundColor: '#050505'}} />;
  }

  const fadeIn = clamp(f, [1, 5], [0, 1]);
  const fadeOut = clamp(f, [46, 54], [1, 0]);
  const opacity = fadeIn * fadeOut;

  // Ultra-faint ghostly motif echo drifting behind credits (matches sheet_375_450.png)
  const ghostOpacity = clamp(f, [24, 34], [0.02, 0.06]) * fadeOut;
  const ghostX = interpolate(f, [1, 54], [690, 560]);
  const ghostRot = f * 0.9;
  const petalD =
    'M 0,0 C -8,-75 -26,-165 -28,-228 C -29,-264 -14,-282 0,-282 C 14,-282 29,-264 28,-228 C 26,-165 8,-75 0,0 Z';

  return (
    <AbsoluteFill
      style={{
        background: 'linear-gradient(180deg, #050505 0%, #090909 32%, #1e1e1e 82%, #242424 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Ultra-faint ghostly motif silhouette drifting behind */}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: ghostOpacity}}>
        <g transform={`translate(${ghostX}, 540) rotate(${ghostRot}) scale(1.25)`} fill="#000000">
          {[0, 58, 118, 178, 240, 298].map((a) => (
            <path key={a} d={petalD} transform={`rotate(${a})`} />
          ))}
        </g>
        <circle cx={1160} cy={510} r={140} fill="none" stroke="#000000" strokeWidth={3} />
      </svg>

      {/* Main Centered Credits */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity,
          paddingBottom: 38,
        }}
      >
        {/* Calligraphic "Reconstruct" with fine quote marks */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'flex-start',
            marginBottom: 42,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.serif,
              fontSize: 34,
              fontStyle: 'italic',
              color: '#dcdcdc',
              marginRight: 4,
              marginTop: -6,
              fontWeight: 300,
            }}
          >
            &ldquo;
          </span>
          <span
            style={{
              fontFamily: FONTS.script,
              fontSize: 84,
              fontWeight: 300,
              color: '#e2e2e2',
              letterSpacing: '0.02em',
              lineHeight: 1,
            }}
          >
            Reconstruct
          </span>
          <span
            style={{
              fontFamily: FONTS.serif,
              fontSize: 34,
              fontStyle: 'italic',
              color: '#dcdcdc',
              marginLeft: -8,
              marginTop: -6,
              fontWeight: 300,
            }}
          >
            &rdquo;
          </span>
        </div>

        {/* Refined Serif Credits */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
            fontFamily: FONTS.serif,
            fontSize: 22,
            color: '#d4d4d4',
            letterSpacing: '0.03em',
          }}
        >
          <span>Music</span>
          <span>Rainych - Overdose</span>
          <span>Video</span>
          <span style={{letterSpacing: '0.06em'}}>NEKOPAPER</span>
        </div>
      </div>

      {/* Bottom Date Footer */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 84,
          textAlign: 'center',
          fontFamily: FONTS.serif,
          fontSize: 13,
          color: '#a8a8a8',
          letterSpacing: '0.03em',
          opacity,
        }}
      >
        October 11, 2023
      </div>
    </AbsoluteFill>
  );
};
