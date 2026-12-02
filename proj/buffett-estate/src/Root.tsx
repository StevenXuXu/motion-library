import React from 'react';
import { Composition } from 'remotion';
import {
  BuffettEstate,
  SCENE_DURATIONS,
  TOTAL_DURATION_FRAMES,
} from './BuffettEstate';
import { Scene1Intro } from './scenes/Scene1Intro';
import { Scene2Split } from './scenes/Scene2Split';
import { Scene3GatesPivot } from './scenes/Scene3GatesPivot';
import { Scene4Foundations } from './scenes/Scene4Foundations';
import { Scene5Rules } from './scenes/Scene5Rules';
import { Scene6Outro } from './scenes/Scene6Outro';
import { BuffettEstateMobile } from './mobile/BuffettEstateMobile';
import { MobileScene1Intro } from './mobile/scenes/MobileScene1Intro';
import { MobileScene2Split } from './mobile/scenes/MobileScene2Split';
import { MobileScene3GatesPivot } from './mobile/scenes/MobileScene3GatesPivot';
import { MobileScene4Foundations } from './mobile/scenes/MobileScene4Foundations';
import { MobileScene5Rules } from './mobile/scenes/MobileScene5Rules';
import { MobileScene6Outro } from './mobile/scenes/MobileScene6Outro';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* 16:9 Landscape Edition (1920x1080) */}
      <Composition
        id="BuffettEstate"
        component={BuffettEstate}
        durationInFrames={TOTAL_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* 9:16 Vertical Mobile Edition (1080x1920) */}
      <Composition
        id="BuffettEstateMobile"
        component={BuffettEstateMobile}
        durationInFrames={TOTAL_DURATION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* Landscape Individual Scenes */}
      <Composition
        id="Scene1-Intro"
        component={Scene1Intro}
        durationInFrames={SCENE_DURATIONS.intro}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene2-Split"
        component={Scene2Split}
        durationInFrames={SCENE_DURATIONS.split}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene3-GatesPivot"
        component={Scene3GatesPivot}
        durationInFrames={SCENE_DURATIONS.gatesPivot}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene4-Foundations"
        component={Scene4Foundations}
        durationInFrames={SCENE_DURATIONS.foundations}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene5-Rules"
        component={Scene5Rules}
        durationInFrames={SCENE_DURATIONS.rules}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="Scene6-Outro"
        component={Scene6Outro}
        durationInFrames={SCENE_DURATIONS.outro}
        fps={30}
        width={1920}
        height={1080}
      />

      {/* Mobile Individual Scenes */}
      <Composition
        id="Mobile-Scene1-Intro"
        component={MobileScene1Intro}
        durationInFrames={SCENE_DURATIONS.intro}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Mobile-Scene2-Split"
        component={MobileScene2Split}
        durationInFrames={SCENE_DURATIONS.split}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Mobile-Scene3-GatesPivot"
        component={MobileScene3GatesPivot}
        durationInFrames={SCENE_DURATIONS.gatesPivot}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Mobile-Scene4-Foundations"
        component={MobileScene4Foundations}
        durationInFrames={SCENE_DURATIONS.foundations}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Mobile-Scene5-Rules"
        component={MobileScene5Rules}
        durationInFrames={SCENE_DURATIONS.rules}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Mobile-Scene6-Outro"
        component={MobileScene6Outro}
        durationInFrames={SCENE_DURATIONS.outro}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
