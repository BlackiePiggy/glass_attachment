import cadquery as cq,glob,csv,os
with open('GA13/analysis/STEP外形核对.csv','w',encoding='utf-8-sig') as f:
 c=csv.writer(f);c.writerow(['原版零件','实体数','X包围盒 mm','Y包围盒 mm','Z包围盒 mm','几何有效'])
 for p in sorted(glob.glob('GA13/original/STEP/*.STEP')):
  q=cq.importers.importStep(p);s=cq.Compound.makeCompound(q.vals());b=s.BoundingBox()
  row=[os.path.basename(p),len(s.Solids()),*[round(n,3) for n in [b.xlen,b.ylen,b.zlen]],s.isValid()];print(row);c.writerow(row)
