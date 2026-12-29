import sys; sys.path.insert(0,'/tmp/w')
import phong as P; from phong import *
import numpy as np
S={
 'toi-gian':dict(lam=('sau',-1.66,1.82,5,3,'GKS-SD'),ut=('sau',-1.16),ten=1,tuong=('tuongbe',),san=('sanbe',),phao=1,tran=0xf3f0ea,lv=1,trai='vuon',phai='kin',guong='tron',led=1,vien=('kim','crom'),tu=('treo','walnut','daxam'),kim='den',khung=0x1b1b1b,cua='walnut',cay=[]),
 'sang-trong':dict(lam=('phai',.40,1.18,5,5,'GKS-KC'),ut=('phai',1.95),tuong=('gach',0xcdbfab,0xa99a84,.6,1.2,.30),san=('cam',1.2,1.2),tran=0xf7f2e9,lv=-1,giua=('cam',.70,1.3),ke=1,trai='cuakinh',phai='gach',guong='vuong',led=1,vien=('kim','vang'),tu=('treo','walnut','cam'),kim='vang',khung=0x3d2c1d,cua='walnut',cay=['tall']),
 'thien-nhien':dict(lam=('phai',.40,1.18,5,5,'BM004'),ut=('phai',1.95),tuong=('gach',0x6c7a62,0x4b5645,.6,1.2,.38),san=('sanxanh',),tran=0xeceee6,lv=-1,giua=('tuong',.72),ke=2,trai='vuon',phai='gach',guong='vuong',led=1,vien=('kim','den'),tu=('treo','oak','oak'),kim='den',khung=0x171a16,cua='oak',cay=['02']),
 'bac-au':dict(lam=('phai',.40,1.18,5,5,'GKS-BB'),ut=('phai',1.95),tuong=('son',0xd8cebf),san=('sanbe',),phao=1,tran=0xfaf7f1,lv=-1,nan='phai',ru=1,trai='cuakinh',phai='gach',guong='tron',led=1,vien=('go','oak'),tu=('treo','oak','dasang'),kim='vang',khung=0x8b6a48,cua='oak',cay=['tall']),
 'dong-duong':dict(lam=('sau',.86,1.92,4,2,'BM009'),ut=('phai',2.20),tuong=('son',0xd6c8b0),san=('bong',),tran=0xf6f0e4,lv=-1,chantuong=1,dam='go',tranh=1,chau=2,trai='vuon',phai='cuaden',guong='vom',vien=('son',0x17100c),tu=('may','den','den'),den='long',kim='den',khung=0x17100c,cua='den',cay=['tall']),
 'japandi':dict(lam=('phai',.40,1.18,5,5,'BM008'),ut=('phai',1.95),tuong=('son',0xd9cdb9),san=('sanbe',),tran=0xf8f3ea,lv=-1,giua=('betong',.70),nan='hai',hoc=1,trai='cuakinh',phai='gach',guong='oval',led=1,vien=('go','oak'),tu=('nan','oak','dasang'),kim='den',khung=0x6a543d,cua='oak',cay=[],hoa=1),
 'cong-nghiep':dict(lam=('phai',.40,1.18,5,5,'BM031'),ut=('phai',1.95),tuong=('betong',),san=('betongsan',),tran=0xb9b6b1,lv=-1,dam='ong',ru=1,trai='khungsat',phai='gach',guong='vuong',vien=('kim','den'),tu=('sat','oak','daden'),den='bong',kim='den',khung=0x101010,cua='sat',cay=['02']),
 'resort':dict(lam=('phai',.40,1.18,5,5,'BM025'),ut=('phai',1.95),tuong=('son',0xd3c7b3),san=('sanbe',),tran='go',lv=-1,giua=('dahoc',.74),vuonsau=1,trai='vuon',phai='gach',guong='tron',vien=('go','oak'),tu=('treo','oak','dasang'),kim='den',khung=0x4a3420,cua='oak',cay=['tall']),
 'da-xam':dict(lam=('phai',.40,1.18,5,5,'BM008'),ut=('phai',1.95),tuong=('haimau',),san=('daxamsan',),tran=0xf6f2eb,lv=1,cuasau=(-1.60,-.84,1.06,2.26),kehop=(-.60,1.10,2.26,.25),phao=1,hopden=1,trai=None,phai='gach',guong='tu',led=1,vien=('kim','vang'),tu=('treo','soi','datrang'),tay='vang',kim='crom',khung=0x5a554f,cua='trang',cay=['02'],chau=1),
}
DAVAN={'haimau':(-2.,3.4,-.02,2.62),'daxamsan':(-2.,2.,-3.4,.1),'datrang':(-.2,2.,-.7,1.),'sanbe':(-2.,2.,-3.4,.1),'sanxanh':(-2.,2.,-3.4,.1),'tuongbe':(-2.,3.4,-.02,2.62)}  # ảnh vân đá vẽ bằng veda.py: vùng [trái, phải, dưới, trên] tính bằng mét
def vl(k,*a):
    if k in DAVAN: return daanh(k,*DAVAN[k])
    if k=='gach': return gach(a[0],a[1],a[2],a[3],a[4])
    if k=='cam': return cam(a[0],a[1])
    if k=='son': return sonnuoc(a[0],.8)
    if k=='betong': return gach(0x9a9690,0x55524e,1.2,1.3,.55,1.25,sangtoi=.06)
    if k=='betongsan': return gach(0x8b8883,0x5f5c58,.9,.9,.30,1.1)
    if k=='dahoc': return dahoc()
    if k=='bong': return bong()
    if k=='go': return go(*a)
    if k=='kim': return kimloai(a[0])
def go(k,ngang=0):
    r=math.pi/2 if ngang else 0
    if k=='oak': return anhvl('wall.oak',.5,rot=r,sang=1.02,sat=.86,tint=0xf8e8d2,nm=.6)
    if k=='walnut': return anhvl('wall.walnut',1.8,rot=r,sang=.62,sat=.78,tint=0xfbeedb,nm=.6)
    if k=='den': return anhvl('timber.grey-oak',1.,rot=r,sang=.085,sat=.8,nm=.9,nham=.38)
    if k=='sat': return kimloai('den')
    if k=='soi': return anhvl('wall.oak',.5,rot=r,sang=2.3,sat=.55,tint=0xfbeed8,nm=.5)
    if k=='trang': return tron(0xe6dfd4,.36)
    if k=='tran': return anhvl('floor.oak',1.2,rot=r,sang=.72,tint=0xe2b98c,nm=.8)
def mat(k,am=False):
    if k=='cam': return cam(9.,9.)
    if k=='oak': return go('oak',1)
    if k=='den': return go('den',1)
    if k=='datrang': return daanh(k,*DAVAN[k])
    c={'daxam':(0x8f887e,.28),'dasang':(0xd9d1c4,.30),'daden':(0x2a2a2b,.34)}[k]; return gach(c[0],c[0],9.,9.,c[1],.9)
