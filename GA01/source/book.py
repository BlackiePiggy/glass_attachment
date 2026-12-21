import os,math,shutil
from pathlib import Path
os.chdir(Path(__file__).parent)
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as pm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import landscape,A3
from PIL import Image,ImageDraw,ImageFont
for name,path in [('r','STHeiti Light.ttc'),('b','STHeiti Medium.ttc'),('en','Supplemental/Arial Bold.ttf')]:pm.registerFont(TTFont(name,'/System/Library/Fonts/'+path,subfontIndex=1 if name!='en' else 0))
W,H=landscape(A3);u=W/1000;h=H/u
c=canvas.Canvas('../GA01.pdf',pagesize=(W,H));c.setTitle('GA01 | 单眼字幕外挂 · 光学台架与装配图册')
N='#152f46';G='#007e74';A='#b6591b';S='#476177';L='#c9d7df';P='#f1f5f8';WHT='#ffffff';B='#276ac9';K=HexColor
def box(x,y,w,d,col=P,edge=None,r=0):
 c.setFillColor(K(col));c.setStrokeColor(K(edge or col));c.setLineWidth(.8);c.roundRect(x,h-y-d,w,d,r,fill=1,stroke=bool(edge))
def txt(x,y,v,z=12,col=N,f='r',anc=0):
 c.setFont(f,z);c.setFillColor(K(col));tw=pm.stringWidth(v,f,z)
 if x+tw*(1-anc)>995:print('overflow',v)
 c.drawString(x-tw*anc,h-y,v)
def line(x,y,X,Y,col=L,w=1,d=None):
 c.setStrokeColor(K(col));c.setLineWidth(w);c.setDash(d or []);c.line(x,h-y,X,h-Y);c.setDash([])
def dot(x,y,r=3,col=G):c.setFillColor(K(col));c.circle(x,h-y,r,fill=1,stroke=0)
def arrow(x,y,X,Y,col=G,w=2):
 line(x,y,X,Y,col,w);a=math.atan2(Y-y,X-x)
 for t in (-.43,.43):line(X,Y,X-7*math.cos(a+t),Y-7*math.sin(a+t),col,w)
def dim(x,y,X,Y,s):
 arrow(x,y,X,Y,S,.8);arrow(X,Y,x,y,S,.8);xx=(x+X)/2;yy=(y+Y)/2
 if y==Y:box(xx-24,yy-8,48,16,WHT);txt(xx,yy+4,s,11,S,'en',.5)
 else:txt(xx+6,yy+4,s,11,S,'en')
def page(i,label,title,lead):
 c.scale(u,u);box(0,0,1000,6,G);txt(36,34,'GA / 01',16,G,'en');txt(125,34,label,11,S,'b');txt(964,34,'REV  A     /     %02d    —    09'%i,11,S,'en',1)
 txt(36,79,title,29,N,'b');txt(37,106,lead,12.5,S)
 line(36,661,964,661);txt(36,682,'GLASS ATTACHMENT     /     GA01',10,G,'en');txt(310,682,'单位 mm     ·     除第 04 页孔位模板外均不按比例     ·     桌面验证件，未经实物试装',10,S)
 txt(964,682,'%02d'%i,12,N,'en',1)
def end():c.showPage()
def pic(name,x,y,w):c.drawImage(name+'.png',x,h-y-w*13/18,w,w*13/18)
def head(x,y,s):txt(x,y,s,16,G,'b')
def lines(x,y,s,z=12,step=21,col=N):
 for j,v in enumerate(s.split('|')):txt(x,y+j*step,v,z,col)
def note(y,s):box(36,y,928,38,'#e6f4f0');txt(50,y+24,s,12,G,'b')
def link(x,y,name,url):
 txt(x,y,name,11,B,'b');c.linkURL(url,(x,h-y-4,x+pm.stringWidth(name,'b',11),h-y+13),relative=1)
def band(y,cols):
 box(36,y,928,31,N)
 for x,v in cols:txt(x,y+20,v,11,WHT,'b')
