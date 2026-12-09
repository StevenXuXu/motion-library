import {Story, Subtitle, subtitles} from './Story';
import {chapters, creditsDuration, fps, musicAsset, narrationAsset, total} from './timeline';
import {Charges, Credits, DateTravel, FollowUp, Incident, ink, Inquiry, Opening} from './Visuals';

const components = [Opening, Incident, DateTravel, Charges, Inquiry, FollowUp];
const ids = ['opening', 'incident', 'dates', 'charges', 'inquiry', 'follow-up'];
const editableTitles = new Set(['opening', 'incident', 'charges', 'inquiry']);

export const WORKBENCH = {
  name: '梁杰财纽约地铁遇害案',
  width: 1080,
  height: 1920,
  fps,
  total,
  background: ink,
  shots: [
    ...chapters.map((chapter, index) => {
      const id = ids[index];
      const title = id === 'incident' ? chapter.title.replace('\n', '') : chapter.title;
      return {
        id,
        label: chapter.label,
        from: chapter.start,
        duration: index === chapters.length - 1 ? chapter.duration - creditsDuration : chapter.duration,
        component: components[index],
        props: editableTitles.has(id) ? {title} : {},
        schema: editableTitles.has(id) ? [{type: 'textarea' as const, key: 'title', label: '标题'}] : [],
      };
    }),
    {id: 'credits', label: '信源与素材', from: total - creditsDuration, duration: creditsDuration, component: Credits},
  ],
  captions: subtitles.map(({from, duration, text, light}) => ({
    id: `subtitle-${from}`,
    label: text,
    from,
    duration,
    component: Subtitle,
    props: {text, light},
    schema: [{type: 'textarea' as const, key: 'text', label: '字幕'}],
  })),
  sfx: [{label: '普通话旁白', from: 0, duration: total, src: narrationAsset, volume: 1}],
  bgm: [{label: '背景音乐', from: 0, duration: total, src: musicAsset, volume: 1}],
  original: Story,
};
