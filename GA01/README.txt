GA01  /  单眼字幕外挂  /  Rev A
先读 GA01.pdf，再用 Chrome 或 Safari（需 WebGL 2）打开 GA01.html。网页完全离线，拖动旋转、滚轮缩放、点击零件、调整分解滑杆、切换光路。分解位置为展示偏移，装配顺序见图册第 03 页。光路线条为轴线示意，为区分颜色略作高度错开。
CAD/GA01.step 是桌面光学夹具，按标称尺寸建模。P01 至 P05 是该夹具的打印件。不要把台架戴在眼前。CAD/C1.step 是独立的假杆夹持试件，C01、C02 为其打印件，不能把两套总成直接相连。所有长度采用 mm。
打印前按实物测量，尤其是镜片边厚、焦距、板背的焊点、实际发光区中心、分光片尺寸及镜腿截面。STL 共用总成坐标，请逐件放到打印平台并按成形方向旋转。螺纹用底孔表示，螺钉采用简化小径。CAD 不含电源、线束、胶垫或最终佩戴版。示例曲面不代表实际厂家的光学面型。台架压圈挡住外缘，软垫厚度需按实物补偿。分光片 30 mm 边必须沿槽长。
tests/test6.png、test8.png 是 128 × 64 单色图。先按原像素输出，透过光路若左右颠倒则在显示端水平翻转。建议在串口输出当前图号和亮度档位，逐档记录裁边。未随附 App 或固件。不要对太阳或高亮光源调焦。实际成像、热、电、结构安全、舒适度都未实测。

源文件复现建议（macOS）
在上一级目录保留 GA01 文件夹。请先备份，重建会覆盖同名输出。
1. Python 3.12 安装 cadquery==2.8.0 reportlab==5.1.3 pillow。运行 python GA01/source/model.py 和 python GA01/source/clamp.py。参数脚本为 CAD 几何源，修改任一尺寸需复核相邻件和孔位。脚本逐对检查名义装配固体正体积交叠，不含公差和运动仿真。
2. 在上一级目录执行 npm install three@0.176.0 esbuild@0.25.5 playwright@1.52.0，执行 NODE_PATH="$PWD/node_modules" node GA01/source/build.cjs。需重新渲染插图时用已安装 Google Chrome 执行 node GA01/source/render.cjs。
3. python GA01/source/book.py 用 macOS STHeiti 与 Arial Bold 字体生成 PDF、PNG 测试图。图纸尺寸、注记与数值为本版手动标注，修改模型后需人工同步。原型思路与资料链接见图册第 08 页。Three.js 许可见 source/THREE-LICENSE.txt。
