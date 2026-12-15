import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp} from '../lib/anim';

/**
 * 56.79 – 58.58s
 * The panel dissolves into a neutral grey, then the grey lets go and the film
 * ends on black. There are no credits: just the afterglow of the tap.
 */
export const EndingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const grey = interpolate(frame, [0, 5], [0, 1], clamp);
  const black = interpolate(frame, [24, 34], [0, 1], clamp);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backgroundColor: '#1c1a1b', opacity: grey}} />
      <AbsoluteFill style={{backgroundColor: '#000000', opacity: black}} />
    </AbsoluteFill>
  );
};
