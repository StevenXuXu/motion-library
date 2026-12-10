import {Audio} from '@remotion/media';
import {AbsoluteFill, interpolate, Sequence, staticFile, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {PaperGrain, orange} from './paper';
import {Opening, FrontPage, Shipping, CostChart, Receipt} from './scenes';
import {SHOTS, shotDuration, TOTAL_FRAMES} from './timeline';

export type CoffeePriceProps = {
  bgm?: boolean;
};

export const CoffeePrice = ({bgm = true}: CoffeePriceProps) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();

  const bgmVolume = (f: number) => {
    const fadeIn = interpolate(f, [0, 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const fadeOut = interpolate(f, [TOTAL_FRAMES - 54, TOTAL_FRAMES], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return 0.82 * fadeIn * fadeOut;
  };

  return (
    <AbsoluteFill>
      <Track name="镜头">
        <Sequence name="咖啡杯剪贴" from={SHOTS.opening.from} durationInFrames={shotDuration(SHOTS.opening)}>
          <Opening />
        </Sequence>
        <Sequence name="报纸与划线" from={SHOTS.frontPage.from} durationInFrames={shotDuration(SHOTS.frontPage)}>
          <FrontPage />
        </Sequence>
        <Sequence name="货轮与运输成本" from={SHOTS.shipping.from} durationInFrames={shotDuration(SHOTS.shipping)}>
          <Shipping />
        </Sequence>
        <Sequence name="成本折线" from={SHOTS.costChart.from} durationInFrames={shotDuration(SHOTS.costChart)}>
          <CostChart />
        </Sequence>
        <Sequence name="小票与结语" from={SHOTS.receipt.from} durationInFrames={shotDuration(SHOTS.receipt)}>
          <Receipt />
        </Sequence>
      </Track>
      {bgm && (
        <Track name="声音">
          <Audio
            name="背景音乐 · Sleepy Cat"
            src={staticFile('bgm-sleepy-cat.mp3')}
            durationInFrames={TOTAL_FRAMES}
            volume={bgmVolume}
          />
        </Track>
      )}
      <PaperGrain />
      <div style={{
        position: 'absolute', bottom: 0, left: 0, width: '100%', height: 8, backgroundColor: orange,
        scale: `${(frame + 1) / durationInFrames} 1`, transformOrigin: 'left center',
      }} />
    </AbsoluteFill>
  );
};
