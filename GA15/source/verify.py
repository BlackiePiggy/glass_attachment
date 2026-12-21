"""Independent EPro2 readback and approximate 2D copper check, not manufacturer DRC."""
from project import *
from shapely import affinity
from shapely.geometry import Polygon,Point,LineString,box
from shapely.ops import unary_union
def arc(a,b,sweep):
 if sweep==0 or a==b:return [b]
 t=math.radians(sweep);p=complex(*a);q=complex(*b);center=(p+q)/2+(q-p)*.5j/math.tan(t/2)
 n=max(4,math.ceil(abs(sweep)/3))
 return [((p-center)*complex(math.cos(t*i/n),math.sin(t*i/n))+center) for i in range(1,n)]
def curve(a,b,t):return [(w.real,w.imag) for w in arc(a,b,t) if isinstance(w,complex)]+[b]
def path(p,s=1):
 out=[]
 for _,x,y,a in steps(p):
  b=x*s,y*s
  if out and a:out.extend(curve(out[-1],b,a))
  else:out.append(b)
 return out
def boundaries(d):
 poly=[LineString(path(v['path'])) for _,v in d['o']['POLY'] if v['layerId']==11]
 return unary_union(poly)
def padshape(p):
 q=p['defaultPad'];x=p['centerX'];y=p['centerY']
 if q['padType']=='POLYGON':return Polygon(path(q['path'])).buffer(0)
 w=q['width']/2;h=q['height']/2
 if q['padType']=='RECT':g=box(-w,-h,w,h)
 else:
  assert q['padType']=='ELLIPSE';g=affinity.scale(Point(0,0).buffer(1),w,h)
 return affinity.translate(affinity.rotate(g,p['padAngle'],(0,0)),x,y)
def pads(d,docs):
 for ref,c in parts(d).items():
  f=docs[c['prop']['Footprint']]['o']
  for key,p in f['PAD']:
   g=padshape(p)
   if c['layerId']==2:g=affinity.scale(g,1,-1,origin=(0,0))
   g=affinity.translate(affinity.rotate(g,c['angle'],(0,0)),c['x'],c['y'])
   n=p['num']
   yield c['nets'].get(n,'-'),12 if p['layerId']==12 else c['layerId'],g,ref+'.'+n+'#'+key
def geometry(d,docs):
 o=d['o']
 for k,v in o['LINE']+o['ARC']:
  a=v['startX'],v['startY'];b=v['endX'],v['endY']
  if v['layerId'] in (1,2):
   yield v['netName'],v['layerId'],LineString([a]+curve(a,b,v.get('angle',0))).buffer(v['width']/2),''
 for k,v in o['VIA']:yield v['netName'],12,Point(v['centerX'],v['centerY']).buffer(v['viaDiameter']/2),''
 for k,v in o['PAD']:yield v['netName'],v['layerId'],padshape(v),v['num']+'#'+k
 for k,v in o['FILL']+o['TEARDROP']:
  p=v['path'][0] if isinstance(v['path'][0],list) else v['path']
  yield v['netName'],v['layerId'],Polygon(path(p)).buffer(0),''
 pours=dict(o['POUR'])
 for key,v in o['POURED']:
  p=pours.get(json.loads(key)[1])
  if not p:continue
  for fill in v['pourFill']:
   assert len(fill['path'])==1
   yield p['netName'],p['layerId'],(Polygon(path(fill['path'][0],10)).buffer(0) if fill['fill'] else LineString(path(fill['path'][0],10)).buffer(fill['strokeWidth']*5)),''
 yield from pads(d,docs)
def copper(d,docs):
 by=collections.defaultdict(list);holes=[];pins=[]
 for n,l,g,k in geometry(d,docs):
  if n=='-':n='NC_'+k
  for layer in ([1,2] if l==12 else [l]):by[n,layer].append(g)
  if l==12:holes.append((n,g))
  if k:pins.append((n,l,g,k))
 mesh={key:unary_union(gs) for key,gs in by.items()}
 shorts=[];gap=1e5
 for (n,l),g in mesh.items():
  for (n2,l2),g2 in mesh.items():
   if n>=n2 or l!=l2:continue
   gap=min(gap,g.distance(g2))
   if g.intersects(g2):shorts.append((n,n2,l,round(g.intersection(g2).area,3),tuple(round(a,2) for a in g.intersection(g2).bounds)))
 def pieces(g):return list(g.geoms) if hasattr(g,'geoms') else [g]
 shapes={(n,l,i):p for (n,l),g in mesh.items() for i,p in enumerate(pieces(g))}
 groups={k:k for k in shapes}
 def find(n,l,g):
  return next(groups[k] for k,p in shapes.items() if k[:2]==(n,l) and g.intersects(p))
 for n,g in holes:
  a,b=find(n,1,g),find(n,2,g)
  if a!=b:groups={k:(a if v==b else v) for k,v in groups.items()}
 clusters=collections.defaultdict(list)
 for n,l,g,k in pins:clusters[find(n,l if l!=12 else 1,g)].append(k)
 return sorted((k[0],sorted(v)) for k,v in clusters.items()),shorts,gap
