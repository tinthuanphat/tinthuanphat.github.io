# ketcan.py <phòng> <phơi sáng> [mã,mã]: ảnh cận cảnh từng bồn cầu, lavabo, bồn tiểu ngay trong phòng: máy đứng gần chụp chéo, men có vệt phản chiếu, nền mờ nhẹ như ảnh chụp thật.
# Dựng phòng 1 lần rồi chỉ thay sản phẩm; mẫu đầu chụp cả khung làm nền, mẫu sau chỉ chụp vùng có sản phẩm rồi dán vào nền. Chạy lại thì bỏ qua ảnh đã có.
import sys,os,math,json,time,numpy as np; sys.path.insert(0,'/tmp/w'); import dung as D; from phong import *
LV=['LD01','LD02','LD03','LD05','LB01','LT03','LT04','LT04-CD','LT04-CT','LV02']; UT=['UT15','UT14','UT01']
BC=['CK30','CK32','CK66','CK67','CK69','CK79','CK99','CKA300','BK990','CD48','CD44','CD70','CD07G','CE01','CT04']
ma=sys.argv[1]; PH=float(sys.argv[2]); ds=sys.argv[3].split(',') if len(sys.argv)>3 else BC+LV+UT; O=os.environ.get('CAN','/tmp/w/ra-can')+'/%s/'%ma; os.makedirs(O,exist_ok=True); W,H,N=[int(v) for v in os.environ.get('CO','1200,960,20').split(',')]; N=min(N,9)
S=D.S[ma]; b=-S['lv']; dang=None; den=[]   # máy đứng phía đối diện lavabo để thấy lavabo mờ phía sau
def doc(f): i=bpy.data.images.load(f); i.colorspace_settings.name='Non-Color'; a=np.empty(i.size[0]*i.size[1]*i.channels,np.float32); i.pixels.foreach_get(a); a=a.reshape(i.size[1],i.size[0],i.channels)[...,:3].copy(); bpy.data.images.remove(i); return a
def ghi(a,f): h,w=a.shape[:2]; i=bpy.data.images.new('x',w,h); i.colorspace_settings.name='Non-Color'; i.pixels.foreach_set(np.dstack([a,np.ones((h,w),np.float32)]).ravel()); i.filepath_raw=f; i.file_format='PNG'; i.save(); bpy.data.images.remove(i)
def xong(m,t,o=None,nen=None):  # o: vùng chụp [trái, trên, phải, dưới] theo tỉ lệ khung
    f=O+m+'.png'; tam=f[:-4]+'.tmp.png'; r=bpy.context.scene.render; r.use_border=r.use_crop_to_border=bool(o)
    if o: r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=o[0],o[2],1-o[3],1-o[1]
    D.chup(tam); r.use_border=False
    if o:
        a,p=doc(nen),doc(tam); h,w=p.shape[:2]; x=round(o[0]*W); y=H-round(o[3]*H); k=30; gx=np.ones(w); gy=np.ones(h); t_=np.linspace(0,1,k)
        if o[0]>0: gx[:k]=t_
        if o[2]<1: gx[-k:]=t_[::-1]
        if o[1]>0: gy[-k:]=t_[::-1]
        if o[3]<1: gy[:k]=t_
        g=(gy[:,None]*gx)[...,None]; w=min(w,W-x); h=min(h,H-y); a[y:y+h,x:x+w]=a[y:y+h,x:x+w]*(1-g[:h,:w])+p[:h,:w]*g[:h,:w]; ghi(a,tam)
    os.replace(tam,f); print(ma,m,round(time.time()-t),'s',flush=True)
