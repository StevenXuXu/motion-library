# Motion Library (`@vibe-motion/motion-library`)

基于 **npm workspaces** 组织的 [Remotion](https://www.remotion.dev/) 动效资产库与视频生成项目 Monorepo：

- **最外层根目录**：统一管理共享依赖（`remotion`、`@remotion/cli`、`@remotion/transitions`、`react`、`react-dom`、`typescript` 等）、共享 TypeScript 基础配置（`tsconfig.base.json`）以及通用 Remotion Agent Skills（`.agents/skills/`）。所有子项目共享根目录的 `node_modules`，无需重复安装体积庞大的 Remotion 与浏览器渲染二进制。
- **`src/`（公共动效库）**：沉淀可跨题材复用的 Remotion 动效组件，按**设计令牌 → 舞台框架 → 通用信息原子 → 科学数据可视化 → 时间轴工具**五层职责组织，避免业务文案与动效代码耦合。
- **`proj/`（视频项目区）**：存放具体的 Remotion 视频生成项目，每个子目录是一个独立的 workspace 包，可直接复用根目录依赖与 `@vibe-motion/motion-library` 动效组件。

---

## 目录结构与职责边界

```text
motion-library/
├── package.json                      # Workspace 根配置、共享核心依赖与快捷脚本
├── package-lock.json                 # 全仓统一锁文件
├── tsconfig.base.json                # 全仓共享 TS 配置及 @vibe-motion/motion-library 路径映射
├── tsconfig.json                     # 公共动效库 TS 配置
├── remotion.shared.ts                # 共享浏览器、按项目分隔的根目录编译缓存与公共库别名
├── scripts/ensure-browser.mjs        # 自动安装/定位根目录的 Remotion 渲染浏览器
├── scripts/tts/                      # Node.js 共享 TTS 模块、命令行入口与测试
├── .env.tts.example                  # 可提交的 TTS 配置模板
├── .env.tts                          # [Git 忽略] 本机 TTS 密钥与默认参数
├── .gitignore                        # 忽略 node_modules、.agents/、各项目构建/渲染/音频资源目录
├── .agents/skills/                   # [Git 忽略] 通用 Remotion Agent Skills（本地环境目录，清单见 skills-lock.json）
├── skills-lock.json                  # Remotion Agent Skills 锁文件（用于恢复 .agents/skills/）
├── README.md
├── src/                              # 【公共动效资产库】@vibe-motion/motion-library
│   ├── index.ts                      # 统一导出入口
│   ├── tokens/                       # 【第 1 层：设计令牌与物理曲线】纯常量，无 React/DOM 依赖
│   │   ├── theme.ts                  #   暗色科普主题色板 DARK_SCIENCE_PALETTE、字体栈 MOTION_FONTS
│   │   ├── springs.ts                #   标准化弹簧预设 SPRING_PRESETS (smooth / snappy / gentle / bouncy)
│   │   └── index.ts
│   ├── layout/                       # 【第 2 层：舞台与全局框架】场景级背景、章节角标、字幕层
│   │   ├── DriftingGridStage.tsx     #   漂移坐标网格背景舞台 + 章节胶囊 + 底部全局进度条
│   │   ├── SubtitleOverlay.tsx       #   音画帧同步字幕条 + 底部阅读进度细线
│   │   └── index.ts
│   ├── primitives/                   # 【第 3 层：通用信息动效原子】跨题材可复用的 UI 动效组件
│   │   ├── ScrollingTokenRibbon.tsx  #   边缘渐隐的横向滚动标签带（数列、关键词、时间轴）
│   │   ├── CountUpMetricCard.tsx     #   弹簧入场 + 数字滚动增长指标卡（KPI / 结论总结）
│   │   ├── StaggeredGridHighlight.tsx#   交错弹入 + 条件筛选高亮网格（筛法、矩阵、特性对比）
│   │   ├── TokenEquationRow.tsx      #   积木式逐块弹入拼装等式行（因式分解、架构组合）
│   │   ├── AnimatedBarChart.tsx      #   交错弹起竖向柱状图（分布、间距、对比）
│   │   └── index.ts
│   ├── dataviz/                      # 【第 4 层：数理与科学可视化动效】面向数学/物理/算法的高级动效
│   │   ├── VectorChainCanvas.tsx     #   2D 首尾相连旋转矢量链 + 径向距离环 + 距离标尺 + 归零脉冲
│   │   ├── AngleCompassCard.tsx      #   实时长度进度条 + 旋转指南针角度参数卡
│   │   ├── CoordinateHeatmap2D.tsx   #   2D 坐标平面 + 扫描式标量场热力图 + 十字探针 + 采样标注
│   │   ├── ParametricTrajectoryPlot.tsx # 2D 渐变参数轨迹绘制 + 靶心命中闪光与徽章反馈
│   │   ├── StepCurveSuperpositionChart.tsx # 目标阶梯/曲线 + 平滑基线 + 动态收缩误差阴影 + 叠加逼近曲线
│   │   ├── WaveOscilloscope.tsx      #   带防重叠极性标注区的实时正负波形示波器
│   │   ├── HarmonicSpectrumBars.tsx  #   多通道呼吸共振频谱柱状阵列
│   │   └── index.ts
│   └── utils/                        # 【第 5 层：音画与时间轴工具】纯函数辅助库
│       ├── narrationTiming.ts        #   根据 narration.json 计算各幕全局起点与逐句本地帧区间
│       └── index.ts
└── proj/                             # 【视频生成项目目录】（npm workspaces: proj/*）
    └── study-math/                   # 示例项目：黎曼猜想数学科普视频
        ├── package.json              #   仅声明项目脚本与（可选）专属依赖，复用根目录公共依赖
        ├── tsconfig.json             #   继承 ../../tsconfig.base.json
        ├── remotion.config.ts        #   调用根目录 configureVideoProject，共享浏览器与缓存配置
        ├── public/                   #   [Git 忽略] 配音与背景音等静态音频目录（由 scripts/ 脚本生成）
        ├── scripts/                  #   TTS 配音与同步环境音生成脚本
        ├── src/                      #   视频场景、组合入口与旁白时间轴数据
        └── out/                      #   [Git 忽略] 渲染输出的视频与预览帧
```

### Git 忽略目录与本地产物约定（供开发者与 Agent 参考）

为避免仓库膨胀，以下目录已在 `.gitignore` 中排除，**不会提交到 Git**，但在本地开发、预览或渲染时可能存在或需要按需生成：

| 目录 / 路径 | 用途说明 | 如何在新环境中恢复 / 生成 |
| --- | --- | --- |
| `node_modules/` | 全仓共享 npm 依赖（Remotion / React / TS 等） | 在仓库根目录执行 `npm install` |
| `node_modules/.remotion/` | 全仓共享的渲染浏览器 | 首次加载视频项目配置时自动下载；也可在根目录执行 `npm run browser:ensure` |
| `node_modules/.cache/webpack/<project>/` | 按项目分隔的编译缓存，保留 Remotion 的环境、版本和配置哈希隔离 | 构建或启动 Studio 时自动生成 |
| `.agents/` | 本地 Remotion Agent Skills 目录（`.agents/skills/`） | 参照根目录 `skills-lock.json` 通过 Remotion skills CLI 安装恢复 |
| `.env.tts` | 本机 TTS API Key、模型、音色及接口配置 | 复制 `.env.tts.example` 并填写所用供应商的密钥 |
| `proj/*/public/`、`proj/*/audio/` | 各视频项目的配音、背景音等大体积音频资源目录 | 运行对应项目 `scripts/` 下的音频生成脚本（如 `generate-voiceover.mjs`、`generate-audio.mjs`） |
| `proj/*/assets/`、`proj/*/src/assets/` | 各视频项目的插图、照片等大体积图片素材目录 | 按项目素材清单在本地准备对应图片文件 |
| `proj/*/tmp-tts/` | 语音合成过程中的临时切片目录 | 脚本运行期间自动创建并在结束后清理 |
| `proj/*/out/`、`proj/*/build/` | Remotion 渲染产出的 MP4/PNG 及 Webpack 打包产物 | 运行对应项目的 `render` / `preview` / `build` 脚本生成 |

> **给其他 Agent 的协作提示**：
> - 阅读项目代码时，核心逻辑位于根目录 `src/`（公共动效库）与 `proj/<project>/src/`（具体视频场景）；若发现 `proj/<project>/public/` 不存在或缺少音频文件，请先检查 `proj/<project>/scripts/` 下的音频生成脚本。
> - 安装公共依赖、添加新项目依赖或执行全局类型检查时，统一在仓库根目录操作，不要在子项目内单独维护 `node_modules/`。

> **后续扩展约定**：随着更多视频项目沉淀，可在 `src/` 下按需新增同级职责目录：
> - `src/transitions/`：自定义转场特效（如缩放穿越、网格溶解）
> - `src/audio/`：程序化音效/和弦/提示音合成工具
> - `src/templates/`：完整可配置的开场/结尾场景模板

---

## 快速开始与常用命令

所有依赖管理均在**仓库根目录**执行：

```bash
# 1. 安装/同步全部共享依赖与 workspace 链接（首次拉取或新增项目后执行）
npm install

# 2. 校验公共动效库与所有 proj/* 项目的 TypeScript 类型
npm run typecheck

# 仅校验公共动效库
npm run typecheck:lib
```

### 运行视频项目（以 `study-math` 为例）

```bash
# 启动 Remotion Studio 实时预览
npm run dev:study-math
# 等价于: npm run dev -w study-math

# 打包校验
npm run build:study-math

# 渲染完整 MP4 视频（输出至 proj/study-math/out/riemann-hypothesis.mp4）
npm run render:study-math

# 渲染关键帧 PNG 预览
npm run preview -w study-math

# 重新生成配音与同步背景音（需配置 .env.tts，并安装 ffmpeg / ffprobe）
node proj/study-math/scripts/generate-voiceover.mjs
node proj/study-math/scripts/generate-audio.mjs
```

---

## 统一 TTS 模块（Qwen-TTS / ElevenLabs）

项目配音统一使用 `scripts/tts/index.mjs`，包括 `study-math`、`buffett-estate`、`washington-history` 和 `bitcoin-crash`。默认使用 Qwen-TTS，可按次切换到 ElevenLabs。两者都输出 WAV，供现有的音频后处理和字幕时长计算使用。

需要 **Node.js 22+**。模块使用内置 `fetch` 和环境变量解析，无额外 SDK 依赖；它仅供 Node.js 生成脚本使用，不要在 Remotion/React 浏览器组件或 `src/index.ts` 中导入，以免把服务端配置带入前端。

### 配置

在根目录创建本机配置（文件已存在时直接编辑，避免覆盖）：

```bash
cp -n .env.tts.example .env.tts
```

在已被 Git 忽略的 `.env.tts` 中填写所用供应商的 API Key。已有配置可以直接追加 ElevenLabs 配置项。

| 变量 | 默认值 / 用途 |
| --- | --- |
| `TTS_PROVIDER` | `qwen-tts`，可设为 `elevenlabs` |
| `DASHSCOPE_API_KEY` | 使用 Qwen-TTS 时必填，阿里云百炼 API Key |
| `QWEN_TTS_ENDPOINT` | 北京地域的完整 HTTP API URL，见模板；其他地域须替换为匹配的地址与 Key |
| `QWEN_TTS_MODEL` | `qwen3-tts-flash` |
| `QWEN_TTS_VOICE` | `Cherry` |
| `QWEN_TTS_LANGUAGE` | `Chinese`，也支持 `English`、`Auto` 等官方语种值 |
| `QWEN_TTS_TIMEOUT_MS` | `120000`，每次合成/音频下载请求的超时毫秒数 |
| `ELEVENLABS_API_KEY` | 使用 ElevenLabs 时必填，密钥需有 Text to Speech 权限 |
| `ELEVENLABS_VOICE_ID` | ElevenLabs 音色 ID，可通过 `--voice` 或调用参数按次指定 |
| `ELEVENLABS_TTS_MODEL` | `eleven_multilingual_v2`，自动识别语种 |
| `ELEVENLABS_TTS_TIMEOUT_MS` | `120000`，包括接收完整音频在内的请求超时毫秒数 |

模块从仓库根目录加载 `.env.tts`，同名进程环境变量优先。CLI 的 `--provider` 和 `createTtsClient({provider})` 优先于 `TTS_PROVIDER`。密钥和接口说明见 [百炼 API Key 文档](https://help.aliyun.com/zh/model-studio/get-api-key)、[Qwen-TTS HTTP API](https://help.aliyun.com/zh/model-studio/qwen-tts-api)、[ElevenLabs API 身份验证](https://elevenlabs.io/docs/zh/api-reference/authentication)和 [ElevenLabs 创建语音](https://elevenlabs.io/docs/zh/api-reference/text-to-speech/convert)。

### 命令行生成

```bash
# 输出到项目已忽略的 public/ 目录
npm run tts -- --text "你好，欢迎观看本期视频。" --out proj/study-math/public/demo.wav

# 读取 UTF-8 文本文件；可按次覆盖音色、语种
npm run tts -- --text-file narration.txt --out proj/study-math/public/demo.wav --voice Cherry --language Chinese

# 使用 ElevenLabs 生成 WAV，音色取自 ELEVENLABS_VOICE_ID
npm run tts -- --provider elevenlabs --text "你好，欢迎观看本期视频。" --out proj/study-math/public/elevenlabs-demo.wav

# 重建现有项目配音（同时按新音频时长更新 narration.json 的字幕与时间轴）
npm run generate:voiceover -w study-math
npm run generate:voiceover -w buffett-estate
npm run prepare:audio -w washington-history

# 仅本次项目配音启用 ElevenLabs
TTS_PROVIDER=elevenlabs npm run generate:voiceover -w study-math

# 离线测试：本地 HTTP 模拟服务，不需要真实密钥，也不消耗额度
npm run test:tts
```

### 新项目复用

在 `proj/<project>/scripts/` 下使用：

```js
import {createTtsClient} from '../../../scripts/tts/index.mjs';
import {fileURLToPath} from 'node:url';

const tts = createTtsClient();
await tts.synthesizeToFile('本段旁白。', fileURLToPath(new URL('../public/narration.wav', import.meta.url)));

// 需要自行处理音频时：返回 Buffer 及 requestId、audioId、usage 等元数据
const {audio, requestId} = await tts.synthesize('下一段旁白。', {voice: 'Cherry', language: 'Chinese'});

const elevenlabs = createTtsClient({provider: 'elevenlabs'});
const sample = await elevenlabs.synthesize('这是 ElevenLabs 生成的旁白。');
```

Qwen-TTS 每次输入最多 **600 字符**，模块会立即从临时 URL 下载 WAV。ElevenLabs 直接返回 `wav_24000` 音频，字符上限取决于模型。使用支持强制指定语种的 ElevenLabs 模型时，可通过 `--language zh` 或 `synthesize(text, {language: 'zh'})` 指定语种。默认的 `eleven_multilingual_v2` 自动识别语种。更换音色时传入 Voice ID。模型和语种支持见 [ElevenLabs 模型文档](https://elevenlabs.io/docs/zh/overview/models)。

两个供应商都在完整写入 WAV 后才替换目标文件。需要 MP3 或调整语速时在项目脚本中用 ffmpeg 后处理。现有脚本按新音频的实际时长计算字幕。重新生成配音后应同步重建背景音并重新渲染视频。

缺少密钥或配置无效时会在请求前报错；网络、HTTP 和业务错误会中止生成。模块不自动重试付费合成请求，失败后请检查配置/额度再手动重跑。

---

## 已收录视频项目 (`proj/`)

| 项目目录 | 包名 | 简介 | 主 Composition |
| --- | --- | --- | --- |
| `proj/study-math` | `study-math` | 黎曼猜想（The Riemann Hypothesis）6 幕数学科普动效视频（含配音字幕与同步环境音） | `RiemannHypothesis` |
| `proj/buffett-estate` | `buffett-estate` | 沃伦·巴菲特遗产分配深度解析 6 幕黑白半调版画风动效视频（含 16:9 横屏版与 9:16 手机竖屏版、权威信源清单、配音字幕与同步配乐） | `BuffettEstate` / `BuffettEstateMobile` |
| `proj/washington-history` | `washington-history` | 华盛顿特区历史地图巡游：真实地理底图、四座 3D 地标、中文历史简介与配音，64 秒 | `WashingtonHistory` |
| `proj/addiction-ds1214` | `addiction-ds1214` | 手机成瘾主题 58.5 秒彩色扁平插画动效短片（通知堆叠、马桶/桌面刷屏、UFO 光束、万花筒、图标拼贴、丝带旋涡、线条结尾），含配乐与胶片颗粒 | `Addiction` |

---

## 在 `proj/` 中新建视频项目

新建项目只需复用根目录的共享依赖，无需重新安装 `remotion` / `react` / `typescript`：

### 1. 创建项目骨架

在 `proj/<my-video>/` 下创建以下最小配置：

**`proj/<my-video>/package.json`**（仅需声明脚本；如项目有专属三方库再补到 `dependencies` 中并在根目录执行 `npm install`）：

```json
{
  "name": "my-video",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "remotion studio",
    "build": "remotion bundle",
    "render": "remotion render Main out/video.mp4",
    "typecheck": "tsc --noEmit"
  }
}
```

**`proj/<my-video>/tsconfig.json`**（继承根目录共享配置，并显式保留 `"jsx": "react-jsx"` 以兼容 Remotion 内置 `esbuild-loader`）：

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx"
  },
  "include": ["src", "remotion.config.ts"]
}
```

**`proj/<my-video>/remotion.config.ts`**（复用浏览器、编译缓存和公共动效库别名）：

```ts
import {configureVideoProject} from '../../remotion.shared';

configureVideoProject();
```

共享配置适用于 `proj/*` 下的视频项目，也支持进入子项目后直接运行 `npx remotion ...`。
浏览器由 Remotion 官方 `ensureBrowser()` 按当前版本和平台自动管理，只下载到根目录
`node_modules/.remotion/`；编译缓存统一放在根目录 `node_modules/.cache/webpack/<project>/`，
不同项目分别缓存。无需在视频子项目中创建或维护 `node_modules`（项目专属依赖出现版本冲突时，npm 仍可能生成嵌套依赖）。
首次使用需联网下载浏览器；可以提前在仓库根目录运行 `npm run browser:ensure`。

### 2. 在代码中直接引用公共动效库

```tsx
import {
  DriftingGridStage,
  SubtitleOverlay,
  CountUpMetricCard,
  WaveOscilloscope,
  DARK_SCIENCE_PALETTE,
  getSceneLineTimings,
} from '@vibe-motion/motion-library';
```

### 3. 注册并启动新项目

在仓库根目录执行一次 `npm install`（用于建立 workspace 链接，可离线快速完成），随后即可通过 `-w` 运行：

```bash
npm install --offline
npm run dev -w my-video
npm run typecheck
```

---

## 组件复用速查（当前已入库：14 个组件 + 2 组预设 + 1 组工具）

| 分类 | 组件 / 模块 | 典型复用场景 | 来源项目 |
| --- | --- | --- | --- |
| **tokens** | `DARK_SCIENCE_PALETTE`, `MOTION_FONTS`, `SPRING_PRESETS` | 统一全站动效配色、字体与弹簧手感 | `study-math` |
| **layout** | `DriftingGridStage` | 数学/科技/架构讲解视频的通用背景舞台与章节框架 | `study-math` |
| **layout** | `SubtitleOverlay` | 所有配音视频的同步字幕条 | `study-math` |
| **primitives** | `ScrollingTokenRibbon` | 首页素数流、关键词跑马灯、标签带 | `study-math` |
| **primitives** | `CountUpMetricCard` | 结尾核心数字卡片、数据指标汇报 | `study-math` |
| **primitives** | `StaggeredGridHighlight` | 埃氏筛、矩阵元素高亮、状态网格筛选 | `study-math` |
| **primitives** | `TokenEquationRow` | 质因数分解、模块拆解、公式积木拼装 | `study-math` |
| **primitives** | `AnimatedBarChart` | 间距对比、分布直方图、轻量柱状图 | `study-math` |
| **dataviz** | `VectorChainCanvas` | 复数级数、傅里叶本轮、物理矢量合成 | `study-math` |
| **dataviz** | `AngleCompassCard` | 向量模长与相位角的实时拆解面板 | `study-math` |
| **dataviz** | `CoordinateHeatmap2D` | 复平面地形图、二维势场、损失函数热力图 | `study-math` |
| **dataviz** | `ParametricTrajectoryPlot` | 参数曲线扫描、复映射轨迹、相空间轨道 | `study-math` |
| **dataviz** | `StepCurveSuperpositionChart` | 傅里叶级数逼近、泰勒展开逼近、拟合误差收敛 | `study-math` |
| **dataviz** | `WaveOscilloscope` | 单频正弦波/谐波示波器、振幅与频率演示 | `study-math` |
| **dataviz** | `HarmonicSpectrumBars` | 频谱柱状图、多谐波逐层激活展示 | `study-math` |
| **utils** | `getSceneGlobalStartFrame`, `getSceneLineTimings` | 让任意动效精准对齐配音台词帧 | `study-math` |
