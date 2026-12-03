import {useLayoutEffect, useMemo} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {
  BufferGeometry,
  Float32BufferAttribute,
  PerspectiveCamera,
  Vector3,
} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {toWorld} from './geography';
import {LandmarkModels} from './LandmarkModels';
import {Trees, buildGeography} from './MapScene';
import {LANDMARKS} from './timeline';

const INK = '#263e3c';
const GOLD = '#a77b42';
const GOLD_BRIGHT = '#c7974d';
const SERIF = '"Songti SC", "Noto Serif CJK SC", "STSong", Georgia, serif';
const SANS = '"PingFang SC", "Microsoft YaHei", sans-serif';

const stripGeometry = (points: [number, number][], width: number, y: number) => {
  const vertices: number[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [ax, az] = points[i];
    const [bx, bz] = points[i + 1];
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 0.01) continue;
    const dx = ((-(bz - az) / len) * width) / 2;
    const dz = (((bx - ax) / len) * width) / 2;
    vertices.push(
      ax + dx, y, az + dz,
      bx + dx, y, bz + dz,
      ax - dx, y, az - dz,
      bx + dx, y, bz + dz,
      bx - dx, y, bz - dz,
      ax - dx, y, az - dz,
    );
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  g.computeVertexNormals();
  return g;
};

// Dramatic telephoto hero camera along the National Mall axis:
// Foreground-right: Washington Monument (169m) + golden acoustic ripples
// Mid-ground: lush tree-lined National Mall + golden route
// Background-upper-right: U.S. Capitol ribbed dome rising clearly along the Mall axis
const CoverCamera = () => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const c = camera as PerspectiveCamera;
    c.fov = 28;
    c.aspect = 1920 / 1080;
    c.near = 40;
    c.far = 24000;
    c.position.set(-760, 310, 195);
    c.up.set(0, 1, 0);
    c.lookAt(new Vector3(320, 66, -155));
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
  }, [camera]);
  return null;
};

const CoverRoute = () => {
  const vertices = useMemo(
    () => LANDMARKS.map((l) => toWorld(l.lon, l.lat)),
    [],
  );
  const fullRoute = useMemo(() => {
    const geoms: BufferGeometry[] = [];
    for (let i = 0; i < vertices.length - 1; i++) {
      geoms.push(stripGeometry([vertices[i], vertices[i + 1]], 6.5, 2.5));
    }
    return mergeGeometries(geoms)!;
  }, [vertices]);

  return (
    <group>
      <mesh geometry={fullRoute}>
        <meshBasicMaterial color="#c4944c" />
      </mesh>
      {LANDMARKS.map((l, i) => {
        const [x, z] = vertices[i];
        const baseInner = i === 1 ? 38 : 60;
        const baseOuter = i === 1 ? 42 : 64;
        return (
          <group key={l.id} position={[x, 2.8, z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[baseInner, baseOuter, 72]} />
              <meshBasicMaterial
                color="#b8863f"
                transparent
                opacity={0.85}
                depthWrite={false}
              />
            </mesh>
            {/* Expanding golden acoustic resonance ripples around the hero landmarks */}
            {(i === 0 || i === 1 || i === 2) && (
              <>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}>
                  <ringGeometry args={[baseInner * 1.48, baseInner * 1.48 + 3, 72]} />
                  <meshBasicMaterial
                    color="#caa059"
                    transparent
                    opacity={0.55}
                    depthWrite={false}
                  />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.35, 0]}>
                  <ringGeometry args={[baseInner * 1.98, baseInner * 1.98 + 2.2, 72]} />
                  <meshBasicMaterial
                    color="#d9b97e"
                    transparent
                    opacity={0.32}
                    depthWrite={false}
                  />
                </mesh>
              </>
            )}
          </group>
        );
      })}
    </group>
  );
};

