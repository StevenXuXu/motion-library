# addiction-gpt

根据 `assets/BV1h3411i7Qy.mp4` 重制的 Remotion 动画。画面规格为 1920 × 1080、24000/1001 fps、1405 帧，时长约 58.60 秒。图形、镜头和转场由 SVG 和逐帧插值驱动。

## 预览与导出

在仓库根目录运行。

```bash
npm run dev -w addiction-gpt
npm run typecheck -w addiction-gpt
npm run build -w addiction-gpt
npm run render -w addiction-gpt
```

在 Studio 中选择 `AddictionGpt`。导出文件位于 `proj/addiction-gpt/out/addiction-gpt.mp4`。

有参考文件且已安装 FFmpeg 时，启动、构建和导出命令会自动提取参考音轨至本地 `public/reference-audio.m4a`。没有音轨时可正常预览或导出静音画面，也可在合成 Props 中关闭 `soundtrack`。

## 时间线

| 起点 | 段落 | 源码 |
| --- | --- | --- |
| 00:00.00 | 通知堆叠、信息流变形和手机图标墙 | `src/scenes/Notifications.tsx` |
| 00:08.30 | 浴室、书堆与火焰、熄灯、飞碟和屏幕折叠 | `src/scenes/Room.tsx` |
| 00:23.82 | 多色透视隧道 | `src/scenes/Tunnel.tsx` |
| 00:28.95 | 社交图形蒙太奇、聚合暗场和环绕卡片 | `src/scenes/Social.tsx` |
| 00:37.45 | 旋涡和同心光轮 | `src/scenes/Tunnel.tsx` |
| 00:40.75 | 放射蒙太奇、手机落地、留白房间和手部特写 | `src/scenes/Finale.tsx` |

`src/Addiction.tsx` 定义 20 个镜头的切点。各场景文件中可以调整图形路径、色板和关键帧。人物线稿、颗粒和快切中的个别图案使用重绘近似。
