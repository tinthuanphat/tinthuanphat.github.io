# xuatweb.py: ảnh kết xuất -> WebP cho trang phối cảnh. Chỉ ghi ảnh thiếu hoặc cũ hơn ảnh gốc.
import sys,os,json
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageChops
RA,XOAY,WEB=sys.argv[1:4]; CAN=os.environ.get('CAN','ra-can'); K={}; viec=[]
def luu(v):
    vao,ra,rong,q=v[:4]
    if os.path.exists(ra) and isinstance(vao,str) and os.path.getmtime(ra)>=os.path.getmtime(vao): return
    a=Image.open(vao).convert('RGB') if isinstance(vao,str) else vao; a=a.resize((rong,rong*a.height//a.width),Image.LANCZOS) if rong and rong!=a.width else a
    if len(v)>4: a=a.point([round(255*(1-(1-i/255)**v[4])) for i in range(256)]*3)   # ảnh cận cảnh: nâng sáng để men trắng như ảnh chụp sản phẩm
    a.save(ra,quality=q,method=5)
def dan(d,mat,k):  # dán mảnh gạch riêng của phòng vào ảnh nền, mép tan dần như trong phoi-canh.js
    a=Image.open(d+'/'+mat+'.png').convert('RGB')
    for h,m,x0,y0,x1,y1 in k.get('khungach',[]):
        f=d+'/'+k['gach']+h+'.png'
        if m!=mat or not os.path.exists(f): continue
        b=Image.open(f).convert('RGB'); w,t=b.size; mep=lambda dai,dau,cuoi:[min(255,255 if dau else i*255//22,255 if cuoi else (dai-1-i)*255//22) for i in range(dai)]
        ng=Image.new('L',(w,1)); ng.putdata(mep(w,x0<=0,x1>=a.width)); do=Image.new('L',(1,t)); do.putdata(mep(t,y0<=0,y1>=a.height)); a.paste(b,(x0,y0),ImageChops.multiply(ng.resize((w,t)),do.resize((w,t))))
    return a
for p in sorted(os.listdir(RA)):
    d=RA+'/'+p; o=WEB+'/img/phoi-canh/'+p; k=d+'/khung.json'
    if not os.path.exists(k): continue
    os.makedirs(o,exist_ok=True); K[p]=json.load(open(k))
    for f in sorted(os.listdir(d)):
        m=f[:-4]
        if f.endswith('.png') and '.tmp' not in f: viec.append((dan(d,m,K[p]) if m in('f','r') else d+'/'+f,o+'/'+m+'.webp',896 if m=='u' else 0,91 if m=='f' or len(m)>1 else 85))
    c=CAN+'/'+p; K[p]['can']=sorted(f[:-4] for f in os.listdir(c) if f.endswith('.png') and '.tmp' not in f) if os.path.isdir(c) else []; os.makedirs(o+'/can',exist_ok=True); viec+=[(c+'/'+m+'.png',o+'/can/'+m+'.webp',0,88,{'da-xam':1.3,'toi-gian':1.08}.get(p,1.18)) for m in K[p]['can']]
    a=dan(d,'f',K[p]); W=a.width; a.crop((0,int(W*.2),W,int(W*.95))).resize((640,480),Image.LANCZOS).save(o+'/nho.webp',quality=82,method=5)
    if os.path.exists(d+'/KHONG-BC.png'):   # ảnh chọn phòng của trang Tự phối: phòng chưa đặt món nào
        for ck in [x for x in('KHONG-LVB','KHONG-UT','KHONG-BC','KHONG-HET') if x in K[p]['khung']]:
            b=Image.open(d+'/'+ck+'.png').convert('RGB'); w,t=b.size; f=lambda n:[min(255,i*255//22,(n-1-i)*255//22) for i in range(n)]; n1=Image.new('L',(w,1)); n1.putdata(f(w)); n2=Image.new('L',(1,t)); n2.putdata(f(t)); a.paste(b,tuple(K[p]['khung'][ck][:2]),ImageChops.multiply(n1.resize((w,t)),n2.resize((w,t))))
        a.crop((0,int(W*.2),W,int(W*.95))).resize((640,480),Image.LANCZOS).save(o+'/nho-trong.webp',quality=84,method=5)
for m in sorted(os.listdir(XOAY)):
    if len(os.listdir(XOAY+'/'+m))<24: print('thiếu góc',m); continue
    os.makedirs(WEB+'/img/xoay/'+m,exist_ok=True); viec+=[(XOAY+'/%s/%02d.jpg'%(m,i),WEB+'/img/xoay/%s/%02d.webp'%(m,i),0,86,1.25)   # nâng sáng men như ảnh cận cảnh
        for i in range(24)]
with ThreadPoolExecutor(4) as e: list(e.map(luu,viec))
open(WEB+'/app/phoi-canh-khung.js','w').write('/* Chỗ dán từng mẫu vào mỗi phòng [trái, trên, phải, dưới] và chỗ gắn nhãn mã. Tạo bằng scripts/phoi-canh/xuatweb.py, đừng sửa tay. */\nvar KHUNG_PHOI_CANH = '+json.dumps(K,separators=(',',':')).replace('},"','},\n"')+';\n')
print(len(viec),'ảnh')
