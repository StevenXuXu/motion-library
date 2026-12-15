import React from 'react';
import {AbsoluteFill, random, staticFile, useCurrentFrame} from 'remotion';

/**
 * A faint, moving paper grain that sits above every scene.
 * The reference piece is printed-looking and grainy; this ties the vector
 * artwork and the flat graphic scenes together.
 */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.055}) => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 2);
  const x = Math.floor(random(`grain-x-${step}`) * 1024);
  const y = Math.floor(random(`grain-y-${step}`) * 1024);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('textures/grain.png')})`,
          backgroundSize: '1024px 1024px',
          backgroundPosition: `${x}px ${y}px`,
          backgroundRepeat: 'repeat',
          opacity,
          mixBlendMode: 'overlay',
        }}
      />
    </AbsoluteFill>
  );
};
