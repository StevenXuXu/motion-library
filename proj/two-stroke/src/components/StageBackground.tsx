import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PALETTE} from '../lib/shapes';

export const StageBackground: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.bg,
        backgroundImage:
          'radial-gradient(ellipse 75% 70% at 50% 48%, #161618 0%, #111111 60%, #0A0A0B 100%)',
      }}
    />
  );
};