def audit(src):
 old,ob=read(src);new,nb=read(root/(title+'.epro2'));assert len(old)==len(new) and old.keys()==new.keys()
 for k,v in old.items():
  d=new[k]
  assert d['type']==v['type']
  if d['type'] not in ['PCB','BOARD','SCH','SCH_PAGE']:assert d['rows']==v['rows']
  for typ in ('WIRE','PAD_NET','NET','LAYER_PHYS','LAYER','RULE'):
   assert d['o'][typ]==v['o'][typ]
  if d['type']=='PCB' and d not in [nb[i] for i in (2,6,9,12)]:
   for typ in ('LINE','ARC','POLY','FILL','POUR','POURED','VIA','PAD','TEARDROP','FPC_FILL'):assert d['o'][typ]==v['o'][typ]
  if d['type']=='SCH_PAGE':assert d['o']['COMPONENT']==v['o']['COMPONENT']
 for p in [parts(nb[3]),parts(new['92bd496f97e99cd5'])]:assert all(p[r]['prop']['Add into BOM']=='no' for r in omit)
 assert parts(nb[7])['U1']['prop'].get('Add into BOM')!='no'
 print('DOCS',len(new),'PCBs',len(nb),'DNP H4',omit)
 rows=[];ok=True
 from shapely.ops import polygonize
 for i in [12,9,6,2]:
  code=spec[i][0];a,s0,gap0=copper(ob[i],old);b,s1,gap1=copper(nb[i],new)
  print(code,'min space (mil)',round(gap0,4),round(gap1,4),'shorts',s0[:4],s1[:4])
  print('groups',len(a),len(b),'same',a==b)
  if a!=b:print('diff',[(n,v[:3]) for n,v in b if (n,v) not in a])
  for n,v in b:
   ids=sorted(set(x.split('#')[0] for x in v))
   rows.append([code,n,' / '.join(ids),len(v),'相同' if (n,v) in a else '检查'])
  multi=collections.Counter(n for n,v in b)
  print('split',[(n,v[:2]) for n,v in b if multi[n]>1])
  outline=boundaries(nb[i]);polys=list(polygonize(outline))
  print('polygons',len(polys),'length',outline.length,'dangling',outline.length-sum(x.length for x in polys))
  assert len(polys)==1 and all(polys[0].contains(g) for _,_,g,_ in geometry(nb[i],new))
  x,y,X,Y=outline.bounds
  print('size',round((X-x)*.0254,3),round((Y-y)*.0254,3))
  if a!=b or s1 or len(polys)!=1 or abs(outline.length-polys[0].length)>.01:ok=False
  v=[(c['x'],c['y']) for c in parts(nb[i]).values()]
  print('distance',round(math.dist(*v)*.0254,3))
 table(root/'软板铜连接.csv',['分板','网络','同一铜区端点（# 库焊盘合并显示）','含重复焊盘数','与原版分组对比'],rows)
 assert ok
 items=[]
 for i,(code,desc,io,note) in spec.items():
  if code.startswith('X'):continue
  for ref,c in sorted(parts(nb[i]).items()):
   p=c['prop'];dev=p.get('Device')
   a=meta(new[dev]) if dev in new else {}
   attrs=dict(a.get('attributes',{}),**p)
   model=attrs.get('Manufacturer Part') or a.get('title','')
   state='DNP 不装' if code=='H4' and ref in omit else ('按需选用' if code.startswith('P') else '原版保留，待核')
   items.append([code,desc,ref,state,model,attrs.get('Value',''),'正面' if c['layerId']==1 else '背面',p.get('Unique ID','')])
 table(root/'装配位号核对.csv',['编号','板名','位号','A1 处置','实例优先型号','值','装配面','原唯一 ID'],items)
 print('Mapped components',len(items),'Review only, not an order BOM.')
if __name__=='__main__':audit(Path(sys.argv[1]) if len(sys.argv)>1 else original)