page(1,'光学设计   /   技术路线','单眼字幕外挂  /  先验证整行能否看全','推荐路线：0.96 英寸 OLED → 双凸透镜准直 → 45° 分光片合光。用同一套屏幕和控制板测试两种视窗，再决定是否缩小。')
pic('main',36,131,595)
txt(52,156,'01    /    CAD    ·    GA01-A',11,G,'en')
for i,(x,y,X,Y,t) in enumerate([(120,205,179,257,'屏幕滑座'),(362,184,334,238,'准直镜座'),(587,272,458,338,'分光片'),(186,510,245,464,'底板')]):
 line(x,y+12,X,Y,S,.9);dot(X,Y);txt(x,y,t,12,N,'b',.5)
for j,(s,t) in enumerate([('01   先点屏','主控和按键放在台面。先用 USB 供电，|显示固定字图，确认字向、亮度和边界。'),('02   再搭光路','以发光区中心为基准。先调焦，再微调|分光片和观察点，记录完整字幕可见范围。'),('03   最后做镜夹','用实测眼距、瞳孔位置和镜腿截面重画支架。|近眼位置放轻薄片，主控和供电线往耳后移。')]):
 y=163+j*119;head(660,y,s);lines(660,y+29,t,12.1);line(660,y+82,962,y+82)
txt(660,524,'起点预算',12,S);txt(660,553,'约 58 元',23,G,'b');txt(773,551,'四件核心件，不含加工与运费',11,S)
note(588,'交付边界   /   01–06 页为光学台架与电子方案，07、09 页为镜夹设计输入和试件。台架宽 104 mm，不能直接装到眼镜上。')
end()
page(2,'OPTICS   /   水平剖面','光路与视场  /  先把眼睛放到正确的位置','沿光轴高度 Z = 30 剖开，俯视。屏幕中心沿 +X 发光，分光片使主光线转向 +Y。眼睛从上方向下看，图中省略处方镜片。')
def xy(x,y):return 495+x*6.1,353-y*6.1
def seg(x,y,X,Y,*a):line(*xy(x,y),*xy(X,Y),*a)
box(36,138,586,408,P)
for i in range(-70,20,5):seg(i,-26,i,28,'#e4ecf0',.5)
for i in range(-25,30,5):seg(-70,i,18,i,'#e4ecf0',.5)
for m in [-1,1]:
 seg(-62,0,-27,m*4,'#72b9ac',1);seg(-27,m*4,m*4,m*4,'#72b9ac',1);seg(m*4,m*4,m*4,22,'#72b9ac',1)
