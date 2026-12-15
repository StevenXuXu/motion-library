import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {clamp, easeInOut, easeOut} from '../lib/anim';

type App = {
  color: string;
  symbol: 'play' | 'triangle' | 'diamond' | 'star' | 'circle' | 'chat' | 'blank';
  badge: boolean;
};

const APPS: App[] = [
  {color: '#12a8d0', symbol: 'play', badge: true},
  {color: '#ff4b24', symbol: 'triangle', badge: true},
  {color: '#c35bf2', symbol: 'diamond', badge: true},
  {color: '#f4e63f', symbol: 'star', badge: true},
  {color: '#16a279', symbol: 'circle', badge: true},
  {color: '#ffcc08', symbol: 'blank', badge: false},
  {color: '#ff9bca', symbol: 'play', badge: true},
  {color: '#11a9c9', symbol: 'chat', badge: true},
  {color: '#b8e85d', symbol: 'blank', badge: false},
  {color: '#b9e85d', symbol: 'blank', badge: false},
  {color: '#c1ea62', symbol: 'blank', badge: false},
  {color: '#139d6b', symbol: 'triangle', badge: true},
  {color: '#12a8d0', symbol: 'diamond', badge: true},
  {color: '#f0df2e', symbol: 'blank', badge: false},
  {color: '#ff9bca', symbol: 'blank', badge: false},
];

const SYMBOL: React.FC<{kind: App['symbol']}> = ({kind}) => {
  if (kind === 'play') {
    return (
      <polygon
        points="42,31 42,85 86,58"
        fill="#f5e8ba"
        stroke="#2a1f14"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
    );
  }
  if (kind === 'triangle') {
    return (
      <polygon
        points="58,31 84,83 32,83"
        fill="#f5e8ba"
        stroke="#2a1f14"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
    );
  }
  if (kind === 'diamond') {
    return (
      <polygon
        points="58,26 86,58 58,90 30,58"
        fill="#f5e8ba"
        stroke="#2a1f14"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
    );
  }
  if (kind === 'star') {
    return (
      <polygon
        points="58,25 68,48 93,51 74,68 79,92 58,80 37,92 42,68 23,51 48,48"
        fill="#f5e8ba"
        stroke="#2a1f14"
        strokeWidth={2}
        strokeLinejoin="round"
      />
    );
  }
  if (kind === 'circle') {
    return (
      <circle
        cx={58}
        cy={58}
        r={25}
        fill="#f5dfb0"
        stroke="#2a1f14"
        strokeWidth={2}
      />
    );
  }
  if (kind === 'chat') {
    return (
      <path
        d="M 31 40 C 31 30 39 25 54 25 C 72 25 82 31 82 44 C 82 58 70 66 53 66 C 49 66 45 65 41 64 L 32 73 L 35 58 C 32 54 31 47 31 40 Z"
        fill="#f5e0b1"
        stroke="#2a1f14"
        strokeWidth={2}
      />
    );
  }
  return null;
};

const AppTile: React.FC<{
  app: App;
  index: number;
  appearFrame: number;
}> = ({app, index, appearFrame}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const local = frame - appearFrame;
  const pop = spring({frame: local, fps, config: {damping: 12, stiffness: 180, mass: 0.6}});
  const colour = local >= 0 ? app.color : '#b7e85c';
  const scale = local <= 0 ? 1 : 0.88 + pop * 0.12;
  const x = 48 + (index % 3) * 134;
  const y = 112 + Math.floor(index / 3) * 134;
  return (
    <g transform={`translate(${x + 58} ${y + 58}) scale(${scale}) translate(-58 -58)`}>
      <rect x={0} y={0} width={116} height={116} rx={12} fill="#102a25" opacity={0.28} transform="translate(4 5)" />
      <rect x={0} y={0} width={116} height={116} rx={12} fill={colour} stroke="#17271e" strokeWidth={3} />
      <g opacity={local >= 0 ? 1 : 0}>
        <SYMBOL kind={app.symbol} />
      </g>
      {app.badge && local >= 0 ? (
        <g
          transform={`translate(104 12) scale(${0.4 + 0.6 * interpolate(local, [0, 5], [0, 1], clamp)})`}
        >
          <circle r={12} fill="#ff342f" stroke="#1d251b" strokeWidth={2.6} />
          <circle r={4} fill="#ff8b7d" opacity={0.75} transform="translate(-3 -4)" />
        </g>
      ) : null}
    </g>
  );
};

/**
 * 6.5 – 8.35s
 * An app drawer assembles itself in front of a tiled screen, then flips over
 * and disappears. The room from the next scene is hiding behind its glass.
 */
