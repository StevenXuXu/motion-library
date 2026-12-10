import type {ComponentType} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Finale, Flip, Particles} from './arrival';
import {Blur, Glitch, Parallax, PathShot} from './crossing';
import {EasingShot, Liquid, Mask, Morph, Squash, Stagger} from './launch';
import {BGM, SFX, SHOTS, type ShotId} from './timeline';
import {C} from './visual';

const scenes: Record<ShotId, ComponentType<{f: number}>> = {
  squash: Squash,
  stagger: Stagger,
  easing: EasingShot,
  liquid: Liquid,
  morph: Morph,
  mask: Mask,
  blur: Blur,
  glitch: Glitch,
  path: PathShot,
  parallax: Parallax,
  flip: Flip,
  particles: Particles,
  finale: Finale,
};

export const Scene = ({id = 'squash'}: {id?: ShotId}) => {
  const f = useCurrentFrame();
  const Comp = scenes[id];
  return <Comp f={f} />;
};

export type FilmProps = {bgm: boolean};

export const TwelveMotions = ({bgm = true}: FilmProps) => (
  <AbsoluteFill style={{background: C.bg}}>
    {SHOTS.map((shot) => (
      <Sequence key={shot.id} name={shot.zh} from={shot.from} durationInFrames={shot.duration}>
        <Scene id={shot.id} />
      </Sequence>
    ))}
    {bgm && <Audio name="原创配乐" src={staticFile(BGM.src)} volume={BGM.volume} />}
    {SFX.map((sfx, i) => (
      <Sequence
        key={sfx.src}
        name={`音效 · ${SHOTS[i].zh}`}
        from={sfx.from}
        durationInFrames={sfx.duration}
        layout="none"
      >
        <Audio src={staticFile(sfx.src)} volume={sfx.volume} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