seg(-63,-13,-63,13,N,9);seg(-62,-10.87,-62,10.87,G,4)
x,y=xy(-27,0);c.setFillColor(K('#bce4e8'));c.setStrokeColor(K(G));c.setLineWidth(1);c.ellipse(x-28,h-y-100,x+28,h-y+100,stroke=1,fill=1)
seg(-10.6,-10.6,10.6,10.6,'#67abbc',7)
arrow(*xy(0,-25),*xy(0,21.8),B,2)
arrow(*xy(-62,0),*xy(-27,0));arrow(*xy(-27,0),*xy(0,0));arrow(*xy(-.45,0),*xy(-.45,22))
seg(-2,22,2,22,N,6);txt(495,199,'瞳孔中心',11,N,'b',.5);txt(532,324,'45°',12,G,'b')
txt(74,226,'E01   发光面',12,N,'b');txt(288,227,'L01   双凸透镜',12,N,'b');txt(523,253,'M01',11,N,'en')
txt(508,505,'银幕光',12,B,'b');txt(164,328,'中心像素光束',11,G)
for a in [-62,-27,0]:seg(a,-17,a,-28,S,.6,[3,3])
dim(117,520,330,520,'35');dim(330,520,495,520,'27');dim(581,219,581,353,'22')
head(653,155,'35 mm 是找焦起点')
lines(653,184,'薄透镜近似下，屏到主平面距离 s 满足|s = fD / (D + f)。取 f = 35、D = 3000，|得到 s ≈ 34.60 mm。玻璃厚度与主平面|位置未知，不能从镜片表面硬量 34.60。')
head(653,291,'为什么先选 30 × 25 的片？')
lines(653,319,'假设发光宽 21.74，焦距 35，全宽水平|视角约 34.5°。22 mm 眼距下，斜片长边|较吃紧的一侧，边缘主光线落点距中心约|14.0 mm，已超过槽架净半宽 13.5 mm。')
head(653,427,'第一轮只用中央 96 像素')
lines(653,456,'按同一模型，边缘落点约 9.45 mm。|先看 6 字 × 2 行，再试 8 字 × 2 行。|18 mm 小片半宽最多 9 mm，连第一轮|都可能裁边。眼距增大时还会更难对准。')
lines(39,574,'估算式    t = 有效半屏宽 / f，斜片所需单侧长度 ≈ √2 × 眼距 × t / (1 − t)。只追迹瞳孔中心，未含像差、偏心和瞳孔直径。',11.5)
note(603,'图示将反射面近似放在片中心。实物以镀膜面为准，调焦、移眼和测可见范围时要带上自己的眼镜。')
end()
page(3,'ASSEMBLY   /   爆炸图','从底板往上装  /  五个打印件，三件光电件','同一份 STEP 模型分解显示。橙色为螺钉，浅蓝色为光学件，深蓝色为支座。部分螺钉被遮挡，数量以下方说明为准。')
pic('explode',36,135,616)
for x,y,t in [(168,180,'P02'),(224,168,'E01'),(283,164,'P04'),(330,166,'L01'),(384,176,'P03'),(527,183,'M01'),(586,422,'P05'),(121,480,'P01')]:
 box(x-19,y-14,38,19,N);txt(x,y,t,10,WHT,'en',.5)
for j,(a,b) in enumerate([('1   P01  /  底板','底面加 4 个约 5 mm 高脚垫，避开螺钉头。|先试打印孔径，再轻攻 M3、M2.5 内螺纹。'),('2   P03 + L01 + P04','先从屏幕侧装镜片和软垫，再装限位片。|装好后从底面两孔锁住镜座。'),('3   P05 + M01','底板斜排双孔对齐支架。拧紧后从上方|插片，封口止脱，禁止用螺钉顶玻璃。'),('4   P02 + E01','固定 OLED 后将滑座装到两道长孔上。|留出调焦行程，沿 X 方向移动后再锁紧。')]):
 y=160+j*103;head(670,y,a);lines(670,y+26,b,11.8)
lines(40,602,'底板用 M3 × 8 盘头 6 颗；限位片用 M2.5 × 8 盘头 4 颗。螺钉模型省略螺纹。软垫、脚垫、贴片和线束须另备。|装配前先把所有螺钉空拧一遍。若底孔偏小，先修孔；发现开裂、螺钉顶底或玻璃松动，停止装配。',12,22)
end()
page(4,'FABRICATION   /   孔位与尺寸','底板孔位  /  以分光片中心为坐标原点','左上图按 A3 原始尺寸 1:1 输出。打印选「实际大小」，关闭适应页面。先量 50 mm 校准线，再转印。下表为加工基准。')
k=1000/420
ox,oy=273,231
def plan(x,y):return ox+x*k,oy-y*k
box(*plan(-82,26),104*k,52*k,WHT,N,4*k)
line(*plan(-85,0),*plan(25,0),S,.5,[5,3]);line(*plan(0,-29),*plan(0,29),S,.5,[5,3])
for i in [-1,1]:
 x,y=plan(-75.2,i*17.5);box(x,y-1.7*k,15.4*k,3.4*k,WHT,N,1.7*k)
 for x,y in [plan(-27,i*15),plan(i*11/2**.5,i*11/2**.5)]:
  dot(x,y,1.7*k,N);dot(x,y,1.7*k-.7,WHT);line(x-6,y,x+6,y,G,.45);line(x,y-6,x,y+6,G,.45)
