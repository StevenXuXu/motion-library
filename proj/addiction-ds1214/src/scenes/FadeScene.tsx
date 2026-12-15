import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS, mixHex} from '../lib';

export const FadeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = 56.93 + frame / FPS;
  const p = Math.max(0, Math.min(1, (t - 56.93) / 1.55));
  const bg = mixHex('#1C1C1C', '#070707', Math.pow(p, 0.7));
  return (
    <AbsoluteFill style={{backgroundColor: bg}}>
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 45%, rgba(60,60,60,0.22), rgba(10,10,10,0) 60%)',
          opacity: 0.5,
        }}
      />
    </AbsoluteFill>
  );
};
