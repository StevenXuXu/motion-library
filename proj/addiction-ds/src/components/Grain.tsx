import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';

/**
 * A whisper of paper tooth over the whole film. It sits on top of every shot,
 * which keeps the flat vector colours from looking digitally sterile.
 */
export const Grain: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile('grain.png')})`,
        backgroundSize: '620px 620px',
        backgroundRepeat: 'repeat',
        opacity: 0.05,
        mixBlendMode: 'soft-light',
        pointerEvents: 'none',
      }}
    />
  );
};
