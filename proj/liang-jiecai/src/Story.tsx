import {Audio} from '@remotion/media';
import {AbsoluteFill, Sequence, staticFile} from 'remotion';
import {chapters, creditsDuration, musicAsset, narrationAsset, total} from './timeline';
import {Charges, Credits, DateTravel, FollowUp, Incident, ink, Inquiry, Opening, sans, useLandscape} from './Visuals';

export const Subtitle = ({text, light = false}: {text: string; light?: boolean}) => {
  const landscape = useLandscape();

  return (
    <div style={{
      position: 'absolute',
      left: landscape ? 120 : 82,
      right: landscape ? 120 : 82,
      top: landscape ? 860 : 1459,
      borderTop: `1px solid ${light ? '#b5a898' : '#485762'}`,
      paddingTop: landscape ? 36 : 35,
      color: light ? '#272722' : '#f4f0e9',
      fontFamily: sans,
      fontSize: landscape ? 44 : 50,
      fontWeight: 520,
      lineHeight: 1.35,
      textAlign: landscape ? 'center' : undefined,
      whiteSpace: 'pre-line',
    }}>
      {landscape ? text.replaceAll('\n', '') : text}
    </div>
  );
};

export const subtitles = chapters.flatMap((chapter, index) => chapter.cues.map((cue) => ({
  text: cue.text,
  from: chapter.start + cue.start,
  duration: cue.end - cue.start,
  light: index === 4,
})));

export const Story = ({bgm = true}: {bgm?: boolean}) => (
  <AbsoluteFill style={{backgroundColor: ink}}>
    <Sequence name="事件概览" from={0} durationInFrames={chapters[0].duration}><Opening /></Sequence>
    <Sequence name="冲突经过" from={chapters[1].start} durationInFrames={chapters[1].duration}><Incident /></Sequence>
    <Sequence name="死亡与鉴定" from={chapters[2].start} durationInFrames={chapters[2].duration}><DateTravel /></Sequence>
    <Sequence name="司法进展" from={chapters[3].start} durationInFrames={chapters[3].duration}><Charges /></Sequence>
    <Sequence name="调查进展" from={chapters[4].start} durationInFrames={chapters[4].duration}><Inquiry /></Sequence>
    <Sequence name="社会回应与后续" from={chapters[5].start} durationInFrames={chapters[5].duration - creditsDuration}><FollowUp /></Sequence>
    <Sequence name="信源与素材" from={total - creditsDuration} durationInFrames={creditsDuration}><Credits /></Sequence>
    {subtitles.map(({from, duration, ...subtitle}) => (
      <Sequence key={from} name="旁白字幕" from={from} durationInFrames={duration} layout="none">
        <Subtitle {...subtitle} />
      </Sequence>
    ))}
    {bgm && <Audio name="背景音乐" src={staticFile(musicAsset)} />}
    <Audio name="普通话旁白" src={staticFile(narrationAsset)} />
  </AbsoluteFill>
);
