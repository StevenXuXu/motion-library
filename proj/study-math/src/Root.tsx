import React from 'react';
import { Composition } from 'remotion';
import {
  RiemannHypothesis,
  SCENE_DURATIONS,
  TOTAL_DURATION_FRAMES,
} from './RiemannHypothesis';
import { Scene1Intro } from './scenes/Scene1Intro';
import { Scene2Zeta } from './scenes/Scene2Zeta';
import { Scene3BuildMap } from './scenes/Scene3BuildMap';
import { Scene3CriticalLine } from './scenes/Scene3CriticalLine';
import { Scene4PrimeMusic } from './scenes/Scene4PrimeMusic';
import { Scene5Proved } from './scenes/Scene5Proved';
import { Scene6ProofMethod } from './scenes/Scene6ProofMethod';
import { Scene5Outro } from './scenes/Scene5Outro';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RiemannHypothesis"
        component={RiemannHypothesis}
        durationInFrames={TOTAL_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="RiemannHypothesisMobile"
        component={RiemannHypothesis}
        durationInFrames={TOTAL_DURATION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Scene1-Intro"
        component={Scene1Intro}
        durationInFrames={SCENE_DURATIONS.intro}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene2-Primes"
        component={Scene2Zeta}
        durationInFrames={SCENE_DURATIONS.primes}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene3-BuildMap"
        component={Scene3BuildMap}
        durationInFrames={SCENE_DURATIONS.buildMap}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene4-CriticalLine"
        component={Scene3CriticalLine}
        durationInFrames={SCENE_DURATIONS.map}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene5-Music"
        component={Scene4PrimeMusic}
        durationInFrames={SCENE_DURATIONS.music}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene6-Proved"
        component={Scene5Proved}
        durationInFrames={SCENE_DURATIONS.proved}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene7-ProofMethod"
        component={Scene6ProofMethod}
        durationInFrames={SCENE_DURATIONS.proofMethod}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene8-Outro"
        component={Scene5Outro}
        durationInFrames={SCENE_DURATIONS.outro}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
