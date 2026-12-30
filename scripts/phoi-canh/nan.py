# nan.py: nặn khối sản phẩm theo ảnh trong app bằng trường khoảng cách (SDF) rồi lấy mặt lưới. Mặt sứ liền khối, chỗ nối bo mượt như đồ thật.
# Trục: x ngang, y cao, z = 0 là mặt tường, z dương ra phía trước. Đơn vị mét. Ra kd/<MÃ>.npz
import numpy as np, sys
from skimage import measure
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def sming(a,b,k,h):  # nối bo mượt chỉ ở góc; hai mặt nằm phẳng cùng nhau thì không bị phồng
    a,b=np.broadcast_arrays(a,b); ga,gb=np.gradient(a,h),np.gradient(b,h); c=sum(p*q for p,q in zip(ga,gb))/np.sqrt(sum(p*p for p in ga)*sum(q*q for q in gb)+1e-9); return smin(a,b,k*np.clip(1-c,0,1)+1e-5)
def smax(a,b,k): return -smin(-a,-b,k)
def noi(rows,muot=None):  # nội suy mượt các mặt cắt theo độ cao
    r=np.array(rows,float); f=PchipInterpolator(r[:,0],r[:,1:],axis=0); a,b=r[0,0],r[-1,0]; Y=np.arange(a-.05,b+.05,.0005); q=f(np.clip(Y,a,b)); q=q if b-a<.12 else gaussian_filter1d(q,(muot or(.010 if a>=0 else .006))/.0005,axis=0,mode='nearest')   # làm mượt để vệt bóng trên men không gợn sóng
    return (lambda y:np.stack([np.interp(np.clip(y,a,b),Y,q[:,i]) for i in range(q.shape[1])],-1))
def em(rows,H):  # nắn các mặt cắt theo 1 đường cong chữ S sạch (độ cong = 1 bướu lõm + 1 bướu lồi), để vệt sáng trên men chạy liền một mạch như đồ thật
    from scipy.optimize import least_squares
    r=np.array(rows,float); Y=np.linspace(0,H,80); f=PchipInterpolator(r[:,0],r[:,1:],axis=0)(np.minimum(Y,r[-1,0])); R=lambda m,k:k*np.logaddexp(0,(Y-m)/k); ra=[]; sai=[]   # R: đường gãy bo tròn
    T=np.clip((H-Y)/.02,.35,1)
    for i in range(f.shape[1]):
        q=f[:,i]
        if np.ptp(q)<.004 or i==4: ra.append(q); sai.append(0); continue
        g=lambda p:p[0]+p[1]*Y+p[2]*R(p[3]*.1,max(.008,abs(p[4])*.01))-p[5]*R(p[6]*.1,max(.008,abs(p[7])*.01)); b=None
        for m1,m2 in((1.6,3.),(2.2,3.3),(1.2,2.6),(2.6,3.4)):
            z=least_squares(lambda p:np.r_[(g(p)-q)*T*1000,.05*(abs(p[4])<.8),.3*p[2],.3*p[5]],[q[0],0,.5,m1,2,.5,m2,2],loss='soft_l1',f_scale=3); b=z if b is None or z.cost<b.cost else b
        e=g(b.x); e=e if abs(e-q).max()<.005 else q; ra.append(e); sai.append(round(float(abs(e-q).max()*1000),1))
    return [[float(y),*map(float,a)] for y,a in zip(Y[::3],np.stack(ra,1)[::3])],sai
