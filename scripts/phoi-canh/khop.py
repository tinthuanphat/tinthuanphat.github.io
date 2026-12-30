# khop.py <MÃ> <ảnh k>: dò máy ảnh của ảnh sản phẩm rồi nắn các mặt cắt cho viền khối trùng viền ảnh. Ra khop/<MÃ>.json
import sys,json,copy,time,os,cv2,numpy as np
from scipy.optimize import least_squares
from scipy.interpolate import PchipInterpolator as PI
import nan as N, maubc as MB
TL=float(os.environ.get('LUOI',.005)); _i=N.O.__init__; 
def init(s,b,h): _i(s,b,max(h,TL))
N.O.__init__=init; nut0=N.nut; N.nut=lambda *a,**k:[]; N.gat=lambda *a,**k:[]; MB.boncau.__globals__['nut']=N.nut
def khoi(s):
    ra,tt=N.boncau(dict(s,h=TL)); V=np.concatenate([v for _,v,_ in ra]); global NG; ng=[v for m,v,_ in ra if m=='nhua'][:2]; NG=np.concatenate(ng); su=[v for m,v,_ in ra if m=='su']; k=Kh(V,NG); k.n=su[-1]; return k
class Kh:
    def __init__(s,V,g): s.V,s.g=V,g
    def __len__(s): return len(s.V)
def chieu(V,c):
    if isinstance(V,Kh): V=V.V
    return chieu_(V,c)
def chieu_(V,c):  # c: yaw,pitch,roll,dist,f,cx,cy ; vật: x ngang (phải khi nhìn từ trước là -x?), y cao, z ra trước
    ya,pi,ro,d,f,cx,cy=c; t=np.array([0,.33,.33]); P=V-t; P=P*np.array([1,1,1]); ca,sa=np.cos(ya),np.sin(ya); x=P[:,0]*ca-P[:,2]*sa; z=P[:,0]*sa+P[:,2]*ca; y=P[:,1]; cp,sp=np.cos(pi),np.sin(pi); y2=y*cp-z*sp; z2=y*sp+z*cp; D=d-z2; u=f*x/D; v=-f*y2/D; cr,sr=np.cos(ro),np.sin(ro); return np.stack([u*cr-v*sr+cx,u*sr+v*cr+cy],1)
def bong(uv,wh):
    m=np.zeros((wh[1],wh[0]),np.uint8); p=np.round(uv).astype(int); k=(p[:,0]>=0)&(p[:,1]>=0)&(p[:,0]<wh[0])&(p[:,1]<wh[1]); m[p[k,1],p[k,0]]=1; m=cv2.morphologyEx(cv2.copyMakeBorder(m,8,8,8,8,0),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))[8:-8,8:-8]; c,_=cv2.findContours(m,0,1); m[:]=0; 
    if c: cv2.drawContours(m,[max(c,key=cv2.contourArea)],-1,1,-1)
    return m
def sdf(m): return cv2.distanceTransform(1-m,2,5)-cv2.distanceTransform(m,2,5)
def ls(F,x0,**k):   # dời gốc biến đi 10 để bước sai phân không bằng 0
    st=k.pop('diff_step'); r=least_squares(lambda q:F(q-10),x0+10,diff_step=st/10,**k); r.x=r.x-10; return r
