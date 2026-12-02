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
const TRANSITION_FRAMES = 15; // 0.5s smooth crossfade
const VOICE = 'zh-CN-YunxiNeural';
const RATE = '+8%';

const SCENES = [
  {
    id: 'intro',
    leadPauseSec: 0.45,
    tailPauseSec: 0.55,
    lines: [
      {
        spoken: '困扰人类一百六十七年、悬赏一百万美元的黎曼猜想——在二零二六年十一月，终于被证明了！',
        subtitle: '困扰人类 167 年的黎曼猜想——在 2026 年 11 月，终于被证明了！',
      },
      {
        spoken: '数学家阿尔珀格携手人工智能模型 Claude，提交了通过计算机严密验证的形式化证明。',
        subtitle: '数学家 Levent Alpöge 携手 AI 模型 Claude，提交了机器严密验证的形式化证明',
      },
      {
        spoken: '在揭晓他们如何攻克它之前，先一起看懂：黎曼猜想究竟在问什么？',
        subtitle: '在揭晓证明过程与原理之前，先看懂：黎曼猜想究竟在问什么？',
      },
    ],
  },
  {
    id: 'primes',
    leadPauseSec: 0.4,
    tailPauseSec: 0.55,
    lines: [
      {
        spoken: '素数是只能被一和自己整除的数，比如二、三、五、七、十一。',
        subtitle: '素数是只能被 1 和自己整除的数，比如 2、3、5、7、11',
      },
      {
        spoken: '每个自然数都像搭积木一样，是由素数相乘唯一拼出来的。',
        subtitle: '每个自然数都像搭积木一样，是由素数相乘唯一拼出来的',
      },
      {
        spoken: '但奇怪的是，素数出现的位置忽远忽近，看起来就像随机撒豆子。',
        subtitle: '但素数出现的位置忽远忽近，看起来就像随机撒豆子',
      },
    ],
  },
  {
    id: 'buildMap',
    leadPauseSec: 0.45,
    tailPauseSec: 0.7,
    lines: [
      {
        spoken: '怎么把杂乱的素数，变成一张有规律的二维地图？黎曼想了个绝妙办法。',
        subtitle: '怎么把杂乱的素数，变成一张二维地图？黎曼想了个绝妙办法',
      },
      {
        spoken: '既然每个自然数都由素数拼成，就把一、二、三、四全部变成一根根箭头，打包进同一套规则。',
        subtitle: '既然每个自然数都由素数拼成，就把 1、2、3、4 全部变成箭头，打包进同一规则',
      },
      {
        spoken: '每根箭头怎么造？数字越大，箭头越短；把它们首尾相连，就能算出落脚点。',
        subtitle: '每根箭头怎么造？数字越大箭头越短；首尾相连，就能算出最终落脚点',
      },
      {
        spoken: '在地图上任选一个点：横坐标越大，箭头缩得越短；纵坐标越大，每根箭头转得越弯，直线就卷成了螺旋。',
        subtitle: '地图任选一点：横坐标越大缩得越短；纵坐标越大转得越弯，直线卷成螺旋',
      },
      {
        spoken: '连完后，终点离起点有多远，就把这个距离涂成地图这个位置的亮度。',
        subtitle: '连完后，终点离起点有多远，就把这个「距离」涂成该坐标的亮度',
      },
      {
        spoken: '把每个坐标都算一遍，整张二维地图就画好了——箭头刚好抵消、绕回起点之处，就是零点！',
        subtitle: '每个坐标算一遍就画出了二维地图——箭头抵消绕回起点之处，就是「零点」！',
      },
    ],
  },
  {
    id: 'map',
    leadPauseSec: 0.4,
    tailPauseSec: 0.7,
    lines: [
      {
        spoken: '把刚才那张地图的零到一神秘地带放大，奇迹出现了。',
        subtitle: '把刚才那张地图的 0 到 1 神秘地带放大，奇迹出现了',
      },
      {
        spoken: '沿着零点五中轴线往上扫，右边是箭头终点的运动轨迹——每穿过中心零一次，地图就亮起一颗零点。',
        subtitle: '沿 0.5 中轴线往上扫，右边是箭头终点的轨迹——每穿过中心 0，就亮起一颗零点',
      },
      {
        spoken: '黎曼大胆猜测：所有神秘零点，全都整齐地排在零点五这条金色中轴线上，一个也不会跑偏！',
        subtitle: '黎曼大胆猜测：所有神秘零点，全排在 0.5 这条金色中轴线上，一个不偏！',
      },
    ],
  },
  {
    id: 'music',
    leadPauseSec: 0.4,
    tailPauseSec: 0.75,
    lines: [
      {
        spoken: '为什么要找这些零点？先看这条蓝色阶梯，每遇到一个素数，它就往上跳一级。',
        subtitle: '为什么要找这些零点？看蓝色阶梯：每遇到一个素数，它就往上跳一级',
      },
      {
        spoken: '紫色虚线只是平滑的大致趋势，虽然走向接近，却画不出一个个陡峭台阶。',
        subtitle: '紫色虚线只是平滑的大致趋势，走向接近，却画不出陡峭的台阶起伏',
      },
      {
        spoken: '通过数学反演，地图上每个零点都会吐出一条修正波浪：纵坐标越高，波浪越密；横坐标越大，波浪越高。',
        subtitle: '通过数学反演，每个零点都对应修正波浪：纵坐标越高波越密，横坐标越大波越高',
      },
      {
        spoken: '所以零点全排在零点五金线上，就意味着所有波浪的起伏都被锁在最小范围，不会冒出失控巨浪。',
        subtitle: '零点全排在 0.5 金线上，意味着所有波浪振幅都被锁到最小，不会冒出失控巨浪',
      },
      {
        spoken: '把这些波浪一层层叠到趋势线上，多出的被压平、缺少的被补齐，绿色曲线竟精准贴合了每一个素数台阶！',
        subtitle: '把波浪逐层叠到趋势线上：多出压平、缺少补齐，曲线竟精准贴合每个素数台阶！',
      },
    ],
  },
  {
    id: 'proved',
    leadPauseSec: 0.45,
    tailPauseSec: 0.7,
    lines: [
      {
        spoken: '一百六十多年过去，转折终于到来。二零二六年十一月二十日，Anthropic 数学家阿尔珀格宣布：他与 Claude 合作，证明了黎曼猜想以及更强的广义黎曼猜想。',
        subtitle: '2026 年 11 月 20 日，Levent Alpöge 携手 Claude 宣布证明黎曼猜想（及广义黎曼猜想）',
      },
      {
        spoken: '消息震动了全球数学界，维基百科的词条定义也迅速改写——曾经的“黎曼猜想”，已经变成了一条定理。',
        subtitle: '全球数学界震动，维基百科词条已将“黎曼猜想”改写为“定理”',
      },
      {
        spoken: '与传统论文不同，这次提交的是一套包含十七万个文件、高达一千七百万行代码的 Lean 形式化证明库；五天后，团队又将其大幅精简到七点六万行。',
        subtitle: '证明以 1700 万行 Lean 形式化代码发布，5 天后已被团队精简至 7.6 万行',
      },
      {
        spoken: '十一月二十一日，Lean 官方组织与 Mathlib 社区发表联合声明：所有严苛标准全部满足，他们对证明的正确性充满信心。',
        subtitle: '11 月 21 日，Lean FRO 与 Mathlib 社区联合认证：命题与证明完全正确',
      },
      {
        spoken: '麻省理工等机构的学者用多个独立验证内核逐行复核，结果显示零错误编译通过，且只用到了数学最底层的三条标准公理！',
        subtitle: 'MIT 等多方独立内核复核零错误通过，仅依赖三条最基础的数学标准公理',
      },
    ],
  },
  {
    id: 'proofMethod',
    leadPauseSec: 0.45,
    tailPauseSec: 0.75,
    lines: [
      {
        spoken: '那他们到底是怎么证明的？别被吓到，核心其实就四招大白话！第一招叫“反着查”：与其大海捞针去查无穷多个零点，不如回头盯住素数自己的波动。',
        subtitle: '核心其实就四招！第一招「反着查」：不逐个追无穷零点，改盯素数的波动',
      },
      {
        spoken: '前面说过，零点一旦跑偏就会掀起失控巨浪。所以只要证明素数的波动永远不超过“安全水位”，零点五金线外面就绝不可能藏着任何零点！',
        subtitle: '只要证明素数波动永不冲破「安全水位」，0.5 金线外就绝不可能藏着零点！',
      },
      {
        spoken: '第二招叫“造放大镜”：想抓住极微小的破绽，以前在曲线世界里可以靠切片求导把它放大；但整数就像一块块硬砖头，根本切不动。',
        subtitle: '第二招「造放大镜」：曲线世界可以切片求导放大破绽，但整数像硬砖头切不动',
      },
      {
        spoken: '阿尔珀格和 Claude 另辟蹊径，造出了一串“接力放大镜”：把素数信息接连传过好多级转换器，每传一级，隐藏的破绽就被硬生生放大一倍！',
        subtitle: '他们造出一串「接力放大镜」：信息每过一级转换器，微小破绽就放大一倍！',
      },
      {
        spoken: '第三招最妙，叫“两头夹击”：放大后中间冒出一个根本算不出来的超级大数。他们干脆不算它——上面压一道天花板，下面垫一块地板，上下一挤，大怪兽直接互相抵消！',
        subtitle: '第三招「两头夹击」：天花板下压、地板上托，算不出的超大未知数直接抵消！',
      },
      {
        spoken: '最后一招叫“找甜点”：放大镜串得越多，抓破绽越狠，但工具本身的损耗也滚雪球变大；Claude 精准停在最划算的黄金步数，一举锁死安全水位，所有零点乖乖归队！',
        subtitle: '第四招「找甜点」：停在最划算的黄金级数，一举锁死水位，所有零点乖乖归队！',
      },
    ],
  },
  {
    id: 'outro',
    leadPauseSec: 0.4,
    tailPauseSec: 0.9,
    lines: [
      {
        spoken: '从一八五九年到二零二六年，困扰人类一百六十七年的黎曼猜想，终于迎来机器确证的历史时刻。',
        subtitle: '1859 — 2026：困扰人类 167 年的黎曼猜想，终于迎来机器确证的历史时刻',
      },
      {
        spoken: '素数的终极秩序已露真容，上千条依赖黎曼猜想的数学定理将随之落地，而数学界也在全力消化、提炼这份证明的深层思想。',
        subtitle: '上千条定理将随之落地，全球数学家也正全力消化与精简其中的深层思想',
      },
      {
        spoken: '人类直觉引导方向，AI 深度攻坚，形式化系统严密把关——数学与科学的新纪元，已经拉开序幕。',
        subtitle: '人类直觉 × AI 攻坚 × 形式化校验：数学与科学的新纪元，已正式开启',
      },
    ],
  },
];

const GAP_BETWEEN_LINES_SEC = 0.22;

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
  if (fs.existsSync(outMp3) && fs.statSync(outMp3).size > 1024) {
    return probeDurationSec(outMp3);
  }
  const rawMp3 = outMp3.replace(/\.mp3$/, '.raw.mp3');
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      execFileSync(
        'uvx',
        [
          '--offline',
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
      'silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse',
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
const voiceOutPath = path.join(PUBLIC_DIR, 'riemann-voiceover.mp3');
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
