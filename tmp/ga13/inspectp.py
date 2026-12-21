from parse import *
import re
for i in [13,11,0,5,7,9,12,3,2,4,6,16,1]:
 d=pcb[i];print(i,d['name'])
 for v in d['c'].values():
  if not re.match('^(U|CN|SW|P|X|J|MIC|M|BT|K)',v['ref']):continue
  print(v['ref'],v['dev'],v['attr'].get('Name',''),v['attr'].get('Manufacturer Part',''),','.join(str(k)+':'+str(n) for k,n in v['nets'].items() if n!='-') if v['ref'].startswith(('SW','CN','J','K','M')) or len(v['nets'])<5 else '')
for d in docs.values():
 if d['t']!='SCH_PAGE': continue
 o=d['obj'];a=collections.defaultdict(dict)
 for k,v in o['ATTR']:
  if v:a[v['parentId']][v['key']]=v['value']
 for v in a.values():
  if re.search(r'821|25Q[12]|7016G|LSM6|BH1750',str(v),re.I) and 'Designator' in v:
   print(o['META'][0][1]['title'],v['Designator'],{k:v[k] for k in v if k in ['Name','Manufacturer Part','Value','Supplier Part','Device','Add into BOM']})
