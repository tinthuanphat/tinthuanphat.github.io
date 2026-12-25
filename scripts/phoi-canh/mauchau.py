# mauchau.py: lavabo, bồn tiểu, bồn xổm theo ảnh app
from nan import *
import json
from maubc import B
H=.0019
def F(o,q): return np.broadcast_to(q,[len(a) for a in o.a]).astype(np.float32)
def el(o,rows,cx=0,cz=0,n=2.,yy=None):  # rows [y, a, b]
    y=o.y if yy is None else yy; r=np.array(rows,float); a=PchipInterpolator(r[:,0],r[:,1])(np.clip(y,r[0,0],r[-1,0])).astype(np.float32); b=PchipInterpolator(r[:,0],r[:,2])(np.clip(y,r[0,0],r[-1,0])).astype(np.float32); g=((np.abs(o.x-cx)/a)**n+(np.abs(o.z-cz)/b)**n+1e-9)**(1/n)-1; return o.chuan(F(o,g*np.minimum(a,b)))
def cn(o,a,b,r,cx=0,cz=0): qx=np.abs(o.x-cx)-a+r; qz=np.abs(o.z-cz)-b+r; return F(o,np.sqrt(np.maximum(qx,0)**2+np.maximum(qz,0)**2)+np.minimum(np.maximum(qx,qz),0)-r)
def D(o,y,rows): r=np.array(rows,float); return PchipInterpolator(r[:,0],r[:,1])(np.clip(y,r[0,0],r[-1,0])).astype(np.float32)
def ong_thoat(x,y,z,r=.029):
    o=O((x-.035,x+.035,y-.012,y+.014,z-.035,z+.035),.0008); return [('crom',*o.luoi(np.minimum(smax(tru(o,x,y,z,r,.008,.003),-tru(o,x,y+.004,z,r-.007,.006,.002),.0015),smin(tru(o,x,y+.002,z,r-.010,.006,.002),elip(o,x,y+.004,z,r-.012,.004,r-.012),.002))))]
def lo_tran(o,f,y,z0,x=0):  # lỗ tràn trên thành sau lòng chậu
    i=np.argmin(np.abs(o.a[0]-x)); j=np.argmin(np.abs(o.a[1]-y)); k0=np.argmin(np.abs(o.a[2]-z0)); L=f[i,j]; k=k0
    while k>0 and L[k]>0: k-=1
    z=float(o.a[2][k]); q=O((x-.016,x+.016,y-.016,y+.016,z-.008,z+.010),.0007); return [('crom',*q.luoi(smax(tru(q,x,y,z+.001,.0125,.010,.003,'z'),-tru(q,x,y,z+.006,.0085,.012,.001,'z'),.001))),('den',*q.luoi(tru(q,x,y,z+.0005,.009,.006,.001,'z')))]
def voi_cu(ma,dy=0,dz=0):
    ra=[]
    for q in json.load(open('/tmp/w/xp/%s.json'%ma))['mesh']:
        if q['m']=='kim' : v=np.array(q['p'],np.float32).reshape(-1,3); ra.append(('kim',v+np.float32([0,dy,dz]),np.array(q['i'],np.int32).reshape(-1,3)))
    return ra
def LD01():
    o=O((-.255,.255,-.004,.14,-.197,.197),H); a=.219+.027*np.clip(o.y/.133,0,1)**1.1; b=.163+.0245*np.clip(o.y/.133,0,1)**1.1; f=smax(smax(cn(o,a,b,.045),o.y-.133,.006),-o.y,.006)
    day=.022+.090/(1+np.exp((o.z+.085+.035*(o.x/.2)**2)/.0075)); c=smax(cn(o,a-.010,b-.010,.036),(day-o.y)*.8,.032); f=smax(f,-c,.006); return [('su',*o.luoi(f))]+ong_thoat(0,.022,.03)+voi_cu('LD01',-.0225,.012),dict(cao=.133,dai=.375,rong=.491,loai='dat')
