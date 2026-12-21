import cadquery as q
for f in ['镜架前框','镜架前框盖']:
 s=q.importers.importStep('GA13/original/STEP/'+f+'.STEP').val()
 def b(o):
  g=o.BoundingBox();return [round(n,2) for n in [g.xmin,g.xmax,g.ymin,g.ymax,g.zmin,g.zmax]]
 print(f,b(s))
 for x in sorted(s.Faces(),key=lambda x:-x.Area())[:14]:
  print(round(x.Area()),x.geomType(),b(x),len(x.Wires()))
