# cool-motion-gemini — "Reconstruct"

基于 [Remotion](https://www.remotion.dev/) 100% 纯代码（SVG + CSS 几何动效与排版）逐帧复刻 B 站极简黑白平面构成动效作品 [BV1P84y1274j ("Reconstruct")](https://www.bilibili.com/video/BV1P84y1274j)。

## 规格与结构

- **分辨率 / 帧率 / 时长**：`1920 × 1080` · `24 fps` · `451 frames`（`18.79s`）
- **节奏结构**：
  - `0..7`：8 帧黑场前导
  - `8..201`（Pass 1，194 帧）与 `202..395`（Pass 2，194 帧）：10 组高密度黑白平面构成镜头双循环：
    1. `01 Disorderly`（黑底转白底极性闪白、拉伸胶囊 `o`、透视网格、堆叠 `Pile up` 卡片、扫描圆弧与半圆刻度）
    2. `02 Grid / Interlace`（左侧 22 条抛物线弦艺折扇、3D 镜像旋转 `Grid`、四层叠卡）
    3. `03 Endless / Hollow`（自上而下黑白幕布反相转场、6 瓣旋转水滴花、圆环 `R` 波浪反色、`endless` 渐进透视拉伸）
    4. `04 Consciousness / 交织`（山丘轮廓 → 轨道星环与「交织」→ 三联镜像 3D 透视网格拉远）
    5. `05 Geometrical Regularity`（12 瓣暗色花瓣光圈收拢 → 18 折几何曼陀罗万花筒与动态字体切换）
    6. `06 Scripts / Delay`（黑白渐变三角刀片横切 → 巨型 `scripts` 排版、渐变方块、斜切音箱方体、3D 竖椭圆、斜点阵）
    7. `07 Architectural`（分屏撞击 → 网点镂空三角建筑立面与 8 芒晶体尖刺星 + 三层菱形投影 → 1 帧反相闪黑）
    8. `08 Crusher / Abstract`（三联画布：两侧白底反相镜像 + 中央黑底网格与锐利折纸碎片 + 曲面线框扇）
    9. `09 Extension / Grid`（倾斜 3D 透视网格线与狭缝展开 `intertwine`）
    10. `10 Intertwine / Orbit`（5 瓣樱花螺旋线 → 暗灰柱状画幅与 3D 哑光圆环/悬浮圆盘滑入）
  - `396..450`：55 帧 `"Reconstruct"` 手写体片尾演职员表（附极微弱背景幽灵残影）

## 常用命令（仓库根目录执行）

```bash
# 类型检查
npm run typecheck -w cool-motion-gemini

# 启动 Remotion Studio 实时预览
npm run dev:cool-motion-gemini

# 打包校验
npm run build:cool-motion-gemini

# 渲染完整 MP4（输出至 proj/cool-motion-gemini/out/reconstruct.mp4）
npm run render:cool-motion-gemini
```
