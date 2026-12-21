from pathlib import Path
from base64 import b64encode
import shutil
a=Path('tmp/ga13')
p=(a/'portal.in').read_text()
for i in (3,7,8):
 p=p.replace('IMAGE'+str(i),b64encode(Path('GA06/view'+str(i)+'.png').read_bytes()).decode())
Path('GA13/GA13.html').write_text(p.replace('DATAHERE',(a/'model.json').read_text()))
Path('GA13/optics').mkdir(exist_ok=True)
shutil.copy2('GA06/GA06.html','GA13/optics/GA06.html')
