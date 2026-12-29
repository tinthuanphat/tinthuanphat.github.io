# xuatweb.py: ảnh kết xuất -> WebP cho trang phối cảnh. Chỉ ghi ảnh thiếu hoặc cũ hơn ảnh gốc.
import sys,os,json,math
import numpy as np,cv2
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageChops,ImageFilter
RA,XOAY,WEB=sys.argv[1:4]; NET=os.environ.get('NET','ra-net'); CAN=os.environ.get('CAN','ra-can'); K={}; viec=[]; goc=[]; vnet=[]
def luu(v):
    vao,ra,rong,q=v[:4]
    if os.path.exists(ra) and isinstance(vao,str) and os.path.getmtime(ra)>=os.path.getmtime(vao): return
    a=Image.open(vao).convert('RGB') if isinstance(vao,str) else vao; a=a.resize((rong,rong*a.height//a.width),Image.LANCZOS) if rong and rong!=a.width else a
    if len(v)>4 and ra.endswith('UT01.webp'): w,h=a.size; a=a.crop((round(w*.12),round(h*.17),round(w*.12)+round(w*.76),round(h*.17)+round(h*.76)))   # bồn tiểu nhỏ: cắt sát lại cho rõ
    if len(v)>4: a=a.point([round(255*(lambda y:max(0,y-.05*math.sin(math.pi*min(1,max(0,(y-.25)/.7)))))(1-(1-i/255)**(v[4]+.08))) for i in range(256)]*3).filter(ImageFilter.UnsharpMask(1.2,35,0))   # ảnh cận cảnh: nâng sáng để men trắng như ảnh chụp sản phẩm
    a.save(ra,quality=q,method=5)
def sach(f):  # xoá vài chấm sẫm cỡ 1 điểm ảnh trên men
    a=cv2.imread(f); m=cv2.medianBlur(a,5); d=(m.astype(int)-a).max(2); g=cv2.cvtColor(m,6); k=np.ones((9,9),np.uint8); phang=(cv2.dilate(g,k).astype(int)-cv2.erode(g,k))<9; z=cv2.dilate(((d>3)&phang).astype(np.uint8),np.ones((3,3),np.uint8))>0; a[z]=m[z]; return Image.fromarray(a[...,::-1])
def xoaynet(v):  # 1 góc xoay: bản 1120 điểm để xoay cho nhẹ, bản hd 1600 điểm hiện khi khách dừng lại
    vao,ra=v
    if all(os.path.exists(x) and os.path.getmtime(x)>=os.path.getmtime(vao) for x in ra): return
    a=sach(vao).point([round(255*(1-(1-i/255)**1.25)) for i in range(256)]*3); a.filter(ImageFilter.UnsharpMask(1.2,45,0)).save(ra[1],quality=93,method=6); a.resize((1120,1120),Image.LANCZOS).filter(ImageFilter.UnsharpMask(.8,40,0)).save(ra[0],quality=90,method=6)   # nâng sáng men như ảnh cận cảnh
def phongnet(v):  # ảnh phòng nét gấp đôi (ketnet.py): ghi bản hd và bản thường thu nhỏ từ chính nó, để 2 bản khớp nhau
    d,m,o,k=v; vao=NET+'/'+k['ten']+'/'+m+'.png'; ra=(o+'/'+m+'.webp',o+'/hd/'+m+'.webp')
    if all(os.path.exists(x) and os.path.getmtime(x)>=os.path.getmtime(vao) for x in ra): return
    a=dan(d,m,k,2) if m in('f','r') else Image.open(vao).convert('RGB'); a.filter(ImageFilter.UnsharpMask(1.2,35,0)).save(ra[1],quality=88,method=5); a.resize((a.width//2,a.height//2),Image.LANCZOS).save(ra[0],quality=88 if m!='r' else 85,method=5)
def dan(d,mat,k,x2=1):  # dán mảnh gạch riêng của phòng vào ảnh nền, mép tan dần như trong phoi-canh.js
    n=k.get('net'); a=Image.open((NET+'/'+k['ten'] if n else d)+'/'+mat+'.png').convert('RGB')
    if n and x2==1: a=a.resize((a.width//2,a.height//2),Image.LANCZOS)
    for h,m,x0,y0,x1,y1 in k.get('khungach',[]):
        f=d+'/'+k['gach']+h+'.png'
        if m!=mat or not os.path.exists(f): continue
        b=Image.open(f).convert('RGB'); x0,y0,x1,y1=[v*x2 for v in(x0,y0,x1,y1)]; b=b if x2==1 else b.resize((b.width*x2,b.height*x2),Image.LANCZOS); w,t=b.size; M=22*x2; mep=lambda dai,dau,cuoi:[min(255,255 if dau else i*255//M,255 if cuoi else (dai-1-i)*255//M) for i in range(dai)]
        ng=Image.new('L',(w,1)); ng.putdata(mep(w,x0<=0,x1>=a.width)); do=Image.new('L',(1,t)); do.putdata(mep(t,y0<=0,y1>=a.height)); a.paste(b,(x0,y0),ImageChops.multiply(ng.resize((w,t)),do.resize((w,t))))
    return a
for p in sorted(os.listdir(RA) if os.path.isdir(RA) else []):
    d=RA+'/'+p; o=WEB+'/img/phoi-canh/'+p; k=d+'/khung.json'
    if not os.path.exists(k): continue
    os.makedirs(o,exist_ok=True); K[p]=json.load(open(k)); K[p]['ten']=p; net=[f[:-4] for f in os.listdir(NET+'/'+p) if f.endswith('.png') and '.tmp' not in f] if os.path.exists(NET+'/'+p+'/khung.json') else []
    if net: K[p]['net']=1; os.makedirs(o+'/hd',exist_ok=True); vnet+=[(d,m,o,K[p]) for m in sorted(net)]
    for f in sorted(os.listdir(d)):
        m=f[:-4]
        if f.endswith('.png') and '.tmp' not in f and m not in net: viec.append((dan(d,m,K[p]) if m in('f','r') else d+'/'+f,o+'/'+m+'.webp',896 if m=='u' else 0,91 if m=='f' or len(m)>1 else 85))
    c=CAN+'/'+p; K[p]['can']=sorted(f[:-4] for f in os.listdir(c) if f.endswith('.png') and '.tmp' not in f) if os.path.isdir(c) else []; os.makedirs(o+'/can',exist_ok=True); viec+=[(c+'/'+m+'.png',o+'/can/'+m+'.webp',0,88,{'da-xam':1.3,'toi-gian':.98,'sang-trong':.98,'bac-au':1.06,'japandi':1.1,'cong-nghiep':1.28,'resort':1.04}.get(p,1.18)-(.13 if m[0]=='L' else 0)) for m in K[p]['can']]
    a=dan(d,'f',K[p]); W=a.width; a.crop((0,int(W*.2),W,int(W*.95))).resize((640,480),Image.LANCZOS).save(o+'/nho.webp',quality=82,method=5)
    if os.path.exists(d+'/KHONG-BC.png'):   # ảnh chọn phòng của trang Tự phối: phòng chưa đặt món nào
        for ck in [x for x in('KHONG-LVB','KHONG-UT','KHONG-BC','KHONG-HET') if x in K[p]['khung']]:
            b=Image.open((NET+'/'+p if ck in net else d)+'/'+ck+'.png').convert('RGB'); b=b.resize((b.width//2,b.height//2),Image.LANCZOS) if ck in net else b; w,t=b.size; f=lambda n:[min(255,i*255//22,(n-1-i)*255//22) for i in range(n)]; n1=Image.new('L',(w,1)); n1.putdata(f(w)); n2=Image.new('L',(1,t)); n2.putdata(f(t)); a.paste(b,tuple(K[p]['khung'][ck][:2]),ImageChops.multiply(n1.resize((w,t)),n2.resize((w,t))))
        a.crop((0,int(W*.2),W,int(W*.95))).resize((640,480),Image.LANCZOS).save(o+'/nho-trong.webp',quality=84,method=5)
for m in sorted(os.listdir(XOAY)):
    if len(os.listdir(XOAY+'/'+m))<24: print('thiếu góc',m); continue
    o=WEB+'/img/xoay/'+m; os.makedirs(o+'/hd',exist_ok=True); goc+=[(XOAY+'/%s/%02d.jpg'%(m,i),(o+'/%02d.webp'%i,o+'/hd/%02d.webp'%i)) for i in range(24)]
with ThreadPoolExecutor(4) as e: list(e.map(luu,viec)); list(e.map(phongnet,vnet)); list(e.map(xoaynet,goc))
for v in K.values(): v.pop('ten')
if K: open(WEB+'/app/phoi-canh-khung.js','w').write('/* Chỗ dán từng mẫu vào mỗi phòng [trái, trên, phải, dưới] và chỗ gắn nhãn mã. Tạo bằng scripts/phoi-canh/xuatweb.py, đừng sửa tay. */\nvar KHUNG_PHOI_CANH = '+json.dumps(K,separators=(',',':')).replace('},"','},\n"')+';\n')
print(len(viec)+len(vnet),'ảnh phòng,',len(goc),'góc xoay')