RD=random.Random(5)
def hong(side,z,y,w): return ((-NR+w) if side=='trai' else (NR-w), y, z)
def hw(side,dz,h,d,z,y,w,m,**k): x,yy,zz=hong(side,z,y,w); return hop(d,h,dz,x,yy,zz,m,**k)
def la_ru(x,y,z,n=26,dai=.8,seed=1):
    r=random.Random(seed); m=M('la'); m.set(mau=(.055,.13,.028),nham=.55); u=m.n('ShaderNodeObjectInfo'); 
    hs=m.n('ShaderNodeHueSaturation'); hs.inputs['Color'].default_value=(.075,.17,.035,1); m.t.links.new(m.math('MULTIPLY_ADD',u.outputs['Random'],.05,.475),hs.inputs['Hue']); m.t.links.new(m.math('MULTIPLY_ADD',u.outputs['Random'],.8,.6),hs.inputs['Value']); m.vao(hs.outputs[0],'Base Color'); tl=m.n('ShaderNodeBsdfTranslucent'); m.t.links.new(hs.outputs[0],tl.inputs[0]); mx=m.n('ShaderNodeMixShader'); mx.inputs[0].default_value=.3; m.l(m.b,0,mx,1); m.l(tl,0,mx,2); m.l(mx,0,m.out,0)
    # lá trầu bà hình tim
    pts=[]; N=10; bm=bmesh.new(); hang=[]
    for i in range(N+1):
        t=i/N; w=.52*math.sin(math.pi*min(1,t*.93+.07)**.62)*(1-t*.15); yy=t-.12*(1-t)*4*abs(0); row=[]
        for k in (-1,-.5,0,.5,1): row.append(bm.verts.new((k*w, yy-(.13*(abs(k))*(1-t)**2 if t<.4 else 0), -.16*t*t+.10*abs(k)*w-.03*math.sin(k*3))))
        hang.append(row)
    for a,b in zip(hang,hang[1:]):
        for k in range(4): bm.faces.new((a[k],a[k+1],b[k+1],b[k]))
    me=bpy.data.meshes.new('la'); bm.to_mesh(me); bm.free(); me.shade_smooth(); me.materials.append(m.m); stem=M('cuong').set(mau=(.09,.16,.04),nham=.5).m
    for i in range(n):
        a=r.uniform(0,6.28); q=.075; px,pz=x+math.cos(a)*q,z+math.sin(a)*q*.8; L=dai*r.uniform(.35,1); ds=[(x+math.cos(a)*.03,y+.01,z+math.sin(a)*.03),(px,y+.045,pz)]; yy=y+.03; pr=[]
        while yy>y-L: 
            px+=r.gauss(0,.007); pz=max(.03,pz+r.gauss(0,.005)); ds.append((px,yy,pz)); pr.append((px,yy,pz)); yy-=.034
        ong(ds,.0016,stem)
        for (lx,ly,lz) in pr:
            if r.random()<.30: continue
            o=bpy.data.objects.new('la',me); SC().objects.link(o); s=r.uniform(.034,.078); an=r.uniform(0,6.28); o.matrix_world=Matrix.Translation(V(lx,ly,lz))@Matrix.Rotation(an,4,'Z')@Matrix.Rotation(r.uniform(-1.5,-.5),4,'X')@Matrix.Rotation(r.uniform(-.5,.5),4,'Y')@Matrix.Scale(s,4)
def SC(): return P.SC
def canhhoa(x,y,z,seed=3,cao=.55):
    r=random.Random(seed); th=M('canh').set(mau=(.10,.06,.04),nham=.8).m; hm=M('hoa').set(mau=(.80,.52,.50),nham=.6,ss=.2).m; nh=tron(0xe6c670,.6)
    bm=bmesh.new()
    for k in range(5):
        R=Matrix.Rotation(k*1.2566,4,'Z')@Matrix.Rotation(-.45,4,'X'); q=[R@Vector(p) for p in ((0,0,0),(-.42,.5,.05),(-.25,.95,.12),(.25,.95,.12),(.42,.5,.05))]; bm.faces.new([bm.verts.new(p) for p in q])
    me=bpy.data.meshes.new('hoa'); bm.to_mesh(me); bm.free(); me.materials.append(hm)
    def canh(p,d,l,w,c):
        ds=[p]; q=Vector(p); d=Vector(d)
        for i in range(6):
            d=(d+Vector((r.gauss(0,.13),r.gauss(0,.06),r.gauss(0,.11)))).normalized(); q=q+d*l/6; ds.append(tuple(q))
            if c<2 and r.random()<.5: canh(tuple(q),(d.x+r.uniform(-.9,.9),d.y*.7,d.z+r.uniform(-.6,.6)),l*r.uniform(.3,.55),w*.6,c+1)
            for _ in range(2 if c else (1 if i>2 else 0)):
                if r.random()<.62:
                    o=bpy.data.objects.new('hoa',me); SC().objects.link(o); s=r.uniform(.009,.016); o.matrix_world=Matrix.Translation(V(*(q+Vector((r.gauss(0,.008),r.gauss(0,.006),r.gauss(0,.008))))))@Matrix.Rotation(r.uniform(0,6),4,'Z')@Matrix.Rotation(r.uniform(-1.5,1.5),4,'X')@Matrix.Scale(s,4)
        ong(ds,w,th)
    for i in range(6): canh((x,y,z),(math.cos(i*2.4)*.45,1,math.sin(i*2.4)*.3),cao*r.uniform(.7,1.1),.0028,0)
def khan(x,y,z,w,h,mau,truc='x'): # khăn vắt trên thanh treo
    prof=[]; R=.013
    for i in range(26): prof.append((-h*.82+(h*.82)*i/25,-R))
    for i in range(1,8): a=math.pi*i/8; prof.append((R*math.sin(a),-R*math.cos(a)))
    for i in range(26): prof.append((-h*i/25,R))
    nx=40; vs=[];fs=[]
    for yy,off in prof:
        for k in range(nx+1):
            u=k/nx-.5; f=max(0,-yy)/h; s=1 if off>0 else -1; g=.007*f*math.sin(u*19+1)*1.0+.004*f*math.sin(u*41+2); 
            a=(x+u*w*(1-.03*f),y+yy,z+off*(1+f*.7)+g); vs.append(V(*a) if truc=='x' else V(z+off*(1+f*.7)+g if 0 else x+off*(1+f*.7)+g,y+yy,z+u*w*(1-.03*f)))
    for i in range(len(prof)-1):
        for k in range(nx): q=i*(nx+1)+k; fs.append((q,q+1,q+nx+2,q+nx+1))
    me=bpy.data.meshes.new('khan'); me.from_pydata(vs,[],fs); uvmet(me); me.shade_smooth(); o=them(me,vai(mau),'khan'); m=o.modifiers.new('d','SOLIDIFY'); m.thickness=.007; m.offset=0; b=o.modifiers.new('s','SUBSURF'); b.levels=b.render_levels=1
def chai(x,y,z,k,co=1):
    r=.030*co; h=.13*co; c=[0x2a2420,0xd9cfbd,0x4b2f16,0x35402f][k%4]
    if k%4==2: m=M('thuytinhnau').set(mau=(.25,.09,.02),nham=.05,tr=.85).m
    else: m=tron(c,.35)
    tru(r,r,h,x,y+h/2,z,m,bo=.004); tru(r*.42,r*.42,.018*co,x,y+h+.009*co,z,tron(0x111111,.35)); tru(.0035,.0035,.03*co,x,y+h+.03*co,z,tron(0x111111,.35)); hop(.012*co,.007*co,.045*co,x,y+h+.046*co,z+.012*co,tron(0x111111,.35),bo=.002)
