"""Offline Btai1 -> GA15 bench variant. Input is the unmodified GA13 archive."""
from pathlib import Path
import json,zipfile,collections,math,hashlib,sys,csv,copy,argparse
root=Path(__file__).resolve().parents[1]
title='GA15-A1-SnowHUD'
original=next((root.parent/'GA13/original/EDA').glob('*.epro2'),None)
def dump(x):return json.dumps(x,separators=(',',':'),ensure_ascii=False)
def table(path,head,body):
 with open(path,'w',encoding='utf-8-sig',newline='') as f:
  w=csv.writer(f);w.writerow(head);w.writerows(body)
def read(file):
 with zipfile.ZipFile(file) as z:
  assert not z.testzip()
  raw=z.read(next(n for n in z.namelist() if n.endswith('.epru')))
 docs={};boards=[]
 for row in raw.split(b'\n'):
  h,v=row.removesuffix(b'|').split(b'||',1)
  h=json.loads(h);v=json.loads(v or b'null')
  t=h['type']
  if t=='DOCHEAD':
   doc=docs[v['uuid']]={'h':v,'type':v['docType'],'rows':[],'o':collections.defaultdict(list)}
   if v['docType']=='PCB':boards.append(doc)
  doc['rows'].append([h,v,row])
  if v is not None:doc['o'][t].append((h.get('id'),v))
 return docs,boards
def meta(d):return d['o']['META'][0][1]
def parts(d):
 c={k:dict(v,prop=dict(v.get('attrs',{})),nets={})for k,v in d['o']['COMPONENT']}
 for k,v in d['o']['ATTR']:
  if v['parentId'] in c:c[v['parentId']]['prop'][v['key']]=v['value']
 for k,v in d['o']['PAD_NET']:
  _,pid,n,*extra=json.loads(k)
  if pid in c:c[pid]['nets'][n]=v['padNet'] or '-'
 return {v['prop']['Designator']:dict(v,id=k)for k,v in c.items() if 'Designator' in v['prop']}
def steps(p):
 j=0
 while j<len(p):
  if p[j]=='L':j+=1
  a=0
  if p[j]=='ARC':a=p[j+1];j+=2
  assert isinstance(p[j],(float,int)) and isinstance(p[j+1],(float,int)),p[:12]
  yield j,p[j],p[j+1],a
  j+=2
def stretch(d,mid,mm,count):
 dy=round(mm/.0254,4)
 def shift(y):
  return round(y+dy,4) if y!=None and y>mid else y
 def path(p,scale=1):
  if p[0]=='R':
   assert p[5]==0 or p[2]<mid
   if p[2]-p[4]<mid<p[2]:p[4]=round(p[4]+dy,4)
   p[2]=shift(p[2]);return
  prev=None
  for j,x,y,a in steps(p):
   if prev and (prev[1]*scale-mid)*(y*scale-mid)<0:
    assert not a and abs(x-prev[0])*scale<.01
   if y*scale>mid:p[j+1]=shift(y) if scale==1 else y+dy/scale
   prev=x,y
 n=0
 for k,items in d['o'].items():
  for _,v in items:
   if k in ['POLY','TEARDROP']:path(v['path'])
   elif k in ['FILL','FPC_FILL','POUR']:
    for p in v['path']:path(p)
   elif k=='POURED':
    for pf in v['pourFill']:
     for p in pf['path']:path(p,10) # EPro2 cached ground copper uses 10 mil units
   elif k in ['LINE','ARC']:
    if (v['startY']-mid)*(v['endY']-mid)<0:
     assert k=='LINE' and v['startX']==v['endX']
     n+=1
    for f in ['startY','endY']:v[f]=shift(v[f])
   elif k in ['VIA','PAD']:v['centerY']=shift(v['centerY'])
   elif k=='IMAGE':v['startY']=shift(v['startY']) # relative image paths
   elif k in ['COMPONENT','ATTR','STRING']:v['y']=shift(v['y'])
   else:assert not set(v).intersection(['y','startY','centerY','path','endY']),k
 assert n==count
