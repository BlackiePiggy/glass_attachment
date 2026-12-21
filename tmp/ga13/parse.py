import json,collections
docs={}
for ln in open('raw'):
 if '||' not in ln:continue
 h,b=map(lambda a:json.loads(a or "null"),ln.rstrip("\n").removesuffix("|").split("||",1))
 if h['type']=='DOCHEAD':
  d=docs[b['uuid']]={'h':b,'t':b['docType'],'obj':collections.defaultdict(list)}
 else:d['obj'][h['type']].append((h.get('id'),b))
pcb=[x for x in docs.values() if x['t']=='PCB']
if __name__=='__main__':
 for t in ['BOARD','PCB','DEVICE','FOOTPRINT','SCH_PAGE']:
  d=next(x for x in docs.values() if x['t']==t);print(t,str(d['h'])[:200],str(list(d['obj']))[:420],str(d['obj']['META'])[:280])
  if t=='PCB':
   for k in ['COMPONENT','PAD_NET','ATTR','PAD','NET','LINE']:print(k,str(d['obj'][k][:1])[:310])
def meta(u):
 return docs.get(u,{'obj':{'META':[(0,{})]}})['obj']['META'][0][1]
def title(u):return meta(u).get('title','')
for i,d in enumerate(pcb):
 o=d['obj'];m=o['META'][0][1];d['name']=title(m.get('board')) or m['title'];d['n']=i
 c=d['c']={k:dict(v,attr={},nets={}) for k,v in o['COMPONENT'] if v}
 for k,v in o['ATTR']:
  if v and v.get('parentId') in c:c[v['parentId']]['attr'][v['key']]=v['value']
 for k,v in o['PAD_NET']:
  _,cid,no,*_=json.loads(k)
  if v and cid in c:c[cid]['nets'][no]=v['padNet'] or '-'
 for k,v in c.items():
  at=v['attr'];v['ref']=at.get('Designator','?');v['fp']=title(at.get('Footprint'));v['dev']=title(at.get('Device'));v['att']=dict(meta(at.get('Device')).get('attributes',{}),**at)
