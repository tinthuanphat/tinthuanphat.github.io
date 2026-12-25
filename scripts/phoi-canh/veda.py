# veda.py: vẽ ảnh vân đá mảnh (đá xám, đá be, đá trắng) cho phòng Đá Xám -> as/da-<tên>-m.png (màu), -h.png (đỏ: độ nhám, lục: độ cao)
import numpy as np,cv2,math
PX=1300; R=np.random.default_rng(7)
def on(h,w,o,q=.55,nho=3,keo=(1,1)):  # nhiễu nhiều lớp, o: cỡ hạt lớn nhất tính bằng điểm ảnh
    a=np.zeros((h,w),np.float32); m=1.
    while o>=nho: n=R.random((int(h/o/keo[1])+4,int(w/o/keo[0])+4),np.float32); a+=m*cv2.resize(n,(w+int(2*o),h+int(2*o)),interpolation=cv2.INTER_CUBIC)[int(o/2):int(o/2)+h,int(o/2):int(o/2)+w]; o/=2; m*=q
    a-=a.mean(); return a/a.std()
def nut(h,w,so,dai,day,manh,huong,nhanh=2):  # vết nứt: đường gãy khúc, chỗ dày chỗ mảnh, có nhánh
    V=np.zeros((h,w),np.uint8)
    def di(x,y,g,L,d,m,c):
        g0=g; p=(x,y); n=max(3,int(L/9)); f=R.uniform(0,6)
        for i in range(n):
            g+=R.normal(0,.10)+(g0-g)*.08+(R.normal(0,.7) if R.random()<.05 else 0); q=(p[0]+math.cos(g)*9,p[1]+math.sin(g)*9); k=min(1,i/6,(n-i)/14)*(.62+.38*math.sin(i*.11+f)); t=d*(.55+.45*math.sin(i*.07+f*2))
            if k>.05: cv2.line(V,(int(p[0]*16),int(p[1]*16)),(int(q[0]*16),int(q[1]*16)),int(255*m*k),max(1,round(t)),cv2.LINE_AA,4)
            if c and R.random()<.030: di(*q,g+R.choice((-1,1))*R.uniform(.35,1.1),L*R.uniform(.2,.5),d*.6,m*.7,c-1)
            p=q
    for _ in range(so): di(R.uniform(-.1,1.1)*w,R.uniform(-.1,1.1)*h,huong+R.normal(0,.45)+(math.pi if R.random()<.5 else 0),dai*R.uniform(.5,1.3),day*R.uniform(.6,1.4),manh*R.uniform(.45,1),nhanh)
    return V.astype(np.float32)/255
def rgb(c): return np.array([c&255,c>>8&255,c>>16&255],np.float32)/255   # BGR
def da(h,w,mau,van,nh,dv):  # một mặt đá liền khối
    may=on(h,w,900,.60); hat=on(h,w,70,.72,2); min_=on(h,w,5,.6,2); tp=.30 if mau>0xb00000 else .20 if mau==0x7b8470 else .42; L=1+(.050*may+.050*hat)*tp+.016*min_; c=rgb(mau); a=c*L[...,None]; am=on(h,w,1100)[...,None]*np.array([-.010,0,.012],np.float32); a+=am*c*tp
    dt=h*w/PX/PX; g=nut(h,w,int(13*dt)+2,1500,3.4,.95,-.9); g=np.maximum(g,nut(h,w,int(75*dt)+4,560,1.7,.62,-.8)); mo=nut(h,w,int(9*dt)+1,1300,9,.30,-1.); mo=cv2.GaussianBlur(mo,(0,0),7); toi=cv2.GaussianBlur(nut(h,w,int(10*dt)+1,900,5,.5,-.7),(0,0),2.2)
    a*=(1-.20*dv*toi)[...,None]; k=(np.clip(g+mo*.8,0,1)*dv)[...,None]; a=a*(1-k)+rgb(van)*k; return np.clip(a,0,1),np.clip(nh+.035*hat+.02*min_-.05*g,.05,1),.80+.012*hat+.008*min_
