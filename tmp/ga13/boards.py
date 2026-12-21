from parse import *
import csv,math,os,re,pathlib
from pathlib import Path
target=Path('../../GA13');out=target/'analysis';work=target/'SnowHUD-R0'
def table(name,cols,items):
 with open(name,'w',encoding='utf-8-sig',newline='') as f:
  w=csv.writer(f);w.writerow(cols);w.writerows(items)
decisions={
13:('保留','V821 与存储','主板上下层作为一套移动。保留 USB、FEL、天线净空和散热空间。U5 的库名不足以判断 WBX 固件兼容性。U27 与镜像标识不一致。'),
11:('保留','供电与音频','保持双 BTB 配对和板间距，保留 U19、CH582F 与调试座。下板 CN4 接 VBAT，上板同名 CN4 是 3.3 V，两者不能互换。'),
0:('台架','先验证右眼','V1.1 双输出用于基准试亮。先通过实物朝向判定 CN1 与 CN2 的眼别。两路复位和参考时钟网络有差异，不能凭编号选择。'),
12:('对照','单目主板排线','单目候选路径第一段。核查上层 CN3 对 CN4、CN8 对小板 CN9 的实物配对。按网络映射，不能假定相同数字相接。'),
7:('对照','单目驱动小板','保留原有显示电源、电平转换、时钟、光感、功放与开关。将板放在右侧独立承力的外壳中，先核对装配空间和连接器面向。'),
9:('改形','右眼显示 FPC','以左侧单目排线为参照，按右眼出线方向画新轮廓。CN6.6 为 JBD_CS_FLASH，CN1.13 为 JBD_CS_FLASH1，须先追线确认是否有意隔离。检查 15–18 号供电焊盘，先验证负压。'),
5:('保留','IMX219 延长板','原板为四层。优先移动相机支座来匹配原长度。若改长度，保留参考平面并让板厂按叠层重新计算差分阻抗。CN3 对主板，CN2 对模组，需模组针表。'),
3:('选装','右侧功放与按键','保留功放和需要的按键。移除马达负载，U77、U1、U2、C109 仅列为不装候选，检查软件依赖。SW2 为 1.8 V 与 AI_BTN，不能统一当接地键。'),
6:('核对','开机与控制','与下层 CN2、右侧小板 CN1 对照。排线网络名和主板的 CH_PA 等 GPIO 名不同。实测信号后才决定是否加外置按键。'),
4:('选装','触摸排线','戴手套优先机械按键。先确认 CH582F 与现有固件是否依赖触摸，再决定省略。'),
1:('核对','双扬声器','按两个功放输出分别连接 1306。保留 OUTP 与 OUTN，不将负端并入地。核实接插件和扬声器阻抗。'),
2:('核对','电池供电','原主电源 FPC 有 VBAT 和 GND。外置电池先核供电极性、负载压降与防反接，勿将 NTC 当电源脚。'),
16:('核对','电池保护','保留保护路径并确认电池包的保护和温度检测。先用台架供电。更换容量时复核 CW2015 曲线，未验证充电温度保护前不接电池充电。'),
15:('参考','组合文档','包含大量重复电路。确认与各分板的关系前，不计入整机采购量。'),
14:('参考','钢网','主板钢网参考。不要视为独立功能板。'),
8:('参考','光机测试','测试用途，单独确认适配性。'),
10:('参考','测试文档','不纳入首版打样。')}
def geom(d):
 o=d['obj'];z=[];outlines=[]
 for k,v in o['POLY']:
  if v['layerId']!=11:continue
  p=v['path']
  if not p or isinstance(p[0],str):continue
  x,y=p[0:2];z.append((x,-y));line='M%.2f %.2f'%(x,-y);i=2
  while i<len(p):
   if p[i]=='L':i+=1
   if p[i]=='ARC':
    ang,x2,y2=p[i+1:i+4];i+=4
    r=math.hypot(x2-x,y2-y)/(2*max(1e-8,abs(math.sin(math.radians(ang/2)))))
    line+=' A%.3f %.3f 0 %s %s %.3f %.3f'%(r,r,int(abs(ang)>180),int(ang<0),x2,-y2)
   elif isinstance(p[i],str):break
   else:
    x2,y2=p[i:i+2];i+=2;line+=' L%.2f %.2f'%(x2,-y2)
   z.append((x2,-y2));x,y=x2,y2
  outlines.append(line)
 tracks=[[v['layerId'],v['netName'],round(v['width'],2),*[round(v[key]*sg,2) for key,sg in [('startX',1),('startY',-1),('endX',1),('endY',-1)]]] for k,v in o['LINE'] if v and v['layerId'] in (1,2,15,16,17,18)]
 if not z:z=[(t[3],t[4]) for t in tracks] or [(0,0),(100,50)]
 xs,ys=zip(*z);return [min(xs),min(ys),max(xs)-min(xs),max(ys)-min(ys)],outlines,tracks
boards=[];cs=[];ps=[];mark=[]
for i,(action,goal,note) in decisions.items():
 d=pcb[i];o=d['obj'];nm=d['name'];layer=sum(v['use'] and v['layerType'] in ['TOP','BOTTOM','PLANE','SIGNAL'] for k,v in o['LAYER'])
 box,lines,tracks=geom(d);parts=[]
 for v in d['c'].values():
  a=v['attrs'];at=v['att'];ref=v['ref'];dev=v['dev'];spec=a.get('Manufacturer Part') or at.get('Manufacturer Part') or dev;value=a.get('Value') or at.get('Value','');fp=v['fp']
  msg='器件库和实例不同，先核对' if a.get('Manufacturer Part') and a['Manufacturer Part']!=at.get('Manufacturer Part') else ''
  if i==3 and ref in ['U77','U1','U2','C109']:msg='无马达版不装候选，先核实依赖'
  if i==13 and ref=='U27':msg='镜像设备树与器件库不同'
  if i==13 and ref=='U5':msg='库名不能区分 WBX 和 WXX'
  side={1:'正面',2:'背面'}.get(v['layerId'],'其他')
  cs.append([nm,ref,spec,value,fp,dev,side,msg])
  pins=sorted(v['nets'].items(),key=lambda p:int(p[0]) if p[0].isdigit() else 10000)
  for no,net in pins:ps.append([nm,ref,no,net,side,spec])
  parts.append([ref,spec or '',value or '',fp,side,round(v['x'],2),round(-v['y'],2),pins,msg])
 for k,v in o['PAD']:
  if v:ps.append([nm,'独立焊盘',v.get('num'),v.get('netName'),v.get('layerId'),''])
 mark.append([nm,action,goal,layer,len(parts),note])
 boards.append(dict(name=nm,tag=action,goal=goal,note=note,layers=layer,box=box,path=lines,tracks=tracks,parts=parts))
print(len(cs),len(ps),[(b['name'],len(b['parts']),len(b['tracks'])) for b in boards])
table(out/'全工程器件对照.csv',['板名','位号','实例优先型号','数值','PCB封装','原库名','面','说明'],cs)
table(out/'全工程焊盘网络.csv',['板名','位号','焊盘','PCB网络','面或独立焊盘层号','型号'],ps)
table(work/'改板清单.csv',['工程板名','建议','用途','启用铜层','PCB实例数','改动及验证'],mark)
data=json.dumps(boards,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
Path('model.json').write_text(data)
