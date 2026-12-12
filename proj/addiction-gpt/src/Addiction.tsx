import {Audio} from '@remotion/media';
import {AbsoluteFill, Sequence, Track, staticFile, type CalculateMetadataFunction} from 'remotion';
import {Burst, HandCloseup, Landing, QuietRoom, Tail} from './scenes/Finale';
import {AppGrid, Notifications, Stream} from './scenes/Notifications';
import {Beam, Falling, NightRoom, Room, ScreenWarp} from './scenes/Room';
import {Chip, Social, WrappedCards} from './scenes/Social';
import {Concentric, Spiral, Tunnel} from './scenes/Tunnel';

export type AddictionProps = {soundtrack: boolean};

export const addSoundtrack: CalculateMetadataFunction<AddictionProps> = async ({props, abortSignal}) => {
  if (!props.soundtrack) return {props};

  const audio = await fetch(staticFile('reference-audio.m4a'), {method: 'HEAD', signal: abortSignal});
  const exists = audio.ok && /^(audio|video|application\/octet-stream)/.test(audio.headers.get('content-type') ?? '');
  return {props: {soundtrack: exists}};
};

const noise = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="176" height="176"><filter id="n" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#n)" opacity=".68"/></svg>');

export const Addiction = ({soundtrack}: AddictionProps) => (
  <AbsoluteFill style={{backgroundColor: '#000'}}>
    <Track name="画面">
      <Sequence from={0} durationInFrames={119} name="通知 · 堆叠"><Notifications /></Sequence>
      <Sequence from={119} durationInFrames={45} name="信息流 · 拉伸"><Stream /></Sequence>
      <Sequence from={164} durationInFrames={35} name="手机 · 图标墙"><AppGrid /></Sequence>
      <Sequence from={199} durationInFrames={67} name="人物 · 浴室"><Room /></Sequence>
      <Sequence from={266} durationInFrames={86} name="人物 · 书堆与火焰"><Room office /></Sequence>
      <Sequence from={352} durationInFrames={61} name="黑夜 · 翻转房间"><NightRoom /></Sequence>
      <Sequence from={413} durationInFrames={59} name="飞碟 · 牵引光束"><Beam /></Sequence>
      <Sequence from={472} durationInFrames={39} name="人物 · 失重"><Falling /></Sequence>
      <Sequence from={511} durationInFrames={60} name="屏幕 · 折叠"><ScreenWarp /></Sequence>
      <Sequence from={571} durationInFrames={123} name="彩色隧道 · 穿越"><Tunnel /></Sequence>
      <Sequence from={694} durationInFrames={117} name="社交图形 · 蒙太奇"><Social /></Sequence>
      <Sequence from={811} durationInFrames={38} name="暗场 · 聚合"><Chip /></Sequence>
      <Sequence from={849} durationInFrames={49} name="卡片 · 环绕"><WrappedCards /></Sequence>
      <Sequence from={898} durationInFrames={38} name="彩带 · 旋涡"><Spiral /></Sequence>
      <Sequence from={936} durationInFrames={41} name="光轮 · 放射"><Concentric /></Sequence>
      <Sequence from={977} durationInFrames={61} name="放射蒙太奇 · 收束"><Burst /></Sequence>
      <Sequence from={1038} durationInFrames={67} name="手机 · 落地"><Landing /></Sequence>
      <Sequence from={1105} durationInFrames={167} name="人物 · 留白房间"><QuietRoom /></Sequence>
      <Sequence from={1272} durationInFrames={93} name="手与手机 · 特写"><HandCloseup /></Sequence>
      <Sequence from={1365} durationInFrames={40} name="片尾 · 黑场"><Tail /></Sequence>
    </Track>
    <Sequence name="纸面颗粒" durationInFrames={1365}>
      <AbsoluteFill style={{backgroundImage: `url("data:image/svg+xml,${noise}")`, mixBlendMode: 'soft-light', opacity: .27, pointerEvents: 'none'}} />
    </Sequence>
    {soundtrack && <Audio name="参考音轨" src={staticFile('reference-audio.m4a')} />}
  </AbsoluteFill>
);