# Code, location and operation. Preserve document UUIDs, footprints, and all pairing relationships.
spec={
13:('H1','主机上板 V821','CN2 - H3 CN3  /  CN3 - F1 CN4  /  CN4 3V3','主机内，保留六层原布线'),
11:('H2','主机下板 JL7016','CN4 VBAT - H6 CN3  /  CN2 - H5','主机内，保留四层原布线'),
5:('H3','前置相机 IMX219','CN3 - H1 CN2  /  CN2 - IMX219','主机内部，保留四层相机排线'),
3:('H4','主机按键及功放','CN1 - H5  /  DNP U77 U1 U2 C109','保留铜与焊盘，仅本板四个位号不装'),
6:('H5','主机控制排线','H2 CN2 - H4 CN1','主机内，缩短原跨镜腿控制排线，核对 GPIO'),
2:('H6','主机电池线','CN3 - H2 CN4  /  VBAT','主机内，缩短原电池线，保留两端和双面供电'),
16:('H7','电池保护板','VBAT  /  GND','保留保护板，未变更充电和容量配置'),
12:('F1','单跨接软板','H1 CN3 - CN4   /   CN8 - R1 CN9','唯一跨扣软板，双面，主机到右侧镜框'),
7:('R1','右框单目驱动板','CN1 - R2 CN6  /  CN9 - F1 CN8','原单目长板竖装，CN1 朝上，保留 SW1 和 SW2'),
9:('R2','右眼光机软板','R1 CN1 - CN6   /   CN1 - MYVU R','框内短接，右眼方向及插合面待实测'),
1:('P1','扬声器引线','LOCAL SPK','音频支路，按单侧独立连接，不跨扣'),
4:('P2','触摸支路','LOCAL TOUCH','选装，检查固件依赖'),
0:('X1','双目旧版','REF','原双目板，仅对照'),
8:('X2','光机测试','REF','测试参考'),
10:('X3','测试文档','REF','测试参考'),
14:('X4','原主板钢网','REF','原钢网参考，不用于本版装配'),
15:('X5','原组合板','REF','原组合板，不作拼版或采购依据')}
omit=['U77','U1','U2','C109']
def dnp(d,sch):
 a=parts(d);b=parts(sch)
 template=next(v for k,v in sch['o']['ATTR'] if v['key']=='Device')
 for r in omit:
  assert a[r]['prop']['Unique ID']==b[r]['prop']['Unique ID']
  assert 'Add into BOM' not in b[r]['prop']
  a[r]['attrs'].update({'Add into BOM':'no','GA15 Assembly':'DNP'})
  # parts() retains reference to the original component's attrs.
  h=sch['rows'][0][0];h['ticket']+=1
  key=hashlib.sha256(('GA15-DNP-'+r).encode()).hexdigest()[:16]
  v=dict(template,parentId=b[r]['id'],key='Add into BOM',value='no',keyVisible=False,valueVisible=False,x=None,y=None,zIndex=-1)
  sch['rows'].append([{'type':'ATTR','ticket':h['ticket'],'id':key},v,None])
 assert [v['attrs'].get('Add into BOM') for _,v in d['o']['COMPONENT'] if v['attrs'].get('GA15 Assembly')]==['no']*4
