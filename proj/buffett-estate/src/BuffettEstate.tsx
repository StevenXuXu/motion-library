import React from 'react';
import { Audio, staticFile } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { wipe } from '@remotion/transitions/wipe';
import { Scene1Intro } from './scenes/Scene1Intro';
import { Scene2Split } from './scenes/Scene2Split';
import { Scene3GatesPivot } from './scenes/Scene3GatesPivot';
import { Scene4Foundations } from './scenes/Scene4Foundations';
import { Scene5Rules } from './scenes/Scene5Rules';
import { Scene6Outro } from './scenes/Scene6Outro';
import { EditorialSubtitleOverlay } from './components/EditorialSubtitleOverlay';
import narration from './data/narration.json';

export const SCENE_DURATIONS = narration.sceneDurations as {
  intro: number;
  split: number;
  gatesPivot: number;
  foundations: number;
  rules: number;
  outro: number;
};

export const TRANSITION_FRAMES = narration.transitionFrames;
export const TOTAL_DURATION_FRAMES = narration.totalDurationFrames;

const S1_START = 0;
const S2_START = SCENE_DURATIONS.intro - TRANSITION_FRAMES;
const S3_START = S2_START + SCENE_DURATIONS.split - TRANSITION_FRAMES;
const S4_START = S3_START + SCENE_DURATIONS.gatesPivot - TRANSITION_FRAMES;
const S5_START = S4_START + SCENE_DURATIONS.foundations - TRANSITION_FRAMES;
const S6_START = S5_START + SCENE_DURATIONS.rules - TRANSITION_FRAMES;

export const BuffettEstate: React.FC = () => {
  return (
    <>
      <Audio src={staticFile('buffett-voiceover.mp3')} volume={1.0} />
      <Audio src={staticFile('buffett-ambient.wav')} volume={0.28} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.intro}>
          <Scene1Intro
            durationInFrames={SCENE_DURATIONS.intro}
            globalStartFrame={S1_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: 'from-right' })}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.split}>
          <Scene2Split
            durationInFrames={SCENE_DURATIONS.split}
            globalStartFrame={S2_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.gatesPivot}>
          <Scene3GatesPivot
            durationInFrames={SCENE_DURATIONS.gatesPivot}
            globalStartFrame={S3_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: 'from-right' })}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.foundations}>
          <Scene4Foundations
            durationInFrames={SCENE_DURATIONS.foundations}
            globalStartFrame={S4_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.rules}>
          <Scene5Rules
            durationInFrames={SCENE_DURATIONS.rules}
            globalStartFrame={S5_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.outro}>
          <Scene6Outro
            durationInFrames={SCENE_DURATIONS.outro}
            globalStartFrame={S6_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <EditorialSubtitleOverlay captions={narration.captions} />
    </>
  );
};