def ve(ten,vung,ds,mach=.0016):
    a0,a1,b0,b1=vung; W,H=int((a1-a0)*PX),int((b1-b0)*PX); M=np.zeros((H,W,3),np.float32); Q=np.zeros((H,W),np.float32); C=np.zeros((H,W),np.float32); X=lambda x:int(round((x-a0)*PX)); Y=lambda y:int(round((b1-y)*PX))
    for i,(cao,mau,van,w,h,nh,dv) in enumerate(ds):
        tren=ds[i+1][0] if i+1<len(ds) else b1; duoi=max(cao,b0); T=[da(int(min(h,b1-b0)*PX)+4 if h<5 else min(H,Y(duoi)-Y(tren))+4,int(min(w,a1-a0)*PX)+4,mau,van,nh,dv) for _ in range(14 if w<5 else 1)]; n=0
        y=cao if cao>-5 else (0 if h<5 else b0)
        while y>duoi: y-=h
        while y<tren:
            x=math.floor(a0/w)*w if w<5 else a0
            while x<a1:
                l=T[R.integers(len(T))] if len(T)>1 else T[0]; s=[q[::-1,::-1] for q in l] if R.random()<.5 and w<5 else l; x0,x1,y0,y1=X(x),X(min(x+w,a1)),Y(min(y+h,tren)),Y(y); cx0,cx1,cy0,cy1=max(0,x0),min(W,x1),max(0,y0),min(H,y1)
                if cx1>cx0 and cy1>cy0:
                    o=(slice(cy0,cy1),slice(cx0,cx1)); p=(slice(cy0-y0,cy1-y0),slice(cx0-x0,cx1-x0)); M[o]=s[0][p]*R.uniform(.955,1.02); Q[o]=s[1][p]; C[o]=s[2][p]
                    e=max(1,round(mach*PX)); r=rgb(mau)*.70
                    for v in((slice(cy0,cy1),slice(cx0,cx0+e)),(slice(max(cy0,cy1-e),cy1),slice(cx0,cx1))):
                        if w<5: M[v]=r; Q[v]=.8; C[v]=0
                x+=w
            y+=h
    C=cv2.GaussianBlur(C,(0,0),.8); cv2.imwrite('as/da-%s-m.png'%ten,(np.clip(M,0,1)*255+.5).astype(np.uint8)); cv2.imwrite('as/da-%s-h.png'%ten,(np.dstack([C*0,C,Q])*255+.5).clip(0,255).astype(np.uint8)); print(ten,W,H,flush=True)
XAM=(0x77726c,0xcfc8bd); BE=(0xcdc4b7,0xf6f1e8)
import sys
SAN=(-2.,2.,-3.4,.1); TUONG=(-2.,3.4,-.02,2.62)
VE={'haimau':(TUONG,((-9,*XAM,.6,.34,.30,.85),(1.02,*BE,.6,1.2,.34,.75),(1.335,*XAM,1.2,9.,.30,.85),(1.405,*BE,.6,1.2,.34,.75))),
 'daxamsan':(SAN,((-9,0x8d8882,0xd8d1c6,.6,.6,.24,.80),),.002),'datrang':((-.2,2.,-.7,1.),((-9,0xe9e4db,0xb9b1a6,9.,9.,.16,.35),)),
 'sanbe':(SAN,((-9,0xccc4b8,0xf3ede3,.8,.8,.24,.75),),.002),'sanxanh':(SAN,((-9,0x7b8470,0xc3c9b5,.8,.8,.28,.60),),.002),'tuongbe':(TUONG,((-9,0xbab2a6,0xe9e3d9,.6,1.2,.36,.70),))}
for t in sys.argv[1:] or VE: ve(t,*VE[t])
