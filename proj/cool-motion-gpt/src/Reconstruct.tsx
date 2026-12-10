import type {ComponentType} from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {FilmTexture} from './FilmTexture';
import {ArchitecturalScene} from './scenes/ArchitecturalScene';
import {CrusherScene} from './scenes/CrusherScene';
import {DisorderlyScene} from './scenes/DisorderlyScene';
import {EndlessScene} from './scenes/EndlessScene';
import {ExtensionScene} from './scenes/ExtensionScene';
import {GridScene} from './scenes/GridScene';
import {IntertwineScene, PetalScene} from './scenes/IntertwineScene';
import {InterweaveScene} from './scenes/InterweaveScene';
import {OutroScene} from './scenes/OutroScene';
import {RegularityScene} from './scenes/RegularityScene';
import {ScriptsScene} from './scenes/ScriptsScene';
import {CREDITS_START, FIRST_PASS, PASS_FRAMES, SECOND_PASS, TOTAL_FRAMES} from './timeline';

type SceneComponent = ComponentType<{f: number}>;

const SceneFrame = ({scene: Scene, localStart = 0}: {
  scene: SceneComponent;
  localStart?: number;
}) => {
  const frame = useCurrentFrame();
  return <Scene f={frame + localStart} />;
};

const Montage = () => (
  <>
    <Sequence name="Disorderly" durationInFrames={20}>
      <SceneFrame scene={DisorderlyScene} />
    </Sequence>
    <Sequence name="Grid" from={20} durationInFrames={15}>
      <SceneFrame scene={GridScene} />
    </Sequence>
    <Sequence name="Endless" from={35} durationInFrames={13}>
      <SceneFrame scene={EndlessScene} />
    </Sequence>
    <Sequence name="Consciousness" from={48} durationInFrames={23}>
      <SceneFrame scene={InterweaveScene} />
    </Sequence>
    <Sequence name="Geometrical Regularity" from={68} durationInFrames={17}>
      <SceneFrame scene={RegularityScene} />
    </Sequence>
    <Sequence name="Scripts" from={85} durationInFrames={23}>
      <SceneFrame scene={ScriptsScene} />
    </Sequence>
    <Sequence name="Architectural" from={108} durationInFrames={13}>
      <SceneFrame scene={ArchitecturalScene} />
    </Sequence>
    <Sequence name="Crusher" from={121} durationInFrames={24}>
      <SceneFrame scene={CrusherScene} localStart={2} />
    </Sequence>
    <Sequence name="Extension" from={145} durationInFrames={13}>
      <SceneFrame scene={ExtensionScene} />
    </Sequence>
    <Sequence name="Petal orbits" from={158} durationInFrames={15}>
      <SceneFrame scene={PetalScene} />
    </Sequence>
    <Sequence name="Intertwine" from={173} durationInFrames={21}>
      <SceneFrame scene={IntertwineScene} />
    </Sequence>
  </>
);

export const Reconstruct = () => (
  <AbsoluteFill style={{backgroundColor: '#000000', overflow: 'hidden'}}>
    <Sequence name="First montage" from={FIRST_PASS} durationInFrames={PASS_FRAMES}>
      <Montage />
    </Sequence>
    <Sequence name="Second montage" from={SECOND_PASS} durationInFrames={PASS_FRAMES}>
      <Montage />
    </Sequence>
    <Sequence name="Reconstruct credits" from={CREDITS_START} durationInFrames={TOTAL_FRAMES - CREDITS_START}>
      <SceneFrame scene={OutroScene} />
    </Sequence>
    <FilmTexture />
  </AbsoluteFill>
);
