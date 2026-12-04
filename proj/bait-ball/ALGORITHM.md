# 饵球算法依据

- **从局部规则形成群体。** Reynolds 的 Boids 让个体根据周围同伴避碰、匹配速度和维持聚集。Couzin 的三维模型进一步定义了互斥的三个范围。近处避碰优先，中距对齐朝向，远处向同伴靠拢，对齐和吸引受后方盲区限制。每步最多转过 `最大角速度 × 步长`。模型随邻域范围变化可形成平行鱼群或环游，调校时可分别观察鱼群朝向的一致性和绕质心的转动强度。[Reynolds 1987 原文](https://www.cs.toronto.edu/~dt/siggraph97-course/cwr87/)、[Couzin 等 2002，式 1–5、图 3](https://case.edu/affil/sigmaxi/documents/collectiveMemoryAndSpatialSortingInAnimalGroups_CouzinKrauseJamesRuxtonFranks.pdf#page=3)
- **让部分邻居主导转向。** 食蚊鱼小群实验中，最近邻主导响应。基于五条红鼻剪刀的实验、仿真与机器人研究发现，两个邻居足以重现主要运动特征，只选一条时，按转向影响力挑选比按距离挑选更容易保持聚集。对动画而言，可以按距离和方位给候选邻居加权，同时保留近距离避碰。[Herbert-Read 等 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3219133/)、[Lei 等 2020](https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1007194)
- **短促推进，随后滑行。** 红鼻剪刀的轨迹显示，短暂加速往往伴随明显转向，随后是近直线的减速滑行。动画可用每条鱼独立的推进节奏调制速度和尾摆，避免整群同时变速。[Calovi 等 2018](https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1005933)
- **让捕食者的扰动逐步传开。** 模拟攻击实验中，先察觉威胁的少量鱼先改变速度和方向，由此产生的密集带带动后续个体转向。约 3,000 条鲭鱼的声呐实验还拍到鱼群从机器鱼路径两侧分开、在其后方重新聚合。动画可让捕食者附近先急转并让出短暂通道，局部响应随后传给邻居，威胁通过后再填回空隙。[Herbert-Read 等 2015](https://arxiv.org/pdf/1409.6750#page=1)、[Kruusmaa 等 2016，图 3](https://e-archivo.uc3m.es/bitstream/10016/33756/1/Collective_BB_2016_ps.pdf#page=17)

## 实现参考

- **邻域查询。** 公开的三维 CUDA Flocking 实现先按网格编号排序，将同格粒子存为连续区间，更新时只遍历近邻格并精确检查距离。CPU 可直接用均匀网格分桶。格边长至少为最大感知半径时，检查本格及相邻格共 27 格即可覆盖邻域。局部过密时，每条鱼的候选数仍会上升。[CUDA 网格构建和调度](https://github.com/Summerfruity/CUDA-Flocking/blob/8e2e5c208da73d8e863de7c3f9a55fe38f946973/src/kernel.cu#L769-L799)、[CUDA 邻域核函数](https://github.com/Summerfruity/CUDA-Flocking/blob/8e2e5c208da73d8e863de7c3f9a55fe38f946973/src/kernel.cu#L592-L713)
- **同步更新与帧重现。** WebGPU Samples 的二维 Boids 对所有粒子做成对检查，计算着色器从上一状态缓冲区读取并写入另一块缓冲区。Remotion 可独立、乱序渲染帧，因此模拟可从固定种子以固定步长推进，把帧号换算为时间后，从前后两个快照插值得到画面状态。[WebGPU 着色器](https://github.com/webgpu/webgpu-samples/blob/e040ec1a20dbbe01afed30c812e825b2639cfe5b/sample/computeBoids/updateSprites.wgsl#L18-L82)、[WebGPU 双缓冲调度](https://github.com/webgpu/webgpu-samples/blob/e040ec1a20dbbe01afed30c812e825b2639cfe5b/sample/computeBoids/main.ts#L216-L262)、[Remotion 逐帧渲染文档](https://www.remotion.dev/docs/troubleshooting/css-animations)

## 本项目的取舍

模拟在 CPU 上运行，默认 6,000 条鱼，上限 10,000 条。固定种子生成初始状态，以 24 Hz 保存位置、速度及警觉值快照，渲染时按帧时间在相邻快照之间插值。每步用计数排序重建三维网格，遍历近区的所有候选做避碰。对齐和聚拢从本格及每个邻格各抽至多三条鱼，按距离平滑加权，并略过后方盲区内的候选。[模拟源码](src/flock.ts)、[绘制源码](src/drawing.ts)

每条鱼有各自的推进节奏，速度上升快、滑行时回落慢，转向速率有上限。捕食者的预测位置驱动附近的鱼先避让，有延迟的邻居警觉值经衰减后逐步影响其他鱼。移动、收拢的柔性边界和缓慢旋流用于构图，鱼仍能在群内换位。这是结合研究与镜头设计的动画模型。
