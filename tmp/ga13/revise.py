from pathlib import Path
from base64 import b64encode
import shutil
d=Path('tmp/ga13')
p=(d/'portal-old.in').read_text()
p=p.replace('</style>','''header figure{width:39%;max-width:420px;margin:0;flex-shrink:0}header figure img{display:block;width:100%;max-width:none;border-radius:10px;background:#eef3f7}header figure nav{gap:5px;margin:8px 0 6px;align-items:center}#lensViews button{font-size:13px;background:#193f50;color:#ecf9ff;border:1px solid transparent;padding:4px 11px}#lensViews button[aria-pressed=true]{color:#072d34;background:#92ebd5}#lensViews a{font-size:13px;margin-left:auto}header figcaption{font-size:13px;color:#cee5ec} @media(max-width:820px){header{display:block}header figure{width:100%;margin:15px auto 0}#lensViews button{font-size:12px;padding:4px 7px}#lensViews a{font-size:12px}}
</style>''')
p=p.replace('<img src="data:image/png;base64,IMAGEHERE" alt="GA06 内托正面，图左为佩戴者右眼">','''<figure><img id="wave" src="data:image/png;base64,IMAGE8" alt="右眼裸片，左上为镜片自身的入光端"><nav id="lensViews"><button aria-pressed="true">右眼裸片</button><button aria-pressed="false">内托</button><button aria-pressed="false">拆解</button><a href="optics/GA06.html#lens">旋转查看 ↗</a></nav><figcaption id="waveCaption">左上小耳与镜片一体成形，光机藏在外侧框角。</figcaption></figure>''')
p=p.replace('const boards=DATAHERE',"""const wave=document.getElementById('wave'),label=document.getElementById('waveCaption')
const stages=[[wave.src,label.textContent],['data:image/png;base64,IMAGE3','图左为佩戴者右眼，镜面和上沿没有外置器件。'],['data:image/png;base64,IMAGE7','中间为整片波导，两侧为内托和压圈。光机未展开。']]
const opts=[...document.querySelectorAll('#lensViews button')]
opts.forEach((x,i)=>x.onclick=()=>{[wave.src,label.textContent]=stages[i];wave.alt=label.textContent;opts.forEach((y,j)=>y.setAttribute('aria-pressed',String(j===i)))})
const boards=DATAHERE""").replace('基于 <a href=', '镜框开口取自前框 STEP，裸片轮廓参考<a href="https://image.lceda.cn/oshwhub/pullImage/319d52ae25f548b2b893b1c48f84f8db.jpg">作者实拍</a>，外缘与厚度为示意。<br>基于 <a href=')
p=p.replace('左上小耳与镜片一体成形，光机藏在外侧框角。','左上小耳属于镜片本体，光机位于外侧框角内。')
(d/'portal.in').write_text(p)
(d/'build.py').write_text("""from pathlib import Path
from base64 import b64encode
import shutil
a=Path('tmp/ga13')
p=(a/'portal.in').read_text()
for i in (3,7,8):
 p=p.replace('IMAGE'+str(i),b64encode(Path('GA06/view'+str(i)+'.png').read_bytes()).decode())
Path('GA13/GA13.html').write_text(p.replace('DATAHERE',(a/'model.json').read_text()))
Path('GA13/optics').mkdir(exist_ok=True)
shutil.copy2('GA06/GA06.html','GA13/optics/GA06.html')
""")
p=Path('GA06/README.txt')
p.write_text(p.read_text().split('GA06 / 整片波导平光内架')[0]+'''GA06 / 整片波导平光内架
打开 GA06.html，在「只看镜片」查看右眼透明裸片。外上角小耳为入光端。选择「镜片拆解」可看前压圈和载架，光机位于框角内，示意图不显示其内部结构。普通视图可取消勾选「左眼平光片」查看空框。出光区为可选标注，位置与大小尚未标定。
Btai1-aperture.json 取自 Btai 1 镜架前框 STEP 中 X=0.7 mm 的镜圈开口，沿 Z、Y 平面取 360 个点。外缘和入光端按实拍图近似，厚度、安装间隙、眼距及弧臂均为概念值。未验证防护性能与光学配准。请勿按示意切割或更改波导。
原设计及照片由柳如烟的4号备胎发布于 https://oshwhub.com/sgsax/project_tiqnqiyt 。本版重新绘制镜片和框角。衍生结构示意沿用 CC BY-NC-SA 4.0 https://creativecommons.org/licenses/by-nc-sa/4.0/ 。头模和 Three.js 保留各自许可。
''')
f=Path('GA13/README.md')
s=f.read_text()
if 'optics/GA06.html' not in s:s=s.replace('## 文件怎么用','在总览顶部切换右眼裸片、内托和拆解，或打开[三维视图](optics/GA06.html#lens)。镜圈开口取自原版前框 STEP。外上角入光端参照作者的镜片照片绘制，厚度、外缘和框内装配位置仍需实测。\n\n## 文件怎么用')
f.write_text(s)
