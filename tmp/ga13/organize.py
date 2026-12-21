from pathlib import Path
import shutil, hashlib, filecmp, zipfile, csv, subprocess
root=Path('GA13')
src=Path.home()/'Downloads'
a=root/'original'
for p in ('EDA','Firmware','STEP','STM32-reference'):(a/p).mkdir(exist_ok=True)
b=root/'SnowHUD-R0'
b.mkdir(exist_ok=True)
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def copy(f,t):
 if not t.exists():shutil.copy2(f,t)
 assert sha(f)==sha(t)
for pat,cat in [('ProPrj_光波导AR眼镜_Btai1*.epro2','EDA'),('v1.1固件Btai1*','Firmware'),('镜架前框*.STEP','STEP'),('镜尾电池仓*.STEP','STEP'),('电池仓盖V1.1.STEP','STEP'),('滑动按键V1.4.STEP','STEP'),('[左右]镜腿*.STEP','STEP'),('驱动代码JBD013*H750*.rar','STM32-reference'),('stm32版本PCB*.epro2','STM32-reference')]:
 for f in sorted(src.glob(pat)):
  if f.name.endswith('crdownload'):continue
  t=a/cat/f.name.replace(' (1)','')
  if ' (1)' in f.name and (src/t.name).exists() and sha(src/t.name)!=sha(f):t=a/cat/f.name
  if (a/f.name).is_file() and not t.exists() and sha(f)==sha(a/f.name):shutil.move(a/f.name,t)
  copy(f,t)
p=next((a/'EDA').glob('*.epro2'))
assert zipfile.ZipFile(p).testzip() is None
q=b/'GA13-R0-右眼单目-基线.epro2'
if not q.exists():copy(p,q)
files=[f for f in sorted(a.rglob('*')) if f.is_file() and not f.name.startswith('.')]
with open(root/'原始资料索引.csv','w',encoding='utf-8-sig') as out:
 c=csv.writer(out);c.writerow(['文件','类别','字节','SHA-256'])
 for f in files:c.writerow([f.name,f.parent.name,f.stat().st_size,sha(f)])
(root/'SHA256SUMS.txt').write_text(''.join(sha(f)+'  '+str(f.relative_to(root))+'\n' for f in files))
print(len(files),[f.name for f in files])
