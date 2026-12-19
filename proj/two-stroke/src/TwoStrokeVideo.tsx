import React from 'react';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {Audio} from '@remotion/media';
import {StageBackground} from './components/StageBackground';
import {ACTS} from './lib/timing';
import {Scene1DuckLine} from './scenes/Scene1DuckLine';
import {Scene2DragonflyLoop} from './scenes/Scene2DragonflyLoop';
import {Scene3PigeonMerge} from './scenes/Scene3PigeonMerge';
import {Scene4FishTwoStroke} from './scenes/Scene4FishTwoStroke';
import {Scene5BisonTwoStroke} from './scenes/Scene5BisonTwoStroke';
import {Scene6TitleReveal} from './scenes/Scene6TitleReveal';

export type TwoStrokeProps = {
  showCaptions: boolean;
  enableAudio: boolean;
};

/**
 * 《二笔画》 (Two-Stroke) — 32.0s (960 frames @ 30fps, 1920x1080)
 * Pure single-centerline SVG morphing + Euler one-stroke motion graphics replication.
 */
export const TwoStrokeVideo: React.FC<TwoStrokeProps> = ({
  showCaptions = true,
  enableAudio = true,
}) => {
  return (
    <AbsoluteFill style={{backgroundColor: '#111111'}}>
      <StageBackground />

      {enableAudio && <Audio src={staticFile('audio/soundtrack.wav')} />}

      <Sequence
        name="Act 1: Open Line -> Duck (2 Odd Vertices)"
        from={ACTS.act1Duck.from}
        durationInFrames={ACTS.act1Duck.duration}
      >
        <Scene1DuckLine showCaptions={showCaptions} />
      </Sequence>

      <Sequence
        name="Act 2: Closed Loop -> Dragonfly (0 Odd Vertices)"
        from={ACTS.act2Dragonfly.from}
        durationInFrames={ACTS.act2Dragonfly.duration}
      >
        <Scene2DragonflyLoop showCaptions={showCaptions} />
      </Sequence>

      <Sequence
        name="Act 3: Open + Closed Merge -> Pigeon"
        from={ACTS.act3Pigeon.from}
        durationInFrames={ACTS.act3Pigeon.duration}
      >
        <Scene3PigeonMerge showCaptions={showCaptions} />
      </Sequence>

      <Sequence
        name="Act 4: Two-Stroke Case 1 -> Fish"
        from={ACTS.act4Fish.from}
        durationInFrames={ACTS.act4Fish.duration}
      >
        <Scene4FishTwoStroke showCaptions={showCaptions} />
      </Sequence>

      <Sequence
        name="Act 5: Two-Stroke Case 2 -> Bison"
        from={ACTS.act5Bison.from}
        durationInFrames={ACTS.act5Bison.duration}
      >
        <Scene5BisonTwoStroke showCaptions={showCaptions} />
      </Sequence>

      <Sequence
        name="Act 6: Speed Lines -> 二笔画 Title Reveal"
        from={ACTS.act6Title.from}
        durationInFrames={ACTS.act6Title.duration}
      >
        <Scene6TitleReveal showCaptions={showCaptions} />
      </Sequence>
    </AbsoluteFill>
  );
};
