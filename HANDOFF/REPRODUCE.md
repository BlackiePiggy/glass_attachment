# 目录、环境与复核

首先阅读 [项目首页](../README.md) 和 [当前任务](START_HERE.md)。仓库是现行文件的基准，交接 ZIP 在此基础上加上历史资料。两个入口都可以直接使用。GitHub 需要私有仓库读取权限。不要把令牌或账号口令写进代码、命令输出或交接文件。

## 到哪里找

| 位置 | 内容 | 当前用途 |
|---|---|---|
| GA01 | 桌面光学夹具 PDF、STEP、STL 和 CadQuery 源码 | 早期光学试验 |
| GA02–05 | 佩戴、头模、雪镜空间和调整机构 | 了解迭代过程 |
| GA06 | 波导镜片、内架、原框开口采样 | 当前光学结构参考 |
| GA07–09 | 单绿 HUD、左右眼位置、地图对比 | 交互演变与独立素材 |
| GA10–11 | 北大湖 D14、单绿与彩色对照 | 原型对照 |
| GA12 | 地图数据、源码、三个离线入口、测试和回放 | 最新 HUD 软件主线 |
| GA13 | EDA 及固件原件、结构 STEP、JBD013 参考代码、解析结果、R0 | 对照和溯源 |
| GA14 | 基于 Three.js 的 A/B 布置、截图和连接表 | A 已选，B 仅供比较 |
| GA15 | A1 EDA、纸样、装配位号、脚本和检查报告 | 当前改板主线 |
| GA15-Windows | 依赖、Windows 安装和自检 | 优先 Fusion，FreeCAD 可选 |
| HANDOFF | 接手说明、历史包索引、测量记录模板、测试日志、文件校验 | 从这里开始 |
| Btai1-Taobao.html、outputs | 采购候选和表格 | 非订单凭证 |
| tmp | 部分历史分析脚本、构建依赖声明和回归测试 | 先看各版本 README，避免无差别执行历史脚本 |

## 拿到副本后

先在根目录运行 `python HANDOFF/verify_snapshot.py`。此脚本只用 Python 标准库，检查这次交付的文件内容。开始修改后会提示变化，这时用 Git 对照即可。校验值用于传输核对，不能证明真实性或适配性。

**查看演示**　解压或克隆后，用支持 WebGL 的桌面浏览器打开对应 HTML。GA12 的离线页面已内嵌地图和图像，不依赖 npm。网页访问外部参考和采购链接需要网络。GA12 数据源、版权和使用边界见 [README](../GA12/README.txt)。

**复核硬件**　按 [Windows 说明](../GA15-Windows/START.md) 配 Python 3.12 和项目依赖，保留 NumPy 1.26.4、Shapely 2.0.7。FreeCAD 用内置解释器。Windows 电脑尚未在此次交接中验证。编辑器连接和许可需在目标机实际确认。先在工程副本内运行下列命令，以下例子使用已装好依赖的 python。

```sh
python GA15-Windows/check_env.py --files-only
python GA15/source/verify.py
```

第二条重写位号表及铜连接表。不要直接在唯一副本重跑 project.py，它会重建 A1 并覆盖同名工作成果。GA15/source/print.py 重建 HTML 纸样，A4 实际大小打印。编辑前另建工作目录或版本。GA13 原件、A1 文件及其校验清单保留作对照。

**重建软件**　在测试副本根目录执行。当前验证环境为 Node 22 和已安装的 Chrome。只有需要自动测试或重建三维页面时才需要 npm 依赖。

```sh
node GA12/build.cjs
npm ci --prefix tmp
```

macOS / Linux 的 shell 使用 `export NODE_PATH="$PWD/tmp/node_modules"`。Windows PowerShell 可使用 `$env:NODE_PATH=(Resolve-Path .\tmp\node_modules).Path`。随后运行需要的项目。

```sh
node GA12/check.cjs
node tmp/ga13/check.cjs
node tmp/r14.cjs
node GA14/build.cjs
```

浏览器测试会写入截图，构建会重写 HTML。若 Windows 上 file URL 打不开，先核对脚本拼接的路径，建议使用 Node 的 pathToFileURL。视频导出另需 ffmpeg。GA01 的历史图册依赖 macOS 字体，详见 GA01/README.txt。GA13/GA13.html 已有构建产物。历史解析脚本 parse.py 若要复用，需在 tmp/ga13 中将原版 epro2 作为 ZIP 读取，把其中的 .epru 内容解出为 raw。不要运行历史下载目录整理脚本 organize.py 来恢复现有项目。

## 交接前实测范围

| 复核 | 交接前结果 | 日志 |
|---|---|---|
| GA13 / GA15 哈希与 A1 几何 | 原件、A1 核对通过，17 份 PCB，四片软板几何分组保持一致 | [硬件](checks/hw-check.log) |
| GA13 / GA14 浏览器 | 分板切换、局部按钮、方案 A/B、视角和窄屏布局通过 | [预览](checks/display-check.log) |
| GA12 构建与 Chrome | 三入口重建哈希一致，22 条路线、分岔、回放、22 页、7 种视口及离线检查通过 | [HUD](checks/hud-check.log) |

日志来自隔离副本，未重写正式工程。这些测试不包含真实光机、相机、定位、Windows 软件或官方 EDA 规则检查。

## 历史与范围

[历史包索引](archives.csv) 记录打包前的 18 份交付 ZIP。内容已全部存在于当前文件树的旧包不重复嵌套。GA12 的三份旧版 ZIP 保留在离线包的 history 下，只在单独文件夹中解压，避免覆盖最新源码。早期 Windows 包与当前内容不同的文件另存到 history。离线包还保留可用的历史研究脚本、测试图及 DEM 输入。完整交接包不包含 .git、虚拟环境、node_modules、浏览器页面缓存、凭据、重复的固件备份与已解压的重复 EDA 文本。局部检查报告或早期脚本可能引用生成时的 Mac 环境，需要按目标机调整。

归档中的文件按原目录保留许可。原硬件改编为非商业研究用途。手工实测、官方软件原生工程与云端登录信息不会由快照生成。
