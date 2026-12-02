import React from 'react';
import { Audio, staticFile } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { Scene1Intro } from './scenes/Scene1Intro';
import { Scene2Zeta } from './scenes/Scene2Zeta';
import { Scene3BuildMap } from './scenes/Scene3BuildMap';
import { Scene3CriticalLine } from './scenes/Scene3CriticalLine';
import { Scene4PrimeMusic } from './scenes/Scene4PrimeMusic';
import { Scene5Proved } from './scenes/Scene5Proved';
import { Scene6ProofMethod } from './scenes/Scene6ProofMethod';
import { Scene5Outro } from './scenes/Scene5Outro';
import { SubtitleOverlay } from './components/SubtitleOverlay';
import narration from './data/narration.json';

export const SCENE_DURATIONS = narration.sceneDurations as {
  intro: number;
  primes: number;
  buildMap: number;
  map: number;
  music: number;
  proved: number;
  proofMethod: number;
  outro: number;
};
export const TRANSITION_FRAMES = narration.transitionFrames;
export const TOTAL_DURATION_FRAMES = narration.totalDurationFrames;

const S1_START = 0;
const S2_START = SCENE_DURATIONS.intro - TRANSITION_FRAMES;
const S3_START = S2_START + SCENE_DURATIONS.primes - TRANSITION_FRAMES;
const S4_START = S3_START + SCENE_DURATIONS.buildMap - TRANSITION_FRAMES;
const S5_START = S4_START + SCENE_DURATIONS.map - TRANSITION_FRAMES;
const S6_START = S5_START + SCENE_DURATIONS.music - TRANSITION_FRAMES;
const S7_START = S6_START + SCENE_DURATIONS.proved - TRANSITION_FRAMES;
const S8_START = S7_START + SCENE_DURATIONS.proofMethod - TRANSITION_FRAMES;

export const RiemannHypothesis: React.FC = () => {
  return (
    <>
      <Audio src={staticFile('riemann-voiceover.mp3')} volume={1.0} />
      <Audio src={staticFile('riemann-ambient.wav')} volume={0.3} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.intro}>
          <Scene1Intro
            durationInFrames={SCENE_DURATIONS.intro}
            globalStartFrame={S1_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.primes}>
          <Scene2Zeta
            durationInFrames={SCENE_DURATIONS.primes}
            globalStartFrame={S2_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.buildMap}>
          <Scene3BuildMap
            durationInFrames={SCENE_DURATIONS.buildMap}
            globalStartFrame={S3_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.map}>
          <Scene3CriticalLine
            durationInFrames={SCENE_DURATIONS.map}
            globalStartFrame={S4_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.music}>
          <Scene4PrimeMusic
            durationInFrames={SCENE_DURATIONS.music}
            globalStartFrame={S5_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.proved}>
          <Scene5Proved
            durationInFrames={SCENE_DURATIONS.proved}
            globalStartFrame={S6_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.proofMethod}>
          <Scene6ProofMethod
            durationInFrames={SCENE_DURATIONS.proofMethod}
            globalStartFrame={S7_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.outro}>
          <Scene5Outro
            durationInFrames={SCENE_DURATIONS.outro}
            globalStartFrame={S8_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <SubtitleOverlay captions={narration.captions} />
    </>
  );
};
