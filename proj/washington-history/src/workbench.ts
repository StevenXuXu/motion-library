import {MapScene} from './MapScene';
import {BGM_VOLUME} from './music';
import {AtlasOverlay, HistoryCard, IntroTitle, OutroTitle} from './Overlays';
import {WashingtonHistory} from './WashingtonHistory';
import {FPS, LANDMARKS, NARRATION, SHOTS, TOTAL_FRAMES} from './timeline';

export const WORKBENCH = {
  name: 'Washington · 一座首都的记忆',
  fps: FPS,
  width: 1920,
  height: 1080,
  total: TOTAL_FRAMES,
  background: '#eee9dd',
  shots: [
    {
      id: 'geography',
      label: '真实地理 / 3D 地标 / 连续相机',
      from: 0,
      duration: TOTAL_FRAMES,
      component: MapScene,
    },
  ],
  captions: LANDMARKS.map((l, i) => ({
    id: `history-${l.id}`,
    label: `${l.title} · 历史简介`,
    from: l.from + 90,
    duration: l.duration - 90,
    component: HistoryCard,
    props: {
      title: l.title,
      english: l.english,
      year: l.year,
      event: l.event,
      line1: l.facts[0],
      line2: l.facts[1],
      secondary: l.secondary,
      source: l.source,
      number: `0${i + 1}`,
      duration: l.duration - 90,
    },
    durationProp: 'duration',
    schema: [
      {type: 'text', key: 'title', label: '建筑名称', default: l.title},
      {type: 'text', key: 'year', label: '关键年份', default: l.year},
      {
        type: 'textarea',
        key: 'line1',
        label: '历史简介一',
        default: l.facts[0],
      },
      {
        type: 'textarea',
        key: 'line2',
        label: '历史简介二',
        default: l.facts[1],
      },
    ],
  })),
  overlays: [
    {
      id: 'intro',
      label: '开场标题',
      ...SHOTS.intro,
      component: IntroTitle,
      props: {title: '一座首都的记忆', duration: SHOTS.intro.duration},
      durationProp: 'duration',
      schema: [
        {
          type: 'text',
          key: 'title',
          label: '开场文案',
          default: '一座首都的记忆',
        },
      ],
    },
    {
      id: 'outro',
      label: '收尾标题',
      ...SHOTS.outro,
      component: OutroTitle,
      props: {title: '历史，仍在这里回响。', duration: SHOTS.outro.duration},
      durationProp: 'duration',
      schema: [
        {
          type: 'text',
          key: 'title',
          label: '收尾文案',
          default: '历史，仍在这里回响。',
        },
      ],
    },
    {
      id: 'atlas',
      label: '地图标识 / 地标导航',
      from: 0,
      duration: TOTAL_FRAMES,
      component: AtlasOverlay,
    },
  ],
  bgm: [
    {
      from: 0,
      duration: TOTAL_FRAMES,
      src: 'audio/bgm.m4a',
      volume: BGM_VOLUME,
    },
  ],
  sfx: NARRATION.map((n) => ({
    from: n.from,
    duration: n.duration,
    src: `audio/${n.id}.m4a`,
    volume: 0.92,
  })),
  order: ['overlays', 'captions'],
  original: WashingtonHistory,
};
