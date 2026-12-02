import narration from '../data/narration.json';

export type SceneId =
  | 'intro'
  | 'primes'
  | 'buildMap'
  | 'map'
  | 'music'
  | 'proved'
  | 'proofMethod'
  | 'outro';

const SCENE_ORDER: SceneId[] = [
  'intro',
  'primes',
  'buildMap',
  'map',
  'music',
  'proved',
  'proofMethod',
  'outro',
];

export interface LineTiming {
  index: number;
  text: string;
  startFrame: number;
  endFrame: number;
}

/**
 * Computes the global start frame of a scene from narration.json.
 */
export function getSceneGlobalStartFrame(sceneId: SceneId): number {
  const durations = narration.sceneDurations as Record<SceneId, number>;
  const tr = narration.transitionFrames;
  let cursor = 0;
  for (const id of SCENE_ORDER) {
    if (id === sceneId) return cursor;
    cursor += durations[id] - tr;
  }
  return cursor;
}

/**
 * Returns local frame ranges (relative to the scene's frame 0) for each caption in the scene.
 */
export function getSceneLineTimings(sceneId: SceneId): LineTiming[] {
  const fps = narration.fps;
  const sceneStartFrame = getSceneGlobalStartFrame(sceneId);
  return narration.captions
    .filter((c) => c.scene === sceneId)
    .map((c, index) => ({
      index,
      text: c.text,
      startFrame: Math.max(0, Math.round((c.startMs / 1000) * fps) - sceneStartFrame),
      endFrame: Math.max(1, Math.round((c.endMs / 1000) * fps) - sceneStartFrame),
    }));
}
