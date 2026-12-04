# 视频图片素材清单 (Visual Assets Manifest)

本清单收录了为 [`SCRIPT.md`](./SCRIPT.md) 约 2 分钟口播视频筛选的 **7 张高质量网络图片素材**，覆盖开场暴跌现象与四层原因拆解。所有素材建议保存至 `proj/bitcoin-crash/src/assets/`（该目录按仓库 `.gitignore` 约定不提交至 Git，且已配置 [`src/assets.d.ts`](./src/assets.d.ts) 支持直接 `import`）。

| 序号 | 本地目标文件 (`src/assets/`) | 对应口播段落 | 画面内容 | 版权 / 许可 | 来源页面 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `bitcoin-coin.jpg` | 【0:00–0:20】开场暴跌现象 | 实体比特币特写（1600×1016） | CC BY 2.0（需署名 QuoteCatalog） | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bitcoin_(38461156880)_(cropped).jpg) |
| 2 | `quantum-computer.jpg` | 【0:20–0:55】原因一：AI 与后量子密码警报 | IBM Quantum System One 量子计算机 | IBM 官方资料图 / Wikimedia Commons | [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:IBM_Q) / [IBM Quantum](https://www.ibm.com/quantum/blog/rpi-quantum-system-one) |
| 3 | `nsa-headquarters.jpg` | 【0:20–0:55】原因一：NSA 紧急公告 | 美国国家安全局（NSA）米德堡总部大楼 | Public Domain（美国政府作品） | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:National_Security_Agency,_Fort_Meade,_Maryland_(14496972922).jpg) |
| 4 | `matthew-prince-cloudflare.jpg` | 【0:20–0:55】原因一：Cloudflare CEO 警告 | Cloudflare CEO Matthew Prince 肖像 | 媒体新闻资料图（Forbes） | [Forbes Profile](https://www.forbes.com/profile/matthew-prince/) |
| 5 | `satoshi-nakamoto-statue.jpg` | 【0:55–1:15】原因二：沉睡 17 年中本聪时代钱包 | 布达佩斯中本聪（Satoshi Nakamoto）铜像 | CC BY-SA 4.0（署名 Fekist） | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bust_of_Satoshi_Nakamoto_in_Budapest.jpg) |
| 6 | `federal-reserve-eccles.jpg` | 【1:15–1:40】原因三：下周美联储加息预期 | 华盛顿特区美联储总部（Eccles Building） | Public Domain（美国政府作品） | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Eccles_Building_(26088200676).jpg) |
| 7 | `kevin-warsh-fed-chair.jpg` | 【1:15–1:40】原因三：美联储鹰派转向 | 美联储主席凯文·沃什（Kevin Warsh）官方肖像 | Public Domain Mark（美联储官方） | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Official_portrait_of_Kevin_M._Warsh.jpg) |

## 一键本地下载命令

在仓库根目录执行以下命令，即可将上述 7 张高清图片拉取到 `proj/bitcoin-crash/src/assets/`：

```bash
mkdir -p proj/bitcoin-crash/src/assets && cd proj/bitcoin-crash/src/assets
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

curl -fLsS -A "$UA" "https://upload.wikimedia.org/wikipedia/commons/3/30/Bitcoin_%2838461156880%29_%28cropped%29.jpg" -o bitcoin-coin.jpg
curl -fLsS -A "$UA" "https://research-website-prod-cms-uploads.s3.us.cloud-object-storage.appdomain.cloud/IBM_Quantum_System_One_at_RPI_render_2520x1418_leadspace_d96e17213f.png" -o quantum-computer.png
curl -fLsS -A "$UA" "https://upload.wikimedia.org/wikipedia/commons/0/07/National_Security_Agency%2C_Fort_Meade%2C_Maryland_%2814496972922%29.jpg" -o nsa-headquarters.jpg
curl -fLsS -A "$UA" "https://imageio.forbes.com/specials-images/imageserve/6063baa77320394738cc2f00/0x0.jpg?format=jpg&crop=1910,1909,x644,y128,safe&height=416&width=416&fit=bounds" -o matthew-prince-cloudflare.jpg
curl -fLsS -A "$UA" "https://upload.wikimedia.org/wikipedia/commons/c/ce/Bust_of_Satoshi_Nakamoto_in_Budapest.jpg" -o satoshi-nakamoto-statue.jpg
curl -fLsS -A "$UA" "https://upload.wikimedia.org/wikipedia/commons/8/89/Eccles_Building_%2826088200676%29.jpg" -o federal-reserve-eccles.jpg
curl -fLsS -A "$UA" "https://upload.wikimedia.org/wikipedia/commons/3/37/Official_portrait_of_Kevin_M._Warsh.jpg" -o kevin-warsh-fed-chair.jpg
```
