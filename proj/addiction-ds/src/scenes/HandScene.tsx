import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, easeOut} from '../lib/anim';

const ORANGE = '#ff4b13';
const TEAL = '#00b9a8';

const Finger: React.FC<{
  baseX: number;
  baseY: number;
  tipX: number;
  tipY: number;
  width: number;
  tap: number;
  index: number;
}> = ({baseX, baseY, tipX, tipY, width, tap, index}) => {
  const dx = tipX - baseX;
  const dy = tipY - baseY;
  const length = Math.hypot(dx, dy);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const extra = tap * (index === 1 || index === 2 ? 1 : 0.45);
  return (
    <g transform={`translate(${baseX} ${baseY}) rotate(${angle + extra})`}>
      <rect x={-width * 0.4} y={-width / 2} width={length + width * 0.4} height={width} rx={width / 2} fill={ORANGE} stroke="#221512" strokeWidth={2.2} />
      <ellipse
        cx={length - width * 0.36}
        cy={width * 0.04}
        rx={width * 0.29}
        ry={width * 0.36}
        fill="none"
        stroke="#181615"
        strokeWidth={4}
        transform={`rotate(${8 + index * 3} ${length - width * 0.36} ${width * 0.04})`}
      />
      <path d={`M ${width * 0.35} ${-width * 0.22} H ${length - width * 1.0}`} stroke="#ffd4ad" strokeWidth={width * 0.1} opacity={0.25} strokeLinecap="round" />
    </g>
  );
};

const HandPanel: React.FC<{frame: number}> = ({frame}) => {
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // A slow press, then a sharper tap roughly every 0.9 seconds.
  const phase = (t % 0.95) / 0.95;
  const tap = Math.pow(Math.max(0, Math.sin(Math.min(1, phase / 0.22) * Math.PI)), 2) * 10;
  const slowArm = Math.sin(t * 2.15) * 1.5;
  const handDrop = Math.sin(t * 2.6) * 3;

  return (
    <svg width={860} height={375} viewBox="0 0 860 375" style={{overflow: 'visible'}}>
      {/* panel ground */}
      <rect x={0} y={0} width={860} height={375} fill="#f1f2e4" />
      {/* teal sleeve in the lower-left corner */}
      <path
        d="M 0 128 C 64 122 124 126 180 150 C 216 166 234 214 242 270 C 248 316 240 350 232 375 L 0 375 Z"
        fill={TEAL}
      />
      <path d="M 0 140 C 61 135 120 139 170 157" fill="none" stroke="#7ee9db" strokeWidth={5} opacity={0.25} />
      {/* the black phone leaning against the duvet */}
      <path
        d="M 150 190 C 194 194 242 220 288 256 L 446 375 L 310 375 L 150 264 Z"
        fill="#0a0a0c"
      />
      <path d="M 184 214 C 224 222 260 244 296 274" fill="none" stroke="#2e2e31" strokeWidth={4} opacity={0.5} />
      {/* orange arm and palm */}
      <g transform={`rotate(${slowArm} 50 68)`}>
        <path
          d="M 0 0 L 348 0 C 392 10 432 28 466 56 C 504 88 528 128 522 162 C 516 194 490 212 462 206 C 438 200 422 178 408 152 C 394 180 378 202 352 214 C 326 228 296 218 286 194 C 278 174 282 148 296 128 C 304 116 310 108 312 102 L 0 92 Z"
          fill={ORANGE}
        />
        <path d="M 8 16 C 110 8 232 10 336 22" fill="none" stroke="#ffd4ad" strokeWidth={6} opacity={0.24} strokeLinecap="round" />
      </g>
      {/* fingers */}
      <g transform={`translate(0 ${handDrop})`}>
        <Finger baseX={430} baseY={62} tipX={520} tipY={92} width={29} tap={tap} index={0} />
        <Finger baseX={420} baseY={94} tipX={502} tipY={148} width={31} tap={tap} index={1} />
        <Finger baseX={402} baseY={122} tipX={472} tipY={190} width={31} tap={tap} index={1} />
        <Finger baseX={378} baseY={144} tipX={432} tipY={228} width={29} tap={tap} index={3} />
      </g>
      {/* speech-bubble suggestion */}
      <g transform="translate(612 266)">
        <path
          d="M -8 -6 C -8 -25 6 -34 22 -34 C 41 -34 54 -24 54 -8 C 54 11 40 21 21 21 C 16 21 10 20 5 18 L -9 29 L -5 13 C -7 8 -8 2 -8 -6 Z"
          fill="#f4f3e8"
          stroke="#1b1b18"
          strokeWidth={3}
        />
        <g fill="#1b1b18">
          <circle cx={11} cy={-8} r={2.6} />
          <circle cx={23} cy={-8} r={2.6} />
          <circle cx={35} cy={-8} r={2.6} />
        </g>
      </g>
      {/* the real phone on the floor, cut by the bottom of the panel */}
      <rect x={490} y={344} width={36} height={31} rx={2} fill="#111113" />
      <rect x={522} y={346} width={170} height={29} rx={3} fill="#c7c6bd" stroke="#1b1b18" strokeWidth={2.4} />
      <rect x={535} y={354} width={47} height={11} fill="none" stroke="#f3f0e3" strokeWidth={2.2} />
      <rect x={590} y={354} width={44} height={11} fill="none" stroke="#f3f0e3" strokeWidth={2.2} />
      {/* thin black panel frame */}
      <rect x={1.2} y={1.2} width={857.6} height={372.6} fill="none" stroke="#191915" strokeWidth={2.4} />
    </svg>
  );
};

/**
 * 52.75 – 57.0s
 * A single tight crop: a hand hovering over a phone, tapping, tapping, tapping
 * in a room so quiet that the only sound left is the fingertip.
 */
export const HandScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const panelOpacity = interpolate(frame, [0, 5], [0, 1], clamp);
  const panelScale = interpolate(frame, [0, 9], [1.46, 1], {...clamp, easing: easeOut});
  const drift = Math.sin(t * 1.6) * 2;
  const endingFade = interpolate(t, [3.93, 4.18], [1, 0.9], clamp);

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse at 50% 50%, #f4f4e8 0%, #f1f2e4 58%, #eef0e2 100%)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 525,
          top: 435,
          width: 860,
          height: 375,
          opacity: panelOpacity * endingFade,
          transform: `translate(${drift}px, ${Math.sin(t * 1.9 + 0.5) * 2}px) scale(${panelScale})`,
          transformOrigin: '54% 58%',
          filter: 'drop-shadow(0 0 0 rgba(0,0,0,0))',
        }}
      >
        <HandPanel frame={frame} />
      </div>
    </AbsoluteFill>
  );
};