class O:  # lưới điểm trong một hộp
    def __init__(s,b,h): 
        s.b,s.h=b,h; s.a=[np.arange(b[2*i],b[2*i+1]+h,h,dtype=np.float32) for i in range(3)]; s.x=s.a[0][:,None,None]; s.y=s.a[1][None,:,None]; s.z=s.a[2][None,None,:]
    def chuan(s,g):  # chia cho độ dốc để ra gần đúng khoảng cách thật
        d=np.gradient(g,s.h); return g/np.sqrt(d[0]**2+d[1]**2+d[2]**2+1e-6)
    def luoi(s,f):
        f=np.broadcast_to(f,[len(a) for a in s.a]); f=np.pad(f,1,constant_values=.05); v,t,_,_=measure.marching_cubes(f.astype(np.float32),0.,spacing=(s.h,)*3); v+=np.array([s.b[0],s.b[2],s.b[4]])-s.h; return v.astype(np.float32),t[:,::-1].astype(np.int32)
    # khối xếp lát: mỗi lát [y, sau, trước, nửa rộng, nửa dài phần mũi, mũ mũi, bo góc sau]
    def lat(s,rows,sau=None,kt=.0,muot=None):  # sau: [cao, nửa rộng phần đuôi]; kt: đoạn đuôi giữ nguyên bề rộng đó
        p=noi(rows,muot)(s.a[1])[None,:,None,:]; zb,zf,w,c,n,rb=[p[...,i].astype(np.float32) for i in range(6)]; zc=zf-c; ax=np.abs(s.x)+1e-6; w0=w
        if sau: wr=noi(sau,muot)(s.a[1])[None,:,None,0].astype(np.float32); u=np.clip((zc-s.z)/np.maximum(zc-kt,.05),0,1); w=w+(wr-w)*u*u*(3-2*u)
        t=np.maximum(s.z-zc,0)/c; g=((ax/w)**n+t**n)**(1/n)-1; g=g*np.minimum(w0,c); g=s.chuan(np.broadcast_to(g,[len(a) for a in s.a])); return smax(g,np.broadcast_to(zb-s.z,g.shape),np.maximum(rb,1e-3))
    # hộp mặt trước hơi cong: mỗi lát [y, sau, trước, nửa rộng, cong, bo góc]
    def hopcong(s,rows,bosau=.012):
        p=noi(rows)(s.a[1])[None,:,None,:]; zb,zf,w,cg,r=[p[...,i].astype(np.float32) for i in range(5)]; ax=np.abs(s.x); return smax(smax(ax-w,s.z-(zf-cg*np.minimum(ax/w,1.2)**2),r*1.7),zb-s.z,bosau)
    def cat(s,f,y0,y1,k=.006,k0=None): return smax(smax(f,s.y-y1,k),y0-s.y,k0 or k)
    # mặt bằng nắp bồn: dài từ sau zr tới trước zf, rộng nhất w tại zf-c, đuôi rộng wr, bo góc đuôi r
    def matnap(s,zr,zf,w,c,n,wr,r,tron=0):
        zc=zf-c; ax=np.abs(s.x)+1e-6; t=np.maximum(s.z-zc,0)/c; g=((ax/w)**n+t**n)**(1/n)-1; g=g*min(w,c); u=np.clip((zc-s.z)/(zc-zr),0,1.3); ws=w-(w-wr)*u**2 if not tron else w-(w-wr)*u**2.2; g2=ax-ws; g=np.where(s.z>zc,g/1.0,g2); return smax(g,zr-s.z,r)
def gop(*ds):
    v=[];t=[];n=0
    for a,b in ds: v.append(a); t.append(b+n); n+=len(a)
    return np.concatenate(v),np.concatenate(t)
def elip(o,cx,cy,cz,rx,ry,rz): g=np.sqrt(((o.x-cx)/rx)**2+((o.y-cy)/ry)**2+((o.z-cz)/rz)**2)-1; return g*min(rx,ry,rz)
def tru(o,cx,cy,cz,r,h,k=.0015,truc='y',rz=None):
    X,Y,Z=o.x-cx,o.y-cy,o.z-cz
    if truc=='y': q=np.sqrt(X**2+(Z*(r/(rz or r)))**2)-r; e=np.abs(Y)-h/2
    elif truc=='z': q=np.sqrt(X**2+Y**2)-r; e=np.abs(Z)-h/2
    else: q=np.sqrt(Y**2+Z**2)-r; e=np.abs(X)-h/2
    return smax(q,e,k)