def internal(d,power):
 # Remove the long runs formerly spanning two temples. Work in native mil units.
 dx,left,right=(4500,4200,4200) if power else (5350,4220,1170)
 def move(x,y):
  if x==None or y==None:return x,y
  return round(x-(dx if x>5000 else 0),4),round(y+((left if x<5000 else right) if y<(-5200 if power else (-5300 if x<5000 else -2240)) else 0),4)
 def path(p,scale=1):
  if p[0]=='R':
   p[1:3]=move(*p[1:3]);return
  for j,x,y,a in steps(p):
   if scale==1:p[j:j+2]=move(x,y)
   else:
    p[j]=x-(dx/scale if x*scale>5000 else 0)
    p[j+1]=y+((left if x*scale<5000 else right)/scale if y*scale<(-5300 if x*scale<5000 else -2240) else 0)
 o=d['o'];drop=set()
 if power:
  # Replace the eight long chains on the two outer copper layers. Keep end fanouts and width.
  ends=collections.defaultdict(dict);bank=[]
  for key,v in o['LINE']:
   a=(v['startX'],v['startY']);b=(v['endX'],v['endY'])
   inside=lambda p:-5200<p[1]<-1000
   if not (inside(a) or inside(b)):continue
   drop.add(key)
   if inside(a) and inside(b):bank.append((key,v));continue
   x,y=b if inside(a) else a
   assert v['width']==30
   ends[v['layerId'],x>5000,v['netName']][y<-5200]=(key,v,(x,y))
  assert len(ends)==8
  def line(obj,p,q):
   key,v=obj[:2];drop.remove(key);v.update(startX=p[0],startY=p[1],endX=q[0],endY=q[1])
  for (layer,side,net),pair in ends.items():
   p=pair[True][2];q=pair[False][2]
   if p[0]==q[0]:line(pair[True],p,q)
   else:
    # Raw coordinates on the lower shoulder are moved up 4200 mil below.
    step=abs(p[0]-q[0]);assert abs(step-1.8)<1e-4
    m=(p[0],-1100);n=(q[0],round(-1100+step,4))
    k,v=next((k,v)for k,v in bank if k in drop and v['layerId']==layer and v['netName']==net and v['width']==30)
    line(pair[True],p,m);line((k,v),m,n);line(pair[False],n,q)
  for key,v in o['VIA']:
   if -5200<v['centerY']<-1000:drop.add(key)
  for key,v in o['TEARDROP']:
   if drop.intersection(v['refs']):drop.add(key)
  # Close a sub-mil gap at CN3 on original outline.
  outline=[v['path']for _,v in o['POLY'] if v['layerId']==11]
  outline[1][:2]=outline[0][-2:]
 else:
  # Trim a redundant partial line on the old H5 top-right corner.
  outline=[v['path']for _,v in o['POLY'] if v['layerId']==11]
  assert outline[1][-4:-2]==outline[0][-2:]
  del outline[1][-2:]
 valid={k for k,v in o['POUR']}
 for h,v,row in d['rows']:
  k=h['type'];key=h.get('id')
  if not v or key in drop:continue
  if k=='POURED':
   if json.loads(key)[1] not in valid:drop.add(key);continue
   for pf in v['pourFill']:
    for p in pf['path']:path(p,10)
  if k=='POLY' and v['layerId']==4:
   # Non-board drawings inherited from the original panel, far outside all outlines.
   p=v['path']
   if p[0]=='R' and p[2]-p[4]>0 or p[0]!='R' and min(y for _,x,y,a in steps(p))>0:drop.add(key)
  if k=='POLY' and v['layerId'] in (3,11):path(v['path'])
  if k=='FPC_FILL':
   for p in v['path']:path(p)
  if k=='TEARDROP':path(v['path'])
  if k in ('COMPONENT','ATTR','STRING'):
   if k=='STRING' and power and v['text']=='POWER' and v['y']>-5600:drop.add(key);continue
   if k=='STRING' and v['layerId']==13:v.update(x=1250,y=-650)
   if k=='STRING' and power and v['text']=='H1':drop.add(key)
   v['x'],v['y']=move(v['x'],v['y'])
  if k in ('VIA','PAD'):v['centerX'],v['centerY']=move(v['centerX'],v['centerY'])
  if k in ('LINE','ARC'):
   for a in ('start','end'):v[a+'X'],v[a+'Y']=move(v[a+'X'],v[a+'Y'])
 d['rows']=[r for r in d['rows'] if r[0].get('id') not in drop]

