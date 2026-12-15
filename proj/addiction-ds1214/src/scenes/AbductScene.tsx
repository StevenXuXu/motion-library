import React from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {FPS, clamp01, easeInOutCubic, easeOutCubic, lerp, tween} from '../lib';
import {BlueHero} from '../components/BlueHero';

const pop = (t: number, at: number, damping = 10, stiffness = 190) => {
  if (t < at) return 0;
  return spring({
    frame: Math.round((t - at) * FPS),
    fps: FPS,
    config: {damping, stiffness, mass: 0.55},
    durationInFrames: Math.round(0.6 * FPS),
  });
};

export const AbductScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 19.45 + frame / FPS;
  const tt = t - 19.45;

  // triangle beam transition
  const triIn = tween(t, 19.45, 19.52, 0, 1, easeOutCubic);
  const triOut = 1 - tween(t, 19.6, 19.78, 0, 1, easeInOutCubic);
  const triScale = lerp(0.7, 1.42, easeInOutCubic(clamp01((t - 19.45) / 0.3)));
  const triRot = lerp(12, -20, clamp01((t - 19.45) / 0.33));

  // hero pose blend
  const p01 = tween(t, 20.16, 20.4, 0, 1, easeInOutCubic);
  const p12 = tween(t, 20.54, 20.74, 0, 1, easeInOutCubic);
  const pose = p01 + p12;

  const descend = easeOutCubic(clamp01((t - 19.76) / 0.3));
  const heroY = lerp(120, 0, descend) + Math.sin(tt * 4.2) * 8;
  const moveToCard = easeInOutCubic(clamp01((t - 20.5) / 0.32));
  const heroX = lerp(960, 900, p01 * 0.6 + moveToCard * 0.4) + Math.sin(tt * 2.3) * 6;
  const heroRot = Math.sin(tt * 2.8) * 5 - 8 * moveToCard;
  const heroScale = lerp(1.55, 1.8, descend) * lerp(1, 0.92, moveToCard);

  const cardIn = pop(t, 20.46, 9, 170);
  const cardPulse = 0.75 + 0.25 * Math.sin(tt * 9.2);
  const crumbs = t > 19.9;

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      <svg
        viewBox="0 0 1920 1080"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <linearGradient id="abTri" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" stopColor="#FFF04A" />
            <stop offset="55%" stopColor="#CBEFA6" />
            <stop offset="100%" stopColor="#25C8DC" />
          </linearGradient>
          <radialGradient id="abHalo" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#BFE8FF" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0B4BA0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="abInk" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#FF4DA0" stopOpacity="0.75" />
            <stop offset="55%" stopColor="#FF2D8A" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FF2D8A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="abCard" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF4F9E" />
            <stop offset="100%" stopColor="#FF3C56" />
          </linearGradient>
          <filter id="abGlow">
            <feGaussianBlur stdDeviation="34" />
          </filter>
          <filter id="abSmallGlow">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>

        {/* yellow funnel */}
        <g opacity={triIn * triOut}>
          <g transform={`translate(960 120) rotate(${triRot}) scale(${triScale})`}>
            <polygon points="-380,-40 380,-40 0,880" fill="url(#abTri)" />
          </g>
        </g>
        {/* cyan streak */}
        <g opacity={tween(t, 19.56, 19.64, 0, 1) * (1 - tween(t, 19.84, 20.0, 0, 1))}>
          <line
            x1={960 - 18 * clamp01((t - 19.6) / 0.3)}
            y1={-30}
            x2={lerp(1004, 1004, clamp01((t - 19.6) / 0.3))}
            y2={lerp(220, 620, clamp01((t - 19.6) / 0.32))}
            stroke="#20C9DE"
            strokeWidth={6}
            strokeLinecap="round"
          />
        </g>

        {/* halo */}
        <g opacity={descend}>
          <ellipse cx={heroX} cy={500 + heroY} rx={380} ry={340} fill="url(#abHalo)" filter="url(#abGlow)" />
        </g>

        {/* pink card on the floor */}
        <g opacity={cardIn > 0 ? 1 : 0}>
          <ellipse cx={748} cy={712} rx={250} ry={130} fill="url(#abInk)" filter="url(#abGlow)" opacity={cardPulse} />
          <g transform={`translate(748 706) rotate(-18) scale(${cardIn})`}>
            <rect x={-118} y={-68} width={236} height={136} rx={8} fill="url(#abCard)" stroke="#FFC1E2" strokeWidth={3} />
          </g>
        </g>

        {/* the hero */}
        <g opacity={descend} transform={`translate(${heroX} ${430 + heroY}) rotate(${heroRot}) scale(${heroScale})`}>
          <BlueHero pose={pose} t={tt} />
        </g>

        {/* phone crumbs */}
        {crumbs
          ? [0, 1, 2, 3, 4].map((i) => {
              const ty = (t - 19.9 - i * 0.14) % 1.6;
              if (ty < 0) return null;
              const x = 930 + Math.sin(ty * 5 + i * 1.7) * (70 + i * 22) + (i - 2) * 26;
              const y = 300 - ty * 170 + Math.cos(ty * 4 + i) * 16;
              return (
                <rect
                  key={i}
                  x={x}
                  y={y}
                  width={16 + (i % 3) * 6}
                  height={7 + (i % 2) * 4}
                  rx={3}
                  fill={i % 3 === 0 ? '#39D6A5' : '#E9F2DF'}
                  opacity={Math.max(0, 0.8 - ty * 0.4)}
                  transform={`rotate(${-25 + i * 26} ${x} ${y})`}
                />
              );
            })
          : null}

        {/* glint from the card */}
        <g opacity={tween(t, 20.62, 20.8, 0, 1)}>
          <circle cx={748} cy={700} r={48} fill="#FF8FC4" opacity={0.35} filter="url(#abSmallGlow)" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
