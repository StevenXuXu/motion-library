import React from 'react';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {SpaceBackground} from './components/SpaceBackground';
import {Scene1TwinStars} from './scenes/Scene1TwinStars';
import {Scene2IntersectingRings} from './scenes/Scene2IntersectingRings';
import {Scene3ASpiralEcho} from './scenes/Scene3ASpiralEcho';
import {Scene3BSolarSystem} from './scenes/Scene3BSolarSystem';
import {Scene4TiltedOrbits} from './scenes/Scene4TiltedOrbits';
import {Scene5CometDance} from './scenes/Scene5CometDance';
import {Scene6PortalTunnel} from './scenes/Scene6PortalTunnel';
import {Scene7LotusMandala} from './scenes/Scene7LotusMandala';
import {Scene8SignatureBang} from './scenes/Scene8SignatureBang';

/**
 * 《圆》 (Circle) — Master 57.00s (1368 frames @ 24fps, 1920x1080) Motion Graphics Composition.
 * Every scene cut and transition is frame-locked to the exact beats of the reference video & audio.
 */
export const CircleVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      {/* Synchronized Piano & Ambient Soundtrack */}
      <Audio src={staticFile('bgm.mp3')} />

      {/* Persistent Deep-Space Subtle Vignette + Micro-Starfield */}
      <SpaceBackground />

      {/* Act 1 (0.00s - 13.54s): Twin 4-point stars -> big sparkling ring -> small glowing ring */}
      <Sequence name="Act 1: Twin Stars" from={0} durationInFrames={326}>
        <Scene1TwinStars />
      </Sequence>

      {/* Act 2 (13.54s - 19.25s): Bloom split 1 -> 2 -> 4 shimmering rings -> collapse into solid dot */}
      <Sequence name="Act 2: Intersecting Rings" from={325} durationInFrames={138}>
        <Scene2IntersectingRings />
      </Sequence>

      {/* Act 3A (19.25s - 23.04s): Solid dot drop -> Nautilus layered spiral echo -> outline snap-back */}
      <Sequence name="Act 3A: Nautilus Spiral" from={462} durationInFrames={91}>
        <Scene3ASpiralEcho />
      </Sequence>

      {/* Act 3B (23.00s - 28.00s): Top-down Solar System with blazing Sun, 5 rings & 6 3D lit solids */}
      <Sequence name="Act 3B: Solar System" from={552} durationInFrames={120}>
        <Scene3BSolarSystem />
      </Sequence>

      {/* Act 4 (28.00s - 32.00s): 3D Tilted Orbital Rings, Translucent Sphere, Atom Core & Ringed Satellites */}
      <Sequence name="Act 4: 3D Tilted Orbits" from={672} durationInFrames={96}>
        <Scene4TiltedOrbits />
      </Sequence>

      {/* Act 5 (32.00s - 37.00s): Twin Comets Full-Frame Sweep & S-Curve Yin-Yang Dance */}
      <Sequence name="Act 5: Comet Dance" from={768} durationInFrames={120}>
        <Scene5CometDance />
      </Sequence>

      {/* Act 6 (36.88s - 46.08s): Cloudy Flash -> 5 Target Rings -> 3D Flip -> Z-Extrusion Cone -> Fly-Through -> White Flash */}
      <Sequence name="Act 6: 3D Portal Tunnel" from={885} durationInFrames={221}>
        <Scene6PortalTunnel />
      </Sequence>

      {/* Act 7 (47.04s - 52.96s): Solid Dot -> Vesica Piscis -> 12-Fold Sacred Geometry Lotus Mandala */}
      <Sequence name="Act 7: Sacred Lotus Mandala" from={1129} durationInFrames={142}>
        <Scene7LotusMandala />
      </Sequence>

      {/* Act 8 (52.96s - 57.00s): Faint Rotating Vesica Circles + "BanG." Calligraphy & Bouncing Dot */}
      <Sequence name="Act 8: BanG Signature" from={1271} durationInFrames={97}>
        <Scene8SignatureBang />
      </Sequence>
    </AbsoluteFill>
  );
};
