# GA15 雪镜｜Windows 工作站

适用于 Intel 或 AMD 的 Windows 11 x64 电脑。若“系统 → 关于 → 系统类型”写着 ARM，请先核对 EDA、Python 扩展与后续 USB 驱动架构。本仓库与完整交接包包含 GA13 原始固件和 STM32 教学资料。旧的独立 Windows 精简包只覆盖硬件设计，请以本仓库的 [最新任务](../HANDOFF/START_HERE.md) 为准。

## 首次配置

1. 从 [官网](https://lceda.cn/page/download) 安装嘉立创 EDA 专业版 Windows x64 桌面客户端。首选与工程导出版本一致的 4.1.128，找不到时使用更新稳定版，在副本上验证兼容性。启动客户端，打开一个空白编辑器窗口。[官方 CLI 文档](https://prodocs.lceda.cn/cn/api/guide/cli.html) 中的 doctor 用于检查本地连接。此步骤无需另装 CLI 或第三方桥接插件。
2. 主力机械 CAD 选用 [Autodesk Fusion](https://www.autodesk.com.cn/products/fusion-360/personal)，按用途选择合适授权。无需 SolidWorks。辅助处理 STEP 或复用检查脚本时，可从 [FreeCAD](https://www.freecad.org/download/) 选择 Windows 64-bit Installer 正式版。启动一次，在空白文档中导入 GA13/original/STEP/镜架前框.STEP，检查显示、比例和测量工具。这里是作者原眼镜的结构参考，实际雪镜和 MYVU 右眼仍需测量。
3. 安装 [Git for Windows](https://git-scm.com/install/windows) x64 和 [Python Install Manager](https://www.python.org/downloads/windows/)。Python 3.12 x64 用于现有 GA15 几何复核，和 FreeCAD 内置的 Python 分开。已有 3.12 时可跳过下方第一条命令。[VS Code](https://code.visualstudio.com/download) 可选。
4. 安装 [Windows 桌面应用](https://learn.chatgpt.com/docs/windows/windows-app)，登录可用 Codex 的账号。克隆仓库或完整解压，用 Windows 原生环境打开 glass_attachment 根目录。当前 Mac 对话不会自动连接这台电脑。若目录已存在，解压到单独位置，避免覆盖已有工程。

打开新的 Windows PowerShell，进入包含 GA13、GA14、GA15、GA15-Windows 的 glass_attachment 目录，按顺序执行。仅前 3 行涉及安装或创建虚拟环境，后两行是诊断。遇到报错先处理该行，不需要改系统执行策略。若新装的 Python 管理器与旧版 py 冲突，可用 pymanager install 3.12 安装。

```powershell
py install 3.12
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install --only-binary=:all: -r .\GA15-Windows\requirements.txt
.\.venv\Scripts\python.exe .\GA15-Windows\check_env.py
.\.venv\Scripts\python.exe .\GA15-Windows\check_env.py --doctor
```

脚本检查交接文件校验值、当前 Python 依赖、常见安装目录与 PATH。--doctor 额外调用显示路径对应的嘉立创官方诊断，请先确认第一次列出的路径正确。connected = True 表示编辑器在线。自定义目录未识别时核实实际路径。FreeCAD 和 Git 只查程序文件，未测试其功能。此脚本沿用早期 FreeCAD 方案，未安装 FreeCAD 时会返回非零，若仅此一项缺失，可继续使用 Fusion。请手动启动 Fusion 并试导入 STEP，脚本不检查它。校验值用于识别文件变化，不能替代作者签名。自检不安装软件、不编辑工程、不做烧录。无需管理员运行。只校验原始交接包可用 --files-only。

## 在新工作站继续

- 先读 [GA15 设计说明](../GA15/README.md) 与 [纸样](../GA15/GA15-fit.pdf)。GA14/GA14.html 用于查看概念外观。方案 A 固定为右侧绑带主机、主机前端 IMX219、单根 F1 跨扣、右眼 MYVU、左眼留空或平光、H4 无线性马达。R1 沿用约 58.55 mm 的长条驱动板。
- 分开导入 GA13/original/EDA 下作者原版和 GA15/GA15-A1-SnowHUD.epro2 的副本，记录两次导入结果，不覆盖原件。A1 经脚本改写，先在编辑器核对 17 份 PCB、H4 四个不装位号，重铺铜并比较原版和 A1 的检查结果。重点复核 F1、R2、H5、H6。不要直接投板。
- 导出带元器件的 STEP，检查缺失模型、连接器面向及高度。在 Fusion 中核对叠板、相机视场、排线和卡扣。F1 增长 20 mm 和 R2 增长 4 mm 是试装估计。右眼 1 脚和电源未实测。H1 上板 CN4 是 3.3 V，H2 下板 CN4 为 VBAT。
- 文件包未含具体电芯、雪镜实物 CAD、编译工具链或厂商烧录工具。需要固件开发时按具体芯片后缀、对应 SDK 和下载器再配。当前无需安装驱动、虚拟机或烧录工具。
- 机械交付优先使用可编辑的 Fusion 设计与 STEP 交换文件。使用版本管理时，保留一个主工作副本，避免两台电脑同时改同一份二进制工程。

## 可以复制给 Windows 端 Codex 的第一条任务

> 打开 GA15-Windows/START.md 和 GA15/README.md，先验证本地工具链和官方 EDA 连接。以 GA13 原件作对照，在副本中验证 GA15 A1 的导入、重铺铜、原理图和 PCB 规则检查，记录新增问题和缺失 3D 模型。验证通过再导出 STEP 做右侧绑带主机和右眼显示结构的装配检查。保留原件，先不下单、不烧录。

原工程来自[柳如烟的4号备胎 · Btai1](https://oshwhub.com/sgsax/project_tiqnqiyt)，硬件改编资料沿用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)。第三方资源各自保留原许可。
