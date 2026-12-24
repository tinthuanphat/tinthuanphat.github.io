# suamau.py: khử vệt ám vàng xanh trên tường phòng Đông Dương (ánh sáng dội từ lá cây ngoài cửa), giữ nguyên độ sáng
import sys,json,os
import numpy as np
from PIL import Image,ImageFilter
D=sys.argv[1]; J=json.load(open(D+'/khung.json')) if os.path.exists(D+'/khung.json') else {}; K=dict(J.get('khung',{})); K.update({m:J['khungach'][0][2:] for m in sys.argv[2:] if m[:2] in('BM','GK') and 'khungach' in J})
def sua(f,ox,oy):
    a=Image.open(f).convert('RGB'); v=np.asarray(a).astype(np.float32); h,w=v.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; X=xx+ox; Y=yy+oy
    r,g,b=v[...,0],v[...,1],v[...,2]; L=v@np.array([.299,.587,.114],np.float32)
    xanh=(g-(r+b)/2); thuong=.030*L  # tường be: lục lệch rất ít so với trung bình đỏ, lam
    du=np.clip(xanh-thuong,0,None); vung=np.clip((X-880)/60,0,1)*np.clip((1660-X)/40,0,1)*np.clip((Y-430)/50,0,1)*np.clip((940-Y)/80,0,1)*(np.abs(X-790)>110)
    mask=vung*(r>90)*(r>=g-2); mask=np.asarray(Image.fromarray((mask*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3)))/255.
    d=du*mask; v[...,1]-=d*.72; v[...,2]+=d*.9; Image.fromarray(np.clip(v,0,255).astype(np.uint8)).save(f[:-4]+'.sua.png')
for m in sys.argv[2:]: sua(D+'/'+m+'.png',*(K[m][:2] if m in K else (0,0)))
