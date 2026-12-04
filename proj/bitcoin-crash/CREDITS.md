# 比特币暴跌视频素材说明

视频按项目 SCRIPT.md / SOURCES.md 的编辑快照制作。为适合画面节奏，旁白作了压缩；最终逐句文本见 src/data/script.json，时间戳字幕见 out/bitcoin-crash.srt。

## 图片

- 比特币：QuoteCatalog，CC BY 2.0。https://commons.wikimedia.org/wiki/File:Bitcoin_(38461156880)_(cropped).jpg
- 中本聪雕像：Fekist，CC BY-SA 4.0。https://commons.wikimedia.org/wiki/File:Bust_of_Satoshi_Nakamoto_in_Budapest.jpg
- IBM 量子计算机：IBM Quantum 官方资料图。https://www.ibm.com/quantum/blog/rpi-quantum-system-one
- NSA 总部：美国政府作品，Public Domain。https://commons.wikimedia.org/wiki/File:National_Security_Agency,_Fort_Meade,_Maryland_(14496972922).jpg
- 美联储总部：政府资料图片，见 ASSETS.md。https://commons.wikimedia.org/wiki/File:Eccles_Building_(26088200676).jpg
- Kevin Warsh 肖像：美联储官方肖像，见 ASSETS.md。https://commons.wikimedia.org/wiki/File:Official_portrait_of_Kevin_M._Warsh.jpg
- Matthew Prince：Forbes 资料图，沿用项目准备的新闻素材。https://www.forbes.com/profile/matthew-prince/

图片以裁切、缩放、压暗和色调调整方式用于解说；原始文件保留在 src/assets/。按项目原素材清单记录许可，Forbes 与 IBM 资料图不视为 CC0 素材。

## 音频

- 配音：仓库统一 Qwen TTS 模块，qwen3-tts-flash / Cherry，1.23x 语速（较首版快约14%）；字幕按实际分句音频生成。
- 背景音乐：本项目 scripts/ambient.mjs 生成的原创无鼓点氛围音轨，无第三方采样。
- Freesound CC0 音效：Qvantor 的 UI Hover Micro Swish（878248）、Low Thud（879272）。详情页、许可、下载文件哈希与分析见 public/audio/sfx/audio-manifest.json 和 FREESOUND-CREDITS.md。使用的是 HQ MP3 预览。

## 动效参考

采用 video-shotcraft：axis-rescale-shock、scanline-annotate-focus、timeline-travel、flyline-arc、freeze-annotate、bezier-source-converge-merge；按镜头文档与准确 demo 源码适配财经叙事。字体、配色与素材来自当前项目。