def build(src,out,f1,r2):
 assert 0<=f1<=32 and 0<=r2<=15 and src.resolve()!=out.resolve()
 docs,boards=read(src)
 assert len(boards)==17 and boards[12]['h']['uuid']=='0970ec3a5bfcbe56' and boards[9]['h']['uuid']=='764644e5dd9f3472'
 stretch(boards[12],1900,f1,16);stretch(boards[9],6850,r2,12)
 internal(boards[6],False);internal(boards[2],True)
 docs['92bd496f97e99cd5']['rows'][0][0]['ticket']=max(h['ticket'] for doc in docs.values() for h,_,_ in doc['rows'])
 dnp(boards[3],docs['92bd496f97e99cd5'])
 for _,v in docs['92bd496f97e99cd5']['o']['TEXT']:
  if v['value']=='x轴线性马达':v.update(value='GA15  DNP  U77 / C109 / U1 / U2',fontSize=31)
 for sid,changes in {'ab4b582663b9420a':{320:'F1    R1 / CN9',930:'F1    H1 / CN3'},'b9a7ecc4aea9a32e':{287:'R2   MYVU-R   CHECK PIN 1',297:'R2   R1 / CN1'},'c97ac3ce9b4b5c22':{390:'H3   IMX219',990:'H3   H1 / CN2'}}.items():
  # annotate by connector position, checked below
  page=next(d for d in docs.values() if d['type']=='SCH_PAGE' and meta(d)['schematic']==sid)
  for k,v in page['o']['TEXT']:
   if v['x'] in changes:v.update(value=changes[v['x']],fontSize=29)
 rows=[]
 for idx,(code,name,io,note) in spec.items():
  d=boards[idx];m=meta(d);u=m['board'];old=meta(docs[u])['title'] if u else m['title']
  m['title']=code+' '+name
  if u:
   meta(docs[u]).update(title=m['title'],zIndex=list(spec).index(idx)+1)
   sch=next(doc for doc in docs.values() if doc['type']=='SCH' and meta(doc)['board']==u)
   meta(sch)['title']=code+' SCH'
  rows.append([code,name,old,io,note,d['h']['uuid']])
  if code.startswith('X'):continue
  for _,v in d['o']['STRING']:
   if v['layerId']==13:
    v.update(text='A1  '+code+'   '+io,fontFamily='default',fontSize=48,strokeWidth=6)
    if idx==9:v.update(x=3500,y=8680+round(r2/.0254,4))
    if idx==12:v.update(x=1530,y=1650)
   elif idx in [9,12] and v['layerId'] in (3,4):
    v.update(text='A1-'+code,fontFamily='default',fontSize=49,strokeWidth=6)
 table(root/'分板装配.csv',['编号','本版','原板','连接提示','装配范围','PCB UUID'],rows)
 # untouched records remain byte identical, including tombstones and the final line delimiter convention
 chunk=[]
 for d in docs.values():
  for h,b,old in d['rows']:
   if old and d['type'] not in ('BOARD','PCB','SCH','SCH_PAGE'):chunk.append(old);continue
   if old:
    h0,v0=old.removesuffix(b'|').split(b'||',1)
    if json.loads(h0)==h and json.loads(v0 or b'null')==b:chunk.append(old);continue
   chunk.append((dump(h)+'||'+dump(b)+'|').encode())
 with zipfile.ZipFile(src) as z,zipfile.ZipFile(out,'w',8,compresslevel=6) as dst:
  for name in z.namelist():
   data=z.read(name)
   if name=='project2.json':
    p=json.loads(data);p['title']=out.stem
    p['introduction']='GA15 A1 右眼单目台架版。主机前置 IMX219，F1 唯一跨扣，H4 去马达。未完成 DRC 与实物验证。'
    p['description']='# GA15 SnowHUD A1\n\n基于 [Btai1 · 柳如烟的4号备胎](https://oshwhub.com/sgsax/project_tiqnqiyt)，CC BY-NC-SA 4.0。\n\nH1 CN3 → F1 → R1 → R2 → 右眼。H1 CN2 → H3 → IMX219。F1 直线段增量 %g mm，R2 增量 %g mm。H4 的 U77、U1、U2、C109 不装。X 开头仅作参考。待实配、重铺铜和 DRC，禁止直接发板。\n\n---\n\n## 原作者说明（原版）\n\n'%(f1,r2)+p['description']
    data=dump(p).encode()
   if name.endswith('.epru'):data=b'\n'.join(chunk);name=out.stem+'.epru'
   dst.writestr(name,data)
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--base',type=Path,default=original);p.add_argument('--f1',type=float,default=20);p.add_argument('--r2',type=float,default=4)
 a=p.parse_args();assert a.base,'--base path to Btai1.epro2 required'
 build(a.base,root/(title+'.epro2'),a.f1,a.r2)
