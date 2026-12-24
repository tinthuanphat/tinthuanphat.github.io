# ketgach.py <phòng> <phơi sáng> [mã,mã]: mảnh từng mẫu gạch bông gió, gạch kính ở ô thoáng. Dựng phòng 1 lần rồi chỉ thay gạch. Chạy lại thì bỏ qua ảnh đã có.
# Ô thoáng tường phải nằm vắt qua hai mặt khối nên có 2 mảnh: <MÃ>.png dán vào mặt phải, <MÃ>_f.png dán vào mặt trước.
import sys,os,math,json,time; sys.path.insert(0,'/tmp/w'); import dung as D; from phong import *
GACH=['BM%03d'%i for i in range(1,40) if i not in(23,37)]+['GKS-KC','GKS-BB','GKS-SD']
ma=sys.argv[1]; PH=float(sys.argv[2]); ds=sys.argv[3].split(',') if len(sys.argv)>3 else GACH; O='/tmp/w/ra/%s/'%ma; F,SR=1792,1536; Y,Z=D.MAT[1],D.MAT[2]
w,a,y0,n,k,mg=D.S[ma]['lam']; lui=.10 if 'giua' in D.S[ma] else 0; vv=(y0-.05,y0+k*.2+.05)
def gon(ps,R): l=[max(0,int(min(p[i] for p in ps))//8*8) for i in(0,1)]; return l+[min(R,int(max(p[i] for p in ps))//8*8+8) for i in(0,1)]
truoc=lambda x,y,z:(F/2*(1+x/(Z-z)),F/2*(1-(y-Y)/(Z-z))); phai=lambda x,y,z:(SR/2*(1+(z-Z)/x),SR/2*(1-(y-Y)/x))
if w=='sau': goc=lambda u,v,s:(a+u,y0+v,-lui-.055+s); MANH=[('','f',F,0,gon([truoc(x,y,z) for x in(a-.05,a+n*.2+.05) for y in vv for z in(-lui-.13,-lui+.02)],F))]
else: goc=lambda u,v,s:(1.75+.075-s,y0+v,a+u); MANH=[('','r',SR,math.pi/2,gon([phai(x,y,z) for x in(1.73,1.88) for y in vv for z in(Z-1.75,a+n*.2+.05)],SR)),('_f','f',F,0,gon([truoc(x,y,z) for x in(1.73,1.88) for y in vv for z in(a-.05,Z-1.75)],F))]
kh=json.load(open(O+'khung.json')); kh['khungach']=[[h,m]+o for h,m,_,_,o in MANH]; g=lambda x,y,z:[round(x,3),round(y-Y,3),round(z-Z,3)]; dat=lambda y,dx=0:g(a+n*.1+dx,y,-lui) if w=='sau' else g(1.75,y,a+n*.1+dx)
kh['tamgach']=dat(y0+k*.1); kh['nhangach']=dat(y0-.10,-.1); json.dump(kh,open(O+'khung.json','w'))   # chỗ nhìn vào ô gạch, chỗ gắn nhãn mã (ngay dưới ô, không che gạch)
gach=[]; xay=D.manggach
def ghi(m,g,n_,k_): t=set(bpy.data.objects); xay(m,goc,n,k); gach[:]=[o for o in bpy.data.objects if o not in t]
D.manggach=ghi; ten=lambda m:[O+m+h[0]+'.png' for h in MANH]; can=[m for m in ds if not all(os.path.exists(f) for f in ten(m))]
if can:
    D.dung(ma,'CK30','LD01','UT15'); r=bpy.context.scene.render; r.use_persistent_data=True
    for m in can:
        t=time.time(); [bpy.data.objects.remove(o) for o in gach]; ghi(m,0,0,0)
        for (h,mat,R,yaw,(x0,t0,x1,t1)),f in zip(MANH,ten(m)):
            D.canh((R,R),32 if mat=='f' else 24,phoi=PH); D.may(*D.MAT,yaw,0,90); r.use_border=True; r.use_crop_to_border=True; r.border_min_x=x0/R; r.border_max_x=x1/R; r.border_min_y=1-t1/R; r.border_max_y=1-t0/R; D.chup(f[:-4]+'.tmp.png'); os.replace(f[:-4]+'.tmp.png',f)
        print(ma,m,round(time.time()-t),'s',flush=True)
print(ma,'XONG',kh['khungach'],flush=True)
