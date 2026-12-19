import React from 'react';
import {Composition, Folder} from 'remotion';
import {StageBackground} from './components/StageBackground';
import {ACTS, FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './lib/timing';
import {Scene1DuckLine, type SceneProps} from './scenes/Scene1DuckLine';
import {Scene2DragonflyLoop} from './scenes/Scene2DragonflyLoop';
import {Scene3PigeonMerge} from './scenes/Scene3PigeonMerge';
import {Scene4FishTwoStroke} from './scenes/Scene4FishTwoStroke';
import {Scene5BisonTwoStroke} from './scenes/Scene5BisonTwoStroke';
import {Scene6TitleReveal} from './scenes/Scene6TitleReveal';
import {TwoStrokeVideo} from './TwoStrokeVideo';

const withStage = (Scene: React.FC<SceneProps>): React.FC<SceneProps> => {
  const Wrapped: React.FC<SceneProps> = (props) => (
    <>
      <StageBackground />
      <Scene {...props} />
    </>
  );
  return Wrapped;
};

const Act1Preview = withStage(Scene1DuckLine);
const Act2Preview = withStage(Scene2DragonflyLoop);
const Act3Preview = withStage(Scene3PigeonMerge);
const Act4Preview = withStage(Scene4FishTwoStroke);
const Act5Preview = withStage(Scene5BisonTwoStroke);
const Act6Preview = withStage(Scene6TitleReveal);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TwoStroke"
        component={TwoStrokeVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          showCaptions: true,
          enableAudio: true,
        }}
      />

      <Folder name="Scenes">
        <Composition
          id="Act1-DuckLine"
          component={Act1Preview}
          durationInFrames={ACTS.act1Duck.duration}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          defaultProps={{showCaptions: true}}
        />
        <Composition
          id="Act2-DragonflyLoop"
          component={Act2Preview}
          durationInFrames={ACTS.act2Dragonfly.duration}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          defaultProps={{showCaptions: true}}
        />
        <Composition
          id="Act3-PigeonMerge"
          component={Act3Preview}
          durationInFrames={ACTS.act3Pigeon.duration}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          defaultProps={{showCaptions: true}}
        />
        <Composition
          id="Act4-FishTwoStroke"
          component={Act4Preview}
          durationInFrames={ACTS.act4Fish.duration}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          defaultProps={{showCaptions: true}}
        />
        <Composition
          id="Act5-BisonTwoStroke"
          component={Act5Preview}
          durationInFrames={ACTS.act5Bison.duration}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          defaultProps={{showCaptions: true}}
        />
        <Composition
          id="Act6-TitleReveal"
          component={Act6Preview}
          durationInFrames={ACTS.act6Title.duration}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
          defaultProps={{showCaptions: true}}
        />
      </Folder>
    </>
  );
};
