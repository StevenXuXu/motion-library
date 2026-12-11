# circle-gpt

以半光BanG 的《圆》为参考，按原片时间轴重建的黑白几何动效。星空、彗星拖尾、光环、圆的交集和手写片尾由 Canvas 2D 程序绘制。合成规格为 1920 × 1080、30 fps、1708 帧（约 56.93 秒）。成片静音，片尾使用重绘的 `Circle.` 字样。 [参考视频《圆》](https://www.bilibili.com/video/BV1bj1sYME2E)

## 预览和导出

在仓库根目录执行。

```bash
npm install
npm run dev -w circle-gpt
npm run render -w circle-gpt
```

在 Studio 中选择 `CircleGpt`。MP4 导出到 `proj/circle-gpt/out/circle-gpt.mp4`。

| 起点 | 段落 |
| --- | --- |
| 00:00.00 | 星点、描圆与分裂 |
| 00:19.20 | 圆片残影 |
| 00:23.13 | 行星与轨道 |
| 00:32.07 | 双彗星 |
| 00:37.07 | 同心光环与纵深 |
| 00:46.07 | 交圆与放射花形 |
| 00:53.10 | 手写片尾 |

各段的起点和时长在 `src/CircleGpt.tsx` 中设置。轨迹、光晕和花形的细节在 `src/orbits.ts`、`src/forms.ts` 和 `src/optics.ts` 中修改。Studio 时间轴可按段预览和调整时序。
