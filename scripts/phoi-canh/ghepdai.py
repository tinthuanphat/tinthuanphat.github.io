# ghepdai.py: nối dải.png vào mảnh lavabo treo của phòng Đông Dương (chạy 1 lần sau dai.py)
import json,numpy as np; from PIL import Image
d=Image.open('moi/dai.png').convert('RGB'); X=64*2
for m in ['LT03','LT04','LT04-CD','LT04-CT','LV02','KHONG-LVB']:
    f='ra-net/dong-duong/%s.png'%m; a=Image.open(f).convert('RGB'); assert a.width==(696-64)*2; d=d.resize((d.width,a.height))
    b=Image.new('RGB',((880-64)*2,a.height)); b.paste(a,(0,0)); x=(656-64)*2; n=a.width-x
    k=Image.fromarray(np.tile(np.r_[np.linspace(0,255,n),np.full(d.width-n,255)].astype(np.uint8),(d.height,1))); b.paste(d,(x,0),k); b.save(f)
for r in ['ra','ra-net']:
    f=r+'/dong-duong/khung.json'; j=json.load(open(f))
    for m in ['LT03','LT04','LT04-CD','LT04-CT','LV02','KHONG-LVB']: j['khung'][m][2]=880
    json.dump(j,open(f,'w'))
