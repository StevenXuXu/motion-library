import story from './story.json';
import voiceTiming from './voice-timing.json';

export const fps = 30;
export const narrationAsset = 'audio/narration.wav';
export const musicAsset = 'audio/music-bed.wav';

let from = 0;
export const chapters = story.map((chapter, index) => {
  const duration = chapter.lines.reduce((total, line) => total + line.seconds * fps, 0);
  const start = from;
  from += duration;
  return {
    label: chapter.label,
    title: chapter.title,
    start,
    duration,
    cues: chapter.lines.map((line, cue) => ({...voiceTiming[index][cue], text: line.text})),
  };
});

export const total = from;
export const creditsDuration = 3 * fps;