export const WashingtonHistoryCover = () => {
  const {width, height} = useVideoConfig();
  const geometry = useMemo(buildGeography, []);
  const bars = [0.42, 0.78, 1.0, 0.68, 0.88, 0.52, 0.34];

  return (
    <AbsoluteFill style={{background: '#eee9dd'}}>
      {/* Real 3D Geographic Maquette Backdrop */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 28, near: 40, far: 24000, position: [-760, 310, 195]}}
        gl={{antialias: true, alpha: false}}
      >
        <color attach="background" args={['#eee9dd']} />
        <fog attach="fog" args={['#eee9dd', 4200, 9600]} />
        <ambientLight intensity={0.68} />
        <hemisphereLight args={['#fff9ec', '#c3c6b9', 1.35]} />
        <directionalLight
          position={[-850, 1350, 760]}
          intensity={2.35}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-1800}
          shadow-camera-right={3000}
          shadow-camera-top={2000}
          shadow-camera-bottom={-1800}
          shadow-camera-far={7500}
          shadow-bias={-0.00025}
          target-position={[650, 0, -120]}
        />
        <CoverCamera />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[22000, 22000]} />
          <meshStandardMaterial color="#e7e3d7" roughness={1} />
        </mesh>
        {geometry.park && (
          <mesh geometry={geometry.park} receiveShadow>
            <meshStandardMaterial color="#b7c4a4" roughness={1} />
          </mesh>
        )}
        {geometry.water && (
          <mesh geometry={geometry.water} receiveShadow>
            <meshStandardMaterial
              color="#99bcc0"
              roughness={0.5}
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
            <meshStandardMaterial color="#d3d0c0" roughness={1} />
          </mesh>
        )}
        <Trees />
        <CoverRoute />
        <LandmarkModels />
      </ThreeCanvas>

      {/* Soft Archival Paper Gradient Scrim on Left for AAA Cover Readability */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(95deg, rgba(238,233,221,0.97) 0%, rgba(238,233,221,0.93) 34%, rgba(238,233,221,0.62) 52%, rgba(238,233,221,0.06) 72%, rgba(238,233,221,0) 100%)',
        }}
      />

      {/* Subtle Warm Vignette & Museum Frame */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          boxShadow: 'inset 0 0 140px 38px rgba(238,233,221,0.45)',
          border: '24px solid rgba(238,233,221,0.68)',
        }}
      />

      {/* Fine Archival Paper Grain */}
      <svg
        width="100%"
        height="100%"
        style={{position: 'absolute', inset: 0, opacity: 0.028}}
      >
        <filter id="cover-paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            seed="17"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#cover-paper-grain)" />
      </svg>

      {/* Top-Left Editorial Header & Live-Score Brass Motif */}
      <div
        style={{
          position: 'absolute',
          left: 96,
          top: 72,
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          color: INK,
        }}
      >
        <span
          style={{
            fontFamily: 'Georgia, serif',
            fontSize: 25,
            letterSpacing: 3.5,
            fontWeight: 600,
          }}
        >
          WASHINGTON, D.C.
        </span>
        <span style={{width: 1, height: 22, background: '#b6b9a9'}} />
        <span
          style={{
            fontFamily: SANS,
            fontSize: 20,
            letterSpacing: 4,
            color: '#5f6f67',
          }}
        >
          3D 地理历史短片
        </span>
        <span style={{width: 1, height: 18, background: '#c6c2b2'}} />
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            height: 22,
          }}
        >
          {bars.map((h, i) => (
            <span
              key={i}
              style={{
                width: 3,
                height: `${Math.round(5 + h * 17)}px`,
                borderRadius: 1.5,
                background: GOLD,
              }}
            />
          ))}
        </div>
      </div>

      {/* Top-Right Compass Rose & Duration Stamp */}
      <div
        style={{
          position: 'absolute',
          right: 92,
          top: 64,
          display: 'flex',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <div
          style={{
            padding: '10px 20px',
            background: 'rgba(38,62,60,0.92)',
            color: '#f8f2e4',
            fontFamily: SANS,
            fontSize: 22,
            letterSpacing: 3,
            border: `1.5px solid ${GOLD_BRIGHT}`,
            boxShadow: '0 8px 24px rgba(38,62,60,0.18)',
          }}
        >
          64s · 音画联动
        </div>
        <svg width="64" height="78" viewBox="0 0 70 85">
          <g transform="rotate(-72,35,42.5)">
            <text
              x="35"
              y="20"
              textAnchor="middle"
              fill={INK}
              fontFamily="Georgia,serif"
              fontSize="21"
            >
              N
            </text>
            <path d="M35 32 L47 75 L35 66 Z" fill="#7e8d7a" />
            <path d="M35 32 L23 75 L35 66 Z" fill={INK} />
          </g>
        </svg>
      </div>

      {/* Hero Cover Typography Block (Left) */}
      <div
        style={{
          position: 'absolute',
          left: 96,
          top: 196,
          width: 860,
          color: INK,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 16,
            marginBottom: 24,
          }}
        >
          <span
            style={{
              fontFamily: 'Georgia, serif',
              fontSize: 28,
              letterSpacing: 4,
              color: GOLD,
              fontWeight: 600,
            }}
          >
            1793 — 1963
          </span>
          <span style={{width: 44, height: 1.5, background: GOLD}} />
          <span
            style={{
              fontFamily: SANS,
              fontSize: 22,
              letterSpacing: 4,
              color: '#5b6c64',
            }}
          >
            四座地标 · 百年回响
          </span>
        </div>

        {/* Big Punchy Chinese Display Title (Readable even at small mobile feed size) */}
        <div
          style={{
            fontFamily: SERIF,
            fontSize: 136,
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: 10,
            color: INK,
            textShadow: '0 2px 24px rgba(238,233,221,0.92)',
          }}
        >
          华盛顿
        </div>
        <div
          style={{
            fontFamily: SERIF,
            fontSize: 78,
            fontWeight: 600,
            lineHeight: 1.18,
            letterSpacing: 6,
            color: '#2e4946',
            marginTop: 12,
          }}
        >
          一座首都的记忆
        </div>

        {/* Editorial Brass Divider */}
        <div
          style={{
            width: 120,
            height: 3,
            background: GOLD,
            marginTop: 34,
            marginBottom: 28,
          }}
        />

        {/* Subtitle Hook */}
        <div
          style={{
            fontFamily: SANS,
            fontSize: 32,
            lineHeight: 1.45,
            letterSpacing: 2,
            color: '#4c5e57',
            fontWeight: 500,
          }}
        >
          真实地理三维巡游，一镜飞越国家广场两百年历史
        </div>

        {/* Four Landmarks 2x2 Index Strip */}
        <div
          style={{
            marginTop: 48,
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '18px 34px',
            maxWidth: 680,
          }}
        >
          {LANDMARKS.map((l, i) => (
            <div
              key={l.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '12px 18px',
                background: 'rgba(247,244,235,0.88)',
                borderLeft: `3px solid ${GOLD}`,
                boxShadow: '0 4px 18px rgba(38,62,60,0.06)',
              }}
            >
              <span
                style={{
                  fontFamily: 'Georgia, serif',
                  fontSize: 22,
                  color: GOLD,
                  fontWeight: 700,
                }}
              >
                0{i + 1}
              </span>
              <span
                style={{
                  fontFamily: SERIF,
                  fontSize: 27,
                  color: INK,
                  fontWeight: 600,
                  letterSpacing: 1.5,
                }}
              >
                {l.title}
              </span>
              <span
                style={{
                  marginLeft: 'auto',
                  fontFamily: 'Georgia, serif',
                  fontSize: 20,
                  color: '#7a8478',
                }}
              >
                {l.year}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Subtle Archival Coordinates Footer (Cleanly clear of 3D landmarks) */}
      <div
        style={{
          position: 'absolute',
          left: 96,
          bottom: 58,
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          fontFamily: 'Georgia, serif',
          fontSize: 18,
          letterSpacing: 2.4,
          color: '#738077',
        }}
      >
        <span style={{color: GOLD}}>●</span>
        <span>THE NATIONAL MALL &amp; BEYOND</span>
        <span style={{width: 1, height: 14, background: '#c0c2b3'}} />
        <span>38°53′ N &nbsp; 77°02′ W</span>
      </div>

      {/* Bottom Brass Accent Line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 5,
          background: `linear-gradient(90deg, ${GOLD}, ${GOLD_BRIGHT} 55%, transparent)`,
        }}
      />
    </AbsoluteFill>
  );
};