def xepda(x0,x1,y0,y1): # tường đá: từng viên đá thật, lồi lõm khác nhau
    r=random.Random(11); pts=[]; tries=0
    while tries<5000:
        tries+=1; p=(r.uniform(x0-.1,x1+.1),r.uniform(y0-.1,y1+.1)); q=r.choice((.15,.19,.24,.28))
        if all(math.hypot(p[0]-a[0],(p[1]-a[1])*1.25)>(q+a[2])/2 for a in pts): pts.append((*p,q))
    m=M('da'); oi=m.n('ShaderNodeObjectInfo'); tc=m.n('ShaderNodeTexCoord'); W=m.math('MULTIPLY',oi.outputs['Random'],30); n1=m.noise(tc.outputs['Object'],6,9,.68,.5,W); n2=m.noise(tc.outputs['Object'],38,7,.72,0,W); n3=m.noise(tc.outputs['Object'],170,3,.6)
    a=m.ramp(oi.outputs['Random'],[(0,hexl(0x7c756d)),(.3,hexl(0x968d81)),(.55,hexl(0x86807a)),(.8,hexl(0xa3978a)),(1,hexl(0x6f6a64))]).outputs[0]; a=m.mix(.8,a,m.ramp(n1.outputs[0],[(.28,(.18,.18,.18)),(.72,(.80,.80,.78))]).outputs[0],'SOFT_LIGHT'); a=m.mix(.5,a,n2.outputs[0],'SOFT_LIGHT'); m.vao(a,'Base Color'); m.set(nham=.86); m.bump(m.math('ADD',n2.outputs[0],m.math('MULTIPLY',n3.outputs[0],.25)),1,.010)
    for i,p in enumerate(pts):
        poly=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
        for j,q in enumerate(pts):
            if i==j or math.hypot(p[0]-q[0],p[1]-q[1])>.8: continue
            nx,ny=q[0]-p[0],q[1]-p[1]; L=math.hypot(nx,ny); c=(p[0]+q[0])/2*nx+(p[1]+q[1])/2*ny-.0065*L; o=[]
            for a_,b_ in zip(poly,poly[1:]+poly[:1]):
                da,db=a_[0]*nx+a_[1]*ny-c,b_[0]*nx+b_[1]*ny-c
                if da<=0: o.append(a_)
                if da*db<0: t=da/(da-db); o.append((a_[0]+(b_[0]-a_[0])*t,a_[1]+(b_[1]-a_[1])*t))
            poly=o
            if len(poly)<3: break
        if len(poly)<3: continue
        cx=sum(q[0] for q in poly)/len(poly); cy=sum(q[1] for q in poly)/len(poly); ds=[]
        for a_,b_ in zip(poly,poly[1:]+poly[:1]):
            n=max(1,int(math.dist(a_,b_)/.016))
            for k in range(n): ds.append((a_[0]+(b_[0]-a_[0])*k/n,a_[1]+(b_[1]-a_[1])*k/n))
        for _ in range(4): ds=[((ds[k-1][0]+2*ds[k][0]+ds[(k+1)%len(ds)][0])/4,(ds[k-1][1]+2*ds[k][1]+ds[(k+1)%len(ds)][1])/4) for k in range(len(ds))]
        dep=r.uniform(.014,.040); vs=[];fs=[];n=len(ds); vong=[(1,0),(1,.45),(.985,.75),(.95,.93),(.86,1.0),(.66,1.03),(.4,1.05),(.15,1.05)]; tx,ty=r.uniform(-.05,.05),r.uniform(-.05,.05)
        for sc_,d_ in vong:
            for (a_,b_) in ds:
                X=cx+(a_-cx)*sc_; Y=cy+(b_-cy)*sc_; g_=noise.noise(Vector((X*9+i,Y*9,0)))*.010+noise.noise(Vector((X*26,Y*26+i,3)))*.0045; vs.append(V(X+g_*.4,Y+g_*.3,(dep+(X-cx)*tx+(Y-cy)*ty+g_)*d_-.001))
        vs.append(V(cx,cy,dep*1.05))
        for k in range(len(vong)-1):
            for q in range(n): a_=k*n+q; b_=k*n+(q+1)%n; fs.append((a_,b_,b_+n,a_+n))
        k=(len(vong)-1)*n; fs+=[(k+q,k+(q+1)%n,len(vs)-1) for q in range(n)]
        me=bpy.data.meshes.new('da'); me.from_pydata(vs,[],fs); me.shade_smooth(); them(me,m.m,'da')
def lobt(x0,x1,y0=.0,y1=CAO,z=0): # lỗ ti bê tông
    for i in range(-3,4):
        for j in range(0,3):
            for u,v in((.12,.12),(1.08,.12),(.12,1.18),(1.08,1.18)):
                x,y=i*1.2+u,j*1.3+v
                if x0+.02<x<x1-.02 and y<y1-.03 and not(abs(x)<.6 and y<.7): tru(.011,.011,.002,x,y,z+.0005,tron(0x2d2b29,.9),truc='z',n=24)
def vuon(side,z0,z1,w0=-.15,sau=False): # vườn thật ngoài cửa: sỏi, cây, tường rào
    n0='trai' if side=='sau' else side
    def T(z,y,w): return hong(side,z,y,w) if side!='sau' else (z,y,w)
    zc=(z0+z1)/2; W=(z1-z0); soi=dahoc() if 0 else gach(0x8a8274,0x8a8274,9.,9.,.9,1.)
    a=T(zc,-.06,-1.35); (hop(2.5,.04,W+14,*a,datmau()) if side!='sau' else hop(W+14,.04,2.5,*a,datmau()))
    fen=anhvl('wall.plaster-clay',2.,sang=.95,sat=.55) ; a=T(zc,1.1,-2.55); (hop(.1,2.7,W+14,*a,fen) if side!='sau' else hop(W+14,2.7,.1,*a,fen))
    r=random.Random(int(zc*100)+len(side)); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1); me=bpy.data.meshes.new('soi'); bm.to_mesh(me); bm.free(); me.shade_smooth(); me.materials.append(gach(0xc9c0b1,0xc9c0b1,9.,9.,.65,1.))
    for i in range(int(230*W)):
        z=r.uniform(z0-.4,z1+.4); w=-r.uniform(.17,.75); s=r.uniform(.016,.042); o=bpy.data.objects.new('soi',me); SC().objects.link(o); x,y,zz=T(z,-.035+s*.4,w); o.matrix_world=Matrix.Translation(V(x,y,zz))@Matrix.Rotation(r.uniform(0,6),4,'Z')@Matrix.Diagonal((s*1.3,s,s*.65,1))
    E=W+.9+(3.6 if side!='sau' else 1.2); K=int(6*E)
    for i in range(K):
        z=z0-.45+E*(i+.5)/K+r.uniform(-.1,.1); far=i%2; w=-(1.95 if far else 1.15)+r.uniform(-.15,.15); k=['plant.floor-tall','plant.floor-02'][r.random()<(.35 if far else .6)]; s=r.uniform(1.35,1.75) if k.endswith('tall') else r.uniform(1.2,1.6); x,y,zz=T(z,-.30*s if k.endswith('tall') else -.22*s,w); nhap(k,x,y,zz,s,r.uniform(0,6.28))
