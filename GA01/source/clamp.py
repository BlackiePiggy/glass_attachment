"""C1 temple coupon, mm. W and H are measured on a straight sacrificial bar."""
import os, cadquery as c
from pathlib import Path
os.chdir(Path(__file__).parent)
W,H=4,8
pad=.8
gap=W+2*pad; Z=H/2+.8;L=20
assert W>=2 and H>=3
def b(x,z,a,h):return c.Workplane().box(a,L,h).translate((x,0,z))
def hole(x,y,z,d,l):return c.Workplane('YZ').circle(d/2).extrude(l).translate((x,y,z))
left=b(-gap/2-2,0,4,2*Z+12)
right=b(gap/2+3,0,6,2*Z+12)
for s in [-1,1]:
 z=s*(Z+3)
 left=left.union(b(-gap/4,z,gap/2,6)).cut(hole(-gap/2-5,0,z,2.9,7+gap/2))
 right=right.union(b(gap/4,z,gap/2,6)).cut(hole(-1,0,z,2,6+gap/2))
 right=right.cut(hole(gap/2+1.5,6*s,0,1.6,6))
a=c.Assembly(name='C1'); li=[]
def add(s,n,color,do=False):
 assert s.val().isValid()
 for p in li:assert p.intersect(s.val()).Volume()<.001
 li.append(s.val());a.add(s,name=n,color=c.Color(color))
 if do:c.exporters.export(s,'../CAD/'+n+'.stl')
add(left,'C01_inner','steelblue',True);add(right,'C02_outer','teal',True)
add(c.Workplane().box(W,36,H),'mock_temple','gray')
for sign,key in [(-1,'a'),(1,'b')]:
 add(b(sign*(W+pad)/2,0,pad,H),'soft_pad_'+key,'green')
a.export('../CAD/C1.step')
