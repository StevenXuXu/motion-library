# Washington History — 一座首都的记忆

64 秒 / 1920×1080 / 30fps。连续三维相机沿真实坐标巡游：**国会大厦 → 华盛顿纪念碑 → 白宫 → 林肯纪念堂**。每站接近、缓慢环绕，再显示中文年份与历史简介，配中文解说，结尾拉回地图全景。

画面采用地图册与建筑沙盘风格：官方地理轮廓、暖白建筑、灰绿公园、浅蓝水体和黄铜路线。地标为原创程序化三维模型，突出穹顶、柱廊、方尖碑等特征；不是摄影测量或历史年代复原。背景建筑高度为符号化处理。

## 启动

在仓库根目录运行：

```sh
npm install
npm run dev:washington-history
```

Studio 默认在 `http://localhost:3022`，Composition 为 `WashingtonHistory`。地理快照已随源码保存，预览和渲染不请求在线地图、不需要地图 API Key。

首次启动会自动生成被仓库忽略的配音文件。生成脚本需要 **Node.js 24+、macOS Tingting 中文语音、ffmpeg / ffprobe**；本项目当前使用系统自带语音。其他系统可自行生成相同文件名的配音，或在 Composition Props 中设置 `narration: false` 仅预览画面。

```sh
# 类型检查和打包
npm run typecheck -w washington-history
npm run test -w washington-history
npm run build:washington-history

# 导出 MP4（1080p、有中文配音）
npm run render:washington-history

# 按需重新获取 DC 官方地图数据，需要 Python 3 与网络
npm run prepare:map -w washington-history
```

视频输出到 `out/washington-history.mp4`。`out/` 和生成的 `public/audio/` 不提交 Git；`src/data/map.json` 是已提交的地理快照。

## 编辑入口

- `src/timeline.ts`：唯一镜头时间表、地标坐标、配音文本和时间窗口。
- `src/WashingtonHistory.tsx`：四张独立的可编辑历史简介卡，Studio 中可选中修改名称、年份和文本。
- `src/geography.ts`：地理投影、连续相机与软落位参数。
- `src/LandmarkModels.tsx`：四座建筑的三维模型，按材质合并网格。
- `src/MapScene.tsx`：道路、水系、公园、城市体块与路线。
- `src/Overlays.tsx`：开场、简介、导航、指北针和收尾。
- `src/workbench.ts`：动效工作台多轨导入清单。
- `DESIGN.md` / `SOURCES.md`：分镜、风格、资料来源与素材口径。

地图、建筑模型和相机由数据/帧号驱动，需修改源码；历史简介卡可在 Studio 编辑。文案若更改，请同时更新 `timeline.ts` 的配音与工作台文本，再运行 `prepare:audio`。无 BGM、无第三方音效。

本机动效工作台入口为 `http://localhost:5198/?import=project`。它将地图镜头、历史卡、标题、地图标识与配音拆成独立轨道，可改文案、移动/裁剪和变速。工作台需使用与本项目一致的 Remotion **4.0.548** 并安装 `@remotion/media`；本机已对齐，关键帧导入一致性检查通过。工作台脚本位于本地 skill，依照仓库约定不提交 Git。

验收记录见 `VALIDATION.md`。
