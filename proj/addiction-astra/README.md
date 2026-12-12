# addiction-astra

Remotion 合成 `AddictionAstra` 按参考片的 1,403 帧编排，共 22 段。画幅为 1920 × 1080，帧率为 24000/1001，画面时长约 58.52 秒。时间轴从第 0 帧开始，最后一帧为纯黑。

在仓库根目录运行以下命令。

| 用途 | 命令 |
| --- | --- |
| 打开 Studio | `npm run dev:addiction-astra` |
| 检查类型 | `npm run typecheck --workspace=addiction-astra` |
| 打包 | `npm run build:addiction-astra` |
| 导出 1080p 视频 | `npm run render:addiction-astra` |

导出路径为 `proj/addiction-astra/out/addiction-astra.mp4`。首次运行时，如果本地缺少 `public/soundtrack.m4a`，脚本会调用 FFmpeg，从 `proj/addiction-gpt/assets/BV1h3411i7Qy.mp4` 无损提取原 AAC 音轨。若参考片已移动，可在仓库根目录运行 `npm run audio --workspace=addiction-astra -- /完整路径/BV1h3411i7Qy.mp4`。音轨和输出文件按仓库约定保留在本机。

## 修改画面

在 [时间轴](src/AddictionAstra.tsx) 中按镜头名称查找。每个 `Sequence` 的 `from` 指定播放位置，内部 `Plate` 的 `start` 指定画稿的起始帧。平移整段时保留 `start`，即可沿用原动作。

| 帧范围 | 内容 | 绘制代码 |
| --- | --- | --- |
| 0–96 | 气泡、报纸、购物袋和信封 | [Feed.ts](src/Feed.ts) |
| 97–213 | 色带汇聚、手机图标、红点和翻转 | [Phone.ts](src/Phone.ts) 和 [Artwork.ts](src/Artwork.ts) |
| 214–412 | 卫生间、办公桌、时钟、书堆和夜景 | [Room.ts](src/Room.ts) 和 [Artwork.ts](src/Artwork.ts) |
| 413–570 | 飞碟、光束、坠落和细线 | [Flight.ts](src/Flight.ts) 和 [Artwork.ts](src/Artwork.ts) |
| 571–1037 | 隧道、图标碰撞、收缩、环绕、漩涡和闪切 | [Artwork.ts](src/Artwork.ts) 和 [Flight.ts](src/Flight.ts) |
| 1038–1364 | 手机落地、人物转身、伸手与指尖特写 | [Return.ts](src/Return.ts) |
| 1365–1402 | 暗场和最后一帧 | [AddictionAstra.tsx](src/AddictionAstra.tsx) |

每帧由 Canvas 绘制。手写场景使用 960 × 540 的设计坐标，再按 2 倍绘制。[paint.ts](src/paint.ts) 中的 `hold` 保持上一姿势，`curve` 在关键帧间做线性插值。颗粒使用固定种子，跳帧预览与顺序播放使用相同纹理。

复杂变形用参考片离线提取的矢量画稿。每份 [drawings](src/drawings) 文件用原始帧号标记换画时机，包含轮廓、填色、渐变参数或手臂线稿。调整单个形状时可以修改对应路径。画稿保留了原片的停顿，同一张画稿内的物体没有独立的运动控制器。播放器不读取参考视频或位图帧序列。

## 重新提取画稿

预览和导出直接使用项目中的画稿，无需 Python。只有重建画稿时才需要 FFmpeg、NumPy 和 `opencv-python-headless`。以下命令会覆盖 `src/drawings` 中的对应文件，请先保存对画稿的手工修改。

```sh
cd proj/addiction-astra
python3 scripts/trace.py ../addiction-gpt/assets/BV1h3411i7Qy.mp4
```

[trace.py](scripts/trace.py) 选择换画帧并分离局部高光和手部动作。[ink.py](scripts/ink.py) 分割颜色区域、拟合渐变、简化轮廓。细线、颗粒和柔光与压缩后的原片有少量差异。
