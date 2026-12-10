# 一杯咖啡，多出的 4 元

24 秒中文新闻拼贴动效短片，1920 × 1080，30 fps。影片用一杯从 18 元涨到 22 元的咖啡，演示原料、运输和门店运营费用如何加起来。片中金额均为示意。

## 预览

从仓库根目录启动 Remotion Studio。项目共用仓库的依赖，素材随项目提供。

```sh
npm run dev -w coffee-price
```

在 Studio 中打开 `CoffeePrice`。需要导出时，运行 `npm run render -w coffee-price`，视频会写入 `proj/coffee-price/out/coffee-price.mp4`。

## 镜头与取法

[参考视频开场的成片片段](https://www.bilibili.com/video/BV1sCMh6XEXR/)里，约 0:10 的报纸通过旋转落位和荧光划线引导视线。约 0:14–0:22 的船和海面独立移动，随后弹出价格。约 0:26–0:30 用数据线逐段绘制，约 0:42–0:46 用打字机字幕收尾。

| 时间 | 镜头 | 动效 |
| --- | --- | --- |
| 0:00–0:03.7（b0–b4） | 手持咖啡杯 | 黑白剪贴与橙色衬纸错位入场，标题从遮罩中分行露出，价格标注卡在 b1 军鼓 |
| 0:03.7–0:07.2（b4–b8） | 报纸头版 | 纸页卡在 b4 底鼓旋转落位，问题在 b5 军鼓扫过一笔荧光色 |
| 0:07.2–0:12.6（b8–b14） | 货轮 | 船与海面反向缓移，运输差价卡在 b10 底鼓弹出 |
| 0:12.6–0:17.9（b14–b20） | 成本折线 | 橙线逐段绘制，4 个节点分别卡在 b15–b18 连续鼓点上依次出现 |
| 0:17.9–0:24（b20–b27） | 小票 | 小票卡在 b20 底鼓滑入，条目与打字机结语随拍点亮，合计卡在 b23 军鼓落定 |

在 [timeline.ts](src/timeline.ts) 管理 67.5 BPM 节拍网格与五个镜头的时间轴，在 [CoffeePrice.tsx](src/CoffeePrice.tsx) 控制镜头编排与背景音乐（支持 `--props=props-nobgm.json` 导出无 BGM 版）。原价和三项差额集中在 [example.ts](src/example.ts)，联动片头、图表和小票。在 [scenes.tsx](src/scenes.tsx) 调整各镜头文案和动画。

## 素材

图片用内置 ImageGen 生成，处理尺寸后存放在 [media](media/)。三个生成提示分别是无品牌外带杯的黑白手持剪影、透明背景的黑白货轮侧影，以及无天空和地平线的黑白海浪纹理。背景音乐选用 Mixkit 免署名商用曲目 *Sleepy Cat*（[media/bgm-sleepy-cat.mp3](media/bgm-sleepy-cat.mp3)，授权见 [media/ATTRIBUTION.md](media/ATTRIBUTION.md)），节拍网格分析存档于 [analysis/beat_data.json](analysis/beat_data.json)。
