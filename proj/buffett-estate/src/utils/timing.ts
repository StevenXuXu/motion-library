import {
  getSceneGlobalStartFrame as getGlobalStart,
  getSceneLineTimings as getLineTimings,
  type NarrationManifest,
  type SceneLineTiming,
} from '@vibe-motion/motion-library';
import narration from '../data/narration.json';

export type LineTiming = SceneLineTiming;

export const SCENE_ORDER = [
  'intro',
  'split',
  'gatesPivot',
  'foundations',
  'rules',
  'outro',
] as const;

export type SceneId = (typeof SCENE_ORDER)[number];

const manifest = narration as unknown as NarrationManifest<SceneId>;

export function getSceneGlobalStartFrame(sceneId: SceneId): number {
  return getGlobalStart(manifest, SCENE_ORDER, sceneId);
}

export function getSceneLineTimings(sceneId: SceneId): LineTiming[] {
  return getLineTimings(manifest, SCENE_ORDER, sceneId);
}
