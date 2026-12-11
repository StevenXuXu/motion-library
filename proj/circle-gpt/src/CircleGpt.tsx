import {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Sequence, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {drawEnd, drawResonance, drawRosette} from './forms';
import {drawSpace, HEIGHT, WIDTH} from './optics';
import {drawBinary, drawOpening, drawSpiral, drawSystem} from './orbits';

type DrawFrame = (context: CanvasRenderingContext2D, seconds: number) => void;

const Artwork = ({draw, seconds}: {draw: DrawFrame; seconds: number}) => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const {width, height} = useVideoConfig();

  useLayoutEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, width, height);
    context.setTransform(width / WIDTH, 0, 0, height / HEIGHT, width / 2, height / 2);
    context.lineJoin = 'round';
    context.lineCap = 'round';
    draw(context, seconds);
  }, [draw, height, seconds, width]);

  return <canvas aria-hidden ref={canvas} width={width} height={height} style={{display: 'block'}} />;
};

const MotionLayer = ({draw}: {draw: DrawFrame}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return <Artwork draw={draw} seconds={frame / fps} />;
};

export const CircleGpt = () => (
  <AbsoluteFill style={{backgroundColor: '#020202'}}>
    <Sequence name="星空底色" layout="none">
      <Artwork draw={drawSpace} seconds={0} />
    </Sequence>
    <Track name="《圆》动效">
      <Sequence name="星点、描圆与分裂" from={0} durationInFrames={576}>
        <MotionLayer draw={drawOpening} />
      </Sequence>
      <Sequence name="圆片残影" from={576} durationInFrames={118}>
        <MotionLayer draw={drawSpiral} />
      </Sequence>
      <Sequence name="行星与轨道" from={694} durationInFrames={268}>
        <MotionLayer draw={drawSystem} />
      </Sequence>
      <Sequence name="双彗星" from={962} durationInFrames={150}>
        <MotionLayer draw={drawBinary} />
      </Sequence>
      <Sequence name="同心光环与纵深" from={1112} durationInFrames={270}>
        <MotionLayer draw={drawResonance} />
      </Sequence>
      <Sequence name="交圆与放射花形" from={1382} durationInFrames={211}>
        <MotionLayer draw={drawRosette} />
      </Sequence>
      <Sequence name="手写片尾" from={1593} durationInFrames={115}>
        <MotionLayer draw={drawEnd} />
      </Sequence>
    </Track>
  </AbsoluteFill>
);
