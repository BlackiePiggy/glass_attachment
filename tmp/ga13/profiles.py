exec(open('tmp/ga13/look.py').read().split(' for x in sorted')[0]+'''
 for i,x in enumerate(sorted(s.Faces(),key=lambda x:-x.Area())[:2]):
  print(i,[(round(w.Length(),2),b(w)) for w in x.Wires()])
  for j,w in enumerate(x.Wires()):
   if w.Length()>100 and b(w)[4]>=0:
    import json
    a=[[round(p.z,3),round(p.y,3)] for p in w.positions([i/360 for i in range(360)])]
    print(j,a[::15])
    json.dump(a,open('tmp/ga13/shape'+str(len(f))+str(i)+str(j)+'.json','w'))
''')
