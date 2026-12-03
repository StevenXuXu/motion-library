import {Easing, interpolate} from 'remotion';
import {PerspectiveCamera, Vector3} from 'three';
import {LANDMARKS, SHOTS} from './timeline';

// Local equirectangular projection, adequate for this 6 km city core. Units: metres.
export const toWorld = (lon: number, lat: number): [number, number] => [
  (lon + 77.035) * 111320 * Math.cos((38.89 * Math.PI) / 180),
  -(lat - 38.89) * 111320,
];
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
type Pose = {
  x: number;
  z: number;
  altitude: number;
  distance: number;
  bearing: number;
  side: number;
  aimHeight: number;
};
const overview: Pose = {
  x: 390,
  z: -260,
  altitude: 5250,
  distance: 850,
  bearing: 0,
  side: 0,
  aimHeight: 0,
};
const stops: Pose[] = LANDMARKS.map((l, i) => {
  const [x, z] = toWorld(l.lon, l.lat);
  return {
    x,
    z,
    altitude: [510, 470, 230, 270][i],
    distance: [620, 610, 310, 350][i],
    bearing: [-0.85, 0.2, -0.16, 1.0][i],
    side: [170, 150, 90, 105][i],
    aimHeight: [32, 60, 12, 16][i],
  };
});
const blend = (a: Pose, b: Pose, t: number): Pose =>
  Object.fromEntries(
    Object.keys(a).map((key) => [
      key,
      mix(a[key as keyof Pose], b[key as keyof Pose], t),
    ]),
  ) as Pose;

export const cameraPose = (frame: number): Pose => {
  if (frame < SHOTS.capitol.from)
    return {...overview, altitude: mix(5500, 5250, smooth(frame / 180))};
  for (let i = 0; i < LANDMARKS.length; i++) {
    const landmark = LANDMARKS[i];
    if (frame < landmark.from + landmark.duration) {
      const local = frame - landmark.from;
      const travel = clamp(local / 90);
      // Inspired by cursor-flyover: a small pull-back in transit, soft landing, then breathing room.
      const t = Easing.bezier(0.55, 0, 0.18, 1)(travel);
      const from =
        i === 0
          ? overview
          : {...stops[i - 1], bearing: stops[i - 1].bearing + 0.17};
      const pose = blend(from, stops[i], t);
      const hop = Math.sin(Math.PI * travel) ** 2;
      pose.altitude += i === 0 ? 0 : [0, 650, 530, 700][i] * hop;
      pose.distance += i === 0 ? 0 : 180 * hop;
      pose.bearing += 0.17 * smooth((local - 90) / (landmark.duration - 90));
      return pose;
    }
  }
  return blend(
    {...stops[3], bearing: stops[3].bearing + 0.17},
    overview,
    smooth((frame - SHOTS.outro.from) / 120),
  );
};

export const setCamera = (
  camera: PerspectiveCamera,
  frame: number,
  aspect = 1920 / 1080,
  portrait = false,
) => {
  const p = cameraPose(frame);
  // Reframe the same flight for the square map window in the portrait layout.
  // The landscape camera and its original side space remain unchanged.
  if (portrait) {
    const overviewAmount = clamp((p.altitude - 700) / 4500);
    const scale = 1.32 + 0.28 * overviewAmount;
    p.side = 26 + 244 * overviewAmount;
    p.altitude *= scale;
    p.distance *= scale;
  }
  const right = new Vector3(Math.cos(p.bearing), 0, -Math.sin(p.bearing));
  const target = new Vector3(p.x, p.aimHeight, p.z).addScaledVector(
    right,
    p.side,
  );
  camera.fov = 37;
  camera.aspect = aspect;
  camera.near = 50;
  camera.far = 24000;
  camera.position.set(
    target.x + Math.sin(p.bearing) * p.distance,
    p.altitude,
    target.z + Math.cos(p.bearing) * p.distance,
  );
  camera.up.set(0, 1, 0);
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
};
export const projectedLandmark = (
  frame: number,
  index: number,
  width = 1920,
  height = 1080,
  portrait = false,
) => {
  const c = new PerspectiveCamera();
  setCamera(c, frame, width / height, portrait);
  const l = LANDMARKS[index];
  const [x, z] = toWorld(l.lon, l.lat);
  const v = new Vector3(x, l.height + 20, z).project(c);
  return {x: (v.x + 1) * width / 2, y: (1 - v.y) * height / 2, visible: v.z > -1 && v.z < 1};
};
export const fade = (frame: number, duration: number, enter = 24, exit = 18) =>
  interpolate(frame, [0, enter, duration - exit, duration], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
