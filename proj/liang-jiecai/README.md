# 梁杰财纽约地铁遇害案

两分钟新闻口播，30 fps。在 Remotion Studio 中选择 `LiangJiecai` 预览 1080×1920 竖屏版，或选择 `LiangJiecaiLandscape` 预览 1920×1080 横屏版。两个版本共用六个案情章节、片尾信源、旁白、配乐和字幕时间。普通话旁白使用 ElevenLabs，模型和音色读取仓库根目录的 `.env.tts`。字幕根据每句实际音频对齐。

- [带逐句信源的口播稿](./SCRIPT.md)
- [案情核对及图片署名](./SOURCES.md)

在仓库根目录预览或导出。

```bash
npm run dev -w liang-jiecai
npm run render -w liang-jiecai
npm run render:nobgm -w liang-jiecai
npm run render:landscape -w liang-jiecai
```

在干净工作区先恢复本地素材。生成旁白需要项目根目录的 TTS 配置以及 FFmpeg 和 ffprobe。

```bash
npm run prepare:footage -w liang-jiecai
npm run prepare:voice -w liang-jiecai
npm run prepare:music -w liang-jiecai
```

`render` 输出 `out/liang-jiecai-bgm.mp4`，`render:nobgm` 输出纯旁白版 `out/liang-jiecai.mp4`，`render:landscape` 输出含配乐的横屏版 `out/liang-jiecai-landscape.mp4`。背景音乐为项目原创，以持续的低声部和稀疏的钢琴音为主。生成音乐轨时使用实际旁白压低乐声，并对首尾做淡入淡出。更换旁白后可重新生成音乐轨。

## 应用的 Shotcraft 动效

- `timeline-travel` 用于死亡与鉴定章节。加速后减速的时间轴把焦点依次移到 11 月 25 日、12 月 4 日和 12 月 5 日，停在法医认定。
- `paper-title-card` 用于调查进展章节。保留逐行压印、单一强调色和下划线，文字落定后静置供阅读。
