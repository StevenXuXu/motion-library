import React from 'react';
import { Audio, staticFile } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { wipe } from '@remotion/transitions/wipe';
import { MobileScene1Intro } from './scenes/MobileScene1Intro';
import { MobileScene2Split } from './scenes/MobileScene2Split';
import { MobileScene3GatesPivot } from './scenes/MobileScene3GatesPivot';
import { MobileScene4Foundations } from './scenes/MobileScene4Foundations';
import { MobileScene5Rules } from './scenes/MobileScene5Rules';
import { MobileScene6Outro } from './scenes/MobileScene6Outro';
import { MobileSubtitleOverlay } from './MobileSubtitleOverlay';
import {
  SCENE_DURATIONS,
  TOTAL_DURATION_FRAMES,
  TRANSITION_FRAMES,
} from '../BuffettEstate';
import narration from '../data/narration.json';

const S1_START = 0;
const S2_START = SCENE_DURATIONS.intro - TRANSITION_FRAMES;
const S3_START = S2_START + SCENE_DURATIONS.split - TRANSITION_FRAMES;
const S4_START = S3_START + SCENE_DURATIONS.gatesPivot - TRANSITION_FRAMES;
const S5_START = S4_START + SCENE_DURATIONS.foundations - TRANSITION_FRAMES;
const S6_START = S5_START + SCENE_DURATIONS.rules - TRANSITION_FRAMES;

export const BuffettEstateMobile: React.FC = () => {
  return (
    <>
      <Audio src={staticFile('buffett-voiceover.mp3')} volume={1.0} />
      <Audio src={staticFile('buffett-ambient.wav')} volume={0.28} />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.intro}>
          <MobileScene1Intro
            durationInFrames={SCENE_DURATIONS.intro}
            globalStartFrame={S1_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: 'from-bottom' })}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.split}>
          <MobileScene2Split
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
          <MobileScene3GatesPivot
            durationInFrames={SCENE_DURATIONS.gatesPivot}
            globalStartFrame={S3_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: 'from-bottom' })}
          timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_DURATIONS.foundations}>
          <MobileScene4Foundations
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
          <MobileScene5Rules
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
          <MobileScene6Outro
            durationInFrames={SCENE_DURATIONS.outro}
            globalStartFrame={S6_START}
            totalDurationFrames={TOTAL_DURATION_FRAMES}
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <MobileSubtitleOverlay captions={narration.captions} />
    </>
  );
};
