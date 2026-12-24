# xuatweb.py: ảnh kết xuất -> WebP cho trang phối cảnh. Chỉ ghi ảnh thiếu hoặc cũ hơn ảnh gốc.
import sys,os,json
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
RA,XOAY,WEB=sys.argv[1:4]; K={}; viec=[]
def luu(v):
    vao,ra,rong,q=v
    if os.path.exists(ra) and os.path.getmtime(ra)>=os.path.getmtime(vao): return
    a=Image.open(vao).convert('RGB'); a=a.resize((rong,rong*a.height//a.width),Image.LANCZOS) if rong and rong!=a.width else a; a.save(ra,quality=q,method=5)
for p in sorted(os.listdir(RA)):
    d=RA+'/'+p; o=WEB+'/img/phoi-canh/'+p; k=d+'/khung.json'
    if not os.path.exists(k): continue
    os.makedirs(o,exist_ok=True); K[p]=json.load(open(k))
    for f in sorted(os.listdir(d)):
        m=f[:-4]
        if f.endswith('.png') and '.tmp' not in f: viec.append((d+'/'+f,o+'/'+m+'.webp',896 if m=='u' else 0,91 if m=='f' or len(m)>1 else 85))
    a=Image.open(d+'/f.png').convert('RGB'); W=a.width; a.crop((0,int(W*.2),W,int(W*.95))).resize((640,480),Image.LANCZOS).save(o+'/nho.webp',quality=82,method=5)
for m in sorted(os.listdir(XOAY)):
    if len(os.listdir(XOAY+'/'+m))<24: print('thiếu góc',m); continue
    os.makedirs(WEB+'/img/xoay/'+m,exist_ok=True); viec+=[(XOAY+'/%s/%02d.jpg'%(m,i),WEB+'/img/xoay/%s/%02d.webp'%(m,i),0,86) for i in range(24)]
with ThreadPoolExecutor(4) as e: list(e.map(luu,viec))
open(WEB+'/app/phoi-canh-khung.js','w').write('/* Chỗ dán từng mẫu vào mỗi phòng [trái, trên, phải, dưới] và chỗ gắn nhãn mã. Tạo bằng scripts/phoi-canh/xuatweb.py, đừng sửa tay. */\nvar KHUNG_PHOI_CANH = '+json.dumps(K,separators=(',',':')).replace('},"','},\n"')+';\n')
print(len(viec),'ảnh')
