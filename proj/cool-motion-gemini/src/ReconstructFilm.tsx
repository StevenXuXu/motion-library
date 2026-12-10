import type {ComponentType} from 'react';
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ArchitecturalScene} from './scenes/ArchitecturalScene';
import {CrusherScene} from './scenes/CrusherScene';
import {DisorderlyScene} from './scenes/DisorderlyScene';
import {EndlessScene} from './scenes/EndlessScene';
import {ExtensionScene} from './scenes/ExtensionScene';
import {GridScene} from './scenes/GridScene';
import {IntertwineScene} from './scenes/IntertwineScene';
import {InterweaveScene} from './scenes/InterweaveScene';
import {OutroScene} from './scenes/OutroScene';
import {RegularityScene} from './scenes/RegularityScene';
import {ScriptsScene} from './scenes/ScriptsScene';
import {
  LOOP_SHOTS,
  OUTRO_LEN,
  OUTRO_START,
  PASS1_START,
  PASS2_START,
  type ShotId,
} from './timeline';

const SCENE_MAP: Record<ShotId, ComponentType<{f: number}>> = {
  disorderly: DisorderlyScene,
  grid: GridScene,
  endless: EndlessScene,
  interweave: InterweaveScene,
  regularity: RegularityScene,
  scripts: ScriptsScene,
  architectural: ArchitecturalScene,
  crusher: CrusherScene,
  extension: ExtensionScene,
  intertwine: IntertwineScene,
};

const ShotRunner: React.FC<{id: ShotId}> = ({id}) => {
  const f = useCurrentFrame();
  const Comp = SCENE_MAP[id];
  return <Comp f={f} />;
};

const OutroRunner: React.FC = () => {
  const f = useCurrentFrame();
  return <OutroScene f={f} />;
};

const PassCycle: React.FC<{passIndex: 1 | 2; startFrame: number}> = ({passIndex, startFrame}) => (
  <>
    {LOOP_SHOTS.map((shot) => (
      <Sequence
        key={`p${passIndex}-${shot.id}`}
        name={`Pass ${passIndex} · ${shot.label}`}
        from={startFrame + shot.from}
        durationInFrames={shot.duration}
      >
        <ShotRunner id={shot.id} />
      </Sequence>
    ))}
  </>
);

export type ReconstructProps = {
  bgm?: boolean;
};

export const ReconstructFilm: React.FC<ReconstructProps> = ({bgm = true}) => {
  return (
    <AbsoluteFill style={{backgroundColor: '#050505'}}>
      {/* Pass 1 (frames 8..201) */}
      <PassCycle passIndex={1} startFrame={PASS1_START} />

      {/* Pass 2 (frames 202..395) */}
      <PassCycle passIndex={2} startFrame={PASS2_START} />

      {/* Outro Credits (frames 396..450) */}
      <Sequence name="Outro · Reconstruct" from={OUTRO_START} durationInFrames={OUTRO_LEN}>
        <OutroRunner />
      </Sequence>

      {/* Synchronized Audio Track */}
      {bgm && <Audio name="Rainych - Overdose" src={staticFile('overdose.mp3')} volume={1} />}
    </AbsoluteFill>
  );
};
