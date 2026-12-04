# 粒子饵球 · Bait Ball

一支 34 秒的三维动效演示。先用线框和矢量箭头演示 Boids 的分离、对齐与聚合，再让捕食者接近鱼群，切到粒子拖尾和环绕镜头。镜头参考 [浙大猫学长的鱼群运动演示](https://www.bilibili.com/video/BV1yPGd6cEJu)，画面、文案和配乐均在此项目中生成。

## 预览和导出

在仓库根目录执行。

```sh
npm install
npm run dev -w bait-ball
npm run render -w bait-ball
```

在 Studio 选择 `BaitBall`。MP4 导出到项目的 `out/bait-ball.mp4`。预览或导出时会先生成原创声音轨。

## 互动网页

`npm run web -w bait-ball` 构建并启动本地预览。`npm run build:web -w bait-ball` 只生成 `web/dist/index.html`，这个 HTML 可以直接离线打开。悬停或轻触红色小球会显示 X、Y、Z 手柄，拖动一个手柄即可沿对应的轴移动小球。也可以点击水域放置小球，或在小球获得焦点后用方向键移动。拖动空白水域可旋转视角。

## 调整

- 合成属性 `particleCount` 调节鱼的数量（默认 6,000，上下限 180–10,000），`seed` 改变初始位置，`trailLength` 调节拖尾，`sound` 控制声音开关。
- `src/video.tsx` 管理分镜与文字。分离、对齐、聚合各占 4.5 秒，分别从第 5、9.5、14 秒开始。
- `src/flock.ts` 以 24 Hz 计算三维邻域、限速转向、加速与滑行，以及遇险反应在邻鱼间的传递。`src/drawing.ts` 按深度绘制鱼身、尾摆、反光和历史轨迹。论文和开源实现见 [算法参考](ALGORITHM.md)。
