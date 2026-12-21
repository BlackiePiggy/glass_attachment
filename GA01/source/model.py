"""GA01 tabletop optical jig. Millimetres. Run from this folder."""
import cadquery as c, math, json, os
from pathlib import Path
os.chdir(Path(__file__).parent)
root=Path('../CAD');root.mkdir(exist_ok=True)
F=35; D=33; T=1.1; clearance=.4; screen=-27-F
def B(x,y,z,w,d,h):return c.Workplane().box(w,d,h).translate((x,y,z))
def Z(x,y,z,d,h):return c.Workplane().circle(d/2).extrude(h).translate((x,y,z))
def X(x,y,z,d,l):return c.Workplane('YZ').circle(d/2).extrude(l).translate((x,y,z))
def R(s):return s.rotate((0,0,0),(0,0,1),45)
a=c.Assembly(name='GA01'); parts=[]; mesh=[]
dark='344960'; teal='048982'; pale='aabccc'; gold='dd8739'; glass='64cbde'
def put(id,s,col,move,group,op=1):
 v=s.val();assert v.isValid() and len(v.Solids())==1,id
 for k,o in parts:
  vol=v.intersect(o).Volume()
  assert vol<.001,(id,k,vol)
 parts.append((id,v));a.add(s,name=id,color=c.Color(*[int(col[i:i+2],16)/255 for i in (0,2,4)],op))
 if id.startswith('P'): c.exporters.export(s,str(root/(id+'.stl')),tolerance=.03,angularTolerance=.09)
 p,f=v.tessellate(.045,.12)
 mesh.append(dict(id=id,col='#'+col,move=move,g=group,a=op,p=[round(t,4) for q in p for t in q.toTuple()],f=[j for face in f for j in face]))
 print(id,round(v.Volume()/1000,3),flush=True)
base=B(-30,0,2,104,52,4).edges('|Z').fillet(4)
# moving saddle. Display face assumed 4 mm forward of bare post.
sled=B(screen-5.5,0,26,3,33,44).union(B(screen-5.5,0,7,11,43,6))
lens=B(-27,0,28,12,44,48).cut(X(-35,0,30,30,16)).cut(X(-34,0,30,D+clearance,10))
cap=B(-34,0,30,2,44,42).cut(X(-36,0,30,30,5))
for y in [-18.5,18.5]:
 for z in [13,47]:
  lens=lens.cut(X(-34,y,z,2,9))
  cap=cap.cut(X(-36,y,z,2.9,5))
# U pocket. lower edge z17.5, clear aperture 27x22
fork=B(0,0,23.75,37,6,39.5).union(B(0,0,8,37,10,8))
fork=fork.cut(B(0,0,33.5,27,14,29)).cut(B(0,0,32.5,30.5,T+.4,30))
for i in [-1,1]:
 y=i*17.5
 base=base.cut(c.Workplane().slot2D(15.4,3.4).extrude(8).translate((-67.5,y,-1)))
 sled=sled.cut(Z(screen-5.5,y,3,2.5,8))
 base=base.cut(Z(-27,i*15,-1,3.4,6)).cut(R(Z(i*11,0,-1,3.4,6)))
 lens=lens.cut(Z(-27,i*15,3,2.5,9))
 fork=fork.cut(Z(i*11,0,3,2.5,9))
put('P01_base',base,pale,[0,0,-13],0)
put('P02_slide',sled,dark,[-16,0,17],1)
put('E01_PCB',B(screen-2,0,30,1.6,26,26),teal,[-7,0,26],1)
put('E01_OLED',B(screen-.6,0,30,1.2,24,13),'102434',[-7,0,26],1)
put('E01_active',B(screen+.01,0,30,.02,21.74,11.18),'448b99',[-7,0,26],1)
put('P03_cell',lens,dark,[6,0,17],2)
put('P04_stop',cap,teal,[-16,0,22],2)
# Lens is a bounding approximation. Not a catalog prescription.
rad=36.03125
optic=c.Workplane("XY").moveTo(-5,0).radiusArc((-1,16.5),36.03125).lineTo(1,16.5).radiusArc((5,0),36.03125).close().revolve(360,(0,0),(1,0)).translate((-27,0,30))
put('L01_dummy',optic,glass,[-6,0,20],2,.62)
put('P05_holder',R(fork),teal,[17,0,13],3)
put('M01_plate',R(B(0,0,30,30,T,25)),glass,[17,0,44],3,.55)
for i in [-1,1]:
 for j,(x,y) in enumerate([(-67.5,17.5*i),(-27,15*i),(11*i/2**.5,11*i/2**.5)]):
  # bolts shown by root diameter, no thread
  put('S%d%s'%(j,'a' if i<0 else 'b'),Z(x,y,0,2.4,8).union(Z(x,y,-2.4,5.6,2.4)),gold,[0,0,-23],4)
 for n,z in enumerate([13,47]):
  put('T%d%s'%(n,'a' if i<0 else 'b'),X(-35,i*18.5,z,1.9,8).union(X(-37,i*18.5,z,4.5,2)),gold,[-21,0,22],2)
a.export(str(root/'GA01.step'))
Path('mesh.json').write_text(json.dumps(mesh,separators=(',',':')))
