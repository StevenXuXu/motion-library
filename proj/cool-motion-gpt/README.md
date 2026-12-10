# cool-motion-gpt · Reconstruct

可编辑的 Remotion 动画工程。参考原作《Reconstruct》（_紙），沿用同仓库 `cool-motion-gemini` 的部分几何场景源码，按原片连续播放的关键帧重新校准镜头。画面使用 SVG 和 CSS 生成。 [原作视频](https://www.bilibili.com/video/BV1P84y1274j)

**画面规格** 1920 × 1080，24 fps，共 441 帧（18.375 秒）。工程默认静音。

## 预览和导出

在仓库根目录执行。

```bash
npm run dev:cool-motion-gpt
npm run typecheck -w cool-motion-gpt
npm run build:cool-motion-gpt
npm run render:cool-motion-gpt
```

Studio 合成为 `ReconstructGpt`。导出路径为 `proj/cool-motion-gpt/out/reconstruct.mp4`。

## 时间线

| 第一轮帧号 | 镜头 |
| --- | --- |
| 0–7 | 开场黑场 |
| 8–27 | Disorderly · 椭圆翻转、反相和叠卡 |
| 28–42 | Grid · 黑场击点、弧形线束和字卡 |
| 43–55 | Endless · 黑白幕布、旋转花瓣和字形拉伸 |
| 56–75 | Consciousness · 山形、轨道与三联透视地面 |
| 76–92 | Geometrical Regularity · 花形遮罩与放射线网 |
| 93–115 | Scripts · 刀片擦除、切片排版与立体块 |
| 116–128 | Architectural · 密集立面线网、晶体和反相闪切 |
| 129–152 | Crusher · 三联画、碎片展开和撞入切点 |
| 153–165 | Extension · 倾斜透视网格和狭缝排版 |
| 166–180 | Petal orbits · 花瓣轨道与移动光斑 |
| 181–201 | Intertwine · 暗灰圆环与悬浮圆盘 |
| 202–395 | 第二轮蒙太奇 |
| 396–440 | 黑场与片尾署名 |

`src/Reconstruct.tsx` 定义切点，`src/scenes/` 定义图形和帧驱动的运动。字体、颗粒和圆环光影为程序化近似。
