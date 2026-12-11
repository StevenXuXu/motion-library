import React from 'react';
import {Composition, Folder} from 'remotion';
import {CircleVideo} from './CircleVideo';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './lib/math';
import {SpaceBackground} from './components/SpaceBackground';
import {Scene1TwinStars} from './scenes/Scene1TwinStars';
import {Scene2IntersectingRings} from './scenes/Scene2IntersectingRings';
import {Scene3ASpiralEcho} from './scenes/Scene3ASpiralEcho';
import {Scene3BSolarSystem} from './scenes/Scene3BSolarSystem';
import {Scene4TiltedOrbits} from './scenes/Scene4TiltedOrbits';
import {Scene5CometDance} from './scenes/Scene5CometDance';
import {Scene6PortalTunnel} from './scenes/Scene6PortalTunnel';
import {Scene7LotusMandala} from './scenes/Scene7LotusMandala';
import {Scene8SignatureBang} from './scenes/Scene8SignatureBang';

const withSpaceBg = (Scene: React.FC): React.FC => {
  const Wrapped: React.FC = () => (
    <>
      <SpaceBackground />
      <Scene />
    </>
  );
  return Wrapped;
};

const Act1Preview = withSpaceBg(Scene1TwinStars);
const Act2Preview = withSpaceBg(Scene2IntersectingRings);
const Act3APreview = withSpaceBg(Scene3ASpiralEcho);
const Act3BPreview = withSpaceBg(Scene3BSolarSystem);
const Act4Preview = withSpaceBg(Scene4TiltedOrbits);
const Act5Preview = withSpaceBg(Scene5CometDance);
const Act6Preview = withSpaceBg(Scene6PortalTunnel);
const Act7Preview = withSpaceBg(Scene7LotusMandala);
const Act8Preview = withSpaceBg(Scene8SignatureBang);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CircleGemini"
        component={CircleVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />

      <Folder name="Scenes">
        <Composition
          id="Act1-TwinStars"
          component={Act1Preview}
          durationInFrames={326}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
        <Composition
          id="Act2-IntersectingRings"
          component={Act2Preview}
          durationInFrames={138}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
        <Composition
          id="Act3A-SpiralEcho"
          component={Act3APreview}
          durationInFrames={91}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
        <Composition
          id="Act3B-SolarSystem"
          component={Act3BPreview}
          durationInFrames={120}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
        <Composition
          id="Act4-TiltedOrbits"
          component={Act4Preview}
          durationInFrames={96}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
        <Composition
          id="Act5-CometDance"
          component={Act5Preview}
          durationInFrames={120}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
        <Composition
          id="Act6-PortalTunnel"
          component={Act6Preview}
          durationInFrames={221}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
        <Composition
          id="Act7-LotusMandala"
          component={Act7Preview}
          durationInFrames={142}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
        <Composition
          id="Act8-SignatureBang"
          component={Act8Preview}
          durationInFrames={97}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
      </Folder>
    </>
  );
};
