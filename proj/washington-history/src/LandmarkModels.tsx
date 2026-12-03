import {useMemo} from 'react';
import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  Matrix4,
  SphereGeometry,
  Vector3,
  Quaternion,
} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {LANDMARKS} from './timeline';
import {toWorld} from './geography';

type Material = 'stone' | 'trim' | 'roof' | 'glass' | 'bronze';
const COLORS: Record<Material, string> = {
  stone: '#f6f0df',
  trim: '#e2d6bc',
  roof: '#b3b3a4',
  glass: '#486465',
  bronze: '#665b3f',
};

// Authored architectural maquettes, not photogrammetry. All geometry is baked into
// five meshes per landmark so every column/window is cheap in the long flyover.
const buildModel = (id: string) => {
  const parts: Record<Material, BufferGeometry[]> = {
    stone: [],
    trim: [],
    roof: [],
    glass: [],
    bronze: [],
  };
  const add = (
    g: BufferGeometry,
    x: number,
    y: number,
    z: number,
    material: Material = 'stone',
    scale: [number, number, number] = [1, 1, 1],
    rotationY = 0,
  ) => {
    g.applyMatrix4(
      new Matrix4().compose(
        new Vector3(x, y, z),
        new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), rotationY),
        new Vector3(...scale),
      ),
    );
    parts[material].push(
      (g.index ? g.toNonIndexed() : g).deleteAttribute('uv'),
    );
  };
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: Material = 'stone',
  ) => add(new BoxGeometry(w, h, d), x, y, z, m);
  const cylinder = (
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    m: Material = 'stone',
    top = r,
    segments = 24,
  ) => add(new CylinderGeometry(top, r, h, segments), x, y, z, m);
  const column = (x: number, z: number, base: number, h: number, r = 1.7) => {
    cylinder(x, base + 0.7, z, r * 1.35, 1.4, 'trim');
    cylinder(x, base + h / 2, z, r, h - 1.5, 'stone', r * 0.83, 12);
    box(x, base + h - 0.4, z, r * 2.8, 1.2, r * 2.8);
  };
  const steps = (w: number, d: number, levels: number, originY = 0) => {
    for (let i = 0; i < levels; i++)
      box(
        0,
        originY + i * 0.7 + 0.35,
        0,
        w - i * 2.5,
        0.7,
        d - i * 2.5,
        'trim',
      );
  };
  const windows = (
    face: 'x' | 'z',
    fixed: number,
    count: number,
    spacing: number,
    y: number,
    w = 2.2,
    h = 4,
  ) => {
    for (let i = 0; i < count; i++) {
      const v = (i - (count - 1) / 2) * spacing;
      if (face === 'z') box(v, y, fixed, w, h, 0.32, 'glass');
      else box(fixed, y, v, 0.32, h, w, 'glass');
    }
  };
  if (id === 'capitol') {
    steps(112, 242, 5);
    box(0, 15, 0, 88, 25, 205);
    for (const z of [-83, 83]) {
      box(0, 25, z, 91, 33, 66);
      box(0, 43, z, 97, 3, 72, 'trim');
      box(0, 46, z, 86, 3, 62, 'roof');
    }
    box(0, 25, 0, 91, 38, 82);
    box(0, 45, 0, 98, 4, 90, 'trim');
    for (const x of [-1, 1]) {
      box(x * 53, 5, 0, 26, 4, 72, 'trim');
      box(x * 54, 34, 0, 27, 4, 75);
      for (let i = 0; i < 10; i++) column(x * 59, (i - 4.5) * 6.6, 7, 25, 1.7);
    }
    cylinder(0, 48, 0, 25, 8, 'trim');
    cylinder(0, 56, 0, 22, 12);
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      column(Math.cos(a) * 22, Math.sin(a) * 22, 51, 13, 0.8);
    }
    cylinder(0, 64, 0, 24, 3, 'trim');
    add(
      new SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
      0,
      65,
      0,
      'stone',
      [22, 24, 22],
    );
    // Raised ribs retain the dome silhouette even in the overview.
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      for (let j = 0; j < 9; j++) {
        const t = (((j + 0.5) / 9) * Math.PI) / 2;
        cylinder(
          Math.cos(a) * 22 * Math.sin(t),
          65 + 24 * Math.cos(t),
          Math.sin(a) * 22 * Math.sin(t),
          0.45,
          2,
          'trim',
          0.45,
          6,
        );
      }
    }
    cylinder(0, 91, 0, 4.5, 6);
    cylinder(0, 96, 0, 5.8, 3, 'trim', 0, 24);
    cylinder(0, 100, 0, 1, 5, 'bronze');
    for (const x of [-45.7, 45.7]) {
      windows('x', x, 31, 6.2, 20);
      windows('x', x, 31, 6.2, 31);
    }
    for (const z of [-116.4, 116.4]) {
      windows('z', z, 11, 7.3, 21);
      windows('z', z, 11, 7.3, 32);
    }
  } else if (id === 'monument') {
    steps(35, 35, 4);
    // Two stone tones recall the visible joint between construction campaigns.
    cylinder(0, 27, 0, 10.9, 50, 'trim', 9.4, 4);
    cylinder(0, 99, 0, 9.4, 94, 'stone', 6.8, 4);
    cylinder(0, 157.5, 0, 6.8, 23, 'stone', 0, 4);
    box(0, 4.8, 8.8, 2.3, 4.4, 0.5, 'bronze');
    for (const x of [-1, 1]) box(x * 4, 148, 4.7, 1, 1.3, 0.4, 'glass');
  } else if (id === 'whitehouse') {
    steps(69, 43, 4);
    box(0, 11, 0, 55, 19, 29);
    box(0, 22, 0, 58, 3, 32, 'trim');
    box(0, 25, 0, 54, 4, 28);
    box(0, 27.5, 0, 58, 1.4, 32, 'roof');
    // South portico: semicircular entablature and six slender columns.
    cylinder(0, 3, 16, 12.5, 2.5, 'trim');
    cylinder(0, 20, 16, 12, 2, 'stone');
    for (let i = 0; i < 6; i++) {
      const a = (i / 5) * Math.PI;
      column(Math.cos(a) * 10.5, 16 + Math.sin(a) * 10.5, 4, 15, 0.8);
    }
    box(0, 13, 18, 17, 13, 4);
    box(0, 19, -20, 25, 2.5, 11);
    for (let i = 0; i < 6; i++) column((i - 2.5) * 4.1, -22, 3, 15, 0.8);
    for (const x of [-1, 1]) {
      box(x * 43, 5, 0, 29, 6, 10);
      box(x * 61, 7, 0, 17, 10, 25);
      box(x * 61, 12.5, 0, 19, 1, 27, 'roof');
    }
    for (const y of [8, 15]) {
      windows('z', 15, 11, 4.5, y, 1.9, 3.5);
      windows('z', -15, 11, 4.5, y, 1.9, 3.5);
    }
    for (const x of [-27.6, 27.6]) {
      windows('x', x, 5, 5, 8, 1.8, 3.5);
      windows('x', x, 5, 5, 15, 1.8, 3.5);
    }
    for (const x of [-18, -8, 10, 19]) box(x, 29, 0, 2, 5, 3, 'trim');
    cylinder(0, 34, 0, 0.28, 11, 'bronze', 0.28, 8);
    box(2.6, 37, 0, 5, 2.5, 0.1, 'bronze');
  } else {
    steps(79, 111, 8);
    box(0, 7, 0, 63, 2, 95, 'stone');
    // Long axis is north–south; the east portico opens toward the Reflecting Pool.
    box(-5, 20, 0, 40, 25, 69, 'trim');
    box(16, 20, 0, 1, 23, 30, 'glass');
    for (const x of [-30, 30])
      for (let i = 0; i < 12; i++) column(x, (i - 5.5) * 7.9, 8, 25, 1.5);
    for (const z of [-43.45, 43.45])
      for (let i = 1; i < 7; i++) column(-30 + (i * 60) / 7, z, 8, 25, 1.5);
    box(0, 34, 0, 69, 4, 100);
    box(0, 37, 0, 72, 2, 103, 'trim');
    box(0, 40, 0, 61, 4, 92);
    box(0, 42.3, 0, 64, 1.3, 95, 'roof');
    for (let i = 0; i < 14; i++)
      box(32 + i * 2, 5 - i * 0.32, 0, 2.2, 1.2, 70, 'trim');
  }
  return (Object.entries(parts) as [Material, BufferGeometry[]][])
    .filter(([, g]) => g.length)
    .map(([material, geometries]) => ({
      material,
      geometry: mergeGeometries(geometries)!,
    }));
};

export const LandmarkModels = () => {
  const models = useMemo(() => LANDMARKS.map((l) => buildModel(l.id)), []);
  return (
    <>
      {LANDMARKS.map((landmark, i) => {
        const [x, z] = toWorld(landmark.lon, landmark.lat);
        return (
          <group key={landmark.id} position={[x, 1.4, z]}>
            {models[i].map(({material, geometry}) => (
              <mesh key={material} geometry={geometry} castShadow receiveShadow>
                <meshStandardMaterial
                  color={COLORS[material]}
                  roughness={material === 'glass' ? 0.35 : 0.88}
                  metalness={material === 'bronze' ? 0.25 : 0}
                />
              </mesh>
            ))}
          </group>
        );
      })}
    </>
  );
};
