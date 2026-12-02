import type { CaptionItem } from '../layout';

export interface NarrationManifest<SceneId extends string = string> {
  fps: number;
  transitionFrames: number;
  sceneDurations: Record<SceneId, number>;
  totalDurationFrames: number;
  captions: Array<CaptionItem & { scene: SceneId }>;
}

export interface SceneLineTiming {
  index: number;
  text: string;
  startFrame: number;
  endFrame: number;
}

/**
 * Computes the global start frame of a scene given an ordered list of scenes
 * and TransitionSeries crossfade overlaps.
 */
export function getSceneGlobalStartFrame<SceneId extends string>(
  manifest: NarrationManifest<SceneId>,
  sceneOrder: readonly SceneId[],
  sceneId: SceneId,
): number {
  let cursor = 0;
  for (const id of sceneOrder) {
    if (id === sceneId) return cursor;
    cursor += manifest.sceneDurations[id] - manifest.transitionFrames;
  }
  return cursor;
}

/**
 * Returns frame ranges (relative to the scene's local frame 0) for every caption
 * belonging to `sceneId`, enabling frame-accurate audio-visual synchronization.
 */
export function getSceneLineTimings<SceneId extends string>(
  manifest: NarrationManifest<SceneId>,
  sceneOrder: readonly SceneId[],
  sceneId: SceneId,
): SceneLineTiming[] {
  const sceneStartFrame = getSceneGlobalStartFrame(manifest, sceneOrder, sceneId);
  return manifest.captions
    .filter((c) => c.scene === sceneId)
    .map((c, index) => ({
      index,
      text: c.text,
      startFrame: Math.max(
        0,
        Math.round((c.startMs / 1000) * manifest.fps) - sceneStartFrame,
      ),
      endFrame: Math.max(
        1,
        Math.round((c.endMs / 1000) * manifest.fps) - sceneStartFrame,
      ),
    }));
}
