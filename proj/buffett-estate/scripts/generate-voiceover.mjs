import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TMP_DIR = path.join(ROOT, 'tmp-tts');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = path.join(ROOT, 'src/data');

const FPS = 30;
const TRANSITION_FRAMES = 12; // 0.4s crisp editorial cut/wipe
const VOICE = 'zh-CN-YunxiNeural';
const RATE = '+22%';

/**
 * Tight, punchy, fact-checked narration script for Warren Buffett's Estate Distribution.
 * Every claim, figure, date, and quote is backed by primary sources in ../SOURCES.md.
 */
const SCENES = [
  {
    id: 'intro',
    leadPauseSec: 0.22,
    tailPauseSec: 0.3,
    lines: [
      {
        spoken: '二零二六年十二月一日，九十六岁的巴菲特平静辞世。',
        subtitle: '2026 年 12 月 1 日，96 岁的巴菲特平静辞世',
      },
      {
        spoken: '据福布斯估算，他留下约一千五百七十五亿美元净资产。',
        subtitle: '据福布斯估算，他留下约 1575 亿美元净资产',
      },
      {
        spoken: '超一万亿人民币的巨额遗产，究竟怎么分？',
        subtitle: '超 1 万亿人民币的巨额遗产，究竟怎么分？',
      },
    ],
  },
  {
    id: 'split',
    leadPauseSec: 0.2,
    tailPauseSec: 0.32,
    lines: [
      {
        spoken: '公开信早已写明：百分之九十九点五归慈善，仅约百分之零点五留给子女。',
        subtitle: '公开信早已写明：99.5% 归慈善，仅约 0.5% 留给子女',
      },
      {
        spoken: '早在一九八六年《财富》专访中，他就明确反对建立世袭王朝：',
        subtitle: '早在 1986 年《财富》专访中，他就明确反对世袭王朝：',
      },
      {
        spoken: '留给孩子的钱，够他们做想做的事，但不足以让他们无所事事。',
        subtitle: '「够他们做想做的事，却不足以让他们无所事事。」',
      },
    ],
  },
  {
    id: 'gatesPivot',
    leadPauseSec: 0.2,
    tailPauseSec: 0.32,
    lines: [
      {
        spoken: '很多人以为大头还会捐给盖茨基金会，但事实并非如此。',
        subtitle: '很多人以为大头还会给盖茨基金会——事实并非如此',
      },
      {
        spoken: '他生前已捐超七百二十亿美元，其中约四百七十九亿给了盖茨基金会。',
        subtitle: '生前已捐超 720 亿美元，其中约 479 亿给了盖茨基金会',
      },
      {
        spoken: '但二零二四年他向《华尔街日报》确认：去世后，盖茨基金会一分不拿。',
        subtitle: '但 2024 年《华尔街日报》专访确认：身后盖茨基金会拿 $0',
      },
    ],
  },
  {
    id: 'foundations',
    leadPauseSec: 0.22,
    tailPauseSec: 0.34,
    lines: [
      {
        spoken: '剩余伯克希尔股票注入慈善信托，由三子女苏西、霍华德、彼得共同受托。',
        subtitle: '剩余股票注入慈善信托，由三子女共同受托、非私有继承',
      },
      {
        spoken: '资产将定向流向四家家族基金会：',
        subtitle: '资产定向流向四大家族基金会：',
      },
      {
        spoken:
          '苏珊·汤普森基金会、舍伍德基金会、霍华德基金会与 NoVo 基金会，覆盖助学、教育、粮食安全与女性发展。',
        subtitle: '覆盖医疗助学、儿童教育、粮食安全与女性社区四大方向',
      },
    ],
  },
  {
    id: 'rules',
    leadPauseSec: 0.22,
    tailPauseSec: 0.36,
    lines: [
      {
        spoken: '为防内耗与机构僵化，遗嘱立下三条铁律：',
        subtitle: '为防内耗与僵化，巴菲特立下「三条铁律」：',
      },
      {
        spoken: '第一，三子女必须全票一致同意才能拨款，挡住外界游说。',
        subtitle: '铁律一：三子女必须 3/3 全票同意方可拨款',
      },
      {
        spoken: '第二，锁定二零三四年十二月三十一日前全部捐完，绝不永续囤积。',
        subtitle: '铁律二：2034 年 12 月 31 日前限时散尽清零',
      },
      {
        spoken: '第三，生前向子女公开遗嘱，并预设三名年轻候补受托人兜底。',
        subtitle: '铁律三：生前透明公开遗嘱 + 预设三名候补受托人',
      },
    ],
  },
  {
    id: 'outro',
    leadPauseSec: 0.2,
    tailPauseSec: 0.55,
    lines: [
      {
        spoken: '生前已捐超七百二十亿美元，身后百分之九十九点五限期归还社会。',
        subtitle: '生前已捐 $72B+，身后 99.5% 于 2034 年前归还社会',
      },
      {
        spoken:
          '正如接任 CEO 阿贝尔悼词所说：他是史上最伟大的投资者，更是终生学习与传授的智者。',
        subtitle: '阿贝尔悼词：史上最伟大的投资者，更是终生传授的智者',
      },
      {
        spoken: '没有世袭王朝，只留下一份教科书级的信任蓝图。',
        subtitle: '1930—2026：没有世袭王朝，只留下教科书级的信任蓝图',
      },
    ],
  },
];

const GAP_BETWEEN_LINES_SEC = 0.12;

