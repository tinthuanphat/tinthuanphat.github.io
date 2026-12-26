# ket.py <phong>: 6 mặt khối + mảnh từng bồn cầu, lavabo trên mặt trước. Chạy lại thì bỏ qua ảnh đã có.
import sys,os,math,json,time; sys.path.insert(0,'/tmp/w'); import dung as D; from phong import *
BC=['CK30','CK32','CK66','CK67','CK69','CK79','CK99','CKA300','BK990','CD48','CD44','CD70','CD07G','CE01','CT04']; LV=['LD01','LD02','LD03','LD05','LB01','LT03','LT04','LT04-CD','LT04-CT','LV02']; UT=['UT14','UT01','KHONG']
if os.environ.get('NHO'): BC,LV=['CK30','CT04'],['LD01','LT04']
ma=sys.argv[1]; O=os.environ.get('RA','/tmp/w/ra')+'/%s/'%ma; os.makedirs(O,exist_ok=True); q=float(os.environ.get('NHO',1)); F,S,SR=[int(v*q)//8*8 for v in(1792,1024,1536)]; N=32 if q==1 else 8; NS=20 if q==1 else 6; PH=float(sys.argv[2]) if len(sys.argv)>2 else .45
Y,Z=D.MAT[1],D.MAT[2]
def px(x,y,z): d=Z-z; return (F/2*(1+x/d),F/2*(1-(y-Y)/d))
kieu,po=D.S[ma]['ut']; TREN={'UT14':.36+.73,'UT15':.45+.58,'UT01':.56+.39}
def pr(x,y,z): d=x; return (SR/2*(1+(z-Z)/d),SR/2*(1-(y-Y)/d))   # mặt phải
def khung(k,m):
    if m=='KHONG-UT': return [336,864,712,1496]   # bồn tiểu treo tường sau: rộng thêm để hết cả bóng đổ
    if m=='KHONG-HET': return [664,824,864,1560]   # chưa có cả bồn cầu lẫn lavabo: xoá nốt bóng tủ lavabo đổ lên tường
    if k=='ut':
        L=F if kieu=='sau' else SR; lx=-(.10 if 'giua' in D.S[ma] else 0); yy=(.26,1.13); ps=[px(po+a,b,lx+c) for a in(-.22,.24) for b in yy for c in(0,.3)] if kieu=='sau' else [pr(1.75-c,b,po+a) for a in(-.24,.24) for b in yy for c in(0,.3)]
        x0,y0,x1,y1=min(p[0] for p in ps),min(p[1] for p in ps),max(p[0] for p in ps),max(p[1] for p in ps); return [max(0,int(x0)//8*8),max(0,int(y0)//8*8),min(L,int(x1)//8*8+8),min(L,int(y1)//8*8+8)]
    if k=='bc':
        t=.86; ps=[px(a,b,c) for a in(-.40,.90 if m=='KHONG-BC' and D.S[ma]['lv']<0 else .42) for b,c in((0,.80),(t,0),(0,0))]
    else:
        l=D.S[ma]['lv']; t=2.10 if m[:2] in('LT','LV','KH') else 1.24; q=[l*.60,l*1.75]; ps=[px(a,b,c) for a in q for b,c in((0,0),(t,-.1),(t,.2))]+[px(l*1.75,.5,.62),px(l*.66,0,.62)]
    x0,y0,x1,y1=min(p[0] for p in ps),min(p[1] for p in ps),max(p[0] for p in ps),max(p[1] for p in ps); return [max(0,int(x0)//8*8),max(0,int(y0)//8*8),min(F,int(x1)//8*8+8),min(F,int(y1)//8*8+8)]
def t(f): print(ma,f,time.strftime('%H:%M:%S'),flush=True)
sc=lambda:bpy.context.scene
def tay(f): os.replace(f[:-4]+'.tmp.png',f); t(os.path.basename(f))
def mat(ten,yaw,pit,cd,n):
    f=O+ten+'.png'
    if os.path.exists(f): return
    D.canh((cd,cd),n,phoi=PH); D.may(*D.MAT,yaw,pit,90)
    if abs(pit)>1: c=sc().camera; c.rotation_euler=(math.pi if pit>0 else 0,0,0)
    D.chup(f[:-4]+'.tmp.png'); tay(f)
if not os.environ.get('CHINHAN') and not all(os.path.exists(O+k+'.png') for k in 'frbλud'.replace('λ','l')):
    D.dung(ma,'CK30','LD01'); mat('f',0,0,F,N); mat('r',math.pi/2,0,SR,24); mat('l',-math.pi/2,0,S,NS); mat('b',math.pi,0,S,NS); mat('d',0,-math.pi/2,S,NS); mat('u',0,math.pi/2,S,12)
J={}
chi=os.environ.get('CHINHAN')  # chỉ tính lại nhãn, không kết xuất
# chỗ gắn nhãn mã, toạ độ tính từ mắt người xem
NH={}; g=lambda x,y,z:[round(x,3),round(y-Y,3),round(z-Z,3)]; lv=D.S[ma]['lv']; lui=.10 if 'giua' in D.S[ma] else 0
# nhãn nằm sát mép sản phẩm, phần chữ tràn ra tường hoặc tủ để không che món hàng
for m in BC: NH[m]=g(.20,.62,.17)
for m in LV: NH[m]=g(lv*1.17+(.20 if m[3:]!='CD' else .15),.70 if m!='LV02' else .69,-lui+.16) if m[:2] in('LT','LV') else g(lv*1.17-.10,.70,-lui+.53)
for m,h in TREN.items(): NH[m]=g(po+.17,h-.12,-lui+.12) if kieu=='sau' else g(1.75-.10,h-.12,po+.17)
w,a,y0,n,kk,mg=D.S[ma]['lam']; NH[mg]=g(a+n*.1,y0+kk*.1,-lui) if w=='sau' else g(1.75,y0+kk*.1,a+n*.1)
for k,ds in(('lvb',LV[1:]+['KHONG-LVB']),('bc',BC[1:]+['KHONG-BC']),('ut',UT+(['KHONG-UT'] if kieu=='sau' else [])),('het',['KHONG-HET'] if D.S[ma]['lv']<0 else [])):
    for m in ds:
        x0,y0,x1,y1=J[m]=khung(k,m); f=O+m+'.png'; canhphai=k=='ut' and kieu=='phai'; R=SR if canhphai else F
        if chi or os.path.exists(f): continue
        D.dung(ma,None if m in('KHONG-BC','KHONG-HET') else 'CK30' if k!='bc' else m,None if m in('KHONG-LVB','KHONG-HET') else 'LD01' if k!='lvb' else m,'UT15' if k!='ut' else None if m[:5]=='KHONG' else m); D.canh((R,R),24 if canhphai else N,phoi=PH); D.may(*D.MAT,math.pi/2 if canhphai else 0,0,90); r=sc().render; r.use_border=True; r.use_crop_to_border=True; r.border_min_x=x0/R; r.border_max_x=x1/R; r.border_min_y=1-y1/R; r.border_max_y=1-y0/R; D.chup(f[:-4]+'.tmp.png'); tay(f)
json.dump(dict(khung=J,nhan=NH,gach=mg,matut='f' if kieu=='sau' else 'r'),open(O+'khung.json','w')); t('XONG')
