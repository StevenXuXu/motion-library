// From Video Shotcraft assets/lib/helpers/motion.ts.

/**
 * Motion-derived signal: sample a pure trajectory at frame±dt (central
 * difference) to get velocity, speed and heading. Drive stretch, smear,
 * blur or shake intensity from `speed`; normalize amplitude by subject
 * size. Works on any pure `posAt` — no per-frame state.
 */
export const velocityAt = (
  posAt: (f: number) => { x: number; y: number },
  frame: number,
  dt = 0.5,
): { vx: number; vy: number; speed: number; direction: number } => {
  const before = posAt(frame - dt);
  const after = posAt(frame + dt);
  const vx = (after.x - before.x) / (2 * dt);
  const vy = (after.y - before.y) / (2 * dt);
  return { vx, vy, speed: Math.hypot(vx, vy), direction: Math.atan2(vy, vx) };
};