UTY={'UT14':.36,'UT15':.45,'UT01':.56}
def cuaso_sau(a,b,y0,y1,vt,kh):  # cửa sổ tường sau có rèm sáo gỗ trắng kéo hai phần ba, nắng xuyên khe
    z=-.06; hop(a+1.95,CAO,.12,(a-1.95)/2,CAO/2,z,vt); hop(1.95-b,CAO,.12,(b+1.95)/2,CAO/2,z,vt); hop(b-a,y0,.12,(a+b)/2,y0/2,z,vt); hop(b-a,CAO-y1,.12,(a+b)/2,(y1+CAO)/2,z,vt)
    c=(a+b)/2; w=b-a; m=(y0+y1)/2
    for d,zz,t in((.045,-.075,.06),(.034,.006,.016)):   # khung trong, nẹp viền
        e=0 if t>.03 else .034; [hop(d,y1-y0+2*e,t,c+k*(w/2+e-d/2),m,zz,kh,bo=.002) for k in(-1,1)]; [hop(w+2*e-2*d,d,t-.002,c,m+k*((y1-y0)/2+e-d/2),zz,kh,bo=.002) for k in(-1,1)]
    for k in(-1,1):   # hai cánh
        x=c+k*(w/4-.012); r=w/2-.055; [hop(.034,y1-y0-.09,.036,x+q*(r/2-.017),m,-.085,kh,bo=.002) for q in(-1,1)]; [hop(r-.068,.040,.034,x,m+q*((y1-y0)/2-.065),-.085,kh,bo=.002) for q in(-1,1)]; hop(r-.05,y1-y0-.16,.006,x,m,-.085,kinh())
    hop(.012,.09,.018,c+.030,m-.06,-.058,kimloai('den'),bo=.003); tr=tron(0xf1eee8,.34); W=w-.10; n=36; hop(W,.034,.042,c,y1-.062,-.022,tr,bo=.003); r=random.Random(4)
    for i in range(n):
        o=hop(W,.0022,.025,c,y1-.092-i*.0212,-.022,tr); g=.42+r.gauss(0,.018); T_=V(c,y1-.092-i*.0212,-.022); o.matrix_world=Matrix.Translation(T_)@Matrix.Rotation(g,4,'X')@Matrix.Rotation(r.gauss(0,.0012),4,'Y')@Matrix.Translation(-T_)@o.matrix_world
    y=y1-.092-n*.0212; hop(W,.016,.026,c,y,-.022,tr,bo=.002); [ong([(c+k*W*.34,y1-.06,-.009),(c+k*W*.34,y,-.009)],.0009,tr) for k in(-1,1)]; ong([(c+W*.43,y1-.06,-.004),(c+W*.43,y-.16,-.002)],.0011,tr); tru(.004,.006,.03,c+W*.43,y-.175,-.002,tr)
    vuon('sau',a,b); o=den_o(w,y1-y0,c,m,-.14,(0,0,1),1); o.data.cycles.is_portal=True
def tugu(x,z,s):  # tủ gương 2 cánh viền đồng, kệ gỗ sáng có đèn bên dưới
    g=go('soi',1); gd=go('soi'); w=.92; y0,y1=1.385,2.03; d=.145; hop(w,y1-y0,d-.012,x,(y0+y1)/2,z+(d-.012)/2,g,bo=.002)
    for a,b in((-w/2,w/2-.30),(w/2-.30,w/2)): c=x+(a+b)/2; hop(b-a-.002,y1-y0,.010,c,(y0+y1)/2,z+d-.006,kimloai('vang'),bo=.001); hop(b-a-.012,y1-y0-.010,.003,c,(y0+y1)/2,z+d+.0005,guong())
    k0=1.215; hop(w-.0362,.018,d-.001,x,k0+.009,z+d/2,g,bo=.002); [hop(.018,y0-k0,d,x+k*(w/2-.009),(y0+k0)/2,z+d/2,gd,bo=.002) for k in(-1,1)]; hop(w-.03,y0-k0,.008,x,(y0+k0)/2,z+.006,g)
    hop(w-.05,.004,.010,x,y0-.003,z+.030,phat(0xffdfba,13)); den_o(w-.06,.02,x,y0-.010,z+.045,(0,-1,.12),6.5,3300); hop(w-.05,.004,.010,x,k0-.003,z+.030,phat(0xffdfba,11)); den_o(w-.06,.02,x,k0-.010,z+.04,(0,-1,.15),6.,3300); hop(w-.06,.004,.012,x,y1+.003,z+.05,phat(0xffdfba,11)); den_o(w-.06,.02,x,y1+.012,z+.05,(0,1,-.2),4.,3000)
    y=k0+.0182; vm=vai(0xe8e1d4)
    for a,b in((-.36,0),(-.285,0),(-.3225,.062)): tru(.034,.034,.115,x+a,y+.034+b,z+.078,vm,truc='z',bo=.010); tru(.013,.013,.117,x+a,y+.034+b,z+.078,vai(0xcfc4b0),truc='z',bo=.004)
    chai(x-.13,y,z+.075,3,.86); chai(x-.055,y,z+.080,2,.86); chai(x+.02,y,z+.075,3,.80); tru(.030,.030,.075,x+.17,y+.0375,z+.075,M('ly').set(mau=(.95,.97,.97),nham=.02,tr=1.).m,bo=.004); nhap('decor.vase-ceramic',x+.33,y,z+.08,.30,.5)