def bo(ten): [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.name.startswith(ten) or o.name in den]
def them_den(m,ds): t=set(bpy.data.objects); denhang(m,ds); den[:]=[o.name for o in bpy.data.objects if o not in t]
def chup(m,t,mat,nham,net,goc,f,o=None,nen=None): D.canh((W,H),N,phoi=PH); y=bpy.context.scene.cycles; y.adaptive_threshold=.06; y.max_bounces=5; y.diffuse_bounces=2; y.glossy_bounces=2; y.transmission_bounces=4; c=D.may(*mat,0,0,goc,khac=nham); c.data.dof.use_dof=True; c.data.dof.focus_distance=(Vector(mat)-Vector(net)).length; c.data.dof.aperture_fstop=f; xong(m,t,o,nen)
for m in [m for m in ds if m in BC and not os.path.exists(O+m+'.png')]:
    t=time.time(); xom=m=='CT04'
    if dang is None or xom: D.dung(ma,m,'LD01','UT15'); den.clear()
    else: bo('SP_'+dang); sanpham(m,0,0,0,S['kim'])
    dang=m if not xom else None
    them_den(m,[(-b*1.35,1.05,1.15,0,.45,.3,.24,1.5,170,5400),(b*1.45,1.25,.55,0,.45,.3,.16,1.4,85,5600),(b*.2,2.38,1.3,0,.4,.3,1.0,.30,190,5000),(b*.35,1.1,2.9,0,.4,.3,.20,1.2,110,5400)]+([] if xom else [(-b*.98,.50,1.95,-b*.02,.50,.2,.10,1.0,60,5600),(b*.20,.48,1.22,0,.48,.45,.05,.92,16,5600),(b*.95,.45,.75,0,.45,.40,.04,.86,10,5600)]))   # 3 dải cuối đứng sát sàn: tạo vệt bóng dọc trên két và mũi bồn
    if xom: chup(m,t,(b*1.0,1.30,1.95),(-b*.03,.36,.33),(0,.25,.45),42,4.)
    else: chup(m,t,(b*1.0,1.02,1.84),(-b*.03,.445,.31),(0,.42,.45),41,3.6,*((((.20,.09,1,1) if b>0 else (0,.09,.80,1)),O+ds[0]+'.png') if m!=ds[0] and ds[0] in BC and os.path.exists(O+ds[0]+'.png') else ()))
for m in [m for m in ds if m in LV and not os.path.exists(O+m+'.png')]:   # lavabo: máy đứng phía bồn cầu nhìn chéo xuống lòng chậu
    t=time.time(); D.dung(ma,'CK30',m,'UT15'); den.clear(); l=S['lv']; x=l*1.17; treo=m[:2] in('LT','LV'); chan=treo and m!='LT04'
    h=.80 if treo else .92; them_den(m,[(x-l*1.2,1.55,1.05,x,h,.3,.22,1.3,120,5400),(x+l*.45,2.25,1.15,x,h,.3,.9,.26,120,5000),(x-l*.15,1.7,1.9,x,h,.3,1.0,.16,90,5400)])
    if chan: chup(m,t,(x-l*.95,1.38,2.05),(x-l*.02,.60,.22),(x,.80,.40),36,4.5)
    else: chup(m,t,(x-l*.72,1.62 if not treo else 1.42,1.38),(x-l*.03,.98 if not treo else .84,.24),(x,.90 if not treo else .82,.36),44,4.5)
for m in [m for m in ds if m in UT and not os.path.exists(O+m+'.png')]:   # bồn tiểu trên tường sau hoặc tường phải
    t=time.time(); D.dung(ma,'CK30','LD01',m); den.clear(); k,p=S['ut']; T=(lambda a,y,z:(p+a,y,z)) if k=='sau' else (lambda a,y,z:(1.75-z,y,p+a)); d=1 if k=='sau' else -1; c=D.UTY[m]+.36
    them_den(m,[(*T(-d*.75,1.05,.95),*T(0,c,.15),.20,1.4,110,5400),(*T(d*.95,1.1,.70),*T(0,c,.15),.14,1.3,80,5600),(*T(0,2.2,1.0),*T(0,c,.1),.8,.24,100,5000)]); chup(m,t,T(d*.62,c+.42,1.50),T(d*.02,c-.02,.10),T(0,c,.25),39,4.5)
print(ma,'XONG',flush=True)