def LD02():
    o=O((-.21,.21,-.004,.176,-.21,.21),H); r=[[.018,.050],[.030,.098],[.045,.128],[.07,.158],[.10,.180],[.135,.195],[.17,.1995]]; g=el(o,[[y,q,q] for y,q in r]); f=smax(smax(g,o.y-.170,.010),.016-o.y,.004); f=smin(f,smax(smax(np.sqrt(o.x**2+o.z**2)-.086-.05*np.maximum(o.y-.03,0),o.y-.05,.004),-o.y,.005),.004); c=smax(g+.012,.036-o.y,.04); return [('su',*o.luoi(smax(f,-c,.007)))]+ong_thoat(0,.036,0)+voi_cu('LD02'),dict(cao=.17,dai=.4,rong=.4,loai='dat')
def LD03():
    o=O((-.265,.265,-.004,.19,-.222,.222),H); yt=.148-.030*np.clip(o.x/.255,-1.1,1.1)+.004*(o.x/.255)**2; yy=o.y*.16/yt; r=[[.018,.045],[.030,.090],[.045,.124],[.07,.158],[.10,.184],[.13,.203],[.16,.2125]]; g=el(o,[[y,q*1.2,q] for y,q in r],yy=yy); f=smax(smax(g,o.y-yt,.010),.016-o.y,.004); f=smin(f,smax(smax(np.sqrt((o.x/1.25)**2+o.z**2)-.080,o.y-.05,.004),-o.y,.005),.004); c=smax(g+.012,.036-o.y,.04); return [('su',*o.luoi(smax(f,-c,.007)))]+ong_thoat(0,.036,0)+voi_cu('LD03'),dict(cao=.18,dai=.425,rong=.51,loai='dat')
def LD05():
    o=O((-.215,.215,-.004,.156,-.215,.215),H); q=F(o,np.sqrt(o.x**2+o.z**2)); f=smax(smax(q-.2072,o.y-.150,.004),-o.y,.012); c=smax(q-.2005,.020+.0*o.y-o.y,.030); return [('su',*o.luoi(smax(f,-c,.004)))]+ong_thoat(0,.020,0)+voi_cu('LD05'),dict(cao=.15,dai=.415,rong=.415,loai='dat')
def LB01():
    o=O((-.275,.275,-.18,.03,-.228,.228),H); v=el(o,[[-1,.2675,.2195],[1,.2675,.2195]],n=2.12); f=smax(smax(v,o.y-.021,.026),-.001-o.y,.003); b=el(o,[[-.175,.09,.07],[-.15,.13,.10],[-.10,.18,.135],[0,.222,.172]],cz=.02); f=smin(f,smax(smax(b,o.y-.005,.002),-.175-o.y,.02),.004)
    c=el(o,[[-.165,.030,.024],[-.140,.080,.060],[-.11,.122,.090],[-.07,.165,.122],[-.02,.193,.143],[.02,.206,.154]],cz=.030); c=smax(c,-.142-o.y,.03); f=smax(f,-c,.022)
    for s in(-1,1): X=(o.x-s*.150)*.80+s*(o.z+.112)*-.60*-1*-1; Z=s*(o.x-s*.150)*.60*1+(o.z+.112)*.80; g=np.sqrt((X/.072)**2+(Z/.022)**2+((o.y-.024)/.0085)**2)-1; f=smax(f,-g*.012,.004)
    return [('su',*o.luoi(f))]+ong_thoat(0,-.140,.03)+lo_tran(o,f,-.035,.03)+voi_cu('LB01',-.001),dict(cao=.195,dai=.44,rong=.535,loai='am')
def treo(than,chau,cz,day,w=.25,L=.43,duoi=-.20,sau=None,n=2.1,bo=.020,bot=None,them=(),bovanh=.012,ztr=.24):
    o=O((-w-.006,w+.006,duoi,.006,-.006,L+.006),H); f=o.lat(than,sau,.0); f=smax(smax(f,F(o,o.y),bovanh),-.189-o.y,.030); c=smax(el(o,chau,cz=cz,n=n),day-o.y,.030)
    if bot: c=bot(o,c)
    f=smax(f,-c,bo)
    for g in them: f=g(o,f)
    return o,f
