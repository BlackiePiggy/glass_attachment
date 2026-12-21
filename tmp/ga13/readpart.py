from parse import *
for d in docs.values():
 if d['t']!='SCH_PAGE': continue
 o=d['obj'];a=collections.defaultdict(dict)
 for k,v in o['ATTR']:
  if v:a[v['parentId']][v['key']]=v['value']
 for v in a.values():
  if v.get('Designator') in ['U5','U11','U27','U7','U9','U14','U15','U18','U77','X5','U19'] and title(v.get('Device')).startswith(('LSM','V821','P25','XTP','JL7','OT2','DRV')):
   print(title(meta(o['META'][0][1]['schematic']).get('board')),v['Designator'],title(v.get('Device')),{k:v[k] for k in v if k in ['Name','Manufacturer Part','Value','Supplier Part','Add into BOM','Comment','Supplier Footprint']})
for i,rr in [(13,['U5','U27','U7','U14','U18']),(11,['U11','U12']),(9,['CN6','CN1']),(16,['U7']),(3,['U77'])]:
 for v in pcb[i]['c'].values():
  if v['ref'] in rr:print(i,v['ref'],v['fp'],v['nets'])
for i in [6,16,9,2]:
 print(i,[(v['ref'],v['dev']) for v in pcb[i]['c'].values()],[(v.get('num'),v.get('netName')) for k,v in pcb[i]['obj']['PAD']])