dim(ox-82*k,146,ox+22*k,146,'104');dim(353,oy-26*k,353,oy+26*k,'52')
txt(280,223,'O',10,G,'en');txt(81,315,'P01    /    1 : 1',11,G,'en')
line(200,313,200+50*k,313,N,1.6)
for i in range(6):line(200+i*10*k,309,200+i*10*k,317,N)
txt(259,334,'50 mm',10,N,'en',.5)
head(415,153,'孔位表     /     底板顶视，右为 +X，上为 +Y')
for i,(v,t) in enumerate([('板边','X = −82 至 +22，Y = ±26，四角 R4，板厚 4'),('滑座','槽心 (−67.5, ±17.5)，总长 15.4，宽 3.4，两端 R1.7'),('镜座','两孔 (−27, ±15)，通孔直径 3.4'),('片架','(+7.778, +7.778) 与 (−7.778, −7.778)，通孔直径 3.4'),('光轴','底面 Z = 0，顶面 Z = 4，发光区和光学件中心 Z = 30')]):
 y=186+i*31;txt(415,y,v,12,G,'b');txt(478,y,t,12);line(415,y+9,964,y+9)
band(362,[(49,'打印件'),(237,'主体外形 / 特征'),(571,'先试配的接口')])
for j,row in enumerate([('P02   屏幕滑座','脚座 11 × 43 × 6，背板厚 3','两孔中心距 35；背板正面到发光面预留 4'),('P03   镜座','12 × 44 × 48，通光孔直径 30','镜窝直径 33.4、深 9；压圈孔距 37 × 34'),('P04   限位片','2 × 44 × 42，通光孔直径 30','4 个直径 2.9 通孔，对应镜座 2.0 底孔'),('P05   分光片架','底脚 37 × 10 × 8，架高 39.5','槽长 30.5、宽 1.5；净窗宽 27；玻璃底 Z = 17.5')]):
 y=417+40*j
 for x,v in zip([49,237,571],row):txt(x,y,v,11.8)
 line(36,y+13,964,y+13)
lines(38,583,'建议先用黑色 PETG、0.20 mm 层高、至少 3 圈壁。镜座大孔轴线沿打印 Z，片架开口向上。STL 导入后需自行选择落底面。|先打槽宽与孔径试片。底座上方三个支座的 M3 底孔直径 2.5；限位片对应的 M2.5 底孔直径 2.0。攻丝后清屑再装玻璃。',11.8,23)
end()
page(5,'DETAILS   /   三处装配细节','装玻璃之前  /  先量这三个接口','这是可返工的试装结构。所有软垫仅接触元件非通光边缘。光学件尺寸未核实前，不要直接批量打印。')
for j,(f,title,s) in enumerate([('slide','E01  /  发光面定位','拆排针或改用背出软线。用绝缘泡棉|条贴 PCB 背面无器件处，避开焊点。|实测板背到发光面的厚度 b，胶垫|厚度先取 4 − b。若 b 超出预留，|重定位滑座，不能压住背面器件。|按亮起的十字中心对准 Z30、Y0，|别直接按 PCB 几何中心找正。'),('cell','L01  /  镜片轴向限位','镜片放在深 9 的台阶腔里。量半径|15 至 16 处的实际边厚 e，前后软垫|总厚约 9 − e，按实物分配两侧厚度。|软垫只消除晃动，不能把镜片夹弯。|中间凸起穿过直径 30 的通光孔。|四角螺钉对角逐次轻拧，压圈与镜座|贴平即停。镜片过厚则先改腔深。'),('fork','M01  /  分光片插槽','长边 30 沿斜槽，高 25，厚 1.1。|先确认镀膜面朝向屏幕与观察者，|在槽边加薄软垫消除 0.4 总间隙。|从上沿缓慢插入，片底落到槽底。|用低残胶带跨接两侧支架顶端止脱，|避开通光面。轻晃检查响动和倾斜。|换 2 mm 玻璃必须同步改槽。')]):
 x=36+j*315;pic(f,x,133,298);head(x,379,title);lines(x,411,s,12.2,22)
