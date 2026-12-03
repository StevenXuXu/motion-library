import {Audio} from '@remotion/media';
import {AbsoluteFill, Sequence, Track, staticFile, useVideoConfig} from 'remotion';
import {MapScene} from './MapScene';
import {BGM_VOLUME} from './music';
import {AtlasOverlay, HistoryCard, IntroTitle, OutroTitle} from './Overlays';
import {NARRATION, SHOTS, TOTAL_FRAMES} from './timeline';
import {PortraitAtlasOverlay, PortraitIntroTitle, PortraitMapMatte, PortraitOutroTitle} from './PortraitOverlays';

export const WashingtonHistory = ({
  narration = true,
  bgm = true,
}: {
  narration?: boolean;
  bgm?: boolean;
}) => {
  const {width, height} = useVideoConfig();
  const portrait = height > width;
  return (
  <AbsoluteFill style={{background: '#eee9dd'}}>
    <Sequence name="地理底图与连续 3D 相机" durationInFrames={TOTAL_FRAMES}
      width={portrait ? 1080 : width} height={portrait ? 1080 : height}
      style={portrait ? {top: 340} : undefined}>
      <MapScene bgm={bgm} portrait={portrait} />
    </Sequence>
    {portrait && <PortraitMapMatte />}
    <Track name="地标历史简介">
      <HistoryCard
        name="国会大厦 · 历史简介"
        from={SHOTS.capitol.from + 90}
        durationInFrames={SHOTS.capitol.duration - 90}
        duration={SHOTS.capitol.duration - 90}
        number="01"
        title="国会大厦"
        english="UNITED STATES CAPITOL"
        year="1793"
        event="一座共和国的议事厅"
        line1="1793 年，华盛顿为其奠基。"
        line2="1800 年，国会迁入。"
        secondary="1800 / 国会迁入"
        source="U.S. SENATE"
      />
      <HistoryCard
        name="华盛顿纪念碑 · 历史简介"
        from={SHOTS.monument.from + 90}
        durationInFrames={SHOTS.monument.duration - 90}
        duration={SHOTS.monument.duration - 90}
        number="02"
        title="华盛顿纪念碑"
        english="WASHINGTON MONUMENT"
        year="1884"
        event="献给开国总统的方尖碑"
        line1="1884 年，纪念碑完工。"
        line2="1885 年，举行落成典礼。"
        secondary="1885 / 落成典礼"
        source="NATIONAL PARK SERVICE"
      />
      <HistoryCard
        name="白宫 · 历史简介"
        from={SHOTS.whitehouse.from + 90}
        durationInFrames={SHOTS.whitehouse.duration - 90}
        duration={SHOTS.whitehouse.duration - 90}
        number="03"
        title="白宫"
        english="THE WHITE HOUSE"
        year="1800"
        event="总统官邸的两百年记忆"
        line1="1800 年，亚当斯首次入住。"
        line2="1814 年遭焚烧，随后重建。"
        secondary="1814 / 火灾与重建"
        source="NPS · WHITE HOUSE HISTORICAL ASSOCIATION"
      />
      <HistoryCard
        name="林肯纪念堂 · 历史简介"
        from={SHOTS.lincoln.from + 90}
        durationInFrames={SHOTS.lincoln.duration - 90}
        duration={SHOTS.lincoln.duration - 90}
        number="04"
        title="林肯纪念堂"
        english="LINCOLN MEMORIAL"
        year="1922"
        event="从纪念林肯，到追求平等"
        line1="1922 年，纪念堂落成。"
        line2="1963 年，马丁·路德·金在此演讲。"
        secondary="1963 / 民权运动的回声"
        source="NATIONAL PARK SERVICE"
      />
    </Track>
    <Track name="开场与收尾">
      <Sequence
        name="开场标题"
        from={SHOTS.intro.from}
        durationInFrames={SHOTS.intro.duration}
      >
        {portrait ? <PortraitIntroTitle /> : <IntroTitle />}
      </Sequence>
      <Sequence
        name="全景收尾标题"
        from={SHOTS.outro.from}
        durationInFrames={SHOTS.outro.duration}
      >
        {portrait ? <PortraitOutroTitle /> : <OutroTitle />}
      </Sequence>
    </Track>
    <Sequence name="地图标识与路线进度" durationInFrames={TOTAL_FRAMES}>
      {portrait ? <PortraitAtlasOverlay bgm={bgm} /> : <AtlasOverlay bgm={bgm} />}
    </Sequence>
    {bgm && (
      <Track name="背景音乐">
        <Audio
          name="D大调室内乐配乐"
          from={0}
          durationInFrames={TOTAL_FRAMES}
          src={staticFile('audio/bgm.m4a')}
          volume={BGM_VOLUME}
        />
      </Track>
    )}
    {narration && (
      <Track name="中文解说">
        {NARRATION.map((voice) => (
          <Audio
            key={voice.id}
            name={`${voice.id} · 中文解说`}
            from={voice.from}
            durationInFrames={voice.duration}
            src={staticFile(`audio/${voice.id}.m4a`)}
            volume={0.92}
          />
        ))}
      </Track>
    )}
  </AbsoluteFill>
  );
};