TN=12.   # trọng số các điểm neo nắp ngồi
# neo: ảnh 0, đơn vị điểm ảnh của khung khop x2: [đáy nắp ngồi v, mép sau nắp u, v, phía sau nắp nằm bên trái(1)/phải(-1)]
NEO=json.load(open('khop/neo.json')) if os.path.exists('khop/neo.json') else {}
class Anh:
    def __init__(s,ma,k,H=300):
        r=(cv2.imread(f'mn/{ma}-{k}.png',0)>0).astype(np.uint8); y,x=np.where(r); f=H/(y.max()-y.min()); s.f=f; pad=30; s.off=(x.min()-pad/f,y.min()-pad/f); w=int((x.max()-x.min())*f)+2*pad; h=H+2*pad; M=np.array([[f,0,-s.off[0]*f],[0,f,-s.off[1]*f]],np.float32); s.m=(cv2.warpAffine(r*255,M,(w,h),flags=cv2.INTER_AREA)>127).astype(np.uint8); s.wh=(w,h); s.a=cv2.warpAffine(cv2.imread(f'mn/{ma}-{k}.jpg'),M,(w,h),flags=cv2.INTER_AREA)
        n=NEO.get(f'{ma}-{k}'); s.neo=[(n[0]-s.off[1])*f,(n[1]-s.off[0])*f,(n[2]-s.off[1])*f,n[3],(n[4]-s.off[1])*f] if n else None
        s.a2=cv2.warpAffine(cv2.imread(f'mn/{ma}-{k}.jpg'),M*2,(w*2,h*2),flags=cv2.INTER_CUBIC); s.sd=sdf(s.m); c,_=cv2.findContours(s.m,0,cv2.CHAIN_APPROX_NONE); c=max(c,key=len)[:,0]; i=np.linspace(0,len(c)-1,220).astype(int); s.c=c[i]
    def du(s,V,cam):
        m=bong(chieu(V,cam),s.wh)
        if m.sum()<500: return np.full(444,60.)
        d=sdf(m); c,_=cv2.findContours(m,0,cv2.CHAIN_APPROX_NONE); c=max(c,key=len)[:,0]; c=c[np.linspace(0,len(c)-1,220).astype(int)]; sm=cv2.GaussianBlur(d,(0,0),1.); sp=cv2.GaussianBlur(s.sd,(0,0),1.); ex=np.zeros(4)
        if s.neo: g=chieu_(V.g,cam); i=g[:,0].argmin() if s.neo[3]>0 else g[:,0].argmax(); ex=np.array([g[:,1].max()-s.neo[0],g[i,0]-s.neo[1],g[i,1]-s.neo[2],chieu_(V.n,cam)[:,1].max()-s.neo[4]])*TN
        return np.concatenate([sm[s.c[:,1],s.c[:,0]],sp[c[:,1],c[:,0]],ex])
def docam(A,V,dau):
    best=None
    for ya in dau:
        for pi,d in((.3,1.2),(.45,1.7),(.2,1.)):
            f=300*d/.85; x0=np.array([ya,pi,0,d,f,A.wh[0]/2,A.wh[1]/2]); sc=np.array([.1,.1,.05,.4,150,15,15])
            r=ls(lambda q:np.r_[A.du(V,x0+q*sc),.6*q[2]*4,(.5*q[3] if d<0 else 0.)],np.zeros(7),loss='soft_l1',f_scale=3,diff_step=.05,max_nfev=25); 
            if best is None or r.cost<best[0]: best=(r.cost,x0+r.x*sc)
    return best
NP=27
def phat(p):   # giữ gần số đo cũ (đơn vị cm) và các mặt cắt chuyển êm; bo góc két không cho đổi
    r=p*3.; r[0:3]*=1.6; r[25]=p[25]*40; r[22:25]*=.4; r[26]*=1.5; r[18]=(p[18]-p[19])*8; r[17]*=1.5; return np.r_[tuple([r]+[7*np.diff(p[6*i:6*i+6],2) for i in range(3)])]
