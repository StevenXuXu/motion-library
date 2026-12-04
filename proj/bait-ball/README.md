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

## 调整

- 合成属性 `particleCount` 调节粒子数量（180–1400），`seed` 改变初始位置，`trailLength` 调节拖尾，`sound` 控制声音开关。
- `src/video.tsx` 管理分镜与文字。分离、对齐、聚合各占 4.5 秒，分别从第 5、9.5、14 秒开始。
- `src/flock.ts` 按固定时间步长计算三维邻域与速度，并加入捕食者排斥、径向收拢和旋转引导，让饵球在全景里可连续绕拍。`src/drawing.ts` 把三维轨迹投影到画面，并叠加景深亮度与拖尾。粒子运动由代码计算。
