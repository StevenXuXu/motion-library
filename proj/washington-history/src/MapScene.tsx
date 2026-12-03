import {useLayoutEffect, useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {
  BufferGeometry,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Path,
  PerspectiveCamera,
  Shape,
  ShapeGeometry,
} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import mapData from './data/map.json';
import {cameraPose, clamp, setCamera, toWorld} from './geography';
import {arrivalRippleProgress, sampleMusic} from './music';
import {LANDMARKS} from './timeline';
import {LandmarkModels} from './LandmarkModels';

type Feature = {
  kind: string;
  points: number[][];
  holes?: number[][][];
  height?: number;
  road?: string;
};
const shapeFor = (points: number[][], holes: number[][][] = []) => {
  const s = new Shape();
  points.forEach(([lon, lat], i) => {
    const [x, z] = toWorld(lon, lat);
    if (i === 0) s.moveTo(x, -z);
    else s.lineTo(x, -z);
  });
  for (const ring of holes) {
    const hole = new Path();
    ring.forEach(([lon, lat], i) => {
      const [x, z] = toWorld(lon, lat);
      if (i === 0) hole.moveTo(x, -z);
      else hole.lineTo(x, -z);
    });
    s.holes.push(hole);
  }
  return s;
};
const roadGeometry = (points: number[][], width: number, y: number) => {
  const vertices: number[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = toWorld(points[i][0], points[i][1]);
    const [bx, bz] = toWorld(points[i + 1][0], points[i + 1][1]);
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 0.01) continue;
    const dx = ((-(bz - az) / len) * width) / 2,
      dz = (((bx - ax) / len) * width) / 2;
    vertices.push(
      ax + dx,
      y,
      az + dz,
      bx + dx,
      y,
      bz + dz,
      ax - dx,
      y,
      az - dz,
      bx + dx,
      y,
      bz + dz,
      bx - dx,
      y,
      bz - dz,
      ax - dx,
      y,
      az - dz,
    );
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  g.computeVertexNormals();
  return g;
};
export const buildGeography = () => {
  const batches: Record<string, BufferGeometry[]> = {
    water: [],
    park: [],
    road: [],
    building: [],
  };
  for (const feature of mapData.features as Feature[]) {
    if (feature.points.length < 2) continue;
    if (feature.kind === 'road') {
      batches.road.push(
        roadGeometry(feature.points, feature.road === 'path' ? 4 : 12, 1.05),
      );
      continue;
    }
    if (feature.points.length < 4) continue;
    const shape = shapeFor(feature.points, feature.holes);
    if (feature.kind === 'building') {
      const center = feature.points.reduce(
        (a, p) => [
          a[0] + p[0] / feature.points.length,
          a[1] + p[1] / feature.points.length,
        ],
        [0, 0],
      );
      const [cx, cz] = toWorld(center[0], center[1]);
      if (
        LANDMARKS.some((l, i) => {
          const [x, z] = toWorld(l.lon, l.lat);
          return Math.hypot(cx - x, cz - z) < [170, 75, 95, 85][i];
        })
      )
        continue;
      const g = new ExtrudeGeometry(shape, {
        depth: Math.min(48, Math.max(5, feature.height || 13)),
        bevelEnabled: false,
      });
      g.rotateX(-Math.PI / 2);
      g.translate(0, 1.1, 0);
      batches.building.push(g.deleteAttribute('uv'));
    } else if (batches[feature.kind] || feature.kind === 'roadArea') {
      const g = new ShapeGeometry(shape);
      g.rotateX(-Math.PI / 2);
      g.translate(
        0,
        feature.kind === 'water'
          ? 0.55
          : feature.kind === 'roadArea'
            ? 1.05
            : 0.4,
        0,
      );
      batches[feature.kind === 'roadArea' ? 'road' : feature.kind].push(
        g.toNonIndexed().deleteAttribute('uv'),
      );
    }
  }
  return Object.fromEntries(
    Object.entries(batches)
      .filter(([, v]) => v.length)
      .map(([k, g]) => [k, mergeGeometries(g)]),
  );
};

const CameraRig = ({frame, portrait}: {frame: number; portrait: boolean}) => {
  const {camera, size} = useThree();
  useLayoutEffect(() => {
    setCamera(camera as PerspectiveCamera, frame, size.width / size.height, portrait);
  }, [camera, frame, portrait, size.width, size.height]);
  return null;
};

export const Trees = () => {
  const geometries = useMemo(() => {
    const crowns: BufferGeometry[] = [];
    const trunks: BufferGeometry[] = [];
    const plant = (x: number, z: number, index: number) => {
      const r = 5 + (index % 5) * 0.65,
        h = 11 + (index % 4) * 1.3;
      const c = new CylinderGeometry(r * 0.55, r, h, 6).translate(
        x,
        3 + h / 2,
        z,
      );
      crowns.push(c.toNonIndexed().deleteAttribute('uv'));
      const t = new CylinderGeometry(0.8, 1.1, 5, 5).translate(x, 2.5, z);
      trunks.push(t.toNonIndexed().deleteAttribute('uv'));
    };
    // Tree-lined axes on the Mall, not decorative trees scattered over roads.
    for (let i = 0; i < 55; i++)
      for (const lat of [38.88835, 38.89128]) {
        const lon = -77.031 + i * 0.00032;
        const [x, z] = toWorld(lon, lat);
        plant(x, z, i);
      }
    for (let i = 0; i < 34; i++)
      for (const lat of [38.88855, 38.89003]) {
        const lon = -77.0487 + i * 0.00031;
        const [x, z] = toWorld(lon, lat);
        plant(x, z, i + 3);
      }
    return {crowns: mergeGeometries(crowns)!, trunks: mergeGeometries(trunks)!};
  }, []);
  return (
    <>
      <mesh geometry={geometries.crowns} castShadow>
        <meshStandardMaterial color="#879b80" roughness={1} />
      </mesh>
      <mesh geometry={geometries.trunks}>
        <meshStandardMaterial color="#8b8068" />
      </mesh>
    </>
  );
};

const ROUTE_BASE_COLOR = new Color('#b2803e');
const ROUTE_SWELL_COLOR = new Color('#d2a45c');

const Route = ({frame, bgm = true}: {frame: number; bgm?: boolean}) => {
  const vertices = useMemo(
    () => LANDMARKS.map((l) => toWorld(l.lon, l.lat)),
    [],
  );
  const music = sampleMusic(frame, bgm);
  let progress = 0;
  for (let i = 1; i < LANDMARKS.length; i++)
    progress += clamp((frame - LANDMARKS[i].from) / 90);
  const traveled = useMemo(() => {
    const g: BufferGeometry[] = [];
    for (let i = 0; i < 3; i++) {
      const t = clamp(progress - i);
      if (t <= 0) continue;
      const a = vertices[i],
        b = vertices[i + 1];
      const p1 = [
        -77.035 + a[0] / (111320 * Math.cos((38.89 * Math.PI) / 180)),
        38.89 - a[1] / 111320,
      ];
      const p2 = [
        -77.035 +
          (a[0] + (b[0] - a[0]) * t) /
            (111320 * Math.cos((38.89 * Math.PI) / 180)),
        38.89 - (a[1] + (b[1] - a[1]) * t) / 111320,
      ];
      g.push(roadGeometry([p1, p2], 5, 2.3));
    }
    return g.length ? mergeGeometries(g) : null;
  }, [progress, vertices]);
  const guide = useMemo(() => {
    const g: BufferGeometry[] = [];
    for (let i = 0; i < 3; i++) {
      const a = LANDMARKS[i],
        b = LANDMARKS[i + 1],
        distance = Math.hypot(
          vertices[i + 1][0] - vertices[i][0],
          vertices[i + 1][1] - vertices[i][1],
        );
      const n = Math.ceil(distance / 35);
      for (let j = 0; j < n; j++) {
        const t = j / n,
          u = Math.min(1, (j + 0.42) / n);
        g.push(
          roadGeometry(
            [
              [a.lon + (b.lon - a.lon) * t, a.lat + (b.lat - a.lat) * t],
              [a.lon + (b.lon - a.lon) * u, a.lat + (b.lat - a.lat) * u],
            ],
            3,
            2.1,
          ),
        );
      }
    }
    return mergeGeometries(g)!;
  }, [vertices]);
  const reveal = clamp(frame / 90);
  const routeColor = useMemo(() => {
    const c = ROUTE_BASE_COLOR.clone();
    const glow = clamp(music.transitLift * 0.55 + music.shimmer * 0.3);
    c.lerp(ROUTE_SWELL_COLOR, glow);
    return `#${c.getHexString()}`;
  }, [music.shimmer, music.transitLift]);
  const activeIdx = LANDMARKS.findIndex(
    (l) => frame >= l.from + 70 && frame < l.from + l.duration,
  );
  return (
    <group>
      <mesh geometry={guide}>
        <meshBasicMaterial
          color="#b08b52"
          transparent
          opacity={(0.4 + 0.12 * music.energy) * reveal}
          depthWrite={false}
        />
      </mesh>
      {traveled && (
        <mesh geometry={traveled}>
          <meshBasicMaterial color={routeColor} />
        </mesh>
      )}
      {LANDMARKS.map((l, i) => {
        const [x, z] = vertices[i];
        const baseInner = i === 1 ? 36 : 60;
        const baseOuter = i === 1 ? 39 : 63;
        const isCurrent = activeIdx === i;
        const breatheScale = isCurrent
          ? 1 + music.beatPulse * 0.032 + music.bass * 0.018
          : 1 + music.energy * 0.01;
        const ringOpacity =
          (isCurrent ? 0.68 + 0.24 * music.energy : 0.62 + 0.08 * music.energy) *
          reveal;
        const ripple1 = arrivalRippleProgress(frame, i, bgm, 58);
        const ripple2 = arrivalRippleProgress(frame - 10, i, bgm, 54);
        return (
          <group key={l.id} position={[x, 2.5, z]}>
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[breatheScale, breatheScale, 1]}
            >
              <ringGeometry args={[baseInner, baseOuter, 72]} />
              <meshBasicMaterial
                color={isCurrent ? routeColor : '#b2803e'}
                transparent
                opacity={ringOpacity}
                depthWrite={false}
              />
            </mesh>
            {ripple1 !== null && (
              <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, 0.2, 0]}
                scale={[
                  1 + (1 - Math.pow(1 - ripple1, 3)) * 0.95,
                  1 + (1 - Math.pow(1 - ripple1, 3)) * 0.95,
                  1,
                ]}
              >
                <ringGeometry args={[baseInner, baseInner + 2.4, 72]} />
                <meshBasicMaterial
                  color="#c99a52"
                  transparent
                  opacity={Math.pow(1 - ripple1, 1.8) * 0.72}
                  depthWrite={false}
                />
              </mesh>
            )}
            {ripple2 !== null && (
              <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, 0.35, 0]}
                scale={[
                  1 + (1 - Math.pow(1 - ripple2, 3)) * 0.62,
                  1 + (1 - Math.pow(1 - ripple2, 3)) * 0.62,
                  1,
                ]}
              >
                <ringGeometry args={[baseInner, baseInner + 1.8, 72]} />
                <meshBasicMaterial
                  color="#dfc185"
                  transparent
                  opacity={Math.pow(1 - ripple2, 2.0) * 0.5}
                  depthWrite={false}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

export const MapScene = ({bgm = true, portrait = false}: {bgm?: boolean; portrait?: boolean}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const geometry = useMemo(buildGeography, []);
  const pose = cameraPose(frame);
  const music = sampleMusic(frame, bgm);
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      camera={{fov: 37, near: 50, far: 24000, position: [390, 5250, 590]}}
      gl={{antialias: true, alpha: false}}
    >
      <color attach="background" args={['#eee9dd']} />
      <fog attach="fog" args={['#eee9dd', 6500, 12500]} />
      <ambientLight intensity={0.65 + 0.04 * music.energy} />
      <hemisphereLight args={['#fff9ed', '#c5c7bb', 1.3 + 0.06 * music.energy]} />
      <directionalLight
        position={[pose.x - 700, 1400, pose.z + 500]}
        intensity={2.1 + 0.08 * music.transitLift}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-1200}
        shadow-camera-right={1200}
        shadow-camera-top={1200}
        shadow-camera-bottom={-1200}
        shadow-camera-far={5000}
        shadow-bias={-0.0003}
        target-position={[pose.x, 0, pose.z]}
      />
      <CameraRig frame={frame} portrait={portrait} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22000, 22000]} />
        <meshStandardMaterial color="#e7e3d7" roughness={1} />
      </mesh>
      {geometry.park && (
        <mesh geometry={geometry.park} receiveShadow>
          <meshStandardMaterial color="#b9c5a7" roughness={1} />
        </mesh>
      )}
      {geometry.water && (
        <mesh geometry={geometry.water} receiveShadow>
          <meshStandardMaterial
            color="#9dbfc1"
            roughness={0.55}
            metalness={0.08}
          />
        </mesh>
      )}
      {geometry.road && (
        <mesh geometry={geometry.road} receiveShadow>
          <meshStandardMaterial color="#faf7ee" roughness={1} side={2} />
        </mesh>
      )}
      {geometry.building && (
        <mesh geometry={geometry.building} castShadow receiveShadow>
          <meshStandardMaterial color="#d2d0c0" roughness={1} />
        </mesh>
      )}
      <Trees />
      <Route frame={frame} bgm={bgm} />
      <LandmarkModels />
    </ThreeCanvas>
  );
};
