# 地理与历史来源

历史资料于 2026-12-02 核对。中文介绍为归纳，非逐字引用。

| 地标 | 片中事实 | 第一手 / 机构来源 |
| --- | --- | --- |
| 国会大厦 | 1793-09-18 华盛顿奠基；1800 年国会迁入 | [U.S. Senate: U.S. Capitol Building](https://www.senate.gov/about/historic-buildings-spaces/capitol/overview.htm)；[Capitol Visitor Center](https://www.visitthecapitol.gov/explore/the-capitol) |
| 华盛顿纪念碑 | 1848–1854、1876–1884 两阶段；1884 完工、1885-02-21 落成典礼 | [NPS: History & Culture](https://www.nps.gov/wamo/learn/historyculture/index.htm) |
| 白宫 | 1800-11-01 亚当斯成为首位入住总统；1814 英军焚烧后重建 | [NPS: Park Brochure](https://www.nps.gov/whho/planyourvisit/park-brochure.htm)；[White House Historical Association: White House Tour](https://www.whitehousehistory.org/white-house-tour)；[White House Archives](https://georgewbush-whitehouse.archives.gov/history/thisday/1101.html) |
| 林肯纪念堂 | 1922-05-30 落成典礼；1963-08-28 马丁·路德·金在此发表演讲 | [NPS: District of Columbia — Lincoln Memorial](https://www.nps.gov/articles/lincoln.htm)；[Smithsonian: Lincoln Memorial](https://www.americanhistory.si.edu/explore/exhibitions/changing-america/online/1963/lincoln-memorial) |

地理来自 [DC GIS 公共服务目录](https://maps2.dcgis.dc.gov/dcgis/rest/services/DCGIS_DATA)。道路、水体、公园与背景建筑轮廓保存于 `src/data/map.json`，记录抓取时间和服务图层。地图使用平面局部投影；区域内的位置按真实经纬度排列。背景建筑统一使用 13 米符号高度，不作测绘用途。

四座主要地标为项目内原创程序化建筑模型，突出辨识性特征，不是下载的摄影测量模型。白宫仅表达经典主楼与柱廊，不表达近期施工状态。地图不是历史年代复原。道路及水体为公开地理数据的艺术化展示；数据条款见 [DC Open Data Terms](https://opendata.dc.gov/pages/terms-and-conditions)。

配音：通过仓库共享模块 `scripts/tts/index.mjs` 调用 Qwen-TTS HTTP API，模型、音色与语种取自根目录 `.env.tts`。文本与时间表见 `src/timeline.ts`，生成脚本见 `scripts/prepare-audio.mjs`，每段实际生成参数与时长记录在本地 `public/audio/manifest.json`。

背景音乐：原创 D 大调 60 BPM 室内乐纪录片配乐，由项目脚本 `scripts/prepare-bgm.mjs` 与 `scripts/render-score.swift` 调用 macOS 系统内置 CoreAudio `gs_instruments.dls` 离线合成并做旁白自动闪避混音，输出 `public/audio/bgm.m4a`、`public/audio/bgm-manifest.json` 及逐帧联动包络 `src/data/bgm-envelope.json`；无外部第三方版权音频依赖。