def chan(rows,duoi,tren,L,w,bo=.02,dinh=None):
    o=O((-w-.006,w+.006,duoi-.006,tren+.01,-.006,L+.006),.0022); f=o.lat(rows); f=smax(f,o.y-(tren if dinh is None else dinh(o)),.004); return [('su',*o.luoi(smax(f,duoi-o.y,bo)))]
def LT03():
    o,f=treo([B(-.19,.0,.300,.105,.12),B(-.175,.0,.322,.135,.17),B(-.14,.0,.350,.175,.21),B(-.09,.0,.385,.210,.25),B(-.04,.0,.415,.236,.28),B(0,.0,.427,.2435,.29,2.15,.006)],[[-.15,.05,.035],[-.12,.098,.068],[-.08,.155,.108],[-.03,.194,.135],[0,.206,.146]],.256,-.125,sau=[[-.19,.095],[-.1,.19],[0,.232]],duoi=-.196,bovanh=.010,bo=.014)
    return [('su',*o.luoi(f))]+chan([B(-.518,0,.030,.022,.028,2.2,.004),B(-.505,0,.085,.055,.06,2.2,.004),B(-.47,0,.140,.083,.10,2.3,.004),B(-.40,0,.182,.103,.12,2.4,.004),B(-.28,0,.208,.116,.13,2.5,.004),B(-.14,0,.215,.122,.13,2.5,.004)],-.518,-.13,.22,.13)+ong_thoat(0,-.123,.25)+lo_tran(o,f,-.034,.20)+voi_cu('LT03'),dict(cao=.19,dai=.427,rong=.487,loai='treo')
def _LT04():
    khay=lambda o,f:smax(f,-smax(smax(np.abs(o.x+.150)-.046,np.abs(o.z-.082-(o.x+.15)*-.42)-.030,.022),-.0055-o.y,.005),.004)
    o,f=treo([B(-.19,.0,.300,.110,.12),B(-.175,.0,.322,.140,.15),B(-.14,.0,.352,.182,.18),B(-.09,.0,.388,.217,.215),B(-.045,.0,.418,.241,.235),B(-.018,.0,.425,.245,.24),B(0,.0,.424,.244,.24,2.1,.006)],[[-.15,.05,.035],[-.12,.100,.066],[-.08,.150,.100],[-.03,.183,.124],[0,.197,.135]],.255,-.125,sau=[[-.19,.08],[-.1,.12],[0,.150]],duoi=-.196,bovanh=.022,bo=.024,them=[khay])
    return [('su',*o.luoi(f))]+ong_thoat(0,-.123,.25)+lo_tran(o,f,-.040,.20)+voi_cu('LT04')
def xiphong():  # ống thoát mạ crôm dưới chậu như ảnh app
    o=O((-.04,.04,-.345,-.165,-.002,.29),.0016); f=ong(o,[(.25,-.17),(.25,-.272),(.236,-.305),(.207,-.318),(.178,-.303),(.168,-.265),(.148,-.238),(.10,-.232),(-.01,-.232)],.0160); f=np.minimum(f,tru(o,0,-.188,.25,.030,.016,.004)); f=np.minimum(f,tru(o,0,-.250,.25,.0205,.022,.003)); f=np.minimum(f,tru(o,0,-.232,.003,.032,.010,.003,'z')); return [('crom',*o.luoi(smax(f,-o.z,.001)))]