def dung(ma,bc,lvb,ut='UT15'):
    s=S[ma]; P.lam_sach(); P.kho.clear(); P.mau.clear(); sc=bpy.context.scene; col=bpy.data.collections.new('phong'); sc.collection.children.link(col); P.SC=col
    vt=vl(*s['tuong']); lui=.10 if 'giua' in s else 0.; kh=tron(s['khung'],.38); km=kimloai(s['kim']); kt=kimloai(s.get('tay',s['kim'])); lv=s['lv']
    T=.16
    # sàn, trần, tường
    hop(RONG:=3.5,.1,SAU+lui,0,-.05,(SAU-lui)/2,vl(*s['san']),ten='san')
    tr=go('tran',1) if s['tran']=='go' else sonnuoc(s['tran'],.9); hop(3.5+.4,.1,SAU+lui+.4,0,CAO+.05,(SAU-lui)/2,tr,ten='tran')
    if s['tran']=='go':
        for i in range(28): hop(.004,.004,SAU+lui,-NR+(i+.5)*.125,CAO-.0005,(SAU-lui)/2,tron(0x1a0f08,.9))
    r=0
    if 'giua' in s:
        g=s['giua']; r=g[1]; m=tron(0x4a453f,.95) if g[0]=='dahoc' else vt if g[0]=='tuong' else (cam(1.4,2.6) if g[0]=='cam' else vl(g[0])); hop(2*r,CAO,lui+.02,0,CAO/2,-(lui+.02)/2,m,bo=.0015)
        if g[0]=='dahoc': xepda(-r,r,0,CAO)
        for d in (-1,1):
            if s.get('vuonsau') and d>0: continue
            hop(.010,CAO,.012,d*(r-.012),CAO/2,-lui+.012,phat(0xffd9ae,13)); den_o(.05,CAO-.05,d*(r+.012),CAO/2,-lui+.05,(d*1,0,-.55),13,3300)
    if s.get('vuonsau'):
        hop(NR+.2-0+r-2*r,CAO,.12,-(NR+.2+r)/2,CAO/2,-lui-.06,vt); vuon('sau',r+.05,NR+.3); hop(NR-r,.06,.14,(NR+r)/2,.03,-.05,mat('dasang'),bo=.004); hop(NR-r+.1,.14,.14,(NR+r)/2,CAO-.07,-.05,kh)
        k=hop(NR-r,2.42,.010,(NR+r)/2,1.25,-.06,kinh()); hop(.035,2.42,.05,(NR+r)/2,1.25,-.06,kh,bo=.002)
    elif s['lam'][0]=='sau':
        _,a,y0,n,k,mg=s['lam']; b,y1=a+n*.2,y0+k*.2; zt=-lui-.06; hop(a+1.95,CAO,.12,(a-1.95)/2,CAO/2,zt,vt); hop(1.95-b,CAO,.12,(b+1.95)/2,CAO/2,zt,vt); hop(b-a,y0,.12,(a+b)/2,y0/2,zt,vt); hop(b-a,CAO-y1,.12,(a+b)/2,(y1+CAO)/2,zt,vt); manggach(mg,lambda u,v,w:(a+u,y0+v,-lui-.055+w),n,k)
        o=den_o(b-a,y1-y0,(a+b)/2,(y0+y1)/2,-lui-.14,(0,0,1),1); o.data.cycles.is_portal=True
    elif 'cuasau' in s: cuaso_sau(*s['cuasau'],vt,kh)
    else: hop(3.5+.4,CAO,.12,0,CAO/2,-lui-.06,vt)
    hop(3.9,CAO,.12,0,CAO/2,SAU+.06,vt)
    if s.get('giua',(0,))[0]=='betong': lobt(-r,r)
    if s['tuong'][0]=='betong': lobt(-NR,NR)
    def nan(x0,x1):
        hop(x1-x0,CAO,.006,(x0+x1)/2,CAO/2,-lui+.003,tron(0x17100a,.8)); n=round((x1-x0)/.042); g=go('oak')
        for i in range(n): o=hop(.026,CAO,.022,x0+(i+.5)*(x1-x0)/n,CAO/2,-lui+.017,g,bo=.0025); u=o.data.uv_layers[0].data; dx,dy=RD.random(),RD.random(); [setattr(q,'uv',(q.uv[0]+dx,q.uv[1]+dy)) for q in u]
    if s.get('nan')=='phai': nan(.62,NR)
    if s.get('nan')=='hai': nan(-NR,-r-.025); nan(r+.025,NR)
    def kehoc(x,y0,y1,w,tang):
        g=go('walnut'); d=.15; z=-lui+(.028 if s.get('nan') else 0); hop(w,y1-y0,.012,x,(y0+y1)/2,z+.006,g); [hop(.02,y1-y0,d,x+k*(w/2-.01),(y0+y1)/2,z+d/2,g,bo=.0015) for k in(-1,1)]
        for i in range(tang+1):
            y=y0+(y1-y0)*i/tang; hop(w-.04 if 0<i<tang else w,.02,d-.004,x,y,z+d/2,go('walnut',1),bo=.0015)
            if i: hop(w*.86,.004,.008,x,y-.012,z+.022,phat(0xffd9ae,14)); den_o(w*.84,.02,x,y-.016,z+.03,(0,-1,.15),1.5,3300)
        for i in range(tang):
            y=y0+(y1-y0)*i/tang+.0105; zz=z+.08; q=(i+int(x*10))%5
            if q==0: nhap('plant.table',x-.04,y,zz,.72,i); chai(x+w*.27,y,zz,1,.8) if w>.4 else None
            elif q==1: [chai(x+(k-1)*.085*min(1.2,w/.3),y,zz+RD.uniform(-.01,.01),k+i,RD.uniform(.85,1.05)) for k in range(3)]
            elif q==2: nhap('decor.vase-tall',x+.03,y,zz,.48,i); chai(x-.08,y,zz,0,.8)
            elif q==3:
                for k in range(3): hop(min(.22,w*.72),.045,.11,x,y+.023+k*.047,zz,vai([0xe9e2d5,0xcdbfa8,0xe9e2d5][k]),bo=.016)
            else: nhap('decor.vase-ceramic',x-.03,y,zz,.42,i); chai(x+.075,y,zz,2,.8)
    if s.get('ke')==1: kehoc(1.06,.28,2.32,.46,5)
    if s.get('ke')==2: kehoc(1.14,.34,2.28,.50,4)
    if s.get('hoc'): kehoc(1.16,.80,2.06,.34,3)
    if s.get('kehop'):  # hộc đen để đồ cạnh cửa sổ, đèn mảnh dưới từng đợt
        x,y0,y1,w=s['kehop']; g=tron(0x1a1918,.38); d=.13; hop(w,y1-y0,.010,x,(y0+y1)/2,.005,g); [hop(.014,y1-y0,d,x+k*(w/2-.007),(y0+y1)/2,d/2,g,bo=.001) for k in(-1,1)]
        for i in range(5):
            y=y0+(y1-y0-.014)*i/4+.007; hop(w-.028,.014,d-.002,x,y,d/2,g,bo=.001)
            if i: den_o(w*.8,.02,x,y-.010,.10,(0,-1,-.35),1.3,3200); hop(w*.8,.002,.004,x,y-.0075,.030,phat(0xffd6a6,5))
        y=lambda i:y0+(y1-y0-.014)*i/4+.0142
        chai(x-.055,y(0),.07,1,.95); chai(x+.045,y(0),.065,2,.9); nhap('plant.table',x,y(1),.07,.52,1); [hop(.17,.040,.09,x,y(2)+.021+k*.042,.068,vai([0xe9e2d5,0xb9aa92,0xe9e2d5][k]),bo=.014) for k in range(3)]; nhap('decor.vase-ceramic',x-.03,y(3),.07,.36,0); chai(x+.065,y(3),.07,3,.75)
    if s.get('phao'):  # phào chân tường trắng, phào trần
        g=tron(0xeae5dc,.32); q=.35
        for h,d in((.082,.013),(.094,.009),(.012,.018)): hop(3.5-2*d,h,d,0,h/2,d/2,g,bo=.002); hop(3.5-2*d,h,d,0,h/2,SAU-d/2,g,bo=.002); [hop(d,h,b_-a_,k*(NR-d/2),h/2,(a_+b_)/2,g,bo=.002) for k in(-1,1) for a_,b_ in({'vuon':((0,.08),(1.76,SAU)),'cuakinh':((0,.71),(1.69,SAU))}.get(s['trai'],((0,SAU),)) if k<0 else ((0,SAU),))]
        g=sonnuoc(s['tran'],.8)
        for h,d in((.055,.020),(.022,.050)): hop(3.5-2*d,h,d,0,CAO-h/2,d/2,g,bo=.004); hop(3.5-2*d,h,d,0,CAO-h/2,SAU-d/2,g,bo=.004); [hop(d,h,SAU,k*(NR-d/2),CAO-h/2,SAU/2,g,bo=.004) for k in(-1,1)]
    if s.get('hopden'):  # hộp đèn kèm quạt hút âm trần
        g=tron(0xe9e7e3,.35); y=CAO-.006; z=1.42; hop(.62,.012,.32,0,y,z,g,bo=.003); hop(.34,.004,.27,-.115,y-.007,z,phat(0xfff4e6,7)); [hop(.20,.004,.006,.19,y-.0075,z-.125+i*.0165,tron(0x6d6a66,.5)) for i in range(16)]; den_o(.34,.27,-.115,y-.02,z,(0,-1,0),14,4300)
    if s.get('chantuong'):
        g=go('den',1); hop(3.5,.13,.016,0,.065,.008,g,bo=.003); hop(3.5,.13,.016,0,.065,SAU-.008,g,bo=.003); hop(.016,.13,1.5,-NR+.008,.065,2.45,g,bo=.003); hop(.016,.13,1.4,NR-.008,.065,2.5,g,bo=.003)
        hop(3.5,.05,.03,0,CAO-.025,.015,sonnuoc(0xf3ecdf),bo=.01)
    if s.get('dam')=='go': [hop(.12,.12,SAU,x,CAO-.06,SAU/2,go('den'),bo=.004) for x in(-1.15,0,1.15)]
    if s.get('dam')=='ong':
        for x,rr in((-.75,.024),(-.55,.05),(.95,.03)): tru(rr,rr,SAU,x,CAO-.10,SAU/2,tron(0x26272a,.4,.6),truc='z'); [tru(rr*1.25,rr*1.25,.03,x,CAO-.10,z,tron(0x1b1b1d,.4,.7),truc='z') for z in(.6,1.6,2.6)]
    if s.get('tranh') and bc!='CT04':
        for q in((0,.245,.50,.012),(0,-.245,.50,.012)): hop(.36,.018,.022,0,1.62+q[1],.012,go('den',1),bo=.002)
        for d in(-1,1): hop(.018,.508,.022,d*.171,1.62,.012,go('den'),bo=.002)
        m=M('tranh'); i=m.n('ShaderNodeTexImage'); i.image=bpy.data.images.load(A+'tranh.png'); tc=m.n('ShaderNodeTexCoord'); m.l(tc,'UV',i,0); m.vao(i.outputs[0],'Base Color'); m.set(nham=.7); me=bpy.data.meshes.new('t'); me.from_pydata([V(-.163,1.38,.008),V(.163,1.38,.008),V(.163,1.86,.008),V(-.163,1.86,.008)],[],[(0,1,2,3)]); ul=me.uv_layers.new().data; [setattr(ul[k],'uv',q) for k,q in enumerate(((0,0),(1,0),(1,1),(0,1)))]; them(me,m.m)
        hop(.326,.48,.002,0,1.62,.018,kinh())
    if s.get('ru'):
        x=1.17; y=1.97; tru(.085,.062,.13,x,y,.14,tron(0xe4ddd0 if s.get('nan') else 0x1c1c1c,.5),bo=.004); la_ru(x,y+.06,.14,17,.90)
        if s.get('nan'): hop(.03,.05,.09,x,y-.03,.06,km)
        else: [ong([(x+math.cos(a)*.08,y+.06,.14+math.sin(a)*.08),(x,CAO-.001,.14)],.0012,tron(0x111111,.6)) for a in(0,2.1,4.2)]
    # tường bên + cửa
    for side in('trai','phai'):
        k=s[side]; Z=lambda a,b,y0,y1,w=-T/2,d=T,m=vt,**kw: hw(side,b-a,y1-y0,d,(a+b)/2,(y0+y1)/2,w,m,**kw); A0,A1=-lui-.1,SAU+.1
        cua={'vuon':(.12,1.72,.0,2.42),'cuaso':(.42,1.30,1.08,2.08),'khungsat':(.25,1.60,.92,2.28),'cuaden':(.35,1.75,0,2.32),'cuakinh':(.75,1.65,0,2.2)}.get(k)
        if k=='gach': _,a,y0,n,kk,mg=s['lam']; cua=(a,a+n*.2,y0,y0+kk*.2)
        if not cua: Z(A0,A1,0,CAO); continue
        a,b,y0,y1=cua; Z(A0,a,0,CAO); Z(b,A1,0,CAO); Z(a,b,y1,CAO)
        if k=='gach': Z(a,b,0,y0); manggach(mg,lambda u,v,w:(NR+.075-w,y0+v,a+u),n,kk); vuon(side,a,b); o=den_o(b-a,y1-y0,NR+.17,(y0+y1)/2,(a+b)/2,(-1,0,0),1); o.data.cycles.is_portal=True; continue
        if y0>0: Z(a,b,0,y0); Z(a-.03,b+.03,y0-.0,y0+.025,w=-.045,d=.17,m=mat('dasang'),bo=.004)
        cot,hang,day={'vuon':(2,1,.045),'cuaso':(2,1,.04),'khungsat':(4,3,.022),'cuaden':(4,5,.028),'cuakinh':(1,1,.05)}[k]
        yb=y0+(.025 if y0 else .012); gocw=-.085
        for i in range(cot+1): z=a+day/2+(b-a-day)*i/cot; Z(z-day/2,z+day/2,yb,y1,w=gocw,d=.05,m=kh,bo=.002)
        for j in range(hang+1): y=yb+day/2+(y1-yb-day)*j/hang; Z(a,b,y-day/2,y+day/2,w=gocw,d=.045,m=kh,bo=.002)
        Z(a,b,yb,y1,w=gocw,d=.008,m=kinh())
        if k=='cuaden':
            for i in(0,1): c=a+(b-a)*(i*.5+.25); Z(c-.33,c+.33,.02,.50,w=gocw,d=.04,m=kh); Z(c-.25,c+.25,.09,.43,w=gocw+.022,d=.014,m=kh,bo=.006)
            Z((a+b)/2-.045,(a+b)/2-.030,.98,1.16,w=-.045,d=.012,m=kimloai('vang'),bo=.003)
        if k=='cuakinh': Z(b-.12,b-.105,.85,1.25,w=-.035,d=.016,m=km,bo=.004); [hw(side,.014,.014,.05,b-.112,y,-.06,km) for y in(.9,1.2)]
        vuon(side,a,b)
        o=den_o(b-a,y1-y0,*hong(side,(a+b)/2,(y0+y1)/2,-.16),((1 if side=='trai' else -1),0,0),1,cam=False); o.data.cycles.is_portal=True
    # tường trước: cửa phòng, thanh khăn
    g=go(s['cua']); gx=-1.0; hop(.98,2.19,.03,gx,1.095,SAU-.015,go(s['cua'],1) if s['cua']!='sat' else g,bo=.003); hop(.84,2.12,.02,gx,1.06,SAU-.036,g,bo=.002)
    for y,h in((1.52,.92),(.52,.72)): hop(.60,h,.008,gx,y,SAU-.049,g,bo=.004)
    hop(.045,.045,.008,gx+.36,1.02,SAU-.05,km,bo=.002); tru(.009,.009,.045,gx+.36,1.02,SAU-.075,km,truc='z'); tru(.009,.009,.13,gx+.30,1.02,SAU-.095,km,truc='x',bo=.002)
    hop(.085,.085,.008,-.44,1.18,SAU-.004,tron(0xf1efea,.3),bo=.002); [hop(.03,.055,.006,-.44+d*.018,1.18,SAU-.010,tron(0xf1efea,.3),bo=.0015) for d in(-1,1)]
    # khu bồn cầu
    if bc:
        u=sanpham(bc,0,0,0,s['kim'])
    vuong=NR
    # bồn tiểu nam
    if ut:
        k,p=s['ut']; yu=UTY[ut]
        if k=='sau': sanpham(ut,p,yu,-lui+.0005,s['kim']); rac(p,.62,p,.5,.1,55,56,3700,CAO-.012)
        else: sanpham(ut,NR-.0005,yu,p,s['kim'],phai=1); rac(NR-.62,p,NR-.1,.5,p,55,56,3700,CAO-.012)
    # khu lavabo
    x=lv*1.17; W=1.04; D=.52; zb=-lui+(.028 if s.get('nan')=='hai' else 0); d=json.load(open('/tmp/w/xp/%s.json'%lvb)) if lvb else None; loai=d['loai'] if d else 'treo'; ban=0 if loai=='treo' else (.82 if loai=='am' else .86-d['cao'])
    kieu,vg,md=s['tu']
    if ban:
        day=.045 if md!='den' else .035; zc=zb+(D/2+.015 if loai=='am' else D-d['dai']/2-.035); mm=mat(md)
        if loai=='am':
            lo=[(math.cos(i/64*6.2832)*(d['rong']/2-.03),(math.sin(i/64*6.2832)*(d['dai']/2-.03))) for i in range(64)]; z0=zc-zb; tamhinh([(-W/2,-(D-z0)),(W/2,-(D-z0)),(W/2,z0),(-W/2,z0)],day-.004,x,ban,zc,mm,lo=lo,bo=.002,huong='tren')
        else: hop(W,day,D,x,ban-day/2,zb+D/2,mm,bo=.003,xoay=False)
        h=ban-day-.11 if kieu=='may' else .30; yc=ban-day-h/2; d2=D-.03; g=go(vg); gn=go(vg,1)
        hop(W-.03,h,.016,x,yc,zb+d2-.030,gn); [hop(.018,h,d2-.02,x+k*(W/2-.024),yc,zb+d2/2-.01,g,bo=.001) for k in(-1,1)]; hop(W-.068,.018,d2-.048,x,yc-h/2+.0115,zb+d2/2-.016,gn)
        if kieu=='nan':
            n=26
            for i in range(n): hop(.024,h,.016,x-W/2+.03+i*(W-.06)/(n-1),yc,zb+d2-.012,g,bo=.004)
        else:
            for k in(-1,1):
                cw=(W-.036)/2; cx=x+k*(cw/2+.0015); f=zb+d2-.011
                if kieu=='may':
                    fr=.055; [hop(fr,h-.008,.022,cx+q*(cw/2-fr/2-.002),yc,f,g,bo=.002) for q in(-1,1)]; [hop(cw-2*fr,fr,.022,cx,yc+q*(h/2-fr/2-.004),f,gn,bo=.002) for q in(-1,1)]
                    m=M('may'); u=m.uv(1/.10); i=m.n('ShaderNodeTexImage'); i.image=bpy.data.images.load(A+'may.png',check_existing=True); m.l(u,0,i,0); m.vao(m.mix(1,i.outputs[0],(.95,.80,.62),'MULTIPLY'),'Base Color'); m.set(nham=.55); m.bump(i.outputs[0],.9,.002); hop(cw-2*fr,h-2*fr,.004,cx,yc,f-.004,m.m)
                    tru(.009,.009,.022,cx-k*(cw/2-.03),yc,f+.02,kimloai('vang'),truc='z',bo=.002)
                else:
                    hop(cw-.003,h-.006,.020,cx,yc,f,g if vg=='walnut' else gn,bo=.0015); tw=.30 if 'tay' in s else .16; hop(tw,.012 if 'tay' in s else .008,.010,cx,yc+h*.30,f+.026,kt,bo=.002); [hop(.008,.008,.018,cx+q*(tw/2-.01),yc+h*.30,f+.016,kt) for q in(-1,1)]
        if kieu=='may': [[hop(.05,.115,.05,x+k*(W/2-.05),.0575,z,g,bo=.004) for z in(zb+.05,zb+D-.06)] for k in(-1,1)]
        elif kieu!='sat': hop(W*.86,.006,.012,x,yc-h/2-.004,zb+.05,phat(0xffd9ae,12)); den_o(W*.84,.03,x,yc-h/2-.012,zb+.05,(0,-1,-.25),6.5,3300)
        if kieu=='sat':
            for k in(-1,1):
                for z in(zb+.012,zb+D-.012): hop(.024,ban-day,.024,x+k*(W/2-.012),(ban-day)/2,z,kh,bo=.001)
                hop(.024,.024,D-.04,x+k*(W/2-.012),.17,zb+D/2,kh)
            for z in(zb+.012,zb+D-.012): hop(W-.04,.024,.024,x,.17,z,kh)
            hop(W-.03,.022,D-.03,x,.193,zb+D/2,go('oak',1),bo=.002); [hop(.34,.07,.26,x-.22,.24+k*.072,zb+.27,vai([0xdcd3c3,0x6b6862][k%2]),bo=.024) for k in range(3)]; hop(.30,.18,.26,x+.24,.294,zb+.27,anhvl('floor.carpet-wool',.27,sang=.7,tint=0xc79a63),bo=.02)
        sanpham(lvb,x,ban,zc,s['kim'])
        # đồ trên mặt bàn
        a,b=(-.415,.42) if lv<0 else (.415,-.42)
        if s.get('hoa') : nhap('decor.vase-tall',x+a,ban,zb+.13,.62,0); canhhoa(x+a,ban+.23,zb+.13)
        else: nhap('plant.table',x+a,ban,zb+.14,1.15,1.2)
        if kieu=='may': nhap('decor.vase-ceramic',x+b,ban,zb+.12,.55,0); canhhoa(x+b,ban+.19,zb+.12,8,.42)
        else: hop(.12,.008,.22,x+b,ban+.004,zb+.19,mat('daden' if md!='daden' else 'dasang'),bo=.003); chai(x+b,ban+.008,zb+.13,1 if s['kim']!='den' else 0); hop(.075,.024,.052,x+b,ban+.020,zb+.235,tron(0xe9dcc4,.45),bo=.010)
    else:
        ym=.84
        if lvb: sanpham(lvb,x,ym,zb+.0005,s['kim'])
        if s['guong']!='tu': hop(.60,.022,.13,x,1.15,zb+.065,go(vg if vg!='den' else 'den',1),bo=.002); nhap('plant.table',x+.20,1.161,zb+.065,.62,2); chai(x-.20,1.161,zb+.065,0,.9); chai(x-.11,1.161,zb+.06,1,.75)
    # gương
    gy=1.53 if ban else 1.68; zg=zb+.020; k=s['guong']
    if k=='tu': tugu(x,zb,s)
    def vien(l): 
        if k=='tron': R=.37-l; return [(R*math.cos(i/96*6.28319),R*math.sin(i/96*6.28319)) for i in range(96)]
        if k=='oval': w,h=.28-l,.43-l; return [(w*math.cos(t),h-w+w*math.sin(t)) for t in [math.pi*i/40 for i in range(41)]]+[(w*math.cos(t),-h+w+w*math.sin(t)) for t in [math.pi+math.pi*i/40 for i in range(41)]]
        if k=='vom': w,h=.31-l,.46-l; y=h-.24+l*.4; a=.05; return [(-w,-h),(w,-h),(w,y),(w-a,y)]+[((w-a)*math.cos(t),y+(h-y)*math.sin(t)) for t in [math.pi*i/40 for i in range(1,40)]]+[(-w+a,y),(-w,y)]
        w,h=.40-l,.36-l; return [(-w,-h),(w,-h),(w,h),(-w,h)]
    vv=s['vien']; mv=kimloai(vv[1]) if vv[0]=='kim' else (go(vv[1]) if vv[0]=='go' else tron(vv[1],.35)); q=.022 if vv[0]=='son' else .010
    # khung viền dạng ống chữ nhật
    if k!='tu': tamhinh(vien(0),.026,x,gy,zg-.004,mv,lo=vien(q),bo=.0015); tamhinh(vien(q-.002),.004,x,gy,zg+.006,guong())
    if s.get('led') and k!='tu':
        tamhinh(vien(.035),.012,x,gy,zg-.014,phat(0xffdfba,11)); n=len(vien(0)); 
        e=vien(.05); c=bpy.data.curves.new('led','CURVE'); 
        for i in range(16): t=i/16*6.28319; ww=max(p[0] for p in e); hh=max(p[1] for p in e); X=ww*math.cos(t); Y=hh*math.sin(t); den_o(.16,.02,x+X,gy+Y,zg-.014,(math.cos(t),math.sin(t),-.30),1.5,3300)
    # đèn trang trí
    if s.get('den')=='long':
        for k2 in(-1,1):
            lx=x+k2*.445; ly=gy+.05; dn=tron(0x17100c,.4); hop(.035,.16,.012,lx,ly+.04,zb+.006,dn,bo=.002); ong([(lx,ly+.10,zb+.01),(lx,ly+.15,zb+.05),(lx,ly+.145,zb+.09)],.005,dn); tru(.010,.050,.035,lx,ly+.112,zb+.09,dn,n=6); tru(.044,.036,.018,lx,ly-.085,zb+.09,dn,n=6)
            for i in range(6): a=i*1.0472+.5236; hop(.005,.18,.005,lx+math.cos(a)*.041,ly+.005,zb+.09+math.sin(a)*.041,dn)
            tru(.034,.034,.155,lx,ly+.005,zb+.09,phat(0xffc27c,11),n=24); l=bpy.data.lights.new('l','POINT'); l.energy=5; l.color=nhiet(2500); l.shadow_soft_size=.05; o=bpy.data.objects.new('l',l); SC().objects.link(o); o.location=V(lx,ly,zb+.19); o.visible_camera=False; o.visible_glossy=False; o.visible_transmission=False
    if s.get('den')=='bong':
        for dx,ly in((-.30,2.02),(.26,2.16)):
            lx=x+dx; z=zb+.24; dn=tron(0x111111,.4); ong([(lx,ly+.09,z),(lx,CAO,z)],.003,dn); tru(.018,.020,.06,lx,ly+.075,z,kimloai('vang'),bo=.003)
            bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=32,v_segments=20,radius=.047); [setattr(v,'co',Vector((v.co.x*(1-max(0,v.co.z)*7),v.co.y*(1-max(0,v.co.z)*7),v.co.z*1.25))) for v in bm.verts]; bmesh.ops.translate(bm,verts=bm.verts,vec=V(lx,ly,z)); me=bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); me.shade_smooth(); gl=M('bongden').set(mau=(1,.86,.62),nham=0,tr=1,ior=1.05).m; them(me,gl)
            for i in range(6): a=i*1.0472; ong([(lx+math.cos(a)*.008,ly+.045,z+math.sin(a)*.008),(lx+math.cos(a)*.019,ly-.03,z+math.sin(a)*.019)],.0011,phat(0xff9a3c,160))
            l=bpy.data.lights.new('l','POINT'); l.energy=7; l.color=nhiet(2300); l.shadow_soft_size=.03; o=bpy.data.objects.new('l',l); SC().objects.link(o); o.location=V(lx,ly-.07,z); o.visible_camera=False; o.visible_glossy=False; o.visible_transmission=False
    # cây trong phòng
    px=-lv
    for k in s['cay']:
        if k=='tall': nhap('plant.floor-tall',px*1.36,0,.38 if not s.get('vuonsau') else .55,.88,2.2,chau=s.get('chau',1))
        else: nhap('plant.floor-02',px*1.36,0,.40,1.08,.8,chau=s.get('chau',2))
    # góc sau: ghế gỗ, khăn gấp, cây
    bx,bz=1.05,SAU-.24; g1=go('den',1) if s['khung']==0x17100c else go('walnut' if s['cua']=='walnut' else 'oak',1); hop(1.0,.035,.34,bx,.4275,bz,g1,bo=.004); [hop(.035,.41,.30,bx+q*.44,.205,bz,g1,bo=.003) for q in(-1,1)]; hop(.86,.03,.10,bx,.20,bz,g1,bo=.002)
    [hop(.30,.055,.24,bx+.22,.473+q*.057,bz,vai([0xe9e2d5,0xcdbfa8,0xe9e2d5][q]),bo=.02) for q in range(3)]; nhap('plant.table',bx-.27,.445,bz,1.1,.4)
    # đèn trần âm
    e=phat(0xfff0dc,9)
    for X,Z,w,tx,tz,g in((0,.62,26,0,.10,70),(lv*1.17,.62,20,lv*1.17,.12,66),(-lv*1.17,.62,16,-lv*1.17,.1,66),(-.95,2.1,24,-.95,2.1,95),(.95,2.1,24,.95,2.1,95)):
        yy=CAO if s.get('dam')!='go' or abs(X)>.2 else CAO
        if s.get('dam')=='go' and X==0: X=.42
        me=tru(.045,.045,.005,X,CAO-.002,Z,tron(0xf2f0ec if s['tran']!='go' else 0x1a1a1a,.4)); tru(.034,.034,.003,X,CAO-.0055,Z,e); rac(X,Z,tx,0,tz,w*4.4,g,3700,CAO-.012)
    o=den_o(2.4,2.2,0,CAO-.04,1.7,(0,-1,-.1),30,4600)
    # trời
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; t=w.node_tree; t.nodes.clear(); N=t.nodes.new; L=t.links.new
    en=N('ShaderNodeTexEnvironment'); en.image=bpy.data.images.load(A+'park.exr'); mn=N('ShaderNodeVectorMath'); mn.operation='MINIMUM'; mn.inputs[1].default_value=(1.6,1.6,1.6); L(en.outputs[0],mn.inputs[0]); b1=N('ShaderNodeBackground'); L(mn.outputs[0],b1.inputs[0]); b1.inputs[1].default_value=2.2
    b2=N('ShaderNodeBackground'); b2.inputs[0].default_value=(.86,.93,1,1); b2.inputs[1].default_value=3.2; lp=N('ShaderNodeLightPath'); mx=N('ShaderNodeMixShader'); L(lp.outputs['Is Diffuse Ray'],mx.inputs[0]); L(b1.outputs[0],mx.inputs[1]); L(b2.outputs[0],mx.inputs[2]); ou=N('ShaderNodeOutputWorld'); L(mx.outputs[0],ou.inputs[0])
    l=bpy.data.lights.new('nang','SUN'); l.energy=s.get('nang',3.2); l.angle=math.radians(2.2); l.color=(1,.88,.72); o=bpy.data.objects.new('nang',l); SC().objects.link(o); o.rotation_euler=V(1.,-.62,-.50).to_track_quat('-Z','Y').to_euler()
    return s