export const PhoneScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const u = frame / fps;

  const deviceIn = spring({
    frame: frame - 5,
    fps,
    config: {damping: 13, stiffness: 130, mass: 0.8},
  });
  const bgMix = interpolate(frame, [2, 10], [0, 1], {...clamp, easing: easeInOut});
  const background = interpolateColors(bgMix, [0, 1], ['#c7f346', '#00a88e']);
  const stripesOpacity = interpolate(frame, [0, 6], [1, 0], clamp);
  const gridOpacity = interpolate(frame, [5, 12], [0, 1], clamp);

  // Phone page-turn. Starts at local 26 (7.58s), fully turned by local 38.
  const flip = interpolate(
    frame,
    [26, 31, 34, 38, 43],
    [0, -42, -88, -156, -180],
    {...clamp, easing: easeInOut},
  );
  const phoneScale =
    (0.72 + 0.28 * deviceIn) *
    interpolate(frame, [30, 36, 41], [1, 0.52, 0.28], {...clamp, easing: easeInOut});
  const phoneOpacity =
    interpolate(frame, [5, 9], [0, 1], clamp) * interpolate(frame, [32, 39], [1, 0], clamp);
  const phoneY = interpolate(frame, [26, 34, 43], [0, 10, 50], clamp);

  return (
    <AbsoluteFill style={{background: background, overflow: 'hidden'}}>
      {/* Teal tiled wall */}
      <AbsoluteFill style={{opacity: gridOpacity}}>
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(135deg, #00a36b 0%, #00a98b 42%, #00ab9c 70%, #009f8a 100%)',
            transform: `scale(${1.045 - gridOpacity * 0.045})`,
          }}
        />
        <AbsoluteFill
          style={{
            backgroundImage:
              'linear-gradient(rgba(0, 67, 59, 0.68) 2.5px, transparent 2.5px), linear-gradient(90deg, rgba(0, 67, 59, 0.68) 2.5px, transparent 2.5px)',
            backgroundSize: '336px 274px',
            backgroundPosition: '12px 28px',
          }}
        />
        {/* tiny warm registration dots */}
        <AbsoluteFill
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(255, 170, 110, 0.55) 2.4px, transparent 2.8px)',
            backgroundSize: '336px 274px',
            backgroundPosition: '44px 62px',
          }}
        />
      </AbsoluteFill>

      {/* Lime / white diagonal transition grid */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, opacity: stripesOpacity}}
      >
        <rect width={1920} height={1080} fill="#c7f346" />
        <g stroke="#f6f2dd" strokeWidth={34} strokeLinecap="square">
          <line x1={-300} y1={840} x2={1400} y2={-240} />
          <line x1={-300} y1={-100} x2={1500} y2={980} />
          <line x1={680} y1={1180} x2={2200} y2={-80} />
          <line x1={870} y1={-140} x2={2260} y2={880} />
        </g>
        <g stroke="#163d29" strokeWidth={3}>
          <line x1={-300} y1={840} x2={1400} y2={-240} />
          <line x1={-300} y1={-100} x2={1500} y2={980} />
        </g>
      </svg>

      {/* floating phone */}
      <div
        style={{
          position: 'absolute',
          left: 960 - 240,
          top: 72,
          width: 480,
          height: 920,
          perspective: 2400,
          opacity: phoneOpacity,
          transform: `translateY(${phoneY}px) scale(${phoneScale})`,
          transformOrigin: '50% 48%',
          filter: 'drop-shadow(22px 26px 0 rgba(0, 56, 46, 0.25))',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformStyle: 'preserve-3d',
            transform: `rotateY(${flip}deg)`,
          }}
        >
          {/* front glass */}
          <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden'}}>
            <svg width={480} height={920} viewBox="0 0 480 920" style={{overflow: 'visible'}}>
              {/* side buttons */}
              <rect x={-10} y={168} width={12} height={92} rx={4} fill="#c9c5b8" stroke="#22231d" strokeWidth={2} />
              <rect x={-10} y={282} width={12} height={62} rx={4} fill="#c9c5b8" stroke="#22231d" strokeWidth={2} />
              <rect x={478} y={214} width={12} height={126} rx={4} fill="#c9c5b8" stroke="#22231d" strokeWidth={2} />
              {/* body */}
              <rect x={0} y={0} width={480} height={920} rx={7} fill="#f3eae5" stroke="#26251e" strokeWidth={3.2} />
              {/* earpiece */}
              <path d="M 190 38 H 280" stroke="#24261e" strokeWidth={3} strokeLinecap="round" />
              <circle cx={298} cy={38} r={7} fill="none" stroke="#24261e" strokeWidth={2.5} />
              {/* app tiles */}
              {APPS.map((app, index) => (
                <AppTile
                  key={index}
                  app={app}
                  index={index}
                  appearFrame={7 + index * 0.85}
                />
              ))}
              {/* small indicator marks at bottom */}
              <rect x={200} y={886} width={80} height={4} rx={2} fill="#c3bdb2" />
            </svg>
          </div>
          {/* back glass */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: 'rotateY(180deg)',
              backfaceVisibility: 'hidden',
            }}
          >
            <svg width={480} height={920} viewBox="0 0 480 920" style={{overflow: 'visible'}}>
              <defs>
                <linearGradient id="phone-back" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#0f4d52" />
                  <stop offset="0.45" stopColor="#0a3840" />
                  <stop offset="1" stopColor="#05242c" />
                </linearGradient>
              </defs>
              <rect x={0} y={0} width={480} height={920} rx={7} fill="url(#phone-back)" stroke="#071f26" strokeWidth={3} />
              <circle cx={240} cy={96} r={13} fill="none" stroke="#6e9da1" strokeWidth={2.5} />
              <path d="M 60 820 H 420" stroke="#1c5b62" strokeWidth={2} />
              <g opacity={0.3} stroke="#8bc3c5" strokeWidth={2}>
                {Array.from({length: 6}).map((_, i) => (
                  <line key={i} x1={90} y1={720 + i * 14} x2={390} y2={720 + i * 14} />
                ))}
              </g>
            </svg>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
