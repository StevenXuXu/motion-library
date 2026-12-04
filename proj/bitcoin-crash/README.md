# 比特币暴跌｜财经解说

横屏 1920×1080，竖屏 1080×1920。两版均为 30fps，约 1 分 15 秒，含 13 个场景、7 张项目图片、中文配音与字幕。

## 成片

- `out/bitcoin-crash.mp4` / `out/bitcoin-crash-fast.mp4`：当前精简版，旁白、音效与背景音乐。
- `out/bitcoin-crash-portrait.mp4`：1080×1920 的 9:16 竖屏版，复用 `out/bitcoin-crash.mp4` 的原始混合音轨。
- `out/bitcoin-crash-nobgm.mp4` / `out/bitcoin-crash-fast-nobgm.mp4`：当前精简版，保留旁白、音效，去掉背景音乐。
- `out/bitcoin-crash.srt`：逐句字幕。
- `CREDITS.md`：图片、声音与动效参考来源。
- `out/qa/pacing-v2/INDEPENDENT-REVIEW.md`：独立审查；`out/qa/parity/report.json`：工作台拆解像素比对；`out/qa/audio-sync.json`：音画同步测量。

横屏带 BGM 与无 BGM 版共用同一条 Remotion 时间线。无 BGM 文件复用主版的视频流，并配合 `bgm:false` 独立导出的音轨，画面无二次编码。

## 本地预览与再生成

在仓库根目录运行：

```sh
npm run dev -w bitcoin-crash
npm run prepare:audio -w bitcoin-crash
npm run render -w bitcoin-crash
npm run render:nobgm -w bitcoin-crash
npm run render:portrait -w bitcoin-crash
```

配音通过仓库 `scripts/tts/index.mjs`，依赖根目录已忽略的 `.env.tts`。生成脚本按文本及安全配置哈希缓存已生成的句子，不会重复调用相同内容。图片原件在 `src/assets/`，渲染副本在 `public/images/`。

`src/data/script.json` 是最终配音文本；`src/data/timing.json` 由实际配音时长生成，是画面、字幕、声音的公共时钟。`DESIGN.md` 记录分镜、口径与动效适配。

Remotion Studio 中选择 `BitcoinCrashPortrait` 预览竖屏版。沿用原片的镜头、字幕和音效时间点，右侧和底部为常见短视频平台界面留位。

## 可视化微调

```sh
node .agents/skills/video-shotcraft/workbench/scripts/open.mjs /Users/xushanjun/vibe-motion/motion-library/proj/bitcoin-crash
```

工作台默认地址：http://localhost:5198/?import=project 。支持逐镜头重排、变速，字幕文案/颜色/字号修改，以及音轨调整。图表与特殊动效内部由程序生成；内部曲线与物理时值在源码修改。

当前为节奏精简版：342 字精简解说、语速由 1.08→1.23，短转场与紧凑剪辑。旧版成片保存在 `out/archive/slow-v1/`。
