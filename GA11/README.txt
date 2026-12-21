GA11 · MYVU 单绿与全彩对比　北大湖 D14 青云大道

双击 MYVU.html 用浏览器打开，所有图形、地形与交互均可离线运行。无需启动服务器、登录账号或提供令牌。D14-color.mp4 是 36 秒的 8 倍速全程对照，包含起终点停留。

体验方式
1. 默认停在 02:04 的 D15 岔口前，点「继续滑行」或回转箭头从山顶重播。山顶至山脚模拟用时 04:28，默认 4 倍速，点倍速可循环切换 1、2、4、8、16 倍。拖动海拔曲线按里程定位，点沿途按钮可暂停在特定位置。
2. 「佩戴视野」默认右上，背景为 GA09 的静态合成雪景。切「显示原图」放大看 640 × 480 的发光像素。发光区域为绿色或彩色，黑色为透光。双眼对照仅分列两眼，未做双目融合。
3. 「双图联动」同时展示顺坡前视和山脊切片，第二幅可改为全山等高线、立体雪道网、队友高差或剖面。两幅只用于比较，实际单眼上只显示一幅。点「地形」切换相对高度倍率，点「视距」切换前视范围。在可旋转的地图上左右拖动改变视角。
4. 从目录进入 20 个界面。切换时保持回放进度。进入缆车、单趟成绩或今日统计时暂停滑行。地图和队伍共用模拟状态。选择队伍离线或定位失效后，点击恢复按钮可解除相应故障。对讲按住空格或屏幕按键，录像期间可锁定最近 30 秒内的模拟时段。地点、录像、签到和求助只在当前页面内模拟。
5. P 播放或暂停，M 切换地图，F 全屏，左右键换页，E 换眼，上下键调整位置，R 切换模拟录像。刷新恢复初始状态。

显示对比
按 C 或点击上方选项，切换单绿、全彩、并排对比。并排模式将单眼画面放大，两版使用同样的视角、几何和速度。背景可选晴天、亮雪、暮色或黑底原图。「视野调节」中可独立调暗背景，模拟雪镜滤光，比例不代表实测透光率。
当前路线为黄色，队友为紫色，邻道按公开数据 grade 字段使用绿、蓝、红三色，高级和更高等级均为红色。其他未标级线路使用浅灰蓝。颜色只用于区分，不代表开放状态。
原 MYVU 普通版只支持单绿。全彩模拟假设使用匹配的 RGB 光机与波导。未对真实光谱、色偏、镜片透过率或雪地亮度进行标定。黑底与合成雪景仅供界面比较。

路线与地形
· 使用用户提供的两张北大湖雪场图识别大顶子山、南楼山和 D14。照片和导览图是透视及示意，坐标以公开数据为准。未按图片像素拟合位置。
· D14 为 OpenStreetMap way 1245451204，起点 126.604238° E / 43.399663° N，终点 126.613940° E / 43.417319° N。57 个点在局部东、北平面累计约 2.93 km（简化投影约 2926 m，数据源标 2924 m）。里程为平面中心线长度。分岔标记按与邻道共用的点提取，不推断实际通行方向。雪道与索道按视图疏密选取，未展示所有线路。
· Copernicus GLO-30 高程格网按坐标双线性插值，端点估算 1209 m 与 533 m，落差约 676 m。图上的大顶子山 1200 m 是导览图标注，模型值含地物影响。画面中的条带宽度、方向箭头、弯角平滑和纵深投影仅用于阅读。山体剖面与坡度未做测绘级校准。
· 沿模拟速度曲线积分后缩放至轨迹全长，再按沿线累计里程求当前坐标。顺坡相机使用前后采样点估算朝向。速度与时间是合成值。两名队友固定在 D14 的 32% 与 71% 处。背景不随实际路段变化，未做场景空间配准。
· 未读取实机、定位、麦克风、相机或通信服务。HUD 为浏览器 Canvas 示意，未校准实际亮度、视场、眼盒或透过率，也未按光机接口编码。只供停稳时评估界面，不可用于导航、判断雪道开放、救援或实际滑行。

数据来源与许可
雪道、索道 © OpenStreetMap contributors，ODbL 1.0。由 OpenSkiMap 和山脊浪尖整理。data/pistes.geojson 和 data/lifts.geojson 保留所用数据，按 ODbL 1.0 提供。
https://www.openstreetmap.org/copyright
https://opendatacommons.org/licenses/odbl/1-0/
https://www.openstreetmap.org/way/1245451204
https://www.ridgetide.cn/maps/beidahu/
https://www.ridgetide.cn/maps/data/pistes_bdh.geojson
https://www.ridgetide.cn/maps/data/lifts_bdh.geojson
高程数据获取于 2026-12-20，Copernicus DEM GLO-30，N43 E126。裁取、取整及插值。
Contains modified Copernicus DEM data (2021). © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA. All rights reserved.
https://registry.opendata.aws/copernicus-dem/
https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N43_00_E126_00_DEM/Copernicus_DSM_COG_10_N43_00_E126_00_DEM.tif
单眼显示参考 https://www.jb-display.com.cn/product_des/1.html

重建
在 GA11 目录运行 node build.cjs 即可重建 MYVU.html。无需安装依赖。
如需测试，在本目录安装 playwright 并使用本机 Chrome 运行 node check.cjs。WebKit 用 node check.cjs --webkit。测试会写入 preview.png 和 mobile.png。生成对照视频需安装 ffmpeg，运行 node video.cjs。
data/elevation.json 已包含裁剪的高程，通常无需重新生成。若更换同一格网的源文件，Python 安装 Pillow、numpy 后运行 python3 data/dem.py /path/to/N43E126.tif。
