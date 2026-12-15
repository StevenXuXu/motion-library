# addiction-ds1214

原创 Remotion 重建项目：复刻 `proj/addiction-gpt/assets/BV1h3411i7Qy.mp4`
（约 58.5 秒、1920×1080、23.976fps、1403 帧）的「手机成瘾」动效短片。

本项目独立实现，不引用任何 `proj/addiction-*` 的源码或素材。**全部画面都是
Remotion 中由 React/SVG 代码逐帧计算的矢量动画**：没有使用参考视频截图、
没有描摹位图、没有逐帧贴图，也没有用 CSS blur 把画面「糊」过去。参考视频
只用于节奏、构图、配色与声音的对照。

## 规格

| 项目 | 值 |
| --- | --- |
| Composition | `Addiction` |
| 画幅 | 1920 × 1080 |
| 帧率 | 24000 / 1001（23.976） |
| 时长 | 1403 帧 ≈ 58.52 秒 |
| 输出 | `out/addiction-ds1214.mp4` |

## 场景结构（按时间顺序）

1. **通知堆叠** — 绿色点阵底上的聊天气泡、社交卡片、信封、爱心与通知陆续弹出并推镜。
2. **卡片乱流** — 平面色块在高频换色的背景中翻飞、卷曲，收束成竖条扇面。
3. **应用图标墙** — 青色瓷砖墙上的奶油色手机，15 个 app 图标与红点逐格点亮。
4. **马桶刷手机（黄）** — 代码绘制的瓷砖卫生间、挂钟、马桶与举手机的人；手臂随滑动节奏轻摆，挂钟指针转动，镜头平滑拉远。
5. **桌面文件山（橙）** — 代码绘制的米色房间、办公桌与电脑；文件堆和粉黄火焰由 spring / 噪声函数持续增长推进。
6. **深夜刷屏** — 黑色卧室里只有手机绿光；波浪地形、光晕与颗粒持续运动，房间旋转并过渡到仰面头部剪影。
7. **飞碟吸走** — 程序化飞碟、条纹光束、光点与层叠山丘；光束、灯光、悬浮小人与镜头连续运动。
8. **蓝色小人坠落** — 关节式 SVG 角色：坐姿、蜷缩、爬行三套姿态用数轴逐帧插值，落地后爬向发光粉色卡片。
9. **卡片变形** — 圆角卡片 → 方卡 → 斜四边形 → 竖直手机 → 一条线：顶点坐标连续插值，剪影与内屏淡入淡出，辉光与粒子随行。
10. **彩色万花筒 → 隧道** — 多层旋转扇形、连续配色插值、漂浮渐变球与「8」号球；随后是向消失点汇聚的彩色条带隧道。
11. **图标拼贴** — 8 个连续动画页（粉底彩色球 / 00 胶囊 / 大黄脸 / 太阳与气泡角色 / 信封 / 粉团角色 / SSSS 胶囊 / 图标堆冲向黑洞），所有元素逐帧轻摆、旋转、呼吸。
12. **黑洞 → 蓝色旋涡** — 彩色卡片坍缩成黑球，再展开成由螺旋臂、公转 UI 卡与微粒构成的旋涡。
13. **粉色丝带** — 黑底上参数化 S 形丝带、分层高光与环绕渐变球持续旋转。
14. **放射转盘** — 背景光芒、大/中/内三层楔形轮盘与径向胶囊，按节拍切换配色并持续转动。
15. **流动彩色** — 弯曲液态色带、波动的同心线、漂浮渐变球与平板/手机/笔记本装置绕中心公转。
16. **线条人物结尾** — 手机落在地平线上，随后是代码绘制的线条房间与青/橙人物；再切到手指点按特写；最后淡入深灰黑场。

## 实现要点

- 每个场景都通过 `useCurrentFrame()` 驱动 `interpolate` / `spring` 与三角函数计算，
  每帧都会重新计算位置、旋转、配色与不透明度；没有任何「一张图停若干帧」的部分。
- 人物和图标全部是路径/几何图元：`components/BathroomArt.tsx`（房间与人物）、
  `BlueHero.tsx`（姿态插值角色）、`CollageBits.tsx`（球、云、表情、胶囊等拼贴件）、
  `Doodles.tsx`（通知气泡、爱心、信封等）。
- 抽象段落使用共享的调色板函数做整组配色切换，不是多张静态画面轮播。
- 全片没有 CSS `blur()` 滤镜；仅使用矢量渐变与少量发光用的 `feGaussianBlur`。

## 声音

- `scripts/prepare-audio.mjs` 从参考视频中提取原始配乐到
  `public/audio/soundtrack.wav`（`public/` 已被 Git 忽略）。
- 运行 `npm run prepare:audio -w addiction-ds1214` 可重新生成。

## 纹理

- `scripts/prepare-textures.mjs` 生成 `public/textures/grain.png` 作为全局胶片颗粒叠层。
- 运行 `npm run prepare:textures -w addiction-ds1214` 可重新生成。

## 常用命令

在仓库根目录执行：

```bash
npm install
npm run prepare:all -w addiction-ds1214   # 生成配乐与颗粒纹理
npm run dev:addiction-ds1214              # Studio 预览
npm run build:addiction-ds1214            # 打包校验
npm run render:addiction-ds1214           # 渲染 1080p 成片到 proj/addiction-ds1214/out/
```

## 目录

```text
proj/addiction-ds1214/
├── package.json
├── remotion.config.ts
├── tsconfig.json
├── public/                 # 由 prepare:* 脚本生成（音频、颗粒）
├── scripts/
│   ├── prepare-audio.mjs
│   └── prepare-textures.mjs
└── src/
    ├── index.ts / Root.tsx
    ├── Addiction1214.tsx   # 20 个 Sequence 的主时间轴
    ├── lib.ts              # 时间、缓动、配色与工具函数
    ├── components/         # 矢量人物/拼贴件、颗粒叠层
    └── scenes/             # 20 个场景组件
```