def sua(s,p):  # p: dời zb, zf, w tại 6 độ cao + két
    s=copy.deepcopy(s); H=s['vanh']; ys=np.array([0,.07,.16,.24,.31,H]); g=[PI(ys,p[6*i:6*i+6]) for i in range(3)]; q=lambda i,y:float(g[i](np.clip(y,0,H)))
    L,W,_=s['kt']; MB_W=W
    for r in s['than']:
        r[1]=max(0,r[1]+q(0,r[0])); r[2]=r[2]+q(1,r[0]); r[3]=r[3]+q(2,r[0]); r[4]=max(.12,r[4]+.5*q(1,r[0]))
    if 'sau' in s:
        for r in s['sau']: r[1]+=q(2,r[0])
    for i,r in enumerate(s['ket']):
        u=(r[0]-s['ket'][0][0])/(s['ket'][-1][0]-s['ket'][0][0]); r[2]+=p[18]*(1-u)+p[19]*u; r[3]+=p[20]*(1-u)+p[21]*u
    dw=q(2,H); L=max(r[2] for r in s['than'])+.002; W=2*max([r[3] for r in s['than']]+[s['ket'][-1][3]+.004]); s['kt']=(L,W,s['kt'][2]); s['nap']=dict(s['nap']); s['nap']['w']=s['nap'].get('w',MB_W/2-.002)+dw
    s['vanh']+=p[22]; s['doc']=s.get('doc',0)+p[23]; s['nap']=dict(s['nap'],sau=s['nap']['sau']+p[24]); s['ket']=[r[:5]+[max(.004,r[5]+p[25])] if len(r)==6 else r for r in s['ket']]; s['nap']['wr']=min(s['nap']['wr']+p[26],s['nap']['w']-.004)
    return s
if __name__=='__main__':
    ma=sys.argv[1]; ks=[int(k) for k in sys.argv[2].split(',')]; t=time.time(); s=MB.S[ma]; V=khoi(s); print('khối',len(V),round(time.time()-t,2),flush=True)
    dau=(-.55,-.75,-.95) if ma not in('CD48','CD44','BK990') else (.55,.75,.95); trai={('CK32',2)}
    AA=[Anh(ma,k) for k in ks]; cams=[]
    for A,k_ in zip(AA,ks): c,cam=docam(A,V,dau if (ma,k_) not in trai else (.6,.8,1.)); r=A.du(V,cam); print('máy',round(c,1),'lệch tb px',round(np.abs(r).mean(),2),np.round(cam,3).tolist(),round(time.time()-t),flush=True); cams.append(cam)
    json.dump([c.tolist() for c in cams],open(f'khop/{ma}-cam.json','w'))
    if len(sys.argv)>3:
        sc=np.array([.1,.1,.05,.4,150,15,15]); nC=len(AA)
        def F(q):
            try: v=khoi(sua(s,q[7*nC:]*.01))
            except Exception as e: return np.full(444*nC+NP+12+7*nC,30.)
            return np.r_[tuple(A.du(v,cams[i]+q[7*i:7*i+7]*sc) for i,A in enumerate(AA))+(phat(q[7*nC:]),q[:7*nC]*.2)]
        r=ls(F,np.zeros(7*nC+NP),loss='soft_l1',f_scale=2,diff_step=.08,max_nfev=int(sys.argv[3])); q=r.x; p=q[7*nC:]*.01; res=F(q)
        cams=[(cams[i]+q[7*i:7*i+7]*sc).tolist() for i in range(nC)]; cams=[list(map(float,c)) for c in cams]; print('sau nắn lệch tb px',round(np.abs(res[:444*nC]).mean(),2),round(time.time()-t)); print((p*1000).round(1).tolist()); s2=sua(s,p); json.dump(dict(p=p.tolist(),cam=cams,s={k:s2[k] for k in('kt','than','ket','sau','vanh','doc','nap') if k in s2}),open(f'khop/{ma}.json','w')); V=khoi(s2)
    [(json.dump(list(A.wh),open(f'khop/{ma}-wh{i}.json','w')),cv2.imwrite(f'khop/{ma}-a{i}.png',A.a2)) for i,A in enumerate(AA)]; json.dump(list(AA[0].wh),open(f'khop/{ma}-wh.json','w')); cv2.imwrite(f'khop/{ma}-a.png',AA[0].a2)
    T=[]
    for i,A in enumerate(AA):
        c,_=cv2.findContours(bong(chieu(V,cams[i]),A.wh),0,1); b=A.a.copy(); cv2.drawContours(b,c,-1,(0,0,255),1); T.append(b)
    h=max(x.shape[0] for x in T); cv2.imwrite(f'khop/{ma}.jpg',cv2.resize(cv2.hconcat([cv2.copyMakeBorder(x,0,h-x.shape[0],0,0,0) for x in T]),None,fx=2,fy=2))