def hopbo(o,cx,cy,cz,w,h,d,r): q=[np.abs(o.x-cx)-w/2+r,np.abs(o.y-cy)-h/2+r,np.abs(o.z-cz)-d/2+r]; return np.sqrt(np.maximum(q[0],0)**2+np.maximum(q[1],0)**2+np.maximum(q[2],0)**2)+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
def ong(o,pts,rs,sx=1.,k=.02):  # ống cong trong mặt phẳng giữa: pts [(z,y)], rs bán kính; sx: bè ngang
    P=np.array(pts,float); u=np.linspace(0,1,len(P)); U=np.linspace(0,1,len(P)*5); P=np.stack([PchipInterpolator(u,P[:,i])(U) for i in(0,1)],1); R=PchipInterpolator(u,np.broadcast_to(rs,len(pts)).astype(float))(U); y,z=np.meshgrid(o.a[1],o.a[2],indexing='ij'); d=np.full(y.shape,9.); r=np.full(y.shape,float(R[0]))
    for a,b,ra,rb in zip(P[:-1],P[1:],R[:-1],R[1:]):
        v=b-a; t=np.clip(((z-a[0])*v[0]+(y-a[1])*v[1])/(v@v+1e-12),0,1); q=np.hypot(z-a[0]-t*v[0],y-a[1]-t*v[1]); m=q<d; d=np.where(m,q,d); r=np.where(m,ra+(rb-ra)*t,r)
    return (np.sqrt((o.x/sx)**2+d[None]**2)-r[None]).astype(np.float32)
def noikhoi(f,k): return lambda o,q:smin(q,f(o),k)
def gop_noi(yc,cao=.0022,day=.007):  # đường gân nổi mờ trên mặt két
    return lambda o,k:k-cao*np.clip((o.y-yc(o.x))/day+.5,0,1)*np.clip((o.z-.13)/.05,0,1)
def nut(kieu,y,z,x=0):  # nút xả mạ crôm trên nắp két
    if kieu=='tron':
        o=O((x-.03,x+.03,y-.004,y+.014,z-.03,z+.03),.0006); de=smin(tru(o,x,y+.001,z,.0275,.006,.003),elip(o,x,y+.002,z,.0245,.0065,.0245),.003); ranh=np.abs(o.x-x-.004*np.cos(o.z*0))-.0006; de=smax(de,-smax(ranh,o.y*0+(y+.0055)-o.y,.0005),.001); return [('crom',*o.luoi(de))]
    if kieu=='bau':
        o=O((x-.036,x+.036,y-.004,y+.013,z-.024,z+.024),.0006); de=smin(tru(o,x,y+.001,z,.0335,.006,.003,rz=.0215),elip(o,x,y+.002,z,.029,.006,.0175),.002); de=smax(de,-smax(np.abs(o.x-x-.006)-.0006,(y+.005)-o.y,.0005),.001); return [('crom',*o.luoi(de))]
    if kieu=='vuong':   # nút chữ nhật nằm gần sát mặt nắp, chia 2 phím bằng một khe mảnh
        o=O((x-.036,x+.036,y-.004,y+.010,z-.024,z+.024),.0005); de=hopbo(o,x,y+.001,z,.064,.006,.040,.0028); a=smin(hopbo(o,x-.0105,y+.0025,z,.0345,.0056,.0325,.0022),hopbo(o,x+.0185,y+.0025,z,.0205,.0056,.0325,.0022),.0004); return [('crom',*o.luoi(np.minimum(de,a)))]
def gat(x,y,z,dai=.075,k=1):  # tay gạt mạ crôm ở mặt trước két
    o=O((x-.03,x+dai+.01,y-.03,y+.025,z-.004,z+.036),.0007); de=tru(o,x,y,z+.005,.017,.012,.004,'z'); co=tru(o,x,y,z+.014,.009,.018,.003,'z'); u=np.clip((o.x-x)/dai,0,1); can=np.sqrt(((o.y-(y-.010*u**1.5))/(.0085-.002*u))**2+((o.z-(z+.022-.003*u))/.0055)**2)-1; can=smax(can*.0055,smax(-(o.x-x+.009),o.x-x-dai,.004),.006); return [('crom',*o.luoi(smin(smin(de,co,.004),can,.005)))]