note(590,'到货必量   /   OLED 发光区偏心、玻璃外径和边厚、镜片实际后焦距、分光片长宽厚。CAD 中的曲面仅作包络，不能作为磨镜图。')
end()
page(6,'ELECTRONICS   /   接线与控制','先显示测试字图，再接入字幕时间轴','供电走开发板 USB-C，字幕文件由手机通过 BLE 预传。第一版不依赖 iPhone 直接访问串口，也不依赖手机锁屏后按秒唤醒。')
box(36,135,554,305,P)
box(66,187,182,174,N,None,6);txt(82,214,'ESP32-C3',16,WHT,'en');txt(82,233,'SuperMini',12,WHT,'en')
box(429,203,131,155,N,None,5);txt(444,227,'SSD1306',15,WHT,'en')
for j,(a,b,col) in enumerate([('3V3','VCC','#c85934'),('GND','GND','#526574'),('IO4','SDA',G),('IO5','SCL',B)]):
 y=254+j*27;line(248,y,430,y,col,2);dot(248,y,3,col);dot(430,y,3,col);txt(230,y+4,a,11,WHT,'en',1);txt(446,y+4,b,11,WHT,'en')
txt(322,215,'4 芯软线',12,G,'b',.5)
arrow(132,147,132,187,N);txt(150,161,'USB-C   /   5 V',11,N,'en')
for i,pin in enumerate(['IO6','IO7','IO10']):
 x=93+i*60;line(x,361,x,382,S);txt(x,400,pin,10,N,'en',.5);txt(x,421,['提前','播放','延后'][i],11,N,'b',.5)
txt(277,404,'常开按键接 GND，启用内部上拉',11,S)
head(619,159,'上电顺序')
lines(619,186,'01   确认模块支持 3.3 V，按丝印接线，不按排针顺序。|02   先用电脑 USB 供电，扫描 0x3C / 0x3D。|03   I²C 从 100 kHz 起，确认上拉接 3.3 V。|04   点亮四角与字图，透过分光片检查正反和上下。|05   按键去抖约 30 ms，单击调 ±0.5 s。',11.9,23)
head(619,331,'布线与供电')
lines(619,357,'建议 32 AWG 多股线，先用约 80 mm，端头留松弛弯。|两端固定到外壳，别让焊盘承受拉力。主板不随滑座动。|GPIO 为建议分配，先对实板引脚图，禁用外接 JTAG。|手机供电先测 C 对 C 能否起机；备选口袋电源。',11.6,22)
for j,(a,b) in enumerate([('01   手机排版','解析 SRT，长句分成连续两行。|导出字模表与时间轴。'),('02   BLE 传输','分包带序号、长度与 CRC32。|整包核对成功再切换文件。'),('03   本机播放','用单调时钟查起止毫秒。|无字幕时清屏，暂停冻结。'),('04   实体校时','提前键增加播放位置 500 ms。|延后键减 500 ms，下限为零。')]):
 x=36+234*j;box(x,471,223,94,'#e6f4f0');txt(x+11,496,a,13,G,'b');lines(x+11,523,b,11,18)