// Clean tmp-tts before synthesizing so edited lines always re-synthesize cleanly
fs.rmSync(TMP_DIR, { recursive: true, force: true });
fs.mkdirSync(TMP_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

function probeDurationSec(filePath) {
  const out = execFileSync(
    'ffprobe',
    [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'default=noprint_wrappers=1:nokey=1',
      filePath,
    ],
    { encoding: 'utf8' },
  ).trim();
  return parseFloat(out);
}

function synthesizeLine(text, outMp3) {
  const rawMp3 = outMp3.replace(/\.mp3$/, '.raw.mp3');
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      execFileSync(
        'uvx',
        [
          '--from',
          'edge-tts',
          'edge-tts',
          '--voice',
          VOICE,
          '--rate',
          RATE,
          '--text',
          text,
          '--write-media',
          rawMp3,
        ],
        { stdio: 'pipe' },
      );
      lastErr = null;
      break;
    } catch (err) {
      lastErr = err;
      console.warn(`  Retry ${attempt}/4 for TTS...`);
      const endWait = Date.now() + 1200 * attempt;
      while (Date.now() < endWait) {
        // brief backoff
      }
    }
  }
  if (lastErr) throw lastErr;
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      rawMp3,
      '-af',
      'silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-45dB,areverse',
      '-ar',
      '44100',
      '-ac',
      '1',
      '-b:a',
      '192k',
      outMp3,
    ],
    { stdio: 'pipe' },
  );
  fs.unlinkSync(rawMp3);
  return probeDurationSec(outMp3);
}

const sceneDurations = {};
const captions = [];
const audioParts = [];
let globalCursorSec = 0;

let lineCounter = 0;
for (let sIdx = 0; sIdx < SCENES.length; sIdx++) {
  const scene = SCENES[sIdx];
  const sceneStartSec =
    sIdx === 0 ? 0 : globalCursorSec - TRANSITION_FRAMES / FPS;

  let localSec = scene.leadPauseSec;
  for (let lIdx = 0; lIdx < scene.lines.length; lIdx++) {
    const line = scene.lines[lIdx];
    lineCounter++;
    const clipFile = path.join(
      TMP_DIR,
      `line_${String(lineCounter).padStart(2, '0')}.mp3`,
    );
    console.log(`[TTS ${lineCounter}] (${scene.id}) ${line.subtitle}`);
    const durSec = synthesizeLine(line.spoken, clipFile);

    const absStartSec = sceneStartSec + localSec;
    const absEndSec = absStartSec + durSec;

    audioParts.push({ file: clipFile, startSec: absStartSec });
    captions.push({
      text: line.subtitle,
      startMs: Math.round(absStartSec * 1000),
      endMs: Math.round(absEndSec * 1000),
      timestampMs: Math.round(((absStartSec + absEndSec) / 2) * 1000),
      confidence: 1,
      scene: scene.id,
    });

    localSec += durSec;
    if (lIdx < scene.lines.length - 1) {
      localSec += GAP_BETWEEN_LINES_SEC;
    }
  }

  localSec += scene.tailPauseSec;
  const durationFrames = Math.ceil(localSec * FPS);
  sceneDurations[scene.id] = durationFrames;
  globalCursorSec = sceneStartSec + durationFrames / FPS;
}

const totalDurationFrames = Math.round(globalCursorSec * FPS);
const totalDurationSec = totalDurationFrames / FPS;

const ffmpegInputs = [];
const filterParts = [];
const mixLabels = [];

for (let i = 0; i < audioParts.length; i++) {
  ffmpegInputs.push('-i', audioParts[i].file);
  const delayMs = Math.round(audioParts[i].startSec * 1000);
  filterParts.push(
    `[${i}:a]adelay=${delayMs}|${delayMs},aresample=44100[a${i}]`,
  );
  mixLabels.push(`[a${i}]`);
}

const filterComplex =
  filterParts.join(';') +
  `;${mixLabels.join('')}amix=inputs=${audioParts.length}:duration=longest:normalize=0,apad=whole_dur=${totalDurationSec.toFixed(3)}[out]`;

const voiceWavTmp = path.join(TMP_DIR, 'voiceover_mix.wav');
const voiceOutPath = path.join(PUBLIC_DIR, 'buffett-voiceover.mp3');
execFileSync(
  'ffmpeg',
  [
    '-y',
    ...ffmpegInputs,
    '-filter_complex',
    filterComplex,
    '-map',
    '[out]',
    '-ac',
    '2',
    '-ar',
    '44100',
    '-c:a',
    'pcm_s16le',
    voiceWavTmp,
  ],
  { stdio: 'pipe' },
);
execFileSync(
  'ffmpeg',
  ['-y', '-i', voiceWavTmp, '-ac', '2', '-ar', '44100', '-b:a', '192k', voiceOutPath],
  { stdio: 'pipe' },
);

const narrationJson = {
  fps: FPS,
  transitionFrames: TRANSITION_FRAMES,
  sceneDurations,
  totalDurationFrames,
  totalDurationSec: Number(totalDurationSec.toFixed(3)),
  voice: VOICE,
  rate: RATE,
  captions,
};

const jsonPath = path.join(DATA_DIR, 'narration.json');
fs.writeFileSync(jsonPath, JSON.stringify(narrationJson, null, 2));

fs.rmSync(TMP_DIR, { recursive: true, force: true });

console.log('\nDone!');
console.log('Scene durations (frames):', sceneDurations);
console.log(
  `Total duration: ${totalDurationSec.toFixed(2)}s (${totalDurationFrames} frames)`,
);