def LT04(): return _LT04()+xiphong(),dict(cao=.19,dai=.425,rong=.49,loai='treo')
def LT04CD():
    d=lambda o:-.158+.010*np.cos(o.x/.128*2*np.pi)-.016*(np.abs(o.x)/.128)**4
    return _LT04()+chan([B(-.857,.04,.222,.100,.11,2.7,.012),B(-.80,.045,.210,.093,.11,2.7,.012),B(-.60,.05,.196,.084,.10,2.7,.012),B(-.40,.05,.198,.083,.10,2.6,.012),B(-.28,.045,.214,.092,.11,2.5,.012),B(-.20,.04,.244,.112,.13,2.4,.012),B(-.14,.04,.268,.130,.15,2.4,.012)],-.857,-.13,.275,.135,.008,d),dict(cao=.19,dai=.425,rong=.49,loai='treo')
def LT04CT(): return _LT04()+chan([B(-.522,0,.030,.022,.028,2.2,.004),B(-.508,0,.085,.052,.06,2.2,.004),B(-.47,0,.138,.078,.10,2.3,.004),B(-.40,0,.175,.094,.12,2.35,.004),B(-.28,0,.200,.105,.13,2.4,.004),B(-.14,0,.210,.112,.13,2.4,.004)],-.522,-.13,.22,.13),dict(cao=.19,dai=.425,rong=.49,loai='treo')
def LV02():
    o=O((-.274,.274,-.122,.006,-.006,.416),H); a=.2675-.020*np.clip(-o.y/.115,0,1)**1.6; zf=.410-.020*np.clip(-o.y/.115,0,1)**1.6; f=smax(cn(o,a,.25,.058,0,zf-.25),-o.z,.006); f=smax(smax(f,F(o,o.y),.010),-.115-o.y,.022)
    lo=cn(o,.244,.136,.040,0,.252); lo=lo+np.clip(-o.y,0,.1)*.32; day=-.082+.012*np.clip((o.z-.15)/.2,0,1); f=smax(f,-smax(lo,day-o.y,.030),.010)
    p=O((-.156,.156,-.442,-.09,-.006,.256),.0022); t=np.clip((p.y+.436)/.33,0,1); g=smax(cn(p,.088+.054*t**.85,.20,.028,0,.150+.092*t**.85-.20),-p.z,.004); g=smax(smax(g,p.y+.10,.004),-.436-p.y,.020)
    return [('su',*o.luoi(f)),('su',*p.luoi(g))]+ong_thoat(0,-.080,.24)+lo_tran(o,f,-.034,.20)+voi_cu('LV02'),dict(cao=.115,dai=.41,rong=.535,loai='treo')
def tieu(rows,W,Ht,L,inset,y0,y1,tai,lo,zlo,ye,sau=.045,bo=.012,kg=.03,go=None,ongr=.024,dt=(0,.0)):
    o=O((-W-.006,W+.006,-.004,Ht+.004,-.006,L+.006),H); g=o.lat(rows); f=smax(smax(g,o.y-ye,.016),-o.y,.006)
    if go: f=go(o,f)
    w=noi(rows)(o.a[1])[None,:,None,2].astype(np.float32); mo=smax(smax(F(o,np.abs(o.x)-(w-inset)),y0-o.y,kg),o.y-y1,.024); long=smax(smax(g+inset*.72,sau-o.z,.035),o.y-y1-.012,.02); mo=smax(mo,sau+.02-o.z,.02); f=smax(f,-smin(long,mo,.004),bo)
    f=smin(f,smax(cn2(o,0,tai[2],tai[0],tai[1],.012),np.abs(o.z-.010)-.010,.004),.008); ra=[('su',*o.luoi(f))]; den=[]
    for x in(-1,1): q=O((x*tai[3]-.01,x*tai[3]+.01,tai[4]-.01,tai[4]+.01,.012,.026),.0007); den.append(('den',*q.luoi(tru(q,x*tai[3],tai[4],.018,.0058,.006,.001,'z'))))
    q=O((-.022,.022,ye-.008,ye+.006,lo-.022,lo+.022),.0008); den.append(('den',*q.luoi(tru(q,0,ye-.002,lo,.0165,.005,.001)))) if lo else 0
    # lỗ thoát 7 chấm nằm sát đáy lòng
    for i in range(7):
        a=i*np.pi/3; X=.014*np.cos(a)*(i<6); Y=zlo[0]+.014*np.sin(a)*(i<6); I=np.argmin(np.abs(o.a[0]-X)); J=np.argmin(np.abs(o.a[1]-Y)); K=np.argmin(np.abs(o.a[2]-zlo[1])); col=f[I,J]
        while K>0 and col[K]>0: K-=1
        z=float(o.a[2][K])+.0012; q=O((X-.007,X+.007,Y-.007,Y+.007,z-.006,z+.004),.0006); den.append(('den',*q.luoi(tru(q,X,Y,z-.001,.0042,.004,.001,'z'))))
    q=O((-.04,.04,-.040,.03,.02,.10),.0012); ra.append(('su',*q.luoi(smax(np.sqrt(q.x**2+(q.z-.060)**2)-ongr-.010*np.clip((q.y+.01)/.03,0,1),np.abs(q.y+.004)-.030,.005)))); return ra+den