lines(37,596,'容量示例   /   3,000 个 16 × 16 字模约 94 KiB。每条用起止时间各 4 字节、字数 1 字节及最多 16 个双字节索引，1,500 条约 60 KiB。|留出文件系统和更新空间。按实际 Flash 分区核对。随附 PNG 是排版测试素材，手机应用、BLE 固件和电源切换电路均未实现。',11.5,22)
end()
page(7,'FIT STUDY   /   镜腿安装草案','怎样从台架缩到镜腿上','保留分光片合光原理，重新设计前端镜筒与夹具。图为右侧镜腿局部俯视，佩戴者在图下方。先在假框上调试，禁止直接佩戴台架。')
box(36,132,580,358,P)
# front world = up. eye left, temple right, light from right travelling left then down.
line(68,275,444,275,'#9dabb9',8);line(444,275,444,458,'#9dabb9',12);dot(444,286,10,S)
txt(68,297,'原镜片',11,S);txt(465,290,'铰链',11,S)
box(383,185,79,61,N,None,4);box(264,192,119,47,'#39546a');box(367,193,6,44,G);box(278,193,7,44,'#78d6df')
txt(417,174,'发光面',11,N,'b',.5);line(413,178,369,199,G)
txt(280,174,'短焦镜组',11,N,'b',.5)
line(131,261,222,170,'#64a8be',7);arrow(177,143,177,395,B,2);arrow(367,215,177,215,G,2);arrow(174,215,174,395,G,2)
txt(75,164,'分光片',12,G,'b');txt(194,156,'银幕',11,B)
line(222,170,251,170,S,2);line(251,170,251,199,S,2);line(251,199,264,199,S,2)
line(398,246,398,266,N,7);line(398,266,444,304,N,7)
box(420,302,48,44,G);box(431,302,26,44,'#97ded0');box(438,302,12,44,S)
box(466,346,44,105,N,None,5);line(510,370,510,413,G,4)
line(462,215,491,215,A,2);line(491,215,491,345,A,2);txt(506,244,'软线',11,A)
txt(485,321,'软垫夹座',11,G,'b');txt(518,398,'主控盒',11,N,'b');arrow(488,452,488,478,A,1.5)
txt(502,475,'至口袋',11,A)
line(164,398,190,398,N,5);txt(177,424,'瞳孔',12,N,'b',.5)
for x,y,v in [(140,249,'a'),(206,336,'b'),(305,258,'c')]:dot(x,y,9,N);txt(x,y+3,v,10,WHT,'en',.5)
lines(61,455,'a   最小净隙      b   实际眼距      c   内伸臂',11,17,S)
head(637,154,'三项实测决定支架形状')
lines(637,182,'a   先用软质假片留 3 mm 起始间距，检查晃动、|     夹装及摘戴全过程，任何位置都不能擦镜。|b   量瞳孔至合光中心的距离，代回第 02 页。|     22 mm 只是台架假设，实际可能更长。|c   量镜腿内侧至瞳孔投影的横向距离，再减去|     光学组件的偏置，决定伸臂长度和调节量。',11.7,21)
head(637,340,'夹持与走线')
lines(637,369,'量铰链后方镜腿宽厚。两片夹爪各加软垫，|先用假框试夹，靠限位肩控制压缩量。前端加|俯仰调节和横向长孔。导线沿夹臂走，拆下|外挂再折叠眼镜。光学片四边包覆，设二次止脱。',11.7,21)
head(38,529,'缩小镜筒必须同时缩小发光区')
lines(38,557,'若想保持约 26° 水平视场，改用 f = 15 的短焦镜组，有效发光宽约为 2 × 15 × tan(13°) ≈ 6.9 mm。原屏只剩约 41 列像素。|因此佩戴版应寻找有效宽约 7 mm、至少 128 列、附驱动板和目镜资料的微显示模组，或保留较长焦距。先验证眼距，再买光机。',12,22)
note(600,'佩戴版须另行验证重量、视野、温升和机械安全。没有镜框实测值和微显示模组图纸，本页只给安装关系，不能用作生产图。')
end()
page(8,'PROCUREMENT   /   验证记录','采购与验收  /  买前确认规格，装后记录结果','蓝字可点击。价格来自淘宝第三方索引，可能对应最低价选项，未确认库存、运费或结算价。按店名和规格在淘宝复搜。')
band(130,[(47,'物料 / 数量各一'),(304,'淘宝店铺与商品页'),(525,'参考价'),(608,'发给卖家的确认项')])
rows=[('ESP32-C3 SuperMini','深圳市育松电子元器件模块工具','8.90','USB-C 供电脚、Flash 容量、实板引脚图','https://tao.hooos.com/goods_2zYMAd8hotgVbanVx9haa0cDtD-Mw0WW4FV5Mp244xcK.html'),('E01   0.96 英寸 128 × 64','深圳市优信电子科技有限公司','10.34','白字、四针 I²C、3.3 V、SSD1306、发光区尺寸','https://tao.hooos.com/goods_ZQP3KmBF6tPD4o9MQJUBBbtVt6-DokRR8IP64rwxKDhP.html'),('L01   双凸 D33 / F35','南阳宏鑫光电棱镜加工厂','8.71','实际焦距、中心厚、边厚、后焦距、外径公差','https://www.taouq.com/id-JX80vNKuRtqrNDXWyXCXXwCvta-RWRNNzuV7o0e80YUA/'),('M01   30 × 25 × 1.1','传感器之家','30.00','选 1.1 厚、45° 可见光 50:50、镀膜面、背面增透','https://www.taouq.com/id-B5W7Q6nf6t854dvOr7fpp6urte-Mw0WW4F49DzOXKwuZV/'),('另选   18 × 18 × 0.7','富琛光电','10.00','仅用于裁边对照，需另做转接框，不计入小计','https://tao.hooos.com/goods_MVaePAPUKtX3W3jA5yfVXoUQtA-zzQnnasWaXgpJJ8ID.html')]
for i,(n,store,cost,s,url) in enumerate(rows):
 y=184+i*34;txt(47,y,n,11.7);link(304,y,store,url);txt(525,y,cost,11.5,N,'en');txt(608,y,s,11.4);line(36,y+10,964,y+10)
