import type { SpringConfig } from 'remotion';

/**
 * Standardized Remotion spring physics presets for consistent motion feel.
 */
export const SPRING_PRESETS = {
  /** Balanced, cinematic ease-out with zero jarring bounce (cards, headlines, panels). */
  smooth: {
    damping: 18,
    stiffness: 110,
    mass: 0.9,
  },
  /** Crisp, responsive pop for tokens, bars, and grid highlights. */
  snappy: {
    damping: 14,
    stiffness: 160,
    mass: 0.7,
  },
  /** Slow, gentle drift for large hero reveals and ambient elements. */
  gentle: {
    damping: 24,
    stiffness: 75,
    mass: 1.1,
  },
  /** Playful overshoot for badges, discoveries, and celebration cues. */
  bouncy: {
    damping: 10,
    stiffness: 150,
    mass: 0.8,
  },
} as const satisfies Record<string, Partial<SpringConfig>>;