def cn2(o,cx,cy,a,b,r): qx=np.abs(o.x-cx)-a+r; qy=np.abs(o.y-cy)-b+r; return F(o,np.sqrt(np.maximum(qx,0)**2+np.maximum(qy,0)**2)+np.minimum(np.maximum(qx,qy),0)-r)
def UT15(): return tieu([B(0,0,.100,.036,.05,2.2,.004),B(.03,0,.165,.060,.08,2.2,.004),B(.07,0,.232,.086,.12,2.3,.004),B(.105,0,.262,.106,.14,2.4,.004),B(.13,0,.267,.120,.14,2.5,.004),B(.17,0,.236,.140,.115,2.8,.004),B(.22,0,.186,.156,.075,3.2,.004),B(.29,0,.158,.165,.055,3.6,.004),B(.42,0,.146,.1675,.045,3.8,.004),B(.55,0,.130,.1655,.045,3.8,.004)],.1675,.58,.267,.026,.137,.500,(.100,.050,.532,.078,.564),.072,(.150,.20),.546,go=None),dict(cao=.58,dai=.267,rong=.335,loai='tieu')
def UT14(): return tieu([B(0,0,.110,.040,.05,2.2,.004),B(.03,0,.180,.066,.08,2.3,.004),B(.065,0,.225,.092,.10,2.5,.004),B(.10,0,.248,.120,.10,2.8,.004),B(.145,0,.260,.150,.08,3.4,.004),B(.18,0,.262,.161,.06,4.,.004),B(.30,0,.246,.161,.05,4.,.004),B(.70,0,.176,.158,.045,4.,.004)],.161,.73,.262,.030,.092,.652,(.088,.045,.688,.066,.716),.085,(.175,.20),.694),dict(cao=.73,dai=.262,rong=.322,loai='tieu')
def UT01():
    go=lambda o,f:np.minimum(f+.003*np.clip((.128-o.y-.0*o.z)/.004+.5,0,1),9)
    return tieu([B(0,0,.095,.040,.06,2.1,.004),B(.025,0,.150,.075,.09,2.1,.004),B(.06,0,.197,.105,.12,2.1,.004),B(.10,0,.230,.125,.14,2.1,.004),B(.14,0,.245,.1345,.15,2.1,.004),B(.165,0,.241,.135,.15,2.1,.004),B(.21,0,.206,.127,.13,2.1,.004),B(.26,0,.158,.108,.10,2.1,.004),B(.31,0,.112,.080,.075,2.1,.004),B(.34,0,.080,.054,.055,2.1,.004),B(.358,0,.052,.022,.03,2.1,.004)],.135,.39,.245,.023,.150,.312,(.064,.060,.330,.044,.372),0,(.115,.15),.358,sau=.034,bo=.014,kg=.04,go=go),dict(cao=.39,dai=.245,rong=.27,loai='tieu')