def boncau(s):
    L,W,H=s['kt']; s=dict(s); s['than'],sai=em(s['than'],max(s['vanh'],.30)+.03) if s.get('em',1) else (s['than'],0); print('em lệch mm',sai); h=s.get('h',.0026); o=O((0,W/2+.02,-.004,H+.02,-.006,L+.02),h); yr=s['vanh']; doc=s.get('doc',.0)   # doc: vành sau cao hơn vành trước
    vanh=lambda oo:yr+doc*np.clip((L-.05-oo.z)/(L-.25),0,1.05)
    k=[list(q) for q in s['ket']]; roi=s.get('roi'); y0,y1=k[0][0],k[-1][0]
    if roi:
        f=o.lat(s['than'],s['sau'],s.get('dk',.10),s.get('muot')); f=smax(f,o.y-vanh(o),s.get('bovanh',.010)); kt=o.cat(o.hopcong(k,s.get('boket',.014)),y0,y1,.005,s.get('boday',.025))
    else:   # một khối: thân và két chung một mặt hông, chỉ khoét góc trước két
        wk=k[0][3]; duoi=[[q[0],min(q[3],wk)] for q in s['than'] if q[0]<yr-.02]; duoi=[q for q in s.get('sau',duoi) if q[0]<yr-.004]+[[yr,wk]]+[[q[0],q[3]] for q in k if q[0]>yr+.03]
        f=o.lat(s['than'],duoi,k[0][2]+.012,s.get('muot',.022)); q=noi(k)(o.a[1])[None,:,None,:].astype(np.float32); zf=q[...,1]-q[...,3]*np.minimum(np.abs(o.x)/q[...,2],1.2)**2; bk=q[...,4]*1.7; e=np.clip((o.y-yr-.01)/.05,0,1); bo=s.get('bovanh',.010)*(1-e)+bk*e
        pr=smin(np.broadcast_to(o.y-vanh(o),f.shape),np.broadcast_to(o.z-zf,f.shape),s.get('knoi',.022)*2); f=smax(smax(f,pr,bo),o.y-y1,.004)
    f=smax(f,-o.y,.004)
    if 'cot' in s: f=smin(f,smax(smax(o.hopcong(s['cot']),o.y-s['cot'][-1][0],.01),-o.y,.004),s.get('kcot',.006))
    for g in s.get('them',()): f=g(o,f)
    ra=[]
    if roi: a=[O.luoi(o,np.concatenate([q[:0:-1],q]) if 0 else q) for q in ()]
    def guong(q):   # lưới nửa phải -> cả khối
        o2=O((-(W/2+.02),W/2+.02,-.004,H+.02,-.006,L+.02),h); q=np.broadcast_to(q,[len(a) for a in o.a]); n=q.shape[0]; full=np.concatenate([q[:0:-1],q],0); o2.b=(-(n-1)*h,)+o.b[1:]; o2.a=[np.arange(2*n-1)]+o.a[1:]; return O.luoi(o2,full)
    if roi and s.get('hoaket'): kt=s['hoaket'](o,kt)
    if roi: ra+=[('su',*guong(f)),('su',*guong(kt))]
    else: ra.append(('su',*guong(f)))
    # nắp két
    kn=s['napket']; day=kn['day']; ov=kn.get('du',.004); a=k[-1]; yn=y1+.0016; q=O((0,W/2+.03,yn-.004,yn+day+kn.get('vom',0)+.006,-.012,a[2]+.03),.0016); n=q.hopcong([[yn-.01,a[1]-ov*.5,a[2]+ov,a[3]+ov,a[4],a[5]+ov*.3],[yn+.1,a[1]-ov*.5,a[2]+ov,a[3]+ov,a[4],a[5]+ov*.3]]); vom=kn.get('vom',0)*(1-(q.x/(a[3]+ov))**2*.9-((q.z-(a[1]+a[2])/2)/((a[2]-a[1])/2+ov))**2*.35); n=smax(smax(n,q.y-(yn+day+vom),kn.get('bo',.012)),yn-q.y,.003)
    if kn.get('go'): n=np.minimum(n,smax(smax(n-.02,np.sqrt((q.y-(yn+day))**2+(q.z-(a[1]+.012))**2)-.011,.002),np.abs(q.x)-a[3]-ov+.004,.004))
    m=q.a[0].size; full=np.concatenate([np.broadcast_to(n,[len(t) for t in q.a])[:0:-1],np.broadcast_to(n,[len(t) for t in q.a])],0); q2=O((0,0.01,0,.01,0,.01),.0016); q2.b=(-(m-1)*q.h,)+q.b[1:]; q2.a=[np.arange(2*m-1)]+q.a[1:]; q2.h=q.h; ra.append(('su',*q2.luoi(full)))
    # bệ ngồi + nắp bồn
    nb=s['nap']; zr=nb['sau']; zf=L-.004+nb.get('ra',0); w=nb.get('w',W/2-.002); c=nb.get('c',.27); mu=nb.get('n',2.15); wr=nb.get('wr',w*.8); hat=nb.get('hat',0); dn=nb['day']; de=nb.get('be',.014); r=nb.get('r',.02)
    q=O((0,w+.02,yr-.004,yr+doc+de+dn+hat+.02,zr-.02,zf+.02),.0016); v=vanh(q)
    be=q.matnap(zr+.03,zf-.0025,w-.0025,c,mu,wr-.002,r,nb.get('tron',0)); be=smax(smax(be,q.y-(v+.002+de),.005),(v+.002)-q.y,.004)
    u=np.clip((zr+nb.get('dh',.11)-q.z)/nb.get('dh',.11),0,1); nang=hat*u**2; vm=nb.get('vom',.003); b0=v+.004+de+nang; pl=q.matnap(zr,zf,w,c,mu,wr,r,nb.get('tron',0)); dinh=b0+dn+vm*(1-(q.x/w)**2); dinh=dinh-(nb['lom'][1]*np.clip((-pl-nb['lom'][0])/.007+.5,0,1)**2*(3-2*np.clip((-pl-nb['lom'][0])/.007+.5,0,1)) if 'lom' in nb else 0); pl=smax(smax(pl+nb.get('vat',0)*np.clip(q.y-b0,0,1),q.y-dinh,nb.get('bo',.009)),b0-q.y,.004)
    bl=np.full([len(t) for t in q.a],.05,np.float32)
    for sx in(.075,): bl=np.minimum(bl,hopbo(q,sx,yr+doc+.010,zr+.018,.045,.028+hat*.8,.034,.008))
    for z_ in(be,pl,bl): z_=np.broadcast_to(z_,[len(t) for t in q.a]); m=z_.shape[0]; q2=O((0,.01,0,.01,0,.01),.0016); q2.b=(-(m-1)*q.h,)+q.b[1:]; q2.a=[np.arange(2*m-1)]+q.a[1:]; ra.append(('nhua',*q2.luoi(np.concatenate([z_[:0:-1],z_],0))))
    yd=yn+day+kn.get('vom',0)*.97; zk=(a[1]+a[2])/2
    if s['nut']=='gat': ra+=gat(-a[3]+.052,y1-.050,a[2]-a[4]*(1-.052/a[3])**2-.002)
    else: ra+=nut(s['nut'],yd-.0015,zk+s.get('zn',0))
    lz=s.get('lz',0); lg=s.get('logo') or (.60,-.034); X=a[3]*lg[0]; return ra,dict(cao=H,dai=L,rong=W,loai=None,logo=None if s.get('logo',1) is None else [float(X),float(y1+lg[1]),float(lz+noi(k)(y1+lg[1])[1]-a[4]*(X/a[3])**2),float(np.arctan(2*a[4]*X/a[3]**2)),float(np.arctan((k[-1][2]-k[-2][2])/(k[-1][0]-k[-2][0])))])
def luu(ma,ra,tt):
    d={}; 
    for i,(m,v,t) in enumerate(ra): d['v%d'%i]=v; d['t%d'%i]=t
    np.savez('/tmp/w/kd/%s.npz'%ma,vl=np.array([a[0] for a in ra]),tt=np.array([repr(tt)]),**d); print(ma,sum(len(a[2]) for a in ra)//1000,'nghìn mặt',flush=True)
