from verify import *
from html import escape
docs,b=read(root/(title+'.epro2'))
s=['''<!doctype html><html lang="zh"><meta charset="utf-8"><title>GA15 右眼雪镜 · A1 试装纸样</title><style>@page{size:A4;margin:0}html,body{margin:0;background:#eee}svg{display:block;margin:auto;background:#fff;font-family:"PingFang SC","Microsoft YaHei",sans-serif;print-color-adjust:exact}</style><svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="296mm" viewBox="0 0 210 296">''']
dark='#112e3e';teal='#007965';grey='#405f6d';orange='#b85016';blue='#395bb0'
def text(x,y,t,sz=3,col=grey,wt=400,anchor='start'):
 s.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{sz}" fill="{col}" font-weight="{wt}">{escape(t)}</text>')
def line(x,y,u,v,w=.25,col='#bacacf'):
 s.append(f'<path d="M{x} {y}L{u} {v}" stroke="{col}" stroke-width="{w}"/>')
def dot(x,y,r,col):s.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col}"/>')
def board(i,cx,top):
 d=b[i];x,y,X,Y=boundaries(d).bounds
 pt=lambda a,b:(cx+(a-(x+X)/2)*.0254,top+(Y-b)*.0254)
 def pair(a,b):return '%.4f,%.4f'%pt(a,b)
 for _,v in d['o']['POLY']:
  if v['layerId']==11:s.append('<polyline stroke="#102832" stroke-width=".21" fill="none" points="'+' '.join(pair(*p) for p in path(v['path']))+'"/>')
 if i in (12,9,5,2,6):
  for _,v in d['o']['LINE']+d['o']['ARC']:
   if v['layerId']!=1:continue
   a=v['startX'],v['startY'];q=v['endX'],v['endY']
   s.append('<polyline stroke="#d9e5e5" fill="none" stroke-width="%.3f" points="'%(v['width']*.0254)+' '.join(pair(*p) for p in [a]+curve(a,q,v.get('angle',0)))+'"/>')
 for r,c in parts(d).items():
  if r=='USB2':
   for _,e in docs[c['prop']['Footprint']]['o']['POLY']:
    if e['layerId']==11:
     assert c['angle']==-90 and c['layerId']==1
     s.append('<polyline stroke="#102832" stroke-width=".21" fill="none" points="'+' '.join(pair(c['x']+v,c['y']-u) for u,v in path(e['path']))+'"/>')
  if not r.startswith(('CN','GT-','H1','SW','U52')):continue
  col=teal if c['layerId']==1 else blue
  a,e=pt(c['x'],c['y']);f=docs[c['prop']['Footprint']]['o']
  for _,p in f['PAD']:
   if p['num']!='1':continue
   p1=complex(p['centerX'],p['centerY']*(1 if c['layerId']==1 else -1))*complex(math.cos(math.radians(c['angle'])),math.sin(math.radians(c['angle'])))
   q,u=pt(c['x']+p1.real,c['y']+p1.imag)
   line(a,e,q,u,.24,col);dot(q,u,.44,orange)
  dot(a,e,.51,col)
def hdr(x,y,code,txt):
 text(x,y,code,3.8,teal,700);text(x+9,y,txt,3.45,dark,600)
def spacing(i):
 return '插座中心距 %.2f mm'%(math.dist(*[(v['x'],v['y'])for v in parts(b[i]).values()])*.0254)
def col(i,cx,code,txt,lines):
 hdr(cx-25,45,code,txt);board(i,cx,51)
 for k,t in enumerate(lines):text(cx,131+k*5,t,2.8,grey,400,'middle')
text(12,12,'SNOWHUD     /     GA15     +     A1                                    BTAI 1     /     FIT CHECK',3,teal,700)
text(12,23,'右眼雪镜   /   试装纸样',7,dark,650)
text(12,31,'A4 竖向 · 100% 实际大小 · 关闭适应页面 · 沿深色板框剪裁',3.15)
line(146,21,196,21,.36,dark)
for j in range(11):line(146+j*5,21,146+j*5,21-(3 if j%5==0 else 1.5),.3,dark)
text(171,15,'50 mm',3.5,dark,600,'middle');text(171,28,'打印后先用尺复核',3,grey,400,'middle')
line(12,36,198,36)
col(12,42,'F1','跨扣软板',['上端 CN8 接 R1 · CN9','下端 CN4 接 H1 · CN3',spacing(12)])
col(9,105,'R2','右眼光机软板',['右端 CN1 接右眼模组','左端 CN6 接 R1 · CN1',spacing(9)])
col(5,168,'H3','主机内相机线',['上端 CN2 接 IMX219','下端 CN3 接 H1 · CN2','保留原四层走线'])
line(12,147,198,147)
hdr(16,156,'R1','镜框驱动板');board(7,51,162)
text(16,175,'左端 CN1 朝上竖装，右端 CN9 接 F1。',2.85)
hdr(112,156,'H4','按键与音频');board(3,145,162)
text(112,175,'仅本板 U77、U1、U2、C109 不装。',2.85)
hdr(16,187,'H5','盒内控制线');board(6,51,192)
hdr(112,187,'H6','盒内电池线');board(2,153,192)
text(16,225,'左端接 H2 · CN2，右端接 H4 · CN1。',2.85)
text(112,225,'左端 CN3 接 H2 · CN4，右端为电池触点。',2.85)
line(12,231,198,231)
hdr(16,240,'H1','主机上板');board(13,49,245)
hdr(112,240,'H2','主机下板');board(11,145,245)
text(16,265,'CN4 为 3.3 V，禁止接电池。',2.85,orange,600)
text(112,265,'CN4 为 VBAT，插合前确认极性。',2.85,orange,600)
line(12,271,198,271)
for x,col0,t in [(13,teal,'正面器件中心'),(49,blue,'背面器件中心'),(85,orange,'1 脚位置')]:
 dot(x,278,.8,col0);text(x+3,279,t,2.9,dark)
text(198,279,'全部按 PCB 顶视图投影',2.9,dark,500,'end')
text(12,287,'仅供剪纸试装。浅灰线为部分顶层走线，点位取自封装。未验证插合面、折弯半径与装配间隙。',2.7)
s.append('</svg></html>')
(root/'GA15-fit.html').write_text(''.join(s))