def diu():  # DIU=.75: sàn gạch bông in xuống men chỉ còn vân nhạt, men không bị nhìn như gợn sóng; mắt nhìn thẳng sàn vẫn đủ màu
    k=float(os.environ.get('DIU','0')); o=bpy.data.objects.get('san'); v=o and o.active_material
    if not k or not v or v.get('diu'): return
    v['diu']=1; T=v.node_tree
    for p in [n for n in T.nodes if n.type=='BSDF_PRINCIPLED']:
        c=p.inputs['Base Color']; lp=T.nodes.new('ShaderNodeLightPath'); n=T.nodes.new('ShaderNodeMath'); n.operation='MULTIPLY'; n.inputs[1].default_value=k; T.links.new(lp.outputs['Is Glossy Ray'],n.inputs[0])
        x=T.nodes.new('ShaderNodeMixRGB'); x.inputs[1].default_value=c.default_value; x.inputs[2].default_value=(.50,.48,.45,1); T.links.new(n.outputs[0],x.inputs[0])
        if c.links: T.links.new(c.links[0].from_socket,x.inputs[1])
        T.links.new(x.outputs[0],c); print('dịu sàn',flush=True)
def canh(res=(1024,1024),mau=64,khu=True,phoi=0.):
    diu()
    sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=mau; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=khu; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.denoising_prefilter='ACCURATE'
    c.max_bounces=7; c.diffuse_bounces=3; c.glossy_bounces=3; c.transmission_bounces=6; c.transparent_max_bounces=12; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=6; c.blur_glossy=.5; c.use_light_tree=True
    sc.render.threads_mode='AUTO'; sc.render.use_persistent_data=True; sc.render.resolution_x,sc.render.resolution_y=res; sc.render.resolution_percentage=100; v=sc.view_settings; v.view_transform='AgX'; v.look='AgX - Medium High Contrast'; v.exposure=phoi; v.use_white_balance=True; v.white_balance_temperature=5650; v.white_balance_tint=4; sc.render.image_settings.file_format='PNG'
def may(x,y,z,yaw=0,pitch=0,fov=90,khac=None):
    c=bpy.data.cameras.new('c'); c.sensor_fit='HORIZONTAL' if fov>0 else 'VERTICAL'; c.angle=math.radians(abs(fov)); c.clip_start=.02; o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o); o.location=V(x,y,z)
    h=Vector((math.sin(yaw)*math.cos(pitch),math.sin(pitch),-math.cos(yaw)*math.cos(pitch)))
    if khac: h=Vector(khac)-Vector((x,y,z))
    o.rotation_euler=V(*h).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; return o
def chup(f): f=os.path.abspath(f); bpy.context.scene.render.filepath=f; bpy.ops.render.render(write_still=True)
MAT=(0,1.36,2.52)
if __name__=='__main__':
    import time
    ma,bc,lvb,res,spp,out=sys.argv[1:7]; t=time.time(); dung(ma,bc,lvb); print('dung',time.time()-t); canh((int(res),int(res)*3//4),int(spp),phoi=float(sys.argv[7]) if len(sys.argv)>7 else 0); may(*MAT,0,-.13,75); t=time.time(); chup(out); print('chup',round(time.time()-t,1),'s')