txt(40,355,'核心件合计  57.95 元',15,G,'b');txt(218,355,'另备五个打印件、两种螺钉、软垫、脚垫、胶带、4 芯线、3 个按键及 USB 线，辅料与加工暂留 30–80 元。',11.5)
head(38,400,'台架通过条件    /    以下为建议目标，留空待测')
for i,(test,log) in enumerate([('中央 6 字 × 2 行可辨，切到满宽后四角均可见才算 8 字通过。','眼距 ____ mm    每行 ____ 字'),('固定远处目标，移动相机入瞳或眼位，记录上下左右刚好不裁字的范围。','水平 ____ mm    垂直 ____ mm'),('暗场与亮场各读 10 分钟。若重影，检查镀膜面、背面增透和环境杂散光。','重影 ____    最低可读亮度 ____'),('连续播放 4 小时，锁屏并断开蓝牙，记录时间漂移、USB 功耗和温升。','漂移 ____ s    ____ W    温升 ____ °C')]):
 y=430+i*33;txt(39,y,'0'+str(i+1),11,G,'en');txt(71,y,test,11.6);txt(646,y,log,11.6,S);line(36,y+10,964,y+10)
lines(38,568,'耗电换算    平均功率 = 实测 USB 电压 × 平均电流。例：若为 5 V、60 mA，则 4 小时约需 1.2 Wh。此为算例，不代表本机实测。|仅在室内用漫反射目标调试，避开太阳或强光源。出现刺眼、眼疲劳或不适立即停止。',11.6,20)
for x,name,url in [(38,'参考原型 / DIY AR Glasses','https://github.com/HenryAgentTeam/diy-ar-glasses'),(266,'发光区尺寸假设 / Waveshare','https://www.waveshare.com/wiki/0.96inch_OLED_Module'),(518,'分光片 / Edmund Optics','https://www.edmundoptics.com/knowledge-center/application-notes/optics/what-are-beamsplitters'),(748,'GPIO / Espressif','https://docs.espressif.com/projects/esp-idf/en/stable/esp32c3/api-reference/peripherals/gpio.html')]:link(x,627,name,url)
end()
Path('../tests').mkdir(exist_ok=True)
font=ImageFont.truetype('/System/Library/Fonts/STHeiti Medium.ttc',15,index=1)
for n,t in [(6,'字幕对焦测试左右边缘清晰'),(8,'请看左右两端文字检查上下四角边界')]:
 im=Image.new('L',(128,64));d=ImageDraw.Draw(im)
 for i,ch in enumerate(t):
  d.text((64-8*n+16*(i%n),10+25*(i//n)),ch,255,font)
 d.rectangle((64-8*n,1,63+8*n,62),outline=255)
 for x in [64-8*n,63+8*n]:d.rectangle((x-1,1,x+1,5),fill=255)
 d.line((60,32,68,32),255);d.line((64,29,64,35),255)
 im.point(lambda p:255 if p>95 else 0,'1').save('../tests/test%d.png'%n)
page(9,'C1   /   夹持试件','双片夹具  /  只在假镜腿上验证夹持','示例直杆宽 4、高 8。C1.step 与台架是两个独立总成。夹具只用于测试软垫、间隙和滑移，不能承载整套 GA01 台架。')
box(36,134,515,423,P)
txt(57,162,'A–A    /    沿镜腿轴线看',12,G,'b')
def cb(x,z,w,d,col):box(268+15*x,352-15*(z+d),15*w,15*d,col)
cb(-6.8,-10.8,4,21.6,N);cb(2.8,-10.8,6,21.6,G)
for top in [-10.8,4.8]:
 cb(-2.8,top,2.8,6,N);cb(.05,top,2.75,6,G)
for z in [-7.8,7.8]:
 cb(-6.8,z-1.45,6.8,2.9,P);cb(0,z-1,7.8,2,P)
 cb(-6.8,z-.88,12,1.76,'#e49c51');cb(-8.5,z-2.15,1.7,4.3,'#e49c51')
cb(-2,-4,4,8,'#9dafc0');cb(-2.8,-4,.8,8,'#f1ce80');cb(2,-4,.8,8,'#f1ce80')
txt(268,347,'假杆',12,N,'b',.5);txt(268,368,'4 × 8',11,N,'b',.5)
txt(46,325,'C01 内夹片',12,N,'b');line(80,336,180,336,S)
txt(427,332,'C02 外夹片',12,G,'b');line(384,343,490,343,S)
line(320,384,441,409,S);txt(418,428,'硅胶软垫',12,S)
dim(116,235,116,469,'15.6');dim(166,535,400,535,'15.6')
txt(165,181,'上、下两处硬限位，接触后不再加力',11,S)
head(581,158,'接口尺寸')
lines(581,185,'内腔 5.6 × 9.6，轴向长 20。两侧各贴 1 mm 软垫，|按压缩至 0.8 mm 建模。上下各留 0.8 mm 净空。|两孔中心距 15.6，内片通孔直径 2.9，外片底孔直径 2.0。|外侧预留两个 M2 接口，孔距 12，底孔深 4.5。',11.9,22)
head(581,302,'装配与试验')
lines(581,330,'1   清除毛刺，外片攻 M2.5。用两颗 M2.5 × 12 盘头|     螺钉，从内片向外片交替轻拧。先测空夹间隙。|2   两块 8 × 20 软垫只贴夹片。放入假杆，边拧边看|     压痕；若阻力异常，不要强行让限位面闭合。|3   在外侧模拟预定重量和力臂，记下起始角度和位置。|     30 分钟后检查滑移、旋转、松动、开裂和压痕。|4   在假杆上反复拆装 20 次，任何滑移或损伤都要改型。',11.9,23)
lines(582,521,'实际镜腿若有弧度、锥度或截面不规则，须按轮廓重画。|内侧螺钉头会突出，贴肤前需改沉孔并复核壁厚。',11.9,21,A)
note(591,'改尺寸   /   在 clamp.py 中调整 W、H 与 pad 后重建；同时复核螺钉长度、螺纹啮合、预留孔深与软垫压缩量。')
end();c.save()