def CT04():
    ra=[]; Y=.064; o=O((-.219,.219,-.004,Y+.012,.214,.742),H); wz=D(o,o.z,[[.22,.125],[.25,.150],[.30,.198],[.33,.2115],[.45,.2125],[.55,.2085],[.59,.185],[.62,.150],[.65,.122],[.685,.098],[.712,.070],[.728,.036],[.735,.008]]); g=o.chuan(F(o,np.abs(o.x)-wz)); f=smax(smax(smax(g,.220-o.z,.02),o.z-.735,.004),o.y-Y,.016); f=smax(f,-o.y,.002)
    lz=D(o,o.z,[[.262,.004],[.272,.045],[.30,.074],[.36,.086],[.50,.083],[.60,.076],[.645,.055],[.668,.028],[.678,.004]]); c=o.chuan(F(o,np.abs(o.x)-lz)); c=smax(smax(c,.262-o.z,.01),o.z-.678,.01); c=smax(c,.017+.016*np.clip((.56-o.z)/.25,0,1)-o.y,.030); f=smax(f,-c,.014)
    rx=smax(np.abs(np.abs(o.x)-.150)-.040-.010*np.clip((o.z-.32)/.2,0,1),np.abs(o.z-.435)-.108,.012); song=.0032*np.cos((o.z-.435)/.0238*2*np.pi); f=np.where(rx<.002,smax(f,o.y-(Y-.003+song*np.clip(-rx/.006,0,1)),.003),f); ra.append(('su',*o.luoi(f)))
    q=O((-.045,.045,-.002,.03,.555,.645),.001); ra.append(('den',*q.luoi(tru(q,0,.0165,.600,.036,.004,.001)))) ; q=O((-.05,.05,-.002,.03,.55,.65),.001); ra.append(('su',*q.luoi(np.sqrt((np.sqrt(q.x**2+(q.z-.600)**2)-.039)**2+(q.y-.0165)**2)-.0045)))
    p=O((-.21,.21,.392,.76,-.004,.215),.0022); y0,y1=.400,.700; k=p.hopcong([[y0,.010,.150,.160,.010,.026],[y0+.10,.008,.160,.175,.012,.026],[y1,.006,.170,.193,.014,.022]],.016); k=p.cat(k,y0,y1,.005,.030); ra.append(('su',*p.luoi(F(p,k)))); n=p.hopcong([[y1,.004,.180,.203,.016,.030],[y1+.1,.004,.180,.203,.016,.030]],.02); n=smax(smax(n,p.y-(y1+.042+.010*(1-(p.x/.2)**2)),.024),y1+.0016-p.y,.003); ra.append(('su',*p.luoi(F(p,n))))
    t=O((-.04,.04,.028,.42,.055,.262),.0016); u=np.minimum(tru(t,0,.235,.088,.0215,.36,.002),np.minimum(tru(t,0,.388,.088,.027,.034,.004),smax(ong2(t,[(.088,.10),(.092,.066),(.115,.050),(.160,.046),(.250,.046)],.0215),-9,.001))); ra.append(('nhua',*t.luoi(F(t,u)))); return ra+gat(-.135,.655,.170-.014*.49-.002,.085),dict(cao=.752,dai=.735,rong=.425,loai=None,logo=[.115,.662,.1652,.09,0.])
def ong2(o,pts,r): return ong(o,pts,r)
M={'LD01':LD01,'LD02':LD02,'LD03':LD03,'LD05':LD05,'LB01':LB01,'LT03':LT03,'LT04':LT04,'LT04-CD':LT04CD,'LT04-CT':LT04CT,'LV02':LV02,'UT15':UT15,'UT14':UT14,'UT01':UT01,'CT04':CT04}
if __name__=='__main__':
    for m in sys.argv[1:] or M:
        try: r,t=M[m](); luu(m,r,t)
        except Exception as e: import traceback; print(m,'LỖI',traceback.format_exc()[-600:])
