import {useLayoutEffect, useRef} from 'react';
import {Audio} from '@remotion/media';
import {AbsoluteFill, Sequence, staticFile, Track, useCurrentFrame} from 'remotion';
import {feed} from './Feed';
import {room} from './Room';
import {lift, filament, knot} from './Flight';
import {landing, aftermath, closeUp} from './Return';
import {phone} from './Phone';
import {artwork} from './Artwork';
import type {Brush} from './paint';

type Scene = {start: number; draw: (c: Brush, frame: number) => void};
const Plate = ({start, draw}: Scene) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current!.getContext('2d', {alpha: false})!;
    c.save();
    c.scale(2, 2);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    draw(c, start + frame);
    c.restore();
  }, [draw, frame, start]);
  return <canvas ref={ref} width={1920} height={1080} />;
};

export const AddictionAstra = () => (
  <AbsoluteFill style={{backgroundColor: 'black'}}>
    <Track name="Addiction">
      <Sequence name="01 · 消息涌入" from={0} durationInFrames={97}>
        <Plate draw={feed} start={0} />
      </Sequence>
      <Sequence name="02 · 色带汇聚" from={97} durationInFrames={67}>
        <Plate draw={artwork('cascade')} start={97} />
      </Sequence>
      <Sequence name="03 · 未读" from={164} durationInFrames={26}>
        <Plate draw={phone} start={164} />
      </Sequence>
      <Sequence name="04 · 翻转" from={190} durationInFrames={24}>
        <Plate draw={artwork('flip')} start={190} />
      </Sequence>
      <Sequence name="05 · 时间流逝" from={214} durationInFrames={50}>
        <Plate draw={room} start={214} />
      </Sequence>
      <Sequence name="06 · 换景" from={264} durationInFrames={14}>
        <Plate draw={artwork('match')} start={264} />
      </Sequence>
      <Sequence name="07 · 堆积" from={278} durationInFrames={74}>
        <Plate draw={room} start={278} />
      </Sequence>
      <Sequence name="08 · 熄灯" from={352} durationInFrames={61}>
        <Plate draw={artwork('night')} start={352} />
      </Sequence>
      <Sequence name="09 · 牵引" from={413} durationInFrames={55}>
        <Plate draw={lift} start={413} />
      </Sequence>
      <Sequence name="10 · 坠落" from={468} durationInFrames={84}>
        <Plate draw={artwork('fall')} start={468} />
      </Sequence>
      <Sequence name="11 · 细线" from={552} durationInFrames={19}>
        <Plate draw={filament} start={552} />
      </Sequence>
      <Sequence name="12 · 隧道" from={571} durationInFrames={123}>
        <Plate draw={artwork('tunnel')} start={571} />
      </Sequence>
      <Sequence name="13 · 碰撞" from={694} durationInFrames={124}>
        <Plate draw={artwork('signs')} start={694} />
      </Sequence>
      <Sequence name="14 · 收缩" from={818} durationInFrames={31}>
        <Plate draw={knot} start={818} />
      </Sequence>
      <Sequence name="15 · 环绕" from={849} durationInFrames={53}>
        <Plate draw={artwork('orbit')} start={849} />
      </Sequence>
      <Sequence name="16 · 漩涡" from={902} durationInFrames={34}>
        <Plate draw={artwork('spiral')} start={902} />
      </Sequence>
      <Sequence name="17 · 同心圆" from={936} durationInFrames={42}>
        <Plate draw={artwork('burst')} start={936} />
      </Sequence>
      <Sequence name="18 · 闪切" from={978} durationInFrames={60}>
        <Plate draw={artwork('flashes')} start={978} />
      </Sequence>
      <Sequence name="19 · 落地" from={1038} durationInFrames={67}>
        <Plate draw={landing} start={1038} />
      </Sequence>
      <Sequence name="20 · 犹豫" from={1105} durationInFrames={167}>
        <Plate draw={aftermath} start={1105} />
      </Sequence>
      <Sequence name="21 · 伸手" from={1272} durationInFrames={93}>
        <Plate draw={closeUp} start={1272} />
      </Sequence>
      <Sequence name="22 · 尾黑" from={1365} durationInFrames={37}>
        <AbsoluteFill style={{backgroundColor: '#1c1a1b'}} />
      </Sequence>
    </Track>
    <Audio name="原声" src={staticFile('soundtrack.m4a')} />
  </AbsoluteFill>
);
