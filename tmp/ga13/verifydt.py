import struct,re,glob
b=open(glob.glob('GA13/original/Firmware/*.img')[0],'rb').read()
for m in re.finditer(b'\xd0\x0d\xfe\xed',b):
 i=m.start();h=struct.unpack_from('>10I',b,i)
 if not(h[1]<len(b)-i and h[5] in (16,17)):continue
 data=b[i:i+h[1]]; off=h[2];s=h[3]; stack=[]; props={}
 while off<h[2]+h[9]:
  op=struct.unpack_from('>I',data,off)[0];off+=4
  if op==1:
   end=data.index(0,off);stack.append(data[off:end].decode());off=(end+4)//4*4;props['/'.join(stack)]={}
  elif op==2:stack.pop()
  elif op==3:
   n,k=struct.unpack_from('>II',data,off);off+=8
   key=data[s+k:data.index(0,s+k)].decode();v=data[off:off+n];off+=(n+3)//4*4
   props['/'.join(stack)][key]=v.rstrip(b'\0').decode() if re.fullmatch(b'[ -~]+\0',v) else v.hex()
  elif op==9:break
  elif op!=4:raise ValueError(op)
 for k,v in props.items():
  if re.search('lsm6|imx219|bh1750|cw2015|gpio-keys|spidev|jbd|ws2812|ch582|jl7016',k+str(v),re.I):
   print(hex(i),k,str(v)[:440],props[k.rpartition('/')[0]].get('status'))
